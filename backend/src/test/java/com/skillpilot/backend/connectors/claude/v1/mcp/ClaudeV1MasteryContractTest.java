package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.ActiveGoalRequest;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.api.MasteryUpdateResponse;
import com.skillpilot.backend.api.StateMachineInfo;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestFixtures;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.persistence.ClaudeV1IdempotencyRepository;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionRepository;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1SessionTokenCodec;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.repository.LearnerRepository;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.server.McpStatelessServerFeatures;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcOperations;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        ClaudeV1TestProperties.CORE_DATASOURCE
})
class ClaudeV1MasteryContractTest {

    private static final long INITIAL_STATE_VERSION = 10L;
    private static final String ACTIVE_GOAL_ID = "orientation-current";
    private static final String BACKEND_NEXT_GOAL_ID = "backend-next";
    private static final String COMPETING_GOAL_ID = "competing-frontier-goal";

    @Autowired
    private ClaudeV1McpContractAdapter contractAdapter;

    @Autowired
    private LearnerRepository learnerRepository;

    @Autowired
    private ClaudeV1LearningSessionRepository connectionRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ClaudeV1IdempotencyRepository idempotencyRepository;

    @Autowired
    private ClaudeV1SessionTokenCodec sessionTokens;

    @Autowired
    private ClaudeV1CapabilityService capabilityService;

    @Autowired
    private JdbcOperations jdbc;

    @MockitoBean
    private CoachToolFacade coachToolFacade;

    private String learnerId;
    private String connectionId;

