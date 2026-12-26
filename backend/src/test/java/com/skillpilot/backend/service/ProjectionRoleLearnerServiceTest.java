package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LandscapeOverviewResponse;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.completion.CompletionApplicationService;
import com.skillpilot.backend.completion.CompletionProfileCatalog;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearnerLearningPlan;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.ReleaseMetadata;
import com.skillpilot.backend.landscape.ResolvedGoalMapping;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.web.server.ResponseStatusException;

class ProjectionRoleLearnerServiceTest {

    private static final String LANDSCAPE_ID = "projection-roles";
    private static final String LEARNER_ID = "projection-role-learner";
    private static final String TARGET_ID = "sek2-target";
    private static final String PREREQUISITE_ID = "sek1-bridge";
    private static final String TRANSITIVE_PREREQUISITE_ID = "sek1-deep";
    private static final String EXTERNAL_PREREQUISITE_ID = "external-sek1-bridge";
    private static final String EXTERNAL_PREREQUISITE_ROOT_ID = "external-sek1-root";
    private static final String EXTERNAL_PREREQUISITE_CHILD_ID = "external-sek1-child";
    private static final String ROOT_CLUSTER_ID = "projection-root";
    private static final String NESTED_CLUSTER_ID = "projection-nested";
    private static final String OUTSIDE_TARGET_ID = "outside-target";
    private static final String PHYSICS_ORIENTATION_ID = "5c44b9ba-9b05-4774-95d5-073230d3fc4f";
    private static final String OBSERVATION_ID = "5355fee0-0477-5570-a234-561477bf77ba";
    private static final String SI_UNITS_ID = "3ed3279e-c524-5230-a277-dda89493df6d";
    private static final String MODELS_ID = "e5bc2227-d900-585f-8ac0-9d3f1cb40e27";
    private static final String SOURCE_CRITIQUE_ID = "d2e6f87d-795b-5631-a7cc-0bfb5dc5142e";
    private static final String SOLAR_SYSTEM_CLASSIFICATION_ID = "982df2f3-e040-5f4b-b668-0fe05d994b29";
    private static final String OPEN_COSMOLOGICAL_QUESTIONS_ID = "6ae54ff9-dc3b-563b-b2ee-09a0f0d00162";
    private static final List<String> PHYSICS_METHOD_IDS =
            List.of(OBSERVATION_ID, SI_UNITS_ID, MODELS_ID, SOURCE_CRITIQUE_ID);
    private static final List<String> MASTERED_PHYSICS_CONTEXT_IDS = List.of(
            PHYSICS_ORIENTATION_ID,
            "af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93", // Aufbau des Sonnensystems
            "c52d55c3-b687-586c-b0f9-8ffcd1069424", // Urknallmodell
            "1b060e79-dc2d-5e4e-abb5-42eca39f9cc7", // dessen Voraussetzung: kosmische Strukturen
            "2b700858-bc2e-5ddf-a791-b14d44160480"); // dessen Voraussetzung: Beobachtungsmethoden
    private static final String GLOBAL_ASSESSMENT_ROOT_ID = "global-assessment-root";
    private static final String GLOBAL_ASSESSMENT_EXAM_ID = "global-assessment-exam";
    private static final String SYNTHETIC_STRUCTURE_ID =
            "composition:projection-role-test:structure:sek2";
    private static final String PERSONAL_CURRICULUM = """
            {
              "projection-roles": {
                "selected": true,
                "filterId": "LK"
              }
            }
            """;

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void storedPlanKeepsCapturedGoalsAndRequiresAnExplicitChoiceForTheOptionalExam(boolean explicit) throws Exception {
        String viewId = "projection-role-test";
        String nodeId = "section";
        String section = "composition:" + viewId + ":structure:" + nodeId;
        var ordinary = atomicGoal("ordinary", List.of());
        var exam = atomicGoal("optional-exam", List.of(ordinary.getId()));
        var examData = releasedExamData();
        examData.setCoveredGoalIds(List.of(ordinary.getId()));
        exam.setExamData(examData);
        var later = atomicGoal("added-later", List.of());
        var opening = atomicGoal("opening", List.of());
        opening.setSemanticKind("orientation");
        var atoms = List.of(opening, ordinary, exam, later);
        var atomIds = atoms.stream().map(LearningGoal::getId).toList();
        var root = clusterGoal(ROOT_CLUSTER_ID, atomIds);
        root.setTags(List.of("root"));
        var definition = view(Map.of("kind", "structure", "id", nodeId, "label", "Section",
                "children", atomIds.stream().map(this::goalEntry).toList()));
        Fixture fixture = fixture(definition);
        fixture.landscape().setGoals(List.of(root, opening, ordinary, exam, later));
        fixture.landscape().setSubject("Sample subject");
        when(fixture.landscapeService().getLandscapeIdForGoal(any())).thenReturn(LANDSCAPE_ID);
        when(fixture.compositionViewService().findViewById(viewId)).thenReturn(definition);
        when(fixture.compositionViewService().resolveStructureReference(section)).thenReturn(
                new CompositionViewService.CompositionStructureResolution(section, viewId, nodeId, "Section", atomIds));

        var materials = mock(UnitLearningMaterialService.class);
        var binding = new UnitLearningMaterialService.OrientationBinding(
                LANDSCAPE_ID, viewId, nodeId, opening.getId(), List.of());
        var offer = new UnitLearningMaterialService.IndividualAssessmentOffer(ordinary.getId(), exam.getId());
        when(materials.orientationBindings(Set.of(viewId))).thenReturn(List.of(binding));
        when(materials.hasIndividualOfferIn(any())).thenAnswer(call ->
                call.<java.util.Collection<String>>getArgument(0).contains(exam.getId()));
        when(materials.find(LANDSCAPE_ID, viewId, nodeId)).thenReturn(Optional.of(
                new UnitLearningMaterialService.Material(null, null, opening.getId(), Map.of(), Map.of(),
                        null, null, List.of(), List.of(offer), List.of())));
        ReflectionTestUtils.setField(fixture.service(), "unitLearningMaterialService", materials);
        ReflectionTestUtils.setField(fixture.service(), "completionApplicationService",
                new CompletionApplicationService(new CompletionProfileCatalog(Map.of(), Map.of(), "test-catalog", true)));

        var day = LocalDate.of(2026, 9, 4);
        var captured = new LearnerLearningPlanApi.Block("captured-section", "learning", section, "Section",
                day, day, null, List.of(ordinary.getId(), exam.getId()),
                explicit ? List.of(section, exam.getId()) : List.of(section), true);
        var mapper = new ObjectMapper().findAndRegisterModules();
        String capturedJson = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(List.of(captured));
        var stored = new LearnerLearningPlan();
        stored.setLearner(fixture.learner());
        stored.setCurriculumId(LANDSCAPE_ID);
        stored.setLandscapeId(LANDSCAPE_ID);
        stored.setBlocksJson(capturedJson);
        stored.setRevision(7L);
        var plans = mock(LearnerLearningPlanRepository.class);
        when(plans.findByLearner_SkillpilotIdAndLandscapeId(LEARNER_ID, LANDSCAPE_ID)).thenReturn(Optional.of(stored));
        var service = new LearnerLearningPlanService(
                plans, fixture.service(), mapper, fixture.eventPublisher(), fixture.landscapeService());

        // A new selection includes the later goal, but a read uses the stored atoms.
        assertThat(fixture.service().resolveLearningPlanGoalIds(LEARNER_ID, LANDSCAPE_ID, List.of(section)))
                .contains(ordinary.getId(), later.getId()).doesNotContain(exam.getId());
        var detail = service.getPlan(LEARNER_ID, LANDSCAPE_ID, day);
        var expected = explicit ? List.of(ordinary.getId(), exam.getId()) : List.of(ordinary.getId());
        assertThat(detail.stale()).isFalse();
        assertThat(detail.learningScope().goalIds()).containsExactlyElementsOf(expected);
        assertThat(detail.learningScope().targetGoalCount()).isEqualTo(expected.size());
        assertThat(detail.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(expected);
        assertThat(detail.revision()).isEqualTo(7L);
        assertThat(stored.getBlocksJson()).isEqualTo(capturedJson);
        assertThat(stored.getRevision()).isEqualTo(7L);
        verify(plans, never()).save(any());
    }

    /**
     * Product Owner, 3 December 2026: a regular target that only an optional assessment requires (an individual
     * assessment offer of the section's learning material) is covered by nothing and must be passed itself. With
     * the same assessment required, the target is covered and has no obligation of its own.
     */
    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void aTargetCoveredOnlyByAnOptionalAssessmentMustBePassedItself(boolean optional) {
        String viewId = "projection-role-test";
        String nodeId = "section";
        String section = "composition:" + viewId + ":structure:" + nodeId;
        var ordinary = atomicGoal("ordinary", List.of());
        var exam = atomicGoal("optional-exam", List.of(ordinary.getId()));
        var examData = releasedExamData();
        examData.setCoveredGoalIds(List.of(ordinary.getId()));
        exam.setExamData(examData);
        var later = atomicGoal("added-later", List.of());
        var opening = atomicGoal("opening", List.of());
        opening.setSemanticKind("orientation");
        var atomIds = List.of(opening.getId(), ordinary.getId(), exam.getId(), later.getId());
        var root = clusterGoal(ROOT_CLUSTER_ID, atomIds);
        root.setTags(List.of("root"));
        var definition = view(Map.of("kind", "structure", "id", nodeId, "label", "Section",
                "children", atomIds.stream().map(this::goalEntry).toList()));
        Fixture fixture = fixture(definition);
        fixture.landscape().setGoals(List.of(root, opening, ordinary, exam, later));
        fixture.landscape().setSubject("Sample subject");
        when(fixture.landscapeService().getLandscapeIdForGoal(any())).thenReturn(LANDSCAPE_ID);
        when(fixture.compositionViewService().findViewById(viewId)).thenReturn(definition);
        when(fixture.compositionViewService().resolveStructureReference(section)).thenReturn(
                new CompositionViewService.CompositionStructureResolution(section, viewId, nodeId, "Section", atomIds));
        var materials = mock(UnitLearningMaterialService.class);
        when(materials.orientationBindings(Set.of(viewId))).thenReturn(List.of(new UnitLearningMaterialService.OrientationBinding(
                LANDSCAPE_ID, viewId, nodeId, opening.getId(), List.of())));
        when(materials.hasIndividualOfferIn(any())).thenAnswer(call -> optional
                && call.<java.util.Collection<String>>getArgument(0).contains(exam.getId()));
        when(materials.find(LANDSCAPE_ID, viewId, nodeId)).thenReturn(Optional.of(
                new UnitLearningMaterialService.Material(null, null, opening.getId(), Map.of(), Map.of(), null, null,
                        List.of(), optional ? List.of(new UnitLearningMaterialService.IndividualAssessmentOffer(
                                ordinary.getId(), exam.getId())) : List.of(), List.of())));
        ReflectionTestUtils.setField(fixture.service(), "unitLearningMaterialService", materials);
        ReflectionTestUtils.setField(fixture.service(), "completionApplicationService",
                new CompletionApplicationService(new CompletionProfileCatalog(Map.of(), Map.of(), "test-catalog", true)));

        Object projection = ReflectionTestUtils.invokeMethod(fixture.service(), "getGoalProjection", LANDSCAPE_ID,
                PERSONAL_CURRICULUM);
        Map<String, LearningGoal> graph = ReflectionTestUtils.invokeMethod(fixture.service(), "completionGraph",
                fixture.learner(), projection);
        com.skillpilot.backend.completion.CompiledCompletionProfile personal = ReflectionTestUtils.invokeMethod(
                fixture.service(), "compileCompletionScope", fixture.learner(), "automatic:personal-curriculum", projection, graph);
        Set<String> waived = ReflectionTestUtils.invokeMethod(fixture.service(), "automaticFrontierWaivers",
                fixture.learner(), projection, Map.<String, Double>of());
        assertThat(personal.protectedGoalIds()).contains(later.getId());
        assertThat(waived).doesNotContain(ordinary.getId(), later.getId());
        if (optional) {
            assertThat(personal.protectedGoalIds()).contains(ordinary.getId()).doesNotContain(exam.getId());
            assertThat(waived).contains(exam.getId());
        } else {
            assertThat(personal.protectedGoalIds()).contains(exam.getId()).doesNotContain(ordinary.getId());
        }
    }

    @Test
    void reusedTopologyKeepsActualFrontierMasteryFocusAndStrictChecksFresh() {
        Fixture fixture = fixture(view(goalEntry(TARGET_ID), goalEntry(PREREQUISITE_ID),
                goalEntry(TRANSITIVE_PREREQUISITE_ID)));
        Object projection = ReflectionTestUtils.invokeMethod(fixture.service(), "getGoalProjection",
                LANDSCAPE_ID, PERSONAL_CURRICULUM);
        Map<String, LearningGoal> goals = ReflectionTestUtils.invokeMethod(projection, "visibleGoals");
        LearningGoal target = goals.get(TARGET_ID);
        Object firstTopology = null;
        for (boolean strict : List.of(false, true)) {
            fixture.learner().setStrictMode(strict);
            for (boolean mastered : List.of(false, true)) {
                Map<String, Double> mastery = mastered
                        ? Map.of(PREREQUISITE_ID, 1.0, TRANSITIVE_PREREQUISITE_ID, 1.0) : Map.of();
                for (Set<String> focus : List.of(Set.of(TARGET_ID),
                        Set.of(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID))) {
                    Object prerequisites = ReflectionTestUtils.invokeMethod(fixture.service(), "frontierPrerequisites",
                            fixture.learner(), projection, mastery, focus);
                    Object topology = ReflectionTestUtils.invokeMethod(prerequisites, "topology");
                    assertThat(topology).isNotNull();
                    if (firstTopology == null) firstTopology = topology;
                    else assertThat(topology).isSameAs(firstTopology);
                    boolean allowed = ReflectionTestUtils.invokeMethod(fixture.service(),
                            "areFrontierPrerequisitesMastered", target, projection, prerequisites);
                    assertThat(allowed).as("strict=%s, mastered=%s, focus=%s", strict, mastered, focus)
                            .isEqualTo(mastered || (!strict && focus.size() == 1));
                }
            }
        }
    }

    @Test
    void unknownRequirementOfAnAtomicTargetOutsideTheFocusFailsTheFrontierClosed() {
        for (boolean strict : List.of(false, true)) {
            Fixture fixture = fixture(view(goalEntry(TARGET_ID), goalEntry(OUTSIDE_TARGET_ID)));
            fixture.learner().setStrictMode(strict);
            Object projection = ReflectionTestUtils.invokeMethod(fixture.service(), "getGoalProjection",
                    LANDSCAPE_ID, PERSONAL_CURRICULUM);
            PersonalCurriculumLearningScope learning = ReflectionTestUtils.invokeMethod(projection, "learningScope");
            assertThat(learning.learningAtomicGoalIds()).contains(TARGET_ID, OUTSIDE_TARGET_ID);
            Map<String, LearningGoal> canonical = ReflectionTestUtils.invokeMethod(projection, "canonicalPrerequisiteGoals");
            LearningGoal focused = canonical.get(OUTSIDE_TARGET_ID);
            Set<String> focus = Set.of(OUTSIDE_TARGET_ID);
            // The focused goal has no demand of its own, so it is available while the graph is valid.
            Object valid = ReflectionTestUtils.invokeMethod(fixture.service(), "frontierPrerequisites",
                    fixture.learner(), projection, Map.of(), focus);
            CompletionProfileCompiler.PrerequisiteTopology topology = ReflectionTestUtils.invokeMethod(valid, "topology");
            assertThat(topology.transitivePrerequisites(OUTSIDE_TARGET_ID)).isEmpty();
            assertThat(ReflectionTestUtils.<Boolean>invokeMethod(fixture.service(),
                    "areFrontierPrerequisitesMastered", focused, projection, valid)).isTrue();

            // An atomic target outside the focus gets an unknown requirement in the projection's own graph.
            canonical.get(TARGET_ID).setRequires(List.of("unknown-atomic-requirement-outside-focus"));
            Object rejected = ReflectionTestUtils.invokeMethod(fixture.service(), "frontierPrerequisites",
                    fixture.learner(), projection, Map.of(), focus);
            assertThat((Object) ReflectionTestUtils.invokeMethod(rejected, "topology"))
                    .as("strict=%s: the earlier topology is not reused for a broken graph", strict).isNull();
            assertThat(ReflectionTestUtils.<Boolean>invokeMethod(fixture.service(),
                    "areFrontierPrerequisitesMastered", focused, projection, rejected))
                    .as("strict=%s: neither the focus nor an empty demand excuses a broken graph", strict).isFalse();
        }
    }

    @Test
    void missingRoleDefaultsToSeedTargetAndRequiredSupportClosesTheLearningBasis() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(PREREQUISITE_ID, "prerequisiteOnly")));

        assertThat(fixture.service().getFilteredAtomicGoalIds(
                        LANDSCAPE_ID, PERSONAL_CURRICULUM, null, false))
                .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);

        ProjectionSets projection = projectionSets(fixture.service());
        assertThat(projection.seedAtomicGoalIds()).containsExactly(TARGET_ID);
        assertThat(projection.learningAtomicGoalIds())
                .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
        assertThat(projection.targetGoalIds()).containsExactlyInAnyOrderElementsOf(projection.learningAtomicGoalIds());
        assertThat(projection.prerequisiteOnlyGoalIds()).isEmpty();
    }

    @Test
    void externalPrerequisiteOnlyGoalEntryHydratesExactlyOneStructuralGoal() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(EXTERNAL_PREREQUISITE_ID, "prerequisiteOnly")));
        fixture.learner().setStrictMode(true);
        LearningGoal externalPrerequisite = atomicGoal(
                EXTERNAL_PREREQUISITE_ID,
                List.of());
        LearningGoal externalChild = atomicGoal(EXTERNAL_PREREQUISITE_CHILD_ID, List.of());
        when(fixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_ID))
                .thenReturn(externalPrerequisite);
        when(fixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_CHILD_ID))
                .thenReturn(externalChild);
        fixture.landscape().getGoals().stream()
                .filter(goal -> TARGET_ID.equals(goal.getId()))
                .findFirst()
                .orElseThrow()
                .setRequires(List.of(EXTERNAL_PREREQUISITE_ID));
        Mastery externalMastery = new Mastery(
                fixture.learner(),
                EXTERNAL_PREREQUISITE_ID,
                1.0);
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), TARGET_ID)));

        ProjectionSets projection = projectionSets(fixture.service());

        assertThat(projection.seedAtomicGoalIds()).containsExactly(TARGET_ID);
        assertThat(projection.targetGoalIds()).containsExactlyInAnyOrder(TARGET_ID, EXTERNAL_PREREQUISITE_ID);
        assertThat(projection.prerequisiteOnlyGoalIds()).isEmpty();
        assertThat(projection.structuralGoalIds())
                .contains(EXTERNAL_PREREQUISITE_ID)
                .doesNotContain(EXTERNAL_PREREQUISITE_CHILD_ID);
        assertThat(projection.visibleGoalIds()).contains(EXTERNAL_PREREQUISITE_ID)
                .doesNotContain(EXTERNAL_PREREQUISITE_CHILD_ID);
        assertThat(fixture.service().getFrontier(LEARNER_ID)).isEmpty();
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id).doesNotContain(TARGET_ID);
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(externalMastery));
        assertThat(fixture.service().getFrontier(LEARNER_ID)).containsExactly(TARGET_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id).containsExactly(TARGET_ID);
    }

    @Test
    void externalPrerequisiteOnlyCanonicalSubtreeHydratesAllStructuralDescendants() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                canonicalSubtree(EXTERNAL_PREREQUISITE_ROOT_ID, "prerequisiteOnly")));
        LearningGoal externalRoot = clusterGoal(
                EXTERNAL_PREREQUISITE_ROOT_ID,
                List.of(EXTERNAL_PREREQUISITE_ID));
        LearningGoal externalPrerequisite = clusterGoal(
                EXTERNAL_PREREQUISITE_ID,
                List.of(EXTERNAL_PREREQUISITE_CHILD_ID));
        LearningGoal externalChild = atomicGoal(EXTERNAL_PREREQUISITE_CHILD_ID, List.of());
        when(fixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_ROOT_ID))
                .thenReturn(externalRoot);
        when(fixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_ID))
                .thenReturn(externalPrerequisite);
        when(fixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_CHILD_ID))
                .thenReturn(externalChild);

        ProjectionSets projection = projectionSets(fixture.service());

        assertThat(projection.seedAtomicGoalIds()).containsExactly(TARGET_ID);
        assertThat(projection.targetGoalIds())
                .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
        assertThat(projection.prerequisiteOnlyGoalIds())
                .containsExactlyInAnyOrder(
                        EXTERNAL_PREREQUISITE_ROOT_ID,
                        EXTERNAL_PREREQUISITE_ID,
                        EXTERNAL_PREREQUISITE_CHILD_ID);
        assertThat(projection.structuralGoalIds())
                .contains(
                        EXTERNAL_PREREQUISITE_ROOT_ID,
                        EXTERNAL_PREREQUISITE_ID,
                        EXTERNAL_PREREQUISITE_CHILD_ID);
        assertThat(projection.visibleGoalIds())
                .doesNotContain(
                        EXTERNAL_PREREQUISITE_ROOT_ID,
                        EXTERNAL_PREREQUISITE_ID,
                        EXTERNAL_PREREQUISITE_CHILD_ID);
    }

    @Test
    void mathematicsRootSupportChecksOnlyRequiredChainAndNeverEnrollsUnneededGoals() {
        for (boolean strictMode : List.of(false, true)) {
            Fixture fixture = fixture(view(
                    goalEntry(TARGET_ID),
                    canonicalSubtree(EXTERNAL_PREREQUISITE_ROOT_ID, "prerequisiteOnly")));
            fixture.learner().setStrictMode(strictMode);
            String unusedMathematicsId = "unused-mathematics";
            LearningGoal root = clusterGoal(EXTERNAL_PREREQUISITE_ROOT_ID,
                    List.of(EXTERNAL_PREREQUISITE_ID, EXTERNAL_PREREQUISITE_CHILD_ID, unusedMathematicsId));
            LearningGoal required = atomicGoal(EXTERNAL_PREREQUISITE_ID,
                    List.of(EXTERNAL_PREREQUISITE_CHILD_ID));
            LearningGoal foundation = atomicGoal(EXTERNAL_PREREQUISITE_CHILD_ID, List.of());
            // This unused leaf is unmastered and even has an unresolved requirement.
            // Lookup support does not make its requirement an obligation of TARGET_ID.
            LearningGoal unused = atomicGoal(unusedMathematicsId, List.of("unknown-unused-mathematics"));
            for (LearningGoal mathematicsGoal : List.of(root, required, foundation, unused)) {
                when(fixture.landscapeService().getGoalDefinition(mathematicsGoal.getId()))
                        .thenReturn(mathematicsGoal);
            }
            fixture.landscape().getGoals().stream()
                    .filter(goal -> TARGET_ID.equals(goal.getId()))
                    .findFirst().orElseThrow().setRequires(List.of(EXTERNAL_PREREQUISITE_ID));
            when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                    .thenReturn(List.of(new PlannedGoal(fixture.learner(), TARGET_ID)));
            Mastery requiredMastery = new Mastery(fixture.learner(), EXTERNAL_PREREQUISITE_ID, 1.0);
            ProjectionSets projection = projectionSets(fixture.service());
            assertThat(projection.seedAtomicGoalIds()).containsExactly(TARGET_ID);
            assertThat(projection.targetGoalIds()).containsExactlyInAnyOrder(
                    TARGET_ID, EXTERNAL_PREREQUISITE_ID, EXTERNAL_PREREQUISITE_CHILD_ID);
            assertThat(projection.prerequisiteOnlyGoalIds()).containsExactlyInAnyOrder(
                    EXTERNAL_PREREQUISITE_ROOT_ID, unusedMathematicsId);
            assertThat(fixture.service().getFilteredAtomicGoalIds(
                    LANDSCAPE_ID, PERSONAL_CURRICULUM, null, false)).containsExactlyInAnyOrder(
                            TARGET_ID, EXTERNAL_PREREQUISITE_ID, EXTERNAL_PREREQUISITE_CHILD_ID);
            // Strict mode still requires the immediate supporting goal; normal
            // mode ignores that valid requirement outside the selected focus.
            when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                    .thenReturn(List.of());
            assertThat(fixture.service().getFrontier(LEARNER_ID))
                    .containsExactlyElementsOf(strictMode ? List.of() : List.of(TARGET_ID));
            assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                    .extracting(FrontierGoal::id)
                    .containsExactlyElementsOf(strictMode ? List.of() : List.of(TARGET_ID));

            // Mastering the intermediate leaves its foundation required in strict
            // mode. Unrelated support leaves never become target obligations.
            when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                    .thenReturn(List.of(requiredMastery));
            assertThat(fixture.service().getFrontier(LEARNER_ID))
                    .containsExactlyElementsOf(strictMode ? List.of() : List.of(TARGET_ID));
            assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                    .extracting(FrontierGoal::id)
                    .containsExactlyElementsOf(strictMode ? List.of() : List.of(TARGET_ID));
            assertThat(fixture.service().getMastery(LEARNER_ID))
                    .doesNotContainKeys(EXTERNAL_PREREQUISITE_CHILD_ID, unusedMathematicsId);

            when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                    .thenReturn(List.of(requiredMastery,
                            new Mastery(fixture.learner(), EXTERNAL_PREREQUISITE_CHILD_ID, 1.0)));
            assertThat(fixture.service().getFrontier(LEARNER_ID)).containsExactly(TARGET_ID);
            assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                    .extracting(FrontierGoal::id).containsExactly(TARGET_ID);
            assertThat(fixture.service().getMastery(LEARNER_ID)).doesNotContainKey(unusedMathematicsId);
            verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
            verify(fixture.masteryRepository(), never()).saveAll(any());
        }
    }

    @Test
    void unknownExternalPrerequisiteOnlyReferenceMakesProjectionInvalid() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry("unknown-external-prerequisite", "prerequisiteOnly")));

        assertThatThrownBy(() -> projectionSets(fixture.service()))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Invalid prerequisiteOnly composition reference")
                .hasMessageContaining("unknown-external-prerequisite")
                .hasMessageContaining("does not resolve");
    }

    @Test
    void externalPrerequisiteOnlyClusterGoalEntryRetainsItsKnownCanonicalBasis() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(EXTERNAL_PREREQUISITE_ROOT_ID, "prerequisiteOnly")));
        when(fixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_ROOT_ID))
                .thenReturn(clusterGoal(
                        EXTERNAL_PREREQUISITE_ROOT_ID,
                        List.of(EXTERNAL_PREREQUISITE_CHILD_ID)));
        assertThatThrownBy(() -> projectionSets(fixture.service()))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Invalid prerequisiteOnly composition reference")
                .hasMessageContaining(EXTERNAL_PREREQUISITE_CHILD_ID)
                .hasMessageContaining("unknown goal");
        when(fixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_CHILD_ID))
                .thenReturn(atomicGoal(EXTERNAL_PREREQUISITE_CHILD_ID, List.of()));

        ProjectionSets projection = projectionSets(fixture.service());
        assertThat(projection.seedAtomicGoalIds()).containsExactly(TARGET_ID);
        assertThat(projection.prerequisiteOnlyGoalIds())
                .contains(EXTERNAL_PREREQUISITE_ROOT_ID, EXTERNAL_PREREQUISITE_CHILD_ID);
        assertThat(projection.structuralGoalIds())
                .contains(EXTERNAL_PREREQUISITE_ROOT_ID, EXTERNAL_PREREQUISITE_CHILD_ID);
        assertThat(projection.learningAtomicGoalIds())
                .doesNotContain(EXTERNAL_PREREQUISITE_ROOT_ID, EXTERNAL_PREREQUISITE_CHILD_ID);
    }

    @Test
    void externalTargetOrMixedRoleReferenceValidatesIdentityWithoutSelectingExternalSeeds() {
        Fixture targetFixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(EXTERNAL_PREREQUISITE_ID)));
        when(targetFixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_ID))
                .thenReturn(atomicGoal(EXTERNAL_PREREQUISITE_ID, List.of()));

        Fixture mixedRoleFixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(EXTERNAL_PREREQUISITE_ID),
                goalEntry(EXTERNAL_PREREQUISITE_ID, "prerequisiteOnly")));
        when(mixedRoleFixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_ID))
                .thenReturn(atomicGoal(EXTERNAL_PREREQUISITE_ID, List.of()));

        for (ProjectionSets projection : List.of(
                projectionSets(targetFixture.service()),
                projectionSets(mixedRoleFixture.service()))) {
            assertThat(projection.seedAtomicGoalIds()).containsExactly(TARGET_ID);
            assertThat(projection.targetGoalIds())
                    .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
            assertThat(projection.prerequisiteOnlyGoalIds())
                    .doesNotContain(EXTERNAL_PREREQUISITE_ID);
            assertThat(projection.structuralGoalIds())
                    .contains(EXTERNAL_PREREQUISITE_ID);
            assertThat(projection.visibleGoalIds())
                    .doesNotContain(EXTERNAL_PREREQUISITE_ID);
        }
    }

    @Test
    void explicitPrerequisiteOnlyGoalBlocksAndReleasesTargetUsingGlobalMastery() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(PREREQUISITE_ID, "prerequisiteOnly")));
        fixture.learner().setStrictMode(true);
        // This test isolates a single direct prerequisite; chains have their own tests.
        fixture.landscape().getGoals().stream()
                .filter(goal -> PREREQUISITE_ID.equals(goal.getId()))
                .findFirst().orElseThrow().setRequires(List.of());
        Mastery prerequisiteMastery = new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0);
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of())
                .thenReturn(List.of(prerequisiteMastery))
                .thenReturn(List.of(prerequisiteMastery));

        assertThat(fixture.service().getFrontier(LEARNER_ID)).containsExactly(PREREQUISITE_ID);
        assertThat(fixture.service().getFrontier(LEARNER_ID)).containsExactly(TARGET_ID);

        assertThat(fixture.service().getMastery(LEARNER_ID))
                .containsEntry(PREREQUISITE_ID, 1.0);
        assertThat(fixture.service().getFilteredAtomicGoalIds(
                        LANDSCAPE_ID, PERSONAL_CURRICULUM, null, false))
                .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID)
                .doesNotContain(TRANSITIVE_PREREQUISITE_ID);
    }

    @Test
    void explicitPhysicsMethodTargetsUnlockAstronomyOnlyAfterEachPrerequisiteIsMastered() throws Exception {
        Fixture fixture = physicsSourceRouteFixture("target");

        assertPhysicsSourceRouteFrontier(fixture, Set.of(), OBSERVATION_ID, SI_UNITS_ID);
        assertPhysicsSourceRouteFrontier(fixture, Set.of(OBSERVATION_ID), MODELS_ID, SI_UNITS_ID);
        assertPhysicsSourceRouteFrontier(fixture, Set.of(OBSERVATION_ID, MODELS_ID), SI_UNITS_ID);
        assertPhysicsSourceRouteFrontier(
                fixture, Set.of(OBSERVATION_ID, MODELS_ID, SI_UNITS_ID), SOURCE_CRITIQUE_ID);
        assertPhysicsSourceRouteFrontier(
                fixture, Set.copyOf(PHYSICS_METHOD_IDS),
                SOLAR_SYSTEM_CLASSIFICATION_ID, OPEN_COSMOLOGICAL_QUESTIONS_ID);
    }

    @Test
    void omittedOrPrerequisiteOnlyPhysicsMethodsBecomeRequiredLearnableAstronomyPreparation() throws Exception {
        for (String methodRole : List.of("omitted", "prerequisiteOnly")) {
            Fixture fixture = physicsSourceRouteFixture(methodRole);

            ProjectionSets projection = projectionSets(fixture.service());
            assertThat(projection.seedAtomicGoalIds()).containsExactlyInAnyOrder(
                    SOLAR_SYSTEM_CLASSIFICATION_ID, OPEN_COSMOLOGICAL_QUESTIONS_ID);
            assertThat(projection.learningAtomicGoalIds()).containsAll(PHYSICS_METHOD_IDS);
            assertThat(projection.prerequisiteOnlyGoalIds()).doesNotContainAnyElementsOf(PHYSICS_METHOD_IDS);
            assertThat(fixture.service().getFilteredAtomicGoalIds(
                            LANDSCAPE_ID, PERSONAL_CURRICULUM, null, false))
                    .containsExactlyInAnyOrderElementsOf(projection.learningAtomicGoalIds());
            assertPhysicsSourceRouteFrontier(fixture, Set.of(), OBSERVATION_ID, SI_UNITS_ID);
            assertPhysicsSourceRouteFrontier(fixture, Set.of(OBSERVATION_ID, MODELS_ID, SI_UNITS_ID), SOURCE_CRITIQUE_ID);
            assertPhysicsSourceRouteFrontier(fixture, Set.copyOf(PHYSICS_METHOD_IDS),
                    SOLAR_SYSTEM_CLASSIFICATION_ID, OPEN_COSMOLOGICAL_QUESTIONS_ID);
        }
    }

    @Test
    void missingInheritedOrTransitiveManualRoleDoesNotExcludeRequiredLearning() {
        for (boolean inherited : List.of(false, true)) {
            String target = inherited ? OUTSIDE_TARGET_ID : TARGET_ID;
            for (String omitted : List.of(PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID)) {
                for (boolean strict : List.of(false, true)) {
                    for (boolean mastered : List.of(false, true)) {
                        List<Map<String, Object>> entries = new ArrayList<>(List.of(goalEntry(target)));
                        for (String id : List.of(PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID)) {
                            if (!id.equals(omitted)) entries.add(goalEntry(id, "prerequisiteOnly"));
                        }
                        Fixture fixture = fixture(view(entries.toArray(Map[]::new)));
                        if (inherited) {
                            fixture.landscape().getGoals().stream().filter(goal -> ROOT_CLUSTER_ID.equals(goal.getId()))
                                    .findFirst().orElseThrow().setRequires(List.of(PREREQUISITE_ID));
                            fixture.landscape().getGoals().stream().filter(goal -> ROOT_CLUSTER_ID.equals(goal.getId()))
                                    .findFirst().orElseThrow().setContains(List.of(target));
                            // A null direct list must not suppress canonical inherited demand.
                            fixture.landscape().getGoals().stream().filter(goal -> target.equals(goal.getId()))
                                    .findFirst().orElseThrow().setRequires(null);
                        }
                        fixture.learner().setStrictMode(strict);
                        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                                .thenReturn(List.of(new PlannedGoal(fixture.learner(), target)));
                        List<Mastery> stored = mastered ? List.of(
                                new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0),
                                new Mastery(fixture.learner(), TRANSITIVE_PREREQUISITE_ID, 1.0)) : List.of();
                        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID)).thenReturn(stored);
                        ProjectionSets projection = projectionSets(fixture.service());
                        assertThat(projection.seedAtomicGoalIds()).containsExactly(target);
                        assertThat(projection.learningAtomicGoalIds())
                                .containsExactlyInAnyOrder(target, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
                        assertThat(projection.prerequisiteOnlyGoalIds())
                                .doesNotContain(PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
                        boolean targetAvailable = !strict || mastered;
                        assertThat(frontierPaths(fixture, List.of(target)).values()).allSatisfy(ids ->
                                assertThat(ids.contains(target)).isEqualTo(targetAvailable));
                        assertThat(fixture.service().getMastery(LEARNER_ID)).hasSize(stored.size());
                        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
                        verify(fixture.masteryRepository(), never()).saveAll(any());
                    }
                }
            }
        }
    }

    @Test
    void completeExplicitInheritedAndTransitiveRolesPreserveFocusAndStrictMasteryChecks() {
        for (boolean inherited : List.of(false, true)) {
            String target = inherited ? OUTSIDE_TARGET_ID : TARGET_ID;
            for (String role : List.of("target", "prerequisiteOnly")) {
                Fixture fixture = fixture(view(goalEntry(target), goalEntry(PREREQUISITE_ID, role),
                        goalEntry(TRANSITIVE_PREREQUISITE_ID, role)));
                if (inherited) {
                    fixture.landscape().getGoals().stream().filter(goal -> ROOT_CLUSTER_ID.equals(goal.getId()))
                            .findFirst().orElseThrow().setRequires(List.of(PREREQUISITE_ID));
                    fixture.landscape().getGoals().stream().filter(goal -> ROOT_CLUSTER_ID.equals(goal.getId()))
                            .findFirst().orElseThrow().setContains(List.of(target));
                }
                when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                        .thenReturn(List.of(new PlannedGoal(fixture.learner(), target)));
                assertThat(frontierPaths(fixture, List.of(target)).values()).allSatisfy(ids ->
                        assertThat(ids).contains(target));
                fixture.learner().setStrictMode(true);
                assertThat(frontierPaths(fixture, List.of(target)).values()).allSatisfy(ids ->
                        assertThat(ids).doesNotContain(target));
                when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID)).thenReturn(List.of(
                        new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0),
                        new Mastery(fixture.learner(), TRANSITIVE_PREREQUISITE_ID, 1.0)));
                assertThat(frontierPaths(fixture, List.of(target)).values()).allSatisfy(ids ->
                        assertThat(ids).contains(target));
                assertThat(fixture.service().getMastery(LEARNER_ID))
                        .containsExactlyInAnyOrderEntriesOf(Map.of(PREREQUISITE_ID, 1.0, TRANSITIVE_PREREQUISITE_ID, 1.0));
                verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
                verify(fixture.masteryRepository(), never()).saveAll(any());
            }
        }
    }

    @Test
    void requiredClusterKeepsItsIdentityWithoutRoleDutyFromAtomicExpansion() {
        Fixture fixture = fixture(view(goalEntry(OUTSIDE_TARGET_ID),
                canonicalSubtree(NESTED_CLUSTER_ID, "prerequisiteOnly")));
        fixture.landscape().setGoals(List.of(
                clusterGoal(ROOT_CLUSTER_ID, List.of(OUTSIDE_TARGET_ID, NESTED_CLUSTER_ID)),
                clusterGoal(NESTED_CLUSTER_ID, List.of(PREREQUISITE_ID)),
                atomicGoal(PREREQUISITE_ID, List.of(TRANSITIVE_PREREQUISITE_ID)),
                atomicGoal(TRANSITIVE_PREREQUISITE_ID, List.of()),
                atomicGoal(OUTSIDE_TARGET_ID, List.of(NESTED_CLUSTER_ID))));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID)));
        Object projection = ReflectionTestUtils.invokeMethod(fixture.service(), "getGoalProjection", LANDSCAPE_ID, PERSONAL_CURRICULUM);
        Map<String, LearningGoal> graph = ReflectionTestUtils.invokeMethod(fixture.service(), "prerequisiteGraph", fixture.learner(), projection);
        assertThat(graph.get(NESTED_CLUSTER_ID).getType()).isEqualTo("cluster");
        assertThat(graph.get(NESTED_CLUSTER_ID).getContains()).containsExactly(PREREQUISITE_ID);
        var topology = new CompletionProfileCompiler().normalizePrerequisites(graph);
        assertThat(topology.transitiveGoalPrerequisites(OUTSIDE_TARGET_ID)).containsExactly(NESTED_CLUSTER_ID);
        assertThat(topology.transitivePrerequisites(OUTSIDE_TARGET_ID))
                .containsExactlyInAnyOrder(PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
        assertThat(projectionSets(fixture.service()).seedAtomicGoalIds()).containsExactly(OUTSIDE_TARGET_ID);
        assertThat(projectionSets(fixture.service()).targetGoalIds())
                .contains(OUTSIDE_TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
        assertThat(projectionSets(fixture.service()).prerequisiteOnlyGoalIds()).doesNotContain(TRANSITIVE_PREREQUISITE_ID);
        assertThat(frontierPaths(fixture, List.of(OUTSIDE_TARGET_ID)).values()).allSatisfy(ids ->
                assertThat(ids).contains(OUTSIDE_TARGET_ID));
        fixture.learner().setStrictMode(true);
        assertThat(frontierPaths(fixture, List.of(OUTSIDE_TARGET_ID)).values()).allSatisfy(ids ->
                assertThat(ids).doesNotContain(OUTSIDE_TARGET_ID));
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID)).thenReturn(List.of(
                new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0),
                new Mastery(fixture.learner(), TRANSITIVE_PREREQUISITE_ID, 1.0)));
        assertThat(frontierPaths(fixture, List.of(OUTSIDE_TARGET_ID)).values()).allSatisfy(ids ->
                assertThat(ids).contains(OUTSIDE_TARGET_ID));
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
    }

    @Test
    void unknownDirectPrerequisiteInvalidatesAllFrontierPathsInEitherMode() {
        for (boolean strictMode : List.of(false, true)) {
            Fixture fixture = fixture(view(goalEntry(TARGET_ID)));
            fixture.learner().setStrictMode(strictMode);
            fixture.landscape().getGoals().stream()
                    .filter(goal -> TARGET_ID.equals(goal.getId()))
                    .findFirst().orElseThrow()
                    .setRequires(List.of("unknown-mathematics-prerequisite"));
            when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                    .thenReturn(List.of(new PlannedGoal(fixture.learner(), TARGET_ID)));

            assertInvalidFrontierPaths(fixture, List.of(TARGET_ID));
        }
    }

    @Test
    void strictSelectedTargetPrerequisiteOutsideFocusBlocksUntilStoredMasteryReleasesIt() {
        Fixture fixture = fixture(view(goalEntry(TARGET_ID), goalEntry(PREREQUISITE_ID)));
        fixture.learner().setStrictMode(true);
        // Isolate the focus boundary from transitive prerequisite checks.
        fixture.landscape().getGoals().stream()
                .filter(goal -> PREREQUISITE_ID.equals(goal.getId()))
                .findFirst().orElseThrow().setRequires(List.of());
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), TARGET_ID)));

        assertThat(fixture.service().getFrontier(LEARNER_ID)).doesNotContain(TARGET_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id).doesNotContain(TARGET_ID);

        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));
        assertThat(fixture.service().getFrontier(LEARNER_ID)).containsExactly(TARGET_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id).containsExactly(TARGET_ID);
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
    }

    @Test
    void normalFocusUnionIgnoresValidOutsideRequirementsButPreservesInternalOrderAndMastery() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID), goalEntry(PREREQUISITE_ID), goalEntry(TRANSITIVE_PREREQUISITE_ID)));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), TARGET_ID),
                        new PlannedGoal(fixture.learner(), PREREQUISITE_ID)));

        assertBothFrontiers(fixture, PREREQUISITE_ID);
        assertThat(fixture.service().getUncompactedRichFrontierForFocus(LEARNER_ID,
                List.of(TARGET_ID, PREREQUISITE_ID))).extracting(FrontierGoal::id)
                .containsExactly(PREREQUISITE_ID);
        assertThat(fixture.service().getMastery(LEARNER_ID)).isEmpty();

        fixture.learner().setStrictMode(true);
        assertBothFrontiers(fixture);
        fixture.learner().setStrictMode(false);
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));
        assertBothFrontiers(fixture, TARGET_ID);
        assertThat(fixture.service().getMastery(LEARNER_ID))
                .containsOnlyKeys(PREREQUISITE_ID).containsEntry(PREREQUISITE_ID, 1.0);
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
    }

    @Test
    void normalFocusRetainsDemandThroughAnOutsideIntermediateThatReentersTheFocus() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID), goalEntry(PREREQUISITE_ID), goalEntry(TRANSITIVE_PREREQUISITE_ID)));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), TARGET_ID),
                        new PlannedGoal(fixture.learner(), TRANSITIVE_PREREQUISITE_ID)));

        assertBothFrontiers(fixture, TRANSITIVE_PREREQUISITE_ID);
        fixture.learner().setStrictMode(true);
        assertBothFrontiers(fixture, TRANSITIVE_PREREQUISITE_ID);
    }

    @Test
    void redundantShortcutPreservesAllFourFrontierPathsAcrossMasteryModesAndFocusBoundaries() {
        for (boolean strict : List.of(false, true)) {
            for (List<String> focus : List.of(List.of(TARGET_ID),
                    List.of(TARGET_ID, TRANSITIVE_PREREQUISITE_ID),
                    List.of(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID))) {
                for (int mask = 0; mask < 8; mask++) {
                    Fixture fixture = fixture(view(goalEntry(TARGET_ID), goalEntry(PREREQUISITE_ID),
                            goalEntry(TRANSITIVE_PREREQUISITE_ID)));
                    fixture.learner().setStrictMode(strict);
                    when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                            .thenReturn(focus.stream().map(id -> new PlannedGoal(fixture.learner(), id)).toList());
                    List<Mastery> stored = new java.util.ArrayList<>();
                    List<String> ids = List.of(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
                    for (int bit = 0; bit < ids.size(); bit++) if ((mask & 1 << bit) != 0)
                        stored.add(new Mastery(fixture.learner(), ids.get(bit), 1.0));
                    when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID)).thenReturn(stored);
                    boolean expected = (mask & 1) == 0
                            && (!(strict || focus.contains(PREREQUISITE_ID)) || (mask & 2) != 0)
                            && (!(strict || focus.contains(TRANSITIVE_PREREQUISITE_ID)) || (mask & 4) != 0);
                    var before = frontierPaths(fixture, focus);
                    assertThat(before.values()).allSatisfy(frontierIds ->
                            assertThat(frontierIds.contains(TARGET_ID)).isEqualTo(expected));
                    fixture.landscape().getGoals().stream().filter(goal -> TARGET_ID.equals(goal.getId()))
                            .findFirst().orElseThrow().setRequires(List.of(PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID));
                    assertThat(frontierPaths(fixture, focus)).isEqualTo(before);
                    assertThat(fixture.service().getMastery(LEARNER_ID)).containsExactlyInAnyOrderEntriesOf(
                            stored.stream().collect(java.util.stream.Collectors.toMap(Mastery::getGoalKey, Mastery::getValue)));
                    verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
                    verify(fixture.masteryRepository(), never()).saveAll(any());
                }
            }
        }
    }

    @Test
    void unknownReferenceBehindMasteredOutsideIntermediateFailsClosedInAllFourPaths() {
        for (boolean strict : List.of(false, true)) {
          for (String unknown : List.of("unknown-behind-mastered-intermediate",
                  "wrong-owner:" + TRANSITIVE_PREREQUISITE_ID, LANDSCAPE_ID + ":unknown-qualified-goal")) {
            Fixture fixture = fixture(view(goalEntry(TARGET_ID), goalEntry(PREREQUISITE_ID),
                    goalEntry(TRANSITIVE_PREREQUISITE_ID)));
            fixture.learner().setStrictMode(strict);
            List<String> focus = List.of(TARGET_ID, TRANSITIVE_PREREQUISITE_ID);
            when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                    .thenReturn(focus.stream().map(id -> new PlannedGoal(fixture.learner(), id)).toList());
            when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                    .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));
            fixture.landscape().getGoals().stream().filter(goal -> PREREQUISITE_ID.equals(goal.getId()))
                    .findFirst().orElseThrow().setRequires(List.of(unknown));
            assertInvalidFrontierPaths(fixture, focus);
            verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
            verify(fixture.masteryRepository(), never()).saveAll(any());
          }
        }
    }

    private Map<String, List<String>> frontierPaths(Fixture fixture, List<String> focus) {
        return Map.of(
                "simple", fixture.service().getFrontier(LEARNER_ID).stream().sorted().toList(),
                "rich", fixture.service().getRichFrontier(LEARNER_ID).stream().map(FrontierGoal::id).sorted().toList(),
                "uncompacted", fixture.service().getUncompactedRichFrontier(LEARNER_ID).stream()
                        .map(FrontierGoal::id).sorted().toList(),
                "prospective-focus", fixture.service().getUncompactedRichFrontierForFocus(LEARNER_ID, focus).stream()
                        .map(FrontierGoal::id).sorted().toList());
    }

    /**
     * A graph that is not strictly compilable stays readable with its seed scope, but a
     * broken demand never becomes a successful one: no frontier path offers a goal.
     */
    private void assertInvalidFrontierPaths(Fixture fixture, List<String> focus) {
        assertThat(frontierPaths(fixture, focus).values()).allSatisfy(ids -> assertThat(ids).isEmpty());
        Object projection = ReflectionTestUtils.invokeMethod(
                fixture.service(), "getGoalProjection", LANDSCAPE_ID, PERSONAL_CURRICULUM);
        assertThat((Object) ReflectionTestUtils.invokeMethod(projection, "learningScope"))
                .as("no derived learning basis is claimed").isNull();
    }

    @Test
    void normalFocusRetainsAnInternalRequirementInheritedFromAnOutsideAncestor() {
        Fixture fixture = fixture(view(goalEntry(OUTSIDE_TARGET_ID), goalEntry(PREREQUISITE_ID),
                goalEntry(TRANSITIVE_PREREQUISITE_ID)));
        fixture.landscape().getGoals().stream().filter(goal -> ROOT_CLUSTER_ID.equals(goal.getId()))
                .findFirst().orElseThrow().setRequires(List.of(PREREQUISITE_ID));
        fixture.landscape().getGoals().stream().filter(goal -> ROOT_CLUSTER_ID.equals(goal.getId()))
                .findFirst().orElseThrow().setContains(List.of(OUTSIDE_TARGET_ID));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID),
                        new PlannedGoal(fixture.learner(), PREREQUISITE_ID)));
        assertBothFrontiers(fixture, PREREQUISITE_ID);
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));
        assertBothFrontiers(fixture, OUTSIDE_TARGET_ID);
    }

    @Test
    void directCanonicalClusterEntryValidatesAndExposesItsActualAtomicBasis() {
        Fixture fixture = fixture(view(goalEntry(NESTED_CLUSTER_ID)));
        fixture.landscape().setGoals(List.of(
                clusterGoal(ROOT_CLUSTER_ID, List.of(NESTED_CLUSTER_ID)),
                clusterGoal(NESTED_CLUSTER_ID, List.of(PREREQUISITE_ID)),
                atomicGoal(PREREQUISITE_ID, List.of("unknown-unused-child-requirement"))));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), NESTED_CLUSTER_ID)));

        assertInvalidFrontierPaths(fixture, List.of(NESTED_CLUSTER_ID));
        // The unresolved requirement keeps the reviewed seed scope readable instead of failing the read.
        assertThat(fixture.service().getFilteredAtomicGoalIds(
                LANDSCAPE_ID, PERSONAL_CURRICULUM, null, false)).containsExactly(PREREQUISITE_ID);
        fixture.landscape().getGoals().stream().filter(goal -> PREREQUISITE_ID.equals(goal.getId()))
                .findFirst().orElseThrow().setRequires(List.of());
        assertThat(fixture.service().getFilteredAtomicGoalIds(
                LANDSCAPE_ID, PERSONAL_CURRICULUM, null, false)).containsExactly(PREREQUISITE_ID);
        assertThat(projectionSets(fixture.service()).seedAtomicGoalIds()).containsExactly(PREREQUISITE_ID);
        assertThat(frontierPaths(fixture, List.of(NESTED_CLUSTER_ID)).values())
                .allSatisfy(ids -> assertThat(ids).contains(PREREQUISITE_ID));
        assertThat(fixture.service().getMastery(LEARNER_ID)).isEmpty();
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
        LearnerRepository learners = (LearnerRepository) ReflectionTestUtils.getField(
                fixture.service(), "learnerRepository");
        verify(learners, never()).save(any(Learner.class));
        verify(fixture.plannedGoalRepository(), never()).save(any(PlannedGoal.class));
        verify(fixture.plannedGoalRepository(), never()).saveAll(any());
    }

    @Test
    void normalClusterRequirementAggregatesOnlyItsTargetChildrenInsideTheFocus() {
        Fixture fixture = fixture(view(canonicalSubtree(ROOT_CLUSTER_ID),
                goalEntry(TRANSITIVE_PREREQUISITE_ID, "prerequisiteOnly")));
        fixture.landscape().setGoals(List.of(
                clusterGoal(ROOT_CLUSTER_ID, List.of(OUTSIDE_TARGET_ID, NESTED_CLUSTER_ID)),
                clusterGoal(NESTED_CLUSTER_ID, List.of(PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID)),
                atomicGoal(PREREQUISITE_ID, List.of()), atomicGoal(TRANSITIVE_PREREQUISITE_ID, List.of()),
                atomicGoal(OUTSIDE_TARGET_ID, List.of(NESTED_CLUSTER_ID))));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID),
                        new PlannedGoal(fixture.learner(), PREREQUISITE_ID)));
        // A broad root now includes both required cluster children in F. Use
        // these separate roots to keep the deep child outside normal focus.
        assertThat(projectionSets(fixture.service()).learningAtomicGoalIds())
                .containsExactlyInAnyOrder(OUTSIDE_TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));

        assertThat(fixture.service().getFrontier(LEARNER_ID)).contains(OUTSIDE_TARGET_ID)
                .doesNotContain(TRANSITIVE_PREREQUISITE_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID)).extracting(FrontierGoal::id)
                .contains(OUTSIDE_TARGET_ID).doesNotContain(TRANSITIVE_PREREQUISITE_ID);
        fixture.learner().setStrictMode(true);
        assertThat(fixture.service().getFrontier(LEARNER_ID)).doesNotContain(OUTSIDE_TARGET_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID)).extracting(FrontierGoal::id)
                .doesNotContain(OUTSIDE_TARGET_ID);
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
    }

    @Test
    void aClusterWithAnEmptyAtomicFocusBasisCreatesNoStoredMasteryObligation() {
        Fixture fixture = fixture(view(goalEntry(OUTSIDE_TARGET_ID),
                canonicalSubtree(NESTED_CLUSTER_ID, "prerequisiteOnly")));
        fixture.landscape().setGoals(List.of(
                clusterGoal(ROOT_CLUSTER_ID, List.of(OUTSIDE_TARGET_ID, NESTED_CLUSTER_ID)),
                clusterGoal(NESTED_CLUSTER_ID, List.of(TRANSITIVE_PREREQUISITE_ID)),
                atomicGoal(TRANSITIVE_PREREQUISITE_ID, List.of()),
                atomicGoal(OUTSIDE_TARGET_ID, List.of(NESTED_CLUSTER_ID))));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID)));
        assertBothFrontiers(fixture, OUTSIDE_TARGET_ID);
        fixture.learner().setStrictMode(true);
        assertBothFrontiers(fixture);
        assertThat(fixture.service().getMastery(LEARNER_ID)).isEmpty();
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
    }

    @Test
    void normalClusterBasisTraversesOutsideClustersToTheirExplicitTargetDescendants() {
        Fixture fixture = fixture(view(canonicalSubtree(ROOT_CLUSTER_ID),
                canonicalSubtree(NESTED_CLUSTER_ID, "prerequisiteOnly"), goalEntry(PREREQUISITE_ID),
                goalEntry(OUTSIDE_TARGET_ID)));
        fixture.landscape().setGoals(List.of(
                clusterGoal(ROOT_CLUSTER_ID, List.of(NESTED_CLUSTER_ID)),
                clusterGoal(NESTED_CLUSTER_ID, List.of(PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID)),
                atomicGoal(PREREQUISITE_ID, List.of()), atomicGoal(TRANSITIVE_PREREQUISITE_ID, List.of()),
                atomicGoal(OUTSIDE_TARGET_ID, List.of(ROOT_CLUSTER_ID))));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), PREREQUISITE_ID),
                        new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID)));
        assertThat(projectionSets(fixture.service()).seedAtomicGoalIds())
                .containsExactlyInAnyOrder(PREREQUISITE_ID, OUTSIDE_TARGET_ID);
        assertThat(projectionSets(fixture.service()).targetGoalIds())
                .contains(ROOT_CLUSTER_ID, PREREQUISITE_ID, OUTSIDE_TARGET_ID, TRANSITIVE_PREREQUISITE_ID)
                .doesNotContain(NESTED_CLUSTER_ID);
        assertThat(fixture.service().getFrontier(LEARNER_ID)).doesNotContain(OUTSIDE_TARGET_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID)).extracting(FrontierGoal::id)
                .doesNotContain(OUTSIDE_TARGET_ID);
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));
        assertThat(fixture.service().getFrontier(LEARNER_ID)).contains(OUTSIDE_TARGET_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID)).extracting(FrontierGoal::id)
                .contains(OUTSIDE_TARGET_ID);
        fixture.learner().setStrictMode(true);
        assertThat(fixture.service().getFrontier(LEARNER_ID)).doesNotContain(OUTSIDE_TARGET_ID);
    }

    @Test
    void normalClusterBasisRetainsAnExtensionWhenItsGlobalCoreSiblingIsOutsideFocus() {
        Fixture fixture = fixture(view(goalEntry(OUTSIDE_TARGET_ID),
                canonicalSubtree(NESTED_CLUSTER_ID, "prerequisiteOnly"),
                goalEntry(TRANSITIVE_PREREQUISITE_ID)));
        LearningGoal core = atomicGoal(PREREQUISITE_ID, List.of());
        core.setTags(List.of("GK"));
        LearningGoal extension = atomicGoal(TRANSITIVE_PREREQUISITE_ID, List.of());
        extension.setTags(List.of("LK"));
        fixture.landscape().setGoals(List.of(
                clusterGoal(ROOT_CLUSTER_ID, List.of(OUTSIDE_TARGET_ID, NESTED_CLUSTER_ID)),
                clusterGoal(NESTED_CLUSTER_ID, List.of(PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID)),
                core, extension, atomicGoal(OUTSIDE_TARGET_ID, List.of(NESTED_CLUSTER_ID))));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID),
                        new PlannedGoal(fixture.learner(), TRANSITIVE_PREREQUISITE_ID)));
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));
        assertBothFrontiers(fixture, TRANSITIVE_PREREQUISITE_ID);
        fixture.learner().setStrictMode(true);
        assertBothFrontiers(fixture, TRANSITIVE_PREREQUISITE_ID);
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0),
                        new Mastery(fixture.learner(), TRANSITIVE_PREREQUISITE_ID, 1.0)));
        assertBothFrontiers(fixture, OUTSIDE_TARGET_ID);
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
    }

    private void assertBothFrontiers(Fixture fixture, String... expected) {
        assertThat(fixture.service().getFrontier(LEARNER_ID)).containsExactlyInAnyOrder(expected);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID)).extracting(FrontierGoal::id)
                .containsExactlyInAnyOrder(expected);
    }

    @Test
    void simpleFrontierRetainsTransitiveDemandAcrossMasteredIntermediate() {
        assertMasteredIntermediateRetainsDemand(false);
    }

    @Test
    void richFrontierRetainsTransitiveDemandAcrossMasteredIntermediate() {
        assertMasteredIntermediateRetainsDemand(true);
    }

    private void assertMasteredIntermediateRetainsDemand(boolean richFrontier) {
        for (boolean strictMode : List.of(false, true)) {
            for (String mathematicsRole : List.of("target", "prerequisiteOnly")) {
                Fixture fixture = fixture(view(
                        goalEntry(TARGET_ID), goalEntry(PREREQUISITE_ID),
                        goalEntry(EXTERNAL_PREREQUISITE_ID, mathematicsRole)));
                String mathematicsLandscapeId = "transitive-mathematics";
                SkillLandscape mathematics = new SkillLandscape();
                mathematics.setLandscapeId(mathematicsLandscapeId);
                mathematics.setGoals(List.of(atomicGoal(EXTERNAL_PREREQUISITE_ID, List.of())));
                when(fixture.landscapeService().getClosure(LANDSCAPE_ID))
                        .thenReturn(List.of(fixture.landscape(), mathematics));
                when(fixture.landscapeService().getById(mathematicsLandscapeId)).thenReturn(mathematics);
                when(fixture.compositionViewService().isAuthoritativeForLandscape(mathematicsLandscapeId))
                        .thenReturn(true);
                when(fixture.compositionViewService().findLearnerScopeView(eq(mathematicsLandscapeId), anyMap()))
                        .thenReturn(Map.of(
                                "viewId", "transitive-mathematics-view",
                                "landscapeId", mathematicsLandscapeId,
                                "rootNodes", List.of(goalEntry(EXTERNAL_PREREQUISITE_ID, mathematicsRole))));
                fixture.learner().setPersonalCurriculum("""
                        {"projection-roles":{"selected":true,"filterId":"LK"},
                         "transitive-mathematics":{"selected":true,"filterId":"LK"}}
                        """);
                fixture.learner().setStrictMode(strictMode);
                fixture.landscape().getGoals().stream()
                        .filter(goal -> PREREQUISITE_ID.equals(goal.getId()))
                        .findFirst().orElseThrow()
                        .setRequires(List.of(EXTERNAL_PREREQUISITE_ID));
                when(fixture.landscapeService().getGoalDefinition(EXTERNAL_PREREQUISITE_ID))
                        .thenReturn(atomicGoal(EXTERNAL_PREREQUISITE_ID, List.of()));
                when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                        .thenReturn("target".equals(mathematicsRole)
                                ? List.of(new PlannedGoal(fixture.learner(), TARGET_ID),
                                        new PlannedGoal(fixture.learner(), PREREQUISITE_ID),
                                        new PlannedGoal(fixture.learner(), EXTERNAL_PREREQUISITE_ID))
                                : List.of(new PlannedGoal(fixture.learner(), TARGET_ID),
                                        new PlannedGoal(fixture.learner(), PREREQUISITE_ID)));
                Mastery intermediateMastery = new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0);
                when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                        .thenReturn(List.of(intermediateMastery));
                ProjectionSets projection = projectionSets(
                        fixture.service(), fixture.learner().getPersonalCurriculum());
                assertThat(projection.targetGoalIds()).contains(EXTERNAL_PREREQUISITE_ID);
                assertThat(projection.prerequisiteOnlyGoalIds()).doesNotContain(EXTERNAL_PREREQUISITE_ID);
                assertThat(projection.seedAtomicGoalIds().contains(EXTERNAL_PREREQUISITE_ID))
                        .isEqualTo(mathematicsRole.equals("target"));

                List<String> intermediateFrontier = richFrontier
                        ? fixture.service().getRichFrontier(LEARNER_ID).stream().map(FrontierGoal::id).toList()
                        : fixture.service().getFrontier(LEARNER_ID);
                if (strictMode || "target".equals(mathematicsRole)) {
                    assertThat(intermediateFrontier)
                            .as("strict=%s, mathematicsRole=%s", strictMode, mathematicsRole)
                            .doesNotContain(TARGET_ID);
                } else {
                    assertThat(intermediateFrontier).containsExactly(TARGET_ID);
                }
                assertThat(fixture.service().getMastery(LEARNER_ID))
                        .doesNotContainKey(EXTERNAL_PREREQUISITE_ID);

                // A redundant authored shortcut must not change availability.
                fixture.landscape().getGoals().stream()
                        .filter(goal -> TARGET_ID.equals(goal.getId())).findFirst().orElseThrow()
                        .setRequires(List.of(PREREQUISITE_ID, EXTERNAL_PREREQUISITE_ID));
                List<String> blockedFrontier = richFrontier
                        ? fixture.service().getRichFrontier(LEARNER_ID).stream().map(FrontierGoal::id).toList()
                        : fixture.service().getFrontier(LEARNER_ID);
                assertThat(blockedFrontier).containsExactlyInAnyOrderElementsOf(intermediateFrontier);
                if (strictMode || "target".equals(mathematicsRole)) {
                    assertThat(blockedFrontier)
                            .as("strict=%s, mathematicsRole=%s", strictMode, mathematicsRole)
                            .doesNotContain(TARGET_ID);
                } else {
                    assertThat(blockedFrontier).containsExactly(TARGET_ID);
                }
                assertThat(fixture.service().getMastery(LEARNER_ID))
                        .doesNotContainKey(EXTERNAL_PREREQUISITE_ID);

                when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                        .thenReturn(List.of(intermediateMastery,
                                new Mastery(fixture.learner(), EXTERNAL_PREREQUISITE_ID, 1.0)));
                List<String> releasedFrontier = richFrontier
                        ? fixture.service().getRichFrontier(LEARNER_ID).stream().map(FrontierGoal::id).toList()
                        : fixture.service().getFrontier(LEARNER_ID);
                assertThat(releasedFrontier).containsExactly(TARGET_ID);
                verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
                verify(fixture.masteryRepository(), never()).saveAll(any());
            }
        }
    }

    @Test
    void physicsPrerequisiteOnlyEntryDoesNotRemoveIndependentlySelectedMathematicsTarget() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID), goalEntry(EXTERNAL_PREREQUISITE_ID, "prerequisiteOnly")));
        String mathematicsLandscapeId = "independent-mathematics";
        SkillLandscape mathematics = new SkillLandscape();
        mathematics.setLandscapeId(mathematicsLandscapeId);
        mathematics.setFrameworkId("canonical-gymnasium-mathematics-test");
        mathematics.setGoals(List.of(
                clusterGoal(EXTERNAL_PREREQUISITE_ROOT_ID, List.of(EXTERNAL_PREREQUISITE_ID)),
                atomicGoal(EXTERNAL_PREREQUISITE_ID, List.of())));
        when(fixture.landscapeService().getClosure(LANDSCAPE_ID))
                .thenReturn(List.of(fixture.landscape(), mathematics));
        when(fixture.landscapeService().getById(mathematicsLandscapeId)).thenReturn(mathematics);
        when(fixture.compositionViewService().isAuthoritativeForLandscape(mathematicsLandscapeId))
                .thenReturn(true);
        when(fixture.compositionViewService().findLearnerScopeView(eq(mathematicsLandscapeId), anyMap()))
                .thenReturn(Map.of(
                        "viewId", "independent-mathematics-view",
                        "landscapeId", mathematicsLandscapeId,
                        "rootNodes", List.of(canonicalSubtree(EXTERNAL_PREREQUISITE_ROOT_ID))));
        String personalCurriculum = """
                {"projection-roles":{"selected":true,"filterId":"LK"},
                 "independent-mathematics":{"selected":true,"filterId":"LK"}}
                """;
        fixture.learner().setPersonalCurriculum(personalCurriculum);

        ProjectionSets projection = projectionSets(fixture.service(), personalCurriculum);
        assertThat(projection.targetGoalIds()).contains(TARGET_ID, EXTERNAL_PREREQUISITE_ID);
        assertThat(projection.prerequisiteOnlyGoalIds()).doesNotContain(EXTERNAL_PREREQUISITE_ID);
        assertThat(fixture.service().getFilteredAtomicGoalIds(
                        LANDSCAPE_ID, personalCurriculum, null, false))
                .contains(TARGET_ID, EXTERNAL_PREREQUISITE_ID);
    }

    @Test
    void foreignSupportRootDoesNotHideIndependentSubjectPresentationAnchor() {
        Fixture fixture = fixture(view(goalEntry(TARGET_ID),
                canonicalSubtree(EXTERNAL_PREREQUISITE_ROOT_ID, "prerequisiteOnly")));
        String mathematicsLandscapeId = "independent-mathematics";
        SkillLandscape mathematics = new SkillLandscape();
        mathematics.setLandscapeId(mathematicsLandscapeId);
        mathematics.setFrameworkId("canonical-gymnasium-mathematics-test");
        LearningGoal mathematicsRoot = clusterGoal(EXTERNAL_PREREQUISITE_ROOT_ID,
                List.of(EXTERNAL_PREREQUISITE_CHILD_ID));
        mathematicsRoot.setTags(List.of("root"));
        mathematics.setGoals(List.of(mathematicsRoot,
                clusterGoal(EXTERNAL_PREREQUISITE_CHILD_ID, List.of(EXTERNAL_PREREQUISITE_ID)),
                atomicGoal(EXTERNAL_PREREQUISITE_ID, List.of())));
        when(fixture.landscapeService().getClosure(LANDSCAPE_ID))
                .thenReturn(List.of(fixture.landscape(), mathematics));
        when(fixture.landscapeService().getById(mathematicsLandscapeId)).thenReturn(mathematics);
        when(fixture.compositionViewService().isAuthoritativeForLandscape(mathematicsLandscapeId))
                .thenReturn(true);
        // The own view targets the branch, while the existing landscape root
        // remains its presentation anchor rather than a newly enrolled target.
        when(fixture.compositionViewService().findLearnerScopeView(eq(mathematicsLandscapeId), anyMap()))
                .thenReturn(Map.of("viewId", "independent-mathematics-view",
                        "landscapeId", mathematicsLandscapeId,
                        "rootNodes", List.of(canonicalSubtree(EXTERNAL_PREREQUISITE_CHILD_ID))));
        String personalCurriculum = """
                {"projection-roles":{"selected":true,"filterId":"LK"},
                 "independent-mathematics":{"selected":true,"filterId":"LK"}}
                """;
        fixture.learner().setPersonalCurriculum(personalCurriculum);

        ProjectionSets projection = projectionSets(fixture.service(), personalCurriculum);
        assertThat(projection.targetGoalIds()).containsExactlyInAnyOrder(
                TARGET_ID, EXTERNAL_PREREQUISITE_CHILD_ID, EXTERNAL_PREREQUISITE_ID,
                PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
        assertThat(projection.seedAtomicGoalIds()).containsExactlyInAnyOrder(TARGET_ID, EXTERNAL_PREREQUISITE_ID);
        assertThat(projection.targetGoalIds()).doesNotContain(EXTERNAL_PREREQUISITE_ROOT_ID);
        assertThat(projection.prerequisiteOnlyGoalIds()).doesNotContain(EXTERNAL_PREREQUISITE_ROOT_ID);
        assertThat(projection.presentationRootGoalIds()).contains(EXTERNAL_PREREQUISITE_ROOT_ID);

        Fixture ownPrerequisiteRoot = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID, "prerequisiteOnly"), goalEntry(TARGET_ID)));
        ProjectionSets ownProjection = projectionSets(ownPrerequisiteRoot.service());
        assertThat(ownProjection.prerequisiteOnlyGoalIds()).contains(ROOT_CLUSTER_ID);
        assertThat(ownProjection.presentationRootGoalIds()).doesNotContain(ROOT_CLUSTER_ID);
    }

    @Test
    void dependentMasteryNeverGrantsOrSuppressesItsUnmasteredPrerequisite() {
        Fixture fixture = fixture(view(goalEntry(TARGET_ID), goalEntry(PREREQUISITE_ID)));
        fixture.landscape().getGoals().stream()
                .filter(goal -> PREREQUISITE_ID.equals(goal.getId()))
                .findFirst().orElseThrow().setRequires(List.of());
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), TARGET_ID, 1.0)));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), PREREQUISITE_ID)));

        assertThat(fixture.service().getFrontier(LEARNER_ID)).containsExactly(PREREQUISITE_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id).containsExactly(PREREQUISITE_ID);
        assertThat(fixture.service().getMastery(LEARNER_ID)).doesNotContainKey(PREREQUISITE_ID);
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
    }

    @Test
    void releasedExamWithoutDirectDidacticPrerequisiteNeverEntersFrontier() {
        Fixture fixture = fixture(view(goalEntry(OUTSIDE_TARGET_ID)));
        LearningGoal exam = fixture.landscape().getGoals().stream()
                .filter(goal -> OUTSIDE_TARGET_ID.equals(goal.getId()))
                .findFirst()
                .orElseThrow();
        exam.setExamData(releasedExamData());
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID)));

        assertThat(fixture.service().getFrontier(LEARNER_ID))
                .doesNotContain(OUTSIDE_TARGET_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id)
                .doesNotContain(OUTSIDE_TARGET_ID);
    }

    @Test
    void releasedExamWithMasteredDirectDidacticPrerequisiteCanEnterFrontier() throws Exception {
        Fixture fixture = fixture(view(
                goalEntry(OUTSIDE_TARGET_ID),
                goalEntry(PREREQUISITE_ID, "prerequisiteOnly")));
        // The exam gate here has one terminal didactic prerequisite.
        fixture.landscape().getGoals().stream()
                .filter(goal -> PREREQUISITE_ID.equals(goal.getId()))
                .findFirst().orElseThrow().setRequires(List.of());
        LearningGoal exam = fixture.landscape().getGoals().stream()
                .filter(goal -> OUTSIDE_TARGET_ID.equals(goal.getId()))
                .findFirst()
                .orElseThrow();
        exam.setRequires(List.of(PREREQUISITE_ID));
        exam.setExamData(releasedExamData());
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID)));
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));

        assertThat(fixture.service().getFrontier(LEARNER_ID))
                .containsExactly(OUTSIDE_TARGET_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .singleElement()
                .satisfies(candidate -> {
                    assertThat(candidate.id()).isEqualTo(OUTSIDE_TARGET_ID);
                    assertThat(candidate.examData()).isNull();
                    assertThat(candidate.examReadyForSelection()).isTrue();
                });

        var projected = new CoachStateProjection("https://skillpilot.test")
                .project(fixture.service().getCoachLearnerState(LEARNER_ID));
        assertThat(projected.frontier())
                .extracting(FrontierGoal::id)
                .containsExactly(OUTSIDE_TARGET_ID);
        assertThat(projected.stateMachine().goalOptions())
                .singleElement()
                .satisfies(candidate -> {
                    assertThat(candidate.id()).isEqualTo(OUTSIDE_TARGET_ID);
                    assertThat(candidate.examData()).isNull();
                });
        assertThat(new ObjectMapper().writeValueAsString(projected))
                .doesNotContain(
                        "examReadyForSelection",
                        "taskContent",
                        "solutionContent",
                        "passingPoints");
    }

    @Test
    void simpleFrontierRespectsThePlannedTargetScope() {
        Fixture fixture = fixture(view(canonicalSubtree(ROOT_CLUSTER_ID)));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID)));

        assertThat(fixture.service().getFrontier(LEARNER_ID))
                .containsExactly(OUTSIDE_TARGET_ID);
    }

    @Test
    void activeGoalSelectionUsesFullFrontierWhileStillRejectingOutOfProjectionGoals() {
        Fixture fixture = fixture(view(canonicalSubtree(ROOT_CLUSTER_ID)));
        LearningGoal root = fixture.landscape().getGoals().stream()
                .filter(goal -> ROOT_CLUSTER_ID.equals(goal.getId()))
                .findFirst()
                .orElseThrow();
        List<String> compactableGoalIds = java.util.stream.IntStream.range(0, 24)
                .mapToObj(index -> "compactable-goal-" + index)
                .toList();
        List<LearningGoal> expandedGoals = new java.util.ArrayList<>(fixture.landscape().getGoals());
        compactableGoalIds.forEach(goalId -> expandedGoals.add(atomicGoal(goalId, List.of())));
        fixture.landscape().setGoals(expandedGoals);
        root.setContains(new java.util.ArrayList<>(compactableGoalIds));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), ROOT_CLUSTER_ID)));

        Set<String> compactFrontierIds = fixture.service().getRichFrontier(LEARNER_ID).stream()
                .map(FrontierGoal::id)
                .collect(java.util.stream.Collectors.toSet());
        Set<String> fullFrontierIds = fixture.service().getUncompactedRichFrontier(LEARNER_ID).stream()
                .map(FrontierGoal::id)
                .collect(java.util.stream.Collectors.toSet());
        String compactedAwayGoalId = compactableGoalIds.stream()
                .filter(fullFrontierIds::contains)
                .filter(goalId -> !compactFrontierIds.contains(goalId))
                .findFirst()
                .orElseThrow();

        fixture.service().setActiveGoal(LEARNER_ID, compactedAwayGoalId);

        assertThat(fixture.learner().getActiveGoalId()).isEqualTo(compactedAwayGoalId);
        assertThatThrownBy(() -> fixture.service().setActiveGoal(
                        LEARNER_ID,
                        TRANSITIVE_PREREQUISITE_ID))
                .isInstanceOfSatisfying(ResponseStatusException.class, exception -> {
                    assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
                    assertThat(exception.getReason()).contains("current frontier");
                });
        assertThat(fixture.learner().getActiveGoalId()).isEqualTo(compactedAwayGoalId);
    }

    @Test
    void broadSyntheticCurriculumFocusDoesNotEnableGlobalAssessmentOfferBranch() {
        Fixture fixture = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID),
                canonicalSubtree(GLOBAL_ASSESSMENT_ROOT_ID)));
        addGlobalAssessmentBranch(fixture, List.of(PREREQUISITE_ID));
        when(fixture.compositionViewService().resolveStructureReference(SYNTHETIC_STRUCTURE_ID))
                .thenReturn(new CompositionViewService.CompositionStructureResolution(
                        SYNTHETIC_STRUCTURE_ID,
                        "projection-role-test",
                        "sek2",
                        "Sekundarstufe II",
                        List.of(ROOT_CLUSTER_ID, GLOBAL_ASSESSMENT_ROOT_ID)));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), SYNTHETIC_STRUCTURE_ID)));
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new Mastery(fixture.learner(), PREREQUISITE_ID, 1.0)));

        assertThat(fixture.service().getFrontier(LEARNER_ID))
                .contains(OUTSIDE_TARGET_ID)
                .doesNotContain(GLOBAL_ASSESSMENT_ROOT_ID, GLOBAL_ASSESSMENT_EXAM_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id)
                .contains(OUTSIDE_TARGET_ID)
                .doesNotContain(GLOBAL_ASSESSMENT_ROOT_ID, GLOBAL_ASSESSMENT_EXAM_ID);
    }

    @Test
    void explicitCanonicalAssessmentFocusEnablesReleasedOfferExamWithoutDirectPrerequisite() {
        Fixture fixture = fixture(view(canonicalSubtree(GLOBAL_ASSESSMENT_ROOT_ID)));
        addGlobalAssessmentBranch(fixture, List.of());
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), GLOBAL_ASSESSMENT_ROOT_ID)));

        assertThat(fixture.service().getFrontier(LEARNER_ID))
                .contains(GLOBAL_ASSESSMENT_EXAM_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id)
                .contains(GLOBAL_ASSESSMENT_EXAM_ID);
    }

    /**
     * Q4 of a school course (26 December 2026): the section holds only exams, so choosing it chooses its Abitur papers. The
     * exam it starts stays active, and the same exam in a section with learning goals waits for an explicit choice.
     */
    @Test
    void sectionThatHoldsOnlyExamsOffersItsFinalExams() {
        Fixture fixture = fixtureWithFinalExamSection(List.of(GLOBAL_ASSESSMENT_EXAM_ID));

        assertThat(fixture.service().getFrontier(LEARNER_ID)).containsExactly(GLOBAL_ASSESSMENT_EXAM_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID)).extracting(FrontierGoal::id)
                .containsExactly(GLOBAL_ASSESSMENT_EXAM_ID);

        fixture.learner().setActiveGoalId(GLOBAL_ASSESSMENT_EXAM_ID);
        fixture.service().setPlannedGoals(LEARNER_ID, Set.of(SYNTHETIC_STRUCTURE_ID));
        assertThat(fixture.learner().getActiveGoalId()).isEqualTo(GLOBAL_ASSESSMENT_EXAM_ID);
    }

    @Test
    void sectionWithLearningGoalsDoesNotOfferItsFinalExams() {
        Fixture fixture = fixtureWithFinalExamSection(List.of(PREREQUISITE_ID, GLOBAL_ASSESSMENT_EXAM_ID));

        assertThat(fixture.service().getFrontier(LEARNER_ID)).doesNotContain(GLOBAL_ASSESSMENT_EXAM_ID);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID)).extracting(FrontierGoal::id)
                .doesNotContain(GLOBAL_ASSESSMENT_EXAM_ID);
    }

    /** A view whose chosen section holds exactly these goals, among them an exam of the final examination. */
    private Fixture fixtureWithFinalExamSection(List<String> sectionGoalIds) {
        Map<String, Object> definition = view(
                canonicalSubtree(ROOT_CLUSTER_ID),
                Map.of("kind", "structure", "id", "sek2", "label", "Q4",
                        "children", List.of(goalEntry(GLOBAL_ASSESSMENT_EXAM_ID))));
        Fixture fixture = fixture(definition);
        addGlobalAssessmentBranch(fixture, List.of());
        when(fixture.compositionViewService().findViewById("projection-role-test")).thenReturn(definition);
        when(fixture.compositionViewService().resolveStructureReference(SYNTHETIC_STRUCTURE_ID))
                .thenReturn(new CompositionViewService.CompositionStructureResolution(
                        SYNTHETIC_STRUCTURE_ID, "projection-role-test", "sek2", "Q4", sectionGoalIds));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), SYNTHETIC_STRUCTURE_ID)));
        return fixture;
    }

    @Test
    void switchingFromExplicitAssessmentFocusToBroadSyntheticScopeClearsActiveExam() {
        Fixture fixture = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID),
                canonicalSubtree(GLOBAL_ASSESSMENT_ROOT_ID)));
        addGlobalAssessmentBranch(fixture, List.of());
        LearningGoal broadRoot = fixture.landscape().getGoals().stream()
                .filter(goal -> ROOT_CLUSTER_ID.equals(goal.getId()))
                .findFirst()
                .orElseThrow();
        broadRoot.setContains(List.of(
                NESTED_CLUSTER_ID,
                OUTSIDE_TARGET_ID,
                GLOBAL_ASSESSMENT_ROOT_ID));
        when(fixture.compositionViewService().resolveStructureReference(SYNTHETIC_STRUCTURE_ID))
                .thenReturn(new CompositionViewService.CompositionStructureResolution(
                        SYNTHETIC_STRUCTURE_ID,
                        "projection-role-test",
                        "sek2",
                        "Sekundarstufe II",
                        List.of(ROOT_CLUSTER_ID)));
        fixture.learner().setActiveGoalId(GLOBAL_ASSESSMENT_EXAM_ID);
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(
                        fixture.learner(),
                        GLOBAL_ASSESSMENT_ROOT_ID)));

        fixture.service().setPlannedGoals(
                LEARNER_ID,
                Set.of(GLOBAL_ASSESSMENT_ROOT_ID));
        assertThat(fixture.learner().getActiveGoalId()).isEqualTo(GLOBAL_ASSESSMENT_EXAM_ID);

        fixture.service().setPlannedGoals(LEARNER_ID, Set.of(SYNTHETIC_STRUCTURE_ID));

        assertThat(fixture.learner().getActiveGoalId()).isNull();
    }

    @Test
    void targetDominatesPrerequisiteOnlyWhenSameStableGoalIsReferencedInBothRoles() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(TARGET_ID, "prerequisiteOnly")));

        assertThat(fixture.service().getFilteredAtomicGoalIds(
                        LANDSCAPE_ID, PERSONAL_CURRICULUM, null, false))
                .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);

        ProjectionSets projection = projectionSets(fixture.service());
        assertThat(projection.seedAtomicGoalIds()).containsExactly(TARGET_ID);
        assertThat(projection.targetGoalIds())
                .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
        assertThat(projection.prerequisiteOnlyGoalIds()).doesNotContain(TARGET_ID);
        assertThat(projection.presentationRootGoalIds())
                .containsExactly(ROOT_CLUSTER_ID);
    }

    @Test
    void directGoalEntryOverridesInheritedCanonicalSubtreeRegardlessOfRole() {
        Fixture directPrerequisite = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID),
                goalEntry(TARGET_ID, "prerequisiteOnly")));

        ProjectionSets directPrerequisiteProjection =
                projectionSets(directPrerequisite.service());
        assertThat(directPrerequisiteProjection.targetGoalIds())
                .contains(ROOT_CLUSTER_ID, NESTED_CLUSTER_ID, OUTSIDE_TARGET_ID)
                .doesNotContain(TARGET_ID);
        assertThat(directPrerequisiteProjection.seedAtomicGoalIds())
                .containsExactlyInAnyOrder(PREREQUISITE_ID, OUTSIDE_TARGET_ID);
        assertThat(directPrerequisiteProjection.prerequisiteOnlyGoalIds())
                .contains(TARGET_ID);

        Fixture directTarget = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID, "prerequisiteOnly"),
                goalEntry(TARGET_ID)));

        ProjectionSets directTargetProjection = projectionSets(directTarget.service());
        assertThat(directTargetProjection.seedAtomicGoalIds()).containsExactly(TARGET_ID);
        assertThat(directTargetProjection.targetGoalIds())
                .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID, TRANSITIVE_PREREQUISITE_ID);
        assertThat(directTargetProjection.prerequisiteOnlyGoalIds())
                .contains(ROOT_CLUSTER_ID, NESTED_CLUSTER_ID, OUTSIDE_TARGET_ID)
                .doesNotContain(TARGET_ID);
    }

    @Test
    void deeperCanonicalSubtreeOverridesShallowerSubtreeRegardlessOfRole() {
        Fixture deeperPrerequisite = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID),
                canonicalSubtree(NESTED_CLUSTER_ID, "prerequisiteOnly")));

        ProjectionSets deeperPrerequisiteProjection =
                projectionSets(deeperPrerequisite.service());
        assertThat(deeperPrerequisiteProjection.targetGoalIds())
                .containsExactlyInAnyOrder(ROOT_CLUSTER_ID, OUTSIDE_TARGET_ID);
        assertThat(deeperPrerequisiteProjection.seedAtomicGoalIds()).containsExactly(OUTSIDE_TARGET_ID);
        assertThat(deeperPrerequisiteProjection.prerequisiteOnlyGoalIds())
                .containsExactlyInAnyOrder(
                        NESTED_CLUSTER_ID,
                        TARGET_ID,
                        PREREQUISITE_ID);

        Fixture deeperTarget = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID, "prerequisiteOnly"),
                canonicalSubtree(NESTED_CLUSTER_ID)));

        ProjectionSets deeperTargetProjection = projectionSets(deeperTarget.service());
        assertThat(deeperTargetProjection.seedAtomicGoalIds())
                .containsExactlyInAnyOrder(TARGET_ID, PREREQUISITE_ID);
        assertThat(deeperTargetProjection.targetGoalIds())
                .containsExactlyInAnyOrder(
                        NESTED_CLUSTER_ID,
                        TARGET_ID,
                        PREREQUISITE_ID,
                        TRANSITIVE_PREREQUISITE_ID);
        assertThat(deeperTargetProjection.prerequisiteOnlyGoalIds())
                .containsExactlyInAnyOrder(ROOT_CLUSTER_ID, OUTSIDE_TARGET_ID);
    }

    @Test
    void legacyProjectionKeepsAllAtomicGoalsAsTargets() {
        Fixture fixture = fixture(null);
        when(fixture.compositionViewService().isAuthoritativeForLandscape(LANDSCAPE_ID))
                .thenReturn(false);

        assertThat(fixture.service().getFilteredAtomicGoalIds(
                        LANDSCAPE_ID, PERSONAL_CURRICULUM, null, false))
                .containsExactlyInAnyOrder(
                        TARGET_ID,
                        PREREQUISITE_ID,
                        TRANSITIVE_PREREQUISITE_ID,
                        OUTSIDE_TARGET_ID);

        ProjectionSets projection = projectionSets(fixture.service());
        assertThat(projection.targetGoalIds())
                .containsExactlyInAnyOrder(
                        TARGET_ID,
                        PREREQUISITE_ID,
                        TRANSITIVE_PREREQUISITE_ID,
                        ROOT_CLUSTER_ID,
                        NESTED_CLUSTER_ID,
                        OUTSIDE_TARGET_ID);
        assertThat(projection.prerequisiteOnlyGoalIds()).isEmpty();
    }

    @Test
    void setPlannedGoalsRejectsUnneededPrerequisiteOnlyAndUnknownGoalsBeforePersistence() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(OUTSIDE_TARGET_ID, "prerequisiteOnly")));
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), TARGET_ID)));

        assertInvalidProjectedFocus(
                () -> fixture.service().setPlannedGoals(LEARNER_ID, Set.of(OUTSIDE_TARGET_ID)),
                OUTSIDE_TARGET_ID);
        assertInvalidProjectedFocus(
                () -> fixture.service().setPlannedGoals(LEARNER_ID, Set.of("unknown-goal")),
                "unknown-goal");

        assertThat(fixture.savedGoals()).isEmpty();
        verify(fixture.plannedGoalRepository(), never())
                .deleteAll(org.mockito.ArgumentMatchers.<Iterable<PlannedGoal>>any());
    }

    @Test
    void setScopeRejectsStructurallyKnownButLearnerFacingInvisibleGoal() {
        Fixture fixture = fixture(view(
                goalEntry(TARGET_ID),
                goalEntry(PREREQUISITE_ID, "prerequisiteOnly")));

        assertInvalidProjectedFocus(
                () -> fixture.service().setScope(LEARNER_ID, List.of(OUTSIDE_TARGET_ID)),
                OUTSIDE_TARGET_ID);

        assertThat(fixture.savedGoals()).isEmpty();
    }

    @Test
    void setPlannedGoalsNormalizesLegacyTargetIdBeforeProjectionValidation() {
        Fixture fixture = fixture(view(goalEntry(TARGET_ID)));
        when(fixture.goalMappingService().findAllByLegacyGoalId("legacy-target"))
                .thenReturn(List.of(new ResolvedGoalMapping(
                        "legacy-landscape",
                        LANDSCAPE_ID,
                        "legacy-target",
                        TARGET_ID,
                        "exact",
                        "test-mapping.json")));

        fixture.service().setPlannedGoals(LEARNER_ID, Set.of("legacy-target"));

        assertThat(fixture.savedGoals())
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(TARGET_ID);
    }

    @Test
    void setPlannedGoalsAllowsVisibleSyntheticCompositionStructureTarget() {
        Fixture fixture = fixture(view(goalEntry(TARGET_ID)));
        when(fixture.compositionViewService().resolveStructureReference(SYNTHETIC_STRUCTURE_ID))
                .thenReturn(new CompositionViewService.CompositionStructureResolution(
                        SYNTHETIC_STRUCTURE_ID,
                        "projection-role-test",
                        "sek2",
                        "Sekundarstufe II",
                        List.of(TARGET_ID)));

        fixture.service().setPlannedGoals(LEARNER_ID, Set.of(SYNTHETIC_STRUCTURE_ID));

        assertThat(fixture.savedGoals())
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(SYNTHETIC_STRUCTURE_ID);
    }

    @Test
    void setPlannedGoalsNormalizesEmptySetToFirstVisibleRootAfterPersonalization() {
        Fixture fixture = fixture(view(goalEntry(TARGET_ID)));
        PlannedGoal existingGoal = new PlannedGoal(fixture.learner(), TARGET_ID);
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(existingGoal))
                .thenReturn(List.of());

        assertThat(fixture.service().setPlannedGoals(LEARNER_ID, Set.of()))
                .containsExactly(ROOT_CLUSTER_ID);

        @SuppressWarnings("unchecked")
        ArgumentCaptor<Iterable<PlannedGoal>> deleted =
                ArgumentCaptor.forClass(Iterable.class);
        verify(fixture.plannedGoalRepository()).deleteAll(deleted.capture());
        assertThat(deleted.getValue())
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(TARGET_ID);
        assertThat(fixture.savedGoals())
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(ROOT_CLUSTER_ID);
        verify(fixture.eventPublisher()).publishEvent(
                org.mockito.ArgumentMatchers.argThat(event ->
                        event instanceof com.skillpilot.backend.events.LearnerStateChangedEvent change
                                && "PLANNED_GOALS_UPDATE".equals(change.getChangeType())));
    }

    @Test
    void selectingCurriculumWithoutLevelTwoQuestionsPersistsItsDefaultFocusImmediately() {
        Fixture fixture = fixture(view(goalEntry(TARGET_ID)));
        fixture.learner().setSelectedCurriculum(null);
        fixture.learner().setPersonalCurriculum(null);

        fixture.service().setCurriculum(LEARNER_ID, LANDSCAPE_ID);

        verify(fixture.plannedGoalRepository()).deleteByLearner_SkillpilotId(LEARNER_ID);
        verify(fixture.plannedGoalRepository()).save(
                org.mockito.ArgumentMatchers.argThat(goal ->
                        ROOT_CLUSTER_ID.equals(goal.getGoalId())));
    }

    @Test
    void prerequisiteOnlyStructureAncestorCannotBecomeFocusThroughTargetDescendant() {
        Fixture fixture = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID, "prerequisiteOnly"),
                goalEntry(TARGET_ID)));

        assertInvalidProjectedFocus(
                () -> fixture.service().setPlannedGoals(
                        LEARNER_ID,
                        Set.of(ROOT_CLUSTER_ID)),
                ROOT_CLUSTER_ID);
    }

    @Test
    void storedPrerequisiteOnlyFocusIsFilteredFromLearnerFacingReadsAndCannotConstrainFrontier() {
        Fixture fixture = fixture(view(
                canonicalSubtree(ROOT_CLUSTER_ID),
                goalEntry(OUTSIDE_TARGET_ID, "prerequisiteOnly")));
        PlannedGoal stalePrerequisiteOnlyFocus =
                new PlannedGoal(fixture.learner(), OUTSIDE_TARGET_ID);
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(stalePrerequisiteOnlyFocus));

        assertThat(fixture.service().getPlannedGoals(LEARNER_ID))
                .containsExactly(ROOT_CLUSTER_ID);
        // The genuinely unneeded support focus is rejected. The restored root
        // still includes its canonical required child P; deep preparation stays
        // in global L outside this root's normal-mode focus.
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id)
                .containsExactlyInAnyOrder(
                        ROOT_CLUSTER_ID,
                        NESTED_CLUSTER_ID,
                        PREREQUISITE_ID)
                .doesNotContain(OUTSIDE_TARGET_ID, TARGET_ID, TRANSITIVE_PREREQUISITE_ID);

        var learnerState = fixture.service().getLearnerState(LEARNER_ID);
        assertThat(learnerState.goals().planned())
                .extracting(FrontierGoal::id)
                .containsExactly(ROOT_CLUSTER_ID);
        assertThat(learnerState.frontier())
                .extracting(FrontierGoal::id)
                .containsExactlyInAnyOrder(
                        ROOT_CLUSTER_ID,
                        NESTED_CLUSTER_ID,
                        PREREQUISITE_ID)
                .doesNotContain(OUTSIDE_TARGET_ID, TARGET_ID, TRANSITIVE_PREREQUISITE_ID);

        assertThat(fixture.service().getMastery(LEARNER_ID)).isEmpty();
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());

        verify(fixture.plannedGoalRepository())
                .deleteAll(org.mockito.ArgumentMatchers.<Iterable<PlannedGoal>>any());
        verify(fixture.plannedGoalRepository()).save(
                org.mockito.ArgumentMatchers.argThat(goal ->
                        ROOT_CLUSTER_ID.equals(goal.getGoalId())));
    }

    private Fixture physicsSourceRouteFixture(String methodRole) throws Exception {
        List<Map<String, Object>> entries = new ArrayList<>();
        entries.add(goalEntry(SOLAR_SYSTEM_CLASSIFICATION_ID));
        entries.add(goalEntry(OPEN_COSMOLOGICAL_QUESTIONS_ID));
        entries.add(canonicalSubtree("c01b1ce9-a667-4a46-b251-ec33ae602b15", "prerequisiteOnly"));
        MASTERED_PHYSICS_CONTEXT_IDS.forEach(id -> entries.add(goalEntry(id, "prerequisiteOnly")));
        if (!"omitted".equals(methodRole)) {
            PHYSICS_METHOD_IDS.forEach(id -> entries.add(goalEntry(id, methodRole)));
        }
        Fixture fixture = fixture(Map.of(
                "viewId", "projection-role-test",
                "landscapeId", LANDSCAPE_ID,
                "rootNodes", entries));
        fixture.learner().setStrictMode(true);

        List<String> routeIds = new ArrayList<>(PHYSICS_METHOD_IDS);
        routeIds.add(SOLAR_SYSTEM_CLASSIFICATION_ID);
        routeIds.add(OPEN_COSMOLOGICAL_QUESTIONS_ID);
        routeIds.addAll(MASTERED_PHYSICS_CONTEXT_IDS);
        LearningGoal root = clusterGoal(ROOT_CLUSTER_ID, routeIds);
        root.setTags(List.of("root"));
        List<LearningGoal> goals = new ArrayList<>(List.of(root));
        ObjectMapper mapper = new ObjectMapper();
        // Keep the whole current canonical contracts. This fixture isolates the
        // Physics-method route, with its actual Mathematics preparation stored
        // separately. The required-learning closure retains that preparation
        // without enrolling unrelated Mathematics goals.
        SkillLandscape canonicalPhysics = mapper.readValue(Path.of(
                "../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json")
                .toFile(), SkillLandscape.class);
        SkillLandscape canonicalMathematics = mapper.readValue(Path.of(
                "../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json")
                .toFile(), SkillLandscape.class);
        for (LearningGoal goal : canonicalPhysics.getGoals()) {
            if (routeIds.contains(goal.getId())) goals.add(goal);
        }
        when(fixture.landscapeService().getById(canonicalPhysics.getLandscapeId())).thenReturn(canonicalPhysics);
        when(fixture.landscapeService().getById(canonicalMathematics.getLandscapeId())).thenReturn(canonicalMathematics);
        for (LearningGoal goal : canonicalMathematics.getGoals()) {
            when(fixture.landscapeService().getGoalDefinition(goal.getId())).thenReturn(goal);
        }
        assertThat(goals).extracting(LearningGoal::getId)
                .containsAll(routeIds).hasSize(routeIds.size() + 1);
        fixture.landscape().setGoals(goals);
        when(fixture.plannedGoalRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of(new PlannedGoal(fixture.learner(), ROOT_CLUSTER_ID)));
        return fixture;
    }

    private void assertPhysicsSourceRouteFrontier(
            Fixture fixture, Set<String> masteredMethods, String... expectedFrontier) {
        Map<String, Double> explicitMastery = new LinkedHashMap<>();
        MASTERED_PHYSICS_CONTEXT_IDS.forEach(id -> explicitMastery.put(id, 1.0));
        Set<String> mathematicsIds = fixture.landscapeService().getById(
                "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced").getGoals().stream()
                .map(LearningGoal::getId).collect(java.util.stream.Collectors.toSet());
        List<String> routeTargets = new ArrayList<>(PHYSICS_METHOD_IDS);
        routeTargets.add(SOLAR_SYSTEM_CLASSIFICATION_ID);
        routeTargets.add(OPEN_COSMOLOGICAL_QUESTIONS_ID);
        CanonicalPrerequisiteTestContext.withStoredPrerequisites(
                fixture.landscapeService(), routeTargets, List.of(), Set.of()).stream()
                .filter(mathematicsIds::contains).forEach(id -> explicitMastery.put(id, 1.0));
        PHYSICS_METHOD_IDS.forEach(id -> explicitMastery.put(id, masteredMethods.contains(id) ? 1.0 : 0.0));
        explicitMastery.put(SOLAR_SYSTEM_CLASSIFICATION_ID, 0.0);
        explicitMastery.put(OPEN_COSMOLOGICAL_QUESTIONS_ID, 0.0);
        List<Mastery> storedMastery = explicitMastery.entrySet().stream()
                .map(entry -> new Mastery(fixture.learner(), entry.getKey(), entry.getValue()))
                .toList();
        when(fixture.masteryRepository().findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(storedMastery);

        assertThat(fixture.service().getFrontier(LEARNER_ID))
                .containsExactlyInAnyOrder(expectedFrontier);
        assertThat(fixture.service().getRichFrontier(LEARNER_ID))
                .extracting(FrontierGoal::id)
                .containsExactlyInAnyOrder(expectedFrontier);
        assertThat(fixture.service().getMastery(LEARNER_ID)).isEqualTo(explicitMastery);
        assertThat(storedMastery).allSatisfy(mastery ->
                assertThat(mastery.getValue()).isEqualTo(explicitMastery.get(mastery.getGoalKey())));
        verify(fixture.masteryRepository(), never()).save(any(Mastery.class));
        verify(fixture.masteryRepository(), never()).saveAll(any());
        verify(fixture.masteryRepository(), never()).saveAndFlush(any(Mastery.class));
    }

    private Fixture fixture(Map<String, Object> matchedView) {
        SkillLandscape landscape = landscape();
        LandscapeService landscapeService = mock(LandscapeService.class);
        CompositionViewService compositionViewService = mock(CompositionViewService.class);
        LearnerRepository learnerRepository = mock(LearnerRepository.class);
        MasteryRepository masteryRepository = mock(MasteryRepository.class);
        PlannedGoalRepository plannedGoalRepository = mock(PlannedGoalRepository.class);
        GoalMappingService goalMappingService = mock(GoalMappingService.class);
        ApplicationEventPublisher eventPublisher = mock(ApplicationEventPublisher.class);

        when(landscapeService.getById(LANDSCAPE_ID)).thenReturn(landscape);
        when(landscapeService.getClosure(LANDSCAPE_ID)).thenReturn(List.of(landscape));
        when(landscapeService.getOverview("de", true))
                .thenReturn(new LandscapeOverviewResponse(List.of(), Map.of()));
        when(compositionViewService.isAuthoritativeForLandscape(LANDSCAPE_ID))
                .thenReturn(true);
        if (matchedView != null) {
            when(compositionViewService.findLearnerScopeView(eq(LANDSCAPE_ID), anyMap()))
                    .thenReturn(matchedView);
            when(compositionViewService.findDefaultView(LANDSCAPE_ID))
                    .thenReturn(matchedView);
        }

        Learner learner = new Learner();
        learner.setSkillpilotId(LEARNER_ID);
        learner.setSelectedCurriculum(LANDSCAPE_ID);
        learner.setPersonalCurriculum(PERSONAL_CURRICULUM);
        when(learnerRepository.findById(LEARNER_ID)).thenReturn(Optional.of(learner));
        when(learnerRepository.existsById(LEARNER_ID)).thenReturn(true);
        when(learnerRepository.findBySkillpilotIdForUpdate(LEARNER_ID))
                .thenReturn(Optional.of(learner));
        when(masteryRepository.findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of());
        when(plannedGoalRepository.findByLearner_SkillpilotId(LEARNER_ID))
                .thenReturn(List.of());

        List<PlannedGoal> savedGoals = new java.util.ArrayList<>();
        when(plannedGoalRepository.saveAll(
                        org.mockito.ArgumentMatchers.<Iterable<PlannedGoal>>any()))
                .thenAnswer(invocation -> {
                    Iterable<PlannedGoal> goals = invocation.getArgument(0);
                    goals.forEach(savedGoals::add);
                    return savedGoals;
                });

        LearnerService service = new LearnerService(
                learnerRepository,
                mock(LearnerClientStateRepository.class),
                masteryRepository,
                plannedGoalRepository,
                landscapeService,
                goalMappingService,
                mock(DeckResourceService.class),
                compositionViewService,
                new ObjectMapper(),
                eventPublisher,
                mock(PlatformTransactionManager.class));
        return new Fixture(
                service,
                learner,
                landscape,
                landscapeService,
                masteryRepository,
                compositionViewService,
                plannedGoalRepository,
                goalMappingService,
                eventPublisher,
                savedGoals);
    }

    private void assertInvalidProjectedFocus(
            org.assertj.core.api.ThrowableAssert.ThrowingCallable invocation,
            String invalidGoalId) {
        assertThatThrownBy(invocation)
                .isInstanceOfSatisfying(ResponseStatusException.class, exception -> {
                    assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
                    assertThat(exception.getReason())
                            .contains("learner-facing targets")
                            .contains(invalidGoalId);
                });
    }

    private SkillLandscape landscape() {
        SkillLandscape landscape = new SkillLandscape();
        landscape.setLandscapeId(LANDSCAPE_ID);
        landscape.setFrameworkId("canonical-gymnasium-projection-role-test");
        LearningGoal rootGoal = clusterGoal(
                ROOT_CLUSTER_ID,
                List.of(NESTED_CLUSTER_ID, OUTSIDE_TARGET_ID));
        rootGoal.setTags(List.of("root"));
        landscape.setGoals(List.of(
                rootGoal,
                clusterGoal(
                        NESTED_CLUSTER_ID,
                        List.of(TARGET_ID, PREREQUISITE_ID)),
                atomicGoal(TARGET_ID, List.of(PREREQUISITE_ID)),
                atomicGoal(PREREQUISITE_ID, List.of(TRANSITIVE_PREREQUISITE_ID)),
                atomicGoal(TRANSITIVE_PREREQUISITE_ID, List.of()),
                atomicGoal(OUTSIDE_TARGET_ID, List.of())));
        return landscape;
    }

    private LearningGoal clusterGoal(String id, List<String> contains) {
        LearningGoal goal = atomicGoal(id, List.of());
        goal.setType("cluster");
        goal.setContains(contains);
        return goal;
    }

    private LearningGoal atomicGoal(String id, List<String> requires) {
        LearningGoal goal = new LearningGoal();
        goal.setId(id);
        goal.setTitle(id);
        goal.setType("atomic");
        goal.setTags(List.of());
        goal.setRequires(requires);
        goal.setContains(List.of());
        return goal;
    }

    private ExamData releasedExamData() {
        ExamData exam = new ExamData();
        exam.setReviewStatus("released");
        exam.setTaskContent("Solve the reviewed assessment task.");
        exam.setSolutionContent("Reviewed solution.");
        ExamData.Scoring scoring = new ExamData.Scoring();
        scoring.setMaxPoints(1.0);
        scoring.setPassingPoints(1.0);
        ExamData.Step step = new ExamData.Step();
        step.setId("s1");
        step.setPoints(1.0);
        step.setDescription("Reviewed scoring step");
        scoring.setSteps(List.of(step));
        exam.setScoring(scoring);
        return exam;
    }

    private void addGlobalAssessmentBranch(Fixture fixture, List<String> examRequires) {
        LearningGoal root = clusterGoal(
                GLOBAL_ASSESSMENT_ROOT_ID,
                List.of(GLOBAL_ASSESSMENT_EXAM_ID));
        ReleaseMetadata release = new ReleaseMetadata();
        release.setKind("offer");
        release.setStatus("released");
        root.setRelease(release);

        LearningGoal exam = atomicGoal(GLOBAL_ASSESSMENT_EXAM_ID, examRequires);
        exam.setExamData(releasedExamData());

        List<LearningGoal> goals = new java.util.ArrayList<>(fixture.landscape().getGoals());
        goals.add(root);
        goals.add(exam);
        fixture.landscape().setGoals(goals);
    }

    private Map<String, Object> view(Map<String, Object>... entries) {
        return Map.of(
                "viewId", "projection-role-test",
                "landscapeId", LANDSCAPE_ID,
                "rootNodes", List.of(entries));
    }

    private Map<String, Object> goalEntry(String goalId) {
        return Map.of(
                "kind", "goalEntry",
                "goalId", goalId);
    }

    private Map<String, Object> goalEntry(String goalId, String projectionRole) {
        return Map.of(
                "kind", "goalEntry",
                "goalId", goalId,
                "projectionRole", projectionRole);
    }

    private Map<String, Object> canonicalSubtree(String goalId) {
        return Map.of(
                "kind", "canonicalSubtree",
                "goalId", goalId);
    }

    private Map<String, Object> canonicalSubtree(String goalId, String projectionRole) {
        return Map.of(
                "kind", "canonicalSubtree",
                "goalId", goalId,
                "projectionRole", projectionRole);
    }

    @SuppressWarnings("unchecked")
    private ProjectionSets projectionSets(LearnerService service) {
        return projectionSets(service, PERSONAL_CURRICULUM);
    }

    @SuppressWarnings("unchecked")
    private ProjectionSets projectionSets(LearnerService service, String personalCurriculum) {
        Object projection = ReflectionTestUtils.invokeMethod(
                service,
                "getGoalProjection",
                LANDSCAPE_ID,
                personalCurriculum);
        Set<String> targetGoalIds =
                ReflectionTestUtils.invokeMethod(projection, "targetGoalIds");
        Set<String> prerequisiteOnlyGoalIds =
                ReflectionTestUtils.invokeMethod(projection, "prerequisiteOnlyGoalIds");
        List<String> presentationRootGoalIds =
                ReflectionTestUtils.invokeMethod(projection, "presentationRootGoalIds");
        Map<String, LearningGoal> visibleGoals =
                ReflectionTestUtils.invokeMethod(projection, "visibleGoals");
        Map<String, LearningGoal> structuralGoals =
                ReflectionTestUtils.invokeMethod(projection, "structuralGoals");
        PersonalCurriculumLearningScope learningScope =
                ReflectionTestUtils.invokeMethod(projection, "learningScope");
        return new ProjectionSets(
                targetGoalIds,
                prerequisiteOnlyGoalIds,
                presentationRootGoalIds,
                visibleGoals.keySet(),
                structuralGoals.keySet(),
                learningScope == null ? Set.of() : learningScope.seedAtomicGoalIds(),
                learningScope == null ? Set.of() : learningScope.learningAtomicGoalIds());
    }

    private record Fixture(
            LearnerService service,
            Learner learner,
            SkillLandscape landscape,
            LandscapeService landscapeService,
            MasteryRepository masteryRepository,
            CompositionViewService compositionViewService,
            PlannedGoalRepository plannedGoalRepository,
            GoalMappingService goalMappingService,
            ApplicationEventPublisher eventPublisher,
            List<PlannedGoal> savedGoals) {
    }

    private record ProjectionSets(
            Set<String> targetGoalIds,
            Set<String> prerequisiteOnlyGoalIds,
            List<String> presentationRootGoalIds,
            Set<String> visibleGoalIds,
            Set<String> structuralGoalIds,
            Set<String> seedAtomicGoalIds,
            Set<String> learningAtomicGoalIds) {
    }
}
