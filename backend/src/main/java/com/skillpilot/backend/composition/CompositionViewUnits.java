package com.skillpilot.backend.composition;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.Predicate;
import java.util.regex.Pattern;

/**
 * Learning units of a composition view. Since 3 December 2026 every {@code structure} node that holds a regular
 * target below it is a learning unit of the view's course, in every view format: its id and labels are the node's,
 * the nearest section above is its parent, its order among the sibling units is the parent's {@code childOrder.after}
 * projected onto them, the targets under it and under no deeper section are its own goals, and its first child is the
 * candidate opening (an opening when that child is an orientation goal). A {@code learningUnit} object (format 1.4)
 * only adds authored facts, promise and revision, and marks the unit as declared; {@code learningUnitCoverage} is
 * derived, a stated value is checked. The single root structure of a view is such a unit too, found from the structure
 * itself and named by its node id (focus {@code composition:<view>:structure:<node>}), while the Cockpit, which unwraps
 * that root onto the canonical root or a stage goal, focuses the anchor goal: a known difference since 3 December 2026,
 * harmless as long as no runtime path reads an undeclared root unit and no view declares its root.
 *
 * <p>Loading refuses a view only for level 1: a broken format or declaration, rule 1 (connected), a structure node ID
 * used twice in one view, and rule 3 (one place: a target under two units of one view). Rule 2 (opening) and rule 4
 * (Land family) are measured: they are {@link Finding findings}, never refusals. The runtime opens a unit through a
 * declaration or a learning material; {@link #declaredUnits} keeps the declared units of a 1.4 view as the runtime
 * has read them since 1 December 2026.
 */
public final class CompositionViewUnits {
    public static final String VERSION = "1.4";
    public static final String SCHEMA = "https://skillpilot.com/schemas/composition-view/v1.4/composition-view.schema.json";
    public static final String DECLARATION = "learningUnit";
    public static final String COVERAGE = "learningUnitCoverage";
    private static final Set<String> DECLARATION_FIELDS = Set.of("promise", "promiseEn", "revision");
    private static final Pattern SLUG = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");
    private static final Pattern REVISION = Pattern.compile("[0-9]{4}-[0-9]{2}-[0-9]{2}-v[1-9][0-9]*");

    private CompositionViewUnits() {}

    /** One declared unit of a view, as read from the (possibly extension-filtered) source tree. */
    public record Unit(String viewId, String nodeId, String label, String labelEn, String parentNodeId,
            Map<String, Object> declaration, String firstChildGoalId, List<String> targetGoalIds,
            List<String> preparationGoalIds, List<String> childUnitIds, List<String> after, int order,
            List<String> ancestry, String extensionId, boolean declared) {
        /** The projected structure goal of the node: the unit's focus in the learner's tree. */
        public String focusId() {
            return "composition:" + viewId + ":structure:" + nodeId;
        }

        /** The unit's opening: its authored first child when that is an orientation goal; null without one. */
        public String openingGoalId(Predicate<String> isOrientation) {
            return firstChildGoalId != null && isOrientation != null && isOrientation.test(firstChildGoalId) ? firstChildGoalId : null;
        }
    }

    /**
     * A measured finding of the unit rules (3 December 2026): level 2 a blunder, level 3 the course level. Level 1
     * refuses the view instead. {@code location} names the view, {@code unit} the node (null for the whole view).
     */
    public record Finding(int level, String rule, String location, String unit, String detail) {}

    /** Rule names of the findings the backend measures. */
    public static final String RULE_OPENING = "opening";
    public static final String RULE_FAMILY = "family";
    public static final String RULE_ONE_PLACE = "onePlace";

    public static boolean isUnitsFormat(Map<String, Object> view) {
        return view != null && VERSION.equals(view.get("viewFormatVersion"));
    }

    /** Whether the view carries either field of format 1.4. */
    public static boolean carriesUnitFields(Map<String, Object> view) {
        return view != null && (view.containsKey(COVERAGE) || declares(view.get("rootNodes")));
    }

    private static boolean declares(Object nodes) {
        if (!(nodes instanceof List<?> list)) return false;
        for (Object raw : list) {
            if (raw instanceof Map<?, ?> node && (node.containsKey(DECLARATION) || declares(node.get("children")))) return true;
        }
        return false;
    }

    public static boolean statesCompleteCoverage(Map<String, Object> view) {
        return isUnitsFormat(view) && "complete".equals(view.get(COVERAGE));
    }

    /**
     * The learning units of a view of any format in tree order, parents before their children: every structure node
     * that holds a regular target below it. A declared node is marked {@link Unit#declared()}.
     */
    public static List<Unit> units(Map<String, Object> view) {
        if (view == null) return List.of();
        return collectUnits(view, CompositionViewUnits::holdsTarget, false);
    }

    /**
     * The units declared on nodes of a 1.4 view ({@code learningUnit}), read as the runtime has read them since
     * 1 December 2026: the nearest declared ancestor is the parent, the goals under no deeper declared node are own
     * goals, the order and after are those among the declared siblings. The runtime's guided entry, unit progress and
     * card scope stay with these units; every other section reaches the learner through the section path.
     */
    public static List<Unit> declaredUnits(Map<String, Object> view) {
        if (!isUnitsFormat(view)) return List.of();
        return collectUnits(view, node -> node.containsKey(DECLARATION), true);
    }

