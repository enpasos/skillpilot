package com.skillpilot.backend.composition;

import java.util.ArrayList;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.HashMap;
import java.util.HashSet;
import java.util.ArrayDeque;
import java.util.function.BiFunction;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Merges the learner-facing trees of a combined GK + LK course-profile scope.
 *
 * <p>The ordinary composition merge deliberately identifies structure nodes only by their authored
 * identity. A combined course-profile scope has one narrow exception: profile-equivalent wrappers
 * such as {@code sek2-gk} and {@code sek2-lk} describe the same learner-facing position and must be
 * folded into one neutral wrapper. Goal references are de-duplicated across the resulting tree and
 * {@code target} dominates {@code prerequisiteOnly}.
 */
public final class CourseProfileCompositionViewMerger {

    private static final Pattern ID_PROFILE_TOKEN = Pattern.compile(
            "(?i)(^|[-_.:])(gk|lk|grundkurs|leistungskurs)(?=$|[-_.:])");
    private static final Pattern LABEL_SHORT_PROFILE_TOKEN = Pattern.compile("(?iu)\\b(?:GK|LK)\\b");
    private static final Pattern LABEL_LONG_PROFILE_TOKEN =
            Pattern.compile("(?iu)\\b(?:Grundkurs|Leistungskurs)\\b");

    private CourseProfileCompositionViewMerger() {
    }

    /**
     * Merges complete course-profile views, preserving the union of their
     * independently resolved targets. Specificity is local to a source view:
     * a direct GK exclusion must not override an inherited LK target.
     *
     * <p>Only redundant prerequisite-only references are removed, and only
     * after resolving the actual canonical graph proves that doing so adds
     * intended targets without introducing any other target. No goal, parent,
     * or authored structure identity is invented. Conflicts that cannot be
     * represented by that lossless merge fail closed.</p>
     */
    public static List<Map<String, Object>> mergeViews(
            List<List<Map<String, Object>>> sourceRoots,
            Map<String, List<String>> canonicalChildren) {
        return mergeViews(sourceRoots, canonicalChildren, false);
    }

    /**
     * With subtree deduplication enabled, redundant references across the merged
     * tree use the broader authored canonical subtree's placement. Roles and
     * presentation must match. Leaf entries may be subsumed, but direct cluster
     * entries remain opaque and cannot be removed. Newly empty wrappers are pruned.
     * The resolved target union is verified before and after deduplication.
     */
    public static List<Map<String, Object>> mergeViews(
            List<List<Map<String, Object>>> sourceRoots,
            Map<String, List<String>> canonicalChildren,
            boolean removeRedundantSubtrees) {
        return mergeViews(sourceRoots, canonicalChildren, removeRedundantSubtrees, false);
    }

    /** Each elective placement survives, since a learner may drop any sibling extension. */
    public static List<Map<String, Object>> mergeExtensionViews(List<List<Map<String, Object>>> sourceRoots,
            Map<String, List<String>> canonicalChildren) {
        // A declared learning unit (view format 1.4) is one unit with one id in the merged tree. Where one profile
        // makes it an extension and the other a regular part, it is regular: no stored choice can remove it.
        sourceRoots = unifyDeclaredUnits(sourceRoots, canonicalChildren);
        // A legacy profile can still use the same structural ID for a regular
        // placement. Keep that occurrence distinct from a selectable block.
        Set<String> regularIds = new HashSet<>();
        Set<String> reservedIds = new HashSet<>();
        sourceRoots.forEach(roots -> collectStructureIds(roots, null, regularIds, reservedIds));
        // Two profiles can give the same local structure ID to different choices.
        // Rename it while its own source still determines the child-order references.
        Map<String, String> firstExtension = new HashMap<>();
        Map<Map.Entry<String, String>, String> renamedIds = new HashMap<>();
        sourceRoots = sourceRoots.stream().map(roots -> rewriteStructureIds(roots, null, (id, extension) -> {
            if (extension == null) return id;
            String previous = firstExtension.putIfAbsent(id, extension);
            if (!regularIds.contains(id) && (previous == null || extension.equals(previous))) return id;
            return renamedIds.computeIfAbsent(Map.entry(extension, id), ignored -> nextPlacementId(id, reservedIds));
        })).toList();
        if (canonicalChildren == null) {
            var merged = singleParents(mergeSiblings(
                    sourceRoots.stream().flatMap(List::stream).toList(), new MergeState(true)), sourceRoots, true);
            return freezeExtensionPlacements(withoutDuplicateAcquisitions(merged));
        }
        return mergeViews(sourceRoots, canonicalChildren, false, true);
    }

    // A view with learning units can use the extension format without offering a choice.
    // In that case a direct target has its own learning place. Keep the section IDs,
    // and keep all placements if an elective could be dropped by the learner.
    private static List<Map<String, Object>> withoutDuplicateAcquisitions(List<Map<String, Object>> roots) {
        Set<String> targets = new HashSet<>();
        Set<Map<String, Object>> preparations = new HashSet<>();
        var pending = new ArrayDeque<>(roots);
        while (!pending.isEmpty()) {
            var node = pending.removeFirst();
            if (node.containsKey("extension")) return roots;
            if ("structure".equals(node.get("kind"))) {
                pending.addAll(nodeMaps(node.get("children")));
            } else if ("goalEntry".equals(node.get("kind"))) {
                if (isTarget(node)) targets.add(text(node.get("goalId")));
                else if (Boolean.TRUE.equals(node.get("acquisitionPlacement"))) preparations.add(node);
            }
        }
        preparations.removeIf(node -> !targets.contains(text(node.get("goalId"))));
        return preparations.isEmpty() ? roots : withoutNodes(roots, preparations);
    }

    /**
     * {@link #merge(List)} over the root lists of the merged views in their merge order, with one parent per section
     * ({@link #singleParents}).
     */
    public static List<Map<String, Object>> mergeSources(List<List<Map<String, Object>>> sourceRoots) {
        MergeState state = new MergeState();
        List<Map<String, Object>> merged = singleParents(
                mergeSiblings(sourceRoots.stream().flatMap(List::stream).toList(), state), sourceRoots, false);
        return freeze(withoutRedundantReferences(merged, state.discardedLeaves));
    }

    /** One regular placement of a section in a merged tree: its index path, its node and its parent section. */
    private record Placement(List<Integer> path, Map<String, Object> node, String parentId) {
    }

    /**
     * One parent per section in a merged tree (3 December 2026). Where the views place a regular section under
     * different parents, it keeps the parent of the first view that carries it (the merge order), and its other
     * placement merges into it; the merged sections form a forest by construction. The load measures such a section
     * as a finding (family, merged). Elective placements stay as they were (each may be dropped on its own), and a
     * section placed inside itself is left to the duplicate-ID guard. Without a section placed twice the tree is
     * returned unchanged.
     */
    private static List<Map<String, Object>> singleParents(List<Map<String, Object>> merged,
            List<List<Map<String, Object>>> sourceRoots, boolean preserveOccurrences) {
        Map<String, String> firstParent = new HashMap<>();
        for (List<Map<String, Object>> roots : sourceRoots) recordParents(roots, "", firstParent);
        List<Map<String, Object>> current = merged;
        // Every round removes one placement of a section, so the walk ends; the bound guards it anyway.
        for (int round = 0, limit = countStructures(merged) + 1; round < limit; round++) {
            Map<String, List<Placement>> placements = new LinkedHashMap<>();
            collectPlacements(current, new ArrayList<>(), "", false, placements);
            List<Placement> twice = placements.values().stream().filter(found -> found.size() > 1).findFirst().orElse(null);
            if (twice == null) return current;
            String id = text(twice.getFirst().node().get("id"));
            for (Placement left : twice) {
                for (Placement right : twice) {
                    if (left != right && right.path().size() > left.path().size()
                            && right.path().subList(0, left.path().size()).equals(left.path())) {
                        return current;
                    }
                }
            }
            Placement kept = keptPlacement(twice, firstParent.get(parentKey(id)));
            Placement other = twice.stream().filter(placement -> placement != kept).findFirst().orElseThrow();
            List<Map<String, Object>> detached = withoutPath(current, other.path());
            Map<String, List<Placement>> remaining = new LinkedHashMap<>();
            collectPlacements(detached, new ArrayList<>(), "", false, remaining);
            Placement target = keptPlacement(remaining.get(id), firstParent.get(parentKey(id)));
            MergeState join = new MergeState(preserveOccurrences);
            Map<String, Object> joined = mergeGroup(List.of(target.node(), other.node()), join);
            List<Map<String, Object>> replaced = withNode(detached, target.path(), joined);
            current = join.discardedLeaves.isEmpty() ? replaced : withoutRedundantReferences(replaced, join.discardedLeaves);
        }
        return current;
    }

