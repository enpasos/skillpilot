package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LandscapeOverviewResponse;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.completion.CompletionApplicationService;
import com.skillpilot.backend.completion.CompletionCanonicalGraphResolver;
import com.skillpilot.backend.completion.CompletionProfileCatalog;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LandscapeFilter;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** Real automatic compilation through public frontier and explicit-learning APIs. */
class AutomaticCompletionFrontierTest {
    private static final String LEARNER = "automatic-frontier-learner";
    private final Map<String, LearningGoal> graph = new LinkedHashMap<>();
    private final Map<String, Double> mastery = new LinkedHashMap<>();
    private final List<String> focus = new ArrayList<>(List.of("ROOT"));
    private Learner learner;
    private SkillLandscape landscape;
    private LearnerService service;
    private MasteryRepository masteryRepository;
    private CompletionApplicationService completion;
    private CompletionCanonicalGraphResolver resolver;
    private DeckResourceService decks;

    @BeforeEach void setUp() {
        // Q -> C -> B -> A. Z and O have no consumers; neither is a final exam. Z is a regular target that no
        // assessment covers, so it must be passed itself (Product Owner, 3 December 2026); O is an orientation.
        graph.put("A", atomic("A"));
        graph.put("B", atomic("B", "A"));
        graph.put("C", atomic("C", "B"));
        graph.put("Q", atomic("Q", "C"));
        graph.get("Q").setNodeKind("exam");
        graph.put("Z", atomic("Z"));
        graph.put("O", atomic("O"));
        graph.get("O").setSemanticKind("orientation");
        LearningGoal middle = atomic("MIDDLE");
        middle.setContains(List.of("A", "Z"));
        graph.put("MIDDLE", middle);
        LearningGoal root = atomic("ROOT");
        root.setContains(List.of("MIDDLE", "B", "C", "Q", "O"));
        graph.put("ROOT", root);

        landscape = new SkillLandscape();
        landscape.setLandscapeId("base");
        landscape.setTitle("Test curriculum");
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
        when(masteryRepository.save(any(Mastery.class))).thenAnswer(call -> {
            Mastery saved = call.getArgument(0);
            mastery.put(saved.getGoalKey(), saved.getValue());
            return saved;
        });
        PlannedGoalRepository planned = mock(PlannedGoalRepository.class);
        when(planned.findByLearner_SkillpilotId(LEARNER)).thenAnswer(call -> focus.stream()
                .map(id -> new PlannedGoal(learner, id)).toList());
        service = new LearnerService(learners, mock(LearnerClientStateRepository.class), masteryRepository, planned,
                landscapes, mock(GoalMappingService.class), decks = mock(DeckResourceService.class),
                new ObjectMapper(), mock(ApplicationEventPublisher.class));
        completion = new CompletionApplicationService(
                new CompletionProfileCatalog(Map.of(), Map.of(), "frontier-generation", true));
        ReflectionTestUtils.setField(service, "completionApplicationService", completion);
        // Exercise the real bounded canonical resolver for both the new
        // acquisition-seed entry point and existing completion graph reads.
        resolver = spy(new CompletionCanonicalGraphResolver(landscapes, new ObjectMapper()));
        ReflectionTestUtils.setField(service, "completionCanonicalGraphResolver", resolver);
    }

