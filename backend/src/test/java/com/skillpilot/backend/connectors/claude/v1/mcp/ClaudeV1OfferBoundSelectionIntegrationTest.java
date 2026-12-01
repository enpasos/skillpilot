package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.ActiveGoalRequest;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Issue #230 on the nested course: the Claude coach starts exactly what the backend offered. Every
 * published action is accepted by its write, every other goal is refused before anything is written,
 * and one selection computes one full coach state.
 */
@SpringBootTest(properties = {
        "skillpilot.landscapes.directory=src/test/resources/nested-unit-course",
        "spring.datasource.url=jdbc:h2:mem:offer-bound-selection;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1OfferBoundSelectionIntegrationTest {
    private static final String COURSE = "e72074bb-cec2-5ed8-9db9-db676079d797";
    private static final String REFRESHER_OPENING = "6e8a0323-91af-5509-93e4-f417b6b42bf9";
    private static final String REFRESHER_GOAL = "34100ff5-15b7-5bf8-b06d-42a0b7e22b30";
    private static final String PART_OPENING = "f571ff7b-149d-57a2-a15f-541f8efa0c66";
    private static final String A_OPENING = "e51b8543-4ffd-5466-abdb-eccba01c1f43";
    private static final String A_GOAL = "62ccf89f-9d92-5c3d-82fe-b01c2de878d0";
    private static final String B_OPENING = "02208b54-22f7-5ad3-850c-55b4f23b52f4";
    private static final String B_GOAL = "259c61a5-3854-5f5e-99e0-14c1a9c3ed89";
    private static final String INTEGRATING_GOAL = "d2cd9f0a-37d1-5feb-965a-5c9c5c4fd0f4";
    private static final String DECK = "ec76c982-13bd-500d-b0f7-1ffc5febde2a";
    private static final String EXAM = "a27a2cb8-0182-5542-b8fb-19337a908a96";
    private static final String PART_CLUSTER = "5db289b1-b17f-5720-b7a6-b41760901c7f";
    private static final String CHILD_A_CLUSTER = "a30fb7fe-39e7-5ff6-9968-7bde001d46ac";
    private static final String UNKNOWN = "00000000-0000-4000-8000-000000000230";
    private static final List<String> ATOMS = List.of(REFRESHER_OPENING, REFRESHER_GOAL, PART_OPENING, A_OPENING,
            A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL, DECK, EXAM);
    private static final List<String> NOT_SELECTABLE = List.of(PART_CLUSTER, CHILD_A_CLUSTER, COURSE, UNKNOWN);

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired LearnerService learnerService;
    @Autowired ObjectMapper mapper;
    @Autowired TransactionTemplate transactions;
    @MockitoSpyBean CoachToolFacade facade;
    private String learnerId;
    private String session;
    private ClaudeV1PublishedActions published;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    /** Findings 1 and 2 (course units): the walk through the part, step by step, without plans. */
    @Test
    void everyStepPublishesOnlyWhatItsWritesAcceptAndRefusesEverythingElseWithoutAWrite() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        // Direct entry into a child is a focus choice; its opening is not offered under the part.
        assertRefused(context(), A_OPENING);
        for (String step : List.of(PART_OPENING, A_OPENING, A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL)) {
            JsonNode current = context();
            assertOfferAndWriteAgree(current);
            JsonNode completed = complete(activatePublished(current, step));
            if (completed.path("context").isObject()) {
                published.assertEveryPublishedActionIsAccepted(completed.path("context"), null);
            }
        }
        JsonNode closing = context();
        assertThat(frontierIds(closing)).contains(EXAM);
        assertOfferAndWriteAgree(closing);
    }

    /** Finding 1: plans followed without a stored plan, in both AutoPilot settings. */
    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void followingPlansWithoutAStoredPlanStartsOnlyTheOfferedGoals(boolean autoPilot) throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        for (String step : List.of(PART_OPENING, A_OPENING, A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL)) {
            complete(activatePublished(context(), step));
        }
        learnerService.setPreferences(learnerId, null, autoPilot, null, null, true);
        JsonNode plan = context();
        assertThat(plan.path("learningPlanToday").path("followLearningPlans").asBoolean()).isTrue();
        // Until the learner chooses with a plan, plan mode offers no goal selection in chat.
        assertThat(frontierIds(plan)).isEmpty();
        assertOfferAndWriteAgree(plan);
    }

    /** Finding 1 (F1e): AutoPilot on, the backend chose the part opening; an unoffered redirect is refused. */
    @Test
    void anUnofferedRedirectIsRefusedWhileTheBackendsChoiceIsActive() throws Exception {
        createLearner(true);
        newChat();
        focus("Part");
        JsonNode auto = context();
        assertThat(activeId(auto)).isEqualTo(PART_OPENING);
        assertThat(frontierIds(auto)).doesNotContain(A_OPENING);
        assertOfferAndWriteAgree(auto);
        McpSchema.CallToolResult redirect = call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL,
                writeArgs(auto, Map.of("goalId", A_OPENING, "redirect", true)));
        assertConflict(redirect);
        assertUnchanged(auto, PART_OPENING);
    }

    /** Finding 3 with a visible active goal: as today, and an exact replay returns the stored answer. */
    @Test
    void aVisibleActiveGoalIsAlreadyActiveAndAnExactReplayReturnsTheStoredAnswer() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        JsonNode entry = context();
        Map<String, Object> arguments = writeArgs(entry, Map.of("goalId", PART_OPENING));
        JsonNode first = json(call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, arguments));
        JsonNode replay = json(call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, arguments));
        assertThat(replay).isEqualTo(first);
        McpSchema.CallToolResult stale = call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL,
                writeArgs(entry, Map.of("goalId", PART_OPENING)));
        assertThat(stale.isError()).isTrue();
        assertThat(json(stale).path("errorCode").asText()).isEqualTo("STALE_STATE");
        JsonNode active = context();
        McpSchema.CallToolResult again = call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL,
                writeArgs(active, Map.of("goalId", PART_OPENING)));
        assertConflict(again);
        assertThat(json(again).path("message").asText()).contains("already active");
        assertUnchanged(active, PART_OPENING);
    }

    /** Side finding: a goal behind an unfinished opening is a conflict, not an internal error. */
    @Test
    void goalsBehindAnUnfinishedOpeningAreConflictsAndNothingIsStored() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        JsonNode start = context();
        assertThat(frontierIds(start)).containsExactly(PART_OPENING);
        for (String goal : List.of(INTEGRATING_GOAL, EXAM, DECK, A_GOAL, B_GOAL)) {
            assertRefused(context(), goal);
        }
    }

    /** Finding 6: one selection computes one full coach state and calls only the new facade write. */
    @Test
    void oneSelectionComputesOneFullCoachState() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        JsonNode entry = context();
        clearInvocations(facade);
        PrintStream original = System.out;
        ByteArrayOutputStream captured = new ByteArrayOutputStream();
        McpSchema.CallToolResult result;
        System.setOut(new PrintStream(captured, true, StandardCharsets.UTF_8));
        try {
            result = call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(entry, Map.of("goalId", PART_OPENING)));
        } finally {
            System.setOut(original);
        }
        assertThat(result.isError()).isNotEqualTo(Boolean.TRUE);
        verify(facade, times(1)).getLearnerState(learnerId);
        verify(facade, times(1)).activateOfferedGoal(eq(learnerId), any(ActiveGoalRequest.class), any());
        verify(facade, never()).setActiveGoal(eq(learnerId), any(ActiveGoalRequest.class));
        // One full coach state (its frontier) plus the domain write's own frontier: half of before.
        String needle = "DEBUG_SKILLPILOT: getRichFrontier - Plan:";
        String text = captured.toString(StandardCharsets.UTF_8);
        int frontiers = 0;
        for (int at = text.indexOf(needle); at >= 0; at = text.indexOf(needle, at + 1)) frontiers++;
        assertThat(frontiers).isEqualTo(2);
        assertThat(activeId(context())).isEqualTo(PART_OPENING);
    }

    private void assertOfferAndWriteAgree(JsonNode context) throws Exception {
        published.assertEveryPublishedActionIsAccepted(context, navigation());
        List<String> offered = frontierIds(context);
        for (String goal : Stream.concat(ATOMS.stream(), NOT_SELECTABLE.stream()).toList()) {
            if (offered.contains(goal) || goal.equals(activeId(context))) continue;
            assertRefused(context, goal);
        }
    }

    /** Refused before anything is written: revision, active goal, focus and parked entry stay. */
    private void assertRefused(JsonNode context, String goalId) throws Exception {
        Learner before = learners.findById(learnerId).orElseThrow();
        List<String> focus = learnerService.getPlannedGoals(learnerId);
        Map<String, Object> arguments = new LinkedHashMap<>(Map.of("goalId", goalId));
        if (context.path("activeGoal").isObject()) arguments.put("redirect", true);
        McpSchema.CallToolResult result = call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(context, arguments));
        assertConflict(result);
        Learner after = learners.findById(learnerId).orElseThrow();
        assertThat(after.getCoachStateRevision()).isEqualTo(before.getCoachStateRevision());
        assertThat(after.getActiveGoalId()).isEqualTo(before.getActiveGoalId());
        assertThat(after.getPendingUnitEntry()).isEqualTo(before.getPendingUnitEntry());
        assertThat(learnerService.getPlannedGoals(learnerId)).isEqualTo(focus);
    }

    private void assertUnchanged(JsonNode context, String activeGoalId) throws Exception {
        assertThat(learners.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(context.path("stateVersion").asLong());
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(activeGoalId);
    }

    private void assertConflict(McpSchema.CallToolResult result) throws Exception {
        assertThat(result.isError()).as("expected a conflict, got %s", result.content()).isTrue();
        assertThat(json(result).path("errorCode").asText()).isEqualTo("CONFLICT");
    }

    private void createLearner(boolean autoPilot) throws Exception {
        learnerId = "offer-bound-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(COURSE);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                COURSE, Map.of("selected", true, "filterId", "all-test"),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", COURSE,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learners.saveAndFlush(learner);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("en", "web-start"))
                .learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        published = new ClaudeV1PublishedActions(mapper, transactions, this::call);
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) {
            read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
        }
    }

    private void focus(String unitTitle) throws Exception {
        JsonNode navigation = navigation();
        JsonNode selection = StreamSupport.stream(navigation.spliterator(), false)
                .filter(option -> unitTitle.equals(option.path("title").asText()))
                .findFirst().orElseThrow(() -> new AssertionError("Missing published focus " + unitTitle + " in " + navigation));
        List<String> goalIds = StreamSupport.stream(selection.path("goalIds").spliterator(), false)
                .map(JsonNode::asText).toList();
        read(ClaudeV1Contract.TOOL_SET_FOCUS, writeArgs(context(), Map.of("goalIds", goalIds)));
    }

    private JsonNode activatePublished(JsonNode context, String expectedGoalId) throws Exception {
        if (!expectedGoalId.equals(activeId(context))) {
            assertThat(frontierIds(context)).contains(expectedGoalId);
            read(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(context, Map.of("goalId", expectedGoalId)));
            context = context();
        }
        assertThat(activeId(context)).isEqualTo(expectedGoalId);
        return context;
    }

    private JsonNode complete(JsonNode context) throws Exception {
        return read(ClaudeV1Contract.TOOL_SET_MASTERY, writeArgs(context, Map.of("goalId", activeId(context))));
    }

    private JsonNode navigation() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()).path("navigationOptions");
    }

    private JsonNode context() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    private Map<String, Object> writeArgs(JsonNode context, Map<String, ?> extra) {
        Map<String, Object> args = new LinkedHashMap<>(extra);
        args.put("expectedStateVersion", context.path("stateVersion").asLong(-1));
        args.put("clientRequestId", UUID.randomUUID().toString());
        return args;
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        var response = call(name, new LinkedHashMap<>(args));
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isNotEqualTo(Boolean.TRUE);
        return json(response);
    }

    private JsonNode json(McpSchema.CallToolResult response) throws Exception {
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private McpSchema.CallToolResult call(String name, Map<String, Object> args) {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "en");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private static String activeId(JsonNode context) { return context.path("activeGoal").path("id").asText(); }
    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
