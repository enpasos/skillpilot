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
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/**
 * Walkthrough in coach chat over learning units declared on the nodes of a view (composition view 1.4), with AutoPilot
 * off and on and with the base and the maximum extension choice: the opening of a unit comes first, the focus stays on the
 * chosen parent unit through the guided descent into its child units, and the card step offers the cards of the unit's
 * goals under the unit's node ID as practice scope. The curriculum is the shared artificial family of the contract.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:view-unit-course;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
class ClaudeV1ViewUnitIntegrationTest {
    private static final Path FIXTURE = Path.of("../contracts/composition-view/v1.4/examples/units");
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final Map<String, String> G = goals();
    private static final String SUBJECT = "2d02f197-c55d-5e1c-8dd3-f0b471d5883c";
    // The two cards of the fixture's deck, from the understanding goals of Bewegung (G1) and Kraft (G3).
    private static final String CARD_MOTION = "ba42b42c-a25a-5792-85b8-37759e7e7527";
    private static final String CARD_FORCE = "8247516d-dcc2-53b4-a02d-c8746a2a4b06";

    @DynamicPropertySource
    static void curriculum(DynamicPropertyRegistry registry) {
        try {
            Path directory = Files.createTempDirectory("view-unit-course");
            Path json = Files.createDirectories(directory.resolve("json"));
            Path views = Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
            Files.copy(FIXTURE.resolve("subject.json"), json.resolve("units.json"));
            Files.copy(FIXTURE.resolve("units_deck.json"), json.resolve("units_deck.json"));
            for (String view : List.of("units-gk.view.json", "units-lk.view.json")) Files.copy(FIXTURE.resolve(view), views.resolve(view));
            Files.writeString(directory.resolve("curriculum_manifest.json"),
                    "{\"curricula\": [{\"id\": \"" + SUBJECT + "\", \"title\": \"Einheitenfach\"}]}");
            // A learning material bound to the declared node Bewegung names another opening (G1). The declaration wins.
            Path materials = Files.createDirectories(directory.resolve("materials"));
            Files.writeString(materials.resolve("bewegung.json"), conflictingMaterial());
            Files.writeString(directory.resolve("unit-learning-materials.json"),
                    "{\"schemaVersion\": 1, \"materials\": [\"materials/bewegung.json\"]}");
            registry.add("skillpilot.landscapes.directory", directory::toString);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String conflictingMaterial() throws IOException {
        Map<String, Object> intro = Map.of("question", "Wie bewegt sich der Wagen?", "promise", "Bewegungen beschreiben",
                "scene", "Ein Wagen rollt.", "imageUrl", "/assets/units/bewegung.png", "imageAlt", "Ein rollender Wagen",
                "topics", List.of("Geschwindigkeit"));
        return JSON.writeValueAsString(Map.of("schemaVersion", 2, "unit", Map.of("landscapeId", SUBJECT, "compositionNodeId", "bewegung",
                "viewIds", List.of("units-gk", "units-lk"), "orientationGoalId", goals().get("G1")),
                "intro", Map.of("de", intro, "en", intro)));
    }

    @SuppressWarnings("unchecked")
    private static Map<String, String> goals() {
        try {
            return (Map<String, String>) JSON.readValue(FIXTURE.resolve("expected-units.json").toFile(),
                    new TypeReference<Map<String, Object>>() {}).get("goals");
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @ParameterizedTest
    @CsvSource({"false,basis", "true,basis", "false,maximum", "true,maximum"})
    void declaredViewUnitsOpenDescendAndOfferTheirCardsInChat(boolean autoPilot, String choice) throws Exception {
        boolean maximum = "maximum".equals(choice);
        createLearner(autoPilot, maximum ? "maximum" : List.of());
        newChat();
        // The topmost declared unit is the learner's focus; its child units are offered, the extension only when chosen.
        // The session is English, so the options carry the authored English titles (session language, #286).
        assertThat(titles(read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()).path("navigationOptions")))
                .containsExactlyElementsOf(maximum ? List.of("Unit subject", "Motion", "Force") : List.of("Unit subject", "Motion"));
        assertThat(focusIds()).isSubsetOf(focusOf("mechanik"));

        // The unit's own opening comes first; the descent into a child unit starts at that child's opening.
        JsonNode start = context();
        assertThat(frontierIds(start)).containsExactly(G.get("O1"));
        complete(activatePublished(start, G.get("O1")));
        JsonNode descent = context();
        if (autoPilot) assertThat(activeId(descent)).isEqualTo(G.get("O2"));
        assertThat(frontierIds(descent)).doesNotContain(G.get("G1"), G.get("G3"));
        if (maximum) assertThat(frontierIds(descent)).contains(G.get("O3"));
        // Learn on until the first goal with a card is passed: the coach takes what AutoPilot starts, else it chooses.
        List<String> done = new java.util.ArrayList<>(List.of("O1"));
        for (String next : List.of("O2", "P", "G1")) {
            while (!done.contains(next)) {
                JsonNode context = context();
                String active = activeId(context);
                String goal = active.isBlank() ? G.get(next) : active;
                complete(activatePublished(context, goal));
                done.add(name(goal));
            }
        }
        assertThat(done.indexOf("O2")).isLessThan(done.indexOf("P"));
        assertThat(done).doesNotContain("G3", "T1");
        if (done.contains("O3")) assertThat(maximum).isTrue();

        // The card of the unit's goal enters the box; the chosen parent keeps the focus and is the practice scope.
        JsonNode boundary = context();
        assertBox(boundary, 1, 1);
        assertThat(practiceScope(boundary)).isEqualTo("mechanik");
        assertThat(focusIds()).isSubsetOf(focusOf("mechanik"));
        openPractice(boundary, CARD_MOTION);

        // Entering the child unit directly: its node is the practice scope of the same card.
        focus("Motion");
        assertThat(focusIds()).containsExactly(focusOf("bewegung"));
        JsonNode child = context();
        assertBox(child, 1, 1);
        assertThat(practiceScope(child)).isEqualTo("bewegung");
        openPractice(child, CARD_MOTION);

        if (maximum) {
            // The chosen extension is a unit like any other: its opening first, then its goal and its card.
            JsonNode beforeForce = context();
            if (!activeId(beforeForce).equals(G.get("G2"))) beforeForce = activatePublished(beforeForce, G.get("G2"));
            complete(beforeForce);
            focus("Force");
            JsonNode force = context();
            if (!done.contains("O3")) {
                assertThat(frontierIds(force)).doesNotContain(G.get("G3"));
                complete(activatePublished(force, G.get("O3")));
            }
            JsonNode afterOpening = context();
            if (!activeId(afterOpening).equals(G.get("G3")) && !activeId(afterOpening).isBlank()) {
                complete(afterOpening);
                afterOpening = context();
            }
            complete(activatePublished(afterOpening, G.get("G3")));
            JsonNode forceBoundary = context();
            assertThat(practiceScope(forceBoundary)).isEqualTo("kraft");
            assertBox(forceBoundary, 1, 1);
            openPractice(forceBoundary, CARD_FORCE);
        }
    }

    @org.junit.jupiter.api.Test
    void theCoachIntroducesTheDeclaredOpeningAlthoughAMaterialNamesAnother() throws Exception {
        createLearner(true, "maximum");
        newChat();
        complete(activatePublished(context(), G.get("O1")));
        JsonNode opening = context();
        assertThat(activeId(opening)).isEqualTo(G.get("O2"));
        assertThat(frontierIds(opening)).doesNotContain(G.get("G1"));
        JsonNode introduction = opening.path("activeGoalContext").path("unitIntroduction");
        assertThat(introduction.path("sectionTitle").asText()).isEqualTo("Motion");
        assertThat(introduction.path("orientationGoalId").asText()).isEqualTo(G.get("O2"));
        assertThat(introduction.path("state").asText()).isEqualTo("orientation");
        complete(opening);
        // AutoPilot leads on (Kraft's opening, the preparation) until the first goal of Bewegung is active.
        JsonNode learning = context();
        for (int step = 0; step < 4 && !activeId(learning).equals(G.get("G1")); step++) {
            if (activeId(learning).isBlank()) learning = activatePublished(learning, frontierIds(learning).getFirst());
            complete(learning);
            learning = context();
        }
        assertThat(activeId(learning)).isEqualTo(G.get("G1"));
        JsonNode later = learning.path("activeGoalContext").path("unitIntroduction");
        assertThat(later.path("orientationGoalId").asText()).isEqualTo(G.get("O2"));
        assertThat(later.path("state").asText()).isEqualTo("learning");
    }

    private List<String> focusIds() {
        return plannedGoals.findByLearner_SkillpilotId(learnerId).stream().map(PlannedGoal::getGoalId).toList();
    }

    private static String focusOf(String node) {
        return "composition:units-gk:structure:" + node;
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

    private void assertBox(JsonNode context, int due, int total) {
        JsonNode step = context.path("cardStep");
        assertThat(step.path("dueCards").asInt(-1)).as("due with active %s in %s", activeId(context), step).isEqualTo(due);
        assertThat(step.path("boxCards").asInt(-1)).as("box size in %s", step).isEqualTo(total);
    }

    private JsonNode openPractice(JsonNode context, String expectedCardId) {
        JsonNode action = context.path("cardStep").path("practiceAction");
        assertThat(action.path("tool").asText()).isEqualTo(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE);
        assertThat(action.path("arguments").path("goalId").asText()).isEqualTo(G.get("D"));
        var response = call(action.path("tool").asText(), mapper.convertValue(action.path("arguments"), new TypeReference<Map<String, Object>>() {}));
        JsonNode component = mapper.valueToTree(response.meta().get("skillpilotMemoryCard"));
        assertThat(component.path("practiceScopeId").asText()).isEqualTo(practiceScope(context));
        JsonNode cards = component.path("cardBatch").path("cards");
        assertThat(StreamSupport.stream(cards.spliterator(), false).map(card -> card.path("id").asText()).toList())
                .containsExactly(expectedCardId);
        return cards.get(0);
    }

    private static String practiceScope(JsonNode context) {
        return context.path("cardStep").path("practiceAction").path("arguments").path("practiceScopeId").asText();
    }

    private static String name(String id) {
        return G.entrySet().stream().filter(entry -> entry.getValue().equals(id)).map(Map.Entry::getKey).findFirst().orElse(id);
    }

    private static List<String> titles(JsonNode options) {
        return StreamSupport.stream(options.spliterator(), false).map(option -> option.path("title").asText()).toList();
    }

    private void createLearner(boolean autoPilot, Object choice) throws Exception {
        learnerId = "view-unit-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(SUBJECT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        var entry = new LinkedHashMap<String, Object>(Map.of("selected", true, "filterId", "GK", "stage", "SekII"));
        if (choice != null) entry.put("extensionSelection", choice);
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                SUBJECT, entry,
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", SUBJECT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learners.saveAndFlush(learner);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("en", "web-start")).learningSessionId();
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
        List<String> goalIds = StreamSupport.stream(selection.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
        write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", goalIds));
        return goalIds;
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

    private static String activeId(JsonNode context) { return context.path("activeGoal").path("id").asText(); }
    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