    @Test void graphBasisIsScopedToLevel2AndSharedAcrossFocusAndMasteryChangesWithinTransaction() {
        graph.get("O").setTags(List.of("LK"));
        LandscapeFilter gk = new LandscapeFilter();
        gk.setId("GK");
        LandscapeFilter lk = new LandscapeFilter();
        lk.setId("LK");
        landscape.setFilters(List.of(gk, lk));
        learner.setPersonalCurriculum("{\"base\":{\"selected\":true,\"filterId\":\"GK\"}}");
        // Projection memoization is transaction-scoped. Use the same boundary
        // as LearnerProjectionMemoizationTest instead of asserting an obsolete
        // persistent automatic-graph loader call across separate requests.
        TransactionSynchronizationManager.initSynchronization();
        TransactionSynchronizationManager.setActualTransactionActive(true);
        try {
            assertThat(service.getFrontier(LEARNER)).contains("A");
            assertThat(service.getFilteredAtomicGoalIds("base", learner.getPersonalCurriculum(), null, false))
                    .doesNotContain("O");
            focus.clear();
            focus.addAll(List.of("Q", "A"));
            mastery.put("B", 1.0);
            assertThat(ids(service.getRichFrontier(LEARNER))).containsExactly("A");
            assertThat(ids(service.getUncompactedRichFrontierForFocus(LEARNER, List.of("A"))))
                    .containsExactly("A");
            verify(resolver, times(1)).loadForAtomicSeeds(org.mockito.ArgumentMatchers.eq("base"),
                    org.mockito.ArgumentMatchers.anySet(), org.mockito.ArgumentMatchers.anyMap(),
                    org.mockito.ArgumentMatchers.anySet(), org.mockito.ArgumentMatchers.anySet());

            learner.setPersonalCurriculum("{\"base\":{\"selected\":true,\"filterId\":\"LK\"}}");
            assertThat(service.getFrontier(LEARNER)).containsExactly("A");
            assertThat(service.getFilteredAtomicGoalIds("base", learner.getPersonalCurriculum(), null, false))
                    .contains("O");
            verify(resolver).loadForAtomicSeeds(org.mockito.ArgumentMatchers.eq("base"),
                    org.mockito.ArgumentMatchers.argThat(targets -> !targets.contains("O")),
                    org.mockito.ArgumentMatchers.anyMap(),
                    org.mockito.ArgumentMatchers.anySet(), org.mockito.ArgumentMatchers.anySet());
            verify(resolver).loadForAtomicSeeds(org.mockito.ArgumentMatchers.eq("base"),
                    org.mockito.ArgumentMatchers.argThat(targets -> targets.contains("O")),
                    org.mockito.ArgumentMatchers.anyMap(),
                    org.mockito.ArgumentMatchers.anySet(), org.mockito.ArgumentMatchers.anySet());
            learner.setPersonalCurriculum("{\"base\":{\"selected\":true,\"filterId\":\"GK\"}}");
            mastery.clear();
            assertThat(service.getFrontier(LEARNER)).containsExactly("A");
            verify(resolver, times(2)).loadForAtomicSeeds(org.mockito.ArgumentMatchers.eq("base"),
                    org.mockito.ArgumentMatchers.anySet(), org.mockito.ArgumentMatchers.anyMap(),
                    org.mockito.ArgumentMatchers.anySet(), org.mockito.ArgumentMatchers.anySet());
            verify(masteryRepository, never()).save(any());
            verify(masteryRepository, never()).saveAll(any());
        } finally {
            TransactionSynchronizationManager.getSynchronizations().forEach(sync ->
                    sync.afterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK));
            TransactionSynchronizationManager.clearSynchronization();
            TransactionSynchronizationManager.setActualTransactionActive(false);
        }
    }

    /** Z has no consumer but is a regular target no assessment covers: it carries its own demand since 3 December 2026. */
    @Test void unusedGoalsAndOrientationDoNotBlockTheRequiredPreparation() {
        assertThat(service.getFrontier(LEARNER)).contains("A", "Z").doesNotContain("O");
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("A", "Z").doesNotContain("O");
        assertThat(ids(service.getUncompactedRichFrontier(LEARNER))).contains("A", "Z", "O");
        verify(masteryRepository, never()).save(any());
    }

    @Test void masteredIntermediateRetainsTransitivePreparationDemandAndUsesOneMasteryRead() {
        mastery.put("B", 1.0);
        clearInvocations(masteryRepository);
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("A").doesNotContain("B", "C");
        verify(masteryRepository, times(1)).findByLearner_SkillpilotId(LEARNER);
        assertThat(service.getFrontier(LEARNER)).contains("A").doesNotContain("B", "C");
        assertThat(ids(service.getUncompactedRichFrontier(LEARNER))).contains("A").doesNotContain("C");
        mastery.clear();
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("A").doesNotContain("C");
        verify(masteryRepository, never()).save(any());
    }

    @Test void focusDoesNotDiscardConsumersElsewhereInThePersonalCurriculum() {
        focus.clear();
        focus.add("A");
        assertThat(service.getFrontier(LEARNER)).containsExactly("A");
        assertThat(ids(service.getRichFrontier(LEARNER))).containsExactly("A");
        mastery.put("B", 1.0);
        assertThat(service.getFrontier(LEARNER)).containsExactly("A");
        assertThat(ids(service.getRichFrontier(LEARNER))).containsExactly("A");
        assertThat(ids(service.getUncompactedRichFrontierForFocus(LEARNER, List.of("A"))))
                .containsExactly("A");
    }

    @Test void disablingDirectAssessmentOffersRetainsTransitiveRequiredPreparation() {
        learner.setUseAssessmentShortcuts(false);
        mastery.put("B", 1.0);
        assertThat(service.getFrontier(LEARNER)).contains("A", "Z").doesNotContain("C", "O");
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("A", "Z").doesNotContain("C", "O");
    }

    @Test void releasedExamWithoutPreparationRemainsNormallyAvailableWhenShortcutOffersAreOff() {
        learner.setUseAssessmentShortcuts(false);
        LearningGoal exam = graph.get("Q");
        exam.setRequires(List.of());
        ExamData task = new ExamData();
        task.setReviewStatus("released");
        task.setTaskContent("Solve the assessment task.");
        task.setSolutionContent("Assessment solution.");
        ExamData.Scoring scoring = new ExamData.Scoring();
        scoring.setMaxPoints(1.0);
        scoring.setPassingPoints(1.0);
        ExamData.Step step = new ExamData.Step();
        step.setId("answer");
        step.setPoints(1.0);
        step.setDescription("Correct answer");
        scoring.setSteps(List.of(step));
        task.setScoring(scoring);
        exam.setExamData(task);

        // Without its preparation Q covers nothing, so A, B and C are regular targets that must be passed
        // themselves (Product Owner, 3 December 2026); A is available, B and C wait for their prerequisites.
        assertThat(service.getFrontier(LEARNER)).contains("Q", "A").doesNotContain("B", "C");
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("Q", "A").doesNotContain("B", "C");
        service.setActiveGoal(LEARNER, "Q");
        assertThat(learner.getActiveGoalId()).isEqualTo("Q");
        assertThat(mastery).isEmpty();
        verify(masteryRepository, never()).save(any());
    }

    @Test void explicitlyChosenImplicitPreparationRemainsLearnableWithoutWritingMastery() {
        mastery.put("B", 1.0);
        service.setActiveGoal(LEARNER, "A");
        assertThat(learner.getActiveGoalId()).isEqualTo("A");
        assertThat(learner.getLearningState()).isEqualTo(LearningState.TEACHING);
        assertThat(mastery).containsOnlyKeys("B");
        verify(masteryRepository, never()).save(any());
    }

    @Test void explicitMasteryWriteIsNotRejectedBecauseTheGoalWasImplicitlyCompleted() {
        mastery.put("B", 1.0);
        service.setMastery(LEARNER, new MasteryUpdateRequest(Map.of("A", 1.0), "A"));
        assertThat(mastery).containsExactlyInAnyOrderEntriesOf(Map.of("A", 1.0, "B", 1.0));
        verify(masteryRepository, times(1)).save(any(Mastery.class));
    }

    @Test void completedScopeDoesNotLeaveAnUnmasteredNavigationClusterAsRequiredWork() {
        mastery.put("Q", 1.0);
        // The uncovered regular target Z is the only remaining atomic work (Product Owner, 3 December 2026).
        assertThat(atomicIds(service.getRichFrontier(LEARNER))).containsExactly("Z");
        mastery.put("Z", 1.0);
        assertThat(service.getFrontier(LEARNER)).isEmpty();
        assertThat(service.getRichFrontier(LEARNER)).isEmpty();
        assertThat(ids(service.getUncompactedRichFrontier(LEARNER))).contains("A", "O");
        assertThat(mastery).containsOnlyKeys("Q", "Z");
    }

    /**
     * Product Owner, 3 December 2026: a curriculum without assessments and decks is no longer complete without
     * learning. Every regular target must be passed itself; the orientation O stays outside the demand.
     */
    @Test void curriculumWithoutAssessmentsIsCompleteOnlyOnceEveryRegularTargetIsPassed() {
        graph.get("Q").setNodeKind(null);
        assertThat(service.getFrontier(LEARNER)).contains("A", "Z").doesNotContain("B", "C", "Q", "O");
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("A", "Z").doesNotContain("B", "C", "Q", "O");
        var state = service.getCoachLearnerState(LEARNER);
        assertThat(state.goals().scope_completed()).isFalse();
        assertThat(state.goals().scope().mastered_atomic()).isZero();
        assertThat(state.levelCompletion().requiredAssessmentCount()).isZero();
        assertThat(state.levelCompletion().complete()).isFalse();
        // Only the orientation is outside the demand; no regular target is waived.
        assertThat(state.levelCompletion().waivedTargetGoalIds()).containsExactly("O");
        service.setActiveGoal(LEARNER, "A");
        assertThat(learner.getActiveGoalId()).isEqualTo("A");
        assertThat(mastery).isEmpty();
        verify(masteryRepository, never()).save(any());

        List.of("A", "B", "C", "Q", "Z").forEach(id -> mastery.put(id, 1.0));
        assertThat(service.getFrontier(LEARNER)).isEmpty();
        state = service.getCoachLearnerState(LEARNER);
        assertThat(state.goals().scope_completed()).isTrue();
        assertThat(state.levelCompletion().complete()).isTrue();
        assertThat(state.levelCompletion().requiredAssessmentCount()).isZero();
        assertThat(ids(service.getUncompactedRichFrontier(LEARNER))).contains("O");
    }

    @Test void implicitFocusCompletionOffersTheNextScopeWithActualRemainingWork() {
        focus.clear();
        focus.add("A");
        mastery.put("Q", 1.0);
        graph.get("O").setSemanticKind(null);
        graph.get("O").setNodeKind("exam");
        var state = service.getCoachLearnerState(LEARNER);
        assertThat(state.goals().scope_completed()).isTrue();
        assertThat(state.goals().scope().mastered_atomic()).isZero();
        assertThat(state.stateMachine().requiredAction()).isEqualTo("setScope");
        // MIDDLE holds the uncovered regular target Z, which is actual remaining work since 3 December 2026.
        assertThat(ids(state.stateMachine().goalOptions())).contains("ROOT", "MIDDLE");
        assertThat(focus).containsExactly("A");
        assertThat(learner.getActiveGoalId()).isNull();
        mastery.put("Z", 1.0);
        state = service.getCoachLearnerState(LEARNER);
        assertThat(state.stateMachine().requiredAction()).isEqualTo("setScope");
        assertThat(ids(state.stateMachine().goalOptions())).contains("ROOT").doesNotContain("MIDDLE");
        verify(masteryRepository, never()).save(any());
    }

    @Test void masteredIntermediateCannotCompleteFocusOrTriggerWideningWhileItsAssessmentIsOpen() {
        focus.clear();
        focus.add("A");
        mastery.put("B", 1.0);
        var state = service.getCoachLearnerState(LEARNER);
        assertThat(state.goals().scope_completed()).isFalse();
        assertThat(state.stateMachine().requiredAction()).isNotEqualTo("setScope");
        assertThat(ids(state.frontier())).containsExactly("A");
        assertThat(focus).containsExactly("A");
        assertThat(mastery).containsOnlyKeys("B");
        verify(masteryRepository, never()).save(any());
    }

    @Test void implicitCompletionDoesNotOfferLargerScopesWithNoRemainingWork() {
        focus.clear();
        focus.add("A");
        mastery.put("Q", 1.0);
        // Z is a regular target no assessment covers: passed itself, the larger scopes hold no remaining work.
        mastery.put("Z", 1.0);
        var state = service.getCoachLearnerState(LEARNER);
        assertThat(state.goals().scope_completed()).isTrue();
        assertThat(state.stateMachine().goalOptions()).isEmpty();
        assertThat(state.stateMachine().requiredAction()).isNotEqualTo("setScope");
        assertThat(mastery).containsOnlyKeys("Q", "Z");
        verify(masteryRepository, never()).save(any());
    }

    @Test void unavailableAutomaticInputsDoNotInventRequiredWorkOrBlockRawAvailability() {
        ReflectionTestUtils.setField(completion.catalog(), "available", false);
        assertThat(service.getFrontier(LEARNER)).isEmpty();
        assertThat(service.getRichFrontier(LEARNER)).isEmpty();
        assertThat(service.getUncompactedRichFrontier(LEARNER)).isNotEmpty();
        verify(masteryRepository, never()).save(any());
    }

    /**
     * A deck the runtime cannot resolve (3 December 2026): the deck goal D is not passed in the frontier's
     * demand, whatever its stored result says, so its preparation P stays demanded. On b823b2fbec the strict
     * card input made the whole demand unknown (empty frontier); with the tolerant read of 7e09666d0a the stale
     * stored pass waived P.
     */
    @Test void staleStoredPassOfAnUnresolvableDeckKeepsItsPreparationDemanded() {
        addUnresolvableDeckWithPreparation();
        mastery.put("D", 1.0);
        assertThat(service.getFrontier(LEARNER)).contains("A", "P", "Z").doesNotContain("D", "O");
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("A", "P", "Z").doesNotContain("D", "O");
        verify(decks, org.mockito.Mockito.atLeastOnce()).resolveDeckResource(org.mockito.ArgumentMatchers.eq("D"), anyString());
        verify(masteryRepository, never()).save(any());
    }

    /** The goal of an unresolvable deck is no work on offer: it cannot be practised or checked. */
    @Test void unresolvableDeckGoalIsNotOfferedOnceItsPreparationIsPassed() {
        addUnresolvableDeckWithPreparation();
        mastery.put("P", 1.0);
        assertThat(service.getFrontier(LEARNER)).contains("A").doesNotContain("D", "P");
        assertThat(ids(service.getRichFrontier(LEARNER))).contains("A").doesNotContain("D", "P");
        assertThat(ids(service.getUncompactedRichFrontier(LEARNER))).doesNotContain("D");
    }

    @Test void staleStoredPassOfAnUnresolvableDeckCompletesNoFocusAndOffersNoWidening() {
        addUnresolvableDeckWithPreparation();
        mastery.put("P", 1.0);
        mastery.put("D", 1.0);
        focus.clear();
        focus.add("D");
        var state = service.getCoachLearnerState(LEARNER);
        assertThat(state.goals().scope_completed()).isFalse();
        assertThat(state.stateMachine().requiredAction()).isNotEqualTo("setScope");
        assertThat(ids(state.stateMachine().goalOptions())).doesNotContain("ROOT", "MIDDLE");
        assertThat(focus).containsExactly("D");
        verify(masteryRepository, never()).save(any());
    }

    @Test void failedCardStateQueryKeepsTheRequiredFrontierUnknown() {
        addUnresolvableDeckWithPreparation();
        SrsCardStateStore cards = mock(SrsCardStateStore.class);
        when(cards.summaries(anyString(), any())).thenThrow(new IllegalStateException("synthetic card-state outage"));
        ReflectionTestUtils.setField(service, "cardStateStore", cards);
        assertThat(service.getFrontier(LEARNER)).isEmpty();
        assertThat(service.getRichFrontier(LEARNER)).isEmpty();
        assertThat(service.getUncompactedRichFrontier(LEARNER)).isNotEmpty();
        verify(masteryRepository, never()).save(any());
    }

    @Test void catalogOutageWithAutoPilotActivatesNothingOnACockpitRead() {
        learner.setAutoPilot(true);
        ReflectionTestUtils.setField(completion.catalog(), "available", false);
        long revision = learner.getCoachStateRevision();
        var state = service.getLearnerState(LEARNER);
        assertThat(learner.getActiveGoalId()).isNull();
        assertThat(state.frontier()).isEmpty();
        assertThat(learner.getLearningState()).isEqualTo(LearningState.FRONTIER);
        assertThat(learner.getCoachStateRevision()).isEqualTo(revision);
        verify(masteryRepository, never()).save(any());
        // Control: with the calculation available the same read lets AutoPilot choose.
        ReflectionTestUtils.setField(completion.catalog(), "available", true);
        service.getLearnerState(LEARNER);
        assertThat(learner.getActiveGoalId()).isEqualTo("A");
    }

    private void addUnresolvableDeckWithPreparation() {
        graph.put("P", atomic("P"));
        LearningGoal deck = atomic("D", "P");
        // Shaped like the catalog's deck goals: node kind memory, memorization tag and a deck reference.
        deck.setNodeKind("memory");
        deck.setTags(List.of("memorization"));
        deck.setExtendedData(new LinkedHashMap<>(Map.of("vocabularySource",
                "curricula/DE/Gymnasium/memory-decks/unresolvable_fixture_deck.json")));
        graph.put("D", deck);
        List<String> children = new ArrayList<>(graph.get("ROOT").getContains());
        children.addAll(List.of("P", "D"));
        graph.get("ROOT").setContains(children);
        landscape.setGoals(List.copyOf(graph.values()));
    }

    private static LearningGoal atomic(String id, String... requires) {
        LearningGoal goal = new LearningGoal();
        goal.setId(id);
        goal.setTitle(id);
        goal.setContains(List.of());
        goal.setRequires(List.of(requires));
        return goal;
    }

    private static List<String> ids(List<FrontierGoal> goals) {
        return goals.stream().map(FrontierGoal::id).toList();
    }

    private List<String> atomicIds(List<FrontierGoal> goals) {
        return goals.stream().map(FrontierGoal::id).filter(id -> graph.get(id).getContains().isEmpty()).toList();
    }
}
