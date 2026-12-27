package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LandscapeOverviewResponse;
import com.skillpilot.backend.completion.CompiledCompletionProfile;
import com.skillpilot.backend.completion.CompletionApplicationService;
import com.skillpilot.backend.completion.CompletionCanonicalGraphResolver;
import com.skillpilot.backend.completion.CompletionProfileCatalog;
import com.skillpilot.backend.completion.LearningPlanCompletionContext;
import com.skillpilot.backend.completion.LearningPlanCompletionProjection;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeFilter;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.srs.SrsCard;
import com.skillpilot.backend.service.srs.SrsCardRelease;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Product Owner, 3 December 2026: a regular target that no assessment and no card deck of the learner's scope
 * covers must be passed itself; a covered target is passed on its own or credited through the passed assessment.
 *
 * <p>Fixture: Q is an exam that requires C, C requires B, B requires A. Z is a regular target that nothing
 * covers; its preparation P is tagged LK and the learner follows GK, so P is no seed but enters the learning
 * basis through Z. O is an orientation goal. The cluster MIDDLE holds A and Z.</p>
 */
class RegularTargetOwnDemandTest {
    private static final String LEARNER = "regular-target-learner";
    private static final String PERSONAL = "automatic:personal-curriculum";
    private final Map<String, LearningGoal> graph = new LinkedHashMap<>();
    private final Map<String, Double> mastery = new LinkedHashMap<>();
    private final List<String> focus = new ArrayList<>(List.of("ROOT"));
    private Learner learner;
    private SkillLandscape landscape;
    private LearnerService service;
    private MasteryRepository masteryRepository;
    private CompletionApplicationService completion;

    @BeforeEach void setUp() {
        graph.put("A", atomic("A"));
        graph.put("B", atomic("B", "A"));
        graph.put("C", atomic("C", "B"));
        graph.put("Q", atomic("Q", "C"));
        graph.get("Q").setNodeKind("exam");
        graph.put("P", atomic("P"));
        graph.get("P").setTags(List.of("LK"));
        graph.put("Z", atomic("Z", "P"));
        graph.put("O", atomic("O"));
        graph.get("O").setSemanticKind("orientation");
        LearningGoal middle = atomic("MIDDLE");
        middle.setContains(List.of("A", "Z"));
        graph.put("MIDDLE", middle);
        LearningGoal root = atomic("ROOT");
        root.setContains(List.of("MIDDLE", "B", "C", "Q", "O", "P"));
        graph.put("ROOT", root);

        landscape = new SkillLandscape();
        landscape.setLandscapeId("base");
        landscape.setTitle("Test curriculum");
        LandscapeFilter gk = new LandscapeFilter();
        gk.setId("GK");
        LandscapeFilter lk = new LandscapeFilter();
        lk.setId("LK");
        landscape.setFilters(List.of(gk, lk));
        landscape.setGoals(List.copyOf(graph.values()));
        LandscapeService landscapes = mock(LandscapeService.class);
        when(landscapes.getById("base")).thenReturn(landscape);
        when(landscapes.getClosure("base")).thenReturn(List.of(landscape));
        when(landscapes.getOverview(anyString(), anyBoolean()))
                .thenReturn(new LandscapeOverviewResponse(List.of(), Map.of()));
        when(landscapes.getGoalDefinition(anyString())).thenAnswer(call -> graph.get(call.getArgument(0)));
        when(landscapes.getLandscapeIdForGoal(anyString())).thenReturn("base");

        learner = new Learner();
        learner.setSkillpilotId(LEARNER);
        learner.setSelectedCurriculum("base");
        learner.setPersonalCurriculum("{\"base\":{\"selected\":true,\"filterId\":\"GK\"}}");
        learner.setLearningState(LearningState.FRONTIER);
        learner.setAutoPilot(false);
        LearnerRepository learners = mock(LearnerRepository.class);
        when(learners.findById(LEARNER)).thenReturn(Optional.of(learner));
        when(learners.findBySkillpilotIdForUpdate(LEARNER)).thenReturn(Optional.of(learner));
        when(learners.existsById(LEARNER)).thenReturn(true);
        when(learners.save(any(Learner.class))).thenAnswer(call -> call.getArgument(0));
        masteryRepository = mock(MasteryRepository.class);
        when(masteryRepository.findByLearner_SkillpilotId(LEARNER)).thenAnswer(call -> mastery.entrySet().stream()
                .map(entry -> new Mastery(learner, entry.getKey(), entry.getValue())).toList());
        PlannedGoalRepository planned = mock(PlannedGoalRepository.class);
        when(planned.findByLearner_SkillpilotId(LEARNER)).thenAnswer(call -> focus.stream()
                .map(id -> new PlannedGoal(learner, id)).toList());
        service = new LearnerService(learners, mock(LearnerClientStateRepository.class), masteryRepository, planned,
                landscapes, mock(GoalMappingService.class), mock(DeckResourceService.class),
                new ObjectMapper(), mock(ApplicationEventPublisher.class));
        completion = new CompletionApplicationService(
                new CompletionProfileCatalog(Map.of(), Map.of(), "regular-target-generation", true));
        ReflectionTestUtils.setField(service, "completionApplicationService", completion);
        ReflectionTestUtils.setField(service, "completionCanonicalGraphResolver",
                new CompletionCanonicalGraphResolver(landscapes, new ObjectMapper()));
    }