    /** Whether a structure node holds a regular target (a goal reference without {@code prerequisiteOnly}) below it. */
    public static boolean holdsTarget(Map<String, Object> node) {
        for (Map<String, Object> child : nodes(node.get("children"))) {
            Object kind = child.get("kind");
            if ("structure".equals(kind)) {
                if (holdsTarget(child)) return true;
            } else if (("goalEntry".equals(kind) || "canonicalSubtree".equals(kind)) && child.get("goalId") instanceof String
                    && isTarget(child)) {
                return true;
            }
        }
        return false;
    }

    /**
     * The units of a view by {@code isUnit}. With {@code passUp} the goals of a section that is no unit belong to the
     * nearest unit above it (the runtime's declared units: an undeclared section reaches it through that unit); without
     * it they belong to none (the section rule: a section without a target holds only preparation places, and those
     * stay outside every unit, as in the TypeScript projection).
     */
    private static List<Unit> collectUnits(Map<String, Object> view, Predicate<Map<String, Object>> isUnit, boolean passUp) {
        String viewId = String.valueOf(view.get("viewId"));
        List<Builder> builders = new ArrayList<>();
        Map<String, List<Builder>> siblingsByParent = new LinkedHashMap<>();
        Map<String, Map<String, Object>> structures = new HashMap<>();
        collect(nodes(view.get("rootNodes")), null, null, viewId, builders, siblingsByParent, structures, new ArrayList<>(), isUnit, passUp);
        for (var entry : siblingsByParent.entrySet()) {
            Map<String, Object> parent = structures.get(entry.getKey());
            if (parent == null || !(parent.get("childOrder") instanceof Map<?, ?> order)) continue;
            Set<String> declared = new LinkedHashSet<>();
            entry.getValue().forEach(unit -> declared.add(unit.nodeId));
            Map<String, Set<String>> projected = projectOrder(order.get("after"), declared);
            for (Builder unit : entry.getValue()) unit.after.addAll(projected.getOrDefault(unit.nodeId, Set.of()));
        }
        siblingsByParent.values().forEach(siblings -> { for (int i = 0; i < siblings.size(); i++) siblings.get(i).order = i; });
        return builders.stream().map(Builder::build).toList();
    }

    private static final class Builder {
        final String viewId;
        final String nodeId;
        final String label;
        final String labelEn;
        final String parentNodeId;
        final Map<String, Object> declaration;
        final String firstChildGoalId;
        final String treeParentId;
        final List<String> targets = new ArrayList<>();
        final List<String> preparations = new ArrayList<>();
        final List<String> children = new ArrayList<>();
        final Set<String> after = new TreeSet<>();
        final List<String> ancestry;
        final String extensionId;
        final boolean declared;
        int order;

        Builder(String viewId, Map<String, Object> node, String parentNodeId, String treeParentId, List<String> ancestry) {
            this.ancestry = List.copyOf(ancestry);
            this.extensionId = node.get("extension") instanceof Map<?, ?> extension && extension.get("id") instanceof String id ? id : null;
            this.viewId = viewId;
            this.nodeId = String.valueOf(node.get("id"));
            this.label = node.get("label") instanceof String text ? text : null;
            this.labelEn = node.get("labelEn") instanceof String text ? text : null;
            this.parentNodeId = parentNodeId;
            this.declaration = node.get(DECLARATION) instanceof Map<?, ?> map ? copy(map) : Map.of();
            List<Map<String, Object>> children = nodes(node.get("children"));
            Map<String, Object> first = children.isEmpty() ? null : children.getFirst();
            // The opening candidate is the authored first child when it names a goal as a target (goalEntry or canonicalSubtree).
            this.firstChildGoalId = first != null && ("goalEntry".equals(first.get("kind")) || "canonicalSubtree".equals(first.get("kind")))
                    && isTarget(first) && first.get("goalId") instanceof String goal ? goal : null;
            this.treeParentId = treeParentId;
            this.declared = node.containsKey(DECLARATION);
        }

        Unit build() {
            return new Unit(viewId, nodeId, label, labelEn, parentNodeId, declaration, firstChildGoalId,
                    List.copyOf(targets), List.copyOf(preparations), List.copyOf(children), List.copyOf(after), order,
                    ancestry, extensionId, declared);
        }
    }

