package com.skillpilot.backend.composition;

import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.landscape.LearningGoal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Predicate;

/**
 * A task belongs to the unit of what it examines (3 December 2026, phase 2 package A). The rule runs on the tree a
 * learner actually gets: a view after the merge of Grundkurs and Leistungskurs and after the extension choice. It moves
 * view entries only; requires, mastery, the targets of the Personal Curriculum and every stored ID stay as they are.
 *
 * <p>An <em>understanding goal</em> is an atomic target of kind ordinary or orientation, a <em>task</em> an atomic
 * target of kind assessment, by the shared completion type semantics ({@link CompletionProfileCompiler#isAssessment},
 * {@link CompletionProfileCompiler#isMemory}, {@link CompletionProfileCompiler#isOrientation}, in that order, as the
 * app's {@code UnitGraph.kind}). What a task <em>examines</em> are the understanding goals among its direct atomic
 * prerequisites (its own and inherited {@code requires}, a required cluster expanded to its atoms, as
 * {@code CompletionProfileCompiler.PrerequisiteTopology#directPrerequisites} and {@code UnitGraph.directAtomicRequires}
 * read them) that are targets of a section of the tree. Preparations, memory decks and other tasks do not count.
 *
 * <ol>
 *   <li>A task whose section holds an understanding goal (its own or below it) stays. So does a task the tree places
 *       in more than one section (a level 1 finding), as the app's rule decides it.</li>
 *   <li>Otherwise its unit is the lowest section that holds every goal it examines. When that unit lies above the
 *       task's section (a task group of the unit), the task stays and closes it; otherwise it moves to the end of that
 *       unit, after its goals and child units. Several moved tasks keep the order of their source sections, then
 *       their place in the section, ties by title. A unit that a learning material binds takes no moved task: the
 *       rule passes over it to the next common section above (decision of 3 December 2026, the same in the app).</li>
 *   <li>A task that examines no understanding goal of the tree stays, and so does one whose examined goals share no
 *       section.</li>
 *   <li>A section that holds no goal any more is removed from the tree.</li>
 * </ol>
 *
 * <p>In the catalog the bound units are the thirteen Hessian E.1 to E.3 units of {@code unit-learning-materials.json}:
 * the measurement task {@code c6e2942d} in "Themenübergreifende Prüfungen" of the eight Hessian Physics views examines
 * goals of the E.1 child "Freier Fall schwerer Kugeln"; passing over it and E.1, it closes the introductory phase like
 * its two siblings, and the reviewed cuts and the E.1 pilot stay as they are.
 *
 * <p>A canonical subtree whose atoms move to different places is replaced in its section by references to its parts
 * that stay (the largest subtrees without a moved atom); each moved atom becomes a canonical subtree of its own in
 * its unit. Every other entry moves as it is.
 */
public final class TaskUnitPlacement {
    private TaskUnitPlacement() {}

    /** The kind of an atomic goal, as the app's {@code UnitGraph.kind}: the first predicate that holds. */
    public enum Kind { ASSESSMENT, MEMORY, ORIENTATION, ORDINARY }

    /** What the rule did with one task of the tree. */
    public enum Outcome {
        /** Rule 1: its section holds an understanding goal. */
        PLACED,
        /** Rule 2: the unit of what it examines lies above its section; it stays and closes that unit. */
        CLOSES_UNIT_ABOVE,
        /** Rule 2: it moves to the end of the unit of what it examines. */
        MOVES,
        /** Rule 3: it examines no understanding goal of the tree. */
        STAYS_NO_EXAMINED_GOAL,
        /** The goals it examines share no section that a learning material does not bind. */
        STAYS_NO_COMMON_UNIT
    }

    /**
     * One task: its section in the tree (null outside every section), the outcome and, for {@link Outcome#MOVES} and
     * {@link Outcome#CLOSES_UNIT_ABOVE}, the unit of what it examines.
     */
    public record Placement(String taskId, String section, Outcome outcome, String unit) {}