    private static Placement keptPlacement(List<Placement> placements, String firstParent) {
        return placements.stream().filter(placement -> parentKey(placement.parentId()).equals(firstParent)).findFirst()
                .orElse(placements.getFirst());
    }

    /** A section id without its course-profile tokens, so that the GK, LK and merged spelling of one section agree. */
    static String parentKey(String id) {
        return id == null || id.isEmpty() ? "" : ID_PROFILE_TOKEN.matcher(id).replaceAll("$1").replaceAll("([-_.:])\\1+", "$1")
                .toLowerCase(Locale.ROOT);
    }

    private static void recordParents(List<Map<String, Object>> nodes, String parent, Map<String, String> firstParent) {
        for (Map<String, Object> node : nodes) {
            if (!"structure".equals(node.get("kind"))) continue;
            String id = parentKey(text(node.get("id")));
            firstParent.putIfAbsent(id, parent);
            recordParents(nodeMaps(node.get("children")), id, firstParent);
        }
    }

    private static void collectPlacements(List<Map<String, Object>> nodes, List<Integer> path, String parent, boolean elective,
            Map<String, List<Placement>> placements) {
        for (int index = 0; index < nodes.size(); index++) {
            Map<String, Object> node = nodes.get(index);
            if (!"structure".equals(node.get("kind"))) continue;
            boolean electiveHere = elective || node.containsKey("extension");
            path.add(index);
            String id = text(node.get("id"));
            if (!electiveHere) placements.computeIfAbsent(id, ignored -> new ArrayList<>()).add(new Placement(List.copyOf(path), node, parent));
            collectPlacements(nodeMaps(node.get("children")), path, id, electiveHere, placements);
            path.removeLast();
        }
    }

    private static int countStructures(List<Map<String, Object>> nodes) {
        int count = 0;
        for (Map<String, Object> node : nodes) {
            if ("structure".equals(node.get("kind"))) count += 1 + countStructures(nodeMaps(node.get("children")));
        }
        return count;
    }

    private static List<Map<String, Object>> withoutPath(List<Map<String, Object>> nodes, List<Integer> path) {
        List<Map<String, Object>> result = new ArrayList<>(nodes);
        if (path.size() == 1) {
            result.remove((int) path.getFirst());
            return result;
        }
        Map<String, Object> copy = new LinkedHashMap<>(nodes.get(path.getFirst()));
        List<Map<String, Object>> children = withoutPath(nodeMaps(copy.get("children")), path.subList(1, path.size()));
        // A section that held only the moved placement goes with it, as a section emptied of redundant references does.
        if (children.isEmpty()) {
            result.remove((int) path.getFirst());
            return result;
        }
        copy.put("children", List.copyOf(children));
        result.set(path.getFirst(), copy);
        return result;
    }

    private static List<Map<String, Object>> withNode(List<Map<String, Object>> nodes, List<Integer> path, Map<String, Object> node) {
        List<Map<String, Object>> result = new ArrayList<>(nodes);
        if (path.size() == 1) {
            result.set(path.getFirst(), node);
            return result;
        }
        Map<String, Object> copy = new LinkedHashMap<>(nodes.get(path.getFirst()));
        copy.put("children", List.copyOf(withNode(nodeMaps(copy.get("children")), path.subList(1, path.size()), node)));
        result.set(path.getFirst(), copy);
        return result;
    }

    private static List<Map<String, Object>> freezeExtensionPlacements(List<Map<String, Object>> roots) {
        Set<String> reservedIds = new HashSet<>();
        collectStructureIds(roots, null, new HashSet<>(), reservedIds);
        Map<String, String> seenExtensions = new HashMap<>();
        return freeze(rewriteStructureIds(roots, null, (id, extension) -> {
            if (extension != null && extension.equals(seenExtensions.putIfAbsent(id, extension))) {
                return nextPlacementId(id, reservedIds);
            }
            return id;
        }));
    }

    /**
     * The texts and authored facts of a declared learning unit in which merged profiles may differ (a level 2 family
     * finding since 3 December 2026): the first profile in the merge order that states one keeps it.
     */
    private static final List<String> UNIT_FACTS = List.of("labelEn", CompositionViewUnits.DECLARATION);

    private static boolean declaresUnit(Map<String, Object> node) {
        return "structure".equals(node.get("kind")) && node.containsKey(CompositionViewUnits.DECLARATION);
    }

    private static List<List<Map<String, Object>>> unifyDeclaredUnits(List<List<Map<String, Object>>> sourceRoots,
            Map<String, List<String>> canonicalChildren) {
        Map<String, Set<Object>> extensions = new HashMap<>();
        Map<String, Integer> regular = new HashMap<>();
        List<List<Map<String, Object>>> pending = new ArrayList<>(sourceRoots);
        while (!pending.isEmpty()) {
            for (var node : pending.removeLast()) {
                if (!"structure".equals(node.get("kind"))) continue;
                if (declaresUnit(node)) {
                    String id = text(node.get("id"));
                    if (node.get("extension") instanceof Map<?, ?> extension) {
                        extensions.computeIfAbsent(id, ignored -> new HashSet<>()).add(text(extension.get("id")));
                    } else {
                        regular.merge(id, 1, Integer::sum);
                    }
                }
                pending.add(nodeMaps(node.get("children")));
            }
        }
        for (var entry : extensions.entrySet()) {
            if (entry.getValue().size() > 1) {
                throw new IllegalStateException("Conflicting extensions of declared learning unit " + entry.getKey());
            }
        }
        Set<String> regularWins = new HashSet<>(regular.keySet());
        regularWins.retainAll(extensions.keySet());
        if (regularWins.isEmpty()) return sourceRoots;
        // Regular wins only where the elective placement adds nothing, a preparation included: its content would
        // otherwise enter the merged base. The placements are compared by their atoms, as the family rule does.
        for (String id : regularWins) {
            Set<String> elective = new HashSet<>(), regularGoals = new HashSet<>();
            for (var roots : sourceRoots) {
                Boolean electiveHere = electivePlacement(roots, id);
                if (electiveHere == null) continue;
                (electiveHere ? elective : regularGoals).addAll(CompositionViewUnits.unitScope(roots, id, canonicalChildren));
            }
            elective.removeAll(regularGoals);
            if (!elective.isEmpty()) {
                throw new IllegalStateException("Declared learning unit " + id + " is elective in one profile with goals the regular"
                        + " placement lacks: " + elective);
            }
        }
        return sourceRoots.stream().map(roots -> withoutExtension(roots, regularWins)).toList();
    }

    /** Whether one profile declares the unit as an extension, as a regular part, or not at all ({@code null}). */
    private static Boolean electivePlacement(List<Map<String, Object>> nodes, String id) {
        for (var node : nodes) {
            if (!"structure".equals(node.get("kind"))) continue;
            if (declaresUnit(node) && id.equals(text(node.get("id")))) return node.containsKey("extension");
            Boolean nested = electivePlacement(nodeMaps(node.get("children")), id);
            if (nested != null) return nested;
        }
        return null;
    }

    private static List<Map<String, Object>> withoutExtension(List<Map<String, Object>> nodes, Set<String> ids) {
        var result = new ArrayList<Map<String, Object>>();
        for (var node : nodes) {
            if (!"structure".equals(node.get("kind"))) {
                result.add(node);
                continue;
            }
            var copy = new LinkedHashMap<>(node);
            if (declaresUnit(node) && ids.contains(text(node.get("id")))) copy.remove("extension");
            copy.put("children", withoutExtension(nodeMaps(node.get("children")), ids));
            result.add(copy);
        }
        return result;
    }

    private static void collectStructureIds(List<Map<String, Object>> nodes, String enclosingExtension,
            Set<String> regularIds, Set<String> allIds) {
        for (var node : nodes) {
            if ("structure".equals(node.get("kind"))) {
                String extension = extensionId(node, enclosingExtension);
                String id = text(node.get("id"));
                if (extension == null) regularIds.add(id);
                allIds.add(id);
                collectStructureIds(nodeMaps(node.get("children")), extension, regularIds, allIds);
            }
        }
    }

