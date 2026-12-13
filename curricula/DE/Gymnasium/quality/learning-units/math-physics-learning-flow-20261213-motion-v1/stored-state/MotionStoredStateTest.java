package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.skillpilot.backend.api.SignedLearnerDataDTO;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import com.skillpilot.backend.completion.LearningPlanCompletionProjection;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/** Run once on the old catalog and once in another test JVM on the split catalog. */
class MotionStoredStateTest extends ClaudeV1CompletionRouteTestSupport {
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String MEASURE = "ce431132-dfc4-42c2-aff6-bd72035190f8";
    private static final String UNIFORM = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
    private static final String AREA = "1e459a1b-4159-5049-84eb-9928129c1610";
    private static final String ORIGINAL = "cd182a3c-be23-5f5a-87f6-0898ea16cb74";
    private static final String VELOCITY_TEST = "74cc92a7-129c-5ba0-a4cc-96d89b68b458";
    private static final String AREA_TEST = "092df3f3-a556-547b-a9cc-3c50e9bbedc2";
    private static final String INSTANT_TEST = "235a6d5f-efc1-5c67-8cf4-c7301c82f6de";
    private static final String OLD = "sha256:35c81433be6ed99c3680826fab78b888f15c7744e2557234bfd0d2d1d5d0bfb4";
    private static final String REVISED = "sha256:0e2118235e6b4f7829e5a30e018cb9caaab47f018f883f12ec045de39fd05ea4";
    private static final Set<String> OBSERVED = Set.of(MEASURE, UNIFORM, AREA, ORIGINAL,
            VELOCITY_TEST, AREA_TEST, INSTANT_TEST);

    private final Path archive = Path.of(System.getenv("MOTION_R5_ARCHIVE"));
    private final String phase = System.getenv("MOTION_R5_PHASE");
    private SignedLearnerDataDTO snapshot;

    @DynamicPropertySource
    static void signing(DynamicPropertyRegistry registry) {
        registry.add("skillpilot.security.signing-secret", () -> System.getenv("MOTION_R5_KEY"));
    }

    @Override @BeforeEach
    void launchSupportedProfileSession() throws Exception {
        assertThat(phase).isIn("old", "split");
        if (phase.equals("split")) snapshot = mapper.readValue(archive.toFile(), SignedLearnerDataDTO.class);
        learnerId = snapshot == null ? "motion-test-" + UUID.randomUUID() : snapshot.data().learner().getSkillpilotId();
        var learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learnerRepository.saveAndFlush(learner);
        configureSubjectTestCurriculum("G9", "SekII", "GK", "DE-HE", PHYSICS);
    }

    private Map<String, Double> saved() {
        return masteryRepository.findByLearner_SkillpilotId(learnerId).stream()
                .collect(Collectors.toMap(Mastery::getGoalKey, Mastery::getValue));
    }