    private static void collect(List<Map<String, Object>> nodes, Builder unit, String treeParentId, String viewId,
            List<Builder> builders, Map<String, List<Builder>> siblingsByParent, Map<String, Map<String, Object>> structures,
            List<String> path, Predicate<Map<String, Object>> isUnit, boolean passUp) {
        for (Map<String, Object> node : nodes) {
            String kind = String.valueOf(node.get("kind"));
            if ("structure".equals(kind)) {
                String id = String.valueOf(node.get("id"));
                structures.putIfAbsent(id, node);
                if (isUnit.test(node)) {
                    Builder declared = new Builder(viewId, node, unit == null ? null : unit.nodeId, treeParentId, path);
                    builders.add(declared);
                    if (unit != null) unit.children.add(declared.nodeId);
                    siblingsByParent.computeIfAbsent(treeParentId == null ? "" : treeParentId, ignored -> new ArrayList<>()).add(declared);
                    path.add(pathEntry(node));
                    collect(nodes(node.get("children")), declared, id, viewId, builders, siblingsByParent, structures, path, isUnit, passUp);
                } else {
                    path.add(pathEntry(node));
                    // Under the section rule no unit lies below a section without a target (holdsTarget is recursive).
                    collect(nodes(node.get("children")), passUp ? unit : null, id, viewId, builders, siblingsByParent, structures, path,
                            isUnit, passUp);
                }
                path.removeLast();
            } else if (unit != null && node.get("goalId") instanceof String goal
                    && ("goalEntry".equals(kind) || "canonicalSubtree".equals(kind))) {
                if (isTarget(node)) unit.targets.add(goal);
                else if ("goalEntry".equals(kind) && Boolean.TRUE.equals(node.get("acquisitionPlacement"))) unit.preparations.add(goal);
            }
        }
    }

    /** A structure node as an entry of a unit's ancestry: its id, and an elective node as {@code <id>#<extension>}. */
    private static String pathEntry(Map<String, Object> node) {
        String id = String.valueOf(node.get("id"));
        return node.get("extension") instanceof Map<?, ?> extension && extension.get("id") instanceof String extensionId
                ? id + "#" + extensionId : id;
    }

    /** A parent's declared child order, with its reachability kept through the undeclared siblings, reduced onto the declared ones. */
    private static Map<String, Set<String>> projectOrder(Object pairs, Set<String> declared) {
        Map<String, Set<String>> needs = new HashMap<>();
        if (pairs instanceof List<?> list) {
            for (Object raw : list) {
                if (raw instanceof Map<?, ?> pair && pair.get("unit") instanceof String unit && pair.get("after") instanceof String after) {
                    needs.computeIfAbsent(unit, ignored -> new LinkedHashSet<>()).add(after);
                }
            }
        }
        Map<String, Set<String>> closure = new HashMap<>();
        for (String id : declared) {
            Set<String> found = new LinkedHashSet<>();
            List<String> pending = new ArrayList<>(needs.getOrDefault(id, Set.of()));
            while (!pending.isEmpty()) {
                String previous = pending.removeLast();
                if (found.add(previous)) pending.addAll(needs.getOrDefault(previous, Set.of()));
            }
            closure.put(id, found);
        }
        Map<String, Set<String>> projected = new HashMap<>();
        for (String unit : declared) {
            for (String previous : declared) {
                if (!closure.get(unit).contains(previous)) continue;
                boolean through = declared.stream().anyMatch(middle -> !middle.equals(previous) && !middle.equals(unit)
                        && closure.get(unit).contains(middle) && closure.get(middle).contains(previous));
                if (!through) projected.computeIfAbsent(unit, ignored -> new TreeSet<>()).add(previous);
            }
        }
        return projected;
    }

    /** One atomic target of a view: its owning unit (null outside every unit) and the structure nodes above it. */
    public record Target(String owner, List<String> nodes) {}

    private record Assignment(boolean target, int priority, int distance) {
        /** As in TypeScript (collectCompositionProjectionRoleGoalIds): goalEntry before canonicalSubtree, then nearer, then target. */
        boolean moreSpecificThan(Assignment other) {
            if (other == null) return true;
            if (priority != other.priority) return priority > other.priority;
            if (distance != other.distance) return distance < other.distance;
            return target && !other.target;
        }
    }

    /**
     * The atomic targets of a view with their owners. Roles follow the TypeScript projection: a goalEntry names one
     * goal, a canonicalSubtree its goal and every descendant (through the contains graph where given), and the most
     * specific reference decides whether a goal is a target or only a preparation. A canonical subtree counts with its
     * atomic targets; a preparation, however nested, owns nothing. The first place of a goal wins; a second place
     * under another owner is reported in {@code duplicates}. The owners are the declared units (format 1.4), as the
     * family rule and the profile merge have read them since 1 December 2026; see {@link #sectionOwnership}.
     */
    public static Map<String, Target> ownership(Map<String, Object> view, Map<String, List<String>> contains, List<String> duplicates) {
        return ownership(view, contains, duplicates, node -> node.containsKey(DECLARATION), false);
    }

    /**
     * The atomic targets of a view with their owning units by the rule of 3 December 2026: the nearest section above
     * each place. Roles and the first place are as in {@link #ownership}. A goal that an elective extension shares with
     * another place (composition view 1.3: the extension holds it as its member, the selection decides) is no second
     * place.
     */
    public static Map<String, Target> sectionOwnership(Map<String, Object> view, Map<String, List<String>> contains,
            List<String> duplicates) {
        return ownership(view, contains, duplicates, CompositionViewUnits::holdsTarget, true);
    }

    private static Map<String, Target> ownership(Map<String, Object> view, Map<String, List<String>> contains, List<String> duplicates,
            Predicate<Map<String, Object>> isUnit, boolean sharedExtensionMembers) {
        Map<String, Assignment> roles = new HashMap<>();
        assignRoles(nodes(view.get("rootNodes")), contains, roles);
        Map<String, Target> owners = new LinkedHashMap<>();
        Set<String> inExtension = sharedExtensionMembers ? new HashSet<>() : null;
        collectOwnership(nodes(view.get("rootNodes")), null, new ArrayList<>(), contains, roles, owners, duplicates, isUnit,
                inExtension, false);
        return owners;
    }

