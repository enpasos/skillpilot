package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Deque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.Objects;
import java.util.stream.Collectors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.context.ApplicationEventPublisher;

public class LearnerFrontierInvariantTest {

    private static final String LEARNER_ID = "test-learner";
    private static final String CURRICULUM_ID = "frontier-invariant-overview";
    private static final String MATH_LANDSCAPE_ID = "frontier-invariant-math";
    private static final String MATH_ROOT_ID = "math-root";
    private static final String Q22_CLUSTER_ID = "vector-scope";
    private static final String Q22_VECTORS_ID = "vectors";
    private static final String ORIENTATION_ID = "orientation";
    private static final String POLYNOMIAL_BASICS_ID = "polynomial-basics";
    private static final String SYMMETRY_ID = "symmetry";
    private static final String FILTER_ID = "LK";

    @TempDir
    static Path fixtureDirectory;

    private static ObjectMapper objectMapper;
    private static LandscapeService landscapeService;
    private static GoalMappingService goalMappingService;

    private LearnerService learnerService;
    private LearnerRepository learnerRepository;
    private LearnerClientStateRepository learnerClientStateRepository;
    private MasteryRepository masteryRepository;
    private PlannedGoalRepository plannedGoalRepository;
    private DeckResourceService deckResourceService;
    private ApplicationEventPublisher eventPublisher;
    private Learner learner;

    @BeforeAll
    static void initLandscapeService() throws Exception {
        objectMapper = new ObjectMapper();
        // Exercise the real active-file loader without reviving retired Hessen
        // source landscapes. The historical learner export has a separate HTTP
        // read/export regression in LearnerControllerIntegrationTest.
        writeActiveFixture();
        LandscapeProperties properties = new LandscapeProperties();
        properties.setDirectory(fixtureDirectory.toString());
        landscapeService = new LandscapeService(properties, objectMapper);
        goalMappingService = new GoalMappingService(properties, objectMapper);

        assertThat(landscapeService.getClosure(CURRICULUM_ID))
                .extracting(SkillLandscape::getLandscapeId)
                .containsExactlyInAnyOrder(CURRICULUM_ID, MATH_LANDSCAPE_ID);
        assertThat(getFilteredGoals(CURRICULUM_ID, buildPersonalConfigJson()))
                .containsKeys(Q22_CLUSTER_ID, Q22_VECTORS_ID, MATH_ROOT_ID,
                        ORIENTATION_ID, POLYNOMIAL_BASICS_ID, SYMMETRY_ID);
    }

    @AfterAll
    static void releaseLandscapeServices() {
        landscapeService = null;
        goalMappingService = null;
        objectMapper = null;
    }

    @BeforeEach
    void setUp() throws Exception {
        learnerRepository = mock(LearnerRepository.class);
        learnerClientStateRepository = mock(LearnerClientStateRepository.class);
        masteryRepository = mock(MasteryRepository.class);
        plannedGoalRepository = mock(PlannedGoalRepository.class);
        deckResourceService = mock(DeckResourceService.class);
        eventPublisher = mock(ApplicationEventPublisher.class);

        learnerService = new LearnerService(
                learnerRepository,
                learnerClientStateRepository,
                masteryRepository,
                plannedGoalRepository,
                landscapeService,
                goalMappingService,
                deckResourceService,
                objectMapper,
                eventPublisher);

        learner = new Learner();
        learner.setSkillpilotId(LEARNER_ID);
        learner.setSelectedCurriculum(CURRICULUM_ID);
        learner.setLearningState(LearningState.FRONTIER);
        learner.setAutoPilot(false);
        learner.setPersonalCurriculum(buildPersonalConfigJson());

        when(learnerRepository.findById(LEARNER_ID)).thenReturn(Optional.of(learner));
        when(learnerRepository.findBySkillpilotIdForUpdate(LEARNER_ID)).thenReturn(Optional.of(learner));
        when(learnerRepository.existsById(LEARNER_ID)).thenReturn(true);
        when(learnerRepository.save(any(Learner.class))).thenAnswer(i -> i.getArguments()[0]);
    }

    @Test
    void frontierIncludesAtomicInQ22Scope() {
        setPlannedGoals(Q22_CLUSTER_ID);
        setMastery(Collections.emptyMap());

        List<FrontierGoal> frontier = learnerService.getRichFrontier(LEARNER_ID);

        assertThat(frontier)
                .anyMatch(goal -> Q22_VECTORS_ID.equals(goal.id()) && "atomic".equals(goal.type()));
    }

    @Test
    void frontierMatchesReferenceForQ22Scope() throws Exception {
        setPlannedGoals(Q22_CLUSTER_ID);

        for (Map<String, Double> mastery : buildMasteryScenarios()) {
            setMastery(mastery);
            List<FrontierGoal> frontier = learnerService.getRichFrontier(LEARNER_ID);
            Set<String> actual = frontier.stream().map(FrontierGoal::id).collect(Collectors.toSet());

            Set<String> expected = computeReferenceFrontier(mastery, List.of(Q22_CLUSTER_ID));

            assertThat(expected).as("nonempty independent frontier for mastery %s", mastery).isNotEmpty();
            if (mastery.isEmpty()) {
                assertThat(frontier).hasSize(20).allMatch(goal -> "atomic".equals(goal.type()));
                assertThat(learnerService.getUncompactedRichFrontier(LEARNER_ID)).hasSizeGreaterThan(20);
            }
            assertThat(actual).containsExactlyInAnyOrderElementsOf(expected);
        }
    }

