package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LandscapeOverviewResponse;
import com.skillpilot.backend.api.MasteryEntryDTO;
import com.skillpilot.backend.completion.CompletionCompilationException;
import com.skillpilot.backend.domain.Learner;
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
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

class PersonalCurriculumLearningScopeIntegrationTest {
    private static final String LEARNER = "personal-learning-scope-learner";
    private static final String ROOT = "personal-learning-scope";
    private static final String T = "target";
    private static final String P = "preparation";
    private static final String F = "foundation";
    private static final String Q = "unneeded";
    private static final String O = "orientation";
    private static final Path CHEMISTRY = Path.of(
            "../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_CHEMIE.de.json");
    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void actualChemistrySupportBecomesALearnablePlanningTargetWithoutEnrollingUnneededSupport() throws Exception {
        String target = "1c1420c2-a8e2-520f-8015-6df637a973bd";
        String equations = "11bea4c6-7b8a-47e0-8293-2eb1ce34cf66";
        String preparation = "e7c363d4-e02d-4895-8750-ba62c2eb63fe";
        String orientation = "a9c22adc-b543-5b0c-a2d8-3189facdff08";
        byte[] sourceBefore = Files.readAllBytes(CHEMISTRY);
        Map<String, LearningGoal> catalog = new LinkedHashMap<>();
        for (JsonNode node : mapper.readTree(sourceBefore).path("goals")) {
            LearningGoal goal = mapper.treeToValue(node, LearningGoal.class);
            catalog.put(goal.getId(), goal);
        }
        Set<String> basis = withPrerequisites(catalog, target);
        assertThat(basis).contains(equations, preparation, orientation);
        List<LearningGoal> goals = new ArrayList<>(basis.stream().map(catalog::get).toList());
        goals.add(atom(Q));
        List<Map<String, Object>> entries = new ArrayList<>(List.of(entry(target)));
        basis.stream().filter(id -> !id.equals(target)).forEach(id -> entries.add(support(id)));
        entries.add(support(Q));
        var fixture = fixture(landscape("c436b994-8f44-5134-b9f8-0c9f5d6a5ba0", goals), "LK",
                entries.toArray(Map[]::new));

        assertThat(targets(fixture)).containsExactlyInAnyOrderElementsOf(basis);
        var metadata = projection(fixture);
        assertThat(metadata.seedAtomicGoalIds()).containsExactly(target);
        assertThat(metadata.requiredByPaths())
                .containsEntry(preparation, List.of(target, equations, preparation))
                .containsKey(orientation).doesNotContainKey(Q);
        assertThat(fixture.service().getFrontier(LEARNER)).containsExactly(orientation);
        assertThat(fixture.service().getRichFrontier(LEARNER)).extracting(FrontierGoal::id)
                .containsExactly(orientation);
        Set<String> beforePreparation = withPrerequisites(catalog, preparation);
        beforePreparation.remove(preparation);
        fixture.mastered(beforePreparation.toArray(String[]::new));
        assertThat(fixture.service().getFrontier(LEARNER)).contains(preparation)
                .doesNotContain(equations, target, Q);
        assertThat(fixture.service().getRichFrontier(LEARNER)).extracting(FrontierGoal::id)
                .contains(preparation).doesNotContain(equations, target, Q);
        assertThat(fixture.service().setPlannedGoals(LEARNER, Set.of(preparation)))
                .containsExactly(preparation);
        assertNoMasteryWrites(fixture);
        assertThat(Files.readAllBytes(CHEMISTRY)).isEqualTo(sourceBefore);
    }

