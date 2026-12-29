package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LandscapeOverviewResponse;
import com.skillpilot.backend.api.LearnerLearningPlanApi.Block;
import com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeFilter;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class SharedBuildingBlockIntegrationTest {
    private static final String ID = "shared-block-learner";
    private static final String FIRST = "first-subject";
    private static final String SECOND = "second-subject";
    private static final String SECTION = "composition:second-gk:structure:market";
    private static final String ORIGINAL = "composition:first-lk:structure:market";
    private static final List<String> BLOCK = List.of("supply", "demand", "closing");
    private static final LocalDate MONDAY = LocalDate.of(2026, 12, 14);

    @Autowired private ObjectMapper json;
    @Autowired private LearnerRepository learners;
    @Autowired private LearnerLearningPlanRepository stored;
    @Autowired private PlannedGoalRepository focus;
    @Autowired private MasteryRepository results;
    @Autowired private PlatformTransactionManager transactions;
    @TempDir Path directory;
    private boolean ownerTeachesTheBlock = true;

    private final LandscapeService catalog = mock(LandscapeService.class);
    private final DeckResourceService decks = mock(DeckResourceService.class);
    private Learner learner;
    private LearnerService service;
    private LearnerLearningPlanService plans;

    @Test
    void secondCourseOffersItsOwnOrderAndOpeningAndCanScheduleTheImportedLkBlockInGk() throws Exception {
        prepare(false, true, false);
        assertThat(service.getPersonalCurriculumSubjectIds(ID)).containsExactly(SECOND);
        var scope = service.getPlanningScope(ID, SECOND);
        assertThat(scope.scopeAtomicGoalIds()).containsExactly("second-entry", "supply", "demand", "closing");
        assertThat(scope.totalAtomicGoalCount()).isEqualTo(4);
        assertThat(service.resolveLearningPlanGoalIds(ID, SECOND, List.of("second-root")))
                .isEqualTo(scope.scopeAtomicGoalIds());
        assertThat(service.resolveLearningPlanGoalIds(ID, SECOND, List.of(SECTION))).isEqualTo(BLOCK);
        assertThat(frontier()).containsExactly("second-entry");
        assertThat(allAtoms()).contains("foundation").doesNotContain("first-entry", "other");
        assertThat(catalog.getGoalDefinition("foundation").getRequires()).containsExactly("first-entry");

        pass("second-entry");
        assertThat(frontier()).containsExactly("foundation");
        pass("foundation");
        assertThat(frontier()).containsExactly("supply", "demand");
        schedule(SECOND, SECTION);
        var read = plans.getPlan(ID, SECOND, MONDAY);
        assertThat(read.stale()).isFalse();
        assertThat(read.nextMilestone().date()).isEqualTo(MONDAY.plusDays(7));
        assertThat(read.learningScope().kind()).isEqualTo("exam");
        assertThat(read.learningScope().goalIds()).isEqualTo(BLOCK);
        service.setPlannedGoals(ID, Set.copyOf(BLOCK));
        assertThat(service.getStoredLearningPlanFocus(ID, SECOND)).containsExactlyInAnyOrderElementsOf(BLOCK);
        assertThat(service.getStoredLearningPlanFocus(ID, FIRST)).isEmpty();
        pass("supply", "demand");
        assertThat(frontier()).containsExactly("closing");
    }

    @Test
    void bothCoursesKeepTheirOpeningsAndPlansButShareOneStoredResult() throws Exception {
        prepare(true, true, false);
        assertThat(allAtoms()).containsExactlyInAnyOrder("second-entry", "first-entry", "foundation",
                "supply", "demand", "closing", "other");
        var bySubject = service.getPersonalCurriculumAtomicTargetsByLandscape(ID);
        assertThat(bySubject.get(SECOND)).containsExactly("second-entry", "supply", "demand", "closing");
        assertThat(bySubject.get(FIRST)).containsExactlyInAnyOrder("first-entry", "foundation", "other",
                "supply", "demand", "closing");
        pass("first-entry", "second-entry", "foundation");
        schedule(FIRST, ORIGINAL);
        schedule(SECOND, SECTION);
        service.setPlannedGoals(ID, Set.of(SECTION));
        assertThat(service.getStoredLearningPlanFocusSubject(learner)).contains(SECOND);
        service.setMastery(ID, new MasteryUpdateRequest(Map.of("supply", 1.0), "supply"));
        assertThat(results.findByLearner_SkillpilotId(ID)).extracting(Mastery::getGoalKey)
                .containsOnlyOnce("supply");
        for (String subject : List.of(FIRST, SECOND)) {
            assertThat(service.getPlanningScope(ID, subject).openAtomicGoalIds()).doesNotContain("supply");
            var read = plans.getPlan(ID, subject, MONDAY);
            assertThat(read.stale()).isFalse();
            assertThat(read.learningScope().achievedGoalCount()).isOne();
        }
    }

    @Test
    void aBlockMissingFromItsOwnSubjectsViewCountsOnlyInTheBorrowingCourse() throws Exception {
        ownerTeachesTheBlock = false;
        prepare(true, true, false);
        var bySubject = service.getPersonalCurriculumAtomicTargetsByLandscape(ID);
        assertThat(bySubject.get(SECOND)).containsExactly("second-entry", "supply", "demand", "closing");
        assertThat(bySubject.get(FIRST)).containsExactlyInAnyOrder("first-entry", "foundation", "other");
        assertThat(service.getPlanningScope(ID, FIRST).totalAtomicGoalCount()).isEqualTo(3);
        pass("first-entry", "second-entry", "foundation");
        schedule(SECOND, SECTION);
        assertThat(plans.getPlan(ID, SECOND, MONDAY).learningScope().goalIds()).isEqualTo(BLOCK);
    }

    @Test
    void preparationAloneDoesNotEnrollItsSubjectOrEnterTheSectionPlan() throws Exception {
        prepare(false, false, false);
        assertThat(service.getPersonalCurriculumSubjectIds(ID)).containsExactly(SECOND);
        assertThat(service.getPlanningScope(ID, SECOND).scopeAtomicGoalIds()).containsExactly("second-entry", "local");
        assertThat(service.resolveLearningPlanGoalIds(ID, SECOND, List.of(SECTION))).containsExactly("local");
        assertThat(allAtoms()).containsExactlyInAnyOrder("second-entry", "local", "foundation", "first-entry");
        var block = new Block("work", "learning", null, "Topic", MONDAY, MONDAY, null, List.of("foundation"));
        assertThatThrownBy(() -> plans.upsert(ID, SECOND, new UpsertRequest(0L, "Plan", List.of(block)), MONDAY))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getReason()).isEqualTo("Unknown atomicGoalIds: foundation"));
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void localLkRequirementExcludesTheClosingTaskOnlyFromTheBorrowingGk(boolean both) throws Exception {
        prepare(both, true, false);
        catalog.getGoalDefinition("local").setTags(List.of("LK"));
        catalog.getGoalDefinition("closing").setRequires(List.of("supply", "demand", "local"));
        var scope = service.getPlanningScope(ID, SECOND).scopeAtomicGoalIds();
        assertThat(scope).contains("second-entry", "supply", "demand").doesNotContain("closing");
        if (both) assertThat(service.getPlanningScope(ID, FIRST).scopeAtomicGoalIds()).contains("closing");
        else assertThat(scope).doesNotContain("local");
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void borrowedDeckExcludesUnsharedOriginsEvenWhenNeededAsPreparations(boolean both) throws Exception {
        prepare(both, true, true);
        pass("second-entry", "foundation", "supply");
        var cards = service.getClientState(ID, "deck");
        assertThat(cards.excludedCardIds()).containsExactly("preparation", "elsewhere");
        assertThat(cards.lockedCardIds()).doesNotContain("shared");
    }

    @Test
    void coachUsesTheSectionOfTheTeachingView() throws Exception {
        prepare(false, true, false);
        var materials = mock(UnitLearningMaterialService.class);
        var intro = new UnitLearningMaterialService.Intro("How do prices form?", "Prices", null, null, null, List.of());
        when(materials.find(SECOND, "second-gk", "market")).thenReturn(Optional.of(
                new UnitLearningMaterialService.Material(null, null, null, Map.of("de", intro), Map.of(), null, null, List.of())));
        ReflectionTestUtils.setField(service, "unitLearningMaterialService", materials);
        learner.setActiveGoalId("supply");
        var context = service.getCoachActiveGoalContext(ID, "supply", learner.getCoachStateRevision(), "de", Set.of(), false);
        assertThat(context.unitIntroduction().question()).isEqualTo(intro.question());
    }

    private void schedule(String subject, String section) {
        var work = new Block("work", "learning", null, "Market", MONDAY, MONDAY.plusDays(4), null,
                BLOCK, List.of(section), true);
        var exam = new Block("exam", "milestone", null, "Exam", null, null, MONDAY.plusDays(7),
                null, List.of(section), true);
        plans.upsert(ID, subject, new UpsertRequest(0L, "Plan", List.of(work, exam)), MONDAY);
    }

    private List<String> frontier() {
        return service.getPersonalCurriculumSubjectFrontier(ID, SECOND).stream().map(FrontierGoal::id).toList();
    }

    private Set<String> allAtoms() {
        return service.getFilteredAtomicGoalIds(SECOND, learner.getPersonalCurriculum(), null, false);
    }

    private void pass(String... ids) {
        for (String id : ids) results.saveAndFlush(new Mastery(learner, id, 1.0));
    }

    private void prepare(boolean both, boolean shared, boolean cards) throws Exception {
        var deck = goal("deck", "memory");
        deck.setExtendedData(Map.of("vocabularySource", "/data/market.json"));
        when(decks.resolveDeckResource("deck", "/data/market.json")).thenReturn(new ByteArrayResource("""
                {"cards":[
                  {"id":"shared","front":"Q","back":"A","tags":["LK"],"originGoalIds":["supply"]},
                  {"id":"preparation","front":"Q","back":"A","tags":["LK"],"originGoalIds":["foundation"]},
                  {"id":"elsewhere","front":"Q","back":"A","tags":["LK"],"originGoalIds":["other"]}]}
                """.getBytes(StandardCharsets.UTF_8)));
        var first = landscape(FIRST, "LK", List.of(goal("first-entry", "orientation"),
                goal("foundation", null, "first-entry"), goal("other", null, "first-entry"),
                goal("demand", null, "foundation"), goal("supply", null, "foundation"),
                goal("closing", "practiceAssessment", "supply", "demand"), deck));
        var root = goal("second-root", null);
        root.setType("cluster");
        root.setContains(List.of("second-entry", "local"));
        var second = landscape(SECOND, "GK", List.of(root, goal("second-entry", "orientation"),
                goal("local", null, "foundation")));
        root.setTags(List.of("root"));
        when(catalog.getAll()).thenReturn(List.of(first, second));
        when(catalog.getClosure(SECOND)).thenReturn(List.of(first, second));
        var overview = new LandscapeOverviewResponse(List.of(), Map.of());
        when(catalog.getOverview("de", true)).thenReturn(overview);
        when(catalog.getOverview("de", false)).thenReturn(overview);
        var path = Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views"));
        // The owner currently places supply only as a preparation.
        writeView(path, FIRST, "first-lk", "LK", List.of(entry("first-entry"), entry("other"), entry("foundation")),
                ownerTeachesTheBlock ? List.of(entry("demand"), support("supply"), entry("closing")) : List.of());
        var children = new ArrayList<>(List.of(support("foundation")));
        if (shared) BLOCK.forEach(id -> children.add(entry(id)));
        else children.add(entry("local"));
        if (cards) children.add(entry("deck"));
        writeView(path, SECOND, "second-gk", "GK", List.of(entry("second-entry")), children);
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        var views = new CompositionViewService(properties, json);
        var mappings = mock(GoalMappingService.class);
        when(mappings.getAllMappings()).thenReturn(List.of());
        service = new LearnerService(learners, mock(LearnerClientStateRepository.class), results, focus, catalog,
                mappings, decks, views, json, event -> {}, transactions, stored);
        plans = new LearnerLearningPlanService(stored, service, json, event -> {}, catalog);
        var row = new Learner();
        row.setSkillpilotId(ID);
        row.setLastActivityAt(Instant.now());
        row.setAutoPilot(false);
        row.setSelectedCurriculum(SECOND);
        row.setPersonalCurriculum(json.writeValueAsString(Map.of(
                SECOND, Map.of("selected", true, "filterId", "GK", "stage", "SekII"),
                FIRST, Map.of("selected", both, "filterId", "LK", "stage", "SekII"))));
        learner = learners.saveAndFlush(row);
    }

    private SkillLandscape landscape(String id, String course, List<LearningGoal> goals) {
        var subject = new SkillLandscape();
        subject.setLandscapeId(id);
        subject.setSubject(id);
        subject.setTitle(id);
        subject.setFrameworkId("canonical-gymnasium-" + id);
        var filter = new LandscapeFilter();
        filter.setId(course);
        filter.setLabel(course);
        subject.setFilters(List.of(filter));
        subject.setGoals(goals);
        when(catalog.getById(id)).thenReturn(subject);
        for (var goal : goals) {
            goal.setTags(List.of(course));
            when(catalog.getGoalDefinition(goal.getId())).thenReturn(goal);
            when(catalog.getLandscapeIdForGoal(goal.getId())).thenReturn(id);
        }
        return subject;
    }

    private static LearningGoal goal(String id, String kind, String... requires) {
        var goal = new LearningGoal();
        goal.setId(id);
        goal.setType("atomic");
        goal.setSemanticKind(kind);
        goal.setTitle(id);
        goal.setContains(List.of());
        goal.setRequires(List.of(requires));
        return goal;
    }

    private void writeView(Path path, String subject, String view, String course, List<Map<String, String>> entries,
            List<Map<String, String>> children) throws Exception {
        List<Object> nodes = new ArrayList<>(entries);
        nodes.add(Map.of("kind", "structure", "id", "market", "label", "Market", "children", children));
        json.writeValue(path.resolve(view + ".view.json").toFile(), Map.of(
                "viewId", view, "landscapeId", subject, "language", "de",
                "scope", Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", course),
                "rootNodes", nodes));
    }

    private static Map<String, String> entry(String id) {
        return Map.of("kind", "goalEntry", "goalId", id);
    }

    private static Map<String, String> support(String id) {
        return Map.of("kind", "goalEntry", "goalId", id, "projectionRole", "prerequisiteOnly");
    }
}