    @Test
    void stateMachineGoalOptionsRemainAtomicWhenPossible() {
        setPlannedGoals(Q22_CLUSTER_ID);
        setMastery(Collections.emptyMap());

        var state = learnerService.getLearnerState(LEARNER_ID);

        assertThat(state.stateMachine().requiredAction()).isEqualTo("setActiveGoal");
        assertThat(state.stateMachine().goalOptions())
                .isNotEmpty()
                .allMatch(goal -> "atomic".equals(goal.type()));
    }

    @Test
    void autoPilotLocksFirstAtomicFrontierGoalServerSide() throws Exception {
        learner.setAutoPilot(true);
        setPlannedGoals(Q22_CLUSTER_ID);
        setMastery(Collections.emptyMap());

        var state = learnerService.getLearnerState(LEARNER_ID);

        assertThat(state.activeGoal()).isNotNull();
        assertThat(expectedAtomicFrontier(Collections.emptyMap(), List.of(Q22_CLUSTER_ID)))
                .contains(state.activeGoal().id());
        assertThat(state.activeGoal().id()).isEqualTo(learner.getActiveGoalId());
        assertThat(state.stateMachine().requiredAction()).isEqualTo("teachActiveGoal");
        assertThat(state.stateMachine().activeGoal()).isNotNull();
        assertThat(state.stateMachine().activeGoal().id()).isEqualTo(state.activeGoal().id());
        assertThat(state.stateMachine().goalOptions())
                .hasSize(1)
                .first()
                .extracting(FrontierGoal::id)
                .isEqualTo(state.activeGoal().id());
    }

    /**
     * The coach read that asks carries, without activating it, the goal the Cockpit read then activates (4 December
     * 2026); a read that does not ask, the Cockpit read and a read with AutoPilot off carry none.
     */
    @Test
    void coachReadCarriesTheGoalTheCockpitReadActivates() throws Exception {
        learner.setAutoPilot(false);
        setPlannedGoals(Q22_CLUSTER_ID);
        setMastery(Collections.emptyMap());
        assertThat(askingCoachState().autopilotChoiceGoalId()).isNull();

        learner.setAutoPilot(true);
        assertThat(learnerService.getCoachLearnerState(LEARNER_ID).autopilotChoiceGoalId()).as("a read that does not ask")
                .isNull();
        long revisionBeforeRead = learner.getCoachStateRevision();
        var coachState = askingCoachState();
        assertThat(coachState.autopilotChoiceGoalId()).isNotNull();
        assertThat(coachState.activeGoal()).isNull();
        assertThat(learner.getActiveGoalId()).isNull();
        assertThat(learner.getCoachStateRevision()).isEqualTo(revisionBeforeRead);

        var cockpitState = learnerService.getLearnerState(LEARNER_ID);
        assertThat(cockpitState.activeGoal()).isNotNull();
        assertThat(cockpitState.activeGoal().id()).isEqualTo(coachState.autopilotChoiceGoalId());
        assertThat(cockpitState.autopilotChoiceGoalId()).isNull();
        assertThat(askingCoachState().autopilotChoiceGoalId()).as("a goal in progress").isNull();
    }

    private com.skillpilot.backend.api.UnifiedLearnerStateResponse askingCoachState() {
        return CoachAutopilotChoiceRequest.asking(() -> learnerService.getCoachLearnerState(LEARNER_ID));
    }

    /** With every goal of the focus passed the frontier is empty: no choice, and the Cockpit read starts nothing. */
    @Test
    void coachReadWithAnEmptyFrontierCarriesNoChoice() throws Exception {
        learner.setAutoPilot(true);
        setPlannedGoals("analysis-scope");
        setMastery(Map.of(ORIENTATION_ID, 1.0, POLYNOMIAL_BASICS_ID, 1.0, SYMMETRY_ID, 1.0));

        var coachState = askingCoachState();
        assertThat(coachState.frontier()).noneMatch(goal -> "atomic".equals(goal.type()));
        assertThat(coachState.autopilotChoiceGoalId()).isNull();
        assertThat(learnerService.getLearnerState(LEARNER_ID).activeGoal()).isNull();
    }

    @Test
    void coachReadProjectionDoesNotActivateAutopilotOrAdvanceRevision() throws Exception {
        learner.setAutoPilot(true);
        setPlannedGoals(Q22_CLUSTER_ID);
        setMastery(Collections.emptyMap());
        long revisionBeforeRead = learner.getCoachStateRevision();

        var coachState = learnerService.getCoachLearnerState(LEARNER_ID);

        assertThat(coachState.activeGoal()).isNull();
        assertThat(learner.getActiveGoalId()).isNull();
        assertThat(learner.getCoachStateRevision()).isEqualTo(revisionBeforeRead);

        var cockpitState = learnerService.getLearnerState(LEARNER_ID);
        assertThat(cockpitState.activeGoal()).isNotNull();
        assertThat(expectedAtomicFrontier(Collections.emptyMap(), List.of(Q22_CLUSTER_ID)))
                .contains(cockpitState.activeGoal().id());
        assertThat(learner.getCoachStateRevision()).isEqualTo(revisionBeforeRead + 1L);
    }

