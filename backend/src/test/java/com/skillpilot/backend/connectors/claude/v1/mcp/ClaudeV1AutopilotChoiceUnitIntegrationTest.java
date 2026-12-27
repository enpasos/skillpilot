package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.connectors.gemini.v1.mcp.GeminiV1CoachContextProjector;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.repository.LearnerCardStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.dao.QueryTimeoutException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * The AutoPilot choice of the Claude coach on the nested test course, in the states the review of 4 December 2026
 * named: the card decision reads the active goal and the focus the Cockpit has after its normalization (finding 2),
 * one order of card step, receipt and start (finding 3), the start of a marked nested opening keeps the default
 * focus (finding 4), and a failure of the choice's supplementary data leaves the context readable while the other
 * lanes never compute the choice (finding 5). Each state is compared with a twin learner read by the Cockpit.
 */
@SpringBootTest(properties = {
        "skillpilot.landscapes.directory=src/test/resources/nested-unit-course",
        "spring.datasource.url=jdbc:h2:mem:autopilot-choice-units;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
@ExtendWith(OutputCaptureExtension.class)
class ClaudeV1AutopilotChoiceUnitIntegrationTest {
    private static final String COURSE = "e72074bb-cec2-5ed8-9db9-db676079d797";
    private static final String COURSE_ROOT = "5c05f9e3-b6ce-5779-8537-e48aa3d937ef";
    private static final String REFRESHER = "79177844-0c1a-529c-8053-d9c058cc97b6";
    private static final String PART = "5db289b1-b17f-5720-b7a6-b41760901c7f";
    private static final String CHILD_B = "b133058e-c593-53cf-8197-cd1bfc39724b";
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
    private static final List<String> CARDS = List.of("d3f17cb0-52c7-5be0-b884-72ce16f694f7",
            "4eb97e27-027d-57de-aff3-d104433796b7");
    private static final List<String> PART_BOUNDARY = List.of(REFRESHER_OPENING, REFRESHER_GOAL, PART_OPENING,
            A_OPENING, A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL);
    private static final String GUIDANCE = "autopilotChoice";
    private static final String WARNING = "AutoPilot choice of the coach read skipped";

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired LearnerService learnerService;
    @Autowired SrsCardStateStore cardStates;
    @Autowired CoachStateProjection coachStateProjection;
    @Autowired CoachToolFacade coachToolFacade;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcTemplate jdbc;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    /**
     * Finding 2, second input: a stale stored active goal (the mastered refresher goal) does not decide the card
     * context of the choice. The Cockpit clears it and defers the closing goal for the due cards of the focused part;
     * the coach marks nothing.
     */
    @Test
    void aStaleActiveGoalDoesNotHideTheDueCardsOfTheFocusedPart() throws Exception {
        String twin = learner(true, PART, PART_BOUNDARY, REFRESHER_GOAL);
        var cockpit = learnerService.getLearnerState(twin);
        assertThat(cockpit.activeGoal()).as("the Cockpit defers the closing goal for the due cards").isNull();
        assertThat(learners.findById(twin).orElseThrow().getActiveGoalId()).as("the Cockpit cleared the stale goal").isNull();

        learnerId = learner(true, PART, PART_BOUNDARY, REFRESHER_GOAL);
        newChat(true);
        JsonNode context = context();
        assertThat(frontierIds(context)).contains(DECK, EXAM);
        assertThat(marked(context)).as("the coach marks what the Cockpit starts: nothing").isEmpty();
        assertThat(guidanceState(context)).isNotEqualTo(GUIDANCE);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(REFRESHER_GOAL);
        System.out.println("AutopilotChoiceUnit stale active: cardStep " + context.path("cardStep"));
    }

    /**
     * Finding 3, first state: the unit card check is proposable and the closing goal is marked. The guidance gives one
     * order (receipt, card step, then the marked goal with the newest context); a learner who declines the check is
     * led to the marked goal, which starts.
     */
    @Test
    void aProposableUnitCheckComesBeforeTheMarkedClosingGoal() throws Exception {
        String twin = learner(true, PART, PART_BOUNDARY, null);
        practisedTwice(twin);
        var cockpit = learnerService.getLearnerState(twin);
        assertThat(cockpit.activeGoal()).isNotNull();
        assertThat(cockpit.activeGoal().id()).isIn(DECK, EXAM);

        learnerId = learner(true, PART, PART_BOUNDARY, null);
        practisedTwice(learnerId);
        newChat(true);
        JsonNode context = context();
        assertThat(marked(context)).containsExactly(cockpit.activeGoal().id());
        assertThat(context.path("cardStep").path("proposeCheck").asBoolean()).isTrue();
        assertThat(context.path("cardStep").path("checkAction").path("tool").asText())
                .isEqualTo(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL);
        assertThat(context.path("cardStep").has("practiceAction")).isFalse();
        assertOrderedGuidance(context);

        // The learner declines the check: the marked goal starts.
        write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, context, Map.of("goalId", marked(context).getFirst()));
        assertThat(context().path("activeGoal").path("id").asText()).isEqualTo(cockpit.activeGoal().id());
    }

    /**
     * Finding 3, second state: an ordinary goal is marked while a card of the part is due. The card step comes first
     * at the published revision, then the marked goal starts with the newest context.
     */
    @Test
    void aDueCardIsPractisedBeforeTheMarkedOrdinaryGoalStarts() throws Exception {
        List<String> passed = List.of(REFRESHER_OPENING, REFRESHER_GOAL, PART_OPENING, A_OPENING, A_GOAL);
        String twin = learner(true, PART, passed, null);
        var cockpit = learnerService.getLearnerState(twin);
        assertThat(cockpit.activeGoal()).isNotNull();
        String started = cockpit.activeGoal().id();

        learnerId = learner(true, PART, passed, null);
        newChat(true);
        JsonNode context = context();
        assertThat(marked(context)).containsExactly(started);
        JsonNode practice = context.path("cardStep").path("practiceAction");
        assertThat(practice.path("tool").asText()).isEqualTo(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE);
        assertOrderedGuidance(context);

        // In this order the card step's arguments are current and the goal starts afterwards.
        read(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE,
                mapper.convertValue(practice.path("arguments"), new TypeReference<Map<String, Object>>() {}));
        JsonNode newest = context();
        assertThat(marked(newest)).containsExactly(started);
        write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, newest, Map.of("goalId", started));
        assertThat(context().path("activeGoal").path("id").asText()).isEqualTo(started);
    }

    /** Finding 3, third state: a fresh session with a pending technical receipt confirms it before the marked goal. */
    @Test
    void aPendingReceiptIsConfirmedBeforeTheMarkedGoal() throws Exception {
        learnerId = learner(true, null, List.of(), null);
        newChat(false);
        JsonNode context = context();
        assertThat(context.path("completionContract").path("status").asText()).isEqualTo("pending");
        assertThat(context.path("completionContract").path("receiptCapability").isTextual()).isTrue();
        assertThat(marked(context)).hasSize(1);
        assertOrderedGuidance(context);

        read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM,
                Map.of("receiptCapability", context.path("completionContract").path("receiptCapability").asText()));
        JsonNode newest = context();
        assertThat(newest.has("completionContract")).isFalse();
        assertThat(marked(newest)).isEqualTo(marked(context));
        write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, newest, Map.of("goalId", marked(newest).getFirst()));
        assertThat(context().path("activeGoal").path("id").asText()).isEqualTo(marked(newest).getFirst());
    }

    /**
     * Finding 4: without stored focus rows the effective focus is the default, the whole course. The Cockpit stores it
     * and starts Child A's opening; the coach marks the same opening, and starting it keeps the course focus, so the
     * part's integrating goal stays in scope.
     */
    @Test
    void startingTheMarkedChildOpeningKeepsTheDefaultFocus() throws Exception {
        List<String> passed = List.of(REFRESHER_OPENING, REFRESHER_GOAL, PART_OPENING, B_OPENING, B_GOAL);
        String twin = learner(true, null, passed, null);
        var cockpit = learnerService.getLearnerState(twin);
        assertThat(cockpit.activeGoal()).isNotNull();
        assertThat(cockpit.activeGoal().id()).isEqualTo(A_OPENING);
        List<String> cockpitFocus = learnerService.getPlannedGoals(twin);
        assertThat(cockpitFocus).containsExactly(COURSE_ROOT);

        learnerId = learner(true, null, passed, null);
        newChat(true);
        JsonNode context = context();
        assertThat(marked(context)).containsExactly(A_OPENING);
        write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, context, Map.of("goalId", A_OPENING));
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(A_OPENING);
        assertThat(plannedGoals.findByLearner_SkillpilotId(learnerId)).as("no narrowed focus row").isEmpty();
        assertThat(learnerService.getPlannedGoals(learnerId)).isEqualTo(cockpitFocus);
    }

    /**
     * Finding 4, the other case: a direct entry into a child that the guided path does not offer yet still makes the
     * child the focus (decision of 22 November 2026), also without stored focus rows.
     */
    @Test
    void aDirectEntryIntoAChildStillMakesTheChildTheFocus() throws Exception {
        learnerId = learner(false, null, List.of(REFRESHER_OPENING, REFRESHER_GOAL), null);
        List<String> offered = learnerService.getCoachLearnerState(learnerId).frontier().stream()
                .map(goal -> goal.id()).toList();
        assertThat(offered).as("the guided path offers the part's opening first").contains(PART_OPENING)
                .doesNotContain(B_OPENING);
        learnerService.setActiveGoal(learnerId, B_OPENING);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(B_OPENING);
        assertThat(learnerService.getPlannedGoals(learnerId)).containsExactly(CHILD_B);
    }

    /**
     * Finding 5: a failure of the choice's card lookup (a query timeout inside the transactional card store, once)
     * leaves the Claude context readable, without a mark and with one warning; the next read marks the closing goal.
     */
    @Test
    void aFailingCardLookupLeavesTheClaudeContextReadableWithoutAMark(CapturedOutput output) throws Exception {
        learnerId = learner(true, PART, PART_BOUNDARY, null);
        practisedTwice(learnerId);
        newChat(true);
        int warningsBefore = count(output.getAll(), WARNING);
        AtomicInteger failures = new AtomicInteger();
        JsonNode context = withFailingCardLookup(failures, this::context);
        assertThat(failures).as("the choice reached the card lookup once").hasValue(1);
        assertThat(marked(context)).isEmpty();
        assertThat(guidanceState(context)).isNotEqualTo(GUIDANCE);
        assertThat(frontierIds(context)).contains(DECK, EXAM);
        assertThat(count(output.getAll(), WARNING) - warningsBefore).isEqualTo(1);
        assertThat(marked(context())).as("without the failure").hasSize(1);
    }

    /** Finding 5: the Gemini context and the ChatGPT state read never compute the choice, so they never reach its lookup. */
    @Test
    void theGeminiAndChatGptReadsNeverReachTheChoice() throws Exception {
        String id = learner(true, PART, PART_BOUNDARY, null);
        practisedTwice(id);
        long version = learners.findById(id).orElseThrow().getCoachStateRevision();
        GeminiV1CoachContextProjector gemini = new GeminiV1CoachContextProjector(coachStateProjection, coachToolFacade,
                "https://skillpilot.com");
        AtomicInteger failures = new AtomicInteger();
        Map<String, Object> geminiContext = withFailingCardLookup(failures, () -> gemini.projectContext(id, version, "en"));
        var chatGptState = withFailingCardLookup(failures, () -> coachToolFacade.getLearnerState(id));
        assertThat(failures).as("no lookup of the choice").hasValue(0);
        assertThat(mapper.valueToTree(geminiContext).path("frontier").isArray()).isTrue();
        assertThat(chatGptState.frontier()).isNotEmpty();

        // Control: the same learner read by Claude reaches the choice's lookup, so the injection is armed here.
        learnerId = id;
        newChat(true);
        withFailingCardLookup(failures, this::context);
        assertThat(failures).as("the Claude read reaches the choice's lookup").hasValue(1);
    }

    /** No mark while an exam is in progress, with AutoPilot on. */
    @Test
    void anExamInProgressCarriesNoMark() throws Exception {
        learnerId = learner(true, PART, PART_BOUNDARY, null);
        practisedTwice(learnerId);
        newChat(true);
        JsonNode offer = context();
        write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, offer, Map.of("goalId", EXAM));
        JsonNode exam = context();
        assertThat(exam.path("activeGoal").path("id").asText()).isEqualTo(EXAM);
        assertThat(marked(exam)).isEmpty();
        assertThat(guidanceState(exam)).isNotEqualTo(GUIDANCE);
    }

    /** A strict focus whose frontier is empty: nothing is marked, as the Cockpit starts nothing. */
    @Test
    void aStrictFocusWithAnEmptyFrontierMarksNothing() throws Exception {
        String twin = learner(true, REFRESHER, List.of(REFRESHER_OPENING, REFRESHER_GOAL), null);
        assertThat(learnerService.getLearnerState(twin).activeGoal()).isNull();

        learnerId = learner(true, REFRESHER, List.of(REFRESHER_OPENING, REFRESHER_GOAL), null);
        newChat(true);
        JsonNode context = context();
        assertThat(frontierIds(context)).isEmpty();
        assertThat(marked(context)).isEmpty();
        assertThat(guidanceState(context)).isNotEqualTo(GUIDANCE);
    }

    private void assertOrderedGuidance(JsonNode context) {
        assertThat(guidanceState(context)).isEqualTo(GUIDANCE);
        assertThat(context.path("stateMachine").path("requiredAction").asText())
                .as("the required action of a published choice").isEqualTo("setActiveGoal");
        String instruction = context.path("learningPlanToday").path("guidance").path("instruction").asText();
        assertThat(instruction).contains("completionContract.status=pending", "confirm_skillpilot_completion_contract",
                "cardStep", "cardStep.practiceAction", "cardStep.proposeCheck=true", "cardStep.checkAction",
                "declines", "autopilotChoice=true", "set_skillpilot_active_goal");
        assertThat(instruction.indexOf("completionContract.status=pending"))
                .isLessThan(instruction.indexOf("cardStep.practiceAction"));
        assertThat(instruction.indexOf("cardStep.practiceAction"))
                .isLessThan(instruction.indexOf("set_skillpilot_active_goal"));
    }

    /**
     * Runs {@code read} while the first card summary query of the AutoPilot choice ({@code autopilotFrontierChoice} on
     * the stack) fails with a query timeout inside the transactional card store. The card reads of the base path stay
     * untouched: a failure there fails the context read on main as well (see the report of the review round).
     */
    private <T> T withFailingCardLookup(AtomicInteger failures, ThrowingSupplier<T> read) throws Exception {
        Object store = AopTestUtils.getUltimateTargetObject(cardStates);
        LearnerCardStateRepository rows = (LearnerCardStateRepository) ReflectionTestUtils.getField(store, "rows");
        LearnerCardStateRepository failing = (LearnerCardStateRepository) Proxy.newProxyInstance(
                LearnerCardStateRepository.class.getClassLoader(), new Class<?>[] {LearnerCardStateRepository.class},
                (proxy, method, arguments) -> {
                    if ("findSummaries".equals(method.getName()) && failures.get() == 0 && insideTheChoice()) {
                        failures.incrementAndGet();
                        throw new QueryTimeoutException("injected card lookup timeout");
                    }
                    try {
                        return method.invoke(rows, arguments);
                    } catch (InvocationTargetException invocation) {
                        throw invocation.getCause();
                    }
                });
        ReflectionTestUtils.setField(store, "rows", failing);
        try {
            return read.get();
        } finally {
            ReflectionTestUtils.setField(store, "rows", rows);
        }
    }

    private static boolean insideTheChoice() {
        return StackWalker.getInstance().walk(frames -> frames.anyMatch(frame ->
                frame.getClassName().equals(LearnerService.class.getName())
                        && frame.getMethodName().equals("autopilotFrontierChoice")));
    }

    @FunctionalInterface
    private interface ThrowingSupplier<T> {
        T get() throws Exception;
    }

    /** Both cards of the part practised on two days, next review in the future, not tested today. */
    private void practisedTwice(String id) {
        long future = Instant.now().plusSeconds(6 * 86_400).toEpochMilli();
        Map<String, Object> state = Map.of("interval", 6, "nextReview", future, "repetition", 2);
        Map<String, Object> cards = new LinkedHashMap<>();
        CARDS.forEach(card -> cards.put(card, state));
        cardStates.replaceNode(id, DECK, cards, Instant.now());
    }

    private String learner(boolean autoPilot, String focus, List<String> passed, String storedActiveGoal) throws Exception {
        String id = "autopilot-choice-unit-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(id);
        learner.setSelectedCurriculum(COURSE);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                COURSE, Map.of("selected", true, "filterId", "all-test"),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", COURSE,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        Learner saved = learners.saveAndFlush(learner);
        if (focus != null) learnerService.setPlannedGoals(id, Set.of(focus));
        masteries.saveAllAndFlush(passed.stream().map(goal -> new Mastery(saved, goal, 1.0)).toList());
        letTheNextDayCome(jdbc, id);
        if (storedActiveGoal != null) {
            Learner stale = learners.findById(id).orElseThrow();
            stale.setActiveGoalId(storedActiveGoal);
            learners.saveAndFlush(stale);
        }
        return id;
    }

    private void newChat(boolean confirmReceipt) throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("en", "web-start"))
                .learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        if (!confirmReceipt) return;
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private JsonNode context() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    private JsonNode write(String name, JsonNode context, Map<String, ?> extra) throws Exception {
        Map<String, Object> args = new LinkedHashMap<>(extra);
        args.put("expectedStateVersion", context.path("stateVersion").asLong());
        args.put("clientRequestId", UUID.randomUUID().toString());
        return read(name, args);
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        McpSchema.CallToolResult response = call(name, args);
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isNotEqualTo(Boolean.TRUE);
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private McpSchema.CallToolResult call(String name, Map<String, ?> args) {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "en");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private static int count(String text, String part) {
        int count = 0;
        for (int at = text.indexOf(part); at >= 0; at = text.indexOf(part, at + part.length())) count++;
        return count;
    }

    private static String guidanceState(JsonNode context) {
        return context.path("learningPlanToday").path("guidance").path("state").asText();
    }

    private static List<String> marked(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> entry.path("autopilotChoice").asBoolean())
                .map(entry -> entry.path("id").asText()).toList();
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .map(entry -> entry.path("id").asText()).toList();
    }
}
