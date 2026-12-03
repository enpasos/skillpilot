package com.skillpilot.backend.service;

import com.skillpilot.backend.composition.CompositionViewUnits;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.function.Predicate;

/**
 * Units of a Gymnasium subject that a learner gets without a view (Product Owner, 3 December 2026: every subject of the
 * Gymnasium belongs to phase 1), as {@code app/src/utils/catalogUnitsByRule.ts} reads them for the Cockpit. Where no
 * view matches the learner's scope ({@link CompositionViewService#noMatchingView}, the view lookup's 204), the learner
 * gets the subject's filtered catalog, and its clusters are the units:
 *
 * <ol>
 * <li>Rule 1: every catalog cluster with a regular target below it is a learning unit, exactly as a section of a view
 * is one since 3 December 2026: its ID, focus and card scope are the cluster's goal ID, its labels the cluster's
 * {@code title} and {@code titleEn}, its parent the nearest such cluster above, its own goals the targets directly
 * under it, its opening its own orientation goal as first child; the subject root is a unit too.</li>
 * <li>Rule 2: one place for every goal and cluster: where one of its places lies below another, the lowest; otherwise
 * the first in a depth-first walk from the root in {@code contains} order ({@link #onePlace}).</li>
 * </ol>
 *
 * This is no third unit model: the one-place tree is written as a view by rule ({@code catalog-units:<landscapeId>},
 * one structure node per cluster with its goal ID as node ID), and the section rule of the views
 * ({@link CompositionViewUnits#units}) reads it. The task rule of package A (rule 3) will move tasks in that view
 * before it is read. Nothing is removed: a cluster that rule 2 leaves without children stays in the view as an empty
 * structure (no unit, still addressable as a goal), and IDs, {@code requires}, mastery and stored fields never change.
 */
final class CatalogUnitsByRule {
    static final String VIEW_PREFIX = "catalog-units:";
    private static final String GYMNASIUM_FRAMEWORK_PREFIX = "canonical-gymnasium";
    private static final String OVERVIEW_FRAMEWORK = "canonical-gymnasium-overview";
    private static final String OVERVIEW_ROOT_ID = "a0e13c56-c25f-4742-9272-3a1a603ee52e";

    private CatalogUnitsByRule() {
    }

    static String viewId(String landscapeId) {
        return VIEW_PREFIX + landscapeId;
    }

    /**
     * Whether the rule applies to a landscape that a learner gets without a view: a Gymnasium subject catalog (not the
     * overview) that declares no unit of its own (not the linear algebra course). The caller decides "without a view".
     */
    static boolean applies(SkillLandscape landscape) {
        if (landscape == null || landscape.getLandscapeId() == null) return false;
        String framework = landscape.getFrameworkId();
        return framework != null && framework.startsWith(GYMNASIUM_FRAMEWORK_PREFIX) && !OVERVIEW_FRAMEWORK.equals(framework)
                && !OVERVIEW_ROOT_ID.equals(landscape.getLandscapeId()) && !CatalogLearningUnits.declares(landscape);
    }

    /** A goal or cluster the catalog places more than once, the parent whose place it keeps and the parents it leaves. */
    record SecondPlace(String goalId, String keptParentId, List<String> droppedParentIds, String by, boolean cluster) {
    }

    /**
     * Rule 2 on a delivered tree: {@code order} every node in catalog order, {@code children} the children a parent
     * keeps where rule 2 drops one of its places (a parent absent here keeps its delivered children), and
     * {@code emptiedClusterIds} the clusters left without a child, bottom-up (no unit; the backend keeps them).
     */
    record OnePlace(List<String> order, Map<String, List<String>> children, List<SecondPlace> secondPlaces,
            List<String> emptiedClusterIds) {
    }