    @Test
    void frontierRetainsTransitiveDemandWithMasteredIntermediate() throws Exception {
        Snapshot snapshot = partiallyMasteredSnapshot();

        learner.setSelectedCurriculum(snapshot.selectedCurriculum());
        learner.setPersonalCurriculum(snapshot.personalCurriculum());

        setPlannedGoals(snapshot.plannedGoals());
        setMastery(snapshot.mastery());

        List<FrontierGoal> frontier = learnerService.getRichFrontier(LEARNER_ID);
        Set<String> actual = frontier.stream().map(FrontierGoal::id).collect(Collectors.toSet());

        Set<String> expected = computeReferenceFrontier(
                snapshot.selectedCurriculum(),
                snapshot.personalCurriculum(),
                snapshot.mastery(),
                snapshot.plannedGoals());

        // A persisted intermediate retains the successor's transitive demand.
        // Symmetry -> polynomial basics -> orientation, with only the
        // intermediate mastered. The graph traversal must not stop there.
        String symmetry = SYMMETRY_ID;
        String polynomialBasics = POLYNOMIAL_BASICS_ID;
        String orientation = ORIENTATION_ID;
        Map<String, LearningGoal> filteredGoals = getFilteredGoals(snapshot.selectedCurriculum(),
                snapshot.personalCurriculum());
        assertThat(filteredGoals.get(symmetry).getRequires()).contains(polynomialBasics);
        assertThat(filteredGoals.get(polynomialBasics).getRequires()).contains(orientation);
        assertThat(snapshot.mastery().getOrDefault(symmetry, 0.0)).isZero();
        assertThat(snapshot.mastery()).containsEntry(polynomialBasics, 1.0);
        assertThat(snapshot.mastery().getOrDefault(orientation, 0.0)).isZero();
        assertThat(actual).contains(orientation).doesNotContain(symmetry);
        assertThat(actual).containsExactlyInAnyOrderElementsOf(expected);

        Set<String> expectedAtomic = expected.stream()
                .map(filteredGoals::get)
                .filter(Objects::nonNull)
                .filter(goal -> goal.getContains() == null || goal.getContains().isEmpty())
                .map(LearningGoal::getId)
                .collect(Collectors.toSet());

        assertThat(expectedAtomic).isNotEmpty();
        var state = learnerService.getLearnerState(LEARNER_ID);
        assertThat(state.stateMachine().requiredAction()).isEqualTo("setActiveGoal");
        assertThat(state.stateMachine().goalOptions()).isNotEmpty()
                .allMatch(goal -> "atomic".equals(goal.type()));
        Set<String> optionIds = state.stateMachine().goalOptions().stream()
                .map(FrontierGoal::id)
                .collect(Collectors.toSet());
        assertThat(optionIds).isSubsetOf(expectedAtomic);
    }

    @Test
    void snapshotHasAtomicFrontierWhenAtomicUnmasteredExists() throws Exception {
        Snapshot snapshot = partiallyMasteredSnapshot();

        learner.setSelectedCurriculum(snapshot.selectedCurriculum());
        learner.setPersonalCurriculum(snapshot.personalCurriculum());

        setPlannedGoals(snapshot.plannedGoals());
        setMastery(snapshot.mastery());

        Map<String, LearningGoal> filteredGoals = getFilteredGoals(snapshot.selectedCurriculum(),
                snapshot.personalCurriculum());
        Map<String, LearningGoal> structuralGoals = getFilteredGoals(snapshot.selectedCurriculum(), "{}");
        Set<String> scope = computeScope(snapshot.plannedGoals(), structuralGoals);

        boolean hasUnmasteredAtomic = filteredGoals.values().stream()
                .filter(goal -> goal.getContains() == null || goal.getContains().isEmpty())
                .filter(goal -> scope.contains(goal.getId()))
                .anyMatch(goal -> snapshot.mastery().getOrDefault(goal.getId(), 0.0) < 0.9);

        assertThat(hasUnmasteredAtomic).isTrue();

        List<FrontierGoal> frontier = learnerService.getRichFrontier(LEARNER_ID);

        assertThat(frontier).anyMatch(goal -> "atomic".equals(goal.type()));
    }

    private void setPlannedGoals(String... ids) {
        List<PlannedGoal> planned = Arrays.stream(ids)
                .map(id -> new PlannedGoal(learner, id))
                .toList();
        when(plannedGoalRepository.findByLearner_SkillpilotId(LEARNER_ID)).thenReturn(planned);
    }

    private void setPlannedGoals(List<String> ids) {
        setPlannedGoals(ids.toArray(new String[0]));
    }

    private void setMastery(Map<String, Double> mastery) {
        List<Mastery> entries = mastery.entrySet().stream()
                .map(entry -> new Mastery(learner, entry.getKey(), entry.getValue()))
                .toList();
        when(masteryRepository.findByLearner_SkillpilotId(LEARNER_ID)).thenReturn(entries);
    }

