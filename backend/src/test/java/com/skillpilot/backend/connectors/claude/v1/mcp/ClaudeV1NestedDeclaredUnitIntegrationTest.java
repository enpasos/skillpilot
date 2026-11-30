package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.repository.LearnerRepository;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

/**
 * Nested declared course units (issue #234) in coach chat: a part unit with its own opening,
 * integrating goal, deck and exam holds two child units, each with its own opening. Every step
 * runs through the coach tools alone, without the Cockpit.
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
class ClaudeV1NestedDeclaredUnitIntegrationTest {
    private static final String COURSE = "e72074bb-cec2-5ed8-9db9-db676079d797";
    private static final String REFRESHER_OPENING = "6e8a0323-91af-5509-93e4-f417b6b42bf9";
    private static final String PART_OPENING = "f571ff7b-149d-57a2-a15f-541f8efa0c66";
    private static final String A_OPENING = "e51b8543-4ffd-5466-abdb-eccba01c1f43";
    private static final String A_GOAL = "62ccf89f-9d92-5c3d-82fe-b01c2de878d0";
    private static final String B_OPENING = "02208b54-22f7-5ad3-850c-55b4f23b52f4";
    private static final String B_GOAL = "259c61a5-3854-5f5e-99e0-14c1a9c3ed89";
    private static final String INTEGRATING_GOAL = "d2cd9f0a-37d1-5feb-965a-5c9c5c4fd0f4";
    private static final String DECK = "ec76c982-13bd-500d-b0f7-1ffc5febde2a";
    private static final String EXAM = "a27a2cb8-0182-5542-b8fb-19337a908a96";
    private static final String A_CARD = "d3f17cb0-52c7-5be0-b884-72ce16f694f7";
    private static final List<String> PART_ATOMS = List.of(PART_OPENING, A_OPENING, A_GOAL, B_OPENING, B_GOAL,
            INTEGRATING_GOAL, DECK, EXAM);

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void initialChoicesAreTheTopLevelUnitsAndEveryUnitStaysReachable() throws Exception {
        createLearner(false);
        newChat();
        // The whole course starts at the openings of its top-level units only.
        assertThat(frontierIds(context())).containsExactly(REFRESHER_OPENING, PART_OPENING);
        JsonNode options = navigation();
        assertThat(titles(options)).contains("Refresher", "Part", "Child A", "Child B");
        Map<String, String> unitIds = new LinkedHashMap<>();
        options.forEach(option -> unitIds.putIfAbsent(option.path("title").asText(), option.path("id").asText()));
        assertThat(focus("Part")).containsExactly(unitIds.get("Part"));
        assertThat(titles(navigation())).contains("Refresher", "Child A", "Child B").doesNotContain("Part");
        assertThat(focus("Child B")).containsExactly(unitIds.get("Child B"));
        assertThat(titles(navigation())).contains("Refresher", "Part", "Child A");
    }

    @Test
    void guidedEntryIntoThePartStartsAtItsOpeningAndEveryStepRunsInChat() throws Exception {
        createLearner(false);
        newChat();
        focus("Part");
        JsonNode entry = context();
        assertThat(frontierIds(entry)).containsExactly(PART_OPENING);
        assertProgress(entry, 0, PART_ATOMS.size());
        complete(activatePublished(entry, PART_OPENING));

        JsonNode afterOpening = context();
        assertThat(frontierIds(afterOpening)).contains(A_OPENING, B_OPENING).doesNotContain(A_GOAL, B_GOAL, INTEGRATING_GOAL);
        // Entering a child unit at its opening makes that child the focus (guided entry of 22 November 2026).
        complete(activatePublished(afterOpening, A_OPENING));
        JsonNode childA = context();
        assertProgress(childA, 1, 2);
        assertThat(frontierIds(childA)).containsExactly(A_GOAL);
        complete(activatePublished(childA, A_GOAL));
        JsonNode childDone = context();
        assertThat(frontierIds(childDone)).isEmpty();
        assertThat(childDone.path("stateMachine").path("requiredAction").asText()).isEqualTo("setScope");
        assertThat(titles(navigation()).getFirst()).isEqualTo("Part");

        focus("Part");
        JsonNode backInPart = context();
        assertProgress(backInPart, 3, PART_ATOMS.size());
        assertThat(frontierIds(backInPart)).contains(B_OPENING).doesNotContain(PART_OPENING, A_OPENING, B_GOAL, INTEGRATING_GOAL);
        complete(activatePublished(backInPart, B_OPENING));
        complete(activatePublished(context(), B_GOAL));
        focus("Part");
        JsonNode integration = context();
        assertThat(frontierIds(integration)).contains(INTEGRATING_GOAL);
        complete(activatePublished(integration, INTEGRATING_GOAL));
        JsonNode closing = context();
        assertThat(frontierIds(closing)).contains(EXAM);
        assertProgress(closing, 6, PART_ATOMS.size());
    }

    @Test
    void autopilotEntersThePartAtItsOpeningAndEachChildAtItsOwnOpening() throws Exception {
        createLearner(true);
        newChat();
        focus("Part");
        var order = new ArrayList<String>();
        for (int step = 0; step < 6; step++) {
            JsonNode context = context();
            String active = activeId(context);
            if (active.isBlank()) {
                active = frontierIds(context).getFirst();
                context = activatePublished(context, active);
            }
            order.add(active);
            complete(context);
        }
        assertThat(order.getFirst()).isEqualTo(PART_OPENING);
        assertThat(order).containsExactlyInAnyOrder(PART_OPENING, A_OPENING, A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL);
        assertThat(order.indexOf(A_OPENING)).isLessThan(order.indexOf(A_GOAL));
        assertThat(order.indexOf(B_OPENING)).isLessThan(order.indexOf(B_GOAL));
        assertThat(order.getLast()).isEqualTo(INTEGRATING_GOAL);
    }

    @Test
    void directEntryIntoAChildStartsAtTheChildsOpening() throws Exception {
        createLearner(false);
        newChat();
        focus("Child A");
        JsonNode entry = context();
        assertThat(frontierIds(entry)).containsExactly(A_OPENING);
        assertProgress(entry, 0, 2);
        complete(activatePublished(entry, A_OPENING));
        assertThat(frontierIds(context())).containsExactly(A_GOAL);
    }

    @Test
    void theCardContextWalksFromTheInnermostUnitOutwards() throws Exception {
        createLearner(false);
        newChat();
        focus("Child A");
        complete(activatePublished(context(), A_OPENING));
        complete(activatePublished(context(), A_GOAL));
        JsonNode childBoundary = context();
        assertBox(childBoundary, 1, 1);
        String childScope = practiceScope(childBoundary);
        assertThat(childScope).isNotBlank();

        // Child B owns no card. Without a unit focus the card context of its goal walks out to
        // the part, whose cards include those of child A.
        focus("Child B");
        complete(activatePublished(context(), B_OPENING));
        focus("Part");
        complete(activatePublished(context(), PART_OPENING));
        focus("Nested course");
        complete(activatePublished(context(), B_GOAL));
        JsonNode partBoundary = context();
        assertBox(partBoundary, 1, 1);
        String partScope = practiceScope(partBoundary);
        assertThat(partScope).isNotBlank().isNotEqualTo(childScope);
        openPractice(partBoundary, A_CARD);

        focus("Part");
        assertThat(practiceScope(context())).isEqualTo(partScope);
        focus("Child A");
        assertThat(practiceScope(context())).isEqualTo(childScope);
    }

    private void createLearner(boolean autoPilot) throws Exception {
        learnerId = "nested-unit-" + UUID.randomUUID();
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

    private JsonNode activatePublished(JsonNode context, String expectedGoalId) throws Exception {
        if (!expectedGoalId.equals(activeId(context))) {
            assertThat(frontierIds(context)).contains(expectedGoalId);
            write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, context, Map.of("goalId", expectedGoalId));
            context = context();
        }
        assertThat(activeId(context)).isEqualTo(expectedGoalId);
        return context;
    }

    private void complete(JsonNode context) throws Exception {
        write(ClaudeV1Contract.TOOL_SET_MASTERY, context, Map.of("goalId", activeId(context)));
    }

    private JsonNode navigation() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()).path("navigationOptions");
    }

    /** The coach context's progress counts the atoms of the focused unit, its child units included. */
    private static void assertProgress(JsonNode context, int mastered, int total) {
        assertThat(context.path("progress").path("totalGoals").asInt(-1)).as("total in %s", context.path("progress")).isEqualTo(total);
        assertThat(context.path("progress").path("masteredGoals").asInt(-1)).as("mastered in %s", context.path("progress")).isEqualTo(mastered);
    }

    private void assertBox(JsonNode context, int due, int total) {
        JsonNode step = context.path("cardStep");
        assertThat(step.path("dueCards").asInt(-1)).as("due with active %s in %s", activeId(context), step).isEqualTo(due);
        assertThat(step.path("boxCards").asInt(-1)).as("box size in %s", step).isEqualTo(total);
    }

    private void openPractice(JsonNode context, String expectedCardId) {
        JsonNode action = context.path("cardStep").path("practiceAction");
        assertThat(action.path("tool").asText()).isEqualTo(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE);
        assertThat(practiceArguments(context).path("goalId").asText()).isEqualTo(DECK);
        var response = call(action.path("tool").asText(), arguments(action.path("arguments")));
        JsonNode component = mapper.valueToTree(response.meta().get("skillpilotMemoryCard"));
        assertThat(component.path("practiceScopeId").asText()).isEqualTo(practiceScope(context));
        assertThat(ids(component.path("cardBatch").path("cards"))).containsExactly(expectedCardId);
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
        var response = call(name, args);
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private McpSchema.CallToolResult call(String name, Map<String, ?> args) {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "en");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        var response = tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isFalse();
        return response;
    }

    private Map<String, Object> arguments(JsonNode node) {
        return mapper.convertValue(node, new TypeReference<>() {});
    }

    private static String activeId(JsonNode context) { return context.path("activeGoal").path("id").asText(); }
    private static List<String> frontierIds(JsonNode context) { return ids(context.path("frontier")); }
    private static JsonNode practiceArguments(JsonNode context) { return context.path("cardStep").path("practiceAction").path("arguments"); }
    private static String practiceScope(JsonNode context) { return practiceArguments(context).path("practiceScopeId").asText(); }

    private static List<String> ids(JsonNode entries) {
        return StreamSupport.stream(entries.spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }

    private static List<String> titles(JsonNode entries) {
        return StreamSupport.stream(entries.spliterator(), false).map(entry -> entry.path("title").asText()).toList();
    }
}
