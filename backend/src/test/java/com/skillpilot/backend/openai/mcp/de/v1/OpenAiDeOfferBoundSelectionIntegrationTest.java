package com.skillpilot.backend.openai.mcp.de.v1;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.ActiveGoalRequest;
import com.skillpilot.backend.api.OpenAiDeCoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.OpenAiDeCoachConnectionService;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Issue #230 on the nested course in the ChatGPT lane (rule 1 since 7 December 2026): the coach starts exactly
 * what the backend offered. Every published action is accepted by its write, every other goal is refused before
 * anything is written, a substituted start is a conflict whose write is rolled back, and one selection reads the
 * learner state once before its one offer-bound write.
 */
@SpringBootTest(properties = {
        "skillpilot.landscapes.directory=src/test/resources/nested-unit-course",
        "spring.datasource.url=jdbc:h2:mem:openai-offer-bound-selection;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        "skillpilot.openai.coach.v1.enabled=true", "skillpilot.openai.coach.v1.writes-enabled=true",
        "skillpilot.openai.coach.v1.oauth.enabled=true", "skillpilot.openai.coach.v1.mcp.enabled=true",
        "skillpilot.openai.coach.v1.security.secure-mode=true",
        "skillpilot.openai.coach.v1.oauth.client-id=offer-bound-test-client",
        "skillpilot.openai.coach.v1.oauth.client-secret=offer-bound-client-secret-0123456789",
        "skillpilot.openai.coach.v1.oauth.redirect-uris=https://chatgpt.com/connector/oauth/offer-bound-callback",
        "skillpilot.security.signing-secret=offer-bound-signing-secret-0123456789"
})
@ActiveProfiles("test")
class OpenAiDeOfferBoundSelectionIntegrationTest {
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

