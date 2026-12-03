package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.composition.CompositionViewUnits;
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
 * Rules 1 and 2 for a Gymnasium subject delivered without a view (3 December 2026), asserted on the shared fixture
 * {@code contracts/composition-view/v1.4/examples/catalog-units}: the units with ID, labels, parent, opening, children
 * and own goals, the second places ("lowest", "first"), the cluster rule 2 empties, the runtime's unit access by
 * cluster ID, and the view case, where a view matches and nothing changes.
 *
 * <p>Step 1 has no task rule (rule 3, package A). Its expectations are read from the expected file and differ only where
 * the file names a task the task rule moves: such a task stays in its section here (the exercises cluster UEB is a unit
 * with both its tasks, and its target units T1 and S2 lack them). The tasks, their counts, the sections the moved
 * tasks empty, the Cockpit's hidden sections and the validator's findings wait for step 2.
 */
class CatalogUnitsByRuleTest {
    private static final Path FIXTURE = Path.of("../contracts/composition-view/v1.4/examples/catalog-units");
    private final ObjectMapper json = new ObjectMapper();

    @Test
    @SuppressWarnings("unchecked")
    void theFixtureWithoutAViewFollowsRulesOneAndTwo() throws Exception {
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

        // Rule 1: the units of step 1, read from the expected file with the moved tasks left in their section.
        List<Map<String, Object>> want = stepOneUnits(noView);
        Map<String, Map<String, Object>> nodes = structures(catalog.view());
        List<Map<String, Object>> got = new ArrayList<>();
        for (CompositionViewUnits.Unit unit : catalog.units()) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", keyOf.get(unit.nodeId()));
            entry.put("parentUnitId", unit.parentNodeId() == null ? null : keyOf.get(unit.parentNodeId()));
            entry.put("children", children(nodes.get(unit.nodeId()), catalog.units(), keyOf));
            entry.put("ownGoals", unit.targetGoalIds().stream().map(keyOf::get).sorted().toList());
            entry.put("opening", keyOf.get(unit.openingGoalId(id -> LearnerService.isOrientationGoal(delivered.get(id)))));
            entry.put("label", unit.label());
            entry.put("labelEn", unit.labelEn());
            got.add(entry);
        }
        assertThat(got).isEqualTo(want);
        assertThat(catalog.units().stream().filter(unit -> unit.parentNodeId() == null).map(unit -> "unit:" + keyOf.get(unit.nodeId())).toList())
                .isEqualTo(noView.get("rootChildren"));
        // The emptied cluster stays in the tree, as a structure without children: no unit, still addressable.
        assertThat(nodes).containsKey(goals.get("LEER"));
        assertThat((List<?>) nodes.get(goals.get("LEER")).get("children")).isEmpty();