    @Test void aScopeWithoutAssessmentsRequiresEveryRegularTargetUntilItIsPassed() {
        graph.get("Q").setNodeKind(null);
        assertThat(seeds()).containsExactlyInAnyOrder("A", "B", "C", "Q", "Z", "O");
        assertThat(ids(service.getRichFrontier(LEARNER))).containsExactlyInAnyOrder("A", "P");
        assertThat(waived()).doesNotContain("A", "B", "C", "Q", "Z", "P");
        var state = service.getCoachLearnerState(LEARNER);
        assertThat(state.goals().scope_completed()).isFalse();
        assertThat(state.levelCompletion().complete()).isFalse();
        assertThat(state.levelCompletion().requiredAssessmentCount()).isZero();
        assertThat(compiled(PERSONAL).protectedGoalIds()).containsExactlyInAnyOrder("A", "B", "C", "Q", "Z");

        List.of("A", "B", "C", "Q", "P", "Z").forEach(id -> mastery.put(id, 1.0));
        assertThat(service.getRichFrontier(LEARNER)).isEmpty();
        var done = service.getCoachLearnerState(LEARNER);
        assertThat(done.goals().scope_completed()).isTrue();
        assertThat(done.levelCompletion().complete()).isTrue();
        // The orientation goal keeps its own rules: nothing requires it here.
        assertThat(waived()).containsExactly("O");
        verify(masteryRepository, never()).save(any());
    }

    @Test void aCoveredTargetHasDerivedDemandWhileItsExamIsOpenAndIsCreditedByTheDirectPass() {
        // Only the uncovered target is an obligation of its own; A, B and C are covered by the exam Q.
        assertThat(compiled(PERSONAL).protectedGoalIds()).containsExactlyInAnyOrder("Q", "Z");
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("A").doesNotContain("B", "C", "Q");
        assertThat(waived()).doesNotContain("A", "B", "C");

        mastery.put("Q", 1.0);
        assertThat(waived()).contains("A", "B", "C").doesNotContain("Z", "P");
        assertThat(ids(service.getRichFrontier(LEARNER))).containsExactly("P");
        assertThat(service.getCoachLearnerState(LEARNER).goals().scope_completed()).isFalse();
        mastery.put("P", 1.0);
        mastery.put("Z", 1.0);
        assertThat(service.getRichFrontier(LEARNER)).isEmpty();
        assertThat(service.getCoachLearnerState(LEARNER).goals().scope_completed()).isTrue();
        assertThat(mastery).doesNotContainKeys("A", "B", "C");
    }

    /**
     * Z beside the exam's chain. With a shared prerequisite Z also requires B, which the exam Q covers: the demand of Z
     * never enters a covered goal, so the direct pass of Q credits A, B and C exactly as before the rule, in the Personal
     * Curriculum, on the frontier and in a plan, and Z is offered on that credit.
     */
    @ParameterizedTest(name = "shared prerequisite {0}")
    @ValueSource(booleans = {false, true})
    void anUncoveredTargetBesideACoveredOneCarriesItsOwnDemandAndItsPreparationGainsDemand(boolean sharedPrerequisite) {
        if (sharedPrerequisite) graph.get("Z").setRequires(List.of("P", "B"));
        assertThat(seeds()).doesNotContain("P");
        assertThat(waived()).doesNotContain("Z", "P");
        assertThat(ids(service.getRichFrontier(LEARNER))).containsExactlyInAnyOrder("A", "P");
        mastery.put("P", 1.0);
        if (!sharedPrerequisite) {
            assertThat(ids(service.getRichFrontier(LEARNER))).containsExactlyInAnyOrder("A", "Z");
            mastery.put("Z", 1.0);
            assertThat(ids(service.getRichFrontier(LEARNER))).containsExactly("A");
        } else {
            // While the exam that covers B is open, B is demanded through it and Z waits for B.
            assertThat(ids(service.getRichFrontier(LEARNER))).containsExactly("A");
            assertThat(waived()).doesNotContain("A", "B", "C");
            mastery.put("Q", 1.0);
            assertThat(waived()).contains("A", "B", "C").doesNotContain("Z");
            assertThat(completion.evaluate(compiled(PERSONAL), mastery).pendingTargetGoalIds()).containsExactly("Z");
            assertThat(ids(service.getRichFrontier(LEARNER))).containsExactly("Z");
            assertThat(service.getFrontier(LEARNER)).contains("Z");
            assertThat(new LearningPlanCompletionProjection().waivedGoals(service.getLearningPlanCompletionContext(LEARNER),
                    Set.of("A", "B", "Z"), ids -> Map.copyOf(mastery))).containsExactlyInAnyOrder("A", "B");
            mastery.put("Z", 1.0);
            assertThat(service.getRichFrontier(LEARNER)).isEmpty();
            assertThat(service.getCoachLearnerState(LEARNER).goals().scope_completed()).isTrue();
            assertThat(mastery).doesNotContainKeys("A", "B", "C");
        }
        // The covered goals stay without an obligation of their own.
        assertThat(compiled(PERSONAL).protectedGoalIds()).doesNotContain("A", "B", "C", "P");
    }