    private static String buildPersonalConfigJson() throws Exception {
        Map<String, Object> overviewConfig = new HashMap<>();
        overviewConfig.put("selected", true);
        overviewConfig.put("filterId", FILTER_ID);

        Map<String, Object> mathConfig = new HashMap<>();
        mathConfig.put("selected", true);
        mathConfig.put("filterId", FILTER_ID);

        Map<String, Map<String, Object>> config = new HashMap<>();
        config.put(CURRICULUM_ID, overviewConfig);
        config.put(MATH_LANDSCAPE_ID, mathConfig);

        return objectMapper.writeValueAsString(config);
    }

    private static void writeActiveFixture() throws Exception {
        Files.writeString(fixtureDirectory.resolve("overview.json"), """
                {"landscapeId":"frontier-invariant-overview","title":"Active frontier contract",
                 "goals":[{"id":"overview","title":"Overview","type":"cluster",
                 "contains":["math-root"]}]}
                """);

        List<String> vectorChildren = new ArrayList<>(List.of(Q22_VECTORS_ID, "scaled-vectors"));
        List<LearningGoal> goals = new ArrayList<>();
        goals.add(fixtureGoal(MATH_ROOT_ID, List.of(Q22_CLUSTER_ID, "analysis-scope"), List.of()));
        goals.add(fixtureGoal(Q22_CLUSTER_ID, vectorChildren, List.of()));
        goals.add(fixtureGoal(Q22_VECTORS_ID, List.of(), List.of()));
        goals.add(fixtureGoal("scaled-vectors", List.of(), List.of(Q22_VECTORS_ID)));
        // Keep the former real-export suite's >20 frontier compaction coverage.
        for (int i = 1; i <= 24; i++) {
            String id = "independent-vector-skill-" + i;
            vectorChildren.add(id);
            goals.add(fixtureGoal(id, List.of(), List.of()));
        }
        goals.add(fixtureGoal("analysis-scope", List.of(ORIENTATION_ID, POLYNOMIAL_BASICS_ID, SYMMETRY_ID), List.of()));
        goals.add(fixtureGoal(ORIENTATION_ID, List.of(), List.of()));
        goals.add(fixtureGoal(POLYNOMIAL_BASICS_ID, List.of(), List.of(ORIENTATION_ID)));
        goals.add(fixtureGoal(SYMMETRY_ID, List.of(), List.of(POLYNOMIAL_BASICS_ID)));
        objectMapper.writeValue(fixtureDirectory.resolve("mathematics.json").toFile(), Map.of(
                "landscapeId", MATH_LANDSCAPE_ID, "title", "Active mathematics contract", "goals", goals));
    }

    private static LearningGoal fixtureGoal(String id, List<String> contains, List<String> requires) {
        LearningGoal goal = new LearningGoal();
        goal.setId(id);
        goal.setTitle(id);
        goal.setType(contains.isEmpty() ? "atomic" : "cluster");
        goal.setContains(contains);
        goal.setRequires(requires);
        goal.setTags(List.of(FILTER_ID));
        return goal;
    }

    private static Snapshot partiallyMasteredSnapshot() throws Exception {
        return new Snapshot(CURRICULUM_ID, buildPersonalConfigJson(), List.of("analysis-scope"),
                Map.of(POLYNOMIAL_BASICS_ID, 1.0));
    }

    private static Set<String> expectedAtomicFrontier(Map<String, Double> mastery, List<String> plannedIds)
            throws Exception {
        Map<String, LearningGoal> goals = getFilteredGoals(CURRICULUM_ID, buildPersonalConfigJson());
        return computeReferenceFrontier(mastery, plannedIds).stream()
                .filter(id -> goals.get(id).getContains() == null || goals.get(id).getContains().isEmpty())
                .collect(Collectors.toSet());
    }

    private static List<Map<String, Double>> buildMasteryScenarios() throws Exception {
        List<Map<String, Double>> scenarios = new ArrayList<>();

        scenarios.add(Collections.emptyMap());

        Map<String, Double> oneMastered = new HashMap<>();
        oneMastered.put(Q22_VECTORS_ID, 1.0);
        scenarios.add(oneMastered);

        Map<String, Double> nearlyAll = new HashMap<>();
        Map<String, LearningGoal> filteredGoals = getFilteredGoals(CURRICULUM_ID, buildPersonalConfigJson());
        Map<String, LearningGoal> structuralGoals = getFilteredGoals(CURRICULUM_ID, "{}");
        Set<String> scope = computeScope(List.of(Q22_CLUSTER_ID), structuralGoals);
        for (String id : scope) {
            LearningGoal g = filteredGoals.get(id);
            if (g != null && (g.getContains() == null || g.getContains().isEmpty())) {
                nearlyAll.put(id, 1.0);
            }
        }
        nearlyAll.put(Q22_VECTORS_ID, 0.0); // keep one atomic unmastered
        scenarios.add(nearlyAll);

        return scenarios;
    }

    private static Set<String> computeReferenceFrontier(Map<String, Double> masteryMap, List<String> plannedIds)
            throws Exception {
        return computeReferenceFrontier(CURRICULUM_ID, buildPersonalConfigJson(), masteryMap, plannedIds);
    }

