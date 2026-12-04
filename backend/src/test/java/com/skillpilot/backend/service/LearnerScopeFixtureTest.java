package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.CurriculumChampionRepository;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;

/**
 * The view scope of a learner's stored Personal Curriculum (decision of 4 December 2026, under the Product Owner's
 * standing approval): in the upper stage and across both stages a subject without a stored course is read as both
 * courses, like a stored ALL; the lower stage, a stored GK or LK and a learner without a stage are unchanged. Asserts the
 * shared fixture {@code contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json}, which the
 * Cockpit asserts too ({@code app/scripts/testLearnerScopeFixture.ts}), on both readers of the rule, {@code LearnerService}
 * (the learner's projection) and {@code CurriculaService} (the champion counts), and measures on the real views that for
 * every Gymnasium subject, Land and stage (960 combinations) and the stored course states unset, GK, LK and GK+LK the view
 * the Cockpit asks for (the fixture's scope through the view lookup it calls) is the view the backend delivers.
 */
class LearnerScopeFixtureTest {
    private static final ObjectMapper JSON = new ObjectMapper()
            .configure(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    private static final Path FIXTURE =
            Path.of("../contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json");
    private static final Map<String, String> STAGE_PREFIX = Map.of("SekI", "seki", "SekII", "sekii", "CrossStage", "crossstage");
    private static final Map<String, String> COURSE_STATES = new LinkedHashMap<>(Map.of(
            "unset", "course-unset", "GK", "course-GK", "LK", "course-LK", "GK+LK", "course-GK+LK"));

    record Fixture(String rootLandscapeId, String subjectLandscapeId, List<String> jurisdictions, List<Case> cases) { }

    record Case(String id, Map<String, Map<String, Object>> personalCurriculum, Map<String, String> scope) { }

    @Test
    void bothReadersDeriveTheFixtureScopeForEveryCaseAndLand() throws IOException {
        Fixture fixture = fixture();
        assertThat(fixture.jurisdictions()).hasSize(16);
        LearnerService learners = learnerService();
        CurriculaService curricula = curriculaService(fixture.subjectLandscapeId());
        int checked = 0;
        for (Case item : fixture.cases()) {
            for (String land : fixture.jurisdictions()) {
                Map<String, Map<String, Object>> config = replace(fixture, item.personalCurriculum(), land, fixture.subjectLandscapeId());
                Map<String, String> expected = item.scope() == null ? Map.of()
                        : replace(fixture, item.scope(), land, fixture.subjectLandscapeId());
                assertThat(learnerScope(learners, fixture.subjectLandscapeId(), config)).as("LearnerService %s in %s", item.id(), land)
                        .isEqualTo(expected);
                assertThat(curriculaScope(curricula, fixture.subjectLandscapeId(), config)).as("CurriculaService %s in %s", item.id(), land)
                        .isEqualTo(expected);
                checked++;
            }
        }
        assertThat(checked).isEqualTo(fixture.cases().size() * 16);
    }

    @Test
    void anUpperStageSubjectWithoutAStoredCourseReadsAsAStoredAll() throws IOException {
        Fixture fixture = fixture();
        LearnerService learners = learnerService();
        CurriculaService curricula = curriculaService(fixture.subjectLandscapeId());
        for (String stage : List.of("SekII", "CrossStage")) {
            for (String land : fixture.jurisdictions()) {
                var unset = config(fixture, land, stage, null);
                var all = config(fixture, land, stage, "ALL");
                assertThat(learnerScope(learners, fixture.subjectLandscapeId(), unset))
                        .isEqualTo(learnerScope(learners, fixture.subjectLandscapeId(), all))
                        .containsEntry("courseProfile", "GK+LK");
                assertThat(curriculaScope(curricula, fixture.subjectLandscapeId(), unset))
                        .isEqualTo(curriculaScope(curricula, fixture.subjectLandscapeId(), all))
                        .containsEntry("courseProfile", "GK+LK");
                for (String course : List.of("GK", "LK")) {
                    assertThat(learnerScope(learners, fixture.subjectLandscapeId(), config(fixture, land, stage, course)))
                            .containsEntry("courseProfile", course);
                    assertThat(curriculaScope(curricula, fixture.subjectLandscapeId(), config(fixture, land, stage, course)))
                            .containsEntry("courseProfile", course);
                }
            }
        }
        for (String course : java.util.Arrays.asList(null, "ALL", "GK", "LK")) {
            assertThat(learnerScope(learners, fixture.subjectLandscapeId(), config(fixture, "DE-HE", "SekI", course)))
                    .as("the lower stage has no course dimension").doesNotContainKey("courseProfile").containsEntry("stage", "SekI");
            assertThat(curriculaScope(curricula, fixture.subjectLandscapeId(), config(fixture, "DE-HE", "SekI", course)))
                    .doesNotContainKey("courseProfile").containsEntry("stage", "SekI");
        }
    }

    /**
     * 960 combinations of subject, Land and stage, each with the stored course unset, GK, LK and GK+LK: the backend's
     * scope is the Cockpit's (the fixture's) and so is the view, and an upper-stage combination without a stored course
     * gets the view a stored ALL gets. The table is printed; no count is pinned, since views are added over time.
     */
    @Test
    void theCockpitAndTheBackendSelectTheSameViewInEveryCombination() throws IOException {
        Fixture fixture = fixture();
        LearnerService learners = learnerService();
        LandscapeProperties properties = new LandscapeProperties();
        properties.setDirectory("../curricula");
        CompositionViewService views = new CompositionViewService(properties, JSON);
        List<String> subjects = new ArrayList<>();
        try (var files = Files.list(Path.of("../curricula/DE/Gymnasium/canonical"))) {
            for (Path file : files.filter(path -> path.toString().endsWith(".json")).sorted().toList()) {
                String landscapeId = (String) JSON.readValue(file.toFile(), new TypeReference<Map<String, Object>>() { }).get("landscapeId");
                if (!fixture.rootLandscapeId().equals(landscapeId)) subjects.add(landscapeId);
            }
        }
        assertThat(subjects).hasSize(20);
        Map<String, int[]> table = new TreeMap<>();
        List<String> differences = new ArrayList<>();
        List<String> notAsAll = new ArrayList<>();
        int combinations = 0;
        for (String subject : subjects) {
            for (String land : fixture.jurisdictions()) {
                for (String stage : List.of("SekI", "SekII", "CrossStage")) {
                    for (var course : COURSE_STATES.entrySet()) {
                        var config = config(fixture, land, stage, "unset".equals(course.getKey()) ? null : course.getKey(), subject);
                        Map<String, String> backendScope = learnerScope(learners, subject, config);
                        String caseId = "SekI".equals(stage) ? "seki-course-unset" : STAGE_PREFIX.get(stage) + "-" + course.getValue();
                        Map<String, String> cockpitScope = replace(fixture, caseOf(fixture, caseId).scope(), land, subject);
                        String backendView = viewId(views, subject, backendScope);
                        String cockpitView = viewId(views, subject, cockpitScope);
                        int[] row = table.computeIfAbsent(course.getKey(), key -> new int[4]);
                        if (backendView != null && backendView.equals(cockpitView)) row[0]++;
                        else if (cockpitView != null && backendView == null) row[1]++;
                        else if (backendView != null && cockpitView == null) row[2]++;
                        else if (backendView == null) row[3]++;
                        if (!backendScope.equals(cockpitScope) || !java.util.Objects.equals(backendView, cockpitView)) {
                            differences.add(subject + " " + land + " " + stage + " " + course.getKey() + ": backend " + backendView
                                    + " " + backendScope + ", Cockpit " + cockpitView + " " + cockpitScope);
                        }
                        if (!"SekI".equals(stage) && "unset".equals(course.getKey()) && !java.util.Objects.equals(backendView,
                                viewId(views, subject, learnerScope(learners, subject, config(fixture, land, stage, "ALL", subject))))) {
                            notAsAll.add(subject + " " + land + " " + stage);
                        }
                        combinations++;
                    }
                }
            }
        }
        System.out.println("LearnerScopeFixtureTest: course state | same view | Cockpit view, backend catalog"
                + " | backend view, Cockpit catalog | both catalog");
        table.forEach((course, row) -> System.out.println("LearnerScopeFixtureTest: " + course + " | " + row[0] + " | " + row[1]
                + " | " + row[2] + " | " + row[3]));
        assertThat(combinations).isEqualTo(960 * 4);
        differences.stream().limit(5).forEach(difference -> System.out.println("LearnerScopeFixtureTest: differs " + difference));
        System.out.println("LearnerScopeFixtureTest: " + differences.size() + " differences, " + notAsAll.size()
                + " upper-stage combinations without a course that do not read as ALL");
        assertThat(differences).as("combinations where the Cockpit and the backend differ").isEmpty();
        assertThat(notAsAll).as("upper-stage combinations without a stored course that do not get the view of a stored ALL").isEmpty();
    }

    private static String viewId(CompositionViewService views, String landscapeId, Map<String, String> scope) {
        Map<String, Object> view = scope.isEmpty() ? null : views.findLearnerScopeView(landscapeId, scope);
        return CompositionViewService.noMatchingView(view) ? null : (String) view.get("viewId");
    }

    private static Case caseOf(Fixture fixture, String id) {
        return fixture.cases().stream().filter(item -> item.id().equals(id)).findFirst().orElseThrow();
    }

    private static Fixture fixture() throws IOException {
        return JSON.readValue(FIXTURE.toFile(), Fixture.class);
    }

    private static Map<String, Map<String, Object>> config(Fixture fixture, String land, String stage, String course) {
        return config(fixture, land, stage, course, fixture.subjectLandscapeId());
    }

    private static Map<String, Map<String, Object>> config(Fixture fixture, String land, String stage, String course, String subject) {
        Map<String, Map<String, Object>> config = new LinkedHashMap<>();
        config.put(fixture.rootLandscapeId(), new LinkedHashMap<>(Map.of("selected", true, "filterId", land, "stage", stage)));
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (course != null) entry.put("filterId", course);
        config.put(subject, entry);
        return config;
    }

    private static <T> T replace(Fixture fixture, T value, String land, String subject) {
        try {
            String text = JSON.writeValueAsString(value).replace("$ROOT", fixture.rootLandscapeId())
                    .replace("$SUBJECT", subject).replace("$LAND", land);
            @SuppressWarnings("unchecked")
            T replaced = (T) JSON.readValue(text, value.getClass());
            return replaced;
        } catch (IOException exception) {
            throw new IllegalStateException(exception);
        }
    }

    @SuppressWarnings("unchecked")
    private static Map<String, String> learnerScope(LearnerService service, String landscapeId, Map<String, Map<String, Object>> config) {
        return (Map<String, String>) ReflectionTestUtils.invokeMethod(service, "deriveCompositionScope", landscapeId, config);
    }

    @SuppressWarnings("unchecked")
    private static Map<String, String> curriculaScope(CurriculaService service, String landscapeId, Map<String, Map<String, Object>> config) {
        try {
            return (Map<String, String>) ReflectionTestUtils.invokeMethod(service, "deriveRuntimeCompositionScope", landscapeId,
                    JSON.writeValueAsString(config));
        } catch (IOException exception) {
            throw new IllegalStateException(exception);
        }
    }

    private static LearnerService learnerService() {
        return new LearnerService(mock(LearnerRepository.class), mock(LearnerClientStateRepository.class), mock(MasteryRepository.class),
                mock(PlannedGoalRepository.class), mock(LandscapeService.class), mock(GoalMappingService.class),
                mock(DeckResourceService.class), mock(CompositionViewService.class), JSON, mock(ApplicationEventPublisher.class),
                mock(PlatformTransactionManager.class));
    }

    private static CurriculaService curriculaService(String landscapeId) {
        SkillLandscape landscape = new SkillLandscape();
        landscape.setLandscapeId(landscapeId);
        landscape.setFrameworkId("canonical-gymnasium-test");
        LandscapeService landscapes = mock(LandscapeService.class);
        when(landscapes.getById(landscapeId)).thenReturn(landscape);
        return new CurriculaService(landscapes, mock(MasteryRepository.class), mock(LearnerRepository.class),
                mock(CurriculumChampionRepository.class), mock(GitHubStatsService.class), mock(LearnerService.class),
                mock(CompositionViewService.class), JSON, new PackageCurriculumQualitySnapshotProvider());
    }
}