    /**
     * The tree after the rule ({@code view} is the given instance when nothing moves), every task with its outcome in
     * tree order, the sections removed because they hold no goal any more, and for every section that held a target
     * before the rule and holds none after it the nearest section above that still holds a target (absent: none).
     */
    public record Result(Map<String, Object> view, List<Placement> placements, Set<String> removedSections,
            Map<String, String> emptiedSections) {
        public boolean changed() {
            return placements.stream().anyMatch(placement -> placement.outcome() == Outcome.MOVES);
        }

        public List<Placement> moves() {
            return placements.stream().filter(placement -> placement.outcome() == Outcome.MOVES).toList();
        }

        /** The task-placement counts by outcome. */
        public Map<Outcome, Integer> counts() {
            Map<Outcome, Integer> counts = new java.util.EnumMap<>(Outcome.class);
            placements.forEach(placement -> counts.merge(placement.outcome(), 1, Integer::sum));
            return counts;
        }
    }

    /** The goal facts the rule reads, with every reference resolved to a goal ID. */
    public record Catalog(Map<String, List<String>> contains, Map<String, List<String>> requires,
            Map<String, List<String>> parents, Map<String, Kind> kinds, Map<String, String> titles) {

        /** The facts of the given goals; a reference to a goal outside the map is kept as written. */
        public static Catalog of(Map<String, LearningGoal> goals) {
            Map<String, List<String>> contains = new HashMap<>();
            Map<String, List<String>> requires = new HashMap<>();
            Map<String, List<String>> parents = new HashMap<>();
            Map<String, Kind> kinds = new HashMap<>();
            Map<String, String> titles = new HashMap<>();
            if (goals != null) {
                goals.forEach((id, goal) -> {
                    if (id == null || goal == null) return;
                    List<String> children = resolve(goal.getContains(), goals);
                    if (!children.isEmpty()) contains.put(id, children);
                    List<String> required = resolve(goal.getRequires(), goals);
                    if (!required.isEmpty()) requires.put(id, required);
                    for (String child : children) parents.computeIfAbsent(child, ignored -> new ArrayList<>()).add(id);
                    kinds.put(id, TaskUnitPlacement.kind(goal));
                    if (goal.getTitle() != null) titles.put(id, goal.getTitle());
                });
            }
            return new Catalog(contains, requires, parents, kinds, titles);
        }

        public Kind kind(String id) {
            return kinds.getOrDefault(id, Kind.ORDINARY);
        }

        boolean atomic(String id) {
            return contains.getOrDefault(id, List.of()).isEmpty();
        }

        /** Atoms(g): the goal itself if atomic, otherwise its atomic descendants. */
        List<String> atoms(String id) {
            List<String> atoms = new ArrayList<>();
            Set<String> seen = new HashSet<>();
            List<String> pending = new ArrayList<>(List.of(id));
            while (!pending.isEmpty()) {
                String current = pending.removeLast();
                if (!seen.add(current)) continue;
                List<String> children = contains.getOrDefault(current, List.of());
                if (children.isEmpty()) atoms.add(current);
                else pending.addAll(children.reversed());
            }
            return atoms;
        }

        /** One step of the atomically expanded effective prerequisite relation: own and inherited requires, expanded. */
        Set<String> directAtomicRequires(String id) {
            Set<String> result = new LinkedHashSet<>();
            Set<String> sources = new LinkedHashSet<>();
            List<String> pending = new ArrayList<>(List.of(id));
            while (!pending.isEmpty()) {
                String current = pending.removeFirst();
                if (!sources.add(current)) continue;
                pending.addAll(parents.getOrDefault(current, List.of()));
            }
            for (String source : sources) {
                for (String required : requires.getOrDefault(source, List.of())) result.addAll(atoms(required));
            }
            return result;
        }

        private static List<String> resolve(List<String> references, Map<String, LearningGoal> goals) {
            if (references == null || references.isEmpty()) return List.of();
            List<String> resolved = new ArrayList<>(references.size());
            for (String reference : references) {
                if (reference == null || reference.isBlank()) continue;
                String id = reference.trim();
                if (!goals.containsKey(id) && id.contains(":")) {
                    String unqualified = id.substring(id.lastIndexOf(':') + 1);
                    if (goals.containsKey(unqualified)) id = unqualified;
                }
                resolved.add(id);
            }
            return List.copyOf(resolved);
        }
    }

    /** The kind of a goal by the shared completion type semantics; null is ordinary. */
    public static Kind kind(LearningGoal goal) {
        if (CompletionProfileCompiler.isAssessment(goal)) return Kind.ASSESSMENT;
        if (CompletionProfileCompiler.isMemory(goal)) return Kind.MEMORY;
        if (CompletionProfileCompiler.isOrientation(goal)) return Kind.ORIENTATION;
        return Kind.ORDINARY;
    }