    @BeforeEach
    void setUp() {
        ClaudeV1TestFixtures.BoundLearner bound = ClaudeV1TestFixtures.createBoundLearner(
                learnerRepository,
                connectionRepository,
                INITIAL_STATE_VERSION);
        learnerId = bound.learnerId();
        connectionId = bound.connectionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                connectionId,
                "unused",
                List.of(
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void serializedReadOnlyContextPreparesMasteryBeforeTeachingWithoutWritingOrDisplacingTheImage() throws Exception {
        GoalSourceLink image = new GoalSourceLink(
                "goal-visualization", "Image", "/assets/goal-visualizations/synthetic-preparation.png",
                "image", "SkillPilot", List.of(), null, "de", null, ACTIVE_GOAL_ID, "primary", null, "approved");
        FrontierGoal active = preparationGoal("atomic", "tutor", List.of(), List.of(image));
        when(coachToolFacade.getLearnerState(learnerId))
                .thenReturn(learnerState(active, List.of(active), "teachActiveGoal"));
        when(coachToolFacade.showGoalVisualizationsInChat(learnerId)).thenReturn(true);
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                connectionId, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ))));

        McpSchema.CallToolResult result = callCoachContext();

        assertThat(result.isError()).isFalse();
        Map<String, Object> context = payload(result);
        assertThat(context)
                .containsEntry("stateVersion", (int) INITIAL_STATE_VERSION)
                .containsEntry("language", "de")
                .containsKey("goalVisualization")
                .hasEntrySatisfying("toolPreparationInstruction", instruction -> assertThat(instruction.toString())
                        .contains("Only before beginning or resuming authorized teaching", "set_skillpilot_mastery",
                                "if it is not already registered with its input schema", "Never invent discovery tools",
                                "During this preparation, load only: do not invoke it, construct arguments, assess the learner or ask a question",
                                "Then continue authorized teaching normally",
                                "Do not prepare tools for status-only requests, pauses or feedback",
                                "If an enclosing continuation instruction requires a learner reply before teaching, wait for it; otherwise add no confirmation",
                                "Keep loading and corrections private, including Voice",
                                "If this fresh context's goalVisualization and presentationInstruction require rendering, the renderer remains the next SkillPilot tool"))
                .hasEntrySatisfying("presentationInstruction", instruction -> assertThat(instruction.toString())
                        .isEqualTo(ClaudeV1CoachContextProjector.GOAL_VISUALIZATION_PRESENTATION_INSTRUCTION)
                        .contains("immediate next SkillPilot tool"));
        assertThat(List.copyOf(context.keySet()).indexOf("toolPreparationInstruction"))
                .isLessThan(List.copyOf(context.keySet()).indexOf("activeGoal"));
        assertThat(context.toString()).doesNotContain(connectionId, learnerId);
        assertContextReadDidNotMutate(active);
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void serializedContextWithoutImageOfferPreparesMasteryWithoutOfferingARenderer(boolean imagesEnabled) throws Exception {
        FrontierGoal active = preparationGoal("atomic", "tutor", List.of(), List.of());
        when(coachToolFacade.getLearnerState(learnerId))
                .thenReturn(learnerState(active, List.of(active), "teachActiveGoal"));
        when(coachToolFacade.showGoalVisualizationsInChat(learnerId)).thenReturn(imagesEnabled);

        McpSchema.CallToolResult result = callCoachContext();

        assertThat(result.isError()).isFalse();
        assertThat(payload(result))
                .doesNotContainKeys("goalVisualization", "presentationInstruction")
                .hasEntrySatisfying("toolPreparationInstruction", instruction -> assertThat(instruction.toString())
                        .contains("If this fresh context's goalVisualization and presentationInstruction require rendering"));
        assertContextReadDidNotMutate(active);
    }

    @ParameterizedTest
    @ValueSource(strings = {"no-active-goal", "memory-node", "memorization-tag", "srs-deck-tag",
            "orientation-with-memory-tag", "cluster"})
    void serializedContextOmitsNormalMasteryPreparationWhenInapplicable(String variant) throws Exception {
        FrontierGoal active = switch (variant) {
            case "no-active-goal" -> null;
            case "memory-node" -> preparationGoal("atomic", "memory", List.of(), List.of());
            case "memorization-tag" -> preparationGoal("atomic", "tutor", List.of("memorization"), List.of());
            case "srs-deck-tag" -> preparationGoal("atomic", "tutor", List.of("srs-deck:synthetic"), List.of());
            case "orientation-with-memory-tag" -> preparationGoal(
                    "atomic", "tutor", "orientation", List.of("memorization"), List.of());
            case "cluster" -> preparationGoal("cluster", "tutor", List.of(), List.of());
            default -> throw new IllegalArgumentException(variant);
        };
        when(coachToolFacade.getLearnerState(learnerId))
                .thenReturn(learnerState(active, active == null ? List.of() : List.of(active), "teachActiveGoal"));

        McpSchema.CallToolResult result = callCoachContext();

        assertThat(result.isError()).isFalse();
        assertThat(payload(result)).doesNotContainKey("toolPreparationInstruction");
        assertContextReadDidNotMutate(active);
    }

    @Test
    void serializedMasteryDescriptionKeepsDiscoveredSchemaAndRecoveryCorrectionsPrivate() {
        var tool = contractAdapter.toolSpecifications().stream()
                .filter(specification -> ClaudeV1Contract.TOOL_SET_MASTERY.equals(specification.tool().name()))
                .findFirst().orElseThrow().tool();
        String description = objectMapper.valueToTree(tool).path("description").asText();

        // The description says what the tool does and takes; how the coach behaves around the
        // write stands in the server instructions (Anthropic directory rule on tool descriptions).
        assertThat(description).contains(
                "There is no mastered field",
                "accepts no model-selected mastery score, learner work or feedback");
        assertThat(description).doesNotContain(
                "Never narrate",
                "keep private assessment",
                "follow bounded silent write recovery",
                "may you tell the learner");
        String instructions = contractAdapter.serverInstructions().replaceAll("\\s+", " ");
        assertThat(instructions).contains(
                "corrections private in text and Voice; never narrate them",
                "bounded silent write-recovery procedure below",
                "Only after confirmed persistence may you say that the goal is saved",
                "Never add a mastered field, a model-selected mastery score, learner work or feedback");
    }

    @Test
    void completionWritesOnlyTheActiveGoalAndLeavesProgressionToTheCanonicalBackend() throws Exception {
        FrontierGoal activeGoal = goal(ACTIVE_GOAL_ID, "orientation");
        FrontierGoal backendNext = goal(BACKEND_NEXT_GOAL_ID, "content");
        FrontierGoal competingGoal = goal(COMPETING_GOAL_ID, "content");
        when(coachToolFacade.getLearnerState(learnerId))
                .thenReturn(learnerState(activeGoal, List.of(activeGoal), "orientActiveGoal"));
        when(coachToolFacade.setMastery(eq(learnerId), any(MasteryUpdateRequest.class)))
                .thenAnswer(invocation -> {
                    Learner learner = learnerRepository.findById(learnerId).orElseThrow();
                    learner.setCoachStateRevision(learner.getCoachStateRevision() + 1);
                    learnerRepository.save(learner);
                    MasteryUpdateResponse update = new MasteryUpdateResponse(
                            true,
                            ACTIVE_GOAL_ID,
                            1.0,
                            List.of(backendNext, competingGoal),
                            List.of("setMastery"),
                            "TEACHING",
                            backendNext,
                            new StateMachineInfo(
                                    "TEACHING",
                                    "teachActiveGoal",
                                    List.of(backendNext),
                                    List.of(),
                                    backendNext),
                            null);
                    return new CoachToolFacade.MasteryResult(
                            CoachToolFacade.MasteryStatus.UPDATED,
                            update,
                            null,
                            null);
                });

        String requestId = UUID.randomUUID().toString();
        McpSchema.CallToolResult result = callMastery(Map.of(), requestId);
        McpSchema.CallToolResult replay = callMastery(Map.of(), requestId);

        assertThat(result.isError()).isFalse();
        Map<String, Object> resultPayload = payload(result);
        assertThat(resultPayload)
                .containsEntry("status", "SUCCESS")
                .containsEntry("stateVersion", 11)
                .containsEntry("savedGoalId", ACTIVE_GOAL_ID)
                .containsEntry("savedMastery", 1.0)
                .doesNotContainKeys("activatedGoalId", "orientationPathId", "successorGoalId")
                .hasEntrySatisfying("presentationInstruction", instruction -> assertThat(instruction.toString())
                        .isEqualTo(ClaudeV1McpContractAdapter.ORIENTATION_MASTERY_CONTINUATION_INSTRUCTION)
                        .contains(
                                "returned context",
                                "canonical backend state",
                                "do not reload",
                                "before presenting the next learning content",
                                "Do not narrate the previous orientation's completion",
                                "learner already accepted the offered closure in a separate answer")
                        .doesNotContain("what went well", "what still needs practice")
                        .doesNotContain("Reload coach context now"));
        assertThat(payload(replay)).isEqualTo(resultPayload);

        String tokenHash = sessionTokens.hash(connectionId);
        Map<String, Object> storedResponse = objectMapper.readValue(
                idempotencyRepository.findLive(tokenHash, requestId, java.time.Instant.now())
                        .orElseThrow()
                        .responsePayload(),
                new TypeReference<>() {});
        assertThat(storedResponse).isEqualTo(resultPayload);

        @SuppressWarnings("unchecked")
        Map<String, Object> successorContext = (Map<String, Object>) resultPayload.get("context");
        assertThat(successorContext)
                .containsEntry("stateVersion", 11)
                .containsEntry("language", "de")
                .hasEntrySatisfying("activeGoal", projectedGoal -> assertThat(projectedGoal)
                        .asInstanceOf(org.assertj.core.api.InstanceOfAssertFactories.MAP)
                        .containsEntry("id", BACKEND_NEXT_GOAL_ID))
                .hasEntrySatisfying("stateMachine", projectedStateMachine -> assertThat(projectedStateMachine)
                        .asInstanceOf(org.assertj.core.api.InstanceOfAssertFactories.MAP)
                        .containsEntry("requiredAction", "teachActiveGoal"))
                .containsEntry("frontier", List.of())
                .hasEntrySatisfying("toolPreparationInstruction", instruction -> assertThat(instruction.toString())
                        .contains("If an enclosing continuation instruction requires a learner reply before teaching, wait for it; otherwise add no confirmation")
                        .doesNotContain("for a successor context wait"));
        assertThat(resultPayload.get("presentationInstruction").toString())
                .contains("learner already accepted the offered closure", "do not ask for another confirmation");
        assertThat(successorContext.toString()).doesNotContain(COMPETING_GOAL_ID);

        jdbc.update(
                "UPDATE claude_v1_session_idempotency SET response_payload = ? "
                        + "WHERE token_hash = ? AND client_request_id = ?",
                objectMapper.writeValueAsString(Map.of(
                        "savedGoalId", ACTIVE_GOAL_ID,
                        "savedMastery", 1.0)),
                tokenHash,
                requestId);
        Map<String, Object> legacyReplay = payload(callMastery(Map.of(), requestId));
        assertThat(legacyReplay)
                .containsEntry("status", "SUCCESS")
                .containsEntry("stateVersion", 11)
                .containsEntry("savedGoalId", ACTIVE_GOAL_ID)
                .doesNotContainKey("context")
                .hasEntrySatisfying("presentationInstruction", instruction -> assertThat(instruction.toString())
                        .contains("exact replay", "Reload coach context now", "Do not repeat the mastery write")
                        .doesNotContain("do not reload"));

        ArgumentCaptor<MasteryUpdateRequest> request = ArgumentCaptor.forClass(MasteryUpdateRequest.class);
        verify(coachToolFacade, times(1)).setMastery(eq(learnerId), request.capture());
        assertThat(request.getValue().goalId()).isEqualTo(ACTIVE_GOAL_ID);
        assertThat(request.getValue().mastery()).isNull();
        verify(coachToolFacade, times(1)).getLearnerState(learnerId);
        verify(coachToolFacade, never()).getOrientationOutlook(any(), any());
        verify(coachToolFacade, never()).setActiveGoal(any(), any(ActiveGoalRequest.class));
    }

    @Test
    void ordinaryCompletionReturnsSavedResultBeforeFeedbackAndWaitsForContinuation() throws Exception {
        FrontierGoal activeGoal = goal(ACTIVE_GOAL_ID, "content");
        FrontierGoal backendNext = goal(BACKEND_NEXT_GOAL_ID, "content");
        when(coachToolFacade.getLearnerState(learnerId))
                .thenReturn(learnerState(activeGoal, List.of(activeGoal), "teachActiveGoal"));
        when(coachToolFacade.setMastery(eq(learnerId), any(MasteryUpdateRequest.class)))
                .thenAnswer(invocation -> {
                    Learner learner = learnerRepository.findById(learnerId).orElseThrow();
                    learner.setCoachStateRevision(learner.getCoachStateRevision() + 1);
                    learnerRepository.save(learner);
                    return new CoachToolFacade.MasteryResult(
                            CoachToolFacade.MasteryStatus.UPDATED,
                            successfulUpdate(backendNext),
                            null,
                            null);
                });

        McpSchema.CallToolResult result = callMastery(Map.of(), UUID.randomUUID().toString());
        assertThat(result.isError()).isFalse();
        Map<String, Object> resultPayload = payload(result);

        assertThat(resultPayload)
                .containsEntry("status", "SUCCESS")
                .containsEntry("savedGoalId", ACTIVE_GOAL_ID)
                .containsEntry("savedMastery", 1.0)
                .containsEntry(
                        "presentationInstruction",
                        ClaudeV1McpContractAdapter.MASTERY_CONTINUATION_INSTRUCTION)
                .hasEntrySatisfying("presentationInstruction", instruction -> assertThat(instruction.toString())
                        .contains(
                                "This successful write confirms that the previous goal is saved as mastered",
                                "State that in your assessment the previous goal is mastered and saved",
                                "offer to move to the backend-selected next topic",
                                "if it has another next action, offer that step",
                                "Ask one question",
                                "Wait for the answer",
                                "without changing saved mastery",
                                "do not render its image in this feedback turn",
                                "before presenting new learning content",
                                "active goal or next action")
                        .doesNotContain("already received feedback and agreed to close")
                        .doesNotContain("what went well", "what still needs practice")
                        .doesNotContain("previous orientation's completion"));
        Map<?, ?> successorContext = (Map<?, ?>) resultPayload.get("context");
        assertThat(successorContext.get("toolPreparationInstruction"))
                .isInstanceOfSatisfying(String.class, instruction -> assertThat(instruction)
                        .contains("If an enclosing continuation instruction requires a learner reply before teaching, wait for it; otherwise add no confirmation",
                                "Do not prepare tools for status-only requests, pauses or feedback"));
        verify(coachToolFacade, times(1)).setMastery(eq(learnerId), any(MasteryUpdateRequest.class));
    }

    @Test
    void failedExamAttemptDoesNotWriteAndSameExamCanBeEvaluatedAgain() throws Exception {
        configureActiveExam();
        String requestId = UUID.randomUUID().toString();
        String capability = releasedEvaluationCapability();

        McpSchema.CallToolResult result = callMastery(
                Map.of("evaluationCapability", capability, "earnedPoints", 4.0),
                requestId);

        assertThat(result.isError()).isTrue();
        assertThat(payload(result))
                .containsEntry("status", "ERROR")
                .hasEntrySatisfying("message", message -> assertThat(message.toString())
                        .contains("Do not save this attempt or mastery", "Give the full score",
                                "discuss the task and released sample solution", "may be retried"));
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        assertThat(idempotencyRepository.findLive(
                        sessionTokens.hash(connectionId),
                        requestId,
                        java.time.Instant.now()))
                .isEmpty();

        McpSchema.CallToolResult nextEvaluation = callExamEvaluation();
        assertThat(nextEvaluation.isError()).isFalse();
        assertThat(payload(nextEvaluation))
                .containsEntry("goalId", ACTIVE_GOAL_ID)
                .containsEntry("solutionContent", "Musterlösung")
                .containsKey("evaluationCapability");
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        verify(coachToolFacade, never()).setMastery(any(), any());
        verifyNoExamPass();
    }

    @Test
    void passedExamWritesMasteryAndReturnsFeedbackBeforeContinuationInstruction() throws Exception {
        FrontierGoal activeExam = configureActiveExam();
        FrontierGoal backendNext = goal(BACKEND_NEXT_GOAL_ID, "content");
        when(coachToolFacade.setMastery(eq(learnerId), any(MasteryUpdateRequest.class), any(Runnable.class)))
                .thenAnswer(invocation -> {
                    Learner learner = learnerRepository.findById(learnerId).orElseThrow();
                    learner.setCoachStateRevision(learner.getCoachStateRevision() + 1);
                    learnerRepository.save(learner);
                    invocation.<Runnable>getArgument(2).run();
                    return new CoachToolFacade.MasteryResult(
                            CoachToolFacade.MasteryStatus.UPDATED,
                            successfulUpdate(backendNext),
                            null,
                            null);
                });
        String capability = releasedEvaluationCapability();

        String requestId = UUID.randomUUID().toString();
        Map<String, Object> arguments = Map.of("evaluationCapability", capability, "earnedPoints", 7.0);
        McpSchema.CallToolResult result = callMastery(arguments, requestId);

        assertThat(result.isError()).isFalse();
        assertThat(payload(result))
                .containsEntry("savedGoalId", ACTIVE_GOAL_ID)
                .containsEntry("savedMastery", 1.0)
                .containsEntry("earnedPoints", 7.0)
                .hasEntrySatisfying("presentationInstruction", instruction -> assertThat(instruction.toString())
                        .contains("This successful write confirms", "full criterion-by-criterion evaluation",
                                "including the earned score", "discussion of the released sample solution",
                                "Do not introduce or teach",
                                "Only after the learner explicitly chooses to continue"));
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION + 1);
        assertThat(payload(callMastery(arguments, requestId))).isEqualTo(payload(result));
        AssessmentMaterialRevision revision = AssessmentMaterialRevision.of(activeExam.examData(), evaluationFor(activeExam));
        assertThat(revision.fingerprint()).isEqualTo(capabilityService.verifyExamEvaluationCapability(
                capability, connectionId, ACTIVE_GOAL_ID, INITIAL_STATE_VERSION).materialFingerprint());
        verify(coachToolFacade).recordVerifiedExamPass(learnerId, ACTIVE_GOAL_ID, revision, 7.0, 10.0, 6.0);
        verify(coachToolFacade, times(1)).setMastery(eq(learnerId), any(MasteryUpdateRequest.class), any(Runnable.class));
    }

    @ParameterizedTest
    @ValueSource(strings = {"task", "taskEn", "solution", "solutionEn", "rubric"})
    void changedExamMaterialRequiresFreshEvaluationBeforeGrading(String changedPart) throws Exception {
        FrontierGoal active = configureActiveExam();
        String capability = releasedEvaluationCapability();
        ExamData exam = active.examData();
        switch (changedPart) {
            case "task" -> exam.setTaskContent("Andere Aufgabe");
            case "taskEn" -> exam.setTaskContentEn("Different task");
            case "solution" -> exam.setSolutionContent("Andere Lösung");
            case "solutionEn" -> exam.setSolutionContentEn("Different solution");
            case "rubric" -> exam.getScoring().getSteps().getFirst().setDescription("Different criterion");
            default -> throw new AssertionError(changedPart);
        }

        var denied = callMastery(Map.of("evaluationCapability", capability, "earnedPoints", 7.0),
                UUID.randomUUID().toString());
        assertThat(payload(denied)).containsEntry("errorCode", "CONFLICT")
                .hasEntrySatisfying("message", message -> assertThat(message.toString()).contains("get its evaluation again"));
        verify(coachToolFacade, never()).setMastery(any(), any());
        verifyNoExamPass();
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);

        String refreshed = releasedEvaluationCapability();
        var claim = capabilityService.verifyExamEvaluationCapability(refreshed, connectionId, ACTIVE_GOAL_ID);
        assertThat(claim.materialFingerprint()).isEqualTo(AssessmentMaterialRevision.of(exam, evaluationFor(active)).fingerprint())
                .isNotEqualTo(capabilityService.verifyExamEvaluationCapability(capability, connectionId, ACTIVE_GOAL_ID).materialFingerprint());
    }

    @Test
    void oldUnboundEvaluationCanBeRefreshedInTheSameSession() throws Exception {
        configureActiveExam();
        String legacyPayload = String.join("|", "EXAM_EVAL", sessionTokens.hash(connectionId), ACTIVE_GOAL_ID,
                Long.toString(INITIAL_STATE_VERSION), Long.toString(java.time.Instant.now().plusSeconds(60).toEpochMilli()));
        String legacy = ReflectionTestUtils.invokeMethod(capabilityService, "encryptAndEncode", legacyPayload);
        var denied = callMastery(Map.of("evaluationCapability", legacy, "earnedPoints", 7.0), UUID.randomUUID().toString());
        assertThat(payload(denied)).containsEntry("errorCode", "CAPABILITY_MISMATCH")
                .hasEntrySatisfying("message", message -> assertThat(message.toString()).contains("get its evaluation again"));
        verify(coachToolFacade, never()).setMastery(any(), any());
        verifyNoExamPass();
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        assertThat(releasedEvaluationCapability()).isNotBlank();
    }

    @Test
    void missingTaskCannotReleaseAnEvaluationCapability() throws Exception {
        FrontierGoal active = configureActiveExam();
        active.examData().setTaskContent(null);
        var denied = callExamEvaluation();
        assertThat(denied.isError()).isTrue();
        assertThat(payload(denied)).containsEntry("errorCode", "CONFLICT")
                .doesNotContainKeys("evaluationCapability", "solutionContent", "scoring");
        verifyNoExamPass();
    }

    @Test
    void canonicalRefusalOfPassingScoreDoesNotRecordExamPass() throws Exception {
        configureActiveExam();
        String capability = releasedEvaluationCapability();
        when(coachToolFacade.setMastery(eq(learnerId), any(MasteryUpdateRequest.class), any(Runnable.class)))
                .thenReturn(new CoachToolFacade.MasteryResult(CoachToolFacade.MasteryStatus.CONFLICT, null, null, null));
        var denied = callMastery(Map.of("evaluationCapability", capability, "earnedPoints", 6.0), UUID.randomUUID().toString());
        assertThat(payload(denied)).containsEntry("errorCode", "CONFLICT");
        verifyNoExamPass();
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
    }

    private void verifyNoExamPass() {
        verify(coachToolFacade, never()).recordVerifiedExamPass(any(), any(), any(), anyDouble(), anyDouble(), anyDouble());
    }

    private FrontierGoal configureActiveExam() {
        ExamData exam = new ExamData();
        exam.setTaskContent("Aufgabe");
        exam.setTaskContentEn("Task");
        exam.setSolutionContent("Musterlösung");
        exam.setSolutionContentEn("Sample solution");
        exam.setScoring(objectMapper.convertValue(new CoachToolFacade.ExamScoring(10.0, 6.0, List.of(
                new CoachToolFacade.ExamScoringStep("step-1", 4.0, "Method"),
                new CoachToolFacade.ExamScoringStep("step-2", 6.0, "Reasoning"))), ExamData.Scoring.class));
        FrontierGoal active = new FrontierGoal(ACTIVE_GOAL_ID, "Exam", "Learner-facing task",
                "atomic", "exam", "exam", null, List.of(), List.of(), null, null, null, exam, true);
        var state = learnerState(active, List.of(active), "teachActiveGoal");
        when(coachToolFacade.getLearnerState(learnerId)).thenReturn(state);
        when(coachToolFacade.getExamEvaluation(eq(learnerId), any(CoachToolFacade.ExamEvaluationRequest.class), eq(state)))
                .thenAnswer(invocation -> evaluationFor(active));
        return active;
    }

    private CoachToolFacade.ExamEvaluationResult evaluationFor(FrontierGoal active) {
        ExamData exam = active.examData();
        return new CoachToolFacade.ExamEvaluationResult(active.id(), exam.getSolutionContent(), exam.getSolutionContentEn(),
                objectMapper.convertValue(exam.getScoring(), CoachToolFacade.ExamScoring.class));
    }

    private String releasedEvaluationCapability() throws Exception {
        McpSchema.CallToolResult result = callExamEvaluation();
        assertThat(result.isError()).isFalse();
        return payload(result).get("evaluationCapability").toString();
    }

    @Test
    void unexpectedMasteryFailureIsOpaqueAndNeverStoredAsAReplay() throws Exception {
        FrontierGoal activeGoal = goal(ACTIVE_GOAL_ID, "orientation");
        when(coachToolFacade.getLearnerState(learnerId))
                .thenReturn(learnerState(activeGoal, List.of(activeGoal), "orientActiveGoal"));
        when(coachToolFacade.setMastery(eq(learnerId), any(MasteryUpdateRequest.class)))
                .thenThrow(new IllegalStateException(
                        "failed to lazily initialize a collection; parameter analysis says retry identically"));
        String requestId = UUID.randomUUID().toString();

        McpSchema.CallToolResult result = callMastery(Map.of(), requestId);

        assertThat(result.isError()).isTrue();
        assertThat(payload(result))
                .containsEntry("status", "ERROR")
                .containsEntry("errorCode", "INTERNAL_ERROR")
                .containsEntry("message", "The operation could not be completed.")
                .allSatisfy((key, value) -> assertThat(value.toString())
                        .doesNotContain("lazily", "parameter analysis", "retry identically"));
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        assertThat(idempotencyRepository.findLive(
                        sessionTokens.hash(connectionId),
                        requestId,
                        java.time.Instant.now()))
                .isEmpty();
    }

    @Test
    void modelSelectedProgressionArgumentsAreRejectedBeforeAnyCanonicalWrite() throws Exception {
        McpSchema.CallToolResult result = callMastery(
                Map.of(
                        "orientationPathId", "model-selected-path",
                        "nextGoalId", "model-selected-successor"),
                UUID.randomUUID().toString());

        assertThat(result.isError()).isTrue();
        assertThat(payload(result))
                .containsEntry("status", "ERROR")
                .containsEntry("errorCode", "INVALID_INPUT")
                .hasEntrySatisfying("message", message -> assertThat(message.toString())
                        .contains("unsupported argument"));
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        verify(coachToolFacade, never()).setMastery(any(), any());
        verify(coachToolFacade, never()).getLearnerState(any());
        verify(coachToolFacade, never()).setActiveGoal(any(), any(ActiveGoalRequest.class));
    }

    @Test
    void masteredFlagIsRejectedBeforeAnyCanonicalWrite() throws Exception {
        String requestId = UUID.randomUUID().toString();
        McpSchema.CallToolResult result = callMastery(Map.of("mastered", true), requestId);

        assertThat(result.isError()).isTrue();
        assertThat(payload(result))
                .containsEntry("status", "ERROR")
                .containsEntry("errorCode", "INVALID_INPUT")
                .hasEntrySatisfying("message", message -> assertThat(message.toString())
                        .contains("unsupported argument"));
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        verify(coachToolFacade, never()).getLearnerState(any());
        verify(coachToolFacade, never()).setMastery(any(), any());
        assertThat(idempotencyRepository.findLive(
                        sessionTokens.hash(connectionId), requestId, java.time.Instant.now()))
                .isEmpty();
    }

    @ParameterizedTest
    @ValueSource(strings = {"workFeedback", "outcomeFeedback"})
    void chatDerivedFeedbackIsRejectedBeforeCoreAccessOrReplayPersistence(String field) throws Exception {
        String requestId = UUID.randomUUID().toString();
        McpSchema.CallToolResult result = callMastery(
                Map.of(field, "synthetic-private-feedback-canary"), requestId);

        assertThat(result.isError()).isTrue();
        assertThat(payload(result))
                .containsEntry("errorCode", "INVALID_INPUT")
                .hasEntrySatisfying("message", message -> assertThat(message.toString())
                        .contains("unsupported argument"))
                .allSatisfy((key, value) -> assertThat(value.toString())
                        .doesNotContain("synthetic-private-feedback-canary"));
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        verify(coachToolFacade, never()).getLearnerState(any());
        verify(coachToolFacade, never()).setMastery(any(), any());
        assertThat(idempotencyRepository.findLive(
                        sessionTokens.hash(connectionId), requestId, java.time.Instant.now()))
                .isEmpty();
    }

    /**
     * Reviewer plan: a clientRequestId is bound to its first tool and payload. Reusing it at tool
     * level with another payload, or for another tool, is a CONFLICT that asks for a fresh UUID; the
     * canonical write ran once and the stored receipt keeps the first request.
     */
    @Test
    void aRequestIdReusedWithAnotherPayloadOrAnotherToolIsAConflictWithoutASecondWrite() throws Exception {
        FrontierGoal activeGoal = goal(ACTIVE_GOAL_ID, "content");
        FrontierGoal backendNext = goal(BACKEND_NEXT_GOAL_ID, "content");
        when(coachToolFacade.getLearnerState(learnerId))
                .thenReturn(learnerState(activeGoal, List.of(activeGoal), "teachActiveGoal"));
        when(coachToolFacade.setMastery(eq(learnerId), any(MasteryUpdateRequest.class)))
                .thenAnswer(invocation -> {
                    Learner learner = learnerRepository.findById(learnerId).orElseThrow();
                    learner.setCoachStateRevision(learner.getCoachStateRevision() + 1);
                    learnerRepository.save(learner);
                    return new CoachToolFacade.MasteryResult(
                            CoachToolFacade.MasteryStatus.UPDATED, successfulUpdate(backendNext), null, null);
                });
        String requestId = UUID.randomUUID().toString();
        assertThat(callMastery(Map.of(), requestId).isError()).isFalse();
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION + 1);

        McpSchema.CallToolResult otherPayload = callMastery(Map.of("goalId", COMPETING_GOAL_ID), requestId);
        McpSchema.CallToolResult otherTool = callTool(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of(
                "learningSessionId", connectionId,
                "goalId", ACTIVE_GOAL_ID,
                "expectedStateVersion", INITIAL_STATE_VERSION + 1,
                "clientRequestId", requestId));

        for (McpSchema.CallToolResult conflict : List.of(otherPayload, otherTool)) {
            assertThat(conflict.isError()).isTrue();
            assertThat(payload(conflict))
                    .containsOnlyKeys("status", "errorCode", "message")
                    .containsEntry("errorCode", "CONFLICT")
                    .hasEntrySatisfying("message", message -> assertThat(message.toString())
                            .contains("already used with different arguments", "Use a fresh UUID"));
        }
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION + 1);
        verify(coachToolFacade, times(1)).setMastery(eq(learnerId), any(MasteryUpdateRequest.class));
        verify(coachToolFacade, never()).activateOfferedGoal(any(), any(), any());
        verify(coachToolFacade, never()).setActiveGoal(any(), any(ActiveGoalRequest.class));
        assertThat(idempotencyRepository.findLive(sessionTokens.hash(connectionId), requestId, java.time.Instant.now())
                .orElseThrow().toolName()).isEqualTo(ClaudeV1Contract.TOOL_SET_MASTERY);
    }

    /** Reviewer plan: a clientRequestId that is no UUID is refused before any core access or replay row. */
    @ParameterizedTest
    @ValueSource(strings = {"not-a-uuid", "1234", "00000000-0000-0000-0000-00000000000g"})
    void aRequestIdThatIsNoUuidIsRefusedBeforeCoreAccess(String requestId) throws Exception {
        McpSchema.CallToolResult result = callMastery(Map.of(), requestId);

        assertThat(result.isError()).isTrue();
        assertThat(payload(result))
                .containsOnlyKeys("status", "errorCode", "message")
                .containsEntry("errorCode", "INVALID_INPUT")
                .containsEntry("message", "clientRequestId must be a UUID.");
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        verify(coachToolFacade, never()).getLearnerState(any());
        verify(coachToolFacade, never()).setMastery(any(), any());
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM claude_v1_session_idempotency WHERE token_hash = ?",
                Integer.class, sessionTokens.hash(connectionId))).isZero();
    }

    /**
     * Reviewer plan: an overlong string is refused before any core access and is not repeated. A goal
     * identifier above 256 characters, any string above 16,384 characters and an overlong optional
     * capability all answer INVALID_INPUT.
     */
    @ParameterizedTest
    @ValueSource(strings = {"goalId:257", "goalId:16385", "evaluationCapability:16385", "clientRequestId:16385"})
    void anOverlongStringIsRefusedBeforeCoreAccessWithoutEchoingIt(String fieldAndLength) throws Exception {
        String field = fieldAndLength.substring(0, fieldAndLength.indexOf(':'));
        int length = Integer.parseInt(fieldAndLength.substring(fieldAndLength.indexOf(':') + 1));
        String overlong = "x".repeat(length - "overlong-canary-".length()) + "overlong-canary-";
        assertThat(overlong).hasSize(length);

        McpSchema.CallToolResult result = "clientRequestId".equals(field)
                ? callMastery(Map.of(), overlong)
                : callMastery(Map.of(field, overlong), UUID.randomUUID().toString());

        assertThat(result.isError()).isTrue();
        assertThat(payload(result))
                .containsOnlyKeys("status", "errorCode", "message")
                .containsEntry("errorCode", "INVALID_INPUT")
                .allSatisfy((key, value) -> assertThat(value.toString()).doesNotContain("overlong-canary", "xxxxxxxx"));
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        verify(coachToolFacade, never()).getLearnerState(any());
        verify(coachToolFacade, never()).setMastery(any(), any());
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM claude_v1_session_idempotency WHERE token_hash = ?",
                Integer.class, sessionTokens.hash(connectionId))).isZero();
    }

    private McpSchema.CallToolResult callTool(String toolName, Map<String, Object> arguments) {
        return contractAdapter.toolSpecifications().stream()
                .filter(candidate -> toolName.equals(candidate.tool().name()))
                .findFirst()
                .orElseThrow()
                .callHandler()
                .apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(toolName, arguments));
    }

    private McpSchema.CallToolResult callCoachContext() {
        var specification = contractAdapter.toolSpecifications().stream()
                .filter(candidate -> ClaudeV1Contract.TOOL_GET_COACH_CONTEXT.equals(candidate.tool().name()))
                .findFirst().orElseThrow();
        return specification.callHandler().apply(
                McpTransportContext.EMPTY,
                new McpSchema.CallToolRequest(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                        Map.of("learningSessionId", connectionId, "language", "en")));
    }

    private FrontierGoal preparationGoal(String type, String nodeKind, List<String> tags, List<GoalSourceLink> links) {
        return preparationGoal(type, nodeKind, "content", tags, links);
    }

    private FrontierGoal preparationGoal(
            String type, String nodeKind, String semanticKind, List<String> tags, List<GoalSourceLink> links) {
        return new FrontierGoal(
                ACTIVE_GOAL_ID, "Synthetic preparation goal", "Synthetic assessable competence", type, nodeKind,
                semanticKind, null, tags, links, null, null, null, null, false);
    }

    private void assertContextReadDidNotMutate(FrontierGoal active) {
        assertThat(currentStateVersion()).isEqualTo(INITIAL_STATE_VERSION);
        assertThat(jdbc.queryForObject(
                "SELECT COUNT(*) FROM claude_v1_session_idempotency WHERE token_hash = ?",
                Integer.class, sessionTokens.hash(connectionId))).isZero();
        verify(coachToolFacade).getLearnerState(learnerId);
        verify(coachToolFacade).getLearningPlanTodayStatus(learnerId, "de");
        verify(coachToolFacade).getPersonalizationPlan(learnerId);
        if (active != null && "atomic".equals(active.type())) {
            verify(coachToolFacade).getActiveGoalContext(learnerId, active.id(), INITIAL_STATE_VERSION, "de", Set.of(), true);
        }
        verify(coachToolFacade).getAdditionalLearningMaterials(learnerId, active, "de");
        verify(coachToolFacade).showGoalVisualizationsInChat(learnerId);
        // Issue #85: the card step is one more read-only read of the context.
        verify(coachToolFacade).getCardStepFacts(learnerId, "de");
        // Issue #230: without an active goal the offer reads the plan choices (read-only).
        if (active == null) verify(coachToolFacade).getManualCoachPlanGoals(learnerId, "de");
        if (active != null && "orientation".equals(active.semanticKind())) {
            verify(coachToolFacade).getOrientationOutlook(learnerId, "de");
        }
        verifyNoMoreInteractions(coachToolFacade);
    }

    private McpSchema.CallToolResult callMastery(
            Map<String, Object> additionalArguments,
            String clientRequestId) {
        Map<String, Object> arguments = new LinkedHashMap<>();
        arguments.put("learningSessionId", connectionId);
        arguments.put("goalId", ACTIVE_GOAL_ID);
        arguments.put("expectedStateVersion", INITIAL_STATE_VERSION);
        arguments.put("clientRequestId", clientRequestId);
        arguments.put("language", "en");
        arguments.putAll(additionalArguments);

        McpStatelessServerFeatures.SyncToolSpecification specification = contractAdapter.toolSpecifications().stream()
                .filter(candidate -> ClaudeV1Contract.TOOL_SET_MASTERY.equals(candidate.tool().name()))
                .findFirst()
                .orElseThrow();
        return specification.callHandler().apply(
                McpTransportContext.EMPTY,
                new McpSchema.CallToolRequest(ClaudeV1Contract.TOOL_SET_MASTERY, arguments));
    }

    private McpSchema.CallToolResult callExamEvaluation() {
        McpStatelessServerFeatures.SyncToolSpecification specification = contractAdapter.toolSpecifications().stream()
                .filter(candidate -> ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION.equals(candidate.tool().name()))
                .findFirst()
                .orElseThrow();
        return specification.callHandler().apply(
                McpTransportContext.EMPTY,
                new McpSchema.CallToolRequest(
                        ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION,
                        Map.of(
                                "learningSessionId", connectionId,
                                "goalId", ACTIVE_GOAL_ID,
                                "language", "en")));
    }

    private UnifiedLearnerStateResponse learnerState(
            FrontierGoal activeGoal,
            List<FrontierGoal> frontier,
            String requiredAction) {
        return new UnifiedLearnerStateResponse(
                null,
                null,
                frontier,
                null,
                List.of("setMastery"),
                List.of(),
                Set.of(),
                "TEACHING",
                activeGoal,
                new StateMachineInfo(
                        "TEACHING",
                        requiredAction,
                        frontier,
                        List.of(),
                        activeGoal));
    }

    private FrontierGoal goal(String id, String semanticKind) {
        return new FrontierGoal(
                id,
                "Learning goal " + id,
                "Learner-facing description",
                "atomic",
                "tutor",
                semanticKind,
                null,
                List.of(),
                List.of(),
                null,
                null,
                null,
                null,
                false);
    }

    private MasteryUpdateResponse successfulUpdate(FrontierGoal backendNext) {
        return new MasteryUpdateResponse(
                true,
                ACTIVE_GOAL_ID,
                1.0,
                List.of(backendNext),
                List.of("setMastery"),
                "TEACHING",
                backendNext,
                new StateMachineInfo(
                        "TEACHING",
                        "teachActiveGoal",
                        List.of(backendNext),
                        List.of(),
                        backendNext),
                null);
    }

    private Map<String, Object> payload(McpSchema.CallToolResult result) throws Exception {
        assertThat(result.content()).singleElement().isInstanceOf(McpSchema.TextContent.class);
        String json = ((McpSchema.TextContent) result.content().getFirst()).text();
        return objectMapper.readValue(json, new TypeReference<>() {});
    }

    private long currentStateVersion() {
        return learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
    }
}
