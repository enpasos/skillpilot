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
import java.util.regex.Pattern;

/**
 * Learning units declared on structure nodes of a view (composition view 1.4). A structure node
 * becomes a unit through one object, {@code learningUnit: {promise, promiseEn, revision}}; the view
 * root states {@code learningUnitCoverage}. Everything else is read from the view: the node's id and
 * labels, the nearest declared ancestor as parent, the order among the declared siblings (the
 * parent's {@code childOrder.after} projected onto them), the goal entries under the node and under
 * no deeper declared node as its own targets, and its first child as the candidate opening.
 *
 * <p>Loading checks the declaration, rule 1 (connected), rule 3 (one place) for the goals a view
 * names, the coverage statement for named targets, and, across the views of a subject and Land,
 * rule 4 (family). Rule 2 needs the goals' kinds: {@code validate:composition-views} checks it, and
 * the runtime accepts an opening only when the first child is the unit's one own orientation goal.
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
            List<String> preparationGoalIds, List<String> childUnitIds, List<String> after) {
        /** The projected structure goal of the node: the unit's focus in the learner's tree. */
        public String focusId() {
            return "composition:" + viewId + ":structure:" + nodeId;
        }
    }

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

    /** The declared units of a view in tree order, parents before their children. */
    public static List<Unit> units(Map<String, Object> view) {
        if (!isUnitsFormat(view)) return List.of();
        String viewId = String.valueOf(view.get("viewId"));
        List<Builder> builders = new ArrayList<>();
        Map<String, List<Builder>> siblingsByParent = new LinkedHashMap<>();
        Map<String, Map<String, Object>> structures = new HashMap<>();
        collect(nodes(view.get("rootNodes")), null, null, viewId, builders, siblingsByParent, structures);
        for (var entry : siblingsByParent.entrySet()) {
            Map<String, Object> parent = structures.get(entry.getKey());
            if (parent == null || !(parent.get("childOrder") instanceof Map<?, ?> order)) continue;
            Set<String> declared = new LinkedHashSet<>();
            entry.getValue().forEach(unit -> declared.add(unit.nodeId));
            Map<String, Set<String>> projected = projectOrder(order.get("after"), declared);
            for (Builder unit : entry.getValue()) unit.after.addAll(projected.getOrDefault(unit.nodeId, Set.of()));
        }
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

        Builder(String viewId, Map<String, Object> node, String parentNodeId, String treeParentId) {
            this.viewId = viewId;
            this.nodeId = String.valueOf(node.get("id"));
            this.label = node.get("label") instanceof String text ? text : null;
            this.labelEn = node.get("labelEn") instanceof String text ? text : null;
            this.parentNodeId = parentNodeId;
            this.declaration = node.get(DECLARATION) instanceof Map<?, ?> map ? copy(map) : Map.of();
            List<Map<String, Object>> children = nodes(node.get("children"));
            Map<String, Object> first = children.isEmpty() ? null : children.getFirst();
            this.firstChildGoalId = first != null && "goalEntry".equals(first.get("kind")) && isTarget(first)
                    && first.get("goalId") instanceof String goal ? goal : null;
            this.treeParentId = treeParentId;
        }

        Unit build() {
            return new Unit(viewId, nodeId, label, labelEn, parentNodeId, declaration, firstChildGoalId,
                    List.copyOf(targets), List.copyOf(preparations), List.copyOf(children), List.copyOf(after));
        }
    }

    private static void collect(List<Map<String, Object>> nodes, Builder unit, String treeParentId, String viewId,
            List<Builder> builders, Map<String, List<Builder>> siblingsByParent, Map<String, Map<String, Object>> structures) {
        for (Map<String, Object> node : nodes) {
            String kind = String.valueOf(node.get("kind"));
            if ("structure".equals(kind)) {
                String id = String.valueOf(node.get("id"));
                structures.putIfAbsent(id, node);
                if (node.containsKey(DECLARATION)) {
                    Builder declared = new Builder(viewId, node, unit == null ? null : unit.nodeId, treeParentId);
                    builders.add(declared);
                    if (unit != null) unit.children.add(declared.nodeId);
                    siblingsByParent.computeIfAbsent(treeParentId == null ? "" : treeParentId, ignored -> new ArrayList<>()).add(declared);
                    collect(nodes(node.get("children")), declared, id, viewId, builders, siblingsByParent, structures);
                } else {
                    collect(nodes(node.get("children")), unit, id, viewId, builders, siblingsByParent, structures);
                }
            } else if (unit != null && node.get("goalId") instanceof String goal
                    && ("goalEntry".equals(kind) || "canonicalSubtree".equals(kind))) {
                if (isTarget(node)) unit.targets.add(goal);
                else if ("goalEntry".equals(kind) && Boolean.TRUE.equals(node.get("acquisitionPlacement"))) unit.preparations.add(goal);
            }
        }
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

    /**
     * The checks of one source view at load. A lower format may carry neither field; a 1.4 view states
     * its coverage, declares well-formed units (rule 1, rule 3 for the goals it names) and, when it
     * states complete coverage, names no target outside its declared nodes.
     */
    public static void validateSource(Map<String, Object> view, String location) {
        if (!isUnitsFormat(view)) {
            require(!carriesUnitFields(view), location, "learning units on structure nodes require composition view " + VERSION);
            return;
        }
        require(SCHEMA.equals(view.get("$schema")), location, "invalid " + VERSION + " schema binding");
        Object coverage = view.get(COVERAGE);
        require("partial".equals(coverage) || "complete".equals(coverage), location, COVERAGE + " is \"partial\" or \"complete\"");
        List<Unit> units = units(view);
        Set<String> top = new LinkedHashSet<>();
        Map<String, String> owner = new HashMap<>();
        checkConnected(nodes(view.get("rootNodes")), null, null, location, top);
        require(top.size() <= 1, location, "the topmost declared nodes are siblings");
        for (Unit unit : units) {
            String at = location + " unit " + unit.nodeId();
            require(SLUG.matcher(unit.nodeId()).matches(), at, "the id of a declared node is a lowercase slug");
            require(text(unit.label()) && text(unit.labelEn()), at, "a declared node has label and labelEn");
            require(unit.declaration().keySet().equals(DECLARATION_FIELDS), at, "learningUnit has exactly promise, promiseEn and revision");
            require(text(unit.declaration().get("promise")) && text(unit.declaration().get("promiseEn")), at, "promise and promiseEn are text");
            require(unit.declaration().get("revision") instanceof String revision && REVISION.matcher(revision).matches(), at,
                    "revision is YYYY-MM-DD-vN");
            for (String goal : unit.targetGoalIds()) {
                String previous = owner.putIfAbsent(goal, unit.nodeId());
                require(previous == null || previous.equals(unit.nodeId()), at, "goal " + goal + " is a target under "
                        + previous + " and " + unit.nodeId() + " (one place)");
            }
        }
        if ("complete".equals(coverage)) {
            List<String> outside = new ArrayList<>();
            collectOutside(nodes(view.get("rootNodes")), false, outside);
            require(outside.isEmpty(), location, "the view states complete coverage, but " + outside + " lie under no declared node");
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

    private static void collectOutside(List<Map<String, Object>> nodes, boolean inside, List<String> outside) {
        for (Map<String, Object> node : nodes) {
            if ("structure".equals(node.get("kind"))) {
                collectOutside(nodes(node.get("children")), inside || node.containsKey(DECLARATION), outside);
            } else if (!inside && node.get("goalId") instanceof String goal && isTarget(node)) {
                outside.add(goal);
            }
        }
    }

    /**
     * Rule 4 for the views of one subject and Land: one format once a view is 1.4; on shared node IDs the
     * declaration, labels, parent, opening and order of the declared siblings agree, and a goal that is a
     * target in two views belongs to the same unit; two views merged for one learner (equal scope but the
     * course profile) do not differ in which shared nodes they declare.
     */
    public static void validateFamily(Collection<Map<String, Object>> views, String family) {
        if (views.stream().noneMatch(CompositionViewUnits::isUnitsFormat)) return;
        for (Map<String, Object> view : views) {
            require(isUnitsFormat(view), family, "view " + view.get("viewId") + " has format " + view.get("viewFormatVersion")
                    + ", but the family carries format " + VERSION);
        }
        List<Map<String, Object>> list = List.copyOf(views);
        for (int left = 0; left < list.size(); left++) {
            for (int right = left + 1; right < list.size(); right++) {
                compare(list.get(left), list.get(right), family);
            }
        }
    }

    private static void compare(Map<String, Object> a, Map<String, Object> b, String family) {
        String pair = family + " " + a.get("viewId") + " / " + b.get("viewId");
        Map<String, Unit> unitsA = byNode(units(a)), unitsB = byNode(units(b));
        boolean merged = mergeKey(a) != null && mergeKey(a).equals(mergeKey(b));
        Set<String> nodesA = structureIds(a), nodesB = structureIds(b);
        for (var entry : unitsA.entrySet()) {
            Unit other = unitsB.get(entry.getKey());
            if (other != null) {
                require(comparable(entry.getValue()).equals(comparable(other)), pair,
                        "unit " + entry.getKey() + " differs in its declaration, labels, parent, opening or order (family)");
            } else {
                require(!merged || !nodesB.contains(entry.getKey()), pair, "node " + entry.getKey()
                        + " is declared in one of two views merged for one learner (family)");
            }
        }
        for (String id : unitsB.keySet()) {
            require(unitsA.containsKey(id) || !merged || !nodesA.contains(id), pair, "node " + id
                    + " is declared in one of two views merged for one learner (family)");
        }
        Map<String, String> ownerA = new HashMap<>();
        unitsA.values().forEach(unit -> unit.targetGoalIds().forEach(goal -> ownerA.putIfAbsent(goal, unit.nodeId())));
        for (Unit unit : unitsB.values()) {
            for (String goal : unit.targetGoalIds()) {
                String owner = ownerA.get(goal);
                require(owner == null || owner.equals(unit.nodeId()), pair, "goal " + goal + " belongs to unit " + owner
                        + " and to unit " + unit.nodeId() + " (family)");
            }
        }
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