    /** Coverage belongs to the whole Personal Curriculum: a unit never owns a goal an exam elsewhere covers. */
    @Test void aUnitScopeLeavesAGoalCoveredByAnExamElsewhereToThatExam() {
        CompiledCompletionProfile unit = compiled("automatic:MIDDLE");
        assertThat(unit.targetGoalIds()).containsExactlyInAnyOrder("A", "Z");
        assertThat(unit.protectedGoalIds()).containsExactly("Z");
        mastery.put("P", 1.0);
        mastery.put("Z", 1.0);
        var unitResult = completion.evaluate(unit, mastery);
        assertThat(unitResult.complete()).isTrue();
        assertThat(unitResult.waivedGoalIds()).contains("A");
        // The Personal Curriculum keeps A demanded through the open exam.
        var personal = completion.evaluate(compiled(PERSONAL), mastery);
        assertThat(personal.complete()).isFalse();
        assertThat(personal.waivedGoalIds()).doesNotContain("A");
    }

    @Test void thePlanCompletionContextCarriesTheSameOwnDemand() {
        LearningPlanCompletionContext context = service.getLearningPlanCompletionContext(LEARNER);
        assertThat(context.requiredRegularGoalIds()).isEmpty();
        assertThat(context.ownDemand().rootGoalIds()).containsExactly("Z");
        assertThat(context.ownDemand().coveredGoalIds()).containsExactlyInAnyOrder("A", "B", "C");
        var plans = new LearningPlanCompletionProjection();
        mastery.put("Q", 1.0);
        assertThat(plans.waivedGoals(context, Set.of("A", "B", "Z"), ids -> Map.copyOf(mastery)))
                .containsExactlyInAnyOrder("A", "B");
    }

    /** Card step (issue #85): a waiver never released a card; a passed or planning-credited goal does. Unchanged. */
    @Test void aCardOfAnUncoveredTargetWaitsForItsOwnPass() {
        Object projection = projection();
        SrsCard ofCovered = new SrsCard("card-a", "front", "back", null, null, List.of("A"));
        SrsCard ofUncovered = new SrsCard("card-z", "front", "back", null, null, List.of("Z"));
        mastery.put("Q", 1.0);
        SrsCardRelease release = ReflectionTestUtils.invokeMethod(service, "cardRelease", LEARNER, projection,
                Map.copyOf(mastery), Set.of());
        assertThat(waived()).contains("A");
        assertThat(release.isReleased(ofCovered)).isFalse();
        assertThat(release.isReleased(ofUncovered)).isFalse();
        mastery.put("Z", 1.0);
        release = ReflectionTestUtils.invokeMethod(service, "cardRelease", LEARNER, projection,
                Map.copyOf(mastery), Set.of());
        assertThat(release.isReleased(ofUncovered)).isTrue();
    }

    private Object projection() {
        return ReflectionTestUtils.invokeMethod(service, "getGoalProjection", "base", learner.getPersonalCurriculum());
    }

    private Set<String> seeds() {
        Object scope = ReflectionTestUtils.invokeMethod(projection(), "learningScope");
        return ReflectionTestUtils.invokeMethod(scope, "seedAtomicGoalIds");
    }

    private CompiledCompletionProfile compiled(String scope) {
        Object projection = projection();
        Map<String, LearningGoal> completionGraph = ReflectionTestUtils.invokeMethod(service, "completionGraph", learner, projection);
        return ReflectionTestUtils.invokeMethod(service, "compileCompletionScope", learner, scope, projection, completionGraph);
    }

    private Set<String> waived() {
        return ReflectionTestUtils.invokeMethod(service, "automaticFrontierWaivers", learner, projection(), Map.copyOf(mastery));
    }

    private static LearningGoal atomic(String id, String... requires) {
        LearningGoal goal = new LearningGoal();
        goal.setId(id);
        goal.setTitle(id);
        goal.setContains(List.of());
        goal.setRequires(List.of(requires));
        return goal;
    }

    /** The atomic goals on offer; the navigation clusters above them are not counted. */
    private List<String> ids(List<FrontierGoal> goals) {
        return goals.stream().map(FrontierGoal::id).filter(id -> graph.get(id).getContains().isEmpty()).toList();
    }
}