    private static String extensionId(Map<String, Object> node, String inherited) {
        return node.get("extension") instanceof Map<?, ?> definition ? text(definition.get("id")) : inherited;
    }

    private static String nextPlacementId(String id, Set<String> reservedIds) {
        int suffix = 2;
        while (!reservedIds.add(id + ":placement-" + suffix)) suffix++;
        return id + ":placement-" + suffix;
    }

    /** Renaming a placement also updates its parent's explicit child order. */
    private static List<Map<String, Object>> rewriteStructureIds(List<Map<String, Object>> nodes,
            String enclosingExtension, BiFunction<String, String, String> resolveId) {
        var result = new ArrayList<Map<String, Object>>();
        for (var node : nodes) {
            if (!"structure".equals(node.get("kind"))) {
                result.add(node);
                continue;
            }
            String extension = extensionId(node, enclosingExtension);
            var copy = new LinkedHashMap<>(node);
            // A declared learning unit keeps its id in every placement.
            if (!declaresUnit(node)) copy.put("id", resolveId.apply(text(node.get("id")), extension));
            var originalChildren = nodeMaps(node.get("children"));
            var children = rewriteStructureIds(originalChildren, extension, resolveId);
            copy.put("children", children);
            var aliases = new LinkedHashMap<String, String>();
            for (int i = 0; i < children.size(); i++) {
                if ("structure".equals(children.get(i).get("kind"))) {
                    aliases.put(text(originalChildren.get(i).get("id")), text(children.get(i).get("id")));
                }
            }
            mergeChildOrders(copy, List.of(node), aliases);
            result.add(copy);
        }
        return result;
    }

    private static List<Map<String, Object>> mergeViews(List<List<Map<String, Object>>> sourceRoots,
            Map<String, List<String>> canonicalChildren, boolean removeRedundantSubtrees, boolean preserveOccurrences) {
        if (sourceRoots == null || canonicalChildren == null) {
            throw new IllegalArgumentException("Source views and canonical graph are required");
        }
        ProjectionGraph graph = new ProjectionGraph(canonicalChildren);
        Set<String> expectedTargets = new LinkedHashSet<>();
        for (List<Map<String, Object>> source : sourceRoots) {
            expectedTargets.addAll(graph.targets(source));
        }
        MergeState state = new MergeState(preserveOccurrences);
        List<Map<String, Object>> merged = singleParents(mergeSiblings(
                sourceRoots.stream().flatMap(List::stream).toList(), state), sourceRoots, preserveOccurrences);
        if (preserveOccurrences) {
            merged = withoutDuplicateAcquisitions(merged);
        } else {
            // A support reference has no placement authority. When its actual
            // target is encountered later, keep that authored target's position.
            merged = withoutRedundantReferences(merged, state.discardedLeaves);
        }
        merged = preserveCommonExclusions(merged, expectedTargets, graph);
        Set<String> actualTargets = graph.targets(merged);
        boolean changed;
        do {
            changed = false;
            List<Map<String, Object>> exclusions = new ArrayList<>();
            collectExclusions(merged, exclusions);
            Set<String> missingTargets = new HashSet<>(expectedTargets);
            missingTargets.removeAll(actualTargets);
            Set<String> considered = new HashSet<>();
            for (Map<String, Object> exclusion : exclusions) {
                if (preserveOccurrences && (!blocksAnyTarget(exclusion, missingTargets, graph)
                        || !considered.add(leafIdentity(exclusion)))) {
                    continue;
                }
                Set<Map<String, Object>> redundant = preserveOccurrences
                        ? sameExclusionReferences(exclusions, exclusion) : Set.of(exclusion);
                List<Map<String, Object>> candidate = withoutNodes(merged, redundant);
                Set<String> candidateTargets = graph.targets(candidate);
                if (candidateTargets.size() > actualTargets.size()
                        && candidateTargets.containsAll(actualTargets)
                        && expectedTargets.containsAll(candidateTargets)) {
                    merged = candidate;
                    actualTargets = candidateTargets;
                    changed = true;
                    break;
                }
            }
        } while (changed && !actualTargets.equals(expectedTargets));
        if (!actualTargets.equals(expectedTargets)) {
            Set<String> missing = new LinkedHashSet<>(expectedTargets);
            missing.removeAll(actualTargets);
            Set<String> added = new LinkedHashSet<>(actualTargets);
            added.removeAll(expectedTargets);
            throw new IllegalStateException("Course-profile merge cannot preserve resolved target union; missing="
                    + missing + ", added=" + added);
        }
        List<Map<String, Object>> result = removeRedundantSubtrees
                ? removeRedundantNestedReferences(merged,
                        (kind, id) -> "canonicalSubtree".equals(kind)
                                ? graph.descendants(id) : Set.of(ProjectionGraph.localId(id)), true)
                : merged;
        if (!graph.targets(result).equals(expectedTargets)) {
            throw new IllegalStateException("Subtree deduplication changes resolved course-profile target union");
        }
        return preserveOccurrences ? freezeExtensionPlacements(result) : freeze(result);
    }

    /** Uses the very same native role resolution for a raw-pinned plan artifact. */
    static Set<String> resolvedAtomicTargets(List<Map<String, Object>> nodes, Map<String, List<String>> canonicalChildren) {
        Set<String> targets = new LinkedHashSet<>(new ProjectionGraph(canonicalChildren).targets(nodes));
        targets.removeIf(id -> !canonicalChildren.get(id).isEmpty());
        return targets;
    }