    private static boolean understanding(Kind kind) {
        return kind == Kind.ORDINARY || kind == Kind.ORIENTATION;
    }

    /**
     * Applies the rule to one tree.
     *
     * @param view      the learner's tree (a view after merge and extension choice); never changed
     * @param catalog   the goal facts
     * @param inTree    the goals the learner's tree holds (the learner's filtered goals); null: every goal
     * @param boundUnit the sections of this tree that a learning material binds: they take no moved task; null: none
     */
    public static Result apply(Map<String, Object> view, Catalog catalog, Predicate<String> inTree,
            Predicate<String> boundUnit) {
        if (view == null || catalog == null) return new Result(view, List.of(), Set.of(), Map.of());
        Predicate<String> member = inTree == null ? id -> true : inTree;
        // A reference holds a goal of the learner's tree: a preparation always, a target when it or an atom below is a member.
        Predicate<Map<?, ?>> holds = node -> "prerequisiteOnly".equals(node.get("projectionRole"))
                || member.test((String) node.get("goalId")) || catalog.atoms((String) node.get("goalId")).stream().anyMatch(member);
        Tree before = Tree.of(nodes(view.get("rootNodes")), holds);
        Map<String, CompositionViewUnits.Target> owners = CompositionViewUnits.sectionOwnership(view, catalog.contains(),
                new ArrayList<>());
        // The atomic targets of the tree with their section.
        Map<String, String> sectionOf = new LinkedHashMap<>();
        owners.forEach((goal, target) -> {
            if (member.test(goal) && catalog.atomic(goal)) sectionOf.put(goal, target.owner());
        });
        Set<String> holdsUnderstanding = new HashSet<>();
        sectionOf.forEach((goal, section) -> {
            if (section != null && understanding(catalog.kind(goal))) holdsUnderstanding.addAll(before.chain(section));
        });
        Predicate<String> bound = boundUnit == null ? id -> false : boundUnit;
        Map<String, Set<String>> placedIn = placedIn(nodes(view.get("rootNodes")), null, catalog, new HashMap<>());
        List<Placement> placements = new ArrayList<>();
        for (var entry : sectionOf.entrySet()) {
            String task = entry.getKey();
            if (catalog.kind(task) != Kind.ASSESSMENT) continue;
            String section = entry.getValue();
            if ((section != null && holdsUnderstanding.contains(section)) || placedIn.getOrDefault(task, Set.of()).size() > 1) {
                placements.add(new Placement(task, section, Outcome.PLACED, null));
                continue;
            }
            List<List<String>> chains = new ArrayList<>();
            for (String required : catalog.directAtomicRequires(task)) {
                String place = sectionOf.get(required);
                if (place != null && understanding(catalog.kind(required))) chains.add(before.chain(place));
            }
            if (chains.isEmpty()) {
                placements.add(new Placement(task, section, Outcome.STAYS_NO_EXAMINED_GOAL, null));
                continue;
            }
            String unit = chains.getFirst().stream().filter(candidate -> !bound.test(candidate))
                    .filter(candidate -> chains.stream().allMatch(chain -> chain.contains(candidate))).findFirst().orElse(null);
            List<String> own = section == null ? List.of() : before.chain(section);
            Outcome outcome;
            if (unit == null) outcome = Outcome.STAYS_NO_COMMON_UNIT;
            else if (own.contains(unit)) outcome = Outcome.CLOSES_UNIT_ABOVE;
            else outcome = Outcome.MOVES;
            placements.add(new Placement(task, section, outcome, unit));
        }
        List<Placement> moves = placements.stream().filter(placement -> placement.outcome() == Outcome.MOVES).toList();
        if (moves.isEmpty()) return new Result(view, List.copyOf(placements), Set.of(), Map.of());

        // Copy the structures, move the entries, then remove the sections that hold no goal any more.
        List<Map<String, Object>> roots = copyStructures(nodes(view.get("rootNodes")));
        Tree after = Tree.of(roots, holds);
        Map<String, List<String>> movedBySource = new LinkedHashMap<>();
        Map<String, String> unitOf = new HashMap<>();
        for (Placement move : moves) {
            movedBySource.computeIfAbsent(move.section() == null ? "" : move.section(), ignored -> new ArrayList<>()).add(move.taskId());
            unitOf.put(move.taskId(), move.unit());
        }
        record Moved(String task, int sourceOrder, int position, Map<String, Object> node) {}
        List<Moved> moved = new ArrayList<>();
        for (var source : movedBySource.entrySet()) {
            Set<String> tasks = new LinkedHashSet<>(source.getValue());
            List<Object> children = source.getKey().isEmpty() ? castList(roots) : after.children(source.getKey());
            int sourceOrder = source.getKey().isEmpty() ? -1 : before.sections.get(source.getKey()).order;
            Set<String> placed = new HashSet<>();
            List<Object> rewritten = new ArrayList<>(children.size());
            for (int position = 0; position < children.size(); position++) {
                Object raw = children.get(position);
                if (!(raw instanceof Map<?, ?> rawNode) || !isTargetReference(rawNode)) {
                    rewritten.add(raw);
                    continue;
                }
                @SuppressWarnings("unchecked") Map<String, Object> node = (Map<String, Object>) rawNode;
                String goal = (String) node.get("goalId");
                boolean subtree = "canonicalSubtree".equals(node.get("kind"));
                List<String> atoms = subtree ? catalog.atoms(goal) : List.of(goal);
                Set<String> leaving = new LinkedHashSet<>(atoms);
                leaving.retainAll(tasks);
                if (leaving.isEmpty()) {
                    rewritten.add(raw);
                    continue;
                }
                if (atoms.size() == 1) {
                    // An entry of the task itself (or of a cluster that holds only the task) moves as it is.
                    String atom = atoms.getFirst();
                    if (placed.add(atom)) moved.add(new Moved(atom, sourceOrder, position, node));
                    continue;
                }
                // A canonical subtree with atoms that move: its parts that stay keep its place.
                rewritten.addAll(cover(goal, leaving, catalog, node));
                for (String atom : leaving) {
                    if (placed.add(atom)) moved.add(new Moved(atom, sourceOrder, position, subtreeEntry(atom, node)));
                }
            }
            children.clear();
            children.addAll(rewritten);
        }
        moved.sort(Comparator.comparingInt(Moved::sourceOrder).thenComparingInt(Moved::position)
                .thenComparing(item -> catalog.titles().getOrDefault(item.task(), ""))
                .thenComparing(Moved::task));
        for (Moved item : moved) after.children(unitOf.get(item.task())).add(item.node());

        Set<String> removed = new LinkedHashSet<>();
        prune(roots, before, removed, holds);
        Map<String, Object> result = new LinkedHashMap<>(view);
        result.put("rootNodes", freeze(roots));
        Map<String, Object> placedView = Collections.unmodifiableMap(result);

        // Sections that held a target and hold none now: the nearest section above that still holds one.
        Set<String> heldBefore = targetSections(owners.keySet(), owners, member, before);
        Map<String, CompositionViewUnits.Target> ownersAfter = CompositionViewUnits.sectionOwnership(placedView,
                catalog.contains(), new ArrayList<>());
        Tree placedTree = Tree.of(nodes(placedView.get("rootNodes")), holds);
        Set<String> heldAfter = targetSections(ownersAfter.keySet(), ownersAfter, member, placedTree);
        Map<String, String> emptied = new LinkedHashMap<>();
        for (Tree.Section section : before.sections.values()) {
            if (!heldBefore.contains(section.id) || heldAfter.contains(section.id)) continue;
            String fallback = null;
            for (String ancestor : before.chain(section.id)) {
                if (heldAfter.contains(ancestor)) {
                    fallback = ancestor;
                    break;
                }
            }
            emptied.put(section.id, fallback);
        }
        return new Result(placedView, List.copyOf(placements), Collections.unmodifiableSet(removed),
                Collections.unmodifiableMap(emptied));
    }