    @Test
    void masteredPreparationStaysInTheSameProgressDenominatorWithoutRepetitionOrWrites() {
        var fixture = fixture(landscape(ROOT, List.of(atom(T, P, O), atom(P), orientation(O))), "LK",
                entry(T), support(P), support(O));
        var before = projection(fixture);
        assertThat(before.targetGoalIds()).containsExactlyInAnyOrder(T, P, O);
        var planningBefore = fixture.service().getPlanningScope(LEARNER, ROOT);
        assertThat(planningBefore.totalAtomicGoalCount()).isEqualTo(3);
        assertThat(planningBefore.masteredAtomicGoalCount()).isZero();

        fixture.mastered(P, O);

        assertThat(projection(fixture)).isEqualTo(before);
        assertThat(targets(fixture)).hasSize(3).contains(P);
        var planningAfter = fixture.service().getPlanningScope(LEARNER, ROOT);
        assertThat(planningAfter.totalAtomicGoalCount()).isEqualTo(3);
        assertThat(planningAfter.masteredAtomicGoalCount()).isEqualTo(2);
        assertThat(planningAfter.openAtomicGoalIds()).containsExactly(T);
        Object goalProjection = ReflectionTestUtils.invokeMethod(fixture.service(), "getGoalProjection",
                ROOT, fixture.learner().getPersonalCurriculum());
        Set<String> completionInputs = ReflectionTestUtils.invokeMethod(fixture.service(),
                "automaticCompletionTargets", "automatic:personal-curriculum", goalProjection);
        // This checks the real completion target input, not the complete workflow.
        assertThat(completionInputs).containsExactlyInAnyOrder(T, P, O);
        assertThat(fixture.service().getFrontier(LEARNER)).containsExactly(T);
        assertThat(fixture.service().getMastery(LEARNER)).containsOnlyKeys(P, O)
                .containsEntry(P, 1.0).containsEntry(O, 1.0);
        assertNoMasteryWrites(fixture);
    }

    @Test
    void canonicalDerivedTargetsDoNotNeedManualViewRoleReferences() {
        var fixture = fixture(landscape(ROOT, List.of(atom(T, P), atom(P, F), atom(F), atom(Q))), "LK",
                entry(T));
        JsonNode canonicalBefore = mapper.valueToTree(fixture.primary());

        assertThat(targets(fixture)).containsExactlyInAnyOrder(T, P, F);
        assertThat(projection(fixture).requiredByPaths()).containsEntry(P, List.of(T, P))
                .containsEntry(F, List.of(T, P, F)).doesNotContainKey(Q);
        assertThat((JsonNode) mapper.valueToTree(fixture.primary())).isEqualTo(canonicalBefore);
        assertNoMasteryWrites(fixture);
    }

    @Test
    void directClusterEntriesPreserveCanonicalChildrenAndRejectUnknownChildrenAndCycles() {
        var valid = fixture(landscape(ROOT, List.of(cluster("seed-cluster", T, P), atom(T, P), atom(P))),
                "LK", entry("seed-cluster"));
        assertThat(targets(valid)).containsExactlyInAnyOrder(T, P);
        assertThat(projection(valid).seedAtomicGoalIds()).containsExactlyInAnyOrder(T, P);
        assertThat(targets(valid)).doesNotContain("seed-cluster");

        var invalid = fixture(landscape(ROOT, List.of(cluster("seed-cluster", T, "missing-child"), atom(T))),
                "LK", entry("seed-cluster"));
        assertThatThrownBy(() -> targets(invalid)).isInstanceOfSatisfying(
                CompletionCompilationException.class,
                failure -> assertThat(failure.code()).isEqualTo("MISSING_REFERENCE"));
        var cyclic = fixture(landscape(ROOT, List.of(cluster("seed-cluster", "seed-cluster"))),
                "LK", entry("seed-cluster"));
        assertThatThrownBy(() -> targets(cyclic)).isInstanceOfSatisfying(
                CompletionCompilationException.class,
                failure -> assertThat(failure.code()).isEqualTo("CONTAINS_CYCLE"));
    }

    @Test
    void validCourseSeedsRetainTheirFilteredFoundationButNotUnrelatedOtherCourseTargets() {
        LearningGoal seed = atom(T, P);
        seed.setTags(List.of("GK"));
        LearningGoal foundation = atom(P);
        foundation.setTags(List.of("LK"));
        LearningGoal unrelated = atom(Q);
        unrelated.setTags(List.of("LK"));
        var fixture = fixture(landscape(ROOT, List.of(seed, foundation, unrelated)), "GK", entry(T), entry(Q));
        JsonNode before = mapper.valueToTree(fixture.primary());

        assertThat(targets(fixture)).containsExactlyInAnyOrder(T, P);
        assertThat(projection(fixture).seedAtomicGoalIds()).containsExactly(T);
        assertThat(projection(fixture).requiredByPaths()).containsEntry(P, List.of(T, P));
        assertThat((JsonNode) mapper.valueToTree(fixture.primary())).isEqualTo(before);
        assertThat(foundation.getTags()).containsExactly("LK");
    }

