package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchCardResult;
import com.skillpilot.backend.api.VerifiedRecallBatchResultRequest;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Properties;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

/**
 * Issue #230, finding 4, through the real Claude MCP handler on the nested course: the unit card
 * check is published with its unit and revision, a changed state starts no other check, and no
 * unit card check or unit practice starts while an exam or a deck goal is active (Product Owner,
 * 1 December 2026). Batches issued before keep their unit.
 */
@SpringBootTest(properties = {
        "skillpilot.landscapes.directory=src/test/resources/nested-unit-course",
        "spring.datasource.url=jdbc:h2:mem:nested-unit-course;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
class ClaudeV1UnitCardStepBindingIntegrationTest {
    private static final String COURSE = "e72074bb-cec2-5ed8-9db9-db676079d797";
    private static final String PART_OPENING = "f571ff7b-149d-57a2-a15f-541f8efa0c66";
    private static final String A_OPENING = "e51b8543-4ffd-5466-abdb-eccba01c1f43";
    private static final String A_GOAL = "62ccf89f-9d92-5c3d-82fe-b01c2de878d0";
    private static final String B_OPENING = "02208b54-22f7-5ad3-850c-55b4f23b52f4";
    private static final String B_GOAL = "259c61a5-3854-5f5e-99e0-14c1a9c3ed89";
    private static final String INTEGRATING_GOAL = "d2cd9f0a-37d1-5feb-965a-5c9c5c4fd0f4";
    private static final String DECK = "ec76c982-13bd-500d-b0f7-1ffc5febde2a";
    private static final String EXAM = "a27a2cb8-0182-5542-b8fb-19337a908a96";

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1CapabilityService capabilities;
    @Autowired ClaudeV1Properties properties;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired LearnerService learnerService;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcTemplate jdbc;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    /** The published check starts exactly its unit at its revision; answers and results follow through MCP. */
    @Test
    void thePublishedCheckStartsItsUnitAndItsBatchIsAnsweredAndGraded() throws Exception {
        startPartBoundary();
        JsonNode offer = context();
        Map<String, Object> check = checkArguments(offer);
        assertThat(check).containsOnlyKeys("practiceScopeId", "expectedStateVersion");
        assertThat(check.get("practiceScopeId")).isEqualTo(practiceArguments(offer).get("practiceScopeId"));
        assertThat(((Number) check.get("expectedStateVersion")).longValue()).isEqualTo(version(offer));

        JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, check);
        var claim = capabilities.verifyRecallBatchCapability(batch.path("batchCapability").asText(), session, null,
                version(offer));
        assertThat(claim.goalId()).isEqualTo(DECK);
        assertThat(claim.practiceScopeId()).isEqualTo(check.get("practiceScopeId"));
        assertThat(claim.cardIds()).hasSize(2);

        JsonNode answers = read(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                Map.of("batchCapability", batch.path("batchCapability").asText()));
        List<Map<String, Object>> results = claim.cardIds().stream()
                .map(cardId -> Map.<String, Object>of("cardId", cardId, "passed", true)).toList();
        JsonNode recorded = read(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS, Map.of(
                "gradingCapability", answers.path("gradingCapability").asText(), "results", results,
                "expectedStateVersion", version(offer), "clientRequestId", UUID.randomUUID().toString()));
        assertThat(recorded.path("verifiedCards").asInt()).isEqualTo(2);
        assertThat(recorded.path("masterySaved").asBoolean()).isTrue();
    }

    /** Offer, then the deck goal becomes active: old arguments are stale, current ones conflict, the deck's own check runs. */
    @Test
    void anOfferedCheckStartsNoUnitCheckOnceTheDeckGoalIsActive() throws Exception {
        List<String> part = startPartBoundary();
        focus("Child A");
        JsonNode offer = context();
        Map<String, Object> check = checkArguments(offer);
        Map<String, Object> practice = practiceArguments(offer);
        String childScope = (String) check.get("practiceScopeId");

        // The deck goal becomes active outside the chat (Cockpit).
        learnerService.setPlannedGoals(learnerId, Set.copyOf(part));
        learnerService.setActiveGoal(learnerId, DECK);
        JsonNode deckActive = context();
        assertThat(activeId(deckActive)).isEqualTo(DECK);
        assertThat(deckActive.path("cardStep").has("checkAction")).isFalse();
        assertThat(deckActive.path("cardStep").has("practiceAction")).isFalse();

        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, check))).isEqualTo("STALE_STATE");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, atVersion(check, deckActive))))
                .isEqualTo("CONFLICT");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, atVersion(practice, deckActive))))
                .isEqualTo("CONFLICT");

        // The empty call keeps checking the active deck goal as a whole, without a unit.
        JsonNode deckBatch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, Map.of());
        var claim = capabilities.verifyRecallBatchCapability(deckBatch.path("batchCapability").asText(), session, DECK,
                version(deckActive));
        assertThat(claim.practiceScopeId()).isNull();
        assertThat(claim.cardIds()).hasSize(2);
        assertThat(childScope).isNotBlank();
    }

    /** Offer, then the exam becomes active: no unit check and no unit practice starts, also not with an empty call. */
    @Test
    void anOfferedCheckAndPracticeStartNothingWhileTheExamIsActive() throws Exception {
        startPartBoundary();
        JsonNode offer = context();
        Map<String, Object> check = checkArguments(offer);
        Map<String, Object> practice = practiceArguments(offer);

        JsonNode examActive = activatePublished(offer, EXAM);
        assertThat(examActive.path("cardStep").has("checkAction")).isFalse();
        long examVersion = version(examActive);

        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, check))).isEqualTo("STALE_STATE");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, atVersion(check, examActive))))
                .isEqualTo("CONFLICT");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, Map.of()))).isEqualTo("CONFLICT");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, practice))).isEqualTo("STALE_STATE");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, atVersion(practice, examActive))))
                .isEqualTo("CONFLICT");

        JsonNode after = context();
        assertThat(activeId(after)).isEqualTo(EXAM);
        assertThat(version(after)).isEqualTo(examVersion);
    }

    /**
     * The learner sets the pace: answering the cards and talking about them takes longer than the
     * technical lifetime of a capability, and the batch is still answered and saved.
     */
    @Test
    void aLearnerMayTakeLongerThanTheTechnicalLifetimeForTheWholeCheck() throws Exception {
        startPartBoundary();
        JsonNode offer = context();
        Duration configured = properties.getCapabilityTtl();
        properties.setCapabilityTtl(Duration.ofMillis(1));
        try {
            JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, checkArguments(offer));
            Thread.sleep(20);
            JsonNode answers = read(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                    Map.of("batchCapability", batch.path("batchCapability").asText()));
            Thread.sleep(20);
            JsonNode recorded = read(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS,
                    results(batch, answers, version(answers)));
            assertThat(recorded.path("verifiedCards").asInt()).isEqualTo(2);
        } finally {
            properties.setCapabilityTtl(configured);
        }
    }

    /** A change outside the check, here a new focus from the Cockpit, neither ends the batch nor loses the answers. */
    @Test
    void aStateChangeOutsideTheCheckKeepsTheIssuedBatch() throws Exception {
        List<String> part = startPartBoundary();
        focus("Child A");
        JsonNode offer = context();
        JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, checkArguments(offer));

        learnerService.setPlannedGoals(learnerId, Set.copyOf(part));
        JsonNode answers = read(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                Map.of("batchCapability", batch.path("batchCapability").asText()));
        assertThat(version(answers)).isGreaterThan(version(offer));

        // The write keeps its own revision check; the batch survives it and is saved after the reload.
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS,
                results(batch, answers, version(offer))))).isEqualTo("STALE_STATE");
        JsonNode recorded = read(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS,
                results(batch, answers, version(context())));
        assertThat(recorded.path("status").asText()).isEqualTo("SUCCESS");

        // Its results are saved, so the same batch releases no answers and saves nothing again.
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                Map.of("batchCapability", batch.path("batchCapability").asText())))).isEqualTo("CAPABILITY_MISMATCH");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS,
                results(batch, answers, version(recorded))))).isEqualTo("CAPABILITY_MISMATCH");
    }

    /**
     * A batch issued before the exam: through MCP it ends with the exam's activation, because no unit
     * card work runs beside an exam, and the error tells the coach to reload.
     * The service still answers and grades it within its unit.
     */
    @Test
    void throughMcpTheExamEndsAnIssuedBatchWhileTheServiceStillAcceptsItWithinItsUnit() throws Exception {
        startPartBoundary();
        JsonNode offer = context();
        Map<String, Object> check = checkArguments(offer);
        String scope = (String) check.get("practiceScopeId");
        JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, check);
        var claim = capabilities.verifyRecallBatchCapability(batch.path("batchCapability").asText(), session, null,
                version(offer));
        assertThat(claim.practiceScopeId()).isEqualTo(scope);

        activatePublished(offer, EXAM);
        McpSchema.CallToolResult ended = call(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                Map.of("batchCapability", batch.path("batchCapability").asText()));
        assertThat(errorCode(ended)).isEqualTo("CAPABILITY_MISMATCH");
        assertThat(json(ended).path("message").asText())
                .contains("ended with a change of the learner state", "Reload the context and continue from it");

        Instant issuedAt = claim.issuedAt();
        var answers = learnerService.getVerifiedRecallAnswersBatch(learnerId, "en", new VerifiedRecallBatchAnswerRequest(
                DECK, claim.configuredBatchSize(), claim.cardIds(), issuedAt), scope);
        assertThat(answers.cards()).extracting(card -> card.cardId()).containsExactlyElementsOf(claim.cardIds());
        var graded = learnerService.recordVerifiedRecallResultsBatch(learnerId, "en", new VerifiedRecallBatchResultRequest(
                DECK, claim.configuredBatchSize(), claim.cardIds(), issuedAt,
                claim.cardIds().stream().map(cardId -> new VerifiedRecallBatchCardResult(cardId, true)).toList()), scope);
        assertThat(graded.savedResults()).hasSize(claim.cardIds().size());
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(EXAM);
    }

    /** Another unit than the current card context, or a half copy of checkAction, starts nothing. */
    @Test
    void anotherUnitOrAnIncompleteCopyStartsNoCheck() throws Exception {
        startPartBoundary();
        focus("Child A");
        String childScope = (String) checkArguments(context()).get("practiceScopeId");
        focus("Part");
        JsonNode partOffer = context();
        Map<String, Object> partCheck = checkArguments(partOffer);
        assertThat(partCheck.get("practiceScopeId")).isNotEqualTo(childScope);

        Map<String, Object> other = new LinkedHashMap<>(partCheck);
        other.put("practiceScopeId", childScope);
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, other))).isEqualTo("CONFLICT");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL,
                Map.of("practiceScopeId", partCheck.get("practiceScopeId"))))).isEqualTo("INVALID_INPUT");
        assertThat(errorCode(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL,
                Map.of("expectedStateVersion", version(partOffer))))).isEqualTo("INVALID_INPUT");
    }

    /** Transition release: an empty call still starts the check that the current state publishes, bound to its unit. */
    @Test
    void forOneReleaseAnEmptyCallStartsTheCheckPublishedNow() throws Exception {
        startPartBoundary();
        JsonNode offer = context();
        String scope = (String) checkArguments(offer).get("practiceScopeId");

        JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, Map.of());

        var claim = capabilities.verifyRecallBatchCapability(batch.path("batchCapability").asText(), session, null,
                version(offer));
        assertThat(claim.goalId()).isEqualTo(DECK);
        assertThat(claim.practiceScopeId()).isEqualTo(scope);
    }

    /**
     * Product decision of 27 December 2026: a card is practised at once, but checked at the earliest on the calendar
     * day after its learning goal was passed, also when the learner asks for it. Learning goes on meanwhile.
     */
    @Test
    void cardsOfGoalsPassedTodayArePractisedTodayAndCheckedFromTomorrow() throws Exception {
        passThePartToday();
        JsonNode today = context();
        assertThat(today.path("cardStep").has("practiceAction")).isTrue();
        assertThat(today.path("cardStep").has("checkAction")).isFalse();
        assertThat(today.path("cardStep").path("proposeCheck").asBoolean()).isFalse();
        assertThat(today.path("cardStep").path("instruction").asText()).contains("the check opens tomorrow");
        assertThat(ids(today.path("frontier"))).contains(EXAM).doesNotContain(DECK);

        assertThat(call(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, Map.of()).isError()).isTrue();
        assertThat(call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", DECK,
                "expectedStateVersion", version(today), "clientRequestId", UUID.randomUUID().toString())).isError()).isTrue();
        assertThat(learnerService.getClientState(learnerId, DECK).learnedTodayCardIds()).hasSize(2);
        read(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, practiceArguments(context()));

        letTheNextDayCome(jdbc, learnerId);
        JsonNode tomorrow = context();
        assertThat(tomorrow.path("cardStep").path("instruction").asText()).doesNotContain("opens tomorrow");
        assertThat(ids(tomorrow.path("frontier"))).contains(EXAM, DECK);
        assertThat(learnerService.getClientState(learnerId, DECK).learnedTodayCardIds()).isEmpty();
        JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, checkArguments(tomorrow));
        assertThat(batch.path("cards")).hasSize(2);
    }

    /** Only the cards of goals passed today wait; an older card of the same deck is checked today. */
    @Test
    void anOlderCardIsCheckedWhileTheCardOfTodayWaits() throws Exception {
        createLearner();
        newChat();
        focus("Part");
        for (String goal : List.of(PART_OPENING, A_OPENING, A_GOAL, B_OPENING, B_GOAL)) {
            complete(activatePublished(context(), goal));
        }
        letTheNextDayCome(jdbc, learnerId);
        complete(activatePublished(context(), INTEGRATING_GOAL));

        JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, checkArguments(context()));
        assertThat(batch.path("cards")).singleElement()
                .satisfies(card -> assertThat(card.path("prompt").asText()).isEqualTo("Inner concept A?"));
        JsonNode answers = read(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                Map.of("batchCapability", batch.path("batchCapability").asText()));
        JsonNode recorded = read(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS,
                results(batch, answers, version(answers)));
        assertThat(recorded.path("verifiedCards").asInt()).isEqualTo(1);
        assertThat(recorded.path("masterySaved").asBoolean()).isFalse();

        // The deck goal waits for its second card and never holds up the learner.
        JsonNode after = context();
        assertThat(after.path("cardStep").has("checkAction")).isFalse();
        assertThat(ids(after.path("frontier"))).contains(EXAM).doesNotContain(DECK);
    }

    /** With nothing but waiting cards left in a narrow focus, the learner is offered a broader focus at once. */
    @Test
    void aFocusWithOnlyWaitingCardsLeftOffersABroaderFocusToday() throws Exception {
        passThePartToday();
        learnerService.setPlannedGoals(learnerId, Set.of(DECK));
        JsonNode today = context();
        assertThat(ids(today.path("frontier"))).isEmpty();
        assertThat(today.path("stateMachine").path("requiredAction").asText()).isEqualTo("setScope");

        letTheNextDayCome(jdbc, learnerId);
        JsonNode tomorrow = context();
        assertThat(ids(tomorrow.path("frontier"))).containsExactly(DECK);
        assertThat(tomorrow.path("stateMachine").path("requiredAction").asText()).isNotEqualTo("setScope");
    }

    /** The part up to its integrating goal on an earlier day, so the two cards of the box can be checked today. */
    private List<String> startPartBoundary() throws Exception {
        List<String> part = passThePartToday();
        letTheNextDayCome(jdbc, learnerId);
        return part;
    }

    /** A learner without AutoPilot focuses the part and passes its goals up to the integrating goal; the box holds two cards. */
    private List<String> passThePartToday() throws Exception {
        createLearner();
        newChat();
        List<String> part = focus("Part");
        for (String goal : List.of(PART_OPENING, A_OPENING, A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL)) {
            complete(activatePublished(context(), goal));
        }
        return part;
    }

    private void createLearner() throws Exception {
        learnerId = "unit-card-step-" + UUID.randomUUID();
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
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("en", "web-start"))
                .learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) {
            read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
        }
    }

    private List<String> focus(String unitTitle) throws Exception {
        JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        JsonNode selection = StreamSupport.stream(navigation.path("navigationOptions").spliterator(), false)
                .filter(option -> unitTitle.equals(option.path("title").asText()))
                .findFirst().orElseThrow(() -> new AssertionError("Missing published focus " + unitTitle + " in " + navigation));
        List<String> goalIds = StreamSupport.stream(selection.path("goalIds").spliterator(), false)
                .map(JsonNode::asText).toList();
        write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", goalIds));
        return goalIds;
    }

    private JsonNode activatePublished(JsonNode context, String goalId) throws Exception {
        if (!goalId.equals(activeId(context))) {
            assertThat(ids(context.path("frontier"))).contains(goalId);
            write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, context, Map.of("goalId", goalId));
            context = context();
        }
        assertThat(activeId(context)).isEqualTo(goalId);
        return context;
    }

    private void complete(JsonNode context) throws Exception {
        write(ClaudeV1Contract.TOOL_SET_MASTERY, context, Map.of("goalId", activeId(context)));
    }

    private JsonNode context() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    private Map<String, Object> checkArguments(JsonNode context) {
        JsonNode action = context.path("cardStep").path("checkAction");
        assertThat(action.path("tool").asText()).as("checkAction in %s", context.path("cardStep"))
                .isEqualTo(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL);
        return arguments(action.path("arguments"));
    }

    private Map<String, Object> practiceArguments(JsonNode context) {
        JsonNode action = context.path("cardStep").path("practiceAction");
        assertThat(action.path("tool").asText()).as("practiceAction in %s", context.path("cardStep"))
                .isEqualTo(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE);
        return arguments(action.path("arguments"));
    }

    private static Map<String, Object> atVersion(Map<String, Object> arguments, JsonNode context) {
        Map<String, Object> current = new LinkedHashMap<>(arguments);
        current.put("expectedStateVersion", version(context));
        return current;
    }

    /** Every card of the batch passed, with the grading capability of its answers. */
    private Map<String, Object> results(JsonNode batch, JsonNode answers, long expectedStateVersion) {
        return Map.of(
                "gradingCapability", answers.path("gradingCapability").asText(),
                "results", StreamSupport.stream(batch.path("cards").spliterator(), false)
                        .map(card -> Map.<String, Object>of("cardId", card.path("cardId").asText(), "passed", true))
                        .toList(),
                "expectedStateVersion", expectedStateVersion,
                "clientRequestId", UUID.randomUUID().toString());
    }

    private JsonNode write(String name, JsonNode context, Map<String, ?> extra) throws Exception {
        Map<String, Object> args = new LinkedHashMap<>(extra);
        args.put("expectedStateVersion", version(context));
        args.put("clientRequestId", UUID.randomUUID().toString());
        return read(name, args);
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        McpSchema.CallToolResult response = call(name, args);
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isNotEqualTo(Boolean.TRUE);
        return json(response);
    }

    private McpSchema.CallToolResult call(String name, Map<String, ?> args) {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "en");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private String errorCode(McpSchema.CallToolResult response) throws Exception {
        assertThat(response.isError()).as("expected an error, got %s", response.content()).isTrue();
        return json(response).path("errorCode").asText();
    }

    private JsonNode json(McpSchema.CallToolResult response) throws Exception {
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private Map<String, Object> arguments(JsonNode node) {
        return mapper.convertValue(node, new TypeReference<>() {});
    }

    private static long version(JsonNode context) { return context.path("stateVersion").asLong(-1); }
    private static String activeId(JsonNode context) { return context.path("activeGoal").path("id").asText(); }

    private static List<String> ids(JsonNode entries) {
        return StreamSupport.stream(entries.spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
