package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.composition.CompositionViewUnits;
import com.skillpilot.backend.composition.TaskUnitPlacement;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/**
 * Rules 1 to 3 for a Gymnasium subject delivered without a view (3 December 2026), asserted on the shared fixture
 * {@code contracts/composition-view/v1.4/examples/catalog-units} (copied byte-identically from the app builder's commit
 * 952e32e2f4): the units with ID, labels, parent, opening, children and own goals, the second places ("lowest",
 * "first"), the cluster rule 2 empties, the task rule of package A with the clusters as sections (every task with its
 * rule, section, unit and examined goals, the counts, the cluster the moved tasks empty and the nearest cluster above it
 * that holds a goal), the opening findings of rule 4, the runtime's unit access by cluster ID, and the view case, where a
 * view matches and nothing changes.
 *
 * <p>The task rule runs on the view by rule exactly as {@code LearnerService.placeTasks} runs it on every learner tree
 * ({@link TaskUnitPlacement#apply}, no cluster bound by a learning material). Not asserted, with the reason: the Cockpit's
 * display keys {@code notShownInCockpit} and {@code shownSectionAbove} for a cluster rule 2 empties (the backend keeps
 * every cluster, decision R1; it is asserted to stay a structure without a goal), and the findings of rule 4 that only
 * the TypeScript validator measures (noTask, aboveEightGoals, taskOutsideUnits, boardOrder, R1, noEnglishLabel,
 * noPromise, R3); the backend measures the opening findings and refuses nothing.
 */
class CatalogUnitsByRuleTest {
    private static final Path FIXTURE = Path.of("../contracts/composition-view/v1.4/examples/catalog-units");
    private final ObjectMapper json = new ObjectMapper();

    @Test
    @SuppressWarnings("unchecked")
    void theFixtureWithoutAViewFollowsRulesOneToThree() throws Exception {
        Map<String, Object> expected = expected();
        Map<String, String> goals = (Map<String, String>) expected.get("goals");
        Map<String, String> keyOf = goals.entrySet().stream().collect(Collectors.toMap(Map.Entry::getValue, Map.Entry::getKey));
        Map<String, Object> noView = fixtureCase(expected, "no-view");
        SkillLandscape subject = subject();
        Map<String, LearningGoal> delivered = delivered(subject);
        assertThat(CatalogUnitsByRule.applies(subject)).isTrue();

        var catalog = CatalogUnitsByRule.project(subject, delivered, id -> true);

        // Rule 2: the second places, in catalog order, and the cluster they leave without children.
        List<Map<String, Object>> places = new ArrayList<>();
        for (var place : catalog.tree().secondPlaces()) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("goal", keyOf.get(place.goalId()));
            entry.put("kept", keyOf.get(place.keptParentId()));
            entry.put("dropped", place.droppedParentIds().stream().map(keyOf::get).toList());
            entry.put("by", place.by());
            entry.put("cluster", place.cluster());
            places.add(entry);
        }
        assertThat(places).isEqualTo(noView.get("secondPlaces"));
        assertThat(catalog.tree().emptiedClusterIds()).extracting(keyOf::get).isEqualTo(noView.get("emptiedClusters"));