    @Test
    void closedGlobalScopeDoesNotWidenTheChosenNormalFocusOrForceStrictMode() {
        var fixture = fixture(landscape(ROOT, List.of(atom(T, P), atom(P))), "LK", entry(T));
        fixture.planned().add(new PlannedGoal(fixture.learner(), T));

        assertThat(targets(fixture)).containsExactlyInAnyOrder(T, P);
        assertThat(fixture.service().getFrontier(LEARNER)).containsExactly(T);
        assertThat(fixture.service().getRichFrontier(LEARNER)).extracting(FrontierGoal::id).containsExactly(T);
        fixture.learner().setStrictMode(true);
        assertThat(fixture.service().getFrontier(LEARNER)).isEmpty();
        assertThat(fixture.service().getRichFrontier(LEARNER)).isEmpty();
        fixture.mastered(P);
        assertThat(fixture.service().getFrontier(LEARNER)).containsExactly(T);
        assertThat(fixture.service().getPlannedGoals(LEARNER)).containsExactly(T);
        assertThat(targets(fixture)).containsExactlyInAnyOrder(T, P);
        assertNoMasteryWrites(fixture);

        var clusterFocus = fixture(landscape(ROOT, List.of(cluster("topic", T, P), atom(T, P), atom(P))),
                "LK", subtree("topic"), support(P));
        clusterFocus.planned().add(new PlannedGoal(clusterFocus.learner(), "topic"));
        assertThat(projection(clusterFocus).seedAtomicGoalIds()).containsExactly(T);
        assertThat(clusterFocus.service().getFrontier(LEARNER)).contains(P).doesNotContain(T);
        List<FrontierGoal> richClusterFocus = clusterFocus.service().getRichFrontier(LEARNER);
        assertThat(richClusterFocus).extracting(FrontierGoal::id).containsExactlyInAnyOrder("topic", P);
        assertThat(richClusterFocus).filteredOn(goal -> "topic".equals(goal.id()))
                .extracting(FrontierGoal::type).containsExactly("cluster");
        assertThat(richClusterFocus).filteredOn(goal -> "atomic".equals(goal.type()))
                .extracting(FrontierGoal::id).containsExactly(P);
        assertThat(richClusterFocus).extracting(FrontierGoal::id).doesNotContain(T);
        assertThat(targets(clusterFocus)).containsExactlyInAnyOrder(T, P);
        assertThat(clusterFocus.service().getPlannedGoals(LEARNER)).containsExactly("topic");
        assertNoMasteryWrites(clusterFocus);
    }

    @Test
    void aSelectedNonGymnasiumRootKeepsOnlyItsNecessaryForeignFoundationsWithoutSelectingTheirSubject() {
        var fixture = fixture(landscape(ROOT, List.of(atom(T, "foreign-subject:" + P))), "LK", entry(T));
        fixture.catalog().add(landscape("foreign-subject", List.of(atom(P), atom(Q))));
        fixture.learner().setStrictMode(true);

        assertThat(fixture.service().getPersonalCurriculumSubjectIds(LEARNER)).containsExactly(ROOT);
        assertThat(fixture.service().getPersonalCurriculumSubjectFrontier(LEARNER, ROOT))
                .extracting(FrontierGoal::id).containsExactly(P).doesNotContain(Q);
        fixture.mastered(T);
        assertThat(fixture.service().getPlanningScope(LEARNER, ROOT).openAtomicGoalIds()).isEmpty();
        assertThat(fixture.service().getPersonalCurriculumSubjectFrontier(LEARNER, ROOT))
                .extracting(FrontierGoal::id).containsExactly(P).doesNotContain(Q);
        // A flowless legacy root can load the complete support landscape. Its
        // unrelated atoms still cannot become an independent subject or root path.
        fixture.learner().setPersonalCurriculum("{}");
        when(fixture.landscapes().getClosure(ROOT)).thenAnswer(invocation -> List.copyOf(fixture.catalog()));
        CompositionViewService views = (CompositionViewService) ReflectionTestUtils.getField(fixture.service(), "compositionViewService");
        when(views.isAuthoritativeForLandscape(ROOT)).thenReturn(false);
        when(views.findLearnerScopeView(eq(ROOT), anyMap())).thenReturn(null);
        when(views.findDefaultView(ROOT)).thenReturn(null);
        assertThat(fixture.service().getPersonalCurriculumSubjectIds(LEARNER)).containsExactly(ROOT);
        assertThat(fixture.service().getPlanningScope(LEARNER, "foreign-subject").scopeAtomicGoalIds()).contains(Q);
        assertThat(fixture.service().getPersonalCurriculumSubjectFrontier(LEARNER, ROOT))
                .extracting(FrontierGoal::id).containsExactly(P).doesNotContain(Q);
        assertNoMasteryWrites(fixture);
    }

