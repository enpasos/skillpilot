package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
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
import java.util.stream.Collectors;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * The task placement of 3 December 2026 on the real catalog, through the production projection of a learner of each
 * view's scope (hand-built services over the committed curricula, unsaved learners). The Hessian Physics Grundkurs of
 * the upper stage keeps every reviewed cut, its task groups close their units, and the tasks of "Übungen Q2" to
 * "Übungen Q4" move into their topic units where they examine one topic. With {@code SKILLPILOT_TASK_PLACEMENT_OUT}
 * set to a label, every view of the five subjects and every merged Grundkurs and Leistungskurs pair is measured and
 * written to {@code build/task-placement/<label>/} (moves, closing and staying tasks, removed and emptied sections per
 * view, and the tasks of the authored view that are not goals of the learner's tree) for the comparison with the
 * independent probe. The measurement also reads each learner tree with the rule off and on, as the equality harness
 * hashes it, and names every difference other than a moved task's place and a removed section.
 */
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class TaskUnitPlacementCatalogTest {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    static final List<String> SUBJECT_FOLDERS = List.of("biologie", "chemie", "mathematik", "physik", "wirtschaft");
    static final Path REPOSITORY = findRepositoryRoot();
    static final Path VIEWS = REPOSITORY.resolve("curricula/DE/Gymnasium/composition-views");
    final ObjectMapper mapper = new ObjectMapper();
    static final ObjectMapper CANONICAL = new ObjectMapper().configure(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS, true);
    LearnerService learners;
    CompositionViewService compositionViews;
    UnitLearningMaterialService materials;

    @BeforeAll
    void services() throws Exception {
        var properties = new LandscapeProperties();
        properties.setDirectory(REPOSITORY.resolve("curricula").toString());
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
        compositionViews = new CompositionViewService(properties, mapper, () -> CanonicalContainsGraph.copyOf(contains),
                () -> orientation);
        ReflectionTestUtils.setField(learners, "compositionViewService", compositionViews);
        materials = UnitLearningMaterialService.fromRepository(REPOSITORY.resolve("curricula"), mapper);
        ReflectionTestUtils.setField(learners, "unitLearningMaterialService", materials);
    }

    @Test
    void theHessianPhysicsGrundkursKeepsItsCutsAndMovesExercisesIntoTheirTopics() throws Exception {
        Map<String, Object> view = authored("physik/de-he-sekii-gk.view.json");
        TaskUnitPlacement.Result result = placement(view, "GK");
        Map<String, String> parent = parents(view);
        // No task of E.1 to E.3 moves, none moves into them, and nothing leaves a section that holds goals.
        Set<String> reviewed = Set.of("physics-e1-motion", "physics-e2-newton-and-conservation",
                "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49");
        for (var move : result.moves()) {
            assertThat(chain(move.section(), parent)).as("source of %s", move.taskId()).doesNotContainAnyElementsOf(reviewed);
            assertThat(chain(move.unit(), parent)).as("unit of %s", move.taskId()).doesNotContainAnyElementsOf(reviewed);
        }
        // The three tasks of "Themenübergreifende Prüfungen" and the eight of "Abiturprüfung" stay.
        assertThat(in(result, "physics-he-ephase-cross-topic-assessments")).hasSize(3)
                .allSatisfy(placement -> assertThat(placement.outcome()).isNotEqualTo(TaskUnitPlacement.Outcome.MOVES));
        assertThat(in(result, "physics-he-abitur")).hasSize(8)
                .allSatisfy(placement -> assertThat(placement.outcome()).isNotEqualTo(TaskUnitPlacement.Outcome.MOVES));
        // The measurement task examines goals of the bound E.1 child "Freier Fall schwerer Kugeln" only; passing over it
        // and E.1, it closes the introductory phase like its two siblings.
        assertThat(result.placements()).filteredOn(placement -> placement.taskId().startsWith("c6e2942d"))
                .singleElement().isEqualTo(new TaskUnitPlacement.Placement("c6e2942d-1ff4-5e86-a52a-4ca4c8568291",
                        "physics-he-ephase-cross-topic-assessments", TaskUnitPlacement.Outcome.CLOSES_UNIT_ABOVE, "physics-e-phase"));
        // Magnetic flux density is taught in Q1 and the application of induction in Q2.
        // Their shared Q2 exercise therefore closes the upper stage at its original place.
        String inductionApplication = "dbe230d5-31e1-5fca-8e11-2226821952ff";
        assertThat(result.placements()).filteredOn(p -> p.taskId().equals(inductionApplication))
                .singleElement().isEqualTo(new TaskUnitPlacement.Placement(inductionApplication,
                        "he-physics-topic-9dd7c596-a751-523c-acba-916f73e900a5",
                        TaskUnitPlacement.Outcome.CLOSES_UNIT_ABOVE, "physics-sekii-gk"));
        // The Q3 exam "Q3-Klausuraufgaben" requires Leistungskurs goals (Compton effect, Bragg condition and more): since
        // the course rule of 5 December 2026 it is no task of a Grundkurs learner, so the rule places it nowhere. Before,
        // it closed the upper stage from "Übungen Q3 und Q4".
        String quantumExam = "a94f9b05-ecb1-5a13-8364-44c1c98be8e4";
        assertThat(result.placements()).noneMatch(p -> p.taskId().equals(quantumExam));
        Set<String> crossPhaseTasks = Set.of(inductionApplication);
        // The exercises of Q2 to Q4 move into their topic units where they examine one topic, and stay (closing the
        // stage section) where they examine several.
        Map<String, String> exercises = Map.of("he-physics-topic-9dd7c596-a751-523c-acba-916f73e900a5", "physics-q2",
                "he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782", "physics-q3", "physics-b034-assessments", "physics-q4");
        exercises.forEach((section, stage) -> {
            List<TaskUnitPlacement.Placement> tasks = in(result, section);
            assertThat(tasks).as("tasks of %s", section).isNotEmpty();
            assertThat(tasks).filteredOn(placement -> placement.outcome() == TaskUnitPlacement.Outcome.MOVES).isNotEmpty()
                    .allSatisfy(placement -> assertThat(chain(placement.unit(), parent)).doesNotContain(section));
            assertThat(tasks).allSatisfy(placement -> assertThat(placement.outcome()).isIn(TaskUnitPlacement.Outcome.MOVES,
                    TaskUnitPlacement.Outcome.CLOSES_UNIT_ABOVE, TaskUnitPlacement.Outcome.STAYS_NO_EXAMINED_GOAL));
            assertThat(tasks).filteredOn(placement -> placement.outcome() == TaskUnitPlacement.Outcome.CLOSES_UNIT_ABOVE)
                    .allSatisfy(placement -> assertThat(placement.unit()).isEqualTo(
                            crossPhaseTasks.contains(placement.taskId()) ? "physics-sekii-gk" : stage));
        });
        // The learner's tree holds every moved task at the end of its unit, and every section it held before (decision
        // R1): the task groups the rule empties stay as sections without a task; what they keep is no target of the
        // learner (preparations, as "Übungen Q1" keeps twelve). There are six: since the course rule of 5 December 2026
        // took out their closing tasks, which require Leistungskurs goals ("Q3-Klausuraufgaben"; "Q4-Klausuraufgaben" and
        // two further Q4 tasks), "Übungen Q3 und Q4" and "Übungen Q4" are emptied too, as their other tasks move.
        Map<String, Object> tree = result.view();
        Map<String, List<String>> children = childIds(tree);
        for (var move : result.moves()) {
            assertThat(children.get(move.unit())).as("children of %s", move.unit()).contains(move.taskId());
        }
        assertThat(children.keySet()).containsExactlyInAnyOrderElementsOf(childIds(view).keySet());
        Set<String> tasks = result.placements().stream().map(TaskUnitPlacement.Placement::taskId).collect(Collectors.toSet());
        assertThat(result.emptiedSections()).hasSize(6)
                .containsKeys("he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782", "physics-b034-assessments")
                .allSatisfy((section, above) -> assertThat(children.get(section)).as(section).doesNotContainAnyElementsOf(tasks));
    }

    /**
     * In each of the eight Hessian Physics views with the introductory phase a learning material binds the thirteen E.1
     * to E.3 units: none of them takes a moved task, no task leaves them, and the three tasks of "Themenübergreifende
     * Prüfungen" stay and close the introductory phase.
     */
    @Test
    void noTaskEntersOrLeavesTheUnitsThatALearningMaterialBindsInHesse() throws Exception {
        int views = 0;
        for (String file : List.of("de-he-gk.view.json", "de-he-gk-g8.view.json", "de-he-gk-g9.view.json", "de-he-lk.view.json",
                "de-he-lk-g8.view.json", "de-he-lk-g9.view.json", "de-he-sekii-gk.view.json", "de-he-sekii-lk.view.json")) {
            Map<String, Object> view = authored("physik/" + file);
            String viewId = (String) view.get("viewId");
            TaskUnitPlacement.Result result = placement(view, course(view));
            Map<String, String> parent = parents(view);
            Set<String> bound = parent.keySet().stream()
                    .filter(node -> materials.find((String) view.get("landscapeId"), viewId, node).isPresent())
                    .collect(Collectors.toSet());
            assertThat(bound).as("bound units of %s", viewId).hasSize(13).contains("physics-e1-motion",
                    "physics-e1-accelerated-and-free-fall", "physics-e2-newton-and-conservation");
            for (var move : result.moves()) {
                assertThat(chain(move.section(), parent)).as("source of %s in %s", move.taskId(), viewId).doesNotContainAnyElementsOf(bound);
                assertThat(chain(move.unit(), parent)).as("unit of %s in %s", move.taskId(), viewId).doesNotContainAnyElementsOf(bound);
            }
            assertThat(in(result, "physics-he-ephase-cross-topic-assessments")).as("Themenübergreifende Prüfungen in %s", viewId)
                    .hasSize(3).allSatisfy(placement -> {
                        assertThat(placement.outcome()).isEqualTo(TaskUnitPlacement.Outcome.CLOSES_UNIT_ABOVE);
                        assertThat(placement.unit()).isEqualTo("physics-e-phase");
                    });
            views++;
        }
        assertThat(views).isEqualTo(8);
    }

    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.CsvSource({
            "SekII,GK", "SekII,LK", "SekII,GK+LK",
            "CrossStage,GK", "CrossStage,LK", "CrossStage,GK+LK"
    })
    void nationalQ4TasksStayInQ4AndOnlyResumeFromTheirFormerUnits(String stage, String course) throws Exception {
        String trials = "3b2c7b6c-e463-5ef2-9c33-a2b8f991146f";
        var math = nationalPlacement(stage, course, "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "math");
        // The Q2 unit ends with its own assessment. No Abitur problem is a third target.
        assertThat(chain(trials, parents(math.view()))).contains("math-q2");
        assertThat(childIds(math.view()).get(trials)).containsExactly(
                "9de07e13-6a5f-5b49-a6d4-0decefb95784", "eabc6f4d-f079-54f8-a278-0abda01247f8");
        if (course.contains("GK")) assertQ4Paper(math, "8e6c1f21-4e5f-5b80-824c-8db4469f0f9a", trials);
        if (course.contains("LK")) assertQ4Paper(math, "87df34cc-8991-58e3-881b-b9a8816e08fd", trials);

        var physics = nationalPlacement(stage, course, PHYSICS, "physics");
        assertQ4Task(physics, "93cdaa49-88e8-5e26-8506-656366d9ce3c",
                "physics-q4", "physics-q4-review", "physics-q3");
    }

    /** A paper of Q4 stays together, also where a problem examines goals of one earlier half-year only. */
    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.CsvSource({
            "SekII,GK", "SekII,LK", "SekII,GK+LK",
            "CrossStage,GK", "CrossStage,LK", "CrossStage,GK+LK"
    })
    void theAbiturProblemsOfEveryNationalCourseStayInQ4(String stage, String course) throws Exception {
        Map<String, String> landscapes = Map.of("math", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "physics", PHYSICS,
                "chemistry", "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0", "biology", "08a43a1b-d97e-522c-9dfa-c950a493364e",
                "economics", ECONOMICS);
        for (var subject : landscapes.entrySet()) {
            var result = nationalPlacement(stage, course, subject.getValue(), subject.getKey());
            String group = subject.getKey() + "-abitur";
            // The Physics LK keeps its older papers among the extensions, outside Q4.
            if (!(subject.getKey() + "-q4").equals(parents(result.view()).get(group))) {
                assertThat(subject.getKey()).as("Abitur problems outside Q4").isEqualTo("physics");
                continue;
            }
            assertThat(in(result, group)).as("%s %s %s", subject.getKey(), stage, course).isNotEmpty()
                    .noneMatch(placement -> placement.outcome() == TaskUnitPlacement.Outcome.MOVES);
            assertThat(childIds(result.view()).get(group)).as("%s %s %s", subject.getKey(), stage, course)
                    .containsAll(in(result, group).stream().map(TaskUnitPlacement.Placement::taskId).toList());
        }
    }

    /**
     * The final paper after grade 10 stays together, also where one of its tasks examines a single earlier grade. Without
     * this the coach proposed the first task of the Economics paper at the end of grade 8 (29 December 2026).
     */
    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.CsvSource({"SekI,", "CrossStage,GK", "CrossStage,LK", "CrossStage,GK+LK"})
    void theFinalPaperAfterGrade10StaysTogether(String stage, String course) throws Exception {
        Map<String, String> landscapes = Map.of("physics", PHYSICS, "chemistry", "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0",
                "biology", "08a43a1b-d97e-522c-9dfa-c950a493364e", "economics", ECONOMICS);
        for (var subject : landscapes.entrySet()) {
            var result = nationalPlacement(stage, course, subject.getValue(), subject.getKey());
            String group = subject.getKey() + "-j10-paper";
            assertThat(parents(result.view())).as("%s %s", stage, course).containsEntry(group, subject.getKey() + "-j10");
            assertThat(in(result, group)).as("%s %s %s", subject.getKey(), stage, course).hasSize(4)
                    .noneMatch(placement -> placement.outcome() == TaskUnitPlacement.Outcome.MOVES);
            assertThat(childIds(result.view()).get(group)).as("%s %s %s", subject.getKey(), stage, course)
                    .containsExactlyElementsOf(in(result, group).stream().map(TaskUnitPlacement.Placement::taskId).toList());
        }
    }

    private TaskUnitPlacement.Result nationalPlacement(String stage, String course, String landscapeId, String subject)
            throws Exception {
        Object projection = projection(Map.of("stage", stage), landscapeId, course);
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
        String prefix = "de-de-gym-" + ("SekII".equals(stage) ? "sekii-" : "SekI".equals(stage) ? "seki-" : "") + subject;
        String viewId = course == null ? prefix : "GK+LK".equals(course) ? "merged:" + prefix + "-lk+" + prefix + "-gk"
                : prefix + ("GK".equals(course) ? "-gk" : "-lk");
        assertThat(placements).containsKey(viewId);
        return placements.get(viewId);
    }

    /** A full paper names no single goal it examines, so it closes no unit and stays where the course puts it. */
    private static void assertQ4Paper(TaskUnitPlacement.Result result, String paper, String earlierUnit) {
        assertThat(parents(result.view())).containsEntry("math-abitur", "math-q4");
        assertThat(childIds(result.view()).get("math-abitur")).containsOnlyOnce(paper);
        assertThat(in(result, "math-abitur")).filteredOn(p -> p.taskId().equals(paper)).singleElement()
                .extracting(TaskUnitPlacement.Placement::outcome).isEqualTo(TaskUnitPlacement.Outcome.STAYS_NO_EXAMINED_GOAL);
        assertThat(result.unitMovedOutOf(paper, earlierUnit)).isNull();
    }

    private static void assertQ4Task(TaskUnitPlacement.Result result, String task, String term, String group, String formerUnit) {
        assertThat(parents(result.view())).containsEntry(group, term);
        assertThat(childIds(result.view()).get(group)).containsOnlyOnce(task);
        assertThat(in(result, group)).filteredOn(p -> p.taskId().equals(task)).singleElement()
                .extracting(TaskUnitPlacement.Placement::outcome).isEqualTo(TaskUnitPlacement.Outcome.PLACED);
        assertThat(result.moves()).noneMatch(move -> move.taskId().equals(task));
        assertThat(result.changed()).isEqualTo(!result.moves().isEmpty());
        assertThat(result.unitMovedOutOf(task, formerUnit)).isEqualTo(group);
        assertThat(result.unitMovedOutOf(task, group)).isNull();
        assertThat(result.unitMovedOutOf(task, term)).isNull();
    }

    @Test
    void theLinearAlgebraCourseHasNoTaskThatMoves() throws Exception {
        // The course is no composition view; its learner tree is its own catalog with its declared units.
        String course = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
        Object projection = ReflectionTestUtils.invokeMethod(learners, "getGoalProjection", course, (String) null);
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
        assertThat(placements.values().stream().flatMap(result -> result.moves().stream()).toList()).isEmpty();
    }

    /** Measures every view and merged pair; runs only when a label is given. */
    @Test
    @org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable(named = "SKILLPILOT_TASK_PLACEMENT_OUT", matches = "[A-Za-z0-9._-]+")
    void measureEveryViewAndMergedPair() throws Exception {
        Path out = Path.of("build/task-placement", System.getenv("SKILLPILOT_TASK_PLACEMENT_OUT"));
        Files.createDirectories(out);
        Map<String, Object> views = new TreeMap<>();
        Map<String, Map<String, Object>> pairs = new TreeMap<>();
        Map<String, List<Map<String, Object>>> byPair = new TreeMap<>();
        Map<Object, String> folders = new LinkedHashMap<>();
        for (String folder : SUBJECT_FOLDERS) {
            try (var files = Files.walk(VIEWS.resolve(folder))) {
                for (Path file : files.filter(path -> path.toString().endsWith(".view.json")).sorted().toList()) {
                    Map<String, Object> view = mapper.readValue(file.toFile(), new TypeReference<>() {});
                    String course = course(view);
                    folders.put(view.get("viewId"), folder);
                    views.put((String) view.get("viewId"), measure(view, course, folder));
                    if ("GK".equals(course) || "LK".equals(course)) {
                        Map<String, Object> scope = new TreeMap<>(scope(view));
                        scope.remove("courseProfile");
                        byPair.computeIfAbsent(view.get("landscapeId") + " " + scope, ignored -> new ArrayList<>()).add(view);
                    }
                }
            }
        }
        assertThat(views).hasSize(334);
        for (var pair : byPair.values()) {
            if (pair.size() != 2) continue;
            Map<String, Object> measured = measure(pair.getFirst(), "GK+LK", folders.get(pair.getFirst().get("viewId")));
            pairs.put("merged:" + pair.stream().map(view -> (String) view.get("viewId")).sorted().collect(Collectors.joining("+")), measured);
        }
        var writer = mapper.copy().configure(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS, true).writerWithDefaultPrettyPrinter();
        writer.writeValue(out.resolve("views.json").toFile(), views);
        writer.writeValue(out.resolve("merged.json").toFile(), pairs);
        Map<String, Integer> totals = new TreeMap<>();
        List<Object> others = new ArrayList<>();
        for (Map<String, Object> shapes : List.of(views, (Map<String, Object>) (Map<?, ?>) pairs)) {
            shapes.forEach((key, measured) -> {
                @SuppressWarnings("unchecked") Map<String, Object> trees = (Map<String, Object>) ((Map<String, Object>) measured).get("trees");
                trees.forEach((viewId, raw) -> {
                    @SuppressWarnings("unchecked") Map<String, Object> tree = (Map<String, Object>) raw;
                    totals.merge("trees", 1, Integer::sum);
                    if (!tree.get("before").equals(tree.get("after"))) totals.merge("changedTrees", 1, Integer::sum);
                    totals.merge("movedEntries", (Integer) tree.get("movedEntries"), Integer::sum);
                    totals.merge("emptiedSections", (Integer) tree.get("emptiedSections"), Integer::sum);
                    totals.merge("splitEntries", (Integer) tree.get("splitEntries"), Integer::sum);
                    @SuppressWarnings("unchecked") List<String> differences = (List<String>) tree.get("otherDifferences");
                    totals.merge("otherDifferences", differences.size(), Integer::sum);
                    if (!differences.isEmpty()) others.add(Map.of("shape", key, "view", viewId, "differences", differences));
                });
            });
        }
        writer.writeValue(out.resolve("tree-differences.json").toFile(), Map.of("totals", totals, "others", others));
        System.out.println("TaskUnitPlacementCatalog: " + views.size() + " views, " + pairs.size() + " merged pairs written to "
                + out.toAbsolutePath() + "; trees " + totals);
    }

    /** The placement in the learner's tree of one scope: every resolved view of the subject with its outcome counts. */
    private Map<String, Object> measure(Map<String, Object> view, String course, String folder) throws Exception {
        Map<String, Object> result = new TreeMap<>();
        result.put("subject", folder);
        learners.authoredTreesForTests = true;
        Map<String, Map<String, Object>> treesBefore;
        try {
            treesBefore = learnerTrees(projection(scope(view), (String) view.get("landscapeId"), course));
        } finally {
            learners.authoredTreesForTests = false;
        }
        Object projection = projection(scope(view), (String) view.get("landscapeId"), course);
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
        Set<String> resolved = invoke(projection, "compositionViewIds");
        result.put("resolvedViews", new ArrayList<>(new java.util.TreeSet<>(resolved)));
        Map<String, Object> byView = new TreeMap<>();
        placements.forEach((viewId, placement) -> {
            Map<String, Object> entry = new TreeMap<>();
            List<List<String>> moves = new ArrayList<>();
            List<List<String>> closes = new ArrayList<>();
            List<String> stays = new ArrayList<>();
            List<String> noCommon = new ArrayList<>();
            int placed = 0;
            for (var item : placement.placements()) {
                switch (item.outcome()) {
                    case MOVES -> moves.add(java.util.Arrays.asList(item.taskId(), item.section(), item.unit()));
                    case CLOSES_UNIT_ABOVE -> closes.add(java.util.Arrays.asList(item.taskId(), item.section(), item.unit()));
                    case STAYS_NO_EXAMINED_GOAL -> stays.add(item.taskId());
                    case STAYS_NO_COMMON_UNIT -> noCommon.add(item.taskId());
                    case PLACED -> placed++;
                }
            }
            entry.put("moves", moves);
            entry.put("closesUnitAbove", closes);
            entry.put("staysNoExaminedGoal", stays);
            entry.put("staysNoCommonUnit", noCommon);
            entry.put("placed", placed);
            entry.put("emptiedSections", new TreeMap<>(placement.emptiedSections()));
            byView.put(viewId, entry);
        });
        result.put("placements", byView);
        // Tasks the authored tree references as targets that are not goals of the learner's tree (filtered out).
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        TaskUnitPlacement.Catalog catalog = TaskUnitPlacement.Catalog.of(structural);
        Set<String> notInTree = new java.util.TreeSet<>();
        for (String goal : targetReferences(view.get("rootNodes"))) {
            for (String atom : atomsOf(goal, catalog)) {
                if (catalog.kind(atom) == TaskUnitPlacement.Kind.ASSESSMENT && !visible.containsKey(atom)) notInTree.add(atom);
            }
        }
        result.put("tasksNotInLearnerTree", new ArrayList<>(notInTree));
        result.put("trees", treeDifferences(treesBefore, learnerTrees(projection), placements, catalog));
        return result;
    }

    /** The learner's trees as the equality harness hashes them: the projection's own trees, else the views by their ID. */
    private Map<String, Map<String, Object>> learnerTrees(Object projection) {
        Map<String, Map<String, Object>> stored = invoke(projection, "learnerViews");
        Map<String, Map<String, Object>> trees = new TreeMap<>(stored);
        Set<String> ids = invoke(projection, "compositionViewIds");
        for (String id : new java.util.TreeSet<>(ids)) {
            if (trees.containsKey(id)) continue;
            Map<String, Object> view = compositionViews.findViewById(id);
            if (view != null) trees.put(id, view);
        }
        return trees;
    }

    /**
     * Each learner tree with the rule off and on: its digest as the harness computes it, and every difference that is
     * neither a moved task (gone from its source section, last in its unit) nor a removed section. A tree is read as
     * the ordered entries of every section, a canonical subtree expanded into its atoms (so a split cluster compares as
     * its atoms), and the attributes of every section and of the view.
     */
    private Map<String, Object> treeDifferences(Map<String, Map<String, Object>> before, Map<String, Map<String, Object>> after,
            Map<String, TaskUnitPlacement.Result> placements, TaskUnitPlacement.Catalog catalog) {
        Map<String, Object> trees = new TreeMap<>();
        Set<String> ids = new java.util.TreeSet<>(before.keySet());
        ids.addAll(after.keySet());
        for (String id : ids) {
            Map<String, Object> entry = new TreeMap<>();
            entry.put("before", before.containsKey(id) ? sha(canonical(before.get(id))) : null);
            entry.put("after", after.containsKey(id) ? sha(canonical(after.get(id))) : null);
            List<String> differences = new ArrayList<>();
            int movedEntries = 0;
            int splitEntries = 0;
            TaskUnitPlacement.Result result = placements.get(id);
            if (before.get(id) == null || after.get(id) == null) {
                differences.add("tree only " + (before.get(id) == null ? "with" : "without") + " the rule");
            } else if (!entry.get("before").equals(entry.get("after"))) {
                Map<String, List<String>> was = entries(before.get(id), catalog);
                Map<String, List<String>> is = entries(after.get(id), catalog);
                // No section leaves the tree (decision R1).
                Set<String> removed = Set.of();
                Map<String, List<String>> movedInto = new LinkedHashMap<>();
                for (var move : result == null ? List.<TaskUnitPlacement.Placement>of() : result.moves()) {
                    String source = move.section() == null ? "" : move.section();
                    List<String> list = was.getOrDefault(source, new ArrayList<>());
                    if (!list.removeIf(item -> item.startsWith("A:" + move.taskId() + "|") || item.startsWith("G:" + move.taskId() + "|"))) {
                        differences.add("moved task " + move.taskId() + " not found in " + source);
                    }
                    movedInto.computeIfAbsent(move.unit(), ignored -> new ArrayList<>()).add(move.taskId());
                    movedEntries++;
                }
                for (String section : removed) {
                    was.remove(section);
                    was.remove("#" + section);
                    was.values().forEach(list -> list.remove("S:" + section));
                }
                for (var unit : movedInto.entrySet()) {
                    List<String> list = is.getOrDefault(unit.getKey(), new ArrayList<>());
                    int count = unit.getValue().size();
                    List<String> tail = list.size() < count ? List.of() : new ArrayList<>(list.subList(list.size() - count, list.size()));
                    Set<String> tailTasks = new java.util.TreeSet<>();
                    tail.forEach(item -> tailTasks.add(item.substring(2, item.indexOf('|'))));
                    if (!tailTasks.equals(new java.util.TreeSet<>(unit.getValue()))) {
                        differences.add("moved tasks are not the last entries of " + unit.getKey() + ": " + tail);
                    } else {
                        list.subList(list.size() - count, list.size()).clear();
                    }
                }
                splitEntries = splitEntries(before.get(id), result, catalog);
                Set<String> keys = new java.util.TreeSet<>(was.keySet());
                keys.addAll(is.keySet());
                for (String key : keys) {
                    if (java.util.Objects.equals(was.get(key), is.get(key))) continue;
                    if (was.get(key) == null || is.get(key) == null) {
                        differences.add(key + ": " + abbreviate(was.get(key)) + " -> " + abbreviate(is.get(key)));
                        continue;
                    }
                    List<String> gone = new ArrayList<>(was.get(key));
                    gone.removeAll(is.get(key));
                    List<String> added = new ArrayList<>(is.get(key));
                    added.removeAll(was.get(key));
                    differences.add(key + ": without the rule only " + abbreviate(gone) + ", with it only " + abbreviate(added)
                            + (gone.isEmpty() && added.isEmpty() ? ", the same entries in another order" : ""));
                }
            }
            entry.put("movedEntries", movedEntries);
            entry.put("emptiedSections", result == null ? 0 : result.emptiedSections().size());
            entry.put("splitEntries", splitEntries);
            entry.put("otherDifferences", differences);
            trees.put(id, entry);
        }
        return trees;
    }

    /** The canonical subtrees of a tree that the rule splits: they hold a moving task and another atom. */
    private static int splitEntries(Map<String, Object> tree, TaskUnitPlacement.Result result, TaskUnitPlacement.Catalog catalog) {
        if (result == null) return 0;
        Set<String> moving = new java.util.HashSet<>();
        result.moves().forEach(move -> moving.add(move.taskId()));
        int[] count = {0};
        walkEntries(tree.get("rootNodes"), node -> {
            if (!"canonicalSubtree".equals(node.get("kind")) || "prerequisiteOnly".equals(node.get("projectionRole"))) return;
            List<String> atoms = atomsOf((String) node.get("goalId"), catalog);
            if (atoms.size() > 1 && atoms.stream().anyMatch(moving::contains)) count[0]++;
        });
        return count[0];
    }

    @SuppressWarnings("unchecked")
    private static void walkEntries(Object nodes, java.util.function.Consumer<Map<String, Object>> visit) {
        if (!(nodes instanceof List<?> list)) return;
        for (Object raw : list) {
            if (!(raw instanceof Map<?, ?> node)) continue;
            visit.accept((Map<String, Object>) node);
            walkEntries(node.get("children"), visit);
        }
    }

    /** The ordered entries of every section ("" for the top level), and "#"-keyed attributes of the view and sections. */
    private static Map<String, List<String>> entries(Map<String, Object> tree, TaskUnitPlacement.Catalog catalog) {
        Map<String, List<String>> entries = new TreeMap<>();
        Map<String, Object> attributes = new TreeMap<>(tree);
        attributes.remove("rootNodes");
        entries.put("#", new ArrayList<>(List.of(canonical(attributes))));
        collectEntries("", tree.get("rootNodes"), catalog, entries);
        return entries;
    }

    @SuppressWarnings("unchecked")
    private static void collectEntries(String section, Object nodes, TaskUnitPlacement.Catalog catalog, Map<String, List<String>> entries) {
        List<String> list = entries.computeIfAbsent(section, ignored -> new ArrayList<>());
        if (!(nodes instanceof List<?> children)) return;
        for (Object raw : children) {
            Map<String, Object> node = (Map<String, Object>) raw;
            Object kind = node.get("kind");
            boolean target = !"prerequisiteOnly".equals(node.get("projectionRole")) && node.get("goalId") instanceof String;
            if ("structure".equals(kind)) {
                String id = (String) node.get("id");
                list.add("S:" + id);
                Map<String, Object> attributes = new TreeMap<>(node);
                attributes.remove("children");
                entries.put("#" + id, new ArrayList<>(List.of(canonical(attributes))));
                collectEntries(id, node.get("children"), catalog, entries);
            } else if (target && "canonicalSubtree".equals(kind)) {
                Map<String, Object> attributes = new TreeMap<>(node);
                attributes.remove("goalId");
                attributes.remove("kind");
                for (String atom : orderedAtoms((String) node.get("goalId"), catalog)) list.add("A:" + atom + "|" + canonical(attributes));
            } else if (target && "goalEntry".equals(kind)) {
                list.add("G:" + node.get("goalId") + "|" + canonical(node));
            } else {
                list.add("N:" + canonical(node));
            }
        }
    }

    /** The atoms of a goal in contains order (depth first, first visit), as the rule expands a canonical subtree. */
    private static List<String> orderedAtoms(String goal, TaskUnitPlacement.Catalog catalog) {
        List<String> atoms = new ArrayList<>();
        Set<String> seen = new java.util.HashSet<>();
        List<String> pending = new ArrayList<>(List.of(goal));
        while (!pending.isEmpty()) {
            String current = pending.removeLast();
            if (!seen.add(current)) continue;
            List<String> children = catalog.contains().getOrDefault(current, List.of());
            if (children.isEmpty()) atoms.add(current);
            else pending.addAll(children.reversed());
        }
        return atoms;
    }

    private static String abbreviate(List<String> list) {
        if (list == null) return "absent";
        String text = list.toString();
        return text.length() > 600 ? text.substring(0, 600) + "..." : text;
    }

    private static String canonical(Object value) {
        try {
            return CANONICAL.writeValueAsString(CANONICAL.convertValue(value, Object.class));
        } catch (Exception failure) {
            throw new IllegalStateException(failure);
        }
    }

    private static String sha(String text) {
        try {
            return java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256")
                    .digest(text.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (Exception failure) {
            throw new IllegalStateException(failure);
        }
    }

    private static List<String> atomsOf(String goal, TaskUnitPlacement.Catalog catalog) {
        List<String> atoms = new ArrayList<>();
        List<String> pending = new ArrayList<>(List.of(goal));
        Set<String> seen = new java.util.HashSet<>();
        while (!pending.isEmpty()) {
            String current = pending.removeLast();
            if (!seen.add(current)) continue;
            List<String> children = catalog.contains().getOrDefault(current, List.of());
            if (children.isEmpty()) atoms.add(current);
            else pending.addAll(children);
        }
        return atoms;
    }

    /** The goal IDs of the target references (goal entries and canonical subtrees that are no preparation) of a tree. */
    @SuppressWarnings("unchecked")
    private static List<String> targetReferences(Object nodes) {
        List<String> goals = new ArrayList<>();
        if (!(nodes instanceof List<?> list)) return goals;
        for (Object raw : list) {
            if (!(raw instanceof Map<?, ?> node)) continue;
            Object kind = node.get("kind");
            if ("structure".equals(kind)) goals.addAll(targetReferences(node.get("children")));
            else if (("goalEntry".equals(kind) || "canonicalSubtree".equals(kind)) && node.get("goalId") instanceof String goal
                    && !"prerequisiteOnly".equals(node.get("projectionRole"))) goals.add(goal);
        }
        return goals;
    }

    private TaskUnitPlacement.Result placement(Map<String, Object> view, String course) throws Exception {
        Object projection = projection(scope(view), (String) view.get("landscapeId"), course);
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
        TaskUnitPlacement.Result result = placements.get((String) view.get("viewId"));
        assertThat(result).as("placement of %s in %s", view.get("viewId"), placements.keySet()).isNotNull();
        return result;
    }

    /** The projection of an unsaved learner whose Personal Curriculum names exactly this scope (as the equality harness). */
    private Object projection(Map<String, Object> scope, String subject, String course) throws Exception {
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("selected", true);
        if (scope.get("jurisdiction") instanceof String jurisdiction) root.put("filterId", jurisdiction);
        root.put("stage", scope.get("stage"));
        if (scope.get("durationModel") instanceof String duration) root.put("durationModel", duration);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, root);
        if ("CrossStage".equals(scope.get("stage"))) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("selected", true);
        if (course != null) entry.put("filterId", course);
        config.put(subject, entry);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        return ReflectionTestUtils.invokeMethod(learners, "getGoalProjection", ROOT, mapper.writeValueAsString(config));
    }

    private Map<String, Object> authored(String file) throws Exception {
        return mapper.readValue(VIEWS.resolve(file).toFile(), new TypeReference<>() {});
    }

    private static List<TaskUnitPlacement.Placement> in(TaskUnitPlacement.Result result, String section) {
        return result.placements().stream().filter(placement -> section.equals(placement.section())).toList();
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> scope(Map<String, Object> view) {
        return view.get("scope") instanceof Map<?, ?> map ? (Map<String, Object>) map : Map.of();
    }

    private static String course(Map<String, Object> view) {
        return scope(view).get("courseProfile") instanceof String course ? course : null;
    }

    /** The parent section of every section of a tree. */
    @SuppressWarnings("unchecked")
    static Map<String, String> parents(Map<String, Object> view) {
        Map<String, String> parents = new LinkedHashMap<>();
        List<Object[]> pending = new ArrayList<>();
        for (Object node : (List<Object>) view.get("rootNodes")) pending.add(new Object[] {node, null});
        while (!pending.isEmpty()) {
            Object[] next = pending.removeLast();
            Map<String, Object> node = (Map<String, Object>) next[0];
            if (!"structure".equals(node.get("kind"))) continue;
            parents.put((String) node.get("id"), (String) next[1]);
            for (Object child : (List<Object>) node.getOrDefault("children", List.of())) pending.add(new Object[] {child, node.get("id")});
        }
        return parents;
    }

    /** The ids of the children of every section of a tree, goals and sections in order. */
    @SuppressWarnings("unchecked")
    static Map<String, List<String>> childIds(Map<String, Object> view) {
        Map<String, List<String>> children = new LinkedHashMap<>();
        List<Object> pending = new ArrayList<>((List<Object>) view.get("rootNodes"));
        while (!pending.isEmpty()) {
            Map<String, Object> node = (Map<String, Object>) pending.removeLast();
            if (!"structure".equals(node.get("kind"))) continue;
            List<String> ids = new ArrayList<>();
            for (Object child : (List<Object>) node.getOrDefault("children", List.of())) {
                Map<String, Object> map = (Map<String, Object>) child;
                ids.add((String) ("structure".equals(map.get("kind")) ? map.get("id") : map.get("goalId")));
                pending.add(child);
            }
            children.put((String) node.get("id"), ids);
        }
        return children;
    }

    static List<String> chain(String section, Map<String, String> parent) {
        List<String> chain = new ArrayList<>();
        for (String current = section; current != null; current = parent.get(current)) chain.add(current);
        return chain;
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private static Path findRepositoryRoot() {
        Path current = Path.of("").toAbsolutePath();
        while (current != null && !Files.isDirectory(current.resolve("curricula/DE/Gymnasium/composition-views"))) {
            current = current.getParent();
        }
        if (current == null) throw new IllegalStateException("Repository root not found");
        return current;
    }
}