    private static Set<String> computeReferenceFrontier(String curriculumId, String personalCurriculumJson,
            Map<String, Double> masteryMap, List<String> plannedIds) throws Exception {
        Map<String, LearningGoal> filteredGoals = getFilteredGoals(curriculumId, personalCurriculumJson);
        Map<String, LearningGoal> structuralGoals = getFilteredGoals(curriculumId, "{}");

        Map<String, List<String>> effectiveRequires = computeEffectiveRequires(structuralGoals);
        Map<String, Double> effectiveMastery = computeEffectiveMastery(filteredGoals, masteryMap);
        Set<String> scope = computeScope(plannedIds, structuralGoals);

        // Independent reference: expand required clusters on the unfiltered
        // graph and follow every atomic requirement before restricting endpoints.
        // Neither mastery nor visibility participates in this graph traversal.
        Map<String, Set<String>> reachablePrerequisites = new LinkedHashMap<>();
        for (LearningGoal goal : filteredGoals.values()) {
            Set<String> prerequisites = new LinkedHashSet<>();
            Set<String> visited = new HashSet<>();
            Deque<String> pending = new ArrayDeque<>(effectiveRequires.getOrDefault(goal.getId(), List.of()));
            while (!pending.isEmpty()) {
                String ref = pending.removeFirst();
                String id = resolveGoalRef(ref, structuralGoals);
                if (id == null) throw new AssertionError("Unknown authored reference: " + ref);
                if (!visited.add(id)) continue;
                LearningGoal required = structuralGoals.get(id);
                if (required.getContains() != null && !required.getContains().isEmpty()) {
                    pending.addAll(required.getContains());
                } else {
                    prerequisites.add(id);
                }
                pending.addAll(effectiveRequires.getOrDefault(id, List.of()));
            }
            reachablePrerequisites.put(goal.getId(), prerequisites);
        }
        List<String> frontier = new ArrayList<>();
        for (LearningGoal goal : filteredGoals.values()) {
            if (!plannedIds.isEmpty() && !scope.contains(goal.getId())) {
                continue;
            }

            Double currentMastery = effectiveMastery.getOrDefault(goal.getId(), 0.0);
            if (currentMastery >= 0.9) {
                continue;
            }

            boolean prerequisitesMet = true;
            Set<String> requires = reachablePrerequisites.get(goal.getId());
            if (requires != null) {
                for (String reqId : requires) {
                    if (!filteredGoals.containsKey(reqId) || !plannedIds.isEmpty() && !scope.contains(reqId)) continue;
                    if (masteryMap.getOrDefault(reqId, 0.0) < 0.9) {
                        prerequisitesMet = false;
                        break;
                    }
                }
            }

            if (prerequisitesMet) {
                frontier.add(goal.getId());
            }
        }

        if (frontier.size() > 20) {
            List<String> atomic = frontier.stream()
                    .filter(id -> {
                        LearningGoal goal = filteredGoals.get(id);
                        return goal != null && (goal.getContains() == null || goal.getContains().isEmpty());
                    })
                    .toList();
            if (!atomic.isEmpty()) {
                List<String> compactedAtomic = compactAtomicFrontierAcrossPlannedScopes(atomic, plannedIds, structuralGoals);
                if (!compactedAtomic.isEmpty()) {
                    return new LinkedHashSet<>(compactedAtomic);
                }
                return new LinkedHashSet<>(atomic.subList(0, Math.min(atomic.size(), 20)));
            }

            List<String> clusters = frontier.stream()
                    .filter(id -> {
                        LearningGoal goal = filteredGoals.get(id);
                        return goal != null && goal.getContains() != null && !goal.getContains().isEmpty();
                    })
                    .limit(20)
                    .toList();
            if (!clusters.isEmpty()) {
                return new LinkedHashSet<>(clusters);
            }

            return new LinkedHashSet<>(frontier.subList(0, Math.min(frontier.size(), 20)));
        }

        return new LinkedHashSet<>(frontier);
    }

    private static List<String> compactAtomicFrontierAcrossPlannedScopes(
            List<String> atomicFrontier,
            List<String> plannedIds,
            Map<String, LearningGoal> structuralGoals) {
        if (atomicFrontier == null || atomicFrontier.isEmpty()) {
            return Collections.emptyList();
        }
        if (plannedIds == null || plannedIds.size() <= 1 || structuralGoals == null || structuralGoals.isEmpty()) {
            return Collections.emptyList();
        }

        List<Deque<String>> buckets = new ArrayList<>();
        for (String plannedId : plannedIds) {
            if (plannedId == null || plannedId.isBlank() || !structuralGoals.containsKey(plannedId)) {
                continue;
            }
            Deque<String> bucket = buildSeededAtomicBucketForPlannedId(plannedId, atomicFrontier, structuralGoals);
            if (!bucket.isEmpty()) {
                buckets.add(bucket);
            }
        }

        if (buckets.size() <= 1) {
            return Collections.emptyList();
        }

        int[] quotas = allocateAtomicCompactionQuotas(buckets, 20);
        int[] consumedPerBucket = new int[buckets.size()];
        List<String> compacted = new ArrayList<>(20);
        Set<String> seen = new LinkedHashSet<>();

        while (compacted.size() < 20) {
            boolean addedInRound = false;
            for (int bucketIndex = 0; bucketIndex < buckets.size(); bucketIndex++) {
                if (consumedPerBucket[bucketIndex] >= quotas[bucketIndex]) {
                    continue;
                }
                Deque<String> bucket = buckets.get(bucketIndex);
                while (!bucket.isEmpty()) {
                    String next = bucket.removeFirst();
                    if (!seen.add(next)) {
                        continue;
                    }
                    compacted.add(next);
                    consumedPerBucket[bucketIndex]++;
                    addedInRound = true;
                    break;
                }
                if (compacted.size() >= 20) {
                    break;
                }
            }
            if (!addedInRound) {
                break;
            }
        }

        if (compacted.size() >= 20) {
            return compacted;
        }

        for (String id : atomicFrontier) {
            if (!seen.add(id)) {
                continue;
            }
            compacted.add(id);
            if (compacted.size() >= 20) {
                break;
            }
        }

        return compacted;
    }