    @Test
    void learnerExportIncludesOnlyTheRequiredForeignAtomWithReadOnlyProvenanceMetadata() throws Exception {
        var fixture = fixture(landscape(ROOT, List.of(atom(T, "foreign-subject:" + P))), "LK", entry(T));
        SkillLandscape foreign = landscape("foreign-subject", List.of(atom(P), atom(Q, "unknown-unrelated")));
        fixture.catalog().add(foreign);
        JsonNode primaryBefore = mapper.valueToTree(fixture.primary());
        JsonNode foreignBefore = mapper.valueToTree(foreign);

        List<SkillLandscape> response = fixture.service().getLearnerLandscapeClosure(LEARNER, ROOT, "de");

        assertThat(response).extracting(SkillLandscape::getLandscapeId).containsExactly(ROOT, "foreign-subject");
        SkillLandscape exported = response.stream().filter(l -> l.getLandscapeId().equals("foreign-subject"))
                .findFirst().orElseThrow();
        assertThat(exported.getGoals()).extracting(LearningGoal::getId).containsExactly(P);
        assertThat(exported.getPersonalCurriculumProjection().targetGoalIds()).containsExactly(P);
        assertThat(exported.getPersonalCurriculumProjection().seedAtomicGoalIds()).isEmpty();
        assertThat(exported.getPersonalCurriculumProjection().requiredByPaths())
                .containsEntry(P, List.of(T, P));
        assertThat(exported.getPersonalCurriculumProjection().rootLandscapeId()).isEqualTo(ROOT);
        SkillLandscape roundTrip = mapper.readValue(mapper.writeValueAsBytes(exported), SkillLandscape.class);
        assertThat(roundTrip.getPersonalCurriculumProjection()).isNull();
        assertThat((JsonNode) mapper.valueToTree(fixture.primary())).isEqualTo(primaryBefore);
        assertThat((JsonNode) mapper.valueToTree(foreign)).isEqualTo(foreignBefore);
        assertNoMasteryWrites(fixture);
    }

