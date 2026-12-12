package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.api.SignedLearnerDataDTO;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.repository.VerifiedExamPassRepository;
import io.modelcontextprotocol.spec.McpSchema;
import java.nio.file.Path;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.TestPropertySource;

/**
 * Revised mathematics and physics exams in ordinary study. Prior knowledge and scores are fixtures.
 * The Claude tools select, present, resume and record the real catalog exams. A scored result
 * stays bound to the material that was graded, including across export and restore.
 */
@TestPropertySource(properties = {"spring.jpa.show-sql=false",
        "skillpilot.security.signing-secret=physics-revision-test-archive-key-de20656f-2c62"})
class MathPhysicsAssessmentRevisionIntegrationTest extends ClaudeV1CompletionRouteTestSupport {
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final Path DELTA = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-physics-v1/tasks/catalog-delta.actual.json");
    private static final Path METHODS = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-methods-v1/tasks/catalog-delta.actual.json");
    private static final Path CONDUCTOR_TASKS = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-conductor-v1/tasks/catalog-delta.actual.json");
    private static final Path MATH_TASKS = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-phase1-v1/math/tasks/catalog-delta.actual.json");

    @Autowired private ClaudeV1CapabilityService capabilities;
    @Autowired private CoachStateProjection projection;
    @Autowired private VerifiedExamPassRepository receipts;

    enum Exam {
        GRAVITATION("8a1d4093-9832-5010-b1ca-9d32d8c05afa", 18, 30, 25, 30),
        COLOURS("2c195204-2e21-5369-8782-7bf4fc41bf9f", 10, 17, 14, 17),
        MATTER_WAVES("2c3f9ee1-fe78-5583-8eb1-fa6369b95905", 18, 30, 25, 30),
        CONDUCTOR("d9d0fc38-14e7-5a81-8ffc-241e77d06aa8", 10, 12, 10, 12),
        TIME_STEPS("3791c574-2194-52fa-846b-ee1d4e2c5877", 11, 12, 51, 60),
        GROWTH("c87597fd-4d54-5e9a-a3d0-9a2943d8153c", 10, 20, 16, 20),
        GONDOLA("3b1f0646-fd0e-5d9d-b515-a5a45417a005", 10, 20, 16, 20);

        final String id;
        final double historicalPass;
        final double historicalMaximum;
        final double pass;
        final double maximum;

        Exam(String id, double historicalPass, double historicalMaximum, double pass, double maximum) {
            this.id = id;
            this.historicalPass = historicalPass;
            this.historicalMaximum = historicalMaximum;
            this.pass = pass;
            this.maximum = maximum;
        }
    }

    @Override
    @BeforeEach
    void launchSupportedProfileSession() {
        Learner learner = new Learner();
        learnerId = "exam-revision-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learnerRepository.saveAndFlush(learner);
    }

    static Stream<Arguments> exams() {
        return Stream.of(Exam.values()).flatMap(exam -> Stream.of(false, true).map(auto -> Arguments.of(exam, auto)));
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("exams")
    void resumeInAnotherLanguageAndGradeOnlyTheCurrentExam(Exam exam, boolean autoPilot) throws Exception {
        configure(exam);
        transactions.executeWithoutResult(ignored -> prepare(exam, autoPilot));
        var before = recorded();
        assertThat(before).doesNotContainKey(exam.id);
        var material = landscapeDefinitions.getGoalDefinition(exam.id).getExamData();
        var current = AssessmentMaterialRevision.of(material);
        var old = previous(exam);
        var offer = openSession(autoPilot ? "en" : "de");
        var choice = StreamSupport.stream(offer.required("frontier").spliterator(), false)
                .filter(row -> exam.id.equals(row.path("id").asText())).findFirst().orElseThrow();
        assertThat(choice.path("autopilotChoice").asBoolean()).isEqualTo(autoPilot);
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", exam.id,
                "expectedStateVersion", offer.required("stateVersion").asLong(),
                "clientRequestId", UUID.randomUUID().toString()));
        var started = mapper.<JsonNode>valueToTree(context());
        checkTaskAndEvaluation(exam, material, started);

        // No conversation or tool result is replayed. A new launch has only the stored learner state.
        var resumed = openSession(autoPilot ? "de" : "en");
        assertThat(resumed.required("stateVersion")).isEqualTo(started.required("stateVersion"));
        assertThat(recorded()).isEqualTo(before);
        String evaluation = checkTaskAndEvaluation(exam, material, resumed);
        assertThat(capabilities.verifyExamEvaluationCapability(evaluation, session, exam.id, version()).materialFingerprint())
                .isEqualTo(current.fingerprint());

        // Hold the session and state version fixed. The previous material alone must prevent a write.
        String stale = capabilities.mintExamEvaluationCapability(session, exam.id, version(), old.fingerprint());
        reject(exam, stale, material.getScoring().getMaxPoints(), "materials have changed");
        reject(exam, evaluation, exam.pass - 0.5, "not been passed");
        assertThat(recorded()).isEqualTo(before);
        assertThat(examPasses.findForGoal(learnerId, exam.id)).isEmpty();