    /** The sections (null: the top level) in which each atom is placed as a target, directly or in a canonical subtree. */
    private static Map<String, Set<String>> placedIn(List<Map<String, Object>> nodes, String section, Catalog catalog,
            Map<String, Set<String>> placed) {
        for (Map<String, Object> node : nodes) {
            if ("structure".equals(node.get("kind"))) {
                placedIn(nodes(node.get("children")), String.valueOf(node.get("id")), catalog, placed);
            } else if (isTargetReference(node)) {
                for (String atom : catalog.atoms((String) node.get("goalId"))) {
                    placed.computeIfAbsent(atom, ignored -> new HashSet<>()).add(section == null ? "" : section);
                }
            }
        }
        return placed;
    }

    /** The sections that hold a target of the tree (the owner of a target and every section above it). */
    private static Set<String> targetSections(Set<String> goals, Map<String, CompositionViewUnits.Target> owners,
            Predicate<String> member, Tree tree) {
        Set<String> held = new HashSet<>();
        for (String goal : goals) {
            String owner = owners.get(goal).owner();
            if (owner != null && member.test(goal) && tree.sections.containsKey(owner)) held.addAll(tree.chain(owner));
        }
        return held;
    }

    /** The largest canonical subtrees under {@code goal} without a leaving atom, in contains order. */
    private static List<Map<String, Object>> cover(String goal, Set<String> leaving, Catalog catalog, Map<String, Object> entry) {
        List<Map<String, Object>> parts = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        collectCover(goal, leaving, catalog, entry, parts, seen, true);
        return parts;
    }

