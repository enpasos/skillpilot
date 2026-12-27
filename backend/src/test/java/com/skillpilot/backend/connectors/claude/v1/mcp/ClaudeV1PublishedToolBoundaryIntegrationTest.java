package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.verifyNoInteractions;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1SessionTokenCodec;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.repository.LearnerRepository;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcOperations;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

/**
 * Security sweeps over the complete published Claude catalogue on a real learner of the nested
 * course: the fourteen core tools, the app-only card review among them, and the two completion
 * tools. The canonical facade is a spy, so "before the facade" is observed, not inferred.
 *
 * <ul>
 *   <li>Scopes: the endpoint enforces {@code skillpilot.read} on every tool and
 *       {@code skillpilot.write} on every tool that writes (ClaudeV1McpContractAdapter.invoke).</li>
 *   <li>Invalid arguments: an unknown extra field and a wrongly typed field are refused on every
 *       tool before the facade is reached.</li>
 *   <li>Permanent ID: no result and no error of any tool, valid or invalid call, carries the
 *       learner's permanent ID.</li>
 * </ul>
 */
@SpringBootTest(properties = {
        "skillpilot.landscapes.directory=src/test/resources/nested-unit-course",
        "spring.datasource.url=jdbc:h2:mem:claude-published-tool-boundary;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1PublishedToolBoundaryIntegrationTest {
    private static final String COURSE = "e72074bb-cec2-5ed8-9db9-db676079d797";
    private static final String PART_OPENING = "f571ff7b-149d-57a2-a15f-541f8efa0c66";
    private static final String A_OPENING = "e51b8543-4ffd-5466-abdb-eccba01c1f43";
    private static final String A_GOAL = "62ccf89f-9d92-5c3d-82fe-b01c2de878d0";
    private static final String B_OPENING = "02208b54-22f7-5ad3-850c-55b4f23b52f4";
    private static final String B_GOAL = "259c61a5-3854-5f5e-99e0-14c1a9c3ed89";
    private static final String INTEGRATING_GOAL = "d2cd9f0a-37d1-5feb-965a-5c9c5c4fd0f4";
    private static final String EXAM = "a27a2cb8-0182-5542-b8fb-19337a908a96";
    private static final String CANARY = "synthetic-private-feedback-canary";

    private static final List<GrantedAuthority> READ_AND_WRITE = List.of(
            new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
            new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE));
    private static final List<GrantedAuthority> READ_ONLY = List.of(
            new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ));
    private static final List<GrantedAuthority> WRITE_ONLY = List.of(
            new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE));

    /** The tools that write: the seven core write tools and the two completion tools. */
    private static final Set<String> WRITE_SCOPE_TOOLS = Set.of(
            ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN,
            ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT,
            ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD,
            ClaudeV1Contract.TOOL_SET_FOCUS,
            ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL,
            ClaudeV1Contract.TOOL_SET_MASTERY,
            ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS,
            ClaudeV1CompletionContractRegistry.TOOL_CONFIRM,
            ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE);

    /** One wrongly typed field per tool: a required one where the tool has one besides the session. */
    private static final Map<String, Map.Entry<String, Object>> WRONGLY_TYPED = Map.ofEntries(
            Map.entry(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.entry("completionChoicePage", "first")),
            Map.entry(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.entry("language", 7)),
            Map.entry(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, Map.entry("practiceScopeId", 7)),
            Map.entry(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, Map.entry("expectedStateVersion", "seven")),
            Map.entry(ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT, Map.entry("subject", 7)),
            Map.entry(ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION, Map.entry("goalId", 7)),
            Map.entry(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, Map.entry("goalId", 7)),
            Map.entry(ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD, Map.entry("cardId", 7)),
            Map.entry(ClaudeV1Contract.TOOL_SET_FOCUS, Map.entry("goalIds", "not-an-array")),
            Map.entry(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.entry("goalId", 7)),
            Map.entry(ClaudeV1Contract.TOOL_SET_MASTERY, Map.entry("goalId", 7)),
            Map.entry(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS, Map.entry("batchCapability", 7)),
            Map.entry(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS, Map.entry("results", "not-an-array")),
            Map.entry(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.entry("goalId", 7)),
            Map.entry(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.entry("receiptCapability", 7)),
            Map.entry(ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE, Map.entry("choice", 7)));

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired ClaudeV1SessionTokenCodec sessionTokens;
    @Autowired LearnerRepository learners;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcOperations jdbc;
    @MockitoSpyBean CoachToolFacade facade;

    private String learnerId;
    private String session;
    private final String appSubject = "spca_published-tool-boundary-" + UUID.randomUUID();
    private final List<Call> calls = new ArrayList<>();

    private record Call(String tool, String label, McpSchema.CallToolResult result) { }

    static List<String> publishedTools() {
        List<String> tools = new ArrayList<>(ClaudeV1Contract.ALL_TOOL_NAMES);
        tools.add(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM);
        tools.add(ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE);
        return List.copyOf(tools);
    }

    @BeforeEach
    void liveLearnerWithAFreshSession() throws Exception {
        assertThat(adapter.toolSpecifications().stream().map(spec -> spec.tool().name()).toList())
                .as("the sweep covers the complete published catalogue")
                .containsExactlyInAnyOrderElementsOf(publishedTools());
        assertThat(WRITE_SCOPE_TOOLS).isEqualTo(adapter.toolSpecifications().stream()
                .filter(spec -> !Boolean.TRUE.equals(spec.tool().annotations().readOnlyHint()))
                .map(spec -> spec.tool().name()).collect(Collectors.toSet()));
        assertThat(WRONGLY_TYPED.keySet()).containsExactlyInAnyOrderElementsOf(publishedTools());
        learnerId = UUID.randomUUID().toString();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(COURSE);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                COURSE, Map.of("selected", true, "filterId", "all-test"),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", COURSE,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learners.saveAndFlush(learner);
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("en", "web-start"))
                .learningSessionId();
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) {
            successful(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
        }
    }

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    // ------------------------------------------------------------------ scopes

    /**
     * Without {@code skillpilot.read}, with no scope or with the write scope alone, every published
     * tool answers UNAUTHORIZED before the session, the arguments or the facade are looked at.
     */
    @ParameterizedTest
    @MethodSource("publishedTools")
    void withoutTheReadScopeEveryPublishedToolIsUnauthorizedBeforeTheFacade(String tool) throws Exception {
        for (List<GrantedAuthority> scopes : List.of(List.<GrantedAuthority>of(), WRITE_ONLY)) {
            long before = revision();
            int receipts = receipts();
            clearInvocations(facade);
            McpSchema.CallToolResult result = call(tool, wellFormed(tool), scopes);
            assertRefusedBeforeTheFacade(result, "UNAUTHORIZED", before, receipts);
            assertThat(payload(result).get("message")).isEqualTo("The presented token lacks the read scope.");
        }
    }

    /**
     * A read-only token reaches every read tool but no tool that writes: each write tool, both
     * completion tools included, answers UNAUTHORIZED before the facade, and nothing is stored.
     * A read tool is not refused for its scope (positive control).
     */
    @ParameterizedTest
    @MethodSource("publishedTools")
    void aReadOnlyTokenReachesTheReadToolsButNoToolThatWrites(String tool) throws Exception {
        long before = revision();
        int receipts = receipts();
        clearInvocations(facade);
        McpSchema.CallToolResult result = call(tool, wellFormed(tool), READ_ONLY);
        if (WRITE_SCOPE_TOOLS.contains(tool)) {
            assertRefusedBeforeTheFacade(result, "UNAUTHORIZED", before, receipts);
            assertThat(payload(result).get("message")).isEqualTo("The presented token lacks the write scope.");
        } else {
            assertThat(errorCode(result)).as("%s with the read scope alone", tool).isNotEqualTo("UNAUTHORIZED");
        }
        if (ClaudeV1Contract.TOOL_GET_COACH_CONTEXT.equals(tool)) {
            assertThat(result.isError()).as("the read scope alone loads the context").isNotEqualTo(Boolean.TRUE);
        }
    }

    // ------------------------------------------------------------------ invalid arguments

    /** An unknown extra field is refused on every published tool before the facade and is not echoed. */
    @ParameterizedTest
    @MethodSource("publishedTools")
    void anUnknownExtraFieldIsRefusedOnEveryPublishedToolBeforeTheFacade(String tool) throws Exception {
        long before = revision();
        int receipts = receipts();
        Map<String, Object> arguments = wellFormed(tool);
        arguments.put("workFeedback", CANARY);
        clearInvocations(facade);
        McpSchema.CallToolResult result = call(tool, arguments, READ_AND_WRITE);
        assertRefusedBeforeTheFacade(result, "INVALID_INPUT", before, receipts);
        assertThat(payload(result).get("message")).isEqualTo("The request contains an unsupported argument.");
    }

    /** A wrongly typed field is refused on every published tool before the facade. */
    @ParameterizedTest
    @MethodSource("publishedTools")
    void aWronglyTypedFieldIsRefusedOnEveryPublishedToolBeforeTheFacade(String tool) throws Exception {
        long before = revision();
        int receipts = receipts();
        Map<String, Object> arguments = wellFormed(tool);
        Map.Entry<String, Object> wrong = WRONGLY_TYPED.get(tool);
        arguments.put(wrong.getKey(), wrong.getValue());
        clearInvocations(facade);
        McpSchema.CallToolResult result = call(tool, arguments, READ_AND_WRITE);
        assertRefusedBeforeTheFacade(result, "INVALID_INPUT", before, receipts);
    }

    // ------------------------------------------------------------------ permanent ID

    /**
     * The permanent ID of a seeded learner occurs in no result and no error of any published tool.
     * The walk calls every tool with valid arguments as far as the nested course allows (focus, the
     * part's goals, unit flashcards and their rating, the unit card check with answers and results,
     * the exam with its evaluation and mastery, then the remaining tools; on this course resume,
     * subject switch, goal image and completion route answer with an error), and every tool four more
     * times with invalid input: an unknown field, a wrongly typed field, no session and an unknown
     * session. Each complete result (text content, structured content, _meta, error payload) is
     * serialized and searched.
     */
    @Test
    void noResultOrErrorOfAnyPublishedToolCarriesThePermanentLearnerId() throws Exception {
        JsonNode navigation = successful(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        JsonNode part = StreamSupport.stream(navigation.path("navigationOptions").spliterator(), false)
                .filter(option -> "Part".equals(option.path("title").asText()))
                .findFirst().orElseThrow(() -> new AssertionError("Missing focus Part in " + navigation));
        successful(ClaudeV1Contract.TOOL_SET_FOCUS, write(context(), Map.of("goalIds",
                mapper.convertValue(part.path("goalIds"), new TypeReference<List<String>>() { }))));
        for (String goal : List.of(PART_OPENING, A_OPENING, A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL)) {
            JsonNode current = context();
            if (!goal.equals(current.path("activeGoal").path("id").asText())) {
                successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, write(current, Map.of("goalId", goal)));
                current = context();
            }
            successful(ClaudeV1Contract.TOOL_SET_MASTERY, write(current, Map.of("goalId", goal)));
        }
        letTheNextDayCome(jdbc, learnerId);

        JsonNode offer = context();
        JsonNode practiceAction = offer.path("cardStep").path("practiceAction");
        McpSchema.CallToolResult practice = record(practiceAction.path("tool").asText(),
                mapper.convertValue(practiceAction.path("arguments"), new TypeReference<Map<String, Object>>() { }),
                READ_AND_WRITE);
        JsonNode cardComponent = mapper.valueToTree(practice.meta()).path("skillpilotMemoryCard");
        JsonNode firstCard = cardComponent.path("cardBatch").path("cards").path(0);
        record(ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD, write(offer, Map.of(
                "goalId", practiceAction.path("arguments").path("goalId").asText(),
                "cardId", firstCard.path("id").asText(),
                "reviewCapability", firstCard.path("reviewCapability").asText(),
                "rating", "known")), READ_AND_WRITE);

        offer = context();
        JsonNode checkAction = offer.path("cardStep").path("checkAction");
        JsonNode batch = json(record(checkAction.path("tool").asText(),
                mapper.convertValue(checkAction.path("arguments"), new TypeReference<Map<String, Object>>() { }),
                READ_AND_WRITE));
        JsonNode answers = json(record(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                Map.of("batchCapability", batch.path("batchCapability").asText()), READ_AND_WRITE));
        List<Map<String, Object>> results = StreamSupport.stream(batch.path("cards").spliterator(), false)
                .map(card -> Map.<String, Object>of("cardId", card.path("cardId").asText(), "passed", true))
                .toList();
        record(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS, write(offer, Map.of(
                "gradingCapability", answers.path("gradingCapability").asText(), "results", results)),
                READ_AND_WRITE);

        JsonNode beforeExam = context();
        record(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, write(beforeExam, Map.of("goalId", EXAM)), READ_AND_WRITE);
        JsonNode evaluation = json(record(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION,
                Map.of("goalId", EXAM), READ_AND_WRITE));
        record(ClaudeV1Contract.TOOL_SET_MASTERY, write(context(), Map.of(
                "goalId", EXAM,
                "earnedPoints", evaluation.path("scoring").path("passingPoints").asDouble(),
                "evaluationCapability", evaluation.path("evaluationCapability").asText())), READ_AND_WRITE);

        JsonNode last = context();
        record(ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION, Map.of(
                "goalId", EXAM, "expectedStateVersion", last.path("stateVersion").asLong()), READ_AND_WRITE);
        record(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, Map.of(
                "goalId", EXAM, "expectedStateVersion", last.path("stateVersion").asLong()), READ_AND_WRITE);
        record(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, write(last, Map.of()), READ_AND_WRITE);
        record(ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT,
                write(last, Map.of("subject", "Nested course")), READ_AND_WRITE);
        record(ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE,
                write(last, Map.of("choice", "Zur normalen Lernansicht")), READ_AND_WRITE);
        record(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM,
                Map.of("receiptCapability", "syntheticReceiptCapability"), READ_AND_WRITE);
        record(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of("completionChoicePage", 2), READ_AND_WRITE);

        for (String tool : publishedTools()) {
            Map<String, Object> unknownField = wellFormed(tool);
            unknownField.put("workFeedback", CANARY);
            record(tool, unknownField, READ_AND_WRITE);
            Map<String, Object> wronglyTyped = wellFormed(tool);
            wronglyTyped.put(WRONGLY_TYPED.get(tool).getKey(), WRONGLY_TYPED.get(tool).getValue());
            record(tool, wronglyTyped, READ_AND_WRITE);
            Map<String, Object> noSession = wellFormed(tool);
            noSession.remove("learningSessionId");
            recordRaw(tool, noSession, READ_AND_WRITE);
            Map<String, Object> unknownSession = wellFormed(tool);
            unknownSession.put("learningSessionId", sessionTokens.issue());
            recordRaw(tool, unknownSession, READ_AND_WRITE);
        }

        Set<String> succeeded = calls.stream().filter(call -> !Boolean.TRUE.equals(call.result().isError()))
                .map(Call::tool).collect(Collectors.toCollection(TreeSet::new));
        assertThat(succeeded).as("tools that returned a successful result in the walk").contains(
                ClaudeV1CompletionContractRegistry.TOOL_CONFIRM,
                ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS,
                ClaudeV1Contract.TOOL_SET_FOCUS,
                ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL,
                ClaudeV1Contract.TOOL_SET_MASTERY,
                ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE,
                ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD,
                ClaudeV1Contract.TOOL_START_VERIFIED_RECALL,
                ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS,
                ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION);
        assertThat(calls.stream().map(Call::tool).collect(Collectors.toSet()))
                .containsExactlyInAnyOrderElementsOf(publishedTools());
        for (Call call : calls) {
            String serialized = mapper.writeValueAsString(call.result()) + "\n" + call.result();
            assertThat(serialized).as("%s (%s)", call.tool(), call.label()).doesNotContain(learnerId);
        }
        System.out.println("Claude published-tool sweep: " + calls.size() + " calls; successful tools " + succeeded
                + "; tools answered only with an error " + publishedTools().stream()
                        .filter(tool -> !succeeded.contains(tool)).toList());
    }

    // ------------------------------------------------------------------ helpers

    private void assertRefusedBeforeTheFacade(McpSchema.CallToolResult result, String errorCode, long revisionBefore,
            int receiptsBefore) throws Exception {
        assertThat(result.isError()).as("expected %s, got %s", errorCode, result.content()).isTrue();
        Map<String, Object> payload = payload(result);
        assertThat(payload).containsOnlyKeys("status", "errorCode", "message").containsEntry("errorCode", errorCode);
        verifyNoInteractions(facade);
        assertThat(revision()).isEqualTo(revisionBefore);
        assertThat(receipts()).as("no write receipt is stored").isEqualTo(receiptsBefore);
        String serialized = mapper.writeValueAsString(result) + "\n" + result;
        assertThat(serialized).doesNotContain(CANARY, learnerId, session);
    }

    /** Arguments every handler accepts as well formed, on the learner's current revision. */
    private Map<String, Object> wellFormed(String tool) {
        long version = revision();
        String goalId = UUID.randomUUID().toString();
        Map<String, Object> arguments = new LinkedHashMap<>();
        switch (tool) {
            case ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS,
                    ClaudeV1Contract.TOOL_START_VERIFIED_RECALL -> { }
            case ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN -> { }
            case ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT -> arguments.put("subject", "Nested course");
            case ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION, ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE -> {
                arguments.put("goalId", goalId);
                arguments.put("expectedStateVersion", version);
            }
            case ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD -> {
                arguments.put("goalId", goalId);
                arguments.put("cardId", UUID.randomUUID().toString());
                arguments.put("reviewCapability", "syntheticReviewCapability");
                arguments.put("rating", "known");
            }
            case ClaudeV1Contract.TOOL_SET_FOCUS -> arguments.put("goalIds", List.of(goalId));
            case ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, ClaudeV1Contract.TOOL_SET_MASTERY ->
                    arguments.put("goalId", goalId);
            case ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS ->
                    arguments.put("batchCapability", "syntheticBatchCapability");
            case ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS -> {
                arguments.put("gradingCapability", "syntheticGradingCapability");
                arguments.put("results", List.of(Map.of("cardId", UUID.randomUUID().toString(), "passed", true)));
            }
            case ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION -> arguments.put("goalId", goalId);
            case ClaudeV1CompletionContractRegistry.TOOL_CONFIRM ->
                    arguments.put("receiptCapability", "syntheticReceiptCapability");
            case ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE ->
                    arguments.put("choice", "Zur normalen Lernansicht");
            default -> throw new AssertionError("No well-formed arguments for " + tool);
        }
        if (WRITE_SCOPE_TOOLS.contains(tool) && !ClaudeV1CompletionContractRegistry.TOOL_CONFIRM.equals(tool)) {
            arguments.put("expectedStateVersion", version);
            arguments.put("clientRequestId", UUID.randomUUID().toString());
        }
        arguments.put("learningSessionId", session);
        arguments.put("language", "en");
        return arguments;
    }

    private Map<String, Object> write(JsonNode context, Map<String, ?> extra) {
        Map<String, Object> arguments = new LinkedHashMap<>(extra);
        arguments.put("expectedStateVersion", context.path("stateVersion").asLong(-1));
        arguments.put("clientRequestId", UUID.randomUUID().toString());
        return arguments;
    }

    private JsonNode context() throws Exception {
        return successful(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    private JsonNode successful(String tool, Map<String, ?> arguments) throws Exception {
        McpSchema.CallToolResult result = record(tool, arguments, READ_AND_WRITE);
        assertThat(result.isError()).as("%s returned %s", tool, result.content()).isNotEqualTo(Boolean.TRUE);
        return json(result);
    }

    /** One call with the live session and language added; every result is kept for the ID sweep. */
    private McpSchema.CallToolResult record(String tool, Map<String, ?> arguments, List<GrantedAuthority> scopes) {
        Map<String, Object> request = new LinkedHashMap<>(arguments);
        request.put("learningSessionId", session);
        request.putIfAbsent("language", "en");
        return recordRaw(tool, request, scopes);
    }

    private McpSchema.CallToolResult recordRaw(String tool, Map<String, Object> request, List<GrantedAuthority> scopes) {
        McpSchema.CallToolResult result = call(tool, request, scopes);
        calls.add(new Call(tool, String.valueOf(new LinkedHashSet<>(request.keySet())), result));
        return result;
    }

    private McpSchema.CallToolResult call(String tool, Map<String, Object> arguments, List<GrantedAuthority> scopes) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                appSubject, "unused", scopes));
        try {
            return adapter.toolSpecifications().stream()
                    .filter(spec -> tool.equals(spec.tool().name()))
                    .findFirst().orElseThrow()
                    .callHandler()
                    .apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(tool, arguments));
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    private int receipts() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM claude_v1_session_idempotency WHERE token_hash = ?",
                Integer.class, sessionTokens.hash(session));
    }

    private long revision() {
        return learners.findById(learnerId).orElseThrow().getCoachStateRevision();
    }

    private String errorCode(McpSchema.CallToolResult result) throws Exception {
        return Boolean.TRUE.equals(result.isError()) ? String.valueOf(payload(result).get("errorCode")) : "none";
    }

    private Map<String, Object> payload(McpSchema.CallToolResult result) throws Exception {
        return mapper.readValue(((McpSchema.TextContent) result.content().getFirst()).text(), new TypeReference<>() { });
    }

    private JsonNode json(McpSchema.CallToolResult result) throws Exception {
        if (result.structuredContent() != null) return mapper.valueToTree(result.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) result.content().getFirst()).text());
    }
}