    /**
     * Rule 2, as {@code catalogOnePlace} in the TypeScript rule: a pre-order walk from the roots in {@code contains}
     * order records every place of a node; of several places the lowest (one that is no ancestor of another place)
     * wins, the first of them in catalog order where none or several are lowest. The parents of a node are compared on
     * the delivered tree, before any place is dropped. A reader never trusts that the tree is acyclic.
     */
    static OnePlace onePlace(List<String> roots, Function<String, List<String>> childrenOf, Predicate<String> isCluster) {
        var position = new HashMap<String, Integer>();
        var order = new ArrayList<String>();
        var parents = new HashMap<String, List<String>>();
        var onPath = new HashSet<String>();
        for (String root : roots) walk(root, childrenOf, position, order, parents, onPath);
        var ancestors = new HashMap<String, Set<String>>();
        var secondPlaces = new ArrayList<SecondPlace>();
        var dropped = new LinkedHashMap<String, Set<String>>();
        for (String id : order) {
            List<String> places = new ArrayList<>(new LinkedHashSet<>(parents.getOrDefault(id, List.of())));
            if (places.size() < 2) continue;
            places.sort((left, right) -> Integer.compare(position.get(left), position.get(right)));
            // A place lies below another when its parent is a descendant of the other's parent: the higher one leaves.
            List<String> lowest = places.stream().filter(place -> places.stream()
                    .noneMatch(other -> !other.equals(place) && ancestors(other, parents, ancestors, new HashSet<>()).contains(place)))
                    .toList();
            String kept = (lowest.isEmpty() ? places : lowest).getFirst();
            List<String> droppedParents = places.stream().filter(place -> !place.equals(kept)).toList();
            droppedParents.forEach(parent -> dropped.computeIfAbsent(parent, ignored -> new LinkedHashSet<>()).add(id));
            secondPlaces.add(new SecondPlace(id, kept, droppedParents, lowest.size() == 1 ? "lowest" : "first",
                    !childrenOf.apply(id).isEmpty()));
        }
        var children = new LinkedHashMap<String, List<String>>();
        dropped.forEach((parent, leaving) -> children.put(parent, new LinkedHashSet<>(childrenOf.apply(parent)).stream()
                .filter(child -> !leaving.contains(child)).toList()));
        // A cluster that the dropped places leave without children holds no goal, nor does its place up the tree; nor
        // does a cluster that arrives without children. The emptying cascade is measured on a copy: the backend keeps them.
        var emptied = new ArrayList<String>();
        var kept = new HashMap<String, List<String>>(children);
        var pending = new ArrayList<String>();
        order.stream().filter(id -> isCluster.test(id) && childrenOf.apply(id).isEmpty()).forEach(pending::add);
        children.forEach((id, list) -> { if (list.isEmpty()) pending.add(id); });
        while (!pending.isEmpty()) {
            String id = pending.removeFirst();
            if (emptied.contains(id) || roots.contains(id)) continue;
            emptied.add(id);
            for (String parent : parents.getOrDefault(id, List.of())) {
                List<String> current = kept.containsKey(parent) ? kept.get(parent)
                        : List.copyOf(new LinkedHashSet<>(childrenOf.apply(parent)));
                if (!current.contains(id)) continue;
                List<String> rest = current.stream().filter(child -> !child.equals(id)).toList();
                kept.put(parent, rest);
                if (rest.isEmpty()) pending.add(parent);
            }
        }
        return new OnePlace(List.copyOf(order), Map.copyOf(children), List.copyOf(secondPlaces), List.copyOf(emptied));
    }

    private static void walk(String id, Function<String, List<String>> childrenOf, Map<String, Integer> position,
            List<String> order, Map<String, List<String>> parents, Set<String> onPath) {
        if (position.containsKey(id) || onPath.contains(id)) return;
        position.put(id, order.size());
        order.add(id);
        onPath.add(id);
        for (String child : new LinkedHashSet<>(childrenOf.apply(id))) {
            if (onPath.contains(child)) continue;
            parents.computeIfAbsent(child, ignored -> new ArrayList<>()).add(id);
            walk(child, childrenOf, position, order, parents, onPath);
        }
        onPath.remove(id);
    }