        // Rule 3: the task rule on the view by rule, the clusters being its sections.
        var placement = TaskUnitPlacement.apply(catalog.view(), TaskUnitPlacement.Catalog.of(delivered), delivered::containsKey, null);
        Map<String, Object> tasks = new LinkedHashMap<>();
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (String rule : List.of("stays", "closesUnitAbove", "moves", "staysNoExaminedGoal", "staysNoCommonUnit")) counts.put(rule, 0);
        for (var task : placement.placements()) {
            String rule = switch (task.outcome()) {
                case PLACED -> "stays";
                case CLOSES_UNIT_ABOVE -> "closesUnitAbove";
                case MOVES -> "moves";
                case STAYS_NO_EXAMINED_GOAL -> "staysNoExaminedGoal";
                case STAYS_NO_COMMON_UNIT -> "staysNoCommonUnit";
            };
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("rule", rule);
            entry.put("section", keyOf.get(task.section()));
            // A task that stays belongs to the unit of its section; the placement names a unit only where the rule chose one.
            entry.put("unit", keyOf.get(task.outcome() == TaskUnitPlacement.Outcome.PLACED ? task.section() : task.unit()));
            entry.put("examines", examines(task.taskId(), delivered).stream().map(keyOf::get).sorted().toList());
            tasks.put(keyOf.get(task.taskId()), entry);
            counts.merge(rule, 1, Integer::sum);
        }
        assertThat(tasks).isEqualTo(noView.get("tasks"));
        assertThat(counts).isEqualTo(noView.get("counts"));
        // The cluster the moved tasks leave without a goal, and the nearest cluster above that holds one: where a stored
        // focus on it reads for the frontier and the coach (LearnerService.emptiedSectionReading).
        Map<String, String> shownAbove = (Map<String, String>) noView.get("shownSectionAbove");
        assertThat(placement.emptiedSections().keySet()).extracting(keyOf::get).isEqualTo(noView.get("emptiedSections"));
        placement.emptiedSections().forEach((section, above) -> assertThat(keyOf.get(above)).as(keyOf.get(section))
                .isEqualTo(shownAbove.get(keyOf.get(section))));
        // An attempt on a moved task reads as bound to the unit it moved into, from its section, not from a section above both.
        assertThat(placement.unitMovedOutOf(goals.get("TU1"), goals.get("UEB"))).isEqualTo(goals.get("T1"));
        assertThat(placement.unitMovedOutOf(goals.get("TU2"), goals.get("UEB"))).isEqualTo(goals.get("S2"));
        assertThat(placement.unitMovedOutOf(goals.get("TU2"), goals.get("R"))).isNull();