    @Test
    void anotherRequestedRootCannotClaimTheCommittedPersonalCurriculumMarker() {
        var fixture = fixture(landscape(ROOT, List.of(atom(T))), "LK", entry(T));

        assertThatThrownBy(() -> fixture.service().getLearnerLandscapeClosure(LEARNER, "another-root", "de"))
                .isInstanceOfSatisfying(ResponseStatusException.class, failure -> {
                    assertThat(failure.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
                    assertThat(failure.getReason()).isEqualTo(
                            "Personal learning scope must use the learner's selected curriculum");
                });
        verify(fixture.landscapes(), never()).getClosure("another-root", "de");
    }

    @Test
    void compatibilityReadsStayAvailableWhenTheLearningContextIsNotStrictlyCompilable() {
        // The raw requires graph is acyclic, but inheritance creates T -> P -> T.
        LearningGoal topic = cluster("legacy-topic", T);
        topic.setRequires(List.of(P));
        LearningGoal excludedMemory = atom(Q);
        excludedMemory.setTags(List.of("LK"));
        excludedMemory.setExtendedData(Map.of("vocabularySource", "/data/excluded-lk-memory.json"));
        var fixture = fixture(landscape(ROOT, List.of(topic, atom(T), atom(P, T), excludedMemory)),
                "GK", subtree("legacy-topic"), entry(P), entry(Q));
        when(fixture.landscapes().isCompatibilityOnlyLandscape(ROOT)).thenReturn(true);
        Instant timestamp = Instant.parse("2026-11-10T08:00:00Z");
        for (String id : List.of(T, P, Q)) {
            Mastery stored = new Mastery(fixture.learner(), id, 0.75);
            stored.setUpdatedAt(timestamp);
            fixture.mastery().add(stored);
        }
        JsonNode learnerBefore = mapper.valueToTree(fixture.learner());
        JsonNode sourceBefore = mapper.valueToTree(fixture.primary());

        assertThat(TransactionSynchronizationManager.isSynchronizationActive()).isFalse();
        assertThat(TransactionSynchronizationManager.isActualTransactionActive()).isFalse();
        TransactionSynchronizationManager.initSynchronization();
        TransactionSynchronizationManager.setActualTransactionActive(true);
        try {
            assertThat(fixture.service().getMastery(LEARNER))
                    .containsExactlyInAnyOrderEntriesOf(Map.of(T, 0.75, P, 0.75, Q, 0.75));
            assertThat(fixture.service().getMasteryWithTimestamps(LEARNER))
                    .containsExactlyInAnyOrderEntriesOf(Map.of(
                            T, new MasteryEntryDTO(0.75, timestamp),
                            P, new MasteryEntryDTO(0.75, timestamp),
                            Q, new MasteryEntryDTO(0.75, timestamp)));
            Map<String, LearningGoal> masteryGoals = ReflectionTestUtils.invokeMethod(
                    fixture.service(), "masteryProjectionGoals", fixture.learner());
            assertThat(masteryGoals).containsKeys(T, P).doesNotContainKey(Q);
            verify(fixture.decks(), never()).resolveDeckResource(eq(Q), anyString());
            // A successful historical read must not populate the normal projection cache.
            assertThat(TransactionSynchronizationManager.getSynchronizations()).allSatisfy(synchronization ->
                    assertThat((Map<?, ?>) ReflectionTestUtils.getField(synchronization, "projections")).isEmpty());
            // The inherited cycle is not strictly compilable. The full projection keeps the
            // reviewed seed scope and claims no derived learning basis instead of failing the read.
            assertThat(targets(fixture)).containsExactlyInAnyOrder(T, P);
            Object projection = ReflectionTestUtils.invokeMethod(fixture.service(), "getGoalProjection",
                    ROOT, fixture.learner().getPersonalCurriculum());
            assertThat((Object) ReflectionTestUtils.invokeMethod(projection, "learningScope")).isNull();
            List<TransactionSynchronization> synchronizations =
                    TransactionSynchronizationManager.getSynchronizations();
            assertThat(synchronizations).hasSize(1);
            assertThat(synchronizations.getFirst().getClass().getSimpleName())
                    .isEqualTo("ProjectionComputationCache");
        } finally {
            try {
                for (TransactionSynchronization synchronization :
                        TransactionSynchronizationManager.getSynchronizations()) {
                    synchronization.afterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK);
                    assertThat((Map<?, ?>) ReflectionTestUtils.getField(synchronization, "projections")).isEmpty();
                    assertThat((Map<?, ?>) ReflectionTestUtils.getField(synchronization, "personalizationPlans")).isEmpty();
                    assertThat((Map<?, ?>) ReflectionTestUtils.getField(synchronization, "offeringScopes")).isEmpty();
                }
            } finally {
                TransactionSynchronizationManager.clearSynchronization();
                TransactionSynchronizationManager.setActualTransactionActive(false);
            }
        }
        assertThat(TransactionSynchronizationManager.isSynchronizationActive()).isFalse();
        assertThat(TransactionSynchronizationManager.isActualTransactionActive()).isFalse();
        assertThat((JsonNode) mapper.valueToTree(fixture.learner())).isEqualTo(learnerBefore);
        assertThat((JsonNode) mapper.valueToTree(fixture.primary())).isEqualTo(sourceBefore);
        assertNoMasteryWrites(fixture);
        verify(fixture.learners(), never()).save(any(Learner.class));
        verify(fixture.learners(), never()).saveAll(any());
    }