    /** The ancestors of a node on the delivered tree (every place), memoized. */
    private static Set<String> ancestors(String id, Map<String, List<String>> parents, Map<String, Set<String>> memo,
            Set<String> trail) {
        Set<String> known = memo.get(id);
        if (known != null) return known;
        var result = new HashSet<String>();
        if (trail.add(id)) {
            for (String parent : parents.getOrDefault(id, List.of())) {
                result.add(parent);
                result.addAll(ancestors(parent, parents, memo, trail));
            }
            trail.remove(id);
        }
        memo.put(id, result);
        return result;
    }

    /** One catalog under rules 1 and 2: the view by rule and the one-place tree. */
    record Catalog(String landscapeId, Map<String, Object> view, OnePlace tree) {
        /** The units the section rule reads in this view before the task rule; the runtime reads the placed view once. */
        List<CompositionViewUnits.Unit> units() {
            return CompositionViewUnits.units(view);
        }
    }

    /**
     * The learner's catalog trees after rules 2 and 3 (the views by rule as the task rule placed them), as the focus,
     * plan and offer readers of the runtime need them: the one parent of every node, the nodes below every cluster, and
     * the subject of each tree. A catalog's {@code contains} can place a goal or cluster more than once; these trees
     * place it once, so the containment of a cluster is read here, not in {@code contains}, wherever the learner gets
     * the catalog (review of package C, 3 December 2026).
     */
    record Trees(Map<String, String> parents, Map<String, List<String>> children, Map<String, String> landscapes) {
        static final Trees EMPTY = new Trees(Map.of(), Map.of(), Map.of());

        /** The trees of these views by rule, each walked once from its root nodes; a node is read in its first place. */
        static Trees of(java.util.Collection<Map<String, Object>> views) {
            if (views == null || views.isEmpty()) return EMPTY;
            var parents = new HashMap<String, String>();
            var children = new HashMap<String, List<String>>();
            var landscapes = new HashMap<String, String>();
            for (Map<String, Object> view : views) {
                if (!(view.get("landscapeId") instanceof String landscape)) continue;
                index(view.get("rootNodes"), null, landscape, parents, children, landscapes);
            }
            return children.isEmpty() ? EMPTY : new Trees(Map.copyOf(parents), Map.copyOf(children), Map.copyOf(landscapes));
        }

        @SuppressWarnings("unchecked")
        private static void index(Object nodes, String parent, String landscape, Map<String, String> parents,
                Map<String, List<String>> children, Map<String, String> landscapes) {
            if (!(nodes instanceof List<?> list)) return;
            var below = parent == null ? null : new ArrayList<String>();
            for (Object raw : list) {
                if (!(raw instanceof Map<?, ?> node)) continue;
                Object id = "structure".equals(node.get("kind")) ? node.get("id") : node.get("goalId");
                if (!(id instanceof String nodeId) || landscapes.putIfAbsent(nodeId, landscape) != null) continue;
                if (parent != null) {
                    parents.put(nodeId, parent);
                    below.add(nodeId);
                }
                if ("structure".equals(node.get("kind"))) {
                    children.put(nodeId, List.of());
                    index(((Map<String, Object>) node).get("children"), nodeId, landscape, parents, children, landscapes);
                }
            }
            if (parent != null) children.put(parent, List.copyOf(below));
        }

        boolean isEmpty() {
            return children.isEmpty();
        }

        /** Whether the ID is a cluster of one of the learner's catalog trees. */
        boolean cluster(String id) {
            return id != null && children.containsKey(id);
        }

        /** The subject of the tree that holds the node, or null. */
        String landscape(String id) {
            return id == null ? null : landscapes.get(id);
        }

        /** The clusters above the node in the learner's tree, the nearest first. */
        List<String> ancestors(String id) {
            var result = new ArrayList<String>();
            var seen = new HashSet<String>();
            for (String at = id == null ? null : parents.get(id); at != null && seen.add(at); at = parents.get(at)) result.add(at);
            return result;
        }