    @Test
    void originalPassDoesNotPassANewExam() throws Exception {
        var measurement = landscapeDefinitions.getGoalDefinition(ORIGINAL);
        var revision = AssessmentMaterialRevision.of(measurement.getExamData());
        assertThat(measurement.getRequires()).containsExactly(MEASURE);
        assertThat(measurement.getExamData().getCoveredGoalIds()).containsExactly(MEASURE);
        assertThat(saved()).isEmpty();
        assertThat(examPasses.findForGoal(learnerId, ORIGINAL)).isEmpty();
        if (phase.equals("old")) {
            assertThat(revision.fingerprint()).isEqualTo(OLD);
            assertThat(Files.exists(archive)).isFalse();
            var learner = learnerRepository.findById(learnerId).orElseThrow();
            masteryRepository.saveAndFlush(new Mastery(learner, ORIGINAL, 1.0));
            transactions.executeWithoutResult(ignored ->
                    examPasses.record(learnerId, ORIGINAL, revision, 20., 20., 20.));
            mapper.writeValue(archive.toFile(), learners.exportLearner(learnerId));
            snapshot = mapper.readValue(archive.toFile(), SignedLearnerDataDTO.class);
        } else {
            assertThat(revision.fingerprint()).isEqualTo(REVISED);
            var uniform = landscapeDefinitions.getGoalDefinition(VELOCITY_TEST);
            assertThat(uniform.getRequires()).containsExactly(UNIFORM);
            assertThat(uniform.getExamData().getCoveredGoalIds()).containsExactly(UNIFORM);
        }
        learners.importLearner(learnerId, snapshot);
        learners.importLearner(learnerId, snapshot);
        assertThat(learners.getCoachLearnerState(learnerId).levelCompletion().planningCreditGoalIds()).isEmpty();
        for (String land : new String[]{"DE-HE", "DE-SN", "DE-BB", "DE-BY", "DE-HE-LK", "DE-HE"}) {
            configureSubjectTestCurriculum(land.startsWith("DE-HE") ? "G9" : null, "SekII",
                    land.endsWith("LK") ? "LK" : "GK", land.substring(0, 5), PHYSICS);
            checkProjection(land);
            checkStoredState();
        }
    }

    private void checkProjection(String land) {
        var pc = learners.getLearningPlanCompletionContext(learnerId);
        var obligations = new HashSet<>(OBSERVED);
        obligations.retainAll(pc.level2TargetGoalIds());
        var waived = new LearningPlanCompletionProjection().waivedGoals(pc, obligations, ids -> saved());
        assertThat(waived).isEmpty();
        if (land.equals("DE-BY")) {
            assertThat(obligations).doesNotContain(ORIGINAL, VELOCITY_TEST, AREA_TEST, INSTANT_TEST);
            return;
        }
        var state = learners.getLearnerState(learnerId).levelCompletion();
        assertThat(state.calculationStatus()).isEqualTo("valid");
        assertThat(state.planningCreditGoalIds()).doesNotContainAnyElementsOf(OBSERVED);
        assertThat(state.waivedTargetGoalIds()).doesNotContainAnyElementsOf(OBSERVED);
        var exams = state.assessments().stream().filter(a -> OBSERVED.contains(a.goalId()))
                .collect(Collectors.toMap(a -> a.goalId(), a -> a.mastered()));
        assertThat(exams).containsEntry(ORIGINAL, true);
        if (phase.equals("split")) {
            assertThat(exams).containsEntry(VELOCITY_TEST, false).containsEntry(AREA_TEST, false);
            if (land.equals("DE-BB")) assertThat(exams).doesNotContainKey(INSTANT_TEST);
            else assertThat(exams).containsEntry(INSTANT_TEST, false);
        } else {
            assertThat(exams).doesNotContainKeys(VELOCITY_TEST, AREA_TEST, INSTANT_TEST);
        }
    }

    private void checkStoredState() {
        var mastery = saved();
        assertThat(mastery).containsEntry(ORIGINAL, 1.).doesNotContainKeys(
                MEASURE, UNIFORM, AREA, VELOCITY_TEST, AREA_TEST, INSTANT_TEST);
        assertThat(mastery.entrySet().stream().filter(e -> Mastery.isMastered(e.getValue()))
                .map(Map.Entry::getKey).toList()).containsExactly(ORIGINAL);
        assertThat(examPasses.export(learnerId)).isEqualTo(snapshot.data().verifiedExamPasses());
        var passes = examPasses.findForGoal(learnerId, ORIGINAL);
        assertThat(passes).hasSize(1);
        var old = passes.getFirst();
        assertThat(old.fingerprint()).isEqualTo(OLD);
        assertThat(old.earnedPoints()).isEqualTo(20.);
        assertThat(old.maxPoints()).isEqualTo(20.);
        assertThat(old.passingPoints()).isEqualTo(20.);
        assertThat(old.planningCreditBindingIds()).isEmpty();
    }
}