        var saved = successful(ClaudeV1Contract.TOOL_SET_MASTERY, grade(exam, evaluation, exam.pass));
        assertThat(saved).containsEntry("savedGoalId", exam.id);
        assertThat(learners.getMastery(learnerId)).containsEntry(exam.id, 1.0);
        assertThat(recorded()).containsAllEntriesOf(before).containsEntry(exam.id, 1.0)
                .hasSize(before.size() + 1);
        assertThat(examPasses.findForGoal(learnerId, exam.id)).singleElement().satisfies(receipt -> {
            assertThat(receipt.fingerprint()).isEqualTo(current.fingerprint());
            assertThat(receipt.passingPoints()).isEqualTo(exam.pass);
            assertThat(receipt.maxPoints()).isEqualTo(exam.maximum);
            assertThat(receipt.earnedPoints()).isEqualTo(exam.pass);
            assertThat(receipt.planningCreditBindingIds()).isEmpty();
        });
    }

    @ParameterizedTest
    @EnumSource(Exam.class)
    void restoringAnOldPassKeepsItsOwnMaterialAndThreshold(Exam exam) throws Exception {
        configure(exam);
        var current = AssessmentMaterialRevision.of(landscapeDefinitions.getGoalDefinition(exam.id).getExamData());
        var old = previous(exam);
        assertThat(old.taskRevision()).isNotEqualTo(current.taskRevision());
        assertThat(old.rubricRevision()).isNotEqualTo(current.rubricRevision());
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, exam.id, 1.0));
        assertThat(examPasses.findForGoal(learnerId, exam.id)).isEmpty();
        double maximum = landscapeDefinitions.getGoalDefinition(exam.id).getExamData().getScoring().getMaxPoints();
        assertThat(maximum).isEqualTo(exam.maximum);
        transactions.executeWithoutResult(ignored ->
                examPasses.record(learnerId, exam.id, old, exam.historicalPass, exam.historicalMaximum, exam.historicalPass));
        var prior = examPasses.findForGoal(learnerId, exam.id).getFirst();
        assertThat(prior.fingerprint()).isEqualTo(old.fingerprint()).isNotEqualTo(current.fingerprint());
        assertThat(prior.earnedPoints()).isEqualTo(exam.historicalPass);
        // The conductor exam changes both task and rubric while keeping its scale. Its two passes
        // must remain distinct even if the score and the threshold are numerically identical.
        if (exam == Exam.CONDUCTOR) {
            assertThat(prior.earnedPoints()).isEqualTo(exam.pass);
            assertThat(prior.maxPoints()).isEqualTo(exam.maximum);
        } else {
            assertThat(prior.earnedPoints()).isLessThan(exam.pass);
        }
        assertThat(prior.passingPoints()).isEqualTo(exam.historicalPass);
        assertThat(prior.maxPoints()).isEqualTo(exam.historicalMaximum);
        var archive = mapper.readValue(
                mapper.writeValueAsBytes(learners.exportLearner(learnerId)), SignedLearnerDataDTO.class);

        // Simulate restoring this test learner's lost receipt into a database with a later pass.
        receipts.delete(receipts.findByLearner_SkillpilotIdAndGoalIdAndFingerprint(
                learnerId, exam.id, old.fingerprint()).orElseThrow());
        transactions.executeWithoutResult(ignored ->
                examPasses.record(learnerId, exam.id, current, exam.pass, maximum, exam.pass));
        var later = examPasses.findForGoal(learnerId, exam.id).getFirst();
        assertThat(later.fingerprint()).isEqualTo(current.fingerprint());
        assertThat(later.maxPoints()).isEqualTo(exam.maximum);
        learners.importLearner(learnerId, archive);
        learners.importLearner(learnerId, archive);
        assertThat(examPasses.findForGoal(learnerId, exam.id)).containsExactlyInAnyOrder(prior, later);
        assertThat(learners.getMastery(learnerId)).containsEntry(exam.id, 1.0);
        // The signed export also includes unstarted card decks. Import restores those zeroes as rows.
        var exported = archive.data().mastery().entrySet().stream()
                .collect(Collectors.toMap(Map.Entry::getKey, entry -> entry.getValue().value()));
        assertThat(recorded()).isEqualTo(exported).containsEntry(exam.id, 1.0);
        exported.forEach((id, value) -> {
            if (!id.equals(exam.id)) {
                assertThat(value).isZero();
                assertThat(landscapeDefinitions.getGoalDefinition(id).getTags()).contains("memorization");
            }
        });
    }

    // Inspect the persisted values independently of the card overlay in the learner projection.
    private Map<String, Double> recorded() {
        return masteryRepository.findByLearner_SkillpilotId(learnerId).stream()
                .collect(Collectors.toMap(Mastery::getGoalKey, Mastery::getValue));
    }

    private void configure(Exam exam) throws Exception {
        switch (exam) {
            case GROWTH, GONDOLA -> configureSubjectTestCurriculum("G9", "SekII", "GK", "DE-HE", MATH);
            case COLOURS -> configureSubjectTestCurriculum(null, "SekI", "GK", "DE-BW", PHYSICS);
            case CONDUCTOR -> configureSubjectTestCurriculum(null, "SekII", "GK", "DE-SN", PHYSICS);
            case TIME_STEPS -> configureSubjectTestCurriculum("G9", "SekII", "GK", "DE-HE", PHYSICS);
            case GRAVITATION, MATTER_WAVES -> configureSubjectTestCurriculum("G9", "SekII", "LK", "DE-HE", PHYSICS);
        }
    }

    private AssessmentMaterialRevision previous(Exam exam) throws Exception {
        Path source = switch (exam) {
            case GROWTH, GONDOLA -> MATH_TASKS;
            case CONDUCTOR -> CONDUCTOR_TASKS;
            case TIME_STEPS -> METHODS;
            case GRAVITATION, MATTER_WAVES, COLOURS -> DELTA;
        };
        JsonNode changes = mapper.readTree(source.toFile()).required("changes");
        JsonNode change = StreamSupport.stream(changes.spliterator(), false)
                .filter(row -> exam.id.equals(row.required("goalId").asText())).findFirst().orElseThrow();
        ExamData prior = mapper.treeToValue(change.required("previousExamData"), ExamData.class);
        assertThat(prior.getScoring().getPassingPoints()).isEqualTo(exam.historicalPass);
        assertThat(prior.getScoring().getMaxPoints()).isEqualTo(exam.historicalMaximum);
        return AssessmentMaterialRevision.of(prior);
    }

    private void prepare(Exam exam, boolean autoPilot) {
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(learner);
        var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var prior = new LinkedHashSet<>(new CompletionProfileCompiler().normalizePrerequisites(graph)
                .transitivePrerequisites(exam.id));
        masteryRepository.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        learners.setPlannedGoals(learnerId, Set.of(exam.id));
        String opening;
        while ((opening = learners.getRequiredUnitOrientationGoalId(learnerId, exam.id)) != null) {
            assertThat(prior.add(opening)).isTrue();
            masteryRepository.saveAndFlush(new Mastery(learner, opening, 1.0));
        }
    }

    private JsonNode openSession(String language) throws Exception {
        SecurityContextHolder.clearContext();
        toolLanguage = language;
        String previous = session;
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest(language, "web-start"))
                .learningSessionId();
        assertThat(session).isNotBlank().isNotEqualTo(previous);
        authenticate();
        JsonNode first = mapper.valueToTree(context());
        JsonNode receipt = first.at("/completionContract/receiptCapability");
        if (!receipt.isTextual()) return first;
        successful(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", receipt.asText()));
        return mapper.valueToTree(context());
    }

    private String checkTaskAndEvaluation(Exam exam, ExamData material, JsonNode context) throws Exception {
        boolean english = "en".equals(toolLanguage);
        assertThat(context.at("/activeGoal/id").asText()).isEqualTo(exam.id);
        String task = english ? material.getTaskContentEn() : material.getTaskContent();
        assertThat(task).isNotBlank();
        // The chat projection removes empty lines from a task, but preserves them in the evaluation.
        assertThat(context.at("/activeGoal/examData/task").asText())
                .isEqualTo(projection.projectReleasedEvaluationContent(task).replace("\n\n", "\n"));
        assertThat(context.toString())
                .doesNotContain("solutionContent", "passingPoints", "evaluationCapability", "descriptionEn");
        JsonNode evaluation = mapper.valueToTree(successful(
                ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", exam.id)));
        String solution = english ? material.getSolutionContentEn() : material.getSolutionContent();
        assertThat(solution).isNotBlank();
        assertThat(evaluation.required("solutionContent").asText())
                .isEqualTo(projection.projectReleasedEvaluationContent(solution));
        var scoring = evaluation.required("scoring");
        assertThat(scoring.required("passingPoints").asDouble()).isEqualTo(exam.pass);
        var steps = material.getScoring().getSteps();
        assertThat(scoring.required("steps").size()).isEqualTo(steps.size());
        for (int i = 0; i < steps.size(); i++) {
            var step = steps.get(i);
            String wording = english ? step.descriptionEn() : step.getDescription();
            assertThat(wording).isNotBlank();
            assertThat(scoring.required("steps").get(i).required("description").asText()).isEqualTo(wording);
        }
        return evaluation.required("evaluationCapability").asText();
    }

    private Map<String, Object> grade(Exam exam, String evaluation, double points) {
        return Map.of("goalId", exam.id, "evaluationCapability", evaluation, "earnedPoints", points,
                "expectedStateVersion", version(), "clientRequestId", UUID.randomUUID().toString());
    }

    private void reject(Exam exam, String evaluation, double points, String reason) throws Exception {
        long initial = version();
        var response = call(ClaudeV1Contract.TOOL_SET_MASTERY, grade(exam, evaluation, points));
        assertThat(response.isError()).isTrue();
        var payload = mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
        assertThat(payload.required("errorCode").asText()).isEqualTo("CONFLICT");
        assertThat(payload.required("message").asText()).contains(reason);
        assertThat(version()).isEqualTo(initial);
    }
}
