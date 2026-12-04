package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

/**
 * No dead end in a strict focus. Hessian Mathematics, Sek I G9, strict mode, AutoPilot off, no plan: the ordinary focus
 * holds a single goal whose prerequisite "Diagramme lesen" lies outside it, so the focus has nothing to start. Then the
 * coach is led to the broader focus with its choices and the focus stays incomplete; following the broader choices
 * leads to a goal to learn in chat. The goal is "Diagramme deuten", a regular target no exam covers (Product Owner, 3 December
 * 2026), and, as the same class of focus, the exam "Diagramme mit Dezimalskalen und Kategorien lesen".
 * The Spring configuration is that of the regular-target walk, so both share one application context.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:regular-target-walk;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1StrictFocusIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String INTERPRET_DIAGRAMS = "0c2ddfcd-1399-41ad-aaed-4f061812602a";
    private static final String DIAGRAM_EXAM = "4f265904-c805-57c3-8b40-25a1d32c7e7f";

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired LearnerService learnerService;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @ParameterizedTest(name = "strict focus on {0}")
    @ValueSource(strings = {INTERPRET_DIAGRAMS, DIAGRAM_EXAM})
    void aStrictFocusWithItsPrerequisiteOutsideLeadsToTheBroaderFocus(String focusGoal) throws Exception {
        Learner learner = createLearner();
        plannedGoals.saveAndFlush(new PlannedGoal(learner, focusGoal));
        newChat();

        JsonNode context = context();
        assertThat(frontierIds(context)).as("the strict focus has nothing to start").isEmpty();
        assertThat(context.path("activeGoal").path("id").asText()).isBlank();
        assertThat(context.path("stateMachine").path("requiredAction").asText())
                .as("the coach is led to the broader focus").isEqualTo("setScope");

        UnifiedLearnerStateResponse cockpit = learnerService.getLearnerState(learnerId);
        assertThat(cockpit.goals().scope_completed()).as("the focus stays incomplete").isFalse();
        assertThat(cockpit.stateMachine().requiredAction()).isEqualTo("setScope");
        List<FrontierGoal> choices = cockpit.stateMachine().goalOptions();
        assertThat(choices).as("the broader focus has choices").isNotEmpty();
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).isEmpty();

        // The coach follows the first broader choice until a goal is on offer; each choice is a strict superset.
        List<String> path = new ArrayList<>();
        for (int round = 0; frontierIds(context).isEmpty(); round++) {
            assertThat(round).as("broader foci chosen %s", path).isLessThan(8);
            assertThat(context.path("stateMachine").path("requiredAction").asText())
                    .as("after the broader foci %s", path).isEqualTo("setScope");
            List<FrontierGoal> offered = learnerService.getLearnerState(learnerId).stateMachine().goalOptions();
            assertThat(offered).as("after the broader foci %s", path).isNotEmpty();
            List<String> broader = offered.getFirst().selectionGoalIds();
            assertThat(published()).as("the first broader choice is a published navigation option").contains(broader);
            write(ClaudeV1Contract.TOOL_SET_FOCUS, context, Map.of("goalIds", broader));
            path.add(String.join(",", broader));
            context = context();
        }
        assertThat(learnerService.getLearnerState(learnerId).goals().scope_completed()).isFalse();
        System.out.println("StrictFocus: focus " + focusGoal + ", broader choices " + choices.size() + ", chosen " + path
                + ", then frontier " + frontierIds(context).size());
    }

    private List<List<String>> published() throws Exception {
        List<List<String>> published = new ArrayList<>();
        read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()).path("navigationOptions").forEach(option -> {
            List<String> goalIds = new ArrayList<>();
            option.path("goalIds").forEach(id -> goalIds.add(id.asText()));
            published.add(goalIds);
        });
        return published;
    }

    private Learner createLearner() throws Exception {
        learnerId = "strict-focus-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "filterId", "DE-HE", "stage", "SekI",
                "durationModel", "G9")));
        config.put(MATHEMATICS, Map.of("selected", true));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        return learners.saveAndFlush(learner);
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
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        var response = tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isFalse();
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