        // Rule 1 on the learner's tree after rules 2 and 3: the expected units in tree order, with their children.
        List<Map<String, Object>> want = (List<Map<String, Object>>) noView.get("units");
        List<CompositionViewUnits.Unit> placedUnits = CompositionViewUnits.units(placement.view());
        Map<String, Map<String, Object>> nodes = structures(placement.view());
        List<Map<String, Object>> got = new ArrayList<>();
        for (CompositionViewUnits.Unit unit : placedUnits) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", keyOf.get(unit.nodeId()));
            entry.put("parentUnitId", unit.parentNodeId() == null ? null : keyOf.get(unit.parentNodeId()));
            entry.put("children", children(nodes.get(unit.nodeId()), placedUnits, keyOf));
            entry.put("ownGoals", unit.targetGoalIds().stream().map(keyOf::get).sorted().toList());
            entry.put("opening", keyOf.get(unit.openingGoalId(id -> LearnerService.isOrientationGoal(delivered.get(id)))));
            entry.put("label", unit.label());
            entry.put("labelEn", unit.labelEn());
            got.add(entry);
        }
        assertThat(got).isEqualTo(want);
        assertThat(placedUnits.stream().filter(unit -> unit.parentNodeId() == null).map(unit -> "unit:" + keyOf.get(unit.nodeId())).toList())
                .isEqualTo(noView.get("rootChildren"));
        // Nothing is removed (decision R1): the clusters the Cockpit does not show stay in the tree without a goal.
        for (String hidden : (List<String>) noView.get("notShownInCockpit")) {
            assertThat(nodes).as(hidden).containsKey(goals.get(hidden));
            assertThat(CompositionViewUnits.holdsTarget(nodes.get(goals.get(hidden)))).as(hidden).isFalse();
        }

        // Rule 4: the backend's measured findings of the learner's tree are the opening findings of the validator; nothing
        // is refused (validateSource throws for a level 1 finding).
        Map<String, List<String>> contains = new LinkedHashMap<>();
        delivered.forEach((id, goal) -> { if (goal.getContains() != null && !goal.getContains().isEmpty()) contains.put(id, goal.getContains()); });
        var findings = CompositionViewUnits.validateSource(placement.view(), "catalog:fixfach", contains,
                id -> LearnerService.isOrientationGoal(delivered.get(id)));
        assertThat(findings).allSatisfy(finding -> assertThat(finding.rule()).isEqualTo(CompositionViewUnits.RULE_OPENING));
        assertThat(findings.stream().map(finding -> keyOf.get(finding.unit())).toList()).containsExactlyInAnyOrderElementsOf(
                ((List<Map<String, Object>>) noView.get("findings")).stream().filter(finding -> "opening".equals(finding.get("rule")))
                        .map(finding -> (String) finding.get("unitId")).toList());

        // The runtime reads the same units by cluster ID: focus and card scope, the total atoms, and the path of each atom.
        Set<String> targets = delivered.keySet();
        var declared = DeclaredCourseUnits.build(List.of(), delivered, targets, id -> true,
                id -> LearnerService.isAtomicGoal(delivered.get(id)) ? Set.of(id) : Set.of(), List.of(), null, List.of(placement.view()));
        assertThat(declared.units()).extracting(unit -> keyOf.get(unit.focusId()))
                .containsExactlyElementsOf(want.stream().map(unit -> (String) unit.get("id")).toList());
        Map<String, Set<String>> totals = totals(want);
        for (Map<String, Object> unit : want) {
            String id = goals.get((String) unit.get("id"));
            var read = declared.focus(id);
            assertThat(read).as(unit.get("id").toString()).isNotNull();
            assertThat(declared.scope(id)).isSameAs(read);
            assertThat(read.landscapeId()).isEqualTo(subject.getLandscapeId());
            assertThat(read.scopeId()).isEqualTo(id);
            assertThat(read.legacyScopeId()).isEqualTo(id);
            assertThat(read.label()).isEqualTo(unit.get("label"));
            assertThat(read.labelEn()).isEqualTo(unit.get("labelEn"));
            // A unit by rule opens through its own orientation goal as first child, as the app reads it (review of
            // package C, 3 December 2026); a unit without one is valid.
            assertThat(read.openingId()).as("opening of %s", unit.get("id"))
                    .isEqualTo(unit.get("opening") == null ? null : goals.get((String) unit.get("opening")));
            assertThat(read.atoms()).extracting(keyOf::get).containsExactlyInAnyOrderElementsOf(totals.get((String) unit.get("id")));
            for (String own : (List<String>) unit.get("ownGoals")) {
                List<String> chain = new ArrayList<>();
                for (Map<String, Object> at = unit; at != null; at = byId(want, (String) at.get("parentUnitId"))) chain.add((String) at.get("id"));
                assertThat(declared.path(goals.get(own))).extracting(path -> keyOf.get(path.focusId())).as(own).containsExactlyElementsOf(chain);
            }
        }
        for (String hidden : (List<String>) noView.get("notShownInCockpit")) {
            assertThat(declared.focus(goals.get(hidden))).as("%s is no unit", hidden).isNull();
        }
        assertThat(declared.rejectedOpenings()).isEmpty();
        System.out.println("CatalogUnitsByRule fixture: " + placedUnits.size() + " units, second places "
                + catalog.tree().secondPlaces().stream().collect(Collectors.groupingBy(CatalogUnitsByRule.SecondPlace::by, Collectors.counting()))
                + ", emptied " + catalog.tree().emptiedClusterIds().size() + ", tasks " + counts
                + ", emptied by the task rule " + placement.emptiedSections().size());
    }

    @Test
    @SuppressWarnings("unchecked")
    void aScopeWithAViewKeepsTheViewAndTheRuleAppliesOnlyWhereNoViewMatches(@TempDir Path directory) throws Exception {
        Map<String, Object> expected = expected();
        Map<String, String> goals = (Map<String, String>) expected.get("goals");
        Map<String, String> keyOf = goals.entrySet().stream().collect(Collectors.toMap(Map.Entry::getValue, Map.Entry::getKey));
        Path views = Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/fixfach"));
        Files.copy(FIXTURE.resolve("catalog-units-sek1.view.json"), views.resolve("catalog-units-sek1.view.json"));
        LandscapeProperties properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        CompositionViewService service = new CompositionViewService(properties, json);
        SkillLandscape subject = subject();
        for (Map<String, Object> fixture : (List<Map<String, Object>>) expected.get("cases")) {
            Map<String, String> scope = (Map<String, String>) fixture.get("scope");
            Map<String, Object> view = service.findLearnerScopeView(subject.getLandscapeId(), scope);
            boolean ruleApplies = CompositionViewService.noMatchingView(view) && CatalogUnitsByRule.applies(subject);
            assertThat(ruleApplies).as(fixture.get("id").toString()).isEqualTo(fixture.get("ruleApplies"));
            if (fixture.get("view") == null) {
                assertThat(view).isNull();
                continue;
            }
            assertThat(view).containsEntry("viewId", "catalog-units-sek1");
            // The view's units are unchanged: the section rule reads the view, the catalog's clusters stay groupings.
            List<Map<String, Object>> got = new ArrayList<>();
            for (CompositionViewUnits.Unit unit : CompositionViewUnits.units(view)) {
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("id", unit.nodeId());
                entry.put("parentUnitId", unit.parentNodeId());
                entry.put("ownGoals", unit.targetGoalIds().stream().map(keyOf::get).sorted().toList());
                entry.put("opening", keyOf.get(unit.openingGoalId(id -> LearnerService.isOrientationGoal(goal(subject, id)))));
                got.add(entry);
            }
            assertThat(got).isEqualTo(fixture.get("units"));
        }
        // The overview, the linear algebra course (units declared on its clusters) and other curricula take no rule.
        SkillLandscape overview = new SkillLandscape();
        overview.setLandscapeId("a0e13c56-c25f-4742-9272-3a1a603ee52e");
        overview.setFrameworkId("canonical-gymnasium-overview");
        assertThat(CatalogUnitsByRule.applies(overview)).isFalse();
        SkillLandscape other = json.readValue(FIXTURE.resolve("subject.json").toFile(), SkillLandscape.class);
        other.setFrameworkId("university-course");
        assertThat(CatalogUnitsByRule.applies(other)).isFalse();
        SkillLandscape declaring = json.readValue(FIXTURE.resolve("subject.json").toFile(), SkillLandscape.class);
        declaring.getGoals().getFirst().setLearningUnit(new com.skillpilot.backend.landscape.CatalogLearningUnit(
                "Ein Versprechen", "A promise", "2026-12-03-v1", null));
        assertThat(CatalogUnitsByRule.applies(declaring)).isFalse();
    }

    @Test
    void rule2KeepsTheLowestPlaceElseTheFirstAndEmptiesBottomUp() {
        // R holds A and B; A holds X and C; B holds X; C holds Y; R holds Y as well; D holds only Y.
        Map<String, List<String>> tree = new LinkedHashMap<>();
        tree.put("R", List.of("A", "B", "Y", "D"));
        tree.put("A", List.of("X", "C"));
        tree.put("B", List.of("X"));
        tree.put("C", List.of("Y"));
        tree.put("D", List.of("Y"));
        var result = CatalogUnitsByRule.onePlace(List.of("R"), id -> tree.getOrDefault(id, List.of()), tree::containsKey);
        assertThat(result.order()).containsExactly("R", "A", "X", "C", "Y", "B", "D");
        // X: places A and B side by side, the first wins; Y: C lies below R, D does not lie below C, so C and D are both
        // lowest and the first of them in catalog order, C, wins.
        assertThat(result.secondPlaces()).containsExactly(
                new CatalogUnitsByRule.SecondPlace("X", "A", List.of("B"), "first", false),
                new CatalogUnitsByRule.SecondPlace("Y", "C", List.of("R", "D"), "first", false));
        assertThat(result.children()).containsEntry("B", List.of()).containsEntry("D", List.of()).containsEntry("R", List.of("A", "B", "D"));
        assertThat(result.emptiedClusterIds()).containsExactly("B", "D");
    }

    /**
     * Rules 1 to 3 on every catalog of the Gymnasium with all its goals delivered (the largest tree a scope can get; a
     * learner's scope gets a filtered part of it): the overview takes no rule, every other subject does; after the task
     * rule every atomic goal of the tree still lies under exactly one unit. Prints the counts per subject for the report,
     * by the definitions of the app's catalog table: owning = units with an own ordinary goal, task = of those the ones
     * that hold a task (own or in a unit below), above8 = with more than eight own ordinary goals, opening = whose one own
     * orientation goal is their first child; the tasks by the rule's outcome; hidden = clusters the task rule leaves without a goal; emptied = clusters
     * rule 2 leaves without children; lowest/first = second places.
     */
    @Test
    void everyGymnasiumCatalogTakesTheRulesWithOnePlacePerGoal() throws Exception {
        List<Path> files;
        try (var list = Files.list(Path.of("../curricula/DE/Gymnasium/canonical"))) {
            files = list.filter(path -> path.toString().endsWith(".json")).sorted().toList();
        }
        int subjects = 0;
        Map<String, Long> totals = new LinkedHashMap<>();
        for (Path file : files) {
            SkillLandscape landscape = json.readValue(file.toFile(), SkillLandscape.class);
            if (!CatalogUnitsByRule.applies(landscape)) {
                assertThat(landscape.getFrameworkId()).isEqualTo("canonical-gymnasium-overview");
                continue;
            }
            subjects++;
            Map<String, LearningGoal> delivered = delivered(landscape);
            var catalog = CatalogUnitsByRule.project(landscape, delivered, id -> true);
            var placement = TaskUnitPlacement.apply(catalog.view(), TaskUnitPlacement.Catalog.of(delivered), delivered::containsKey, null);
            List<CompositionViewUnits.Unit> units = CompositionViewUnits.units(placement.view());
            Map<String, Long> owners = new LinkedHashMap<>();
            units.forEach(unit -> unit.targetGoalIds().forEach(goal -> owners.merge(goal, 1L, Long::sum)));
            assertThat(owners.values()).as(file.getFileName() + ": one unit per goal").allMatch(count -> count == 1);
            Set<String> placedAtoms = new LinkedHashSet<>();
            for (String id : catalog.tree().order()) if (LearnerService.isAtomicGoal(delivered.get(id))) placedAtoms.add(id);
            assertThat(owners.keySet()).as(file.getFileName() + ": every atomic goal of the tree lies under a unit")
                    .containsExactlyInAnyOrderElementsOf(placedAtoms);
            Map<String, Long> counts = new LinkedHashMap<>();
            java.util.function.BiFunction<CompositionViewUnits.Unit, TaskUnitPlacement.Kind, Long> own = (unit, kind) ->
                    unit.targetGoalIds().stream().filter(goal -> TaskUnitPlacement.kind(delivered.get(goal)) == kind).count();
            Set<String> holdsTask = new LinkedHashSet<>();
            for (var unit : units.reversed()) {
                if (own.apply(unit, TaskUnitPlacement.Kind.ASSESSMENT) > 0 || unit.childUnitIds().stream().anyMatch(holdsTask::contains)) {
                    holdsTask.add(unit.nodeId());
                }
            }
            counts.put("units", (long) units.size());
            counts.put("owning", units.stream().filter(unit -> own.apply(unit, TaskUnitPlacement.Kind.ORDINARY) > 0).count());
            counts.put("task", units.stream().filter(unit -> own.apply(unit, TaskUnitPlacement.Kind.ORDINARY) > 0
                    && holdsTask.contains(unit.nodeId())).count());
            counts.put("above8", units.stream().filter(unit -> own.apply(unit, TaskUnitPlacement.Kind.ORDINARY) > 8).count());
            counts.put("opening", units.stream().filter(unit -> own.apply(unit, TaskUnitPlacement.Kind.ORIENTATION) == 1
                    && unit.openingGoalId(id -> LearnerService.isOrientationGoal(delivered.get(id))) != null).count());
            counts.put("tasks", (long) placement.placements().size());
            for (var outcome : TaskUnitPlacement.Outcome.values()) {
                counts.put(outcome.name(), (long) placement.counts().getOrDefault(outcome, 0));
            }
            counts.put("hidden", (long) placement.emptiedSections().size());
            counts.put("emptied", (long) catalog.tree().emptiedClusterIds().size());
            counts.put("lowest", catalog.tree().secondPlaces().stream().filter(place -> "lowest".equals(place.by())).count());
            counts.put("first", catalog.tree().secondPlaces().stream().filter(place -> "first".equals(place.by())).count());
            counts.put("clusterPlaces", catalog.tree().secondPlaces().stream().filter(CatalogUnitsByRule.SecondPlace::cluster).count());
            counts.forEach((key, value) -> totals.merge(key, value, Long::sum));
            System.out.println("CatalogUnitsByRule catalog: " + file.getFileName() + " " + counts);
            placement.emptiedSections().forEach((section, above) -> System.out.println("CatalogUnitsByRule hidden: "
                    + file.getFileName() + " " + section + " '" + delivered.get(section).getTitle() + "' reads as " + above + " '"
                    + (above == null ? null : delivered.get(above).getTitle()) + "', moved out: " + placement.moves().stream()
                    .filter(move -> section.equals(move.section())).map(move -> move.taskId() + " -> " + move.unit()).toList()));
        }
        assertThat(subjects).isEqualTo(20);
        System.out.println("CatalogUnitsByRule catalogs: " + subjects + " subjects " + totals);
    }

    @SuppressWarnings("unchecked")
    private static List<String> children(Map<String, Object> node, List<CompositionViewUnits.Unit> units, Map<String, String> keyOf) {
        Set<String> unitIds = units.stream().map(CompositionViewUnits.Unit::nodeId).collect(Collectors.toSet());
        List<String> result = new ArrayList<>();
        for (Map<String, Object> child : (List<Map<String, Object>>) node.get("children")) {
            if ("structure".equals(child.get("kind"))) {
                String id = (String) child.get("id");
                result.add((unitIds.contains(id) ? "unit:" : "cluster:") + keyOf.get(id));
            } else {
                result.add(keyOf.get((String) child.get("goalId")));
            }
        }
        return result;
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Map<String, Object>> structures(Map<String, Object> view) {
        Map<String, Map<String, Object>> result = new LinkedHashMap<>();
        List<Map<String, Object>> pending = new ArrayList<>((List<Map<String, Object>>) view.get("rootNodes"));
        while (!pending.isEmpty()) {
            Map<String, Object> node = pending.removeFirst();
            if (!"structure".equals(node.get("kind"))) continue;
            result.put((String) node.get("id"), node);
            pending.addAll((List<Map<String, Object>>) node.get("children"));
        }
        return result;
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Set<String>> totals(List<Map<String, Object>> units) {
        Map<String, Set<String>> totals = new LinkedHashMap<>();
        for (Map<String, Object> unit : units.reversed()) {
            Set<String> atoms = new TreeSet<>((List<String>) unit.get("ownGoals"));
            units.stream().filter(child -> unit.get("id").equals(child.get("parentUnitId")))
                    .forEach(child -> atoms.addAll(totals.get((String) child.get("id"))));
            totals.put((String) unit.get("id"), atoms);
        }
        return totals;
    }

    private static Map<String, Object> byId(List<Map<String, Object>> units, String id) {
        return id == null ? null : units.stream().filter(unit -> id.equals(unit.get("id"))).findFirst().orElse(null);
    }

    /**
     * What a task examines, computed here from the catalog independently of the placement (which does not expose it):
     * the ordinary goals among its direct atomic prerequisites, its own and inherited requires with clusters expanded to
     * their atoms, that the learner's tree holds (an orientation goal opens a unit and is confirmed, not examined).
     */
    private static Set<String> examines(String task, Map<String, LearningGoal> goals) {
        Map<String, List<String>> parents = new LinkedHashMap<>();
        goals.values().forEach(goal -> {
            if (goal.getContains() != null) goal.getContains().forEach(child -> parents.computeIfAbsent(child, ignored -> new ArrayList<>()).add(goal.getId()));
        });
        Set<String> sources = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(task));
        while (!pending.isEmpty()) {
            String next = pending.removeFirst();
            if (sources.add(next)) pending.addAll(parents.getOrDefault(next, List.of()));
        }
        Set<String> result = new TreeSet<>();
        for (String source : sources) {
            LearningGoal goal = goals.get(source);
            if (goal == null || goal.getRequires() == null) continue;
            for (String required : goal.getRequires()) {
                for (String atom : atoms(required, goals)) {
                    if (!goals.containsKey(atom)) continue;
                    if (TaskUnitPlacement.kind(goals.get(atom)) == TaskUnitPlacement.Kind.ORDINARY) result.add(atom);
                }
            }
        }
        return result;
    }

    private static List<String> atoms(String id, Map<String, LearningGoal> goals) {
        List<String> result = new ArrayList<>();
        Set<String> seen = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(id));
        while (!pending.isEmpty()) {
            String current = pending.removeLast();
            if (!seen.add(current)) continue;
            LearningGoal goal = goals.get(current);
            if (goal == null || goal.getContains() == null || goal.getContains().isEmpty()) result.add(current);
            else pending.addAll(goal.getContains().reversed());
        }
        return result;
    }

    /**
     * Review of package C (3 December 2026), point P1: the runtime reads the atoms of a catalog's units by direct
     * membership of their atomic entries and no longer resolves each entry through the learner's projection
     * ({@code LearnerService.projectedAtomicTargetIds}, two scans of the regular targets per call). Mathematics, the
     * largest catalog, with every goal delivered and a target; the projection function counts its calls.
     */
    @Test
    void theUnitsOfACatalogReadTheirAtomicEntriesWithoutTheProjection() throws Exception {
        SkillLandscape mathematics = json.readValue(
                Path.of("../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json").toFile(), SkillLandscape.class);
        Map<String, LearningGoal> delivered = delivered(mathematics);
        var catalog = CatalogUnitsByRule.project(mathematics, delivered, id -> true);
        var placement = TaskUnitPlacement.apply(catalog.view(), TaskUnitPlacement.Catalog.of(delivered), delivered::containsKey, null);
        var calls = new java.util.concurrent.atomic.AtomicInteger();
        java.util.function.Function<String, Set<String>> projected = id -> {
            calls.incrementAndGet();
            return LearnerService.isAtomicGoal(delivered.get(id)) ? Set.of(id) : Set.of();
        };
        var declared = DeclaredCourseUnits.build(List.of(), delivered, delivered.keySet(), id -> true, projected, List.of(), null,
                List.of(placement.view()));
        List<String> entries = CompositionViewUnits.units(placement.view()).stream().flatMap(unit -> unit.targetGoalIds().stream()).toList();
        long atomic = entries.stream().filter(id -> LearnerService.isAtomicGoal(delivered.get(id))).count();
        System.out.println("CatalogUnitsByRule P1: Mathematics " + declared.units().size() + " units, " + entries.size()
                + " target entries (" + atomic + " atomic): projection calls before = " + entries.size() + " (" + 2 * entries.size()
                + " scans of the regular targets), after = " + calls.get());
        assertThat(declared.units()).isNotEmpty();
        assertThat(calls.get()).as("projection calls").isEqualTo(entries.size() - (int) atomic);
        // Every atomic entry is still an atom of its unit.
        Set<String> atoms = new LinkedHashSet<>();
        declared.units().forEach(unit -> atoms.addAll(unit.atoms()));
        assertThat(atoms).containsAll(entries.stream().filter(id -> LearnerService.isAtomicGoal(delivered.get(id))).toList());
    }

    private Map<String, Object> expected() throws Exception {
        return json.readValue(FIXTURE.resolve("expected-catalog-units.json").toFile(), new TypeReference<>() {});
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> fixtureCase(Map<String, Object> expected, String id) {
        return ((List<Map<String, Object>>) expected.get("cases")).stream().filter(entry -> id.equals(entry.get("id"))).findFirst().orElseThrow();
    }

    private SkillLandscape subject() throws Exception {
        return json.readValue(FIXTURE.resolve("subject.json").toFile(), SkillLandscape.class);
    }

    private static Map<String, LearningGoal> delivered(SkillLandscape subject) {
        Map<String, LearningGoal> goals = new LinkedHashMap<>();
        subject.getGoals().forEach(goal -> goals.put(goal.getId(), goal));
        return goals;
    }

    private static LearningGoal goal(SkillLandscape subject, String id) {
        return subject.getGoals().stream().filter(goal -> goal.getId().equals(id)).findFirst().orElse(null);
    }

}
