package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.api.LearnerGoals;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.api.MasteryUpdateResponse;
import com.skillpilot.backend.api.PersonalizationPlan;
import com.skillpilot.backend.api.StateMachineInfo;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestFixtures;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionRepository;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1SessionTokenCodec;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.landscape.LandscapeSummary;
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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        ClaudeV1TestProperties.CORE_DATASOURCE
})
class ClaudeV1GoalVisualizationContractTest {

    private static final long STATE_VERSION = 10L;
    private static final String GOAL_ID = "visual-goal";
    private static final String OTHER_GOAL_ID = "other-visual-goal";
    private static final String PLAIN_GOAL_ID = "goal-without-image";

    @Autowired
    private ClaudeV1McpContractAdapter contractAdapter;

    @Autowired
    private LearnerRepository learnerRepository;

    @Autowired
    private ClaudeV1LearningSessionRepository connectionRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ClaudeV1SessionCoordinator sessionCoordinator;

    @Autowired
    private ClaudeV1CoachContextProjector contextProjector;

    @Autowired
    private ClaudeV1SessionTokenCodec sessionTokens;

    @MockitoBean
    private CoachToolFacade coachToolFacade;

    private String learningSessionId;
    private String learnerId;

    @BeforeEach
    void setUp() {
        ClaudeV1TestFixtures.BoundLearner bound = ClaudeV1TestFixtures.createBoundLearner(
                learnerRepository,
                connectionRepository,
                STATE_VERSION);
        learningSessionId = bound.connectionId();
        learnerId = bound.learnerId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                bound.connectionId(),
                "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ))));
        when(coachToolFacade.getLearnerState(bound.learnerId())).thenReturn(visualState());
        when(coachToolFacade.getPersonalizationPlan(bound.learnerId()))
                .thenReturn(PersonalizationPlan.complete(List.of()));
        when(coachToolFacade.showGoalVisualizationsInChat(bound.learnerId())).thenReturn(true);
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void freshContextRequiresTheRenderAndTwoAuthorizedCallsBothReturnTheUiPayload() throws Exception {
        McpSchema.CallToolResult contextResult = call(
                ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                Map.of("language", "en"));
        Map<String, Object> context = payload(contextResult);

        assertThat(context)
                .containsEntry("stateVersion", (int) STATE_VERSION)
                .containsKey("goalVisualization")
                .hasEntrySatisfying(
                        "goalVisualization",
                        visualization -> assertThat(map(visualization))
                                .containsEntry(
                                        "altText",
                                        "Didaktische Visualisierung zum Lernziel „Use radians“."))
                .hasEntrySatisfying(
                        "presentationInstruction",
                        instruction -> assertThat(instruction.toString())
                                .contains("previously unseen pair", "immediate next SkillPilot tool"));

        Map<String, Object> renderArguments = Map.of(
                "goalId", GOAL_ID,
                "expectedStateVersion", STATE_VERSION,
                "language", "en");
        McpSchema.CallToolResult first = call(
                ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION,
                renderArguments);
        McpSchema.CallToolResult explicitReShow = call(
                ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION,
                renderArguments);

        assertThat(first.isError()).isFalse();
        assertThat(explicitReShow.isError()).isFalse();
        assertThat(first.content())
                .singleElement()
                .isInstanceOfSatisfying(
                        McpSchema.TextContent.class,
                        // The server does not know whether the host shows the image; voice mode does not.
                        content -> assertThat(content.text())
                                .startsWith("Freigegebenes Lernzielbild bereitgestellt.")
                                .contains("Behaupte nicht, dass es im Chat steht", "Nur im Voice Mode",
                                        "denselben Chat neu zu laden"));
        assertThat(first.structuredContent()).isEqualTo(explicitReShow.structuredContent());
        assertThat(map(first.structuredContent()))
                .containsOnlyKeys("goalVisualization")
                .hasEntrySatisfying(
                        "goalVisualization",
                        visualization -> assertThat(map(visualization))
                                .containsEntry("goalId", GOAL_ID)
                                .containsEntry(
                                        "imageUrl",
                                        "https://skillpilot.com/assets/goal-visualizations/visual-goal.png"));
        assertThat(first.meta()).isNull();
        assertThat(explicitReShow.meta()).isNull();
    }

    @Test
    void fullContextUsesThePersistedSessionLocaleInsteadOfTheModelLanguage() throws Exception {
        McpSchema.CallToolResult contextResult = call(
                ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                Map.of("language", "en"));

        assertThat(payload(contextResult))
                .containsEntry("language", "de");
    }

    @Test
    void staleRenderRemainsTextOnlyAndCannotMountAnApp() {
        McpSchema.CallToolResult stale = call(
                ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION,
                Map.of(
                        "goalId", GOAL_ID,
                        "expectedStateVersion", STATE_VERSION - 1,
                        "language", "en"));

        assertThat(stale.isError()).isTrue();
        assertThat(stale.structuredContent()).isNull();
        assertThat(stale.content().toString()).contains("STALE_STATE");
    }

    @Test
    void aRenderedGoalImageIsLeftOutOfTheNextContextOfTheSameGoal() throws Exception {
        assertThat(context(learningSessionId)).containsKeys("goalVisualization", "presentationInstruction");

        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION).isError()).isFalse();