    private static void collectCover(String goal, Set<String> leaving, Catalog catalog, Map<String, Object> entry,
            List<Map<String, Object>> parts, Set<String> seen, boolean root) {
        if (!seen.add(goal)) return;
        List<String> atoms = catalog.atoms(goal);
        if (atoms.stream().noneMatch(leaving::contains)) {
            parts.add(root ? entry : subtreeEntry(goal, entry));
            return;
        }
        for (String child : catalog.contains().getOrDefault(goal, List.of())) {
            collectCover(child, leaving, catalog, entry, parts, seen, false);
        }
    }

    /** A canonical subtree of one part of an entry; it keeps the entry's projection role. */
    private static Map<String, Object> subtreeEntry(String goal, Map<String, Object> entry) {
        Map<String, Object> part = new LinkedHashMap<>();
        part.put("kind", "canonicalSubtree");
        part.put("goalId", goal);
        if (entry.get("projectionRole") != null) part.put("projectionRole", entry.get("projectionRole"));
        return Collections.unmodifiableMap(part);
    }

    private static boolean isTargetReference(Map<?, ?> node) {
        Object kind = node.get("kind");
        return ("goalEntry".equals(kind) || "canonicalSubtree".equals(kind)) && node.get("goalId") instanceof String
                && !"prerequisiteOnly".equals(node.get("projectionRole"));
    }

    /**
     * Removes every structure that held a goal of the learner's tree before the rule and holds none now (rule 4). A
     * section that held none before (only goals the learner's filter leaves out) is not the rule's to remove; below a
     * removed structure it leaves the tree with it, and both are named in {@code removed}.
     */
    private static void prune(List<Map<String, Object>> nodes, Tree before, Set<String> removed, Predicate<Map<?, ?>> holds) {
        List<Object> list = castList(nodes);
        list.removeIf(raw -> raw instanceof Map<?, ?> node && "structure".equals(node.get("kind"))
                && pruneStructure(castMap(node), before, removed, holds));
    }

    /** True when the structure is to be removed. */
    private static boolean pruneStructure(Map<String, Object> node, Tree before, Set<String> removed, Predicate<Map<?, ?>> holds) {
        @SuppressWarnings("unchecked") List<Object> children = (List<Object>) node.get("children");
        if (children != null) {
            children.removeIf(raw -> raw instanceof Map<?, ?> child && "structure".equals(child.get("kind"))
                    && pruneStructure(castMap(child), before, removed, holds));
        }
        String id = String.valueOf(node.get("id"));
        Tree.Section section = before.sections.get(id);
        if (section == null || !section.heldGoal || holdsGoal(children, holds)) return false;
        removed.add(id);
        addStructures(children, removed);
        return true;
    }

    private static void addStructures(List<Object> nodes, Set<String> ids) {
        if (nodes == null) return;
        for (Object raw : nodes) {
            if (!(raw instanceof Map<?, ?> node) || !"structure".equals(node.get("kind"))) continue;
            ids.add(String.valueOf(node.get("id")));
            @SuppressWarnings("unchecked") List<Object> children = (List<Object>) node.get("children");
            addStructures(children, ids);
        }
    }