    private static List<Map<String, Object>> preserveCommonExclusions(
            List<Map<String, Object>> nodes, Set<String> expectedTargets, ProjectionGraph graph) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> node : nodes) {
            Map<String, Object> copy = new LinkedHashMap<>(node);
            String kind = text(node.get("kind"));
            if ("structure".equals(kind)) {
                copy.put("children", preserveCommonExclusions(nodeMaps(node.get("children")), expectedTargets, graph));
            } else if (supportsProjectionRole(kind) && isTarget(node)) {
                Set<String> covered = "canonicalSubtree".equals(kind)
                        ? graph.descendants(text(node.get("goalId")))
                        : Set.of(ProjectionGraph.localId(text(node.get("goalId"))));
                if (Collections.disjoint(covered, expectedTargets)) {
                    // Same-view direct exclusions can otherwise be lost when
                    // the structural merge coalesces them with subtree refs.
                    copy.put("projectionRole", "prerequisiteOnly");
                }
            }
            result.add(copy);
        }
        return result;
    }

    private static void collectExclusions(
            List<Map<String, Object>> nodes, List<Map<String, Object>> exclusions) {
        for (Map<String, Object> node : nodes) {
            if ("structure".equals(node.get("kind"))) {
                collectExclusions(nodeMaps(node.get("children")), exclusions);
            } else if (supportsProjectionRole(text(node.get("kind"))) && !isTarget(node)) {
                exclusions.add(node);
            }
        }
    }

    private static boolean blocksAnyTarget(Map<String, Object> exclusion, Set<String> missingTargets,
            ProjectionGraph graph) {
        String goalId = text(exclusion.get("goalId"));
        if ("goalEntry".equals(exclusion.get("kind"))) {
            return missingTargets.contains(ProjectionGraph.localId(goalId));
        }
        return !Collections.disjoint(missingTargets, graph.descendants(goalId));
    }

    private static Set<Map<String, Object>> sameExclusionReferences(List<Map<String, Object>> exclusions,
            Map<String, Object> reference) {
        // One target can have several authored support places. Remove all
        // equivalent blockers together so a second one cannot mask progress.
        Set<Map<String, Object>> matches = new HashSet<>();
        String identity = leafIdentity(reference);
        for (var exclusion : exclusions) {
            if (identity.equals(leafIdentity(exclusion))) matches.add(exclusion);
        }
        return matches;
    }

    private static List<Map<String, Object>> withoutNodes(
            List<Map<String, Object>> nodes, Set<Map<String, Object>> excluded) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> node : nodes) {
            if (excluded.contains(node)) continue;
            if ("structure".equals(node.get("kind"))) {
                Map<String, Object> copy = new LinkedHashMap<>(node);
                copy.put("children", withoutNodes(nodeMaps(node.get("children")), excluded));
                result.add(copy);
            } else {
                result.add(node);
            }
        }
        return result;
    }

    private record RoleAssignment(boolean target, boolean direct, int distance) {
        private RoleAssignment combine(RoleAssignment other) {
            if (direct != other.direct) return other.direct ? other : this;
            if (!direct && distance != other.distance) return other.distance < distance ? other : this;
            return new RoleAssignment(target || other.target, direct, Math.min(distance, other.distance));
        }
    }

    private static final class ProjectionGraph {
        private final Map<String, List<String>> children;
        private final Set<String> validated = new HashSet<>();
        private final Map<String, Map<String, Integer>> distances = new HashMap<>();

        private ProjectionGraph(Map<String, List<String>> children) {
            this.children = children;
            for (String id : children.keySet()) validateDag(id, new HashSet<>());
        }

        private void validateDag(String id, Set<String> visiting) {
            if (validated.contains(id)) return;
            if (!visiting.add(id)) throw new IllegalStateException("Canonical contains cycle at " + id);
            for (String child : children.getOrDefault(id, List.of())) {
                if (children.containsKey(localId(child))) validateDag(localId(child), visiting);
            }
            visiting.remove(id);
            validated.add(id);
        }

        private Set<String> descendants(String reference) {
            return distances(reference).keySet();
        }

        private Map<String, Integer> distances(String reference) {
            String id = localId(reference);
            if (!children.containsKey(id)) {
                throw new IllegalStateException("Unknown canonical goal in course-profile merge: " + reference);
            }
            Map<String, Integer> cached = distances.get(id);
            if (cached != null) return cached;
            Map<String, Integer> result = new LinkedHashMap<>();
            ArrayDeque<String> queue = new ArrayDeque<>();
            result.put(id, 0);
            queue.add(id);
            while (!queue.isEmpty()) {
                String current = queue.removeFirst();
                for (String childRef : children.get(current)) {
                    String child = localId(childRef);
                    if (!children.containsKey(child)) {
                        throw new IllegalStateException("Unknown canonical goal in course-profile merge: " + childRef);
                    }
                    if (!result.containsKey(child)) {
                        result.put(child, result.get(current) + 1);
                        queue.addLast(child);
                    }
                }
            }
            distances.put(id, result);
            return result;
        }

        private Set<String> targets(List<Map<String, Object>> nodes) {
            Map<String, RoleAssignment> assignments = new LinkedHashMap<>();
            assign(nodes, assignments);
            Set<String> result = new LinkedHashSet<>();
            assignments.forEach((id, role) -> { if (role.target()) result.add(id); });
            return result;
        }

        private void assign(List<Map<String, Object>> nodes, Map<String, RoleAssignment> assignments) {
            for (Map<String, Object> node : nodes) {
                String kind = text(node.get("kind"));
                if ("structure".equals(kind)) {
                    assign(nodeMaps(node.get("children")), assignments);
                } else if (supportsProjectionRole(kind)) {
                    String id = localId(text(node.get("goalId")));
                    boolean direct = "goalEntry".equals(kind);
                    // Resolve even direct references, so missing graph data never
                    // silently authorizes a role change.
                    Set<String> covered = direct ? Set.of(id) : descendants(id);
                    if (!children.containsKey(id)) {
                        throw new IllegalStateException("Unknown canonical goal in course-profile merge: " + id);
                    }
                    covered.forEach(goalId -> assignments.merge(goalId,
                            new RoleAssignment(isTarget(node), direct, direct ? 0 : distances(id).get(goalId)),
                            RoleAssignment::combine));
                } else if ("landscapeEntry".equals(kind)) {
                    throw new IllegalStateException("Course-profile merge requires explicit canonical goal references");
                }
            }
        }

        private static String localId(String ref) {
            int separator = ref.indexOf(':');
            return separator >= 0 ? ref.substring(separator + 1) : ref;
        }
    }

    public static List<Map<String, Object>> merge(List<Map<String, Object>> nodes) {
        MergeState state = new MergeState();
        return freeze(withoutRedundantReferences(mergeSiblings(nodes, state), state.discardedLeaves));
    }

    /**
     * Merges course-profile views with canonical subtree awareness.
     *
     * <p>After profile-equivalent wrappers have been folded, a broader sibling canonical subtree
     * may subsume a narrower sibling canonical subtree from the other course profile. When both
     * references have the same projection role and presentation metadata, the narrow subtree is
     * redundant and the broader authored subtree remains. Direct {@code goalEntry} references,
     * references under different parents, partial overlaps, equal-but-differently-rooted subtrees,
     * and presentation conflicts remain fail-closed. Different projection roles remain explicit so
     * the existing specificity rules can resolve them.</p>
     *
     * @param goalCoverageResolver resolves {@code (kind, goalId)} to the exact visible goal IDs of
     *        that reference
     */
    public static List<Map<String, Object>> merge(
            List<Map<String, Object>> nodes,
            BiFunction<String, String, Set<String>> goalCoverageResolver) {
        if (goalCoverageResolver == null) {
            throw new IllegalArgumentException("goalCoverageResolver must not be null");
        }
        MergeState state = new MergeState();
        List<Map<String, Object>> merged = withoutRedundantReferences(mergeSiblings(nodes, state), state.discardedLeaves);
        return freeze(removeRedundantNestedReferences(merged, goalCoverageResolver, false));
    }

    static List<Map<String, Object>> freeze(List<Map<String, Object>> nodes) {
        List<Map<String, Object>> projected = projectChildOrders(nodes);
        validateUniqueStructureIds(projected, new HashSet<>());
        return projected.stream()
                .map(CourseProfileCompositionViewMerger::deepFreeze)
                .toList();
    }

    private static void validateUniqueStructureIds(List<Map<String, Object>> nodes, Set<String> seen) {
        for (Map<String, Object> node : nodes) {
            if (!"structure".equals(node.get("kind"))) continue;
            String id = text(node.get("id"));
            if (!seen.add(id)) throw new IllegalStateException("Duplicate global composition structure ID after merge: " + id);
            validateUniqueStructureIds(nodeMaps(node.get("children")), seen);
        }
    }

    private static List<Map<String, Object>> removeRedundantNestedReferences(
            List<Map<String, Object>> nodes,
            BiFunction<String, String, Set<String>> goalCoverageResolver,
            boolean graphVerifiedTargetUnion) {
        List<GoalReference> references = new ArrayList<>();
        collectGoalReferences(nodes, goalCoverageResolver, graphVerifiedTargetUnion, references);
        Set<Map<String, Object>> redundant = graphVerifiedTargetUnion
                ? new HashSet<>()
                : Collections.newSetFromMap(new IdentityHashMap<>());
        for (int leftIndex = 0; leftIndex < references.size(); leftIndex += 1) {
            GoalReference left = references.get(leftIndex);
            for (int rightIndex = leftIndex + 1; rightIndex < references.size(); rightIndex += 1) {
                GoalReference right = references.get(rightIndex);
                if (!left.projectionRole().equals(right.projectionRole())) {
                    continue;
                }
                Set<String> overlap = new LinkedHashSet<>(left.goalIds());
                overlap.retainAll(right.goalIds());
                if (overlap.isEmpty()) {
                    continue;
                }
                // A concrete, explicit prerequisite acquisition place is not
                // redundant with a broad support declaration. Keep both; the
                // flag authorizes no target and the graph must prove a leaf.
                if ("prerequisiteOnly".equals(left.projectionRole()) && (
                        isAcquisitionLeaf(left, goalCoverageResolver) && right.goalIds().containsAll(left.goalIds())
                        || isAcquisitionLeaf(right, goalCoverageResolver) && left.goalIds().containsAll(right.goalIds()))) {
                    continue;
                }

                boolean leftStrictlyContainsRight = left.goalIds().size() > right.goalIds().size()
                        && left.goalIds().containsAll(right.goalIds());
                boolean rightStrictlyContainsLeft = right.goalIds().size() > left.goalIds().size()
                        && right.goalIds().containsAll(left.goalIds());
                if (!leftStrictlyContainsRight && !rightStrictlyContainsLeft) {
                    throw overlapConflict(left, right);
                }

                GoalReference broader = leftStrictlyContainsRight ? left : right;
                GoalReference narrower = leftStrictlyContainsRight ? right : left;
                // A direct cluster entry is opaque, unlike its canonical subtree.
                // Only a leaf entry has identical placement semantics, and only
                // the graph-aware path proves the final resolved target union.
                boolean redundantLeafEntry = graphVerifiedTargetUnion
                        && "goalEntry".equals(narrower.kind())
                        && narrower.goalIds().equals(goalCoverageResolver.apply(
                                "canonicalSubtree", text(narrower.node().get("goalId"))));
                if (!"canonicalSubtree".equals(broader.kind())
                        || !("canonicalSubtree".equals(narrower.kind()) || redundantLeafEntry)
                        || !broader.presentationMetadata().equals(narrower.presentationMetadata())) {
                    throw overlapConflict(left, right);
                }
                redundant.add(narrower.node());
            }
        }

        if (graphVerifiedTargetUnion) {
            return withoutRedundantReferences(nodes, redundant);
        }

        List<Map<String, Object>> retained = new ArrayList<>();
        for (Map<String, Object> node : nodes) {
            if (redundant.contains(node)) {
                continue;
            }
            String kind = text(node.get("kind"));
            if ("structure".equals(kind)) {
                Map<String, Object> copy = new LinkedHashMap<>(node);
                copy.put(
                        "children",
                        List.copyOf(removeRedundantNestedReferences(
                                nodeMaps(node.get("children")), goalCoverageResolver, graphVerifiedTargetUnion)));
                retained.add(copy);
            } else {
                retained.add(node);
            }
        }
        return retained;
    }

    private static void collectGoalReferences(
            List<Map<String, Object>> nodes,
            BiFunction<String, String, Set<String>> goalCoverageResolver,
            boolean includeDescendants,
            List<GoalReference> references) {
        for (Map<String, Object> node : nodes) {
            String kind = text(node.get("kind"));
            if (supportsProjectionRole(kind)) {
                references.add(goalReference(node, goalCoverageResolver));
            } else if (includeDescendants && "structure".equals(kind)) {
                collectGoalReferences(nodeMaps(node.get("children")), goalCoverageResolver, true, references);
            }
        }
    }

    private static List<Map<String, Object>> withoutRedundantReferences(
            List<Map<String, Object>> nodes,
            Set<Map<String, Object>> redundant) {
        List<Map<String, Object>> retained = new ArrayList<>();
        for (Map<String, Object> node : nodes) {
            if (redundant.contains(node)) continue;
            if ("structure".equals(node.get("kind"))) {
                List<Map<String, Object>> original = nodeMaps(node.get("children"));
                List<Map<String, Object>> children = withoutRedundantReferences(original, redundant);
                if (!original.isEmpty() && children.isEmpty()) continue;
                Map<String, Object> copy = new LinkedHashMap<>(node);
                copy.put("children", List.copyOf(children));
                retained.add(copy);
            } else {
                retained.add(node);
            }
        }
        return retained;
    }

    private static GoalReference goalReference(
            Map<String, Object> node,
            BiFunction<String, String, Set<String>> goalCoverageResolver) {
        String kind = text(node.get("kind"));
        String goalId = text(node.get("goalId"));
        Set<String> resolved = goalCoverageResolver.apply(kind, goalId);
        if (resolved == null || resolved.isEmpty()) {
            throw new IllegalStateException(
                    "Cannot resolve composition-view goal coverage: " + nodeSignature(node));
        }
        return new GoalReference(
                node,
                kind,
                effectiveProjectionRole(node),
                Collections.unmodifiableSet(new LinkedHashSet<>(resolved)),
                presentationMetadata(node));
    }

    private static String effectiveProjectionRole(Map<String, Object> node) {
        return "prerequisiteOnly".equals(node.get("projectionRole"))
                ? "prerequisiteOnly"
                : "target";
    }

    private static Map<String, Object> presentationMetadata(Map<String, Object> node) {
        Map<String, Object> metadata = new LinkedHashMap<>(node);
        metadata.remove("kind");
        metadata.remove("goalId");
        metadata.remove("projectionRole");
        metadata.remove("children");
        return Collections.unmodifiableMap(metadata);
    }

    private static IllegalStateException overlapConflict(GoalReference left, GoalReference right) {
        return new IllegalStateException(
                "Conflicting overlapping goal references while merging composition views: "
                        + nodeSignature(left.node()) + " <> " + nodeSignature(right.node()));
    }

    private static List<Map<String, Object>> mergeSiblings(
            List<Map<String, Object>> nodes,
            MergeState state) {
        return mergeSiblings(nodes, state, null);
    }

    private static List<Map<String, Object>> mergeSiblings(
            List<Map<String, Object>> nodes,
            MergeState state,
            Map<String, String> structureAliases) {
        List<NodeGroup> groups = new ArrayList<>();
        for (Map<String, Object> node : nodes) {
            NodeGroup group = groups.stream()
                    .filter(candidate -> candidate.accepts(node))
                    .findFirst()
                    .orElseGet(() -> {
                        NodeGroup created = new NodeGroup(node);
                        groups.add(created);
                        return created;
                    });
            group.add(node);
        }

        List<Map<String, Object>> merged = new ArrayList<>();
        for (NodeGroup group : groups) {
            Map<String, Object> node = mergeGroup(group.nodes(), state);
            if (node != null) {
                merged.add(node);
                if (structureAliases != null && "structure".equals(node.get("kind"))) {
                    for (Map<String, Object> source : group.nodes()) {
                        String original = text(source.get("id"));
                        String previous = structureAliases.putIfAbsent(original, text(node.get("id")));
                        if (previous != null && !previous.equals(node.get("id"))) {
                            throw new IllegalStateException("Ambiguous composition childOrder identity: " + original);
                        }
                    }
                }
            }
        }
        return merged;
    }

    private static Map<String, Object> mergeGroup(
            List<Map<String, Object>> sources,
            MergeState state) {
        Map<String, Object> merged = new LinkedHashMap<>(preferredSource(sources));
        String kind = text(merged.get("kind"));
        if ("structure".equals(kind)) {
            mergeStructureMetadata(merged, sources);
            List<Map<String, Object>> children = sources.stream()
                    .flatMap(source -> nodeMaps(source.get("children")).stream())
                    .toList();
            Map<String, String> aliases = new LinkedHashMap<>();
            List<Map<String, Object>> mergedChildren = mergeSiblings(children, state, aliases);
            merged.put("children", List.copyOf(mergedChildren));
            mergeChildOrders(merged, sources, aliases);
            return merged;
        }

        validateLeafMetadata(sources);
        // A location-only prerequisite template may omit a target's optional
        // presentation label. The selected target remains authoritative.
        sources.stream().filter(CourseProfileCompositionViewMerger::isTarget).findFirst().ifPresent(target -> {
            for (String field : List.of("displayLabel", "displayLabelEn")) {
                if (target.containsKey(field)) merged.put(field, target.get(field));
                else merged.remove(field);
            }
        });
        merged.remove("children");
        applyTargetDominantProjectionRole(merged, sources);
        return state.retainLeaf(merged);
    }

    private static void mergeStructureMetadata(
            Map<String, Object> merged,
            List<Map<String, Object>> sources) {
        // A declared learning unit (view format 1.4) whose profiles differ in its label, English label or declaration
        // (promise, promiseEn, revision), or which only one profile declares, keeps the values of the first profile in
        // the merge order that states them (3 December 2026): the load measures the difference as a level 2 finding
        // (family, merged). Its other metadata (an extension included) still has to agree.
        boolean unit = sources.stream().anyMatch(CourseProfileCompositionViewMerger::declaresUnit);
        Map<String, Object> expected = structureMetadata(sources.getFirst(), unit);
        for (Map<String, Object> source : sources) {
            if (!structureMetadata(source, unit).equals(expected)) {
                throw conflict(sources.getFirst());
            }
        }
        if (unit) {
            for (String key : UNIT_FACTS) {
                if (merged.containsKey(key)) continue;
                sources.stream().filter(source -> source.containsKey(key)).findFirst()
                        .ifPresent(source -> merged.put(key, source.get(key)));
            }
        }

        List<String> ids = sources.stream().map(source -> text(source.get("id"))).toList();
        // A declared learning unit (view format 1.4) keeps its node id: the unit id cannot become a combined id.
        if (!allEqual(ids) && merged.containsKey(CompositionViewUnits.DECLARATION)) {
            throw conflict(sources.getFirst());
        }
        if (!allEqual(ids)) {
            if (allProfileEquivalentIds(ids)) {
                merged.put("id", combinedId(ids.getFirst()));
            } else if (!merged.containsKey("extension")) {
                throw conflict(sources.getFirst());
            }
        }

        List<String> labels = sources.stream().map(source -> text(source.get("label"))).toList();
        // A declared learning unit keeps the title of the first profile (merged is its copy), as the family finding says;
        // the combined titles of profile tokens and divergent labels stay a rule of undeclared sections only.
        if (!allEqual(labels) && !unit) {
            if (allProfileEquivalentLabels(labels)) {
                merged.put("label", combinedLabel(labels.getFirst()));
            } else if (allProfileEquivalentIds(ids) && allChildrenContentEquivalent(sources)) {
                merged.put("label", combinedDivergentLabel(labels));
            } else {
                throw conflict(sources.getFirst());
            }
        }
    }

    private static boolean allChildrenContentEquivalent(List<Map<String, Object>> sources) {
        List<Map<String, Object>> expected = nodeMaps(sources.getFirst().get("children"));
        return sources.stream()
                .skip(1)
                .allMatch(source -> nodeListsContentEquivalent(
                        expected,
                        nodeMaps(source.get("children"))));
    }

    private static boolean nodeListsContentEquivalent(
            List<Map<String, Object>> left,
            List<Map<String, Object>> right) {
        if (left.size() != right.size()) {
            return false;
        }
        for (int index = 0; index < left.size(); index += 1) {
            if (!nodesContentEquivalent(left.get(index), right.get(index))) {
                return false;
            }
        }
        return true;
    }

    private static boolean nodesContentEquivalent(
            Map<String, Object> left,
            Map<String, Object> right) {
        String leftKind = text(left.get("kind"));
        String rightKind = text(right.get("kind"));
        if (supportsProjectionRole(leftKind) && supportsProjectionRole(rightKind)) {
            return leafIdentity(left).equals(leafIdentity(right))
                    && leafMetadata(left).equals(leafMetadata(right));
        }
        if (!"structure".equals(leftKind) || !"structure".equals(rightKind)) {
            return nodeSignature(left).equals(nodeSignature(right))
                    && leafMetadata(left).equals(leafMetadata(right));
        }
        String leftId = text(left.get("id"));
        String rightId = text(right.get("id"));
        boolean exactId = leftId.equals(rightId);
        boolean profileEquivalentId = allProfileEquivalentIds(List.of(leftId, rightId));
        if (!exactId && !profileEquivalentId) {
            return false;
        }
        String leftLabel = text(left.get("label"));
        String rightLabel = text(right.get("label"));
        if (exactId
                && !leftLabel.equals(rightLabel)
                && !allProfileEquivalentLabels(List.of(leftLabel, rightLabel))) {
            return false;
        }
        return structureMetadata(left).equals(structureMetadata(right))
                && nodeListsContentEquivalent(
                        nodeMaps(left.get("children")),
                        nodeMaps(right.get("children")));
    }

    private static void validateLeafMetadata(List<Map<String, Object>> sources) {
        for (Map<String, Object> source : sources) {
            if (source.containsKey("acquisitionPlacement") && (!Boolean.TRUE.equals(source.get("acquisitionPlacement"))
                    || !"goalEntry".equals(source.get("kind")) || isTarget(source))) {
                throw new IllegalStateException("Invalid prerequisite acquisitionPlacement");
            }
        }
        Map<String, Object> authority = sources.stream().filter(CourseProfileCompositionViewMerger::isTarget)
                .findFirst().orElse(sources.getFirst());
        Map<String, Object> expected = leafMetadata(authority);
        for (Map<String, Object> source : sources) {
            Map<String, Object> candidate = leafMetadata(source);
            Map<String, Object> compared = new LinkedHashMap<>(expected);
            if (isTarget(authority) && Boolean.TRUE.equals(source.get("acquisitionPlacement"))) {
                for (String field : List.of("displayLabel", "displayLabelEn")) {
                    if (!source.containsKey(field)) compared.remove(field);
                }
            }
            if (!candidate.equals(compared)) {
                throw conflict(sources.getFirst());
            }
        }
    }

    private static Map<String, Object> structureMetadata(Map<String, Object> node) {
        return structureMetadata(node, false);
    }

    /** The metadata that must agree verbatim; for a declared learning unit without the texts and facts in {@link #UNIT_FACTS}. */
    private static Map<String, Object> structureMetadata(Map<String, Object> node, boolean unit) {
        Map<String, Object> metadata = new LinkedHashMap<>(node);
        metadata.remove("children");
        metadata.remove("id");
        metadata.remove("label");
        // The explicit partial order is validated and merged by child identity,
        // separately from metadata that must agree verbatim across profiles.
        metadata.remove("childOrder");
        if (unit) UNIT_FACTS.forEach(metadata::remove);
        return metadata;
    }

    private static void mergeChildOrders(Map<String, Object> merged,
            List<Map<String, Object>> sources, Map<String, String> aliases) {
        if (sources.stream().noneMatch(source -> source.containsKey("childOrder"))) return;
        // The order of two declared learning units is an authored fact of a profile (3 December 2026): where a later
        // profile orders two declared sibling units against the order so far, its pair yields and the first profile's
        // order applies. That pair is a proven unit conflict, which the load measures as a level 2 finding (family,
        // merged). Every other order conflict, one with an undeclared sibling at either end or an implicit sibling order
        // beside an explicit one, fails closed as before, whatever the other siblings declare.
        Set<String> declared = new HashSet<>();
        for (Map<String, Object> child : nodeMaps(merged.get("children"))) {
            if (declaresUnit(child)) declared.add(text(child.get("id")));
        }
        Map<String, Set<String>> combined = new LinkedHashMap<>();
        aliases.values().forEach(id -> combined.putIfAbsent(id, new LinkedHashSet<>()));
        for (Map<String, Object> source : sources) {
            Set<String> children = new LinkedHashSet<>();
            for (Map<String, Object> child : nodeMaps(source.get("children"))) {
                if ("structure".equals(child.get("kind"))) children.add(text(child.get("id")));
            }
            if (!source.containsKey("childOrder")) {
                // Zero or one structural child has no implicit adjacency. A
                // larger legacy source cannot silently lose its ordering.
                if (children.size() > 1) throw new IllegalStateException("Conflicting explicit and implicit composition childOrder");
                continue;
            }
            Map<String, Set<String>> order = readChildOrder(source.get("childOrder"), children);
            for (var entry : order.entrySet()) for (String previous : entry.getValue()) {
                String unit = aliases.get(entry.getKey()), before = aliases.get(previous);
                if (unit == null || before == null || unit.equals(before)) {
                    throw new IllegalStateException("Invalid merged composition childOrder endpoint");
                }
                if (declared.contains(unit) && declared.contains(before) && orderAncestors(combined, before).contains(unit)) continue;
                combined.get(unit).add(before);
            }
        }
        merged.put("childOrder", Map.of("after", reducedOrder(combined, combined.keySet())));
    }

    private static Map<String, Set<String>> readChildOrder(Object raw, Set<String> children) {
        if (!(raw instanceof Map<?, ?> record) || !record.keySet().equals(Set.of("after"))
                || !(record.get("after") instanceof List<?> pairs)) {
            throw new IllegalStateException("Invalid composition childOrder shape");
        }
        Map<String, Set<String>> needs = new LinkedHashMap<>();
        children.forEach(id -> needs.put(id, new LinkedHashSet<>()));
        for (Object pair : pairs) {
            if (!(pair instanceof Map<?, ?> fields) || !fields.keySet().equals(Set.of("unit", "after"))
                    || !(fields.get("unit") instanceof String unit)
                    || !(fields.get("after") instanceof String previous)
                    || !children.contains(unit) || !children.contains(previous) || unit.equals(previous)
                    || !needs.get(unit).add(previous)) {
                throw new IllegalStateException("Invalid composition childOrder pair");
            }
        }
        for (String unit : children) {
            if (orderAncestors(needs, unit).contains(unit)) {
                throw new IllegalStateException("Cyclic composition childOrder");
            }
            for (String previous : needs.get(unit)) for (String intermediate : needs.get(unit)) {
                if (!previous.equals(intermediate) && orderAncestors(needs, intermediate).contains(previous)) {
                    throw new IllegalStateException("Redundant composition childOrder pair");
                }
            }
        }
        return needs;
    }

    private static Set<String> orderAncestors(Map<String, Set<String>> needs, String unit) {
        Set<String> found = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(needs.getOrDefault(unit, Set.of()));
        while (!pending.isEmpty()) {
            String previous = pending.removeLast();
            if (found.add(previous)) pending.addAll(needs.getOrDefault(previous, Set.of()));
        }
        return found;
    }

    private static List<Map<String, Object>> reducedOrder(Map<String, Set<String>> needs, Set<String> surviving) {
        Map<String, Set<String>> closure = new LinkedHashMap<>();
        for (String unit : needs.keySet()) {
            Set<String> ancestors = orderAncestors(needs, unit);
            if (ancestors.contains(unit)) throw new IllegalStateException("Conflicting cyclic composition childOrder");
            closure.put(unit, ancestors);
        }
        List<Map<String, Object>> pairs = new ArrayList<>();
        for (String unit : surviving) for (String previous : surviving) {
            if (!closure.getOrDefault(unit, Set.of()).contains(previous)) continue;
            boolean redundant = surviving.stream().anyMatch(intermediate -> !intermediate.equals(previous)
                    && closure.getOrDefault(unit, Set.of()).contains(intermediate)
                    && closure.getOrDefault(intermediate, Set.of()).contains(previous));
            if (!redundant) pairs.add(Map.of("unit", unit, "after", previous));
        }
        return List.copyOf(pairs);
    }

    /** Deduplication can remove an empty intermediate wrapper. Preserve its
     * declared reachability, never derive a new edge from remaining array order. */
    private static List<Map<String, Object>> projectChildOrders(List<Map<String, Object>> nodes) {
        List<Map<String, Object>> projected = new ArrayList<>();
        for (Map<String, Object> node : nodes) {
            if (!"structure".equals(node.get("kind"))) { projected.add(node); continue; }
            Map<String, Object> copy = new LinkedHashMap<>(node);
            List<Map<String, Object>> children = projectChildOrders(nodeMaps(node.get("children")));
            copy.put("children", children);
            if (node.get("childOrder") instanceof Map<?, ?> order && order.get("after") instanceof List<?> pairs) {
                Set<String> surviving = new LinkedHashSet<>();
                for (Map<String, Object> child : children) if ("structure".equals(child.get("kind"))) surviving.add(text(child.get("id")));
                Map<String, Set<String>> needs = new LinkedHashMap<>();
                surviving.forEach(id -> needs.put(id, new LinkedHashSet<>()));
                for (Object raw : pairs) {
                    Map<?, ?> pair = (Map<?, ?>) raw;
                    String unit = (String) pair.get("unit"), previous = (String) pair.get("after");
                    needs.computeIfAbsent(unit, id -> new LinkedHashSet<>()).add(previous);
                    needs.putIfAbsent(previous, new LinkedHashSet<>());
                }
                copy.put("childOrder", Map.of("after", reducedOrder(needs, surviving)));
            }
            projected.add(copy);
        }
        return projected;
    }

    private static Map<String, Object> leafMetadata(Map<String, Object> node) {
        Map<String, Object> metadata = new LinkedHashMap<>(node);
        metadata.remove("children");
        if (supportsProjectionRole(text(node.get("kind")))) {
            metadata.remove("kind");
            metadata.remove("projectionRole");
            metadata.remove("acquisitionPlacement");
        }
        return metadata;
    }

    private static Map<String, Object> preferredSource(List<Map<String, Object>> sources) {
        return sources.stream()
                .filter(source -> "canonicalSubtree".equals(source.get("kind")))
                .findFirst()
                .orElse(sources.getFirst());
    }

    private static void applyTargetDominantProjectionRole(
            Map<String, Object> merged,
            List<Map<String, Object>> sources) {
        if (!supportsProjectionRole(text(merged.get("kind")))) {
            return;
        }
        boolean hasTarget = sources.stream().anyMatch(CourseProfileCompositionViewMerger::isTarget);
        boolean hasPrerequisiteOnly = sources.stream()
                .anyMatch(source -> "prerequisiteOnly".equals(source.get("projectionRole")));
        sources.stream().filter(CourseProfileCompositionViewMerger::isTarget).findFirst().ifPresent(target -> {
            for (String field : List.of("displayLabel", "displayLabelEn")) {
                if (target.containsKey(field)) merged.put(field, target.get(field));
                else merged.remove(field);
            }
        });
        if (hasTarget && hasPrerequisiteOnly) {
            merged.put("projectionRole", "target");
        }
        if (!hasTarget && "goalEntry".equals(merged.get("kind"))
                && sources.stream().anyMatch(source -> Boolean.TRUE.equals(source.get("acquisitionPlacement")))) {
            merged.put("acquisitionPlacement", true);
        } else {
            // A target already has a visible place; a subtree/cluster never
            // inherits a leaf-only acquisition capability.
            merged.remove("acquisitionPlacement");
        }
    }

    private static boolean isAcquisitionLeaf(GoalReference reference,
            BiFunction<String, String, Set<String>> resolver) {
        return "goalEntry".equals(reference.kind()) && Boolean.TRUE.equals(reference.node().get("acquisitionPlacement"))
                && reference.goalIds().equals(resolver.apply("canonicalSubtree", text(reference.node().get("goalId"))));
    }

    private static boolean isTarget(Map<String, Object> node) {
        Object role = node.get("projectionRole");
        return role == null || "target".equals(role);
    }

    private static boolean supportsProjectionRole(String kind) {
        return "canonicalSubtree".equals(kind) || "goalEntry".equals(kind);
    }

    private static boolean allProfileEquivalentIds(List<String> values) {
        if (values.stream().anyMatch(String::isBlank)) {
            return false;
        }
        String expected = normalizedId(values.getFirst());
        return values.stream().allMatch(value -> hasIdProfileToken(value) && normalizedId(value).equals(expected));
    }

    private static boolean allProfileEquivalentLabels(List<String> values) {
        if (values.stream().anyMatch(String::isBlank)) {
            return false;
        }
        String expected = normalizedLabel(values.getFirst());
        return values.stream()
                .allMatch(value -> hasLabelProfileToken(value) && normalizedLabel(value).equals(expected));
    }

    private static String normalizedId(String value) {
        return replaceIdProfileToken(value, "{profile}").toLowerCase(Locale.ROOT);
    }

    private static String combinedId(String value) {
        return replaceIdProfileToken(value, "gk-lk");
    }

    private static String replaceIdProfileToken(String value, String replacementToken) {
        Matcher matcher = ID_PROFILE_TOKEN.matcher(value);
        StringBuilder result = new StringBuilder();
        while (matcher.find()) {
            matcher.appendReplacement(
                    result,
                    Matcher.quoteReplacement(matcher.group(1) + replacementToken));
        }
        matcher.appendTail(result);
        return result.toString();
    }

    private static String normalizedLabel(String value) {
        String normalized = LABEL_LONG_PROFILE_TOKEN.matcher(value).replaceAll("{profile}");
        return LABEL_SHORT_PROFILE_TOKEN.matcher(normalized)
                .replaceAll("{profile}")
                .toLowerCase(Locale.ROOT);
    }

    private static String combinedLabel(String value) {
        if (LABEL_LONG_PROFILE_TOKEN.matcher(value).find()) {
            return LABEL_LONG_PROFILE_TOKEN.matcher(value).replaceAll("Grund- und Leistungskurs");
        }
        return LABEL_SHORT_PROFILE_TOKEN.matcher(value).replaceAll("GK + LK");
    }

    private static String combinedDivergentLabel(List<String> values) {
        List<String> neutralLabels = values.stream()
                .map(CourseProfileCompositionViewMerger::withoutProfileLabel)
                .distinct()
                .sorted()
                .toList();
        if (neutralLabels.stream().allMatch(label -> label.contains(":"))) {
            List<String> prefixes = neutralLabels.stream()
                    .map(label -> label.substring(0, label.indexOf(':')).trim())
                    .distinct()
                    .toList();
            if (prefixes.size() == 1) {
                String suffixes = neutralLabels.stream()
                        .map(label -> label.substring(label.indexOf(':') + 1).trim())
                        .distinct()
                        .sorted()
                        .reduce((left, right) -> left + " / " + right)
                        .orElse("");
                return prefixes.getFirst() + " (GK + LK): " + suffixes;
            }
        }
        return "GK + LK: " + String.join(" / ", neutralLabels);
    }

    private static String withoutProfileLabel(String value) {
        String neutral = LABEL_LONG_PROFILE_TOKEN.matcher(value).replaceAll("");
        neutral = LABEL_SHORT_PROFILE_TOKEN.matcher(neutral).replaceAll("");
        return neutral
                .replaceAll("\\(\\s*\\)", "")
                .replaceAll("\\s+([,:;])", "$1")
                .replaceAll("\\s{2,}", " ")
                .trim();
    }

    private static boolean hasIdProfileToken(String value) {
        return ID_PROFILE_TOKEN.matcher(value).find();
    }

    private static boolean hasLabelProfileToken(String value) {
        return LABEL_LONG_PROFILE_TOKEN.matcher(value).find()
                || LABEL_SHORT_PROFILE_TOKEN.matcher(value).find();
    }

    private static boolean allEqual(List<String> values) {
        return values.stream().allMatch(values.getFirst()::equals);
    }

    private static IllegalStateException conflict(Map<String, Object> node) {
        return new IllegalStateException(
                "Conflicting node metadata while merging composition views: " + nodeSignature(node));
    }

    /** Two regular sections with one exact ID, one declared as a learning unit and the other not. */
    private static boolean declaredInOneProfile(Map<String, Object> first, Map<String, Object> candidate) {
        if (!"structure".equals(first.get("kind")) || !"structure".equals(candidate.get("kind"))
                || first.containsKey("extension") || candidate.containsKey("extension")
                || declaresUnit(first) == declaresUnit(candidate)) {
            return false;
        }
        String id = text(first.get("id"));
        return !id.isBlank() && id.equals(text(candidate.get("id")));
    }

    private static String groupingKey(Map<String, Object> node) {
        if (!"structure".equals(text(node.get("kind")))) {
            return leafIdentity(node);
        }
        if (declaresUnit(node)) {
            return "unit:" + text(node.get("id"));
        }
        if (node.get("extension") instanceof Map<?, ?> extension) {
            return "extension:" + text(extension.get("id"));
        }
        String id = text(node.get("id"));
        if (!id.isBlank()) {
            return "structure:" + normalizedId(id);
        }
        return "structure-label:" + normalizedLabel(text(node.get("label")));
    }

    private static String nodeSignature(Map<String, Object> node) {
        String kind = text(node.get("kind"));
        return switch (kind) {
            case "structure" -> "structure:" + text(node.getOrDefault("id", node.get("label")));
            case "canonicalSubtree", "goalEntry" -> kind + ":" + text(node.get("goalId"));
            case "landscapeEntry" -> kind + ":" + text(node.get("landscapeId"));
            default -> kind + ":" + node.hashCode();
        };
    }

    private static String leafIdentity(Map<String, Object> node) {
        String kind = text(node.get("kind"));
        if (supportsProjectionRole(kind)) {
            return "goal:" + text(node.get("goalId"));
        }
        return nodeSignature(node);
    }

    private static List<Map<String, Object>> nodeMaps(Object value) {
        if (!(value instanceof List<?> list)) {
            return List.of();
        }
        List<Map<String, Object>> nodes = new ArrayList<>();
        for (Object entry : list) {
            if (entry instanceof Map<?, ?> raw) {
                Map<String, Object> node = new LinkedHashMap<>();
                raw.forEach((key, child) -> {
                    if (key instanceof String text) {
                        node.put(text, child);
                    }
                });
                nodes.add(node);
            }
        }
        return nodes;
    }

    private static String text(Object value) {
        return value instanceof String string ? string : "";
    }

    private static Map<String, Object> deepFreeze(Map<String, Object> source) {
        Map<String, Object> frozen = new LinkedHashMap<>();
        source.forEach((key, value) -> {
            if (value instanceof Map<?, ?> rawMap) {
                Map<String, Object> child = new LinkedHashMap<>();
                rawMap.forEach((childKey, childValue) -> {
                    if (childKey instanceof String textKey) {
                        child.put(textKey, childValue);
                    }
                });
                frozen.put(key, deepFreeze(child));
            } else if (value instanceof List<?> list) {
                frozen.put(key, list.stream()
                        .map(entry -> entry instanceof Map<?, ?> rawEntry ? freezeRawMap(rawEntry) : entry)
                        .toList());
            } else {
                frozen.put(key, value);
            }
        });
        return Collections.unmodifiableMap(frozen);
    }

    private static Map<String, Object> freezeRawMap(Map<?, ?> rawMap) {
        Map<String, Object> child = new LinkedHashMap<>();
        rawMap.forEach((key, value) -> {
            if (key instanceof String textKey) {
                child.put(textKey, value);
            }
        });
        return deepFreeze(child);
    }

    private record GoalReference(
            Map<String, Object> node,
            String kind,
            String projectionRole,
            Set<String> goalIds,
            Map<String, Object> presentationMetadata) {
    }

    private record NodeGroup(String key, List<Map<String, Object>> nodes) {

        private NodeGroup(Map<String, Object> first) {
            this(groupingKey(first), new ArrayList<>());
        }

        private boolean accepts(Map<String, Object> candidate) {
            if (!key.equals(groupingKey(candidate))) {
                // A section that only one profile declares as a learning unit is still one section (3 December 2026).
                return declaredInOneProfile(nodes.getFirst(), candidate);
            }
            Map<String, Object> first = nodes.getFirst();
            if (!"structure".equals(text(first.get("kind")))
                    || !"structure".equals(text(candidate.get("kind")))) {
                return true;
            }
            if (first.containsKey("extension")) {
                return true;
            }
            String firstId = text(first.get("id"));
            String candidateId = text(candidate.get("id"));
            if (firstId.equals(candidateId)) {
                return true;
            }
            if (!allProfileEquivalentIds(List.of(firstId, candidateId))) {
                return false;
            }
            String firstLabel = text(first.get("label"));
            String candidateLabel = text(candidate.get("label"));
            return firstLabel.equals(candidateLabel)
                    || allProfileEquivalentLabels(List.of(firstLabel, candidateLabel))
                    || nodeListsContentEquivalent(
                            nodeMaps(first.get("children")),
                            nodeMaps(candidate.get("children")));
        }

        private void add(Map<String, Object> node) {
            nodes.add(node);
        }
    }

    private static final class MergeState {

        private final Map<String, Map<String, Object>> retainedLeaves = new LinkedHashMap<>();
        // Tree traversal copies node maps, so compare the discarded support
        // reference by value. Its role differs from the retained actual target.
        private final Set<Map<String, Object>> discardedLeaves = new HashSet<>();
        private final boolean preserveOccurrences;

        private MergeState() {
            this(false);
        }

        private MergeState(boolean preserveOccurrences) {
            this.preserveOccurrences = preserveOccurrences;
        }

        private Map<String, Object> retainLeaf(Map<String, Object> candidate) {
            if (preserveOccurrences) return candidate;
            String key = leafIdentity(candidate);
            Map<String, Object> retained = retainedLeaves.get(key);
            if (retained == null) {
                retainedLeaves.put(key, candidate);
                return candidate;
            }
            validateLeafMetadata(List.of(retained, candidate));
            List<Map<String, Object>> sources = List.of(new LinkedHashMap<>(retained), candidate);
            if (!isTarget(retained) && !isTarget(candidate)) {
                boolean retainedPlacement = Boolean.TRUE.equals(retained.get("acquisitionPlacement"));
                boolean candidatePlacement = Boolean.TRUE.equals(candidate.get("acquisitionPlacement"));
                if (candidatePlacement && !retainedPlacement) {
                    // The capability belongs to this authored location. Never
                    // copy it onto an earlier, unmarked exclusion/support ref.
                    Map<String, Object> replacement = new LinkedHashMap<>(candidate);
                    discardedLeaves.add(retained);
                    retainedLeaves.put(key, replacement);
                    return replacement;
                }
                if (retainedPlacement && !candidatePlacement) return null;
            }
            if (!isTarget(retained) && isTarget(candidate)) {
                Map<String, Object> replacement = new LinkedHashMap<>(preferredSource(sources));
                applyTargetDominantProjectionRole(replacement, sources);
                discardedLeaves.add(retained);
                retainedLeaves.put(key, replacement);
                return replacement;
            }
            boolean candidateIsPreferred = "canonicalSubtree".equals(candidate.get("kind"))
                    && !"canonicalSubtree".equals(retained.get("kind"));
            if (candidateIsPreferred) {
                Map<String, Object> replacement = new LinkedHashMap<>(candidate);
                retained.clear();
                retained.putAll(replacement);
            }
            applyTargetDominantProjectionRole(retained, sources);
            return null;
        }
    }
}
