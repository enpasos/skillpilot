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
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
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
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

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
    /** Mathematics catalog: a cluster with five places, and its first catalog parent, which rule 2 leaves without a goal. */
    private static final String PROPORTIONAL_CLUSTER = "2d055630-0655-4b23-ad2b-972fbb0d05cd";
    private static final String FUNCTION_BASICS = "5c6b7342-0f67-4b4c-894d-fd83a6df64b3";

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

    /**
     * A strict focus on a catalog cluster (3 December 2026: the clusters of a subject without a view are its units)
     * whose open target waits for an open target outside it. Hessian Mathematics, upper stage, no course: the cluster
     * "Proportionale Zuordnungen und Dreisatz" has five places in the catalog; its first catalog parent,
     * "Funktionsgrundlagen", is left without a goal by rule 2, and the learner's placed tree keeps the cluster under
     * another parent. Everything the cluster requires outside it is passed except one regular target, and every goal of
     * the cluster that does not wait for it is passed. The first broader choice is then the nearest cluster above in the
     * placed tree, never the dropped catalog parent, and no emptied cluster is offered.
     */
    @Test
    @SuppressWarnings("unchecked")
    void aStrictFocusOnACatalogClusterWidensToItsParentInThePlacedTree() throws Exception {
        Learner learner = createLearner(Map.of("selected", true, "filterId", "DE-HE", "stage", "SekII"));
        Object projection = projection(learner);
        Set<String> catalogs = invoke(projection, "catalogUnitLandscapeIds");
        assertThat(catalogs).as("the learner gets the Mathematics catalog with its clusters as units").contains(MATHEMATICS);
        Object declared = invoke(projection, "declaredUnits");
        Object unit = ReflectionTestUtils.invokeMethod(declared, "focus", PROPORTIONAL_CLUSTER);
        assertThat(unit).as("the cluster is a unit").isNotNull();
        assertThat((Object) ReflectionTestUtils.invokeMethod(declared, "focus", FUNCTION_BASICS)).as("emptied by rule 2").isNull();
        Set<String> atoms = invoke(unit, "atoms");
        Object trees = invoke(projection, "catalogTrees");
        List<String> above = ReflectionTestUtils.invokeMethod(trees, "ancestors", PROPORTIONAL_CLUSTER);
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        assertThat(structural.get(FUNCTION_BASICS).getContains()).as("the first catalog parent").contains(PROPORTIONAL_CLUSTER);
        assertThat(above).as("the clusters above in the placed tree").isNotEmpty().doesNotContain(FUNCTION_BASICS);
        String parent = above.getFirst();

        // One open regular target outside the cluster that a goal of the cluster requires; everything else it requires
        // outside is passed, and so is every goal of the cluster that does not wait for it.
        Set<String> targets = invoke(projection, "targetGoalIds");
        Set<String> preparations = invoke(projection, "prerequisiteOnlyGoalIds");
        Map<String, Set<String>> outside = new LinkedHashMap<>();
        for (String atom : atoms) outside.put(atom, prerequisitesOutside(atom, atoms, structural));
        String waiting = atoms.stream().sorted().filter(atom -> outside.get(atom).stream()
                .anyMatch(id -> targets.contains(id) && !preparations.contains(id))).findFirst().orElseThrow();
        String open = outside.get(waiting).stream().sorted().filter(id -> targets.contains(id) && !preparations.contains(id))
                .findFirst().orElseThrow();
        Set<String> passed = new TreeSet<>();
        outside.values().forEach(passed::addAll);
        passed.removeIf(id -> id.equals(open) || prerequisitesOutside(id, Set.of(), structural).contains(open));
        Set<String> blocked = new TreeSet<>();
        for (String atom : atoms) {
            if (atom.equals(open) || prerequisitesOutside(atom, Set.of(), structural).contains(open)) blocked.add(atom);
            else passed.add(atom);
        }
        List<Mastery> credited = new ArrayList<>();
        for (String id : passed) if (structural.get(id) != null && !"cluster".equals(structural.get(id).getType())) credited.add(new Mastery(learner, id, 1.0));
        masteries.saveAllAndFlush(credited);
        plannedGoals.saveAndFlush(new PlannedGoal(learner, PROPORTIONAL_CLUSTER));
        Set<String> waived = ReflectionTestUtils.invokeMethod(target(), "automaticFrontierWaivers", learner, projection,
                learnerService.getMastery(learnerId));
        assertThat(waived).as("the open target outside is no waiver").doesNotContain(open);
        newChat();

        JsonNode context = context();
        System.out.println("StrictFocus catalog: cluster " + PROPORTIONAL_CLUSTER + " of " + atoms.size() + " atoms, " + blocked.size()
                + " waiting for " + open + " " + structural.get(open).getTitle() + ", placed tree above " + above
                + ", passed " + credited.size() + ", frontier " + frontierIds(context) + ", required action "
                + context.path("stateMachine").path("requiredAction").asText());
        assertThat(frontierIds(context)).as("the strict focus has nothing to start").isEmpty();
        assertThat(context.path("stateMachine").path("requiredAction").asText()).isEqualTo("setScope");
        UnifiedLearnerStateResponse cockpit = learnerService.getLearnerState(learnerId);
        assertThat(cockpit.goals().scope_completed()).as("the focus stays incomplete").isFalse();
        List<FrontierGoal> choices = cockpit.stateMachine().goalOptions();
        List<List<String>> offered = choices.stream().map(FrontierGoal::selectionGoalIds).toList();
        List<List<String>> published = published();
        System.out.println("StrictFocus catalog: broader choices " + offered + ", published navigation " + published.size());
        assertThat(offered).as("the broader choices").isNotEmpty();
        assertThat(offered.getFirst()).as("the first broader choice is the nearest cluster above in the placed tree")
                .containsExactly(parent);
        assertThat(published).as("the first broader choice is published").contains(offered.getFirst());
        assertOnlyUnitsOffered(offered, published, structural, declared);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).hasSize(credited.size());

        // The coach takes the first broader choice, round by round, until a goal is on offer: the open target outside.
        List<String> path = new ArrayList<>();
        while (frontierIds(context).isEmpty()) {
            assertThat(path).as("broader foci chosen").hasSizeLessThan(above.size());
            assertThat(context.path("stateMachine").path("requiredAction").asText()).as("after %s", path).isEqualTo("setScope");
            offered = learnerService.getLearnerState(learnerId).stateMachine().goalOptions().stream()
                    .map(FrontierGoal::selectionGoalIds).toList();
            published = published();
            assertOnlyUnitsOffered(offered, published, structural, declared);
            List<String> broader = offered.getFirst();
            assertThat(broader).as("the next broader choice after %s", path).containsExactly(above.get(path.size()));
            write(ClaudeV1Contract.TOOL_SET_FOCUS, context, Map.of("goalIds", broader));
            assertThat(plannedGoals.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                    .containsExactlyElementsOf(broader);
            path.add(String.join(",", broader));
            context = context();
        }
        System.out.println("StrictFocus catalog: chosen " + path + ", then frontier " + frontierIds(context));
        assertThat(frontierIds(context)).as("the open target outside the cluster").contains(open);
        assertThat(learnerService.getLearnerState(learnerId).goals().scope_completed()).isFalse();
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).hasSize(credited.size());
    }

    /** Every cluster a broader choice or a published navigation option names is a unit, never an emptied cluster. */
    private static void assertOnlyUnitsOffered(List<List<String>> offered, List<List<String>> published,
            Map<String, LearningGoal> structural, Object declared) {
        Set<String> clusters = new TreeSet<>();
        offered.forEach(clusters::addAll);
        published.forEach(clusters::addAll);
        clusters.removeIf(id -> structural.get(id) == null || !"cluster".equals(structural.get(id).getType()));
        assertThat(clusters).as("offered clusters").isNotEmpty().doesNotContain(FUNCTION_BASICS)
                .allSatisfy(id -> assertThat((Object) ReflectionTestUtils.invokeMethod(declared, "focus", id))
                        .as("the offered cluster %s is a unit, not an emptied cluster", id).isNotNull());
    }

    /** The atomic goals a goal requires outside a set, transitively, a requirement on a cluster counting for its atoms. */
    private static Set<String> prerequisitesOutside(String id, Set<String> inside, Map<String, LearningGoal> structural) {
        Set<String> found = new TreeSet<>();
        Set<String> seen = new HashSet<>();
        List<String> pending = new ArrayList<>(List.of(id));
        while (!pending.isEmpty()) {
            LearningGoal goal = structural.get(pending.removeLast());
            if (goal == null || goal.getRequires() == null || !seen.add(goal.getId())) continue;
            for (String required : goal.getRequires()) {
                for (String atom : atoms(required, structural)) {
                    if (!inside.contains(atom) && found.add(atom)) pending.add(atom);
                }
            }
        }
        return found;
    }

    private static Set<String> atoms(String id, Map<String, LearningGoal> goals) {
        Set<String> result = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(id));
        Set<String> seen = new HashSet<>();
        while (!pending.isEmpty()) {
            String current = pending.removeLast();
            if (!seen.add(current)) continue;
            LearningGoal goal = goals.get(current);
            if (goal == null || goal.getContains() == null || goal.getContains().isEmpty()) result.add(current);
            else pending.addAll(goal.getContains());
        }
        return result;
    }

    private Object target() {
        return AopTestUtils.getUltimateTargetObject(learnerService);
    }

    private Object projection(Learner learner) {
        return ReflectionTestUtils.invokeMethod(target(), "getGoalProjection", learner.getSelectedCurriculum(),
                learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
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
        return createLearner(Map.of("selected", true, "filterId", "DE-HE", "stage", "SekI", "durationModel", "G9"));
    }

    private Learner createLearner(Map<String, Object> scope) throws Exception {
        learnerId = "strict-focus-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(scope));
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
