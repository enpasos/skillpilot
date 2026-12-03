package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.composition.CompositionViewUnits;
import com.skillpilot.backend.composition.TaskUnitPlacement;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.stream.Collectors;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * The shared fixture of the rule of 3 December 2026 (a task belongs to the unit of what it examines), asserted on the
 * learner's compiled tree: each case's learner (Grundkurs, Leistungskurs or both merged, with the stored extension
 * choice) gets its projection through the production path, and its tree after the rule, every task's outcome, the
 * removed sections and the units with their children and own goals equal the expected file of the app's builder.
 */
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class TaskUnitPlacementFixtureTest {
    static final Path FIXTURE = Path.of("../contracts/composition-view/v1.4/examples/task-units");
    final ObjectMapper mapper = new ObjectMapper();
    LearnerService learners;
    Map<String, Object> expected;
    Map<String, String> keyOf;
    String subject;

    @BeforeAll
    void services(@TempDir Path directory) throws Exception {
        expected = mapper.readValue(FIXTURE.resolve("expected-task-places.json").toFile(), new TypeReference<>() {});
        @SuppressWarnings("unchecked") Map<String, String> goals = (Map<String, String>) expected.get("goals");
        keyOf = goals.entrySet().stream().collect(Collectors.toMap(Map.Entry::getValue, Map.Entry::getKey));
        Map<String, Object> source = mapper.readValue(FIXTURE.resolve((String) expected.get("subject")).toFile(), new TypeReference<>() {});
        subject = (String) source.get("landscapeId");
        Path json = Files.createDirectories(directory.resolve("json"));
        Path views = Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/aufgabenfach"));
        Files.copy(FIXTURE.resolve("subject.json"), json.resolve("task-units.json"));
        for (String view : List.of("task-units-gk.view.json", "task-units-lk.view.json")) Files.copy(FIXTURE.resolve(view), views.resolve(view));
        Files.writeString(directory.resolve("curriculum_manifest.json"),
                "{\"curricula\": [{\"id\": \"" + subject + "\", \"title\": \"Aufgabenfach\"}]}");
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        LandscapeService landscapes = new LandscapeService(properties, mapper);
        landscapes.pinRuntimeGeneration();
        Map<String, List<String>> contains = new LinkedHashMap<>();
        landscapes.getAll().forEach(landscape -> landscape.getGoals().forEach(goal ->
                contains.put(goal.getId(), goal.getContains() == null ? List.of() : goal.getContains())));
        Set<String> orientation = landscapes.getAll().stream().flatMap(landscape -> landscape.getGoals().stream())
                .filter(CompletionProfileCompiler::isOrientation).map(LearningGoal::getId).collect(Collectors.toSet());
        learners = new LearnerService(mock(LearnerRepository.class), mock(LearnerClientStateRepository.class),
                mock(MasteryRepository.class), mock(PlannedGoalRepository.class), landscapes,
                new GoalMappingService(properties, mapper), mock(DeckResourceService.class), mapper,
                mock(ApplicationEventPublisher.class));
        ReflectionTestUtils.setField(learners, "compositionViewService",
                new CompositionViewService(properties, mapper, () -> CanonicalContainsGraph.copyOf(contains), () -> orientation));
    }

    @Test
    @SuppressWarnings("unchecked")
    void everyCaseOfTheSharedFixtureHoldsOnTheLearnersTree() throws Exception {
        int checked = 0;
        for (Map<String, Object> fixture : (List<Map<String, Object>>) expected.get("cases")) {
            List<String> files = (List<String>) fixture.get("views");
            String course = files.size() == 2 ? "GK+LK" : files.getFirst().contains("-lk.") ? "LK" : "GK";
            for (String selection : (List<String>) fixture.get("selections")) {
                String at = fixture.get("id") + " " + selection;
                Object projection = projection(course, selection);
                Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
                assertThat(placements).as(at).hasSize(1);
                String viewId = placements.keySet().iterator().next();
                TaskUnitPlacement.Result result = placements.get(viewId);
                Map<String, Map<String, Object>> trees = invoke(projection, "learnerViews");
                Map<String, Object> tree = trees.get(viewId);
                assertThat(tree).as(at).isSameAs(result.view());

                // Every task with its rule, its own section and the unit it moves into or closes.
                Map<String, Map<String, Object>> tasks = (Map<String, Map<String, Object>>) fixture.get("tasks");
                Map<String, List<Object>> actual = new TreeMap<>();
                for (var placement : result.placements()) {
                    String rule = rule(placement.outcome());
                    Object unit = switch (placement.outcome()) {
                        case PLACED -> placement.section();
                        case MOVES, CLOSES_UNIT_ABOVE -> placement.unit();
                        default -> null;
                    };
                    actual.put(keyOf.get(placement.taskId()), java.util.Arrays.asList(rule, placement.section(), unit));
                }
                Map<String, List<Object>> want = new TreeMap<>();
                tasks.forEach((key, task) -> want.put(key, java.util.Arrays.asList(task.get("rule"), task.get("section"), task.get("unit"))));
                assertThat(actual).as(at + " tasks").isEqualTo(want);

                Map<String, Integer> counts = new TreeMap<>();
                result.counts().forEach((outcome, count) -> counts.put(rule(outcome), count));
                Map<String, Integer> wantCounts = new TreeMap<>((Map<String, Integer>) fixture.get("counts"));
                wantCounts.values().removeIf(count -> count == 0);
                assertThat(counts).as(at + " counts").isEqualTo(wantCounts);
                assertThat(new TreeSet<>(result.removedSections())).as(at + " removed")
                        .isEqualTo(new TreeSet<>((List<String>) fixture.get("removedSections")));

                // The learner's tree: the top-level entries and every section in tree order with its children and own goals.
                assertThat(children((List<Object>) tree.get("rootNodes"))).as(at + " root").isEqualTo(fixture.get("rootChildren"));
                Map<String, Set<String>> own = new LinkedHashMap<>();
                List<String> outside = new ArrayList<>();
                Map<String, List<String>> contains = TaskUnitPlacement.Catalog.of(invoke(projection, "structuralGoals")).contains();
                CompositionViewUnits.sectionOwnership(tree, contains, new ArrayList<>()).forEach((goal, target) -> {
                    if (target.owner() == null) outside.add(keyOf.get(goal));
                    else own.computeIfAbsent(target.owner(), ignored -> new TreeSet<>()).add(keyOf.get(goal));
                });
                List<Map<String, Object>> units = new ArrayList<>();
                sections((List<Object>) tree.get("rootNodes"), null, own, units);
                assertThat(units).as(at + " units").isEqualTo(fixture.get("units"));
                assertThat(outside).as(at + " outside").containsExactlyInAnyOrderElementsOf((List<String>) fixture.get("targetsOutsideUnits"));
                checked++;
            }
        }
        assertThat(checked).isEqualTo(9);
    }

    private static String rule(TaskUnitPlacement.Outcome outcome) {
        return switch (outcome) {
            case PLACED -> "stays";
            case CLOSES_UNIT_ABOVE -> "closesUnitAbove";
            case MOVES -> "moves";
            case STAYS_NO_EXAMINED_GOAL -> "staysNoExaminedGoal";
            case STAYS_NO_COMMON_UNIT -> "staysNoCommonUnit";
        };
    }

    /** The children of a node list as the fixture names them: goal keys, a child section as unit:id, no preparation. */
    @SuppressWarnings("unchecked")
    private List<String> children(List<Object> nodes) {
        List<String> children = new ArrayList<>();
        for (Object raw : nodes) {
            Map<String, Object> node = (Map<String, Object>) raw;
            if ("structure".equals(node.get("kind"))) children.add("unit:" + node.get("id"));
            else if (node.get("goalId") instanceof String goal && !"prerequisiteOnly".equals(node.get("projectionRole"))) {
                children.add(keyOf.getOrDefault(goal, goal));
            }
        }
        return children;
    }

    @SuppressWarnings("unchecked")
    private void sections(List<Object> nodes, String parent, Map<String, Set<String>> own, List<Map<String, Object>> units) {
        for (Object raw : nodes) {
            Map<String, Object> node = (Map<String, Object>) raw;
            if (!"structure".equals(node.get("kind"))) continue;
            String id = (String) node.get("id");
            Map<String, Object> unit = new LinkedHashMap<>();
            unit.put("id", id);
            unit.put("parentUnitId", parent);
            List<Object> children = (List<Object>) node.getOrDefault("children", List.of());
            unit.put("children", children(children));
            unit.put("ownGoals", new ArrayList<>(own.getOrDefault(id, Set.of())));
            units.add(unit);
            sections(children, id, own, units);
        }
    }

    /** The projection of an unsaved learner of the fixture subject with this course and stored extension choice. */
    private Object projection(String course, String selection) throws Exception {
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("selected", true);
        entry.put("filterId", course);
        entry.put("stage", "SekII");
        if (!"absent".equals(selection)) entry.put("extensionSelection", "basis".equals(selection) ? List.of() : "maximum");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(subject, entry);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", subject, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        return ReflectionTestUtils.invokeMethod(learners, "getGoalProjection", subject, mapper.writeValueAsString(config));
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }
}
