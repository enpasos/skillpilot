package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doReturn;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.DeckResourceService;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.srs.CardReleaseFixtures;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

/**
 * A deck the runtime cannot resolve counts as not passed in the frontier's demand (defect 1 of the phase 2 runtime
 * review of 3 December 2026).
 *
 * <p>On main b823b2fbec the deck of the Chemistry memory goal "Säuren- und Basennamen mit Formeln abrufen" is an
 * inactive candidate that the runtime cannot resolve. The strict card input of the frontier's demand then failed and
 * the required frontier was empty: a fresh Chemistry Grundkurs learner in North Rhine-Westphalia, Berlin and Hesse saw
 * no goal in chat although the backend allows one. Such a deck is a property of the catalog, the same for every
 * learner, and no Verified Recall evidence can exist for it, so the frontier's demand counts the goal as not passed;
 * the completion statement stays strict and {@code levelCompletion} says "unavailable". The test reproduces the
 * unavailable deck explicitly, so it holds when that deck is released, and compares every context with the same
 * learner whose deck is readable and whose one card is not released (a valid calculation with the deck goal not
 * passed): the frontier and the state machine step are the same. With a valid calculation in Mathematics and Physics
 * nothing changes.</p>
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:unavailable-completion-frontier;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
class ClaudeV1UnreadableDeckFrontierIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String CHEMISTRY = "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    /** The memory goal whose deck the runtime cannot resolve on main b823b2fbec. */
    private static final String UNRESOLVED_DECK_GOAL = "417e65ec-68be-5f2e-9452-c3ba9b1d362f";
    /** "Warum Chemie? - Relevanz und Orientierung", the one goal a fresh Chemistry learner may start. */
    private static final String CHEMISTRY_ORIENTATION = "a9c22adc-b543-5b0c-a2d8-3189facdff08";
    /** "Saure, alkalische und neutrale Lösungen unterscheiden", the direct preparation of the deck goal. */
    private static final String DECK_GOAL_PREPARATION = "d2ccd1d5-56f7-583f-9724-e97441367f91";
    /** Every transitive preparation of the deck goal, in learning order. */
    private static final List<String> DECK_GOAL_PREPARATIONS = List.of(CHEMISTRY_ORIENTATION,
            "13d4f336-ab16-54a7-9479-c920b458f385", DECK_GOAL_PREPARATION);

    record Scope(String name, String subject, String jurisdiction, String stage, String course) {
        @Override
        public String toString() {
            return name;
        }
    }

    private static final Scope NRW = new Scope("Chemistry NRW cross-stage GK", CHEMISTRY, "DE-NW", "CrossStage", "GK");
    private static final Scope BERLIN = new Scope("Chemistry Berlin cross-stage GK", CHEMISTRY, "DE-BE", "CrossStage", "GK");
    private static final Scope HESSE = new Scope("Chemistry Hesse Sek II GK", CHEMISTRY, "DE-HE", "SekII", "GK");

    static Stream<Arguments> freshChemistryLearners() {
        return Stream.of(NRW, BERLIN, HESSE).flatMap(scope -> Stream.of(Arguments.of(scope, false), Arguments.of(scope, true)));
    }

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired LearnerService learnerService;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcTemplate jdbc;
    @MockitoSpyBean DeckResourceService decks;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("freshChemistryLearners")
    void aFreshLearnerGetsTheAllowedGoalAndStartsItInChat(Scope scope, boolean autoPilot) throws Exception {
        createLearner(scope, autoPilot);
        deckUnresolved();
        newChat();
        JsonNode unavailable = context();
        assertThat(unavailable.path("levelCompletion").path("calculationStatus").asText())
                .as("precondition: the unresolved deck makes the completion calculation unavailable").isEqualTo("unavailable");
        List<String> nativeFrontier = nativeAtomicFrontier();
        assertThat(nativeFrontier).as("the backend allows the orientation goal").containsExactly(CHEMISTRY_ORIENTATION);

        // The coach frontier holds exactly the goal the backend allows; the learner can choose it in chat.
        assertThat(activeId(unavailable)).isEmpty();
        assertThat(frontierIds(unavailable)).containsExactly(CHEMISTRY_ORIENTATION);
        assertThat(unavailable.path("stateMachine").path("state").asText()).isEqualTo("FRONTIER");
        assertThat(unavailable.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
        // Nothing is invented: no completion choice, no claimed completion.
        assertThat(unavailable.path("levelCompletion").path("choices")).isEmpty();
        assertThat(unavailable.path("levelCompletion").path("complete").isMissingNode()
                || unavailable.path("levelCompletion").path("complete").isNull()).isTrue();

        // The same learner with a readable deck (a valid calculation) is offered exactly the same.
        JsonNode valid = validContext();
        assertSameLearningOffer(unavailable, valid);

        // The goal on offer starts in chat while the calculation stays unavailable.
        deckUnresolved();
        write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, unavailable, Map.of("goalId", CHEMISTRY_ORIENTATION));
        JsonNode started = context();
        assertThat(activeId(started)).isEqualTo(CHEMISTRY_ORIENTATION);
        assertThat(started.path("stateMachine").path("state").asText()).isEqualTo("TEACHING");
        assertThat(started.path("levelCompletion").path("calculationStatus").asText()).isEqualTo("unavailable");
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(CHEMISTRY_ORIENTATION);
    }

    /**
     * A learner who has passed the first rounds of the Chemistry frontier: the coach publishes what the valid calculation
     * publishes for the same backend frontier, with the same compaction, order and state machine step.
     */
    @ParameterizedTest(name = "{0}")
    @MethodSource("preparedChemistryLearners")
    void aPreparedLearnerGetsWhatTheValidCalculationPublishes(Scope scope) throws Exception {
        createLearner(scope, false);
        deckUnresolved();
        List<String> nativeFrontier = List.of();
        for (int round = 0; round < 8; round++) {
            nativeFrontier = nativeAtomicFrontier();
            if (nativeFrontier.size() > 20) break;
            List<String> passable = learnerService.getUncompactedRichFrontier(learnerId).stream()
                    .filter(goal -> "atomic".equals(goal.type()) && !"memory".equals(goal.nodeKind()))
                    .map(FrontierGoal::id).toList();
            if (passable.isEmpty()) break;
            Learner learner = learners.findById(learnerId).orElseThrow();
            List<Mastery> passed = new ArrayList<>();
            passable.forEach(id -> passed.add(new Mastery(learner, id, 1.0)));
            masteries.saveAllAndFlush(passed);
        }
        nativeFrontier = nativeAtomicFrontier();
        assertThat(nativeFrontier).as("the prepared backend frontier").hasSizeGreaterThan(1);
        newChat();
        JsonNode unavailable = context();
        assertThat(unavailable.path("levelCompletion").path("calculationStatus").asText()).isEqualTo("unavailable");
        assertThat(frontierIds(unavailable)).as("the coach frontier is not empty").isNotEmpty();
        assertThat(nativeFrontier).as("every published goal is one the backend allows").containsAll(frontierIds(unavailable));
        assertThat(frontierIds(unavailable)).hasSizeLessThanOrEqualTo(20);
        JsonNode valid = validContext();
        assertSameLearningOffer(unavailable, valid);
        System.out.println("UnreadableDeckFrontier: " + scope + " native " + nativeFrontier.size() + ", coach "
                + frontierIds(unavailable).size());
    }

    static Stream<Scope> preparedChemistryLearners() {
        return Stream.of(NRW, BERLIN, HESSE);
    }

    /** Negative control: where the calculation is valid the coach context is unchanged (see also the sweep). */
    @Test
    void aValidCalculationKeepsItsFrontierInMathematicsAndPhysics() throws Exception {
        for (Scope scope : List.of(new Scope("Mathematics Hesse Sek II GK", MATHEMATICS, "DE-HE", "SekII", "GK"),
                new Scope("Physics Hesse Sek II GK", PHYSICS, "DE-HE", "SekII", "GK"))) {
            createLearner(scope, false);
            newChat();
            JsonNode context = context();
            assertThat(context.path("levelCompletion").path("calculationStatus").asText()).as("%s", scope).isEqualTo("valid");
            assertThat(frontierIds(context)).as("%s", scope).isNotEmpty();
            assertThat(nativeAtomicFrontier()).as("%s", scope).containsAll(frontierIds(context));
            assertThat(context.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
            // The unresolved Chemistry deck is outside these scopes and changes nothing in them.
            deckUnresolved();
            JsonNode withUnresolvedChemistryDeck = context();
            assertThat(withUnresolvedChemistryDeck).isEqualTo(context);
            SecurityContextHolder.clearContext();
        }
    }

    /**
     * The deck goal itself once its preparation is passed: with a readable deck and a released card the backend offers
     * it; with the unresolvable deck it is not offered (nothing can be practised or checked), the coach cannot start it,
     * and it stays an open obligation. No new dead end: the rest of the curriculum stays on offer.
     */
    @Test
    void theUnresolvableDeckGoalIsNotOfferedAndCannotBeStartedInChat() throws Exception {
        createLearner(NRW, false);
        deckUnresolved();
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(DECK_GOAL_PREPARATIONS.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        // The card of a goal can be checked from the day after it was passed.
        CardReleaseFixtures.letTheNextDayCome(jdbc, learnerId);
        newChat();
        JsonNode readable = readableContext(DECK_GOAL_PREPARATION);
        assertThat(uncompactedIdsWithReadableDeck(DECK_GOAL_PREPARATION))
                .as("control: with a readable deck and a released card the goal is work on offer").contains(UNRESOLVED_DECK_GOAL);
        assertThat(readable.path("levelCompletion").path("calculationStatus").asText()).isEqualTo("valid");

        JsonNode unavailable = context();
        assertThat(unavailable.path("levelCompletion").path("calculationStatus").asText()).isEqualTo("unavailable");
        assertThat(nativeAtomicFrontier()).doesNotContain(UNRESOLVED_DECK_GOAL).isNotEmpty();
        assertThat(frontierIds(unavailable)).isNotEmpty().doesNotContain(UNRESOLVED_DECK_GOAL);
        assertThat(unavailable.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");

        Map<String, Object> start = new LinkedHashMap<>();
        start.put("goalId", UNRESOLVED_DECK_GOAL);
        start.put("expectedStateVersion", unavailable.path("stateVersion").asLong(-1));
        start.put("clientRequestId", UUID.randomUUID().toString());
        McpSchema.CallToolResult refused = call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, start);
        assertThat(refused.isError()).as("the coach cannot start a goal that is not offered").isTrue();
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).extracting(Mastery::getGoalKey)
                .doesNotContain(UNRESOLVED_DECK_GOAL);
    }

    private void assertSameLearningOffer(JsonNode unavailable, JsonNode valid) {
        assertThat(valid.path("levelCompletion").path("calculationStatus").asText())
                .as("a readable deck makes the calculation valid").isEqualTo("valid");
        assertThat(unavailable.path("frontier")).as("frontier, entry by entry").isEqualTo(valid.path("frontier"));
        assertThat(unavailable.path("stateMachine")).isEqualTo(valid.path("stateMachine"));
        assertThat(unavailable.path("activeGoal")).isEqualTo(valid.path("activeGoal"));
        assertThat(unavailable.path("stateVersion")).isEqualTo(valid.path("stateVersion"));
    }

    /** The runtime cannot resolve the deck (the state of main b823b2fbec). */
    private void deckUnresolved() {
        doReturn(null).when(decks).resolveDeckResource(eq(UNRESOLVED_DECK_GOAL), anyString());
    }

    /** The coach context of the same learner whose deck is readable; its one card waits for a goal still ahead. */
    private JsonNode validContext() throws Exception {
        List<String> onOffer = nativeAtomicFrontier();
        String ahead = learnerService.getPlanningScope(learnerId, CHEMISTRY).openAtomicGoalIds().stream()
                .filter(goal -> !onOffer.contains(goal) && !UNRESOLVED_DECK_GOAL.equals(goal)).findFirst().orElseThrow();
        return readableContext(ahead);
    }

    /** The coach context with a readable one-card deck whose card belongs to {@code originGoalId}. */
    private JsonNode readableContext(String originGoalId) throws Exception {
        deckReadable(originGoalId);
        try {
            return context();
        } finally {
            deckUnresolved();
        }
    }

    private List<String> uncompactedIdsWithReadableDeck(String originGoalId) {
        deckReadable(originGoalId);
        try {
            return nativeAtomicFrontier();
        } finally {
            deckUnresolved();
        }
    }

    private void deckReadable(String originGoalId) {
        String deck = """
                {"schemaVersion": 2, "deckId": "unavailable-completion-frontier-fixture", "cards": [
                  {"id": "fixture-card", "front": "Formel der Schwefelsäure?", "back": "H2SO4",
                   "originGoalIds": ["%s"], "tags": ["GK", "LK"]}]}
                """.formatted(originGoalId);
        doReturn(new ByteArrayResource(deck.getBytes(StandardCharsets.UTF_8), "fixture deck"))
                .when(decks).resolveDeckResource(eq(UNRESOLVED_DECK_GOAL), anyString());
    }

    private List<String> nativeAtomicFrontier() {
        return learnerService.getUncompactedRichFrontier(learnerId).stream()
                .filter(goal -> "atomic".equals(goal.type())).map(FrontierGoal::id).toList();
    }

    private void createLearner(Scope scope, boolean autoPilot) throws Exception {
        learnerId = "unavailable-completion-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "filterId", scope.jurisdiction(), "stage", scope.stage())));
        if ("CrossStage".equals(scope.stage())) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        config.put(scope.subject(), new LinkedHashMap<>(Map.of("selected", true, "filterId", scope.course())));
        config.put("__skillpilotPersonalizationFlow",
                Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private JsonNode context() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    private JsonNode write(String name, JsonNode context, Map<String, ?> extra) throws Exception {
        Map<String, Object> args = new LinkedHashMap<>(extra);
        args.put("expectedStateVersion", context.path("stateVersion").asLong(-1));
        args.put("clientRequestId", UUID.randomUUID().toString());
        return read(name, args);
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        McpSchema.CallToolResult response = call(name, args);
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isFalse();
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private McpSchema.CallToolResult call(String name, Map<String, ?> args) {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private static String activeId(JsonNode context) {
        return context.path("activeGoal").path("id").asText();
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