        Map<String, Object> reloaded = context(learningSessionId);
        assertThat(reloaded)
                .containsEntry("stateVersion", (int) STATE_VERSION)
                .doesNotContainKeys("goalVisualization", "presentationInstruction");
        assertThat(map(reloaded.get("activeGoal"))).containsEntry("id", GOAL_ID);
    }

    @Test
    void aMidGoalWriteThatAdvancesTheStateVersionStillShowsNoSecondImage() throws Exception {
        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION).isError()).isFalse();

        // Card state, focus, preferences or a Cockpit reconcile advance the revision within the goal.
        advanceRevision();
        assertThat(context(learningSessionId))
                .containsEntry("stateVersion", (int) STATE_VERSION + 1)
                .doesNotContainKeys("goalVisualization", "presentationInstruction");

        // A write result that embeds its successor context (mastery, resume, subject switch,
        // completion route, recall) keeps its own continuation instruction but loses the image.
        String clientRequestId = UUID.randomUUID().toString();
        Map<String, Object> written = writeWithSuccessorContext(clientRequestId, STATE_VERSION + 1);
        assertThat(written).containsEntry("presentationInstruction", "continue in the returned context");
        assertThat(map(written.get("context")))
                .hasEntrySatisfying("stateVersion", version -> assertThat(((Number) version).longValue())
                        .isEqualTo(STATE_VERSION + 2))
                .containsKey("activeGoal")
                .doesNotContainKeys("goalVisualization", "presentationInstruction");
    }

    @Test
    void anExactReplayFollowsTheRenderRecordOfItsSession() throws Exception {
        String clientRequestId = UUID.randomUUID().toString();
        Map<String, Object> written = writeWithSuccessorContext(clientRequestId, STATE_VERSION);
        assertThat(map(written.get("context"))).containsKeys("goalVisualization", "presentationInstruction");

        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION + 1).isError()).isFalse();

        Map<String, Object> replayed = writeWithSuccessorContext(clientRequestId, STATE_VERSION);
        assertThat(replayed).containsEntry("presentationInstruction", "continue in the returned context");
        assertThat(map(replayed.get("context")))
                .hasEntrySatisfying("stateVersion", version -> assertThat(((Number) version).longValue())
                        .isEqualTo(STATE_VERSION + 1))
                .doesNotContainKeys("goalVisualization", "presentationInstruction");
    }

    @Test
    void anotherGoalShowsItsImageAndReturningAfterItsRenderShowsTheFirstAgain() throws Exception {
        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION).isError()).isFalse();

        activate(OTHER_GOAL_ID, "Use degrees");
        Map<String, Object> other = context(learningSessionId);
        assertThat(map(other.get("goalVisualization"))).containsEntry("goalId", OTHER_GOAL_ID);
        assertThat(other).containsKey("presentationInstruction");
        assertThat(render(learningSessionId, OTHER_GOAL_ID, STATE_VERSION + 1).isError()).isFalse();
        assertThat(context(learningSessionId)).doesNotContainKeys("goalVisualization", "presentationInstruction");

        activate(GOAL_ID, "Use radians");
        Map<String, Object> back = context(learningSessionId);
        assertThat(map(back.get("goalVisualization"))).containsEntry("goalId", GOAL_ID);
        assertThat(back).containsKey("presentationInstruction");
    }

    @Test
    void aNewLearningSessionOfTheSameLearnerShowsTheImageAgain() throws Exception {
        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION).isError()).isFalse();
        assertThat(context(learningSessionId)).doesNotContainKey("goalVisualization");

        String nextSession = ClaudeV1TestFixtures.bindSession(connectionRepository, learnerId, STATE_VERSION, "de");

        Map<String, Object> fresh = context(nextSession);
        assertThat(map(fresh.get("goalVisualization"))).containsEntry("goalId", GOAL_ID);
        assertThat(fresh).containsKey("presentationInstruction");
        assertThat(context(learningSessionId)).doesNotContainKey("goalVisualization");
    }

    /**
     * Decided behaviour of an explicit "show the image again" request under the published skill
     * 1.1.16: the reloaded context offers no image, so the coach does not re-render and the image
     * stays visible above in the chat; the render tool itself still serves a direct call.
     */
    @Test
    void explicitReShowRequestFindsNoImageInTheReloadedContextWhileADirectRenderCallStillServes()
            throws Exception {
        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION).isError()).isFalse();
        assertThat(context(learningSessionId)).doesNotContainKey("goalVisualization");

        McpSchema.CallToolResult explicit = render(learningSessionId, GOAL_ID, STATE_VERSION);

        assertThat(explicit.isError()).isFalse();
        assertThat(map(explicit.structuredContent()))
                .containsOnlyKeys("goalVisualization")
                .hasEntrySatisfying(
                        "goalVisualization",
                        visualization -> assertThat(map(visualization)).containsEntry("goalId", GOAL_ID));
    }

    @Test
    void aRealMasteryWriteKeepsTheImageOfItsNewSuccessorGoal() throws Exception {
        grantWriteScope();
        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION).isError()).isFalse();
        completeActiveGoalHandingOffTo(visualGoal(OTHER_GOAL_ID, "Use degrees"));

        Map<String, Object> written = payload(masteryWrite(GOAL_ID, STATE_VERSION));

        assertThat(written)
                .containsEntry("savedGoalId", GOAL_ID)
                .containsEntry("presentationInstruction", ClaudeV1McpContractAdapter.MASTERY_CONTINUATION_INSTRUCTION);
        Map<String, Object> successor = map(written.get("context"));
        assertThat(map(successor.get("activeGoal"))).containsEntry("id", OTHER_GOAL_ID);
        assertThat(map(successor.get("goalVisualization"))).containsEntry("goalId", OTHER_GOAL_ID);
        assertThat(successor).containsEntry(
                "presentationInstruction", ClaudeV1CoachContextProjector.GOAL_VISUALIZATION_PRESENTATION_INSTRUCTION);
    }

    @Test
    void aRealMasteryWriteLeavesOutTheImageOfAnAlreadyRenderedSuccessorGoal() throws Exception {
        grantWriteScope();
        // The learner saw this goal's image, then left it for a goal without an image.
        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION).isError()).isFalse();
        activate(plainGoal());
        completeActiveGoalHandingOffTo(visualGoal(GOAL_ID, "Use radians"));

        Map<String, Object> written = payload(masteryWrite(PLAIN_GOAL_ID, STATE_VERSION + 1));

        assertThat(written)
                .containsEntry("savedGoalId", PLAIN_GOAL_ID)
                .containsEntry("presentationInstruction", ClaudeV1McpContractAdapter.MASTERY_CONTINUATION_INSTRUCTION);
        Map<String, Object> successor = map(written.get("context"));
        assertThat(map(successor.get("activeGoal"))).containsEntry("id", GOAL_ID);
        assertThat(successor).doesNotContainKeys("goalVisualization", "presentationInstruction");
    }

    @Test
    void aPresentationInstructionOtherThanTheImageInstructionIsKept() {
        Map<String, Object> renderedImage = Map.of("goalId", GOAL_ID);
        Map<String, Object> context = new LinkedHashMap<>();
        context.put("goalVisualization", renderedImage);
        context.put("presentationInstruction", "an instruction of its own");
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("goalVisualization", renderedImage);
        result.put("presentationInstruction", "a write continuation");
        result.put("context", context);

        Map<String, Object> filtered = ClaudeV1SessionCoordinator.withoutRenderedGoalImage(result, GOAL_ID);

        assertThat(filtered)
                .doesNotContainKey("goalVisualization")
                .containsEntry("presentationInstruction", "a write continuation");
        assertThat(map(filtered.get("context")))
                .doesNotContainKey("goalVisualization")
                .containsEntry("presentationInstruction", "an instruction of its own");
        assertThat(result).containsKey("goalVisualization");
        assertThat(context).containsKey("goalVisualization");
    }

    @Test
    void aRenderRefusedByThePausedCompletionContractRecordsNothing() throws Exception {
        setCompletionWorkflow("automatic:personal-curriculum");

        McpSchema.CallToolResult refused = render(learningSessionId, GOAL_ID, STATE_VERSION);

        assertThat(refused.isError()).isTrue();
        assertThat(refused.content().toString()).contains("completion route is paused");
        assertThat(connectionRepository.findByTokenHash(sessionTokens.hash(learningSessionId)).orElseThrow()
                .lastRenderedGoalId()).isNull();
        setCompletionWorkflow(null);
        assertThat(context(learningSessionId)).containsKeys("goalVisualization", "presentationInstruction");
    }

    @Test
    void aRefusedRenderRecordsNothing() throws Exception {
        assertThat(render(learningSessionId, GOAL_ID, STATE_VERSION - 1).isError()).isTrue();
        assertThat(render(learningSessionId, OTHER_GOAL_ID, STATE_VERSION).isError()).isTrue();

        assertThat(connectionRepository.findByTokenHash(sessionTokens.hash(learningSessionId)).orElseThrow()
                .lastRenderedGoalId()).isNull();
        assertThat(context(learningSessionId)).containsKeys("goalVisualization", "presentationInstruction");
    }

    private Map<String, Object> context(String sessionId) throws Exception {
        McpSchema.CallToolResult result = call(sessionId, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
        assertThat(result.isError()).isFalse();
        return payload(result);
    }

    private McpSchema.CallToolResult render(String sessionId, String goalId, long stateVersion) {
        return call(sessionId, ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION, Map.of(
                "goalId", goalId,
                "expectedStateVersion", stateVersion,
                "language", "de"));
    }

    /** The shape of the mastery, resume and subject-switch writes: revision advanced, successor embedded. */
    private Map<String, Object> writeWithSuccessorContext(String clientRequestId, long expectedStateVersion) {
        return sessionCoordinator.mutate(
                learningSessionId,
                "test_successor_write",
                clientRequestId,
                expectedStateVersion,
                Map.of("op", "successor"),
                ctx -> {
                    advanceRevision();
                    long successorVersion = ctx.currentStateVersion();
                    Map<String, Object> response = new LinkedHashMap<>();
                    response.put("stateVersion", successorVersion);
                    response.put("context", contextProjector.projectContext(
                            ctx.skillpilotId(), successorVersion, ctx.communicationLocale()));
                    response.put("presentationInstruction", "continue in the returned context");
                    return response;
                }).value();
    }

    private void advanceRevision() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setCoachStateRevision(learner.getCoachStateRevision() + 1);
        learnerRepository.save(learner);
    }

    private void activate(String goalId, String title) {
        activate(visualGoal(goalId, title));
    }

    private void activate(FrontierGoal goal) {
        when(coachToolFacade.getLearnerState(learnerId)).thenReturn(visualState(goal));
        advanceRevision();
    }

    private void grantWriteScope() {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                learningSessionId,
                "unused",
                List.of(
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
    }

    private void setCompletionWorkflow(String workflow) {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setCompletionWorkflow(workflow);
        learnerRepository.save(learner);
    }

    /** The canonical write advances the revision and hands the learner to the given next goal. */
    private void completeActiveGoalHandingOffTo(FrontierGoal next) {
        when(coachToolFacade.setMastery(eq(learnerId), any(MasteryUpdateRequest.class))).thenAnswer(invocation -> {
            MasteryUpdateRequest request = invocation.getArgument(1);
            advanceRevision();
            return new CoachToolFacade.MasteryResult(
                    CoachToolFacade.MasteryStatus.UPDATED,
                    new MasteryUpdateResponse(
                            true,
                            request.goalId(),
                            1.0,
                            List.of(next),
                            List.of("setMastery"),
                            "TEACHING",
                            next,
                            new StateMachineInfo("TEACHING", "teachActiveGoal", List.of(next), List.of(), next),
                            null),
                    null,
                    null);
        });
    }

    private McpSchema.CallToolResult masteryWrite(String goalId, long expectedStateVersion) {
        McpSchema.CallToolResult result = call(ClaudeV1Contract.TOOL_SET_MASTERY, Map.of(
                "goalId", goalId,
                "expectedStateVersion", expectedStateVersion,
                "clientRequestId", UUID.randomUUID().toString(),
                "language", "de"));
        assertThat(result.isError()).as(result.content().toString()).isFalse();
        return result;
    }

    private FrontierGoal plainGoal() {
        return new FrontierGoal(
                PLAIN_GOAL_ID,
                "Measure angles",
                "Measure angles with a protractor.",
                "atomic",
                "tutor",
                "content",
                null,
                List.of(),
                List.of(),
                null,
                null,
                null,
                null,
                false);
    }

    private McpSchema.CallToolResult call(String toolName, Map<String, Object> arguments) {
        return call(learningSessionId, toolName, arguments);
    }

    private McpSchema.CallToolResult call(String sessionId, String toolName, Map<String, Object> arguments) {
        Map<String, Object> sessionArguments = new LinkedHashMap<>(arguments);
        sessionArguments.put("learningSessionId", sessionId);
        McpStatelessServerFeatures.SyncToolSpecification specification = contractAdapter.toolSpecifications().stream()
                .filter(candidate -> toolName.equals(candidate.tool().name()))
                .findFirst()
                .orElseThrow();
        return specification.callHandler().apply(
                McpTransportContext.EMPTY,
                new McpSchema.CallToolRequest(toolName, sessionArguments));
    }

    private Map<String, Object> payload(McpSchema.CallToolResult result) throws Exception {
        assertThat(result.content()).singleElement().isInstanceOf(McpSchema.TextContent.class);
        String json = ((McpSchema.TextContent) result.content().getFirst()).text();
        return objectMapper.readValue(json, new TypeReference<>() {});
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> map(Object value) {
        return (Map<String, Object>) value;
    }

    private UnifiedLearnerStateResponse visualState() {
        return visualState(visualGoal(GOAL_ID, "Use radians"));
    }

    private UnifiedLearnerStateResponse visualState(FrontierGoal goal) {
        return new UnifiedLearnerStateResponse(
                null,
                curriculum(),
                List.of(goal),
                new LearnerGoals(List.of(goal), 0, 1, null, null, false),
                List.of(),
                List.of(),
                Set.of(),
                "TEACHING",
                goal,
                null);
    }

    private FrontierGoal visualGoal(String goalId, String title) {
        GoalSourceLink visualization = new GoalSourceLink(
                "goal-visualization",
                "Image",
                "/assets/goal-visualizations/" + goalId + ".png",
                "image",
                "SkillPilot",
                List.of(),
                null,
                "en",
                null,
                goalId,
                "primary",
                null,
                "approved");
        return new FrontierGoal(
                goalId,
                title,
                "Understand and apply angles measured in radians.",
                "atomic",
                "tutor",
                "content",
                null,
                List.of(),
                List.of(visualization),
                null,
                null,
                null,
                null,
                false);
    }

    private LandscapeSummary curriculum() {
        return new LandscapeSummary(
                "curriculum-1",
                "Gymnasium (DE)",
                null,
                "DE",
                "ALL",
                "school",
                "Mathematics",
                "en",
                List.of(),
                true,
                true);
    }
}