    private Fixture fixture(SkillLandscape primary, String course, Map<String, Object>... entries) {
        Set<String> navigationChildren = primary.getGoals().stream().map(LearningGoal::getId)
                .collect(java.util.stream.Collectors.toCollection(LinkedHashSet::new));
        primary.getGoals().forEach(goal -> {
            if (goal.getContains() != null) navigationChildren.removeAll(goal.getContains());
        });
        if (!navigationChildren.isEmpty()) {
            LearningGoal navigation = cluster("navigation-" + primary.getLandscapeId(),
                    navigationChildren.toArray(String[]::new));
            navigation.setTags(List.of("root"));
            List<LearningGoal> goals = new ArrayList<>(primary.getGoals());
            goals.addFirst(navigation);
            primary.setGoals(List.copyOf(goals));
        }
        List<SkillLandscape> catalog = new ArrayList<>(List.of(primary));
        LandscapeService landscapes = mock(LandscapeService.class);
        when(landscapes.getAll()).thenAnswer(invocation -> List.copyOf(catalog));
        when(landscapes.getById(anyString())).thenAnswer(invocation -> catalog.stream()
                .filter(l -> l.getLandscapeId().equals(invocation.getArgument(0))).findFirst().orElse(null));
        when(landscapes.getClosure(anyString())).thenAnswer(invocation -> catalog.stream()
                .filter(l -> l.getLandscapeId().equals(invocation.getArgument(0))).toList());
        when(landscapes.getClosure(anyString(), anyString())).thenAnswer(invocation -> catalog.stream()
                .filter(l -> l.getLandscapeId().equals(invocation.getArgument(0))).toList());
        when(landscapes.getGoalDefinition(anyString())).thenAnswer(invocation -> catalog.stream()
                .flatMap(l -> l.getGoals().stream()).filter(g -> g.getId().equals(invocation.getArgument(0)))
                .findFirst().orElse(null));
        when(landscapes.getLandscapeIdForGoal(anyString())).thenAnswer(invocation -> catalog.stream()
                .filter(l -> l.getGoals().stream().anyMatch(g -> g.getId().equals(invocation.getArgument(0))))
                .map(SkillLandscape::getLandscapeId).findFirst().orElse(null));
        when(landscapes.getOverview("de", true)).thenReturn(new LandscapeOverviewResponse(List.of(), Map.of()));
        CompositionViewService views = mock(CompositionViewService.class);
        Map<String, Object> view = Map.of("viewId", "learning-scope-test", "landscapeId", primary.getLandscapeId(),
                "rootNodes", List.of(entries));
        when(views.isAuthoritativeForLandscape(primary.getLandscapeId())).thenReturn(true);
        when(views.findLearnerScopeView(eq(primary.getLandscapeId()), anyMap())).thenReturn(view);
        when(views.findDefaultView(primary.getLandscapeId())).thenReturn(view);
        Learner learner = new Learner();
        learner.setSkillpilotId(LEARNER);
        learner.setSelectedCurriculum(primary.getLandscapeId());
        learner.setPersonalCurriculum("{\"" + primary.getLandscapeId()
                + "\":{\"selected\":true,\"filterId\":\"" + course + "\"}}");
        LearnerRepository learners = mock(LearnerRepository.class);
        when(learners.findById(LEARNER)).thenReturn(Optional.of(learner));
        when(learners.findBySkillpilotIdForUpdate(LEARNER)).thenReturn(Optional.of(learner));
        when(learners.existsById(LEARNER)).thenReturn(true);
        List<Mastery> mastery = new ArrayList<>();
        MasteryRepository masteryRepository = mock(MasteryRepository.class);
        when(masteryRepository.findByLearner_SkillpilotId(LEARNER)).thenAnswer(invocation -> List.copyOf(mastery));
        List<PlannedGoal> planned = new ArrayList<>();
        PlannedGoalRepository plans = mock(PlannedGoalRepository.class);
        when(plans.findByLearner_SkillpilotId(LEARNER)).thenAnswer(invocation -> List.copyOf(planned));
        when(plans.saveAll(org.mockito.ArgumentMatchers.<Iterable<PlannedGoal>>any())).thenAnswer(invocation -> {
            Iterable<PlannedGoal> added = invocation.getArgument(0);
            added.forEach(planned::add);
            return planned;
        });
        GoalMappingService mappings = mock(GoalMappingService.class);
        when(mappings.getAllMappings()).thenReturn(List.of());
        DeckResourceService decks = mock(DeckResourceService.class);
        LearnerService service = new LearnerService(learners, mock(LearnerClientStateRepository.class),
                masteryRepository, plans, landscapes, mappings, decks, views,
                mapper, mock(ApplicationEventPublisher.class), mock(PlatformTransactionManager.class));
        return new Fixture(service, learner, primary, catalog, landscapes, masteryRepository, mastery, planned,
                learners, decks);
    }