        /** The nodes below a cluster in the learner's tree. */
        Set<String> descendants(String id) {
            var result = new LinkedHashSet<String>();
            var pending = new ArrayList<>(children.getOrDefault(id, List.of()));
            while (!pending.isEmpty()) {
                String next = pending.removeLast();
                if (result.add(next)) pending.addAll(children.getOrDefault(next, List.of()));
            }
            return result;
        }
    }

    /**
     * Rules 1 and 2 on the learner's delivered goals of one catalog: {@code delivered} holds the goals the learner gets
     * (other goals and their places are not part of the tree), {@code isTarget} names the regular targets among them.
     * The roots are the delivered goals tagged {@code root}; a node's children are its delivered {@code contains}.
     */
    static Catalog project(SkillLandscape landscape, Map<String, LearningGoal> delivered, Predicate<String> isTarget) {
        var goals = new LinkedHashMap<String, LearningGoal>();
        for (LearningGoal goal : landscape.getGoals() == null ? List.<LearningGoal>of() : landscape.getGoals()) {
            if (goal != null && goal.getId() != null && delivered.containsKey(goal.getId())) goals.putIfAbsent(goal.getId(), goal);
        }
        Function<String, List<String>> childrenOf = id -> {
            LearningGoal goal = goals.get(id);
            if (goal == null || goal.getContains() == null) return List.of();
            List<String> result = new ArrayList<>();
            for (String reference : goal.getContains()) {
                String child = resolve(reference, goals);
                if (child != null) result.add(child);
            }
            return result;
        };
        List<String> roots = goals.values().stream()
                .filter(goal -> goal.getTags() != null && goal.getTags().contains("root")).map(LearningGoal::getId).toList();
        OnePlace tree = onePlace(roots, childrenOf, id -> "cluster".equals(goals.get(id).getType()));
        String viewId = viewId(landscape.getLandscapeId());
        var placed = new HashSet<String>();
        List<Map<String, Object>> rootNodes = new ArrayList<>();
        for (String root : roots) {
            Map<String, Object> node = node(root, goals, childrenOf, tree, isTarget, placed);
            if (node != null) rootNodes.add(node);
        }
        Map<String, Object> view = new LinkedHashMap<>();
        view.put("viewId", viewId);
        view.put("landscapeId", landscape.getLandscapeId());
        view.put("rootNodes", rootNodes);
        return new Catalog(landscape.getLandscapeId(), view, tree);
    }

    /** A node of the view by rule: a goal with delivered children or a cluster is a structure, any other goal an entry. */
    private static Map<String, Object> node(String id, Map<String, LearningGoal> goals, Function<String, List<String>> childrenOf,
            OnePlace tree, Predicate<String> isTarget, Set<String> placed) {
        if (!placed.add(id)) return null;
        LearningGoal goal = goals.get(id);
        List<String> delivered = childrenOf.apply(id);
        Map<String, Object> node = new LinkedHashMap<>();
        if (delivered.isEmpty() && !"cluster".equals(goal.getType())) {
            node.put("kind", "goalEntry");
            node.put("goalId", id);
            if (!isTarget.test(id)) node.put("projectionRole", "prerequisiteOnly");
            return node;
        }
        node.put("kind", "structure");
        node.put("id", id);
        if (goal.getTitle() != null) node.put("label", goal.getTitle());
        if (goal.getTitleEn() != null && !goal.getTitleEn().isBlank()) node.put("labelEn", goal.getTitleEn());
        List<Map<String, Object>> children = new ArrayList<>();
        for (String child : tree.children().containsKey(id) ? tree.children().get(id) : List.copyOf(new LinkedHashSet<>(delivered))) {
            Map<String, Object> childNode = node(child, goals, childrenOf, tree, isTarget, placed);
            if (childNode != null) children.add(childNode);
        }
        node.put("children", children);
        return node;
    }

    private static String resolve(String reference, Map<String, LearningGoal> goals) {
        if (reference == null) return null;
        if (goals.containsKey(reference)) return reference;
        int colon = reference.indexOf(':');
        String local = colon < 0 ? null : reference.substring(colon + 1);
        return local != null && goals.containsKey(local) ? local : null;
    }
}
