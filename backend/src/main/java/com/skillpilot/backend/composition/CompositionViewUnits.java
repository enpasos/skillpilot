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
            List<String> preparationGoalIds, List<String> childUnitIds, List<String> after, int order,
            List<String> ancestry, String extensionId) {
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
        collect(nodes(view.get("rootNodes")), null, null, viewId, builders, siblingsByParent, structures, new ArrayList<>());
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
        }

        Unit build() {
            return new Unit(viewId, nodeId, label, labelEn, parentNodeId, declaration, firstChildGoalId,
                    List.copyOf(targets), List.copyOf(preparations), List.copyOf(children), List.copyOf(after), order,
                    ancestry, extensionId);
        }
    }

    private static void collect(List<Map<String, Object>> nodes, Builder unit, String treeParentId, String viewId,
            List<Builder> builders, Map<String, List<Builder>> siblingsByParent, Map<String, Map<String, Object>> structures,
            List<String> path) {
        for (Map<String, Object> node : nodes) {
            String kind = String.valueOf(node.get("kind"));
            if ("structure".equals(kind)) {
                String id = String.valueOf(node.get("id"));
                structures.putIfAbsent(id, node);
                if (node.containsKey(DECLARATION)) {
                    Builder declared = new Builder(viewId, node, unit == null ? null : unit.nodeId, treeParentId, path);
                    builders.add(declared);
                    if (unit != null) unit.children.add(declared.nodeId);
                    siblingsByParent.computeIfAbsent(treeParentId == null ? "" : treeParentId, ignored -> new ArrayList<>()).add(declared);
                    path.add(pathEntry(node));
                    collect(nodes(node.get("children")), declared, id, viewId, builders, siblingsByParent, structures, path);
                } else {
                    path.add(pathEntry(node));
                    collect(nodes(node.get("children")), unit, id, viewId, builders, siblingsByParent, structures, path);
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

    /** One atomic target of a view: its declared unit (null outside every declared node) and the structure nodes above it. */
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
     * under another owner is reported in {@code duplicates}.
     */
    public static Map<String, Target> ownership(Map<String, Object> view, Map<String, List<String>> contains, List<String> duplicates) {
        Map<String, Assignment> roles = new HashMap<>();
        assignRoles(nodes(view.get("rootNodes")), contains, roles);
        Map<String, Target> owners = new LinkedHashMap<>();
        collectOwnership(nodes(view.get("rootNodes")), null, new ArrayList<>(), contains, roles, owners, duplicates);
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

    private static void collectOwnership(List<Map<String, Object>> nodes, String unit, List<String> path, Map<String, List<String>> contains,
            Map<String, Assignment> roles, Map<String, Target> owners, List<String> duplicates) {
        for (Map<String, Object> node : nodes) {
            String kind = String.valueOf(node.get("kind"));
            if ("structure".equals(kind)) {
                path.add(String.valueOf(node.get("id")));
                collectOwnership(nodes(node.get("children")), node.containsKey(DECLARATION) ? String.valueOf(node.get("id")) : unit,
                        path, contains, roles, owners, duplicates);
                path.removeLast();
                continue;
            }
            if (!isTarget(node) || !(node.get("goalId") instanceof String goal)) continue;
            List<String> atoms = "canonicalSubtree".equals(kind) ? leaves(goal, contains) : List.of(goal);
            for (String atom : atoms) {
                Assignment role = roles.get(atom);
                if (role == null || !role.target()) continue;
                Target known = owners.get(atom);
                if (known == null) owners.put(atom, new Target(unit, List.copyOf(path)));
                else if (!java.util.Objects.equals(known.owner(), unit)) {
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

    public static void validateSource(Map<String, Object> view, String location) {
        validateSource(view, location, null, null);
    }

    public static void validateSource(Map<String, Object> view, String location, Map<String, List<String>> contains) {
        validateSource(view, location, contains, null);
    }

    /**
     * The checks of one view at load and of every merged or selected view the backend builds. A lower format
     * may carry neither field; a 1.4 view states its coverage, declares well-formed units once each (rule 1;
     * rule 3 on its atomic targets, canonical subtrees expanded through the contains graph where given) and,
     * when it states complete coverage, has no atomic target outside its declared nodes. Where the orientation
     * goals are known, rule 2 holds as in {@code validate:composition-views}: at most one own orientation goal,
     * as the authored first child, and one once the unit has another own goal.
     */
    public static void validateSource(Map<String, Object> view, String location, Map<String, List<String>> contains,
            java.util.function.Predicate<String> isOrientation) {
        if (!isUnitsFormat(view)) {
            require(!carriesUnitFields(view), location, "learning units on structure nodes require composition view " + VERSION);
            return;
        }
        require(SCHEMA.equals(view.get("$schema")), location, "invalid " + VERSION + " schema binding");
        Object coverage = view.get(COVERAGE);
        require("partial".equals(coverage) || "complete".equals(coverage), location, COVERAGE + " is \"partial\" or \"complete\"");
        List<Unit> units = units(view);
        Set<String> top = new LinkedHashSet<>();
        Set<String> ids = new HashSet<>();
        checkConnected(nodes(view.get("rootNodes")), null, null, location, top);
        require(top.size() <= 1, location, "the topmost declared nodes are siblings");
        for (Unit unit : units) {
            String at = location + " unit " + unit.nodeId();
            require(ids.add(unit.nodeId()), at, "the node is declared more than once");
            require(SLUG.matcher(unit.nodeId()).matches(), at, "the id of a declared node is a lowercase slug");
            require(text(unit.label()) && text(unit.labelEn()), at, "a declared node has label and labelEn");
            require(unit.declaration().keySet().equals(DECLARATION_FIELDS), at, "learningUnit has exactly promise, promiseEn and revision");
            require(text(unit.declaration().get("promise")) && text(unit.declaration().get("promiseEn")), at, "promise and promiseEn are text");
            require(unit.declaration().get("revision") instanceof String revision && REVISION.matcher(revision).matches(), at,
                    "revision is YYYY-MM-DD-vN");
        }
        List<String> duplicates = new ArrayList<>();
        Map<String, Target> owners = ownership(view, contains, duplicates);
        require(duplicates.isEmpty(), location, "goals are targets in two places: " + duplicates + " (one place)");
        if ("complete".equals(coverage)) {
            List<String> outside = owners.entrySet().stream().filter(entry -> entry.getValue().owner() == null).map(Map.Entry::getKey).toList();
            require(outside.isEmpty(), location, "the view states complete coverage, but " + outside + " lie under no declared node");
        }
        if (isOrientation == null) return;
        for (Unit unit : units) {
            List<String> own = owners.entrySet().stream().filter(entry -> unit.nodeId().equals(entry.getValue().owner()))
                    .map(Map.Entry::getKey).toList();
            List<String> openings = own.stream().filter(isOrientation).toList();
            String at = location + " unit " + unit.nodeId();
            require(openings.size() <= 1, at, "the unit has " + openings.size() + " own orientation goals (opening)");
            require(openings.isEmpty() || openings.getFirst().equals(unit.firstChildGoalId()), at,
                    "its opening " + (openings.isEmpty() ? "" : openings.getFirst()) + " is not its authored first child (opening)");
            require(!openings.isEmpty() || own.isEmpty(), at, "the unit has own goals but no opening (opening)");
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

    public static void validateFamily(Collection<Map<String, Object>> views, String family) {
        validateFamily(views, family, null);
    }

    /**
     * Rule 4 for the views of one subject and Land: one format once a view is 1.4; on shared node IDs the
     * declaration, labels, parent, opening and the order of the declared siblings (their after and their
     * relative place) agree, and the owner of every atomic target in two views agrees, an owner outside every
     * unit included. A view may leave a shared node undeclared (a G8 stand-in): a goal it holds outside every
     * unit may then belong to that node's unit in the other view. Two views merged for one learner (equal scope
     * but the course profile) differ in none of this.
     */
    public static void validateFamily(Collection<Map<String, Object>> views, String family, Map<String, List<String>> contains) {
        if (views.stream().noneMatch(CompositionViewUnits::isUnitsFormat)) return;
        for (Map<String, Object> view : views) {
            require(isUnitsFormat(view), family, "view " + view.get("viewId") + " has format " + view.get("viewFormatVersion")
                    + ", but the family carries format " + VERSION);
        }
        List<Map<String, Object>> list = List.copyOf(views);
        for (int left = 0; left < list.size(); left++) {
            for (int right = left + 1; right < list.size(); right++) {
                compare(list.get(left), list.get(right), family, contains);
            }
        }
    }

    private static void compare(Map<String, Object> a, Map<String, Object> b, String family, Map<String, List<String>> contains) {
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
        // The relative place of two shared declared siblings agrees.
        for (Unit unit : unitsA.values()) {
            for (Unit sibling : unitsA.values()) {
                if (unit.nodeId().compareTo(sibling.nodeId()) >= 0
                        || !java.util.Objects.equals(unit.parentNodeId(), sibling.parentNodeId())) continue;
                Unit x = unitsB.get(unit.nodeId()), y = unitsB.get(sibling.nodeId());
                if (x == null || y == null || !java.util.Objects.equals(x.parentNodeId(), y.parentNodeId())
                        || !java.util.Objects.equals(x.parentNodeId(), unit.parentNodeId())) continue;
                require(Integer.signum(unit.order() - sibling.order()) == Integer.signum(x.order() - y.order()), pair,
                        "units " + unit.nodeId() + " and " + sibling.nodeId() + " stand in a different order (family)");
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
                require(unit.ancestry().equals(other.ancestry()), pair, "unit " + unit.nodeId() + " lies under " + unit.ancestry()
                        + " and under " + other.ancestry() + " in two views merged for one learner (family)");
                require(unit.extensionId() == null || other.extensionId() == null || unit.extensionId().equals(other.extensionId()), pair,
                        "unit " + unit.nodeId() + " is two different extensions (family)");
                if ((unit.extensionId() == null) == (other.extensionId() == null)) continue;
                boolean electiveInA = unit.extensionId() != null;
                Set<String> elective = subtreeScope(electiveInA ? unitsA : unitsB, electiveInA ? ownerA : ownerB, unit.nodeId());
                Set<String> regular = subtreeScope(electiveInA ? unitsB : unitsA, electiveInA ? ownerB : ownerA, unit.nodeId());
                elective.removeAll(regular);
                require(elective.isEmpty(), pair, "unit " + unit.nodeId() + " is elective in one view and regular in the other, but its"
                        + " elective placement also holds " + elective + ", which the merged base would take in (family)");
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
            require(standIn, pair, "goal " + entry.getKey() + " belongs to " + (other == null ? "no unit" : "unit " + other)
                    + " and to " + (owner == null ? "no unit" : "unit " + owner) + " (family)");
        }
    }

    /**
     * The goals a unit's placement brings into a tree: the atomic targets owned by the unit or one of its descendant
     * units (canonical subtrees expanded through the contains graph where given) and their preparations. The profile
     * merge compares an elective placement with the regular one by this scope, as the family rule does.
     */
    public static Set<String> unitScope(List<Map<String, Object>> rootNodes, String unitId, Map<String, List<String>> contains) {
        Map<String, Object> view = Map.of("viewFormatVersion", VERSION, "rootNodes", rootNodes);
        return subtreeScope(byNode(units(view)), ownership(view, contains, new ArrayList<>()), unitId);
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