    private static void assignRoles(List<Map<String, Object>> nodes, Map<String, List<String>> contains, Map<String, Assignment> roles) {
        for (Map<String, Object> node : nodes) {
            String kind = String.valueOf(node.get("kind"));
            if ("structure".equals(kind)) {
                assignRoles(nodes(node.get("children")), contains, roles);
                continue;
            }
            if (!(node.get("goalId") instanceof String goal)) continue;
            boolean target = isTarget(node);
            if ("goalEntry".equals(kind)) {
                assign(roles, goal, new Assignment(target, 2, 0));
            } else if ("canonicalSubtree".equals(kind)) {
                Map<String, Integer> distances = new HashMap<>();
                List<Map.Entry<String, Integer>> queue = new ArrayList<>(List.of(Map.entry(goal, 0)));
                for (int index = 0; index < queue.size(); index++) {
                    var entry = queue.get(index);
                    Integer known = distances.get(entry.getKey());
                    if (known != null && known <= entry.getValue()) continue;
                    distances.put(entry.getKey(), entry.getValue());
                    assign(roles, entry.getKey(), new Assignment(target, 1, entry.getValue()));
                    if (contains != null) {
                        for (String child : contains.getOrDefault(entry.getKey(), List.of())) queue.add(Map.entry(child, entry.getValue() + 1));
                    }
                }
            }
        }
    }

    private static void assign(Map<String, Assignment> roles, String goal, Assignment assignment) {
        if (assignment.moreSpecificThan(roles.get(goal))) roles.put(goal, assignment);
    }

    /**
     * {@code inExtension} (null: not tracked) collects the goals placed inside an elective extension; a goal placed there
     * and in another place is a shared extension member, not a second place.
     */
    private static void collectOwnership(List<Map<String, Object>> nodes, String unit, List<String> path, Map<String, List<String>> contains,
            Map<String, Assignment> roles, Map<String, Target> owners, List<String> duplicates, Predicate<Map<String, Object>> isUnit,
            Set<String> inExtension, boolean extension) {
        for (Map<String, Object> node : nodes) {
            String kind = String.valueOf(node.get("kind"));
            if ("structure".equals(kind)) {
                path.add(String.valueOf(node.get("id")));
                collectOwnership(nodes(node.get("children")), isUnit.test(node) ? String.valueOf(node.get("id")) : unit,
                        path, contains, roles, owners, duplicates, isUnit, inExtension, extension || node.containsKey("extension"));
                path.removeLast();
                continue;
            }
            if (!isTarget(node) || !(node.get("goalId") instanceof String goal)) continue;
            List<String> atoms = "canonicalSubtree".equals(kind) ? leaves(goal, contains) : List.of(goal);
            for (String atom : atoms) {
                Assignment role = roles.get(atom);
                if (role == null || !role.target()) continue;
                boolean shared = inExtension != null && (extension || inExtension.contains(atom));
                if (inExtension != null && extension) inExtension.add(atom);
                Target known = owners.get(atom);
                if (known == null) owners.put(atom, new Target(unit, List.copyOf(path)));
                else if (shared) {
                    // An elective extension shares the goal with another place: the selection decides, no second place.
                } else if (!java.util.Objects.equals(known.owner(), unit)) {
                    duplicates.add(atom + " under " + (known.owner() == null ? "no unit" : known.owner()) + " and "
                            + (unit == null ? "no unit" : unit));
                }
            }
        }
    }

    private static List<String> leaves(String goal, Map<String, List<String>> contains) {
        if (contains == null) return List.of(goal);
        List<String> atoms = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        List<String> pending = new ArrayList<>(List.of(goal));
        while (!pending.isEmpty()) {
            String current = pending.removeLast();
            if (!seen.add(current)) continue;
            List<String> children = contains.getOrDefault(current, List.of());
            if (children.isEmpty()) atoms.add(current);
            else pending.addAll(children.reversed());
        }
        return atoms;
    }

    public static List<Finding> validateSource(Map<String, Object> view, String location) {
        return validateSource(view, location, null, null);
    }

    public static List<Finding> validateSource(Map<String, Object> view, String location, Map<String, List<String>> contains) {
        return validateSource(view, location, contains, null);
    }