    private static boolean holdsGoal(List<Object> children, Predicate<Map<?, ?>> holds) {
        if (children == null) return false;
        for (Object raw : children) {
            if (!(raw instanceof Map<?, ?> child)) continue;
            Object kind = child.get("kind");
            if ("structure".equals(kind)) {
                @SuppressWarnings("unchecked") List<Object> nested = (List<Object>) child.get("children");
                if (holdsGoal(nested, holds)) return true;
            } else if (("goalEntry".equals(kind) || "canonicalSubtree".equals(kind)) && child.get("goalId") instanceof String
                    && holds.test(child)) {
                return true;
            }
        }
        return false;
    }

    /** The sections of a tree in tree order with their parent section, and whether a goal of the learner's tree lies below. */
    private static final class Tree {
        record Section(String id, String parent, int order, Map<String, Object> node, boolean heldGoal) {}

        final Map<String, Section> sections = new LinkedHashMap<>();

        static Tree of(List<Map<String, Object>> roots, Predicate<Map<?, ?>> holds) {
            Tree tree = new Tree();
            tree.walk(roots, null, holds);
            return tree;
        }

        private boolean walk(List<Map<String, Object>> nodes, String parent, Predicate<Map<?, ?>> holds) {
            boolean any = false;
            for (Map<String, Object> node : nodes) {
                Object kind = node.get("kind");
                if ("structure".equals(kind)) {
                    String id = String.valueOf(node.get("id"));
                    int order = sections.size();
                    // Reserve the place in tree order before the children.
                    sections.put(id, new Section(id, parent, order, node, false));
                    boolean held = walk(nodes(node.get("children")), id, holds);
                    sections.put(id, new Section(id, parent, order, node, held));
                    any |= held;
                } else if (("goalEntry".equals(kind) || "canonicalSubtree".equals(kind)) && node.get("goalId") instanceof String
                        && holds.test(node)) {
                    any = true;
                }
            }
            return any;
        }

        /** The section and every section above it, nearest first. */
        List<String> chain(String id) {
            List<String> chain = new ArrayList<>();
            Set<String> seen = new HashSet<>();
            for (String current = id; current != null && seen.add(current); ) {
                chain.add(current);
                Section section = sections.get(current);
                current = section == null ? null : section.parent();
            }
            return chain;
        }

        /** The mutable child list of a copied structure. */
        @SuppressWarnings("unchecked")
        List<Object> children(String id) {
            Section section = sections.get(id);
            Objects.requireNonNull(section, "unknown section " + id);
            return (List<Object>) section.node().get("children");
        }
    }

    /** A mutable copy of every structure node; goal entries are shared. */
    private static List<Map<String, Object>> copyStructures(List<Map<String, Object>> nodes) {
        List<Map<String, Object>> copy = new ArrayList<>(nodes.size());
        for (Map<String, Object> node : nodes) {
            if ("structure".equals(node.get("kind"))) {
                Map<String, Object> structure = new LinkedHashMap<>(node);
                structure.put("children", new ArrayList<Object>(copyStructures(nodes(node.get("children")))
                        .stream().map(Object.class::cast).toList()));
                copy.add(structure);
            } else {
                copy.add(node);
            }
        }
        return copy;
    }

    @SuppressWarnings("unchecked")
    private static Object freeze(Object value) {
        if (value instanceof Map<?, ?> map) {
            if (!"structure".equals(map.get("kind")) && !(map.get("children") instanceof List<?>)) return map;
            Map<String, Object> frozen = new LinkedHashMap<>();
            ((Map<String, Object>) map).forEach((key, item) -> frozen.put(key, "children".equals(key) ? freeze(item) : item));
            return Collections.unmodifiableMap(frozen);
        }
        if (value instanceof List<?> list) {
            List<Object> frozen = new ArrayList<>(list.size());
            for (Object item : list) frozen.add(freeze(item));
            return Collections.unmodifiableList(frozen);
        }
        return value;
    }

    @SuppressWarnings("unchecked")
    private static List<Object> castList(List<?> list) {
        return (List<Object>) list;
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> castMap(Map<?, ?> map) {
        return (Map<String, Object>) map;
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> nodes(Object value) {
        if (!(value instanceof List<?> list)) return List.of();
        return list.stream().filter(Map.class::isInstance).map(item -> (Map<String, Object>) item).toList();
    }
}
