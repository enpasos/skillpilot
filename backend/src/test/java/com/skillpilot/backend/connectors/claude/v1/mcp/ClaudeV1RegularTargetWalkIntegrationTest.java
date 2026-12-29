package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Product Owner, 3 December 2026: a regular target that no exam and no card deck of the learner's scope covers must be
 * passed itself. The gap was found in Politik und Wirtschaft in Bavaria, Sek I, which then had no exam and no view: a
 * fresh learner was led in chat through a handful of goals, after which the coach offered only card decks and every
 * other regular target was waived. That scope has its own view and closing tasks since 29 December 2026, so the walk
 * takes Geschichte in Baden-Württemberg, Sek II, which has neither. A fresh learner learns in coach chat only, with
 * AutoPilot off (the learner chooses from the offer) and on (the backend starts the next goal): every step offers a
 * goal to learn, the scope is not completed while a regular target is open, and once the last regular target is passed
 * in chat the only remaining work is the card decks.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:regular-target-walk;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        // The walk makes a few hundred tool calls within a minute in one learning session.
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1RegularTargetWalkIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String HISTORY = "92406d94-e3c1-58ec-b7c6-12122278d25a";
    /** Goals learned in chat from the fresh start; before the rule the offer in Politics held only card decks after 16. */
    private static final int STEPS_FROM_START = 40;

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired LearnerService learnerService;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @ParameterizedTest(name = "AutoPilot {0}")
    @ValueSource(booleans = {false, true})
    void everyRegularTargetOfAScopeWithoutExamsIsLearnedInChat(boolean autoPilot) throws Exception {
        createLearner(autoPilot);
        Object projection = projection();
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> regular = regularTargets(projection, structural);
        assertThat(regular).as("regular targets of Geschichte, Baden-Württemberg, Sek II").hasSizeGreaterThan(100);
        newChat();

        JsonNode first = context();
        JsonNode start = first.path("levelCompletion");
        System.out.println("RegularTargetWalk start: AutoPilot " + autoPilot + ", frontier " + frontierIds(first).size()
                + ", text '" + start.path("text").asText() + "'");
        assertThat(start.path("complete").asBoolean(true)).as("a fresh learner has not completed the scope").isFalse();
        List<String> learned = new ArrayList<>();
        for (int step = 0; step < STEPS_FROM_START; step++) {
            learned.add(learnInChat(autoPilot, step, structural));
        }
        Set<String> learnedRegular = new TreeSet<>(learned);
        learnedRegular.retainAll(regular);
        // Before the rule the offer in Politics held only card decks after 16 goals, 298 regular targets were waived.
        assertThat(learnedRegular).as("regular targets learned in chat from the start").hasSizeGreaterThan(STEPS_FROM_START / 2);
        JsonNode middle = context().path("levelCompletion");
        assertThat(middle.path("complete").asBoolean(true)).isFalse();

        // The learner has studied everything else in the days before; the last regular target is learned in a new chat.
        String last = lastRegularTarget(regular, structural, learned);
        credit(structural, regular, last);
        newChat();
        JsonNode before = context();
        assertThat(learnable(before)).as("the last regular target is on offer").contains(last);
        assertThat(before.path("levelCompletion").path("complete").asBoolean(true)).isFalse();
        complete(activate(before, last));
        JsonNode end = context();
        assertThat(learnable(end)).as("no regular target is left to learn").isEmpty();
        assertThat(end.path("levelCompletion").path("complete").asBoolean(true))
                .as("the card decks still need Verified Recall").isFalse();
        // The remaining work is card work: a deck on offer, or the deck AutoPilot started.
        List<String> remaining = new ArrayList<>(frontierIds(end));
        if (!activeId(end).isBlank()) remaining.add(activeId(end));
        assertThat(remaining).as("a card deck is on offer or active").isNotEmpty().allSatisfy(id ->
                assertThat(CompletionProfileCompiler.isMemory(structural.get(id))).as("%s is a deck", id).isTrue());
        System.out.println("RegularTargetWalk: AutoPilot " + autoPilot + ", regular targets " + regular.size()
                + ", first frontier " + frontierIds(first).size() + " (" + learnable(first).size() + " learnable)"
                + ", start text '" + start.path("text").asText() + "'"
                + ", learned in chat from the start " + learned.size() + " (" + learnedRegular.size() + " regular)"
                + ", text after them '" + middle.path("text").asText() + "'"
                + ", final frontier " + frontierIds(end).size() + ", active '" + activeId(end) + "', final text '" + end.path("levelCompletion").path("text").asText() + "'");
    }

    /**
     * One step in chat: the goal AutoPilot started, else the first learnable goal on offer; then its pass. A card deck is
     * practised in its own card step, not here: the learner then names a learnable goal on offer.
     */
    private String learnInChat(boolean autoPilot, int step, Map<String, LearningGoal> structural) throws Exception {
        JsonNode context = context();
        String active = activeId(context);
        List<String> learnable = learnable(context);
        boolean deck = !active.isBlank() && CompletionProfileCompiler.isMemory(structural.get(active));
        if (autoPilot && step > 0) {
            assertThat(active).as("AutoPilot starts the next goal after step %d", step - 1).isNotBlank();
            assertThat(deck).as("AutoPilot starts a goal to learn, not a card deck, after step %d (frontier %s)", step - 1,
                    frontierIds(context)).isFalse();
        }
        String goal = !active.isBlank() && !deck ? active : learnable.isEmpty() ? null : learnable.getFirst();
        assertThat(goal).as("step %d offers a goal to learn in chat (frontier %s)", step, frontierIds(context)).isNotNull();
        complete(activate(context, goal));
        return goal;
    }

    /** The atoms the learner's scope carries with the target role, without exams, card decks and orientation goals. */
    private static Set<String> regularTargets(Object projection, Map<String, LearningGoal> structural) {
        Object scope = invoke(projection, "learningScope");
        Set<String> seeds;
        if (scope != null) {
            seeds = invoke(scope, "seedAtomicGoalIds");
        } else {
            seeds = new LinkedHashSet<>(invoke(projection, "targetGoalIds"));
            seeds.removeAll(invoke(projection, "prerequisiteOnlyGoalIds"));
        }
        Set<String> regular = new TreeSet<>();
        for (String id : seeds) {
            LearningGoal goal = structural.get(id);
            if (goal != null && atomic(goal) && !CompletionProfileCompiler.isAssessment(goal)
                    && !CompletionProfileCompiler.isMemory(goal) && !CompletionProfileCompiler.isOrientation(goal)) {
                regular.add(id);
            }
        }
        return regular;
    }

    /** A regular target not learned yet that no other regular target requires, so crediting the rest leaves it open. */
    private static String lastRegularTarget(Set<String> regular, Map<String, LearningGoal> structural, List<String> learned) {
        Set<String> required = new java.util.HashSet<>();
        for (String id : regular) {
            LearningGoal goal = structural.get(id);
            if (goal.getRequires() != null) required.addAll(goal.getRequires());
        }
        return regular.stream().filter(id -> !learned.contains(id) && !required.contains(id)).findFirst().orElseThrow();
    }

    /**
     * Prior learning: every atomic goal of the scope except the card decks and the last regular target was passed three
     * days ago. A card is checked at the earliest on the day after its learning goal, so goals passed today keep every
     * deck waiting whose cards belong to them.
     */
    private void credit(Map<String, LearningGoal> structural, Set<String> regular, String last) {
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        Learner learner = learners.findById(learnerId).orElseThrow();
        Set<String> passed = new java.util.HashSet<>();
        masteries.findByLearner_SkillpilotId(learnerId).forEach(m -> passed.add(m.getGoalKey()));
        List<Mastery> credited = new ArrayList<>();
        for (LearningGoal goal : visible.values()) {
            if (!atomic(goal) || CompletionProfileCompiler.isMemory(goal) || goal.getId().equals(last)
                    || passed.contains(goal.getId())) continue;
            credited.add(new Mastery(learner, goal.getId(), 1.0));
        }
        assertThat(regular).contains(last);
        masteries.saveAllAndFlush(credited);
        jdbc.update("update mastery set updated_at = ? where skillpilot_id = ?",
                Timestamp.from(Instant.now().minus(Duration.ofDays(3))), learnerId);
    }

    private static boolean atomic(LearningGoal goal) {
        return goal != null && !"cluster".equals(goal.getType()) && (goal.getContains() == null || goal.getContains().isEmpty());
    }

    private Object projection() {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(),
                learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private void createLearner(boolean autoPilot) throws Exception {
        learnerId = "regular-target-walk-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "filterId", "DE-BW", "stage", "SekII")));
        config.put(HISTORY, Map.of("selected", true));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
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

    private JsonNode activate(JsonNode context, String goalId) throws Exception {
        if (!goalId.equals(activeId(context))) {
            assertThat(frontierIds(context)).contains(goalId);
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

    private JsonNode write(String name, JsonNode context, Map<String, ?> extra) throws Exception {
        Map<String, Object> args = new LinkedHashMap<>(extra);
        args.put("expectedStateVersion", context.path("stateVersion").asLong(-1));
        args.put("clientRequestId", UUID.randomUUID().toString());
        return read(name, args);
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        var response = tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isFalse();
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private static String activeId(JsonNode context) {
        return context.path("activeGoal").path("id").asText();
    }

    private static List<String> learnable(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> !"memory".equals(entry.path("nodeKind").asText())).map(entry -> entry.path("id").asText()).toList();
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