    @Autowired OpenAiDeV1McpContractAdapter adapter;
    @Autowired OpenAiDeCoachConnectionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired SrsCardStateStore cards;
    @Autowired LearnerService learnerService;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcTemplate jdbc;
    @Autowired TransactionTemplate transactions;
    @MockitoSpyBean CoachToolFacade facade;
    private String learnerId;
    private String session;
    private OpenAiDePublishedActions published;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    /** The walk through the part, step by step, without plans. */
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
            complete(activatePublished(current, step));
        }
        JsonNode closing = context();
        assertThat(offeredIds(closing)).contains(EXAM);
        assertOfferAndWriteAgree(closing);
    }

    /** Rule 3 and the offer: plans followed without a stored plan, in both AutoPilot settings. */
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
        assertThat(plan.path("instruction").asText()).doesNotContain("AutoPilot chose goalId=");
        assertThat(plan.path("learningPlanToday").path("followLearningPlans").asBoolean()).isTrue();
        assertThat(offeredIds(plan)).as("a followed plan never hides every choice").isNotEmpty();
        assertOfferAndWriteAgree(plan);
    }

    @Test
    void explicitReadNamesTheCockpitChoiceAfterReceiptAndCardStepAndKeepsEveryAlternative() throws Exception {
        createLearner(false);
        learnerService.setPlannedGoals(learnerId, Set.of(PART_CLUSTER));
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(List.of(REFRESHER_OPENING, REFRESHER_GOAL, PART_OPENING, A_OPENING,
                A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL).stream()
                .map(id -> new Mastery(learner, id, 1.0)).toList());
        letTheNextDayCome(jdbc, learnerId);
        // After practice on two days the unit offers a voluntary check before its closing goal.
        Instant now = Instant.now();
        Map<String, Object> practised = Map.of("interval", 6, "nextReview", now.plusSeconds(6 * 86400).toEpochMilli(),
                "repetition", 2);
        cards.replaceNode(learnerId, DECK, Map.of("d3f17cb0-52c7-5be0-b884-72ce16f694f7", practised,
                "4eb97e27-027d-57de-aff3-d104433796b7", practised), now);
        newChat(false);
        JsonNode manual = context();
        assertThat(manual.path("instruction").asText()).doesNotContain("AutoPilot chose goalId=");
        assertThat(optionIds(manual)).contains(EXAM, DECK);
        learnerService.setPreferences(learnerId, null, true, null, null, false);
        String cockpitGoal = transactions.execute(status -> {
            status.setRollbackOnly();
            return learnerService.getLearnerState(learnerId).activeGoal().id();
        });
        JsonNode pending = context();
        assertThat(pending.at("/completionContract/status").asText()).isEqualTo("pending");
        assertThat(pending.path("instruction").asText()).contains("goalId=" + cockpitGoal);
        read(OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT,
                Map.of("receiptCapability", pending.at("/completionContract/receiptCapability").asText()));
        long revision = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        JsonNode current = context();
        assertThat(current.at("/cardStep/proposeCheck").asBoolean()).isTrue();
        assertThat(current.at("/cardStep/checkAction/tool").asText()).isEqualTo(OpenAiDeV1McpContractAdapter.START_RECALL);
        assertThat(current.path("options")).isEqualTo(manual.path("options"));
        assertThat(current.path("frontier")).isEqualTo(manual.path("frontier"));
        assertThat(current.path("instruction").asText()).contains("goalId=" + cockpitGoal)
                .containsSubsequence("confirm_skillpilot_completion_contract", "reload get_skillpilot_context",
                        "practiceAction", "checkAction after consent", "set_skillpilot_active_goal")
                .contains("declines the card check", "names another offered goal");
        assertThat(navigation("goal", null).path("instruction").asText()).doesNotContain("AutoPilot chose goalId=");
        Learner afterRead = learners.findById(learnerId).orElseThrow();
        assertThat(afterRead.getCoachStateRevision()).isEqualTo(revision);
        assertThat(afterRead.getActiveGoalId()).isNull();
        // A 1.2.2 coach can present the whole offer. Both its explicit alternative and the AutoPilot choice work.
        for (String id : optionIds(current)) {
            JsonNode successor = json(published.callAndRollBack(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                    Map.of("expectedStateVersion", revision, "goalId", id)));
            assertThat(activeId(successor)).isEqualTo(id);
            assertThat(successor.path("instruction").asText()).doesNotContain("AutoPilot chose goalId=");
        }
    }

    @Test
    void anOrdinarySessionCanReadAnAutopilotChoiceAtAUnitCardBoundary() throws Exception {
        createLearner(true);
        // A returning learner worked on the part before the refresher. Both the refresher and the
        // part's integrating goal are now available in the course focus.
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(List.of(PART_OPENING, A_OPENING, A_GOAL, B_OPENING, B_GOAL).stream()
                .map(id -> new Mastery(learner, id, 1.0)).toList());
        newChat();
        JsonNode first = context();
        assertThat(activeId(first)).isEqualTo(REFRESHER_OPENING);
        assertThat(optionIds(navigation("goal", true))).contains(INTEGRATING_GOAL);
        JsonNode integrating = read(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                writeArgs(first, Map.of("goalId", INTEGRATING_GOAL, "redirect", true)));
        assertThat(activeId(integrating)).isEqualTo(INTEGRATING_GOAL);
        // The local successor of this mastery is a closing deck or exam. Due unit cards defer it.
        JsonNode saved = complete(integrating).path("context");
        assertThat(activeId(saved)).as("successor at the integrated part boundary: %s", saved).isEmpty();
        JsonNode next = context();
        assertThat(activeId(next)).isEmpty();
        assertThat(next.at("/cardStep/dueCards").asInt()).isPositive();
        assertThat(next.path("instruction").asText()).contains("AutoPilot chose goalId=" + REFRESHER_OPENING);
        assertThat(offeredIds(next)).contains(REFRESHER_OPENING);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
    }

    @Test
    void scopeWriteStillActivatesItsOwnSuccessorAndCarriesNoReadChoice() throws Exception {
        createLearner(true);
        newChat();
        JsonNode successor = focus("Part");
        assertThat(activeId(successor)).isEqualTo(PART_OPENING);
        assertThat(successor.path("instruction").asText()).doesNotContain("AutoPilot chose goalId=");
        assertThat(context().path("instruction").asText()).doesNotContain("AutoPilot chose goalId=");
    }

    /** AutoPilot on, the part opening is active: a redirect to a goal that is not offered is refused. */
    @Test
    void anUnofferedRedirectIsRefusedWhileAGoalIsActive() throws Exception {
        createLearner(true);
        newChat();
        focus("Part");
        JsonNode auto = context();
        if (!PART_OPENING.equals(activeId(auto))) {
            activatePublished(auto, PART_OPENING);
            auto = context();
        }
        assertThat(activeId(auto)).isEqualTo(PART_OPENING);
        JsonNode redirectChoices = navigation("goal", true);
        assertThat(optionIds(redirectChoices)).doesNotContain(A_OPENING);
        published.assertEveryPublishedActionIsAccepted(auto, navigation("scope", null), redirectChoices);
        McpSchema.CallToolResult redirect = call(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                writeArgs(auto, Map.of("goalId", A_OPENING, "redirect", true)));
        assertConflict(redirect);
        assertThat(learners.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(auto.path("stateVersion").asLong());
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(PART_OPENING);
    }

    /** A goal behind an unfinished opening is a conflict before any write, not a substituted start. */
    @Test
    void goalsBehindAnUnfinishedOpeningAreConflictsAndNothingIsStored() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        JsonNode start = context();
        assertThat(offeredIds(start)).containsExactly(PART_OPENING);
        for (String goal : List.of(INTEGRATING_GOAL, EXAM, DECK, A_GOAL, B_GOAL)) {
            assertRefused(context(), goal);
        }
    }

    /** One selection reads the learner state once before its one offer-bound write and never the old write. */
    @Test
    void oneSelectionReadsTheStateOnceAndWritesThroughTheOffer() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        JsonNode entry = context();
        clearInvocations(facade);
        McpSchema.CallToolResult result = call(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                writeArgs(entry, Map.of("goalId", PART_OPENING)));
        assertThat(result.isError()).isNotEqualTo(Boolean.TRUE);
        // One state before the write, one successor state for the result.
        verify(facade, times(2)).getLearnerState(learnerId);
        verify(facade, times(1)).activateOfferedGoal(eq(learnerId), any(ActiveGoalRequest.class), any());
        verify(facade, never()).setActiveGoal(eq(learnerId), any(ActiveGoalRequest.class));
        assertThat(activeId(context())).isEqualTo(PART_OPENING);
    }

    /** The backend starts another goal than the offered one: a conflict, and its write is rolled back. */
    @Test
    void aSubstitutedStartIsAConflictAndItsWriteIsRolledBack() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        JsonNode entry = context();
        long revision = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        doAnswer(invocation -> {
            invocation.callRealMethod();
            return A_OPENING;
        }).when(facade).activateOfferedGoal(eq(learnerId), any(ActiveGoalRequest.class), any());
        try {
            assertConflict(call(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                    writeArgs(entry, Map.of("goalId", PART_OPENING))));
        } finally {
            org.mockito.Mockito.reset(facade);
        }
        Learner after = learners.findById(learnerId).orElseThrow();
        assertThat(after.getCoachStateRevision()).isEqualTo(revision);
        assertThat(after.getActiveGoalId()).as("the real start was rolled back").isNull();
        assertThat(activeId(context())).isEmpty();
    }

    /**
     * Re-confirming the shown active goal stays an idempotent success and changes no learner state, also when the
     * goal waits for its unit opening: the write never starts the opening in its place (review of PR #413).
     */
    @Test
    void reconfirmingTheActiveGoalChangesNothingAndNeverStartsItsOpening() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        // A stored active goal behind the unfinished part opening, as an earlier start may have left it.
        transactions.executeWithoutResult(status -> {
            Learner learner = learners.findById(learnerId).orElseThrow();
            learner.setActiveGoalId(A_GOAL);
            learner.setLearningState(com.skillpilot.backend.domain.LearningState.TEACHING);
            learners.saveAndFlush(learner);
        });
        assertThat(learnerService.getRequiredUnitOrientationGoalId(learnerId, A_GOAL)).isNotNull().isNotEqualTo(A_GOAL);
        JsonNode shown = context();
        assertThat(activeId(shown)).isEqualTo(A_GOAL);
        Learner before = learners.findById(learnerId).orElseThrow();
        List<String> focus = learnerService.getPlannedGoals(learnerId);
        clearInvocations(facade);
        JsonNode confirmed = read(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(shown, Map.of("goalId", A_GOAL)));
        assertThat(activeId(confirmed)).isEqualTo(A_GOAL);
        Learner after = learners.findById(learnerId).orElseThrow();
        assertThat(after.getActiveGoalId()).isEqualTo(A_GOAL);
        // The session coordinator advances stateVersion once for every confirmed write, as before.
        assertThat(after.getCoachStateRevision()).isEqualTo(before.getCoachStateRevision() + 1);
        assertThat(after.getPendingUnitEntry()).isEqualTo(before.getPendingUnitEntry());
        assertThat(learnerService.getPlannedGoals(learnerId)).isEqualTo(focus);
        verify(facade).confirmActiveGoal(eq(learnerId), any(ActiveGoalRequest.class), any());
        verify(facade, never()).activateOfferedGoal(eq(learnerId), any(ActiveGoalRequest.class), any());
        verify(facade, never()).setActiveGoal(eq(learnerId), any(ActiveGoalRequest.class));
    }

    private void assertOfferAndWriteAgree(JsonNode context) throws Exception {
        boolean active = context.path("activeGoal").isObject();
        published.assertEveryPublishedActionIsAccepted(context, navigation("scope", null),
                navigation("goal", active ? Boolean.TRUE : null));
        List<String> offered = active ? optionIds(navigation("goal", true)) : offeredIds(context);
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
        McpSchema.CallToolResult result = call(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(context, arguments));
        assertConflict(result);
        Learner after = learners.findById(learnerId).orElseThrow();
        assertThat(after.getCoachStateRevision()).isEqualTo(before.getCoachStateRevision());
        assertThat(after.getActiveGoalId()).isEqualTo(before.getActiveGoalId());
        assertThat(after.getPendingUnitEntry()).isEqualTo(before.getPendingUnitEntry());
        assertThat(learnerService.getPlannedGoals(learnerId)).isEqualTo(focus);
    }

    private void assertConflict(McpSchema.CallToolResult result) {
        assertThat(result.isError()).as("expected a conflict, got %s", result.content()).isTrue();
        assertThat(json(result).path("code").asText()).isEqualTo("STATE_CONFLICT");
    }

    private void createLearner(boolean autoPilot) throws Exception {
        learnerId = "openai-offer-bound-" + UUID.randomUUID();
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
        newChat(true);
    }

    private void newChat(boolean confirmReceipt) throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId,
                new OpenAiDeCoachStartRequest("en", "web-start", null, true, null)).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, null,
                List.of(new SimpleGrantedAuthority("SCOPE_" + OpenAiDeV1McpContractAdapter.READ_SCOPE),
                        new SimpleGrantedAuthority("SCOPE_" + OpenAiDeV1McpContractAdapter.WRITE_SCOPE))));
        published = new OpenAiDePublishedActions(mapper, transactions, this::call);
        if (!confirmReceipt) return;
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) {
            read(OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT, Map.of("receiptCapability", pending.asText()));
        }
    }

    private JsonNode focus(String unitTitle) throws Exception {
        JsonNode navigation = navigation("scope", null);
        JsonNode selection = StreamSupport.stream(navigation.path("options").spliterator(), false)
                .filter(option -> unitTitle.equals(option.path("label").asText()))
                .findFirst().orElseThrow(() -> new AssertionError("Missing published focus " + unitTitle + " in " + navigation));
        List<String> goalIds = StreamSupport.stream(selection.path("goalIds").spliterator(), false)
                .map(JsonNode::asText).toList();
        return read(OpenAiDeV1McpContractAdapter.SET_SCOPE, writeArgs(context(), Map.of("goalIds", goalIds)));
    }

    private JsonNode activatePublished(JsonNode context, String expectedGoalId) throws Exception {
        if (!expectedGoalId.equals(activeId(context))) {
            assertThat(offeredIds(context)).contains(expectedGoalId);
            read(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(context, Map.of("goalId", expectedGoalId)));
            context = context();
        }
        assertThat(activeId(context)).isEqualTo(expectedGoalId);
        return context;
    }

    private JsonNode complete(JsonNode context) throws Exception {
        return read(OpenAiDeV1McpContractAdapter.SET_MASTERY, writeArgs(context, Map.of("goalId", activeId(context))));
    }

    private JsonNode navigation(String target, Boolean redirect) throws Exception {
        Map<String, Object> arguments = new LinkedHashMap<>(Map.of("target", target));
        if (redirect != null) arguments.put("redirect", redirect);
        return read(OpenAiDeV1McpContractAdapter.GET_NAVIGATION, arguments);
    }

    private JsonNode context() throws Exception {
        return read(OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of());
    }

    private Map<String, Object> writeArgs(JsonNode context, Map<String, ?> extra) {
        Map<String, Object> args = new LinkedHashMap<>(extra);
        args.put("expectedStateVersion", context.path("stateVersion").asLong(-1));
        args.put("clientRequestId", UUID.randomUUID().toString());
        return args;
    }

    private JsonNode read(String name, Map<String, ?> args) {
        var response = call(name, new LinkedHashMap<>(args));
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isNotEqualTo(Boolean.TRUE);
        return json(response);
    }

    private JsonNode json(McpSchema.CallToolResult response) {
        return mapper.valueToTree(response.structuredContent());
    }

    private McpSchema.CallToolResult call(String name, Map<String, Object> args) {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private static String activeId(JsonNode context) { return context.path("activeGoal").path("goalId").asText(); }

    /** The goals a context offers: its goal options and its frontier. */
    private static List<String> offeredIds(JsonNode context) {
        return Stream.concat(optionIds(context).stream(),
                StreamSupport.stream(context.path("frontier").spliterator(), false)
                        .map(entry -> entry.path("goalId").asText())).distinct().toList();
    }

    private static List<String> optionIds(JsonNode result) {
        return StreamSupport.stream(result.path("options").spliterator(), false)
                .filter(option -> "goal".equals(option.path("kind").asText()))
                .map(option -> option.path("id").asText()).toList();
    }
}