    /**
     * The checks of an authored view at load, for every format. Level 1 refuses the view: a lower format carrying a
     * field of 1.4; in a 1.4 view a broken declaration or schema binding, rule 1 (connected), a stated coverage other
     * than "partial" or "complete" and rule 3 among its declared units as before; in any view a structure node ID
     * used twice (a section nested in itself or at two places: one ID names one section, as after a merge), rule 3
     * (one place: an atomic target under two units, canonical subtrees expanded through the contains graph where given; a goal an
     * elective extension shares with another place is no second place, as composition view 1.3 allows), and a stated
     * "complete" coverage with a target outside every unit. The rest is returned as findings: a target both under a unit and outside every unit
     * (level 2), and, where the orientation goals are known, rule 2 per unit with own goals (level 3: no opening, an
     * own orientation goal that is not the first child, more than one).
     */
    public static List<Finding> validateSource(Map<String, Object> view, String location, Map<String, List<String>> contains,
            Predicate<String> isOrientation) {
        validateDeclarations(view, location);
        requireOnePlacePerSection(nodes(view.get("rootNodes")), new HashSet<>(), location);
        List<Finding> findings = new ArrayList<>();
        String viewId = String.valueOf(view.get("viewId"));
        if (isUnitsFormat(view)) {
            // Rule 3 among the declared units, as before 3 December 2026 (an elective extension shares no goal with them).
            List<String> declaredDuplicates = new ArrayList<>();
            ownership(view, contains, declaredDuplicates);
            require(declaredDuplicates.isEmpty(), location, "goals are targets in two places: " + declaredDuplicates + " (one place)");
        }
        List<String> duplicates = new ArrayList<>();
        Map<String, Target> owners = sectionOwnership(view, contains, duplicates);
        List<String> twoUnits = duplicates.stream().filter(duplicate -> !duplicate.contains("no unit")).toList();
        require(twoUnits.isEmpty(), location, "goals are targets in two places: " + twoUnits + " (one place)");
        duplicates.stream().filter(duplicate -> duplicate.contains("no unit")).forEach(duplicate -> findings.add(new Finding(2,
                RULE_ONE_PLACE, viewId, null, "a target lies under a unit and outside every unit: " + duplicate)));
        checkStatedCoverage(view, location, owners);
        if (isOrientation == null) return findings;
        Map<String, List<String>> ownByUnit = new HashMap<>();
        owners.forEach((goal, target) -> {
            if (target.owner() != null) ownByUnit.computeIfAbsent(target.owner(), ignored -> new ArrayList<>()).add(goal);
        });
        Set<String> seen = new HashSet<>();
        for (Unit unit : units(view)) {
            if (!seen.add(unit.nodeId())) continue;
            List<String> own = ownByUnit.getOrDefault(unit.nodeId(), List.of());
            if (own.isEmpty()) continue;
            List<String> openings = own.stream().filter(isOrientation).toList();
            if (openings.size() > 1) {
                findings.add(new Finding(3, RULE_OPENING, viewId, unit.nodeId(), "the unit has " + openings.size() + " own orientation goals"));
            } else if (openings.size() == 1 && !openings.getFirst().equals(unit.firstChildGoalId())) {
                findings.add(new Finding(3, RULE_OPENING, viewId, unit.nodeId(),
                        "its orientation goal " + openings.getFirst() + " is not its authored first child"));
            } else if (openings.isEmpty()) {
                findings.add(new Finding(3, RULE_OPENING, viewId, unit.nodeId(), "the unit has own goals but no opening"));
            }
        }
        return findings;
    }

    /**
     * The checks of a tree the runtime builds for a learner (a stored extension choice, a merged pair of course
     * profiles). They refuse what they refused before 3 December 2026 except rule 2: in a 1.4 tree a broken
     * declaration, rule 1, and rule 3 among its declared units; a stated "complete" coverage with a target outside
     * every unit. Undeclared sections are never refused here, so no learner loses a tree that loaded before.
     */
    public static void validateTree(Map<String, Object> view, String location, Map<String, List<String>> contains) {
        validateDeclarations(view, location);
        if (!isUnitsFormat(view)) return;
        List<String> duplicates = new ArrayList<>();
        ownership(view, contains, duplicates);
        require(duplicates.isEmpty(), location, "goals are targets in two places: " + duplicates + " (one place)");
        checkStatedCoverage(view, location, sectionOwnership(view, contains, new ArrayList<>()));
    }

    /**
     * The course profiles merged for one learner (3 December 2026), in their merge order: a unit that the views place
     * under different parent sections (compared without their course-profile tokens) is a finding of level 2 (family,
     * merged), never a refusal. The merged tree keeps the parent of the first view that carries a section ID, so its
     * units form a forest; a section the profiles spell differently stays two sections there.
     */
    public static List<Finding> validateMergedParents(List<Map<String, Object>> views, String location) {
        List<Finding> findings = new ArrayList<>();
        Map<String, String> firstParent = new HashMap<>();
        Map<String, String> firstView = new HashMap<>();
        Map<String, String> firstNode = new HashMap<>();
        for (Map<String, Object> view : views) {
            String viewId = String.valueOf(view.get("viewId"));
            Set<String> seen = new HashSet<>();
            for (Unit unit : units(view)) {
                String key = CourseProfileCompositionViewMerger.parentKey(unit.nodeId());
                if (!seen.add(key)) continue;
                String parent = unit.ancestry().isEmpty() ? ""
                        : CourseProfileCompositionViewMerger.parentKey(unit.ancestry().getLast().replaceFirst("#.*$", ""));
                String known = firstParent.putIfAbsent(key, parent);
                firstView.putIfAbsent(key, viewId);
                firstNode.putIfAbsent(key, unit.nodeId());
                if (known != null && !known.equals(parent)) {
                    // One section ID gets one parent in the merged tree; two spellings of a section under parents of
                    // different names stay two sections there, as the merge has always kept them.
                    String merged = firstNode.get(key).equals(unit.nodeId()) ? "the parent of the first view applies"
                            : "the profiles spell it " + firstNode.get(key) + " and " + unit.nodeId()
                                    + ", so the merged tree keeps them as separate sections";
                    findings.add(new Finding(2, RULE_FAMILY, location, unit.nodeId(), "unit " + unit.nodeId() + " lies under "
                            + (known.isEmpty() ? "the view root" : known) + " in " + firstView.get(key) + " and under "
                            + (parent.isEmpty() ? "the view root" : parent) + " in " + viewId + " (merged: " + merged + ")"));
                }
            }
        }
        return findings;
    }