    private static Deque<String> buildSeededAtomicBucketForPlannedId(
            String plannedId,
            List<String> atomicFrontier,
            Map<String, LearningGoal> structuralGoals) {
        Set<String> localScope = computeScope(List.of(plannedId), structuralGoals);
        Deque<String> rawBucket = buildAtomicBucketForScope(localScope, atomicFrontier);
        if (rawBucket.isEmpty()) {
            return rawBucket;
        }

        LearningGoal plannedGoal = structuralGoals.get(plannedId);
        if (plannedGoal == null || plannedGoal.getContains() == null || plannedGoal.getContains().isEmpty()) {
            return rawBucket;
        }

        List<String> rawOrder = new ArrayList<>(rawBucket);
        LinkedHashSet<String> seededIds = new LinkedHashSet<>();
        for (String childRef : plannedGoal.getContains()) {
            String childId = resolveGoalRef(childRef, structuralGoals);
            if (childId == null) {
                continue;
            }
            Set<String> childScope = computeScope(List.of(childId), structuralGoals);
            for (String id : rawOrder) {
                if (childScope.contains(id)) {
                    seededIds.add(id);
                    break;
                }
            }
        }

        for (String childRef : plannedGoal.getContains()) {
            String childId = resolveGoalRef(childRef, structuralGoals);
            if (childId == null) {
                continue;
            }
            Set<String> childScope = computeScope(List.of(childId), structuralGoals);
            seedPrioritySkillGoal(rawOrder, childScope, structuralGoals, seededIds, true);
            seedPrioritySkillGoal(rawOrder, childScope, structuralGoals, seededIds, false);
        }

        if (seededIds.isEmpty()) {
            return rawBucket;
        }

        Deque<String> seededBucket = new ArrayDeque<>();
        Set<String> seen = new LinkedHashSet<>();
        for (String id : seededIds) {
            if (seen.add(id)) {
                seededBucket.addLast(id);
            }
        }
        for (String id : rawOrder) {
            if (seen.add(id)) {
                seededBucket.addLast(id);
            }
        }
        return seededBucket;
    }

    private static void seedPrioritySkillGoal(
            List<String> rawOrder,
            Set<String> childScope,
            Map<String, LearningGoal> structuralGoals,
            LinkedHashSet<String> seededIds,
            boolean productiveFirst) {
        for (String id : rawOrder) {
            if (!childScope.contains(id)) {
                continue;
            }
            LearningGoal goal = structuralGoals.get(id);
            if (matchesPrioritySkillSeed(goal, productiveFirst)) {
                seededIds.add(id);
                return;
            }
        }
    }

    private static boolean matchesPrioritySkillSeed(LearningGoal goal, boolean productiveFirst) {
        if (goal == null || goal.getTags() == null || goal.getTags().isEmpty()) {
            return false;
        }
        if (productiveFirst) {
            return goal.getTags().contains("skill:mediation")
                    || goal.getTags().contains("skill:writing")
                    || goal.getTags().contains("skill:schreiben");
        }
        return goal.getTags().contains("skill:intercultural");
    }

    private static Deque<String> buildAtomicBucketForScope(Set<String> scope, List<String> atomicFrontier) {
        Deque<String> bucket = new ArrayDeque<>();
        if (scope == null || scope.isEmpty() || atomicFrontier == null || atomicFrontier.isEmpty()) {
            return bucket;
        }
        for (String id : atomicFrontier) {
            if (scope.contains(id)) {
                bucket.addLast(id);
            }
        }
        return bucket;
    }