    private Set<String> targets(Fixture fixture) {
        return fixture.service().getFilteredAtomicGoalIds(fixture.primary().getLandscapeId(),
                fixture.learner().getPersonalCurriculum(), null, false);
    }

    private SkillLandscape.PersonalCurriculumProjection projection(Fixture fixture) {
        return fixture.service().getLearnerLandscapeClosure(LEARNER, fixture.primary().getLandscapeId(), "de")
                .stream().filter(l -> l.getLandscapeId().equals(fixture.primary().getLandscapeId()))
                .findFirst().orElseThrow().getPersonalCurriculumProjection();
    }

    /** The goal and everything it needs, directly or through other goals. */
    private static Set<String> withPrerequisites(Map<String, LearningGoal> catalog, String goalId) {
        Set<String> found = new LinkedHashSet<>(Set.of(goalId));
        Deque<String> open = new ArrayDeque<>(found);
        while (!open.isEmpty()) {
            for (String required : catalog.get(open.remove()).getRequires()) {
                if (found.add(required)) {
                    open.add(required);
                }
            }
        }
        return found;
    }

    private static LearningGoal atom(String id, String... requires) {
        LearningGoal goal = new LearningGoal();
        goal.setId(id);
        goal.setTitle(id);
        goal.setType("atomic");
        goal.setContains(List.of());
        goal.setRequires(List.of(requires));
        goal.setTags(List.of());
        return goal;
    }

    private static LearningGoal orientation(String id) {
        LearningGoal goal = atom(id);
        goal.setSemanticKind("orientation");
        return goal;
    }

    private static LearningGoal cluster(String id, String... children) {
        LearningGoal goal = atom(id);
        goal.setType("cluster");
        goal.setContains(List.of(children));
        return goal;
    }

    private static SkillLandscape landscape(String id, List<LearningGoal> goals) {
        SkillLandscape landscape = new SkillLandscape();
        landscape.setLandscapeId(id);
        landscape.setFrameworkId("canonical-gymnasium-learning-scope-test");
        landscape.setFilters(List.of(filter("GK"), filter("LK")));
        landscape.setGoals(goals);
        return landscape;
    }

    private static LandscapeFilter filter(String id) {
        LandscapeFilter filter = new LandscapeFilter();
        filter.setId(id);
        filter.setLabel(id);
        return filter;
    }

    private static Map<String, Object> entry(String id) { return Map.of("kind", "goalEntry", "goalId", id); }
    private static Map<String, Object> support(String id) {
        return Map.of("kind", "goalEntry", "goalId", id, "projectionRole", "prerequisiteOnly");
    }
    private static Map<String, Object> subtree(String id) { return Map.of("kind", "canonicalSubtree", "goalId", id); }

    private static void assertNoMasteryWrites(Fixture fixture) {
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
        verify(fixture.masteryRepository(), never()).saveAndFlush(any(Mastery.class));
    }

    private record Fixture(LearnerService service, Learner learner, SkillLandscape primary,
            List<SkillLandscape> catalog, LandscapeService landscapes, MasteryRepository masteryRepository,
            List<Mastery> mastery, List<PlannedGoal> planned, LearnerRepository learners, DeckResourceService decks) {
        void mastered(String... ids) {
            mastery.clear();
            for (String id : ids) mastery.add(new Mastery(learner, id, 1.0));
        }
    }
}