    /** {@code learningUnitCoverage} as a derived fact: "complete" when every atomic target lies under a unit. */
    public static String derivedCoverage(Map<String, Object> view, Map<String, List<String>> contains) {
        return sectionOwnership(view, contains, new ArrayList<>()).values().stream().anyMatch(target -> target.owner() == null)
                ? "partial" : "complete";
    }

    private static void checkStatedCoverage(Map<String, Object> view, String location, Map<String, Target> owners) {
        if (!isUnitsFormat(view) || !"complete".equals(view.get(COVERAGE))) return;
        List<String> outside = owners.entrySet().stream().filter(entry -> entry.getValue().owner() == null).map(Map.Entry::getKey).toList();
        require(outside.isEmpty(), location, "the view states complete coverage, but " + outside + " lie under no unit");
    }

    /** Level 1 of the declarations: the format, and in a 1.4 view the schema, the stated coverage, each declaration and rule 1. */
    private static void validateDeclarations(Map<String, Object> view, String location) {
        if (!isUnitsFormat(view)) {
            require(!carriesUnitFields(view), location, "learning units on structure nodes require composition view " + VERSION);
            return;
        }
        require(SCHEMA.equals(view.get("$schema")), location, "invalid " + VERSION + " schema binding");
        Object coverage = view.get(COVERAGE);
        require(coverage == null || "partial".equals(coverage) || "complete".equals(coverage), location,
                COVERAGE + " is \"partial\" or \"complete\" where stated");
        Set<String> top = new LinkedHashSet<>();
        Set<String> ids = new HashSet<>();
        checkConnected(nodes(view.get("rootNodes")), null, null, location, top);
        require(top.size() <= 1, location, "the topmost declared nodes are siblings");
        for (Unit unit : declaredUnits(view)) {
            String at = location + " unit " + unit.nodeId();
            require(ids.add(unit.nodeId()), at, "the node is declared more than once");
            require(SLUG.matcher(unit.nodeId()).matches(), at, "the id of a declared node is a lowercase slug");
            require(text(unit.label()) && text(unit.labelEn()), at, "a declared node has label and labelEn");
            require(unit.declaration().keySet().equals(DECLARATION_FIELDS), at, "learningUnit has exactly promise, promiseEn and revision");
            require(text(unit.declaration().get("promise")) && text(unit.declaration().get("promiseEn")), at, "promise and promiseEn are text");
            require(unit.declaration().get("revision") instanceof String revision && REVISION.matcher(revision).matches(), at,
                    "revision is YYYY-MM-DD-vN");
        }
    }

    /** Level 1: one structure node ID names one section of a view, so no section lies in itself or at two places. */
    private static void requireOnePlacePerSection(List<Map<String, Object>> nodes, Set<String> seen, String location) {
        for (Map<String, Object> node : nodes) {
            if (!"structure".equals(node.get("kind"))) continue;
            String id = String.valueOf(node.get("id"));
            require(seen.add(id), location, "duplicate composition structure ID in one view: " + id
                    + " (a section nested in itself or placed twice)");
            requireOnePlacePerSection(nodes(node.get("children")), seen, location);
        }
    }

    /** Rule 1: the parent of a declared node is declared; the topmost declared nodes share one parent. */
    private static void checkConnected(List<Map<String, Object>> nodes, String enclosingUnit, String treeParent,
            String location, Set<String> topParents) {
        for (Map<String, Object> node : nodes) {
            if (!"structure".equals(node.get("kind"))) continue;
            String id = String.valueOf(node.get("id"));
            if (node.containsKey(DECLARATION)) {
                if (enclosingUnit == null) topParents.add(treeParent == null ? "" : treeParent);
                else require(enclosingUnit.equals(treeParent), location, "declared node " + id
                        + " lies under the undeclared node " + treeParent + " of unit " + enclosingUnit + " (connected)");
                checkConnected(nodes(node.get("children")), id, id, location, topParents);
            } else {
                checkConnected(nodes(node.get("children")), enclosingUnit, id, location, topParents);
            }
        }
    }

    public static List<Finding> validateFamily(Collection<Map<String, Object>> views, String family) {
        return validateFamily(views, family, null);
    }

