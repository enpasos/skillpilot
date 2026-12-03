package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Walkthroughs in coach chat on the real catalog for the rule of 3 December 2026 that a Gymnasium subject delivered
 * without a view takes its catalog clusters as units, with AutoPilot off and on: English in Hesse (upper stage), Biology
 * in Bavaria (upper stage) and Politics and Economics in Bavaria (lower stage). A learner who has passed what one unit
 * requires outside it focuses the unit through the published navigation options (its focus is the cluster's goal ID)
 * and learns it in chat only. The unit's complete plan selection is its atoms. The subject root is a unit too: its
 * opening, the subject's orientation goal, comes first for a learner who starts there. A unit whose goals the automatic
 * completion waives all is reached and focused, and the walk asserts that the coach then offers nothing.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:catalog-unit-walkthrough;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
class ClaudeV1CatalogUnitWalkthroughIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String ENGLISH = "c8c84073-46ae-57ec-898a-882d08d7a72f";
    private static final String BIOLOGY = "08a43a1b-d97e-522c-9dfa-c950a493364e";
    private static final String POLITICS = "51b60137-46e8-5498-973e-ea38bb32f327";

    /** One walkthrough: the learner's scope, the cluster that is the unit, and its opening (null: none). */
    record Walk(String name, String subject, String jurisdiction, String stage, String unit, String opening) {
        @Override
        public String toString() {
            return name;
        }
    }

    static Stream<Arguments> walks() {
        List<Walk> walks = List.of(
                // The subject root is a unit; its first child, the subject's orientation goal, is its opening.
                new Walk("Englisch Hessen SekII, the subject root", ENGLISH, "DE-HE", "SekII",
                        "c787e8c5-fc6e-5a8b-8482-92a8fe65553f", "8610bd4b-6c16-579e-a741-5f602b3c2ea4"),
                new Walk("Englisch Hessen SekII, Growing up", ENGLISH, "DE-HE", "SekII",
                        "aefe30a8-cb8e-54dc-b1db-da7634f32584", null),
                new Walk("Biologie Bayern SekII, Q1.1", BIOLOGY, "DE-BY", "SekII",
                        "9eb03a1e-33e2-5a40-9307-7769d5df08e9", null),
                // Every goal of this unit is waived by the automatic completion (no remaining demand): see below.
                new Walk("Politik und Wirtschaft Bayern SekI, Kommune und Bayern", POLITICS, "DE-BY", "SekI",
                        "77e75973-99ea-53b5-b0ee-0148cce19bea", null),
                new Walk("Politik und Wirtschaft Bayern SekI, Q1.1 Verfassung und Rechtsstaat", POLITICS, "DE-BY", "SekI",
                        "8438a4b4-1275-51de-a222-c421b243d6fc", null));
        String only = System.getenv().getOrDefault("SKILLPILOT_CATALOG_WALK_ONLY", ".*");
        return walks.stream().filter(walk -> walk.name().matches(only))
                .flatMap(walk -> Stream.of(Arguments.of(walk, false), Arguments.of(walk, true)));
    }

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

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("walks")
    void aCatalogUnitIsLearnedInChat(Walk walk, boolean autoPilot) throws Exception {
        createLearner(walk, autoPilot);
        Object projection = projection();
        // No view serves this scope: the learner gets the subject's catalog, and its clusters are the units.
        Set<String> views = invoke(projection, "compositionViewIds");
        assertThat(views).as("no view serves %s", walk).isEmpty();
        Set<String> catalogs = invoke(projection, "catalogUnitLandscapeIds");
        assertThat(catalogs).containsExactly(walk.subject());
        Object declared = invoke(projection, "declaredUnits");
        Object unit = ReflectionTestUtils.invokeMethod(declared, "focus", walk.unit());
        assertThat(unit).as("the cluster %s is a unit", walk.unit()).isNotNull();
        Set<String> atoms = invoke(unit, "atoms");
        assertThat(atoms).isNotEmpty();
        // The complete selection of a learning plan on the unit is its atoms.
        List<String> plan = learnerService.resolveLearningPlanGoalIds(learnerId, walk.subject(), List.of(walk.unit()));
        assertThat(plan).as("complete plan selection of %s", walk).containsExactlyInAnyOrderElementsOf(atoms);
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Set<String> placed = new LinkedHashSet<>();
        atoms.stream().filter(id -> !isDeck(visible.get(id))).forEach(placed::add);
        credit(placed);
        newChat();

        // The published navigation options name the unit by its cluster's goal ID; the coach focuses it with them.
        JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        JsonNode option = null;
        List<String> offered = new ArrayList<>();
        for (JsonNode candidate : navigation.path("navigationOptions")) {
            List<String> goalIds = StreamSupport.stream(candidate.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
            offered.addAll(goalIds);
            if (goalIds.equals(List.of(walk.unit()))) option = candidate;
        }
        assertThat(option).as("the navigation options of %s reach the unit; offered %s", walk, offered).isNotNull();
        write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", List.of(walk.unit())));
        assertThat(focusIds()).containsExactly(walk.unit());

        // A goal that the automatic completion waives (no assessment, card or unit entry needs it: "no remaining
        // demand") is implicitly completed and never offered in the frontier, with or without units by rule. A unit all
        // of whose goals are waived is focused in chat and then offers nothing: asserted exactly, named in the report.
        Set<String> waived = waivers();
        List<String> demanded = placed.stream().filter(id -> !waived.contains(id)).toList();
        if (demanded.isEmpty()) {
            JsonNode context = context();
            assertThat(activeId(context)).as("nothing of %s is started", walk).isBlank();
            assertThat(frontierIds(context)).as("the frontier of the focused unit %s", walk).isEmpty();
            System.out.println("CatalogWalk finding: " + walk.name() + ", AutoPilot " + autoPilot + ": unit of " + atoms.size()
                    + " atoms reached by the navigation options and focused, but all " + placed.size()
                    + " goals are waived by the automatic completion (no remaining demand), so the coach offers none;"
                    + " state machine " + context.path("stateMachine"));
            return;
        }
        List<String> learned = new ArrayList<>();
        JsonNode first = null;
        for (int step = 0; step < Math.min(3, demanded.size()); step++) {
            JsonNode context = context();
            if (first == null) first = context;
            String active = activeId(context);
            if (autoPilot && step > 0) assertThat(active).as("AutoPilot starts the next goal after step %d", step - 1).isNotBlank();
            List<String> learnable = learnable(context).stream().filter(placed::contains).toList();
            String goal = !active.isBlank() && autoPilot ? active : placed.contains(active) ? active
                    : learnable.isEmpty() ? null : learnable.getFirst();
            if (goal == null) diagnose(walk, autoPilot, placed, context);
            assertThat(goal).as("step %d offers a goal of the unit in chat: active '%s', frontier %s", step, active,
                    frontierIds(context)).isNotNull();
            complete(activate(context, goal));
            learned.add(goal);
            // The card step of the coach names the unit or a unit above it, never a section of a view.
            JsonNode cardStep = context().path("cardStep");
            if (cardStep.path("scopeId").isTextual()) {
                assertThat(cardStep.path("scopeId").asText()).as("card scope after %s", goal).doesNotStartWith("composition:");
            }
        }
        assertThat(learned.getFirst()).as("first goal learned in %s", walk).isIn(placed);
        assertThat(learned).as("every goal learned in %s lies in the unit", walk).allSatisfy(goal -> assertThat(placed).contains(goal));
        assertThat(focusIds()).as("the focus stays the cluster's goal ID").containsExactly(walk.unit());
        if (walk.opening() != null) {
            // The ordinary orientation rule offers the unit's opening first to a learner who starts there.
            assertThat(learned.getFirst()).isEqualTo(walk.opening());
            if (!autoPilot) assertThat(frontierIds(first).stream().filter(placed::contains).toList()).containsExactly(walk.opening());
        }
        System.out.println("CatalogWalk: " + walk.name() + ", AutoPilot " + autoPilot + ": unit of " + atoms.size()
                + " atoms, navigation offered " + offered.size() + " options, first context active '" + activeId(first)
                + "' frontier " + frontierIds(first).stream().filter(placed::contains).count() + " of the unit, "
                + demanded.size() + " goals with demand, learned " + learned
                + ", card step " + context().path("cardStep"));
    }

    /** Why the unit's goals are not offered, written to build/catalog-walk for a failing run. */
    private void diagnose(Walk walk, boolean autoPilot, Set<String> placed, JsonNode context) throws Exception {
        Object projection = projection();
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> targets = invoke(projection, "targetGoalIds");
        Set<String> passed = new HashSet<>();
        masteries.findByLearner_SkillpilotId(learnerId).forEach(m -> { if (m.getValue() >= 1.0) passed.add(m.getGoalKey()); });
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("context", context);
        report.put("navigation", read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()));
        report.put("richFrontier", learnerService.getRichFrontier(learnerId).stream().map(goal -> goal.id() + " " + goal.reason()).toList());
        for (String id : placed) {
            LearningGoal goal = structural.get(id);
            List<String> open = new ArrayList<>();
            for (String required : goal == null || goal.getRequires() == null ? List.<String>of() : goal.getRequires()) {
                for (String atom : atoms(required, structural)) if (!passed.contains(atom)) open.add(atom + (placed.contains(atom) ? " (unit)" : ""));
            }
            report.put(id, Map.of("title", String.valueOf(goal == null ? null : goal.getTitle()), "target", targets.contains(id),
                    "passed", passed.contains(id), "openRequirements", open, "tags", String.valueOf(goal == null ? null : goal.getTags())));
        }
        java.nio.file.Path directory = java.nio.file.Files.createDirectories(java.nio.file.Path.of("build/catalog-walk"));
        mapper.writerWithDefaultPrettyPrinter().writeValue(directory.resolve(walk.name().replaceAll("[^A-Za-z0-9]+", "-")
                + "-" + autoPilot + ".json").toFile(), report);
    }

    @SuppressWarnings("unchecked")
    private Set<String> waivers() {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learnerService);
        Object facts = ReflectionTestUtils.invokeMethod(target, "richFrontierFacts", learner, projection());
        Set<String> waived = (Set<String>) ReflectionTestUtils.invokeMethod(facts, "automaticWaivers");
        assertThat(waived).as("automatic completion is available").isNotNull();
        return waived;
    }

    private static boolean isDeck(LearningGoal goal) {
        return goal != null && ((goal.getExtendedData() != null && goal.getExtendedData().get("vocabularySource") instanceof String)
                || (goal.getTags() != null && goal.getTags().stream().anyMatch(tag -> tag != null
                        && (tag.startsWith("srs-deck") || "memorization".equals(tag)))));
    }

    /**
     * Prior knowledge of a learner who arrives at the unit in order: every goal the unit's goals require outside the unit,
     * directly or transitively (a requirement on a cluster counting for its atoms), is passed, and nothing else. A
     * learner who has passed everything else can find the unit's goals waived as preparation by the automatic
     * completion profile (Politics and Economics in Bavaria, lower stage: all five goals of this unit), which empties
     * the frontier with or without units by rule; that is the completion rule, not the unit's, and not walked here.
     */
    private void credit(Set<String> unit) {
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> before = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(unit);
        Set<String> seen = new HashSet<>();
        while (!pending.isEmpty()) {
            LearningGoal goal = structural.get(pending.removeLast());
            if (goal == null || goal.getRequires() == null || !seen.add(goal.getId())) continue;
            for (String required : goal.getRequires()) {
                for (String atom : atoms(required, structural)) {
                    if (!unit.contains(atom) && before.add(atom)) pending.add(atom);
                }
            }
        }
        Learner learner = learners.findById(learnerId).orElseThrow();
        List<Mastery> credited = new ArrayList<>();
        for (String id : before) {
            LearningGoal goal = visible.get(id);
            if (goal != null && !"cluster".equals(goal.getType())) credited.add(new Mastery(learner, id, 1.0));
        }
        masteries.saveAllAndFlush(credited);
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

    private Object projection() {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private void createLearner(Walk walk, boolean autoPilot) throws Exception {
        learnerId = "catalog-walk-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "filterId", walk.jurisdiction(), "stage", walk.stage())));
        config.put(walk.subject(), new LinkedHashMap<>(Map.of("selected", true)));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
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

    private List<String> focusIds() {
        return plannedGoals.findByLearner_SkillpilotId(learnerId).stream().map(PlannedGoal::getGoalId).toList();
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