    private static int[] allocateAtomicCompactionQuotas(List<Deque<String>> buckets, int limit) {
        int[] quotas = new int[buckets.size()];
        if (buckets.isEmpty() || limit <= 0) {
            return quotas;
        }

        int totalSize = buckets.stream().mapToInt(Deque::size).sum();
        if (totalSize <= limit) {
            for (int i = 0; i < buckets.size(); i++) {
                quotas[i] = buckets.get(i).size();
            }
            return quotas;
        }

        int preferredBasePerBucket = buckets.size() <= 2 ? 5 : 4;
        int basePerBucket = Math.max(1, Math.min(preferredBasePerBucket, limit / buckets.size()));
        double[] remainders = new double[buckets.size()];
        int assigned = 0;
        int totalRemainingCapacity = 0;
        for (int i = 0; i < buckets.size(); i++) {
            int bucketSize = buckets.get(i).size();
            if (bucketSize <= 0) {
                continue;
            }
            int quota = Math.min(basePerBucket, bucketSize);
            quotas[i] = quota;
            assigned += quota;
            totalRemainingCapacity += Math.max(0, bucketSize - quota);
        }

        if (assigned >= limit || totalRemainingCapacity <= 0) {
            while (assigned > limit) {
                int bestIndex = -1;
                for (int i = 0; i < quotas.length; i++) {
                    if (quotas[i] <= 1) {
                        continue;
                    }
                    if (bestIndex < 0 || quotas[i] > quotas[bestIndex]) {
                        bestIndex = i;
                    }
                }
                if (bestIndex < 0) {
                    break;
                }
                quotas[bestIndex]--;
                assigned--;
            }
            return quotas;
        }

        for (int i = 0; i < buckets.size(); i++) {
            int bucketSize = buckets.get(i).size();
            int remainingCapacity = Math.max(0, bucketSize - quotas[i]);
            if (remainingCapacity <= 0) {
                continue;
            }
            double exactAdditionalQuota = ((limit - assigned) * (double) remainingCapacity) / totalRemainingCapacity;
            int additionalQuota = (int) Math.floor(exactAdditionalQuota);
            additionalQuota = Math.min(additionalQuota, remainingCapacity);
            quotas[i] += additionalQuota;
            remainders[i] = exactAdditionalQuota - Math.floor(exactAdditionalQuota);
        }

        assigned = Arrays.stream(quotas).sum();

        while (assigned > limit) {
            int bestIndex = -1;
            for (int i = 0; i < quotas.length; i++) {
                if (quotas[i] <= 1) {
                    continue;
                }
                if (bestIndex < 0 || remainders[i] < remainders[bestIndex]) {
                    bestIndex = i;
                }
            }
            if (bestIndex < 0) {
                break;
            }
            quotas[bestIndex]--;
            assigned--;
        }

        while (assigned < limit) {
            int bestIndex = -1;
            for (int i = 0; i < quotas.length; i++) {
                if (quotas[i] >= buckets.get(i).size()) {
                    continue;
                }
                if (bestIndex < 0
                        || remainders[i] > remainders[bestIndex]
                        || (Double.compare(remainders[i], remainders[bestIndex]) == 0
                                && buckets.get(i).size() > buckets.get(bestIndex).size())) {
                    bestIndex = i;
                }
            }
            if (bestIndex < 0) {
                break;
            }
            quotas[bestIndex]++;
            assigned++;
        }

        return quotas;
    }

    private record Snapshot(String selectedCurriculum, String personalCurriculum, List<String> plannedGoals,
            Map<String, Double> mastery) {
    }

    private static Map<String, LearningGoal> getFilteredGoals(String curriculumId, String personalCurriculumJson)
            throws Exception {
        List<SkillLandscape> closure = landscapeService.getClosure(curriculumId);
        SkillLandscape root = landscapeService.getById(curriculumId);
        if (root != null && closure.stream().noneMatch(l -> l.getLandscapeId().equals(root.getLandscapeId()))) {
            closure = new ArrayList<>(closure);
            closure.add(root);
        }

        Map<String, Map<String, Object>> config = new HashMap<>();
        if (personalCurriculumJson != null && !personalCurriculumJson.isBlank()) {
            config = objectMapper.readValue(personalCurriculumJson, new TypeReference<>() {
            });
            if (config == null) {
                config = new HashMap<>();
            }
        }

        Map<String, LearningGoal> allGoals = new LinkedHashMap<>();
        for (SkillLandscape landscape : closure) {
            boolean isSelected = true;
            String filterId = null;

            if (!config.isEmpty()) {
                Map<String, Object> landscapeConfig = config.get(landscape.getLandscapeId());
                if (landscapeConfig != null) {
                    Object selectedObj = landscapeConfig.get("selected");
                    if (selectedObj instanceof Boolean) {
                        isSelected = (Boolean) selectedObj;
                    }
                    Object filterObj = landscapeConfig.get("filterId");
                    if (filterObj instanceof String) {
                        filterId = (String) filterObj;
                    }
                } else {
                    isSelected = false;
                    if (landscape.getLandscapeId().equals(curriculumId)) {
                        isSelected = true;
                    }
                }
            }

            if (!isSelected) {
                continue;
            }

            if (landscape.getGoals() != null) {
                for (LearningGoal g : landscape.getGoals()) {
                    if (filterId != null && !filterId.isBlank()) {
                        boolean tagMatch = false;
                        if (g.getTags() == null || g.getTags().isEmpty() || g.getTags().contains(filterId)) {
                            tagMatch = true;
                        }
                        if (!tagMatch) {
                            continue;
                        }
                    }
                    allGoals.put(g.getId(), g);
                }
            }
        }

        return allGoals;
    }