        // The runtime reads the same units by cluster ID: focus and card scope, the total atoms, and the path of each atom.
        Set<String> targets = delivered.keySet();
        var declared = DeclaredCourseUnits.build(List.of(), delivered, targets, id -> true,
                id -> LearnerService.isAtomicGoal(delivered.get(id)) ? Set.of(id) : Set.of(), List.of(), null, List.of(catalog.view()));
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
            // A unit by rule opens through nothing of its own; the ordinary orientation rule offers its first goal.
            assertThat(read.openingId()).isNull();
            assertThat(read.atoms()).extracting(keyOf::get).containsExactlyInAnyOrderElementsOf(totals.get((String) unit.get("id")));
            for (String own : (List<String>) unit.get("ownGoals")) {
                List<String> chain = new ArrayList<>();
                for (Map<String, Object> at = unit; at != null; at = byId(want, (String) at.get("parentUnitId"))) chain.add((String) at.get("id"));
                assertThat(declared.path(goals.get(own))).extracting(path -> keyOf.get(path.focusId())).as(own).containsExactlyElementsOf(chain);
            }
        }
        assertThat(declared.focus(goals.get("LEER"))).as("the emptied cluster is no unit").isNull();
        assertThat(declared.rejectedOpenings()).isEmpty();
        System.out.println("CatalogUnitsByRule fixture: " + catalog.units().size() + " units, second places "
                + catalog.tree().secondPlaces().stream().collect(Collectors.groupingBy(CatalogUnitsByRule.SecondPlace::by, Collectors.counting()))
                + ", emptied " + catalog.tree().emptiedClusterIds().size());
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
     * The rule on every catalog of the Gymnasium with all its goals delivered (the largest tree a scope can get; a
     * learner's scope gets a filtered part of it): the overview takes no rule, every other subject does; every atomic
     * goal of the tree lies under exactly one unit. Prints the counts for the report.
     */
    @Test
    void everyGymnasiumCatalogTakesTheRuleWithOnePlacePerGoal() throws Exception {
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
            Map<String, Long> owners = new LinkedHashMap<>();
            catalog.units().forEach(unit -> unit.targetGoalIds().forEach(goal -> owners.merge(goal, 1L, Long::sum)));
            assertThat(owners.values()).as(file.getFileName() + ": one unit per goal").allMatch(count -> count == 1);
            Set<String> placedAtoms = new LinkedHashSet<>();
            for (String id : catalog.tree().order()) if (LearnerService.isAtomicGoal(delivered.get(id))) placedAtoms.add(id);
            assertThat(owners.keySet()).as(file.getFileName() + ": every atomic goal of the tree lies under a unit")
                    .containsExactlyInAnyOrderElementsOf(placedAtoms);
            Map<String, Long> counts = new LinkedHashMap<>();
            counts.put("units", (long) catalog.units().size());
            counts.put("owning", catalog.units().stream().filter(unit -> unit.targetGoalIds().stream()
                    .anyMatch(goal -> !LearnerService.isOrientationGoal(delivered.get(goal)))).count());
            counts.put("opening", catalog.units().stream()
                    .filter(unit -> unit.openingGoalId(id -> LearnerService.isOrientationGoal(delivered.get(id))) != null).count());
            counts.put("lowest", catalog.tree().secondPlaces().stream().filter(place -> "lowest".equals(place.by())).count());
            counts.put("first", catalog.tree().secondPlaces().stream().filter(place -> "first".equals(place.by())).count());
            counts.put("clusterPlaces", catalog.tree().secondPlaces().stream().filter(CatalogUnitsByRule.SecondPlace::cluster).count());
            counts.put("emptied", (long) catalog.tree().emptiedClusterIds().size());
            counts.forEach((key, value) -> totals.merge(key, value, Long::sum));
            System.out.println("CatalogUnitsByRule catalog: " + file.getFileName() + " " + counts);
        }
        assertThat(subjects).isEqualTo(20);
        System.out.println("CatalogUnitsByRule catalogs: " + subjects + " subjects " + totals);
    }

    /** The expected units of step 1: a task that the task rule moves stays in the section it is listed in. */
    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> stepOneUnits(Map<String, Object> noView) {
        List<Map<String, Object>> units = new ArrayList<>();
        for (Map<String, Object> unit : (List<Map<String, Object>>) noView.get("units")) units.add(new LinkedHashMap<>(unit));
        Map<String, List<String>> movedOut = new LinkedHashMap<>();
        Map<String, String> movedTo = new LinkedHashMap<>();
        for (Map.Entry<String, Map<String, Object>> task : ((Map<String, Map<String, Object>>) noView.get("tasks")).entrySet()) {
            if (!"moves".equals(task.getValue().get("rule"))) continue;
            movedOut.computeIfAbsent((String) task.getValue().get("section"), ignored -> new ArrayList<>()).add(task.getKey());
            movedTo.put(task.getKey(), (String) task.getValue().get("unit"));
        }
        assertThat(movedOut).as("step 1 differs from the expected file only by the tasks the task rule moves").containsOnlyKeys("UEB");
        for (Map<String, Object> unit : units) {
            List<String> own = new ArrayList<>((List<String>) unit.get("ownGoals"));
            List<String> children = new ArrayList<>((List<String>) unit.get("children"));
            own.removeIf(goal -> unit.get("id").equals(movedTo.get(goal)));
            children.removeIf(goal -> unit.get("id").equals(movedTo.get(goal)));
            children.replaceAll(child -> movedOut.containsKey(child.replace("cluster:", "")) ? "unit:" + child.replace("cluster:", "") : child);
            unit.put("ownGoals", own);
            unit.put("children", children);
        }
        // The section the moved tasks empty in step 2 is a unit in step 1, holding them, right before the next sibling.
        for (Map.Entry<String, List<String>> section : movedOut.entrySet()) {
            Map<String, Object> parent = units.stream().filter(unit -> ((List<String>) unit.get("children"))
                    .contains("unit:" + section.getKey())).findFirst().orElseThrow();
            List<String> siblings = (List<String>) parent.get("children");
            String next = siblings.subList(siblings.indexOf("unit:" + section.getKey()) + 1, siblings.size()).stream()
                    .filter(child -> child.startsWith("unit:")).findFirst().map(child -> child.substring(5)).orElse(null);
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", section.getKey());
            entry.put("parentUnitId", parent.get("id"));
            entry.put("children", section.getValue().stream().sorted().toList());
            entry.put("ownGoals", section.getValue().stream().sorted().toList());
            entry.put("opening", null);
            entry.put("label", "Übungen");
            entry.put("labelEn", "Exercises");
            int at = next == null ? units.size() : units.indexOf(byId(units, next));
            units.add(at, entry);
        }
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> unit : units) {
            Map<String, Object> entry = new LinkedHashMap<>();
            for (String field : List.of("id", "parentUnitId", "children", "ownGoals", "opening", "label", "labelEn")) entry.put(field, unit.get(field));
            result.add(entry);
        }
        return result;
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
