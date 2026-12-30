package com.skillpilot.backend.composition;

import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.landscape.LearningGoal;
import java.util.ArrayList;
import java.util.Arrays;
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
 * A task belongs to the unit of what it examines (3 December 2026, phase 2 package A, reworked after the independent
 * review the same day). The rule runs on the tree a learner actually gets: a view after the merge of Grundkurs and
 * Leistungskurs and after the extension choice. It moves view entries only; requires, mastery, the targets of the
 * Personal Curriculum, every section and every stored ID stay as they are.
 *
 * <p>An <em>understanding goal</em> is an atomic target of kind ordinary or orientation, a <em>task</em> an atomic
 * target of kind assessment, by the shared completion type semantics ({@link CompletionProfileCompiler#isAssessment},
 * {@link CompletionProfileCompiler#isMemory}, {@link CompletionProfileCompiler#isOrientation}, in that order, as the
 * app's {@code UnitGraph.kind}). What a task <em>examines</em> are the goals of kind ordinary among its direct atomic
 * prerequisites (its own and inherited {@code requires}, a required cluster expanded to its atoms, as
 * {@code CompletionProfileCompiler.PrerequisiteTopology#directPrerequisites} and {@code UnitGraph.directAtomicRequires}
 * read them) that are targets of a section of the tree. Orientation goals, preparations, memory decks and other tasks
 * do not count: an orientation goal opens a unit and is confirmed, not assessed (correction of the same day; 27
 * Mathematics tasks, the Abitur proposal tasks A1 to D1, named only the subject's opening and would have moved to the
 * end of the Einführungsphase). The
 * rule reads the occurrences the learner's tree shows: the atoms under a goal entry of a cluster belong to the section
 * that holds the entry, and a goal an elective extension shares with another place is one occurrence.
 *
 * <ol>
 *   <li>A task whose section holds an understanding goal (its own or below it) stays. So does a task the tree shows in
 *       two sections (a level 1 finding), as the app's rule decides it.</li>
 *   <li>Otherwise its unit is the lowest section that holds every goal it examines. When that unit lies above the
 *       task's section (a task group of the unit), the task stays and closes it; otherwise it moves to the end of that
 *       unit, after its goals and child units. It stays in its original section if the move would put it before
 *       an explicit learning place of a directly required preparation in the sibling order.
 *       Several moved tasks keep the order in which the tree lists them before
 *       the rule (depth first in document order, inside one catalog subtree the order of {@code contains}). A unit that a
 *       learning material binds or that a {@code learningUnit} declaration names takes no moved task: its cut and its
 *       opening gate are reviewed, so the rule passes over it to the next common section above (decisions of
 *       3 December 2026, the same in the app).</li>
 *   <li>A task that examines no ordinary goal of the tree stays, and so does one whose examined goals share no
 *       section that takes moved tasks.</li>
 *   <li>No section leaves the backend's tree (decision R1): a section the rule leaves without a goal stays a section
 *       without targets, like those the views already have, so every stored reference keeps resolving. That the Cockpit
 *       does not show it is a display rule of the Cockpit.</li>
 * </ol>
 *
 * <p>In the catalog the bound units are the thirteen Hessian E.1 to E.3 units of {@code unit-learning-materials.json}:
 * the measurement task {@code c6e2942d} in "Themenübergreifende Prüfungen" of the eight Hessian Physics views examines
 * goals of the E.1 child "Freier Fall schwerer Kugeln"; passing over it and E.1, it closes the introductory phase like
 * its two siblings, and the reviewed cuts and the E.1 pilot stay as they are. Course units declared on catalog clusters
 * and {@code programUnits} belong to courses without a view, which this rule never reads.
 *
 * <p>A canonical subtree (or an entry of a cluster) whose atoms move to different places is replaced in its section by
 * references to its parts that stay (the largest subtrees without a moved atom); each moved atom becomes a canonical
 * subtree of its own in its unit. Every other entry moves as it is; any further reference to a moving task leaves too.
 */
public final class TaskUnitPlacement {
    private TaskUnitPlacement() {}

    /** The subjects whose course without a Land is compiled, as they stand in its section and view IDs. */
    private static final Set<String> NATIONAL_SUBJECTS = Set.of(
            "math", "physics", "chemistry", "biology", "economics", "politics-economics");

    /**
     * Two collections of the national courses revisit earlier work by design: the final paper after grade 10 and in Q4
     * the review with the Abitur problems. Match both levels of the generated course structure and every participating
     * profile. A task in a Land or a free extension can have identical prerequisites without having this scheduled
     * place. Mathematics writes its final paper as one task that examines no single goal, so it stays without this rule.
     */
    private static boolean scheduledReview(Object viewId, List<String> chain) {
        if (chain.size() < 2 || !(viewId instanceof String id)) return false;
        String group = chain.getFirst();
        String term = chain.get(1);
        for (String subject : NATIONAL_SUBJECTS) {
            boolean finalPaper = term.equals(subject + "-j10") && group.equals(subject + "-j10-paper");
            if (!finalPaper && !(term.equals(subject + "-q4")
                    && List.of(subject + "-q4-review", subject + "-abitur").contains(group))) continue;
            String national = "de-de-gym-(?:sekii-)?" + subject + "-(?:gk|lk)" + (finalPaper ? "|de-de-gym-seki-" + subject : "");
            String[] profiles = id.startsWith("merged:") ? id.substring(7).split("\\+", -1) : new String[]{id};
            return Arrays.stream(profiles).allMatch(profile -> profile.matches(national));
        }
        return false;
    }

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
        /** Rule 3: it examines no ordinary goal of the tree. */
        STAYS_NO_EXAMINED_GOAL,
        /** The goals it examines share no section that takes moved tasks. */
        STAYS_NO_COMMON_UNIT
    }

    /**
     * One task: its section in the tree (null outside every section), the outcome and, for {@link Outcome#MOVES} and
     * {@link Outcome#CLOSES_UNIT_ABOVE}, the unit of what it examines.
     */
    public record Placement(String taskId, String section, Outcome outcome, String unit) {}

    /**
     * The tree after the rule ({@code view} is the given instance when nothing moves), every task with its outcome in
     * tree order, and for every section that held a target of the learner's tree before the rule and holds none after
     * it the nearest section above that still holds one (null: none). Its sections are those of the given tree.
     */
    public record Result(Map<String, Object> view, List<Placement> placements, Map<String, String> emptiedSections,
            List<Placement> restored) {
        public Result(Map<String, Object> view, List<Placement> placements, Map<String, String> emptiedSections) {
            this(view, placements, emptiedSections, List.of());
        }

        /** Include the former learning place only when resuming work, never when creating a plan. */
        public java.util.stream.Stream<Placement> transitions() {
            return java.util.stream.Stream.concat(moves().stream(), restored.stream());
        }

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

        /** The unit the rule moved the task into out of this section (from it or a section below it); else null. */
        public String unitMovedOutOf(String taskId, String section) {
            if (taskId == null || section == null || view == null) return null;
            Set<String> below = Tree.of(nodes(view.get("rootNodes"))).below(section);
            return transitions().filter(move -> move.taskId().equals(taskId) && below.contains(move.section())
                    && !below.contains(move.unit())).map(Placement::unit).findFirst().orElse(null);
        }
    }

    /**
     * The goal facts the rule reads, with every reference resolved to a goal ID. The expansion of a goal to its atoms
     * is computed once per catalog ({@code expansions}), so a large required cluster costs one walk.
     */
    public record Catalog(Map<String, List<String>> contains, Map<String, List<String>> requires,
            Map<String, List<String>> parents, Map<String, Kind> kinds, Map<String, List<String>> expansions) {

        /** The facts of the given goals; a reference to a goal outside the map is kept as written. */
        public static Catalog of(Map<String, LearningGoal> goals) {
            Map<String, List<String>> contains = new HashMap<>();
            Map<String, List<String>> requires = new HashMap<>();
            Map<String, List<String>> parents = new HashMap<>();
            Map<String, Kind> kinds = new HashMap<>();
            if (goals != null) {
                goals.forEach((id, goal) -> {
                    if (id == null || goal == null) return;
                    List<String> children = resolve(goal.getContains(), goals);
                    if (!children.isEmpty()) contains.put(id, children);
                    List<String> required = resolve(goal.getRequires(), goals);
                    if (!required.isEmpty()) requires.put(id, required);
                    for (String child : children) parents.computeIfAbsent(child, ignored -> new ArrayList<>()).add(id);
                    kinds.put(id, TaskUnitPlacement.kind(goal));
                });
            }
            return new Catalog(contains, requires, parents, kinds, new HashMap<>());
        }

        public Kind kind(String id) {
            return kinds.getOrDefault(id, Kind.ORDINARY);
        }

        boolean atomic(String id) {
            return contains.getOrDefault(id, List.of()).isEmpty();
        }

        /** Atoms(g): the goal itself if atomic, otherwise its atomic descendants in the order of {@code contains}. */
        List<String> atoms(String id) {
            List<String> known = expansions.get(id);
            if (known != null) return known;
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
            List<String> result = List.copyOf(atoms);
            expansions.put(id, result);
            return result;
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

    /** What a task examines: an ordinary goal. An orientation goal opens a unit and is confirmed, not assessed. */
    private static boolean examinable(Kind kind) {
        return kind == Kind.ORDINARY;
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
        if (view == null || catalog == null) return new Result(view, List.of(), Map.of());
        Predicate<String> member = inTree == null ? id -> true : inTree;
        List<Map<String, Object>> roots = nodes(view.get("rootNodes"));
        Tree tree = Tree.of(roots);
        // The atomic targets of the learner's tree with their section, and the tasks it shows in two places.
        Set<String> twoPlaces = new HashSet<>();
        Map<String, String> sectionOf = occurrences(view, catalog, member, twoPlaces);
        Set<String> holdsUnderstanding = new HashSet<>();
        sectionOf.forEach((goal, section) -> {
            if (section != null && understanding(catalog.kind(goal))) holdsUnderstanding.addAll(tree.chain(section));
        });
        Set<String> declared = tree.declaredSections();
        Predicate<String> closed = section -> declared.contains(section) || (boundUnit != null && boundUnit.test(section));
        List<Placement> restored = new ArrayList<>();
        List<Placement> placements = new ArrayList<>();
        for (var entry : sectionOf.entrySet()) {
            String task = entry.getKey();
            if (catalog.kind(task) != Kind.ASSESSMENT) continue;
            String section = entry.getValue();
            if ((section != null && holdsUnderstanding.contains(section)) || twoPlaces.contains(task)) {
                placements.add(new Placement(task, section, Outcome.PLACED, null));
                continue;
            }
            List<List<String>> chains = new ArrayList<>();
            Set<String> requirements = catalog.directAtomicRequires(task);
            for (String required : requirements) {
                String place = sectionOf.get(required);
                if (place != null && examinable(catalog.kind(required))) chains.add(tree.chain(place));
            }
            if (chains.isEmpty()) {
                placements.add(new Placement(task, section, Outcome.STAYS_NO_EXAMINED_GOAL, null));
                continue;
            }
            String unit = chains.getFirst().stream().filter(candidate -> !closed.test(candidate))
                    .filter(candidate -> chains.stream().allMatch(chain -> chain.contains(candidate))).findFirst().orElse(null);
            List<String> own = section == null ? List.of() : tree.chain(section);
            Outcome outcome;
            if (unit == null) outcome = Outcome.STAYS_NO_COMMON_UNIT;
            else if (own.contains(unit)) outcome = Outcome.CLOSES_UNIT_ABOVE;
            else if (section != null && tree.precedesPreparation(unit, requirements, sectionOf)) {
                placements.add(new Placement(task, section, Outcome.PLACED, null));
                continue;
            } else if (scheduledReview(view.get("viewId"), own)) {
                // Earlier versions moved this task into the unit it revisits.
                restored.add(new Placement(task, unit, Outcome.MOVES, section));
                placements.add(new Placement(task, section, Outcome.PLACED, null));
                continue;
            } else outcome = Outcome.MOVES;
            placements.add(new Placement(task, section, outcome, unit));
        }
        List<Placement> moves = placements.stream().filter(placement -> placement.outcome() == Outcome.MOVES).toList();
        if (moves.isEmpty()) return new Result(view, List.copyOf(placements), Map.of(), List.copyOf(restored));

        // Copy the structures, take every reference to a moving task out of its section, then add one entry per task at
        // the end of its unit, in the order in which the tree listed the tasks before the rule.
        Map<String, Integer> rank = treeOrder(roots, catalog, new HashMap<>());
        List<Map<String, Object>> copy = copyStructures(roots);
        Tree placed = Tree.of(copy);
        Map<String, String> unitOf = new HashMap<>();
        moves.forEach(move -> unitOf.put(move.taskId(), move.unit()));
        Map<String, Map<String, Object>> entryOf = new HashMap<>();
        take(castList(copy), unitOf.keySet(), catalog, entryOf);
        moves.stream().map(Placement::taskId)
                .sorted(Comparator.comparingInt((String task) -> rank.getOrDefault(task, Integer.MAX_VALUE)))
                .forEach(task -> placed.children(unitOf.get(task)).add(entryOf.get(task)));
        Map<String, Object> result = new LinkedHashMap<>(view);
        result.put("rootNodes", freeze(copy));
        Map<String, Object> placedView = Collections.unmodifiableMap(result);

        // Sections that held a target and hold none now: the nearest section above that still holds one. The sections
        // themselves are the same before and after the rule.
        Set<String> heldBefore = held(sectionOf.values(), tree);
        Set<String> heldAfter = held(occurrences(placedView, catalog, member, new HashSet<>()).values(), tree);
        Map<String, String> emptied = new LinkedHashMap<>();
        for (String section : tree.sections.keySet()) {
            if (!heldBefore.contains(section) || heldAfter.contains(section)) continue;
            emptied.put(section, tree.chain(section).stream().filter(heldAfter::contains).findFirst().orElse(null));
        }
        return new Result(placedView, List.copyOf(placements), Collections.unmodifiableMap(emptied), List.copyOf(restored));
    }

    /**
     * The atomic targets of the learner's tree with their section (null: outside every section), in tree order, as the
     * tree shows them: the first place of a goal, a goal an elective extension shares with another place once
     * ({@link CompositionViewUnits#sectionOwnership}), and the atoms under a goal entry of a cluster in the section of
     * the entry. A goal shown in two sections is added to {@code twoPlaces}.
     */
    private static Map<String, String> occurrences(Map<String, Object> view, Catalog catalog, Predicate<String> member,
            Set<String> twoPlaces) {
        List<String> duplicates = new ArrayList<>();
        Map<String, CompositionViewUnits.Target> owners = CompositionViewUnits.sectionOwnership(view, catalog.contains(),
                duplicates);
        for (String duplicate : duplicates) {
            int end = duplicate.indexOf(" under ");
            if (end > 0) twoPlaces.add(duplicate.substring(0, end));
        }
        Map<String, String> sectionOf = new LinkedHashMap<>();
        owners.forEach((goal, target) -> {
            for (String atom : catalog.atoms(goal)) {
                if (!member.test(atom)) continue;
                if (!sectionOf.containsKey(atom)) sectionOf.put(atom, target.owner());
                else if (!Objects.equals(sectionOf.get(atom), target.owner())) twoPlaces.add(atom);
            }
        });
        return sectionOf;
    }

    /** The sections that hold a target of the tree: the section of each target and every section above it. */
    private static Set<String> held(java.util.Collection<String> sections, Tree tree) {
        Set<String> held = new HashSet<>();
        for (String section : sections) if (section != null) held.addAll(tree.chain(section));
        return held;
    }

    /** The place of every atom in the tree, depth first in document order, a subtree's atoms in the order of contains. */
    private static Map<String, Integer> treeOrder(List<Map<String, Object>> nodes, Catalog catalog, Map<String, Integer> rank) {
        for (Map<String, Object> node : nodes) {
            if ("structure".equals(node.get("kind"))) {
                treeOrder(nodes(node.get("children")), catalog, rank);
            } else if (isTargetReference(node)) {
                for (String atom : catalog.atoms((String) node.get("goalId"))) rank.putIfAbsent(atom, rank.size());
            }
        }
        return rank;
    }

    /**
     * Takes every target reference of a moving task out of the copied child lists (a subtree that holds one keeps its
     * staying parts in its place) and records the entry each task moves with: its first reference in tree order.
     */
    private static void take(List<Object> children, Set<String> moving, Catalog catalog,
            Map<String, Map<String, Object>> entryOf) {
        List<Object> rewritten = new ArrayList<>(children.size());
        for (Object raw : children) {
            if (raw instanceof Map<?, ?> structure && "structure".equals(structure.get("kind"))) {
                @SuppressWarnings("unchecked") List<Object> nested = (List<Object>) structure.get("children");
                take(nested, moving, catalog, entryOf);
                rewritten.add(raw);
                continue;
            }
            if (!(raw instanceof Map<?, ?> rawNode) || !isTargetReference(rawNode)) {
                rewritten.add(raw);
                continue;
            }
            Map<String, Object> node = castMap(rawNode);
            String goal = (String) node.get("goalId");
            List<String> atoms = catalog.atoms(goal);
            Set<String> leaving = new LinkedHashSet<>(atoms);
            leaving.retainAll(moving);
            if (leaving.isEmpty()) {
                rewritten.add(raw);
            } else if (atoms.size() == 1) {
                // An entry of the task itself (or of a cluster that holds only the task) moves as it is.
                entryOf.putIfAbsent(atoms.getFirst(), node);
            } else {
                rewritten.addAll(cover(goal, leaving, catalog, node));
                for (String atom : leaving) entryOf.putIfAbsent(atom, subtreeEntry(atom, node));
            }
        }
        children.clear();
        children.addAll(rewritten);
    }

    /** The largest canonical subtrees under {@code goal} without a leaving atom, in contains order. */
    private static List<Map<String, Object>> cover(String goal, Set<String> leaving, Catalog catalog, Map<String, Object> entry) {
        List<Map<String, Object>> parts = new ArrayList<>();
        collectCover(goal, leaving, catalog, entry, parts, new HashSet<>(), true);
        return parts;
    }

    private static void collectCover(String goal, Set<String> leaving, Catalog catalog, Map<String, Object> entry,
            List<Map<String, Object>> parts, Set<String> seen, boolean root) {
        if (!seen.add(goal)) return;
        if (catalog.atoms(goal).stream().noneMatch(leaving::contains)) {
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

    /** The sections of a tree in tree order with their parent section. */
    private static final class Tree {
        record Section(String id, String parent, Map<String, Object> node) {}

        final Map<String, Section> sections = new LinkedHashMap<>();

        final Map<String, List<String>> preparations = new HashMap<>();
        final Map<String, List<String>> after = new HashMap<>();

        static Tree of(List<Map<String, Object>> roots) {
            Tree tree = new Tree();
            tree.walk(roots, null);
            return tree;
        }

        private void walk(List<Map<String, Object>> nodes, String parent) {
            for (Map<String, Object> node : nodes) {
                if (parent != null && "goalEntry".equals(node.get("kind"))
                        && "prerequisiteOnly".equals(node.get("projectionRole"))
                        && Boolean.TRUE.equals(node.get("acquisitionPlacement")) && node.get("goalId") instanceof String goal) {
                    preparations.computeIfAbsent(goal, ignored -> new ArrayList<>()).add(parent);
                }
                if (!"structure".equals(node.get("kind"))) continue;
                if (node.get("childOrder") instanceof Map<?, ?> order) {
                    for (var edge : nodes(order.get("after"))) {
                        if (edge.get("unit") instanceof String unit && edge.get("after") instanceof String earlier) {
                            after.computeIfAbsent(unit, ignored -> new ArrayList<>()).add(earlier);
                        }
                    }
                }
                String id = String.valueOf(node.get("id"));
                sections.putIfAbsent(id, new Section(id, parent, node));
                walk(nodes(node.get("children")), id);
            }
        }

        // A preparation can constrain the timing of a task without becoming an examined target.
        // Follow explicit sibling edges at every ancestor, never the display order of independent units.
        boolean precedesPreparation(String destination, Set<String> requirements, Map<String, String> targets) {
            List<String> pending = new ArrayList<>();
            for (String goal : requirements) {
                if (targets.containsKey(goal)) continue;
                for (String section : preparations.getOrDefault(goal, List.of())) pending.addAll(chain(section));
            }
            if (pending.isEmpty()) return false;
            List<String> earlier = chain(destination);
            Set<String> seen = new HashSet<>();
            while (!pending.isEmpty()) {
                String current = pending.removeLast();
                if (!seen.add(current)) continue;
                for (String previous : after.getOrDefault(current, List.of())) {
                    if (earlier.contains(previous)) return true;
                    pending.add(previous);
                }
            }
            return false;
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

        /** The section and every section below it. */
        Set<String> below(String id) {
            Set<String> below = new HashSet<>();
            for (String section : sections.keySet()) if (chain(section).contains(id)) below.add(section);
            return below;
        }

        /** The sections that carry a {@code learningUnit} declaration (composition view 1.4). */
        Set<String> declaredSections() {
            Set<String> declared = new HashSet<>();
            sections.values().forEach(section -> {
                if (section.node().containsKey(CompositionViewUnits.DECLARATION)) declared.add(section.id());
            });
            return declared;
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