    private static Map<String, List<String>> computeEffectiveRequires(Map<String, LearningGoal> allGoals) {
        Map<String, List<String>> parentMap = new HashMap<>();
        for (LearningGoal goal : allGoals.values()) {
            List<String> contains = goal.getContains();
            if (contains == null) {
                continue;
            }
            for (String childRef : contains) {
                String resolvedChild = resolveGoalRef(childRef, allGoals);
                if (resolvedChild == null) {
                    continue;
                }
                parentMap.computeIfAbsent(resolvedChild, key -> new ArrayList<>()).add(goal.getId());
            }
        }

        Map<String, List<String>> memo = new HashMap<>();
        Set<String> visiting = new HashSet<>();

        for (String goalId : allGoals.keySet()) {
            collectEffectiveRequires(goalId, allGoals, parentMap, memo, visiting);
        }

        return memo;
    }

    private static List<String> collectEffectiveRequires(String goalId, Map<String, LearningGoal> allGoals,
            Map<String, List<String>> parentMap, Map<String, List<String>> memo, Set<String> visiting) {
        if (memo.containsKey(goalId)) {
            return memo.get(goalId);
        }
        if (visiting.contains(goalId)) {
            LearningGoal self = allGoals.get(goalId);
            List<String> direct = self != null && self.getRequires() != null ? self.getRequires()
                    : Collections.emptyList();
            memo.put(goalId, direct);
            return direct;
        }

        visiting.add(goalId);

        LinkedHashSet<String> effective = new LinkedHashSet<>();
        LearningGoal goal = allGoals.get(goalId);
        if (goal != null && goal.getRequires() != null) {
            effective.addAll(goal.getRequires());
        }

        List<String> parents = parentMap.getOrDefault(goalId, Collections.emptyList());
        for (String parentId : parents) {
            List<String> parentReqs = collectEffectiveRequires(parentId, allGoals, parentMap, memo, visiting);
            effective.addAll(parentReqs);
        }

        effective.remove(goalId);

        List<String> result = new ArrayList<>(effective);
        memo.put(goalId, result);
        visiting.remove(goalId);
        return result;
    }

    private static Map<String, Double> computeEffectiveMastery(Map<String, LearningGoal> allGoals,
            Map<String, Double> masteryMap) {
        Map<String, Double> cache = new HashMap<>();
        Set<String> visiting = new HashSet<>();

        for (String goalId : allGoals.keySet()) {
            computeEffectiveMastery(goalId, allGoals, masteryMap, cache, visiting);
        }

        return cache;
    }

    private static double computeEffectiveMastery(String goalId, Map<String, LearningGoal> allGoals,
            Map<String, Double> masteryMap, Map<String, Double> cache, Set<String> visiting) {
        Double cached = cache.get(goalId);
        if (cached != null) {
            return cached;
        }
        if (visiting.contains(goalId)) {
            return masteryMap.getOrDefault(goalId, 0.0);
        }
        visiting.add(goalId);

        LearningGoal goal = allGoals.get(goalId);
        double mastery = masteryMap.getOrDefault(goalId, 0.0);
        double effective = mastery;

        if (goal != null && goal.getContains() != null && !goal.getContains().isEmpty()) {
            List<Double> childValues = new ArrayList<>();
            for (String childRef : goal.getContains()) {
                String childId = resolveGoalRef(childRef, allGoals);
                if (childId == null) {
                    continue;
                }
                childValues.add(computeEffectiveMastery(childId, allGoals, masteryMap, cache, visiting));
            }
            if (!childValues.isEmpty()) {
                effective = childValues.stream().min(Double::compareTo).orElse(mastery);
            }
        }

        visiting.remove(goalId);
        cache.put(goalId, effective);
        return effective;
    }

    private static Set<String> computeScope(List<String> plannedIds, Map<String, LearningGoal> allGoals) {
        if (plannedIds == null || plannedIds.isEmpty()) {
            return Collections.emptySet();
        }

        Set<String> scope = new HashSet<>();
        for (String pid : plannedIds) {
            if (allGoals.containsKey(pid)) {
                scope.add(pid);
            }
        }

        Set<String> descendants = new HashSet<>();
        for (String pid : plannedIds) {
            collectDescendants(pid, allGoals, descendants);
        }
        scope.addAll(descendants);
        return scope;
    }

    private static void collectDescendants(String goalId, Map<String, LearningGoal> allGoals, Set<String> result) {
        LearningGoal goal = allGoals.get(goalId);
        if (goal == null || goal.getContains() == null) {
            return;
        }

        Deque<String> stack = new ArrayDeque<>(goal.getContains());
        while (!stack.isEmpty()) {
            String childRef = stack.pop();
            String childId = resolveGoalRef(childRef, allGoals);
            if (childId == null) {
                continue;
            }
            if (result.add(childId)) {
                LearningGoal child = allGoals.get(childId);
                if (child != null && child.getContains() != null) {
                    stack.addAll(child.getContains());
                }
            }
        }
    }

    private static String resolveGoalRef(String ref, Map<String, LearningGoal> allGoals) {
        if (ref == null || ref.isBlank() || allGoals == null || allGoals.isEmpty()) {
            return null;
        }
        if (allGoals.containsKey(ref)) {
            return ref;
        }
        if (ref.contains(":")) {
            String[] parts = ref.split(":", 2);
            if (parts.length == 2 && allGoals.containsKey(parts[1])) {
                return parts[1];
            }
        }
        String suffix = ":" + ref;
        for (String key : allGoals.keySet()) {
            if (key.endsWith(suffix)) {
                return key;
            }
        }
        return null;
    }
}