    /**
     * Rule 4 for the views of one subject and Land: one format once a view is 1.4; on shared node IDs the
     * declaration, labels, parent, opening and the order of the declared siblings (their after and their
     * relative place) agree, and the owner of every atomic target in two views agrees, an owner outside every
     * unit included. A view may leave a shared node undeclared (a G8 stand-in): a goal it holds outside every
     * unit may then belong to that node's unit in the other view. Two views merged for one learner (equal scope
     * but the course profile) differ in none of this. Since 3 December 2026 the rule is measured, not refused: each
     * disagreement is a level 2 finding, and the declared units are compared as they were read since 1 December. Their
     * merged tree stays loadable: it keeps the labels, declaration, parent and opening of the view merged first, its
     * order where two declared sibling units are ordered against each other, and a declaration that only one of them
     * states. Two different extensions of a unit, an elective placement holding goals the regular one lacks, an order
     * conflict with an undeclared section at either end, and an implicit sibling order beside an explicit one still
     * refuse the merged tree; an order conflict among undeclared sections alone is no finding and refuses it as before.
     */
    public static List<Finding> validateFamily(Collection<Map<String, Object>> views, String family, Map<String, List<String>> contains) {
        List<Finding> findings = new ArrayList<>();
        if (views.stream().noneMatch(CompositionViewUnits::isUnitsFormat)) return findings;
        for (Map<String, Object> view : views) {
            check(isUnitsFormat(view), findings, family, "view " + view.get("viewId") + " has format " + view.get("viewFormatVersion")
                    + ", but the family carries format " + VERSION + " (family)");
        }
        List<Map<String, Object>> list = List.copyOf(views);
        for (int left = 0; left < list.size(); left++) {
            for (int right = left + 1; right < list.size(); right++) {
                compare(list.get(left), list.get(right), family, contains, findings);
            }
        }
        return findings;
    }

    private static void check(boolean condition, List<Finding> findings, String location, String message) {
        check(condition, findings, location, null, message);
    }

    private static void check(boolean condition, List<Finding> findings, String location, String unit, String message) {
        if (!condition) findings.add(new Finding(2, RULE_FAMILY, location, unit, message));
    }

    private static void compare(Map<String, Object> a, Map<String, Object> b, String family, Map<String, List<String>> contains,
            List<Finding> findings) {
        String pair = family + " " + a.get("viewId") + " / " + b.get("viewId");
        Map<String, Unit> unitsA = byNode(declaredUnits(a)), unitsB = byNode(declaredUnits(b));
        boolean merged = mergeKey(a) != null && mergeKey(a).equals(mergeKey(b));
        Set<String> nodesA = structureIds(a), nodesB = structureIds(b);
        // Two views merged for one learner stay loadable (3 December 2026): the merged tree keeps the labels, declaration
        // and order of declared sibling units of the view merged first, and a declaration that only one view states. An
        // order conflict with an undeclared section at either end, or an implicit sibling order beside an explicit one,
        // still refuses the merged view.
        String keeps = merged ? " (family, merged: the merged tree keeps those of the view merged first; an order conflict"
                + " with an undeclared section or an implicit sibling order refuses it)" : " (family)";
        String declares = " is declared in one of two views merged for one learner (family, merged: the merged tree declares it)";
        for (var entry : unitsA.entrySet()) {
            Unit other = unitsB.get(entry.getKey());
            if (other != null) {
                check(comparable(entry.getValue()).equals(comparable(other)), findings, pair, entry.getKey(),
                        "unit " + entry.getKey() + " differs in its declaration, labels, parent, opening or order" + keeps);
            } else {
                check(!merged || !nodesB.contains(entry.getKey()), findings, pair, entry.getKey(), "node " + entry.getKey() + declares);
            }
        }
        for (String id : unitsB.keySet()) {
            check(unitsA.containsKey(id) || !merged || !nodesA.contains(id), findings, pair, id, "node " + id + declares);
        }
        // The relative place of two shared declared siblings agrees.
        for (Unit unit : unitsA.values()) {
            for (Unit sibling : unitsA.values()) {
                if (unit.nodeId().compareTo(sibling.nodeId()) >= 0
                        || !java.util.Objects.equals(unit.parentNodeId(), sibling.parentNodeId())) continue;
                Unit x = unitsB.get(unit.nodeId()), y = unitsB.get(sibling.nodeId());
                if (x == null || y == null || !java.util.Objects.equals(x.parentNodeId(), y.parentNodeId())
                        || !java.util.Objects.equals(x.parentNodeId(), unit.parentNodeId())) continue;
                check(Integer.signum(unit.order() - sibling.order()) == Integer.signum(x.order() - y.order()), findings, pair,
                        "units " + unit.nodeId() + " and " + sibling.nodeId() + " stand in a different order" + keeps);
            }
        }
        Map<String, Target> ownerA = ownership(a, contains, new ArrayList<>());
        Map<String, Target> ownerB = ownership(b, contains, new ArrayList<>());
        // Two views merged for one learner place a shared unit alike: the same structure nodes above it, the same
        // extensions on them, and its own extension equal, or elective in one view and regular in the other with
        // nothing in the elective placement that the regular one lacks, a preparation included (else that content
        // would enter the base). Atoms are compared, not references: a canonical subtree equals its atomic targets.
        if (merged) {
            for (Unit unit : unitsA.values()) {
                Unit other = unitsB.get(unit.nodeId());
                if (other == null) continue;
                check(unit.ancestry().equals(other.ancestry()), findings, pair, "unit " + unit.nodeId() + " lies under " + unit.ancestry()
                        + " and under " + other.ancestry() + " in two views merged for one learner (family)");
                check(unit.extensionId() == null || other.extensionId() == null || unit.extensionId().equals(other.extensionId()), findings, pair,
                        unit.nodeId(), "unit " + unit.nodeId() + " is two different extensions (family, merged: the merged view is refused)");
                if ((unit.extensionId() == null) == (other.extensionId() == null)) continue;
                boolean electiveInA = unit.extensionId() != null;
                Set<String> elective = subtreeScope(electiveInA ? unitsA : unitsB, electiveInA ? ownerA : ownerB, unit.nodeId());
                Set<String> regular = subtreeScope(electiveInA ? unitsB : unitsA, electiveInA ? ownerB : ownerA, unit.nodeId());
                elective.removeAll(regular);
                check(elective.isEmpty(), findings, pair, unit.nodeId(), "unit " + unit.nodeId() + " is elective in one view and regular in the"
                        + " other, but its elective placement also holds " + elective + ", which the merged base would take in (family, merged:"
                        + " the merged view is refused)");
            }
        }
        // The owner of every shared target agrees, an owner outside every unit included. Only a view that is not merged
        // may leave a node undeclared (a stand-in): a goal it holds under that very node may belong to its unit elsewhere.
        for (var entry : ownerB.entrySet()) {
            Target inA = ownerA.get(entry.getKey());
            if (inA == null) continue;
            String owner = entry.getValue().owner(), other = inA.owner();
            if (java.util.Objects.equals(owner, other)) continue;
            boolean standIn = !merged && ((other == null && owner != null && !unitsA.containsKey(owner) && inA.nodes().contains(owner))
                    || (owner == null && other != null && !unitsB.containsKey(other) && entry.getValue().nodes().contains(other)));
            check(standIn, findings, pair, "goal " + entry.getKey() + " belongs to " + (other == null ? "no unit" : "unit " + other)
                    + " and to " + (owner == null ? "no unit" : "unit " + owner) + (merged ? " (family, merged)" : " (family)"));
        }
    }

