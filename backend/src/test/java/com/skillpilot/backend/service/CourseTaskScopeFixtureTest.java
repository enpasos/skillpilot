package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * The shared fixture of the course rule for tasks (Product Owner, 5 December 2026): a course offers a task only when
 * everything it requires belongs to the course. Each case's learner (Grundkurs, Leistungskurs, both, no course, a
 * Grundkurs scope delivered as the catalog, and a stored Grundkurs on a course-neutral view) gets its projection through
 * the production path; the tasks the rule takes out, the goals that leave the learning basis with them, the offered
 * tasks, the clusters that leave the targets and the targets equal the expected file, which the app asserts too
 * ({@code app/scripts/testCourseTaskScopeFixture.ts}).
 */
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class CourseTaskScopeFixtureTest {
    static final Path FIXTURE = Path.of("../contracts/composition-view/v1.4/examples/course-scope");
    final ObjectMapper mapper = new ObjectMapper();
    @TempDir static Path directory;
    LearnerService learners;
    LandscapeService landscapes;
    Map<String, Object> expected;
    Map<String, String> idOf;
    Map<String, String> keyOf;
    String subject;

    /** The learner service over the fixture subject, the foreign subject and the course views. */
    @SuppressWarnings("unchecked")
    private LearnerService learners() throws Exception {
        if (learners != null) return learners;
        expected = mapper.readValue(FIXTURE.resolve("expected-course-scope.json").toFile(), new TypeReference<>() {});
        idOf = (Map<String, String>) expected.get("goals");
        keyOf = idOf.entrySet().stream().collect(Collectors.toMap(Map.Entry::getValue, Map.Entry::getKey));
        Path json = Files.createDirectories(directory.resolve("json"));
        Path views = Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/kursfach"));
        Files.copy(FIXTURE.resolve((String) expected.get("subject")), json.resolve("course-scope.json"));
        Files.copy(FIXTURE.resolve((String) expected.get("foreignSubject")), json.resolve("course-scope-foreign.json"));
        for (String view : (List<String>) expected.get("views")) Files.copy(FIXTURE.resolve(view), views.resolve(view));
        Map<String, Object> source = mapper.readValue(FIXTURE.resolve((String) expected.get("subject")).toFile(), new TypeReference<>() {});
        subject = (String) source.get("landscapeId");
        Files.writeString(directory.resolve("curriculum_manifest.json"),
                "{\"curricula\": [{\"id\": \"" + subject + "\", \"title\": \"Kursfach\"}]}");
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        landscapes = new LandscapeService(properties, mapper);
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
        return learners;
    }

    @Test
    @SuppressWarnings("unchecked")
    void everyCaseOfTheSharedFixtureHoldsOnTheLearnersProjection() throws Exception {
        LearnerService service = learners();
        int checked = 0;
        for (Map<String, Object> fixture : (List<Map<String, Object>>) expected.get("cases")) {
            String at = (String) fixture.get("id");
            Object projection = projection(service, (String) fixture.get("filter"), (String) fixture.get("stage"));
            Set<String> views = invoke(projection, "compositionViewIds");
            assertThat(views).as(at + " view").isEqualTo(fixture.get("view") == null ? Set.of() : Set.of(fixture.get("view")));

            Set<String> excluded = invoke(projection, "courseExcludedGoalIds");
            Set<String> excludedTasks = new TreeSet<>();
            Set<String> leftGoals = new TreeSet<>();
            excluded.forEach(id -> (CourseTaskScope.isTask(landscapes.getGoalDefinition(id)) ? excludedTasks : leftGoals).add(keyOf.get(id)));
            assertThat(excludedTasks).as(at + " excluded tasks").containsExactlyElementsOf((List<String>) fixture.get("excludedTasks"));
            assertThat(leftGoals).as(at + " left goals").containsExactlyElementsOf((List<String>) fixture.get("leftGoals"));

            Set<String> targets = invoke(projection, "targetGoalIds");
            Set<String> targetKeys = targets.stream().map(id -> keyOf.getOrDefault(id, id)).collect(Collectors.toCollection(TreeSet::new));
            assertThat(targetKeys).as(at + " targets").containsExactlyElementsOf((List<String>) fixture.get("targets"));
            assertThat(targetKeys.stream().filter(key -> CourseTaskScope.isTask(landscapes.getGoalDefinition(idOf.get(key)))).toList())
                    .as(at + " offered tasks").containsExactlyElementsOf((List<String>) fixture.get("offeredTasks"));
            for (String cluster : (List<String>) fixture.get("clustersLeavingTargets")) {
                assertThat(targetKeys).as(at + " cluster without an atom of the basis").doesNotContain(cluster);
            }

            // Nothing the rule took out stays in the learning basis or among the visible goals.
            PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
            assertThat(scope).as(at + " learning scope").isNotNull();
            assertThat(scope.learningAtomicGoalIds().stream().filter(excluded::contains).toList()).as(at + " basis").isEmpty();
            Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
            assertThat(visible.keySet().stream().filter(excluded::contains).toList()).as(at + " visible").isEmpty();

            // The one decision, asked directly: the course's tasks that it does not offer, up to the fixpoint, are exactly
            // the excluded ones.
            String course = (String) fixture.get("course");
            Set<String> own = landscapes.getById(subject).getGoals().stream().map(LearningGoal::getId).collect(Collectors.toSet());
            List<LearningGoal> kept = landscapes.getById(subject).getGoals().stream()
                    .filter(goal -> course == null || courseFilter(service, goal, course)).toList();
            Set<String> refused = CourseTaskScope.notOffered(kept, course, landscapes::getGoalDefinition,
                    required -> own.contains(required.getId()), (required, profile) -> courseFilter(service, required, profile))
                    .stream().map(keyOf::get).collect(Collectors.toCollection(TreeSet::new));
            assertThat(refused).as(at + " decision").containsExactlyElementsOf((List<String>) fixture.get("excludedTasks"));
            checked++;
        }
        assertThat(checked).isEqualTo(6);
    }

    @Test
    @SuppressWarnings("unchecked")
    void theCourseAndTheTaskKindsReadAsTheFixtureNamesThem() throws Exception {
        learners();
        for (Map<String, Object> row : (List<Map<String, Object>>) expected.get("singleCourse")) {
            assertThat(CourseTaskScope.singleCourse((List<String>) row.get("filters"))).as(String.valueOf(row.get("filters")))
                    .isEqualTo(row.get("course"));
        }
        assertThat(CourseTaskScope.singleCourse(null)).isNull();
        for (Map<String, Object> row : (List<Map<String, Object>>) expected.get("kinds")) {
            LearningGoal goal = mapper.convertValue(row.get("goal"), LearningGoal.class);
            assertThat(CourseTaskScope.isTask(goal)).as((String) row.get("name")).isEqualTo(row.get("task"));
        }
        // Without a course every goal is offered, a task included.
        LearningGoal task = landscapes.getGoalDefinition(idOf.get("aufgabeMitLk"));
        assertThat(CourseTaskScope.offers(task, null, landscapes::getGoalDefinition, goal -> true, (goal, course) -> false)).isTrue();
    }

    @Test
    void catalogAndStoredPlansAgreeOnTheCombinedExamEvenWithoutBothReplacements() {
        String old = CourseTaskScopeTestData.HISTORICAL_COMPLEX_TASK;
        String core = "95445a98-d6c5-53e5-b4d9-b11e8a0ea962";
        String matrix = "29a3514b-f2fa-577f-8888-f0bd6f408194";
        var combined = assessment(old);
        var first = assessment(core);
        var second = assessment(matrix);
        assertThat(fallback(combined)).containsExactly(old);
        assertThat(fallback(combined, first, second)).containsExactlyInAnyOrder(old, core, matrix);
        combined.setExtendedData(Map.of("applicabilityProjection", "excluded",
                "applicabilityMappingInheritance", "boundary"));
        assertThat(fallback(combined)).isEmpty();
        assertThat(fallback(combined, first)).containsExactly(core);
        assertThat(fallback(combined, second)).containsExactly(matrix);
        assertThat(fallback(combined, first, second)).containsExactlyInAnyOrder(core, matrix);
    }

    private Set<String> fallback(LearningGoal... goals) {
        var math = new SkillLandscape();
        math.setLandscapeId("68a8ac50-f5f5-4e24-8aa9-5e408ca01ced");
        math.setGoals(List.of(goals));
        var source = mock(LandscapeService.class);
        when(source.getById(math.getLandscapeId())).thenReturn(math);
        var service = new LearnerService(mock(LearnerRepository.class), mock(LearnerClientStateRepository.class),
                mock(MasteryRepository.class), mock(PlannedGoalRepository.class), source,
                mock(GoalMappingService.class), mock(DeckResourceService.class), mapper,
                mock(ApplicationEventPublisher.class));
        Object projection = ReflectionTestUtils.invokeMethod(service, "computeSeedGoalProjection",
                math.getLandscapeId(), "{}", false);
        Set<String> offered = invoke(projection, "targetGoalIds");
        var retired = service.retiredGoalIds(null, math.getLandscapeId());
        for (var goal : goals) {
            assertThat(offered.contains(goal.getId())).as(goal.getId()).isEqualTo(!retired.contains(goal.getId()));
        }
        return offered;
    }

    private static LearningGoal assessment(String id) {
        var goal = new LearningGoal();
        goal.setId(id);
        goal.setType("atomic");
        goal.setSemanticKind("practiceAssessment");
        return goal;
    }

    private boolean courseFilter(LearnerService service, LearningGoal goal, String course) {
        Boolean matches = ReflectionTestUtils.invokeMethod(service, "matchesCourseFilter", goal, course);
        return Boolean.TRUE.equals(matches);
    }

    private Object projection(LearnerService service, String filter, String stage) throws Exception {
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("selected", true);
        if (filter != null) entry.put("filterId", filter);
        entry.put("stage", stage);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(subject, entry);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", subject, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        return ReflectionTestUtils.invokeMethod(service, "getGoalProjection", subject, mapper.writeValueAsString(config));
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }
}