    /**
     * The goals a unit's placement brings into a tree: the atomic targets owned by the unit or one of its descendant
     * units (canonical subtrees expanded through the contains graph where given) and their preparations. The profile
     * merge compares an elective placement with the regular one by this scope, as the family rule does.
     */
    public static Set<String> unitScope(List<Map<String, Object>> rootNodes, String unitId, Map<String, List<String>> contains) {
        Map<String, Object> view = Map.of("viewFormatVersion", VERSION, "rootNodes", rootNodes);
        return subtreeScope(byNode(declaredUnits(view)), ownership(view, contains, new ArrayList<>()), unitId);
    }

    /** The scope of a unit in one view: see {@link #unitScope}. */
    private static Set<String> subtreeScope(Map<String, Unit> units, Map<String, Target> owners, String unitId) {
        Set<String> scope = new HashSet<>();
        Set<String> goals = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(unitId));
        while (!pending.isEmpty()) {
            String current = pending.removeLast();
            if (!scope.add(current)) continue;
            Unit unit = units.get(current);
            if (unit == null) continue;
            pending.addAll(unit.childUnitIds());
            goals.addAll(unit.preparationGoalIds());
        }
        owners.forEach((goal, target) -> { if (scope.contains(target.owner())) goals.add(goal); });
        return goals;
    }

    private static List<Object> comparable(Unit unit) {
        return java.util.Arrays.asList(unit.label(), unit.labelEn(), unit.declaration(), unit.parentNodeId(),
                unit.firstChildGoalId(), new TreeSet<>(unit.after()));
    }

    private static Map<String, Unit> byNode(List<Unit> units) {
        Map<String, Unit> result = new LinkedHashMap<>();
        units.forEach(unit -> result.putIfAbsent(unit.nodeId(), unit));
        return result;
    }

    private static String mergeKey(Map<String, Object> view) {
        if (!(view.get("scope") instanceof Map<?, ?> scope) || !(scope.get("courseProfile") instanceof String)) return null;
        Map<String, Object> rest = new java.util.TreeMap<>();
        scope.forEach((key, value) -> { if (!"courseProfile".equals(key)) rest.put(String.valueOf(key), value); });
        return rest.toString();
    }

    private static Set<String> structureIds(Map<String, Object> view) {
        Set<String> ids = new HashSet<>();
        List<List<Map<String, Object>>> pending = new ArrayList<>(List.of(nodes(view.get("rootNodes"))));
        while (!pending.isEmpty()) {
            for (Map<String, Object> node : pending.removeLast()) {
                if (!"structure".equals(node.get("kind"))) continue;
                ids.add(String.valueOf(node.get("id")));
                pending.add(nodes(node.get("children")));
            }
        }
        return ids;
    }

    private static boolean isTarget(Map<String, Object> node) {
        return !"prerequisiteOnly".equals(node.get("projectionRole"));
    }

    private static boolean text(Object value) {
        return value instanceof String text && !text.isBlank();
    }

    private static Map<String, Object> copy(Map<?, ?> map) {
        Map<String, Object> result = new LinkedHashMap<>();
        map.forEach((key, value) -> result.put(String.valueOf(key), value));
        return java.util.Collections.unmodifiableMap(result);
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> nodes(Object value) {
        if (!(value instanceof List<?> list)) return List.of();
        return list.stream().filter(Map.class::isInstance).map(item -> (Map<String, Object>) item).toList();
    }

    private static void require(boolean condition, String location, String message) {
        if (!condition) throw new IllegalStateException("Composition view learning units: " + message + " in " + location);
    }
}
