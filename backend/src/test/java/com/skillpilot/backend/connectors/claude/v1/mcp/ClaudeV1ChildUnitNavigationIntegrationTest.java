package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.composition.TaskUnitPlacement;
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
import java.nio.file.Path;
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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Chat navigation reaches the child units of the focus (3 December 2026, decided by Claude under the Product Owner's
 * blanket approval): the published navigation options also offer the direct child sections of the effective focus in
 * the learner's tree that still hold a regular target the learner has not passed, one level per step, after every
 * option offered before. On the real catalog a learner descends in chat alone, with {@code set_skillpilot_focus} on a
 * published option at every step, from the subject's root into a child unit of Berlin's Q1 and into a child of the
 * Hessian Physics unit E.2, with AutoPilot off and on; entering the child follows the unchanged rules (its own opening
 * where it has one, its goals at once where it has none). A completed child, a section the task placement emptied and a
 * duplicate are never offered; the read writes nothing.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:child-unit-navigation;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1ChildUnitNavigationIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final Path VIEWS = Path.of("../curricula/DE/Gymnasium/composition-views");
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final String BERLIN = "de-be-gym-sekii-math-gk";
    private static final String BERLIN_FILE = "mathematik/de-be-sekii-gk.view.json";
    private static final String HESSE_PHYSICS = "de-he-gym-physics-gk";

    /**
     * A descent: the learner's scope, the view, the sections the coach focuses one after the other (one level per step;
     * a section with exactly the targets of its parent only wraps them and is no step) and the last one's opening.
     */
    record Descent(String name, String subject, String jurisdiction, String stage, String course, String viewId,
            List<String> path, String opening, boolean onlyChildren) {
        @Override
        public String toString() {
            return name;
        }
    }

    static Stream<Arguments> descents() {
        List<Descent> descents = List.of(
                // No material binds a unit here: before 3 December 2026 the chat offered no option at all to this learner.
                // The view's top section "Mathematik" holds exactly the subject's targets and is no step.
                new Descent("Berlin Mathematics Sek II GK, a child unit of Q1", MATHEMATICS, "DE-BE", "SekII", "GK", BERLIN,
                        List.of("sek-ii", "math-layout-sekii-q1", "analysis-basics-sekii-q1"), null, true),
                // The child of E.2 has an opening bound by its learning material: entering it opens that orientation.
                new Descent("Hessian Physics cross-stage GK, a child of E.2", PHYSICS, "DE-HE", "CrossStage", "GK", HESSE_PHYSICS,
                        List.of("physics-root", "physics-sekii-gk", "physics-e-phase", "physics-e2-newton-and-conservation",
                                "physics-e2-inertia"),
                        "a470456b-a93c-5668-884b-3621b4bbbc43", false));
        return descents.stream().flatMap(descent -> Stream.of(Arguments.of(descent, false), Arguments.of(descent, true)));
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
    void restore() {
        SecurityContextHolder.clearContext();
        authoredTrees(false);
    }

    /** The test-only flag of the task placement: true reads the authored trees, as before the rule. */
    private void authoredTrees(boolean authored) {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        ReflectionTestUtils.setField(target, "authoredTreesForTests", authored);
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("descents")
    void aLearnerDescendsInChatOneLevelPerStepIntoAChildUnit(Descent descent, boolean autoPilot) throws Exception {
        createLearner(descent.subject(), descent.jurisdiction(), descent.stage(), descent.course(), autoPilot);
        String unit = section(descent.viewId(), descent.path().getLast());
        Set<String> unitGoals = new LinkedHashSet<>(learnerService.resolveLearningPlanGoalIds(learnerId, descent.subject(), List.of(unit)));
        assertThat(unitGoals).as("goals of %s", unit).isNotEmpty();
        credit(unitGoals);
        newChat();
        assertThat(focusIds()).as("no stored focus before the descent").isEmpty();

        List<String> path = descent.path().stream().map(node -> section(descent.viewId(), node)).toList();
        for (int step = 0; step < path.size(); step++) {
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            List<List<String>> offered = offered(navigation);
            assertThat(offered).as("step %d of %s offers %s", step, descent, path.get(step)).contains(List.of(path.get(step)));
            // One level per step: no section below the next one is offered (where no learning material binds it).
            if (descent.onlyChildren()) {
                for (String deeper : path.subList(step + 1, path.size())) {
                    assertThat(offered).as("step %d of %s", step, descent).doesNotContain(List.of(deeper));
                }
            }
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", List.of(path.get(step))));
            assertThat(focusIds()).as("focus after step %d", step).containsExactly(path.get(step));
        }

        // The frontier lies inside the unit; entering it follows the unchanged rules of 22 November 2026.
        JsonNode context = read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
        List<String> frontier = learnable(context);
        String active = context.path("activeGoal").path("id").asText();
        assertThat(frontier.isEmpty() && active.isBlank()).as("%s offers something to learn", descent).isFalse();
        assertThat(frontier).as("frontier of %s", descent).allSatisfy(id -> assertThat(unitGoals).contains(id));
        if (!active.isBlank()) assertThat(unitGoals).as("active goal of %s", descent).contains(active);
        // The unit is introduced in the focused unit's context, or in the active goal's context once a goal is in progress.
        JsonNode introduction = context.path("focusedUnitContext").path("unitIntroduction");
        if (introduction.isMissingNode()) introduction = context.path("activeGoalContext").path("unitIntroduction");
        if (descent.opening() != null) {
            // Direct entry into a child opens its own orientation: it is the goal in progress or the one goal offered
            // (AutoPilot may start it; with nothing in progress the coach follows requiredAction setActiveGoal).
            if (!active.isBlank()) assertThat(active).isEqualTo(descent.opening());
            else assertThat(frontier).containsExactly(descent.opening());
            assertThat(introduction.path("orientationGoalId").asText()).isEqualTo(descent.opening());
        } else {
            // A unit without an opening offers its goals at once; no introduction names an orientation goal.
            assertThat(introduction.path("orientationGoalId").asText("")).isEmpty();
        }
        System.out.println("ChildUnitDescent: " + descent + ", AutoPilot " + autoPilot + ": " + path.size() + " steps, frontier "
                + frontier.size() + " of the unit's " + unitGoals.size() + " goals, active '" + active + "'");
    }

    /**
     * A child with one open target is offered; once the learner has passed all its targets it is not, while its siblings
     * stay. A child without a regular target for the learner is never offered. The child is the first one of Q1 without
     * a card deck (a deck counts by its cards, not by a stored result).
     */
    @Test
    void aChildIsOfferedWhileOneOfItsTargetsIsOpenAndNotOnceItIsComplete() throws Exception {
        createLearner(MATHEMATICS, "DE-BE", "SekII", "GK", false);
        String q1 = section(BERLIN, "math-layout-sekii-q1");
        learnerService.setPlannedGoals(learnerId, Set.of(q1));
        List<String> authored = authoredChildSections(BERLIN_FILE, "math-layout-sekii-q1").stream()
                .map(node -> section(BERLIN, node)).toList();

        Object projection = projection();
        Object service = AopTestUtils.getUltimateTargetObject(learnerService);
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, List<String>> targetsByChild = new LinkedHashMap<>();
        List<String> children = new ArrayList<>();
        List<String> withoutTarget = new ArrayList<>();
        for (String candidate : authored) {
            Set<String> atoms = ReflectionTestUtils.invokeMethod(service, "projectedAtomicTargetIds", List.of(candidate), projection);
            (atoms.isEmpty() ? withoutTarget : children).add(candidate);
            if (atoms.size() > 1 && atoms.stream().noneMatch(id -> CompletionProfileCompiler.isMemory(visible.get(id)))) {
                targetsByChild.put(candidate, List.copyOf(atoms));
            }
        }
        // Every child with a regular target is offered. "Vertiefung der Analysis" holds only goals of the Leistungskurs,
        // which a Grundkurs learner does not have: a section without a regular target is never offered.
        assertThat(withoutTarget).as("children of Q1 without a regular target in the Grundkurs")
                .containsExactly(section(BERLIN, "math-source-5ebfc509-0b4c-5c60-befb-2477eb24d4b5-sekii-q1"));
        assertThat(optionIds()).containsAll(children).doesNotContainAnyElementsOf(withoutTarget);
        assertThat(targetsByChild).as("a child of Q1 without a card deck").isNotEmpty();
        String child = targetsByChild.keySet().iterator().next();
        List<String> childTargets = targetsByChild.get(child);
        List<String> siblings = children.stream().filter(id -> !id.equals(child)).toList();
        pass(childTargets.subList(0, childTargets.size() - 1));
        assertThat(optionIds()).as("one target of %s is open", child).contains(child).containsAll(siblings);
        pass(List.of(childTargets.getLast()));
        assertThat(optionIds()).as("every target of %s is passed", child).doesNotContain(child).containsAll(siblings);
    }

    /** A section the task placement left without a goal is not offered; with the authored tree it holds its tasks and is. */
    @Test
    void anEmptiedSectionIsNeverOffered() throws Exception {
        createLearner(MATHEMATICS, "DE-BE", "SekII", "GK", false);
        String sekTwo = section(BERLIN, "sek-ii");
        String abitur = section(BERLIN, "math-layout-sekii-abitur");
        learnerService.setPlannedGoals(learnerId, Set.of(sekTwo));
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection(), "taskPlacements");
        assertThat(placements.get(BERLIN).emptiedSections()).containsKey("math-layout-sekii-abitur");
        assertThat(optionIds()).contains(section(BERLIN, "math-layout-sekii-q1")).doesNotContain(abitur);

        authoredTrees(true);
        assertThat(optionIds()).as("the authored tree, before the task placement").contains(abitur);
    }

    /**
     * With several stored foci every child comes once, the children of each focus in the order of the learner's tree; a
     * child already offered as a unit bound by a learning material (the children of the Hessian E.1) keeps that place.
     */
    @Test
    void severalFociOfferEachChildOnceInTheOrderOfTheTree() throws Exception {
        createLearner(MATHEMATICS, "DE-BE", "SekII", "GK", false);
        String q1 = section(BERLIN, "math-layout-sekii-q1");
        String q2 = section(BERLIN, "math-layout-sekii-q2");
        learnerService.setPlannedGoals(learnerId, new LinkedHashSet<>(List.of(q1, q2)));
        assertThat(focusIds()).containsExactlyInAnyOrder(q1, q2);
        List<String> options = optionIds();
        assertThat(options).doesNotHaveDuplicates();
        List<String> foci = learnerService.getPlannedGoals(learnerId);
        List<String> expected = new ArrayList<>();
        for (String focus : foci) {
            authoredChildSections(BERLIN_FILE, focus.substring(focus.lastIndexOf(':') + 1)).stream()
                    .map(node -> section(BERLIN, node)).filter(options::contains).forEach(expected::add);
        }
        assertThat(expected).as("children of %s", foci).hasSizeGreaterThan(10);
        assertThat(options.stream().filter(expected::contains).toList()).as("children in tree order").isEqualTo(expected);

        createLearner(PHYSICS, "DE-HE", "CrossStage", "GK", false);
        List<String> before = optionIds();
        learnerService.setPlannedGoals(learnerId, Set.of(section(HESSE_PHYSICS, "physics-e-phase")));
        List<String> phase = optionIds();
        assertThat(phase).doesNotHaveDuplicates().contains(section(HESSE_PHYSICS, "physics-e1-motion"),
                section(HESSE_PHYSICS, "physics-e2-newton-and-conservation"));
        // The units a learning material binds keep their order and come once, also where they are children of the focus.
        List<String> bound = before.stream().filter(id -> id.contains(":structure:physics-e")).toList();
        assertThat(bound).hasSizeGreaterThan(5);
        assertThat(phase).containsSubsequence(bound);
    }

    /** The read publishes the child units and changes nothing: no revision, focus, goal, entry or result is written. */
    @Test
    void readingTheChildUnitsWritesNothing() throws Exception {
        createLearner(MATHEMATICS, "DE-BE", "SekII", "GK", false);
        learnerService.setPlannedGoals(learnerId, Set.of(section(BERLIN, "math-layout-sekii-q1")));
        newChat();
        Learner before = learners.findById(learnerId).orElseThrow();
        long revision = before.getCoachStateRevision();
        List<String> focus = focusIds();
        int results = masteries.findByLearner_SkillpilotId(learnerId).size();
        JsonNode first = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        List<FrontierGoal> direct = learnerService.getScopeNavigationOptions(learnerId);
        JsonNode second = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());

        assertThat(offered(first)).contains(List.of(section(BERLIN, "analysis-basics-sekii-q1")));
        assertThat(direct).extracting(FrontierGoal::id).contains(section(BERLIN, "analysis-basics-sekii-q1"));
        assertThat(second).isEqualTo(first);
        Learner after = learners.findById(learnerId).orElseThrow();
        assertThat(after.getCoachStateRevision()).isEqualTo(revision);
        assertThat(after.getActiveGoalId()).isEqualTo(before.getActiveGoalId());
        assertThat(after.getPendingUnitEntry()).isEqualTo(before.getPendingUnitEntry());
        assertThat(after.getLearningState()).isEqualTo(before.getLearningState());
        assertThat(after.getPersonalCurriculum()).isEqualTo(before.getPersonalCurriculum());
        assertThat(focusIds()).isEqualTo(focus);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).hasSize(results);
    }

    private static String section(String viewId, String node) {
        return "composition:" + viewId + ":structure:" + node;
    }

    /** The structure children of a section in the authored view, in document order. */
    @SuppressWarnings("unchecked")
    private static List<String> authoredChildSections(String viewFile, String node) throws Exception {
        Map<String, Object> view = JSON.readValue(VIEWS.resolve(viewFile).toFile(), new TypeReference<>() {});
        List<Map<String, Object>> pending = new ArrayList<>((List<Map<String, Object>>) view.get("rootNodes"));
        while (!pending.isEmpty()) {
            Map<String, Object> current = pending.removeFirst();
            List<Map<String, Object>> children = current.get("children") instanceof List<?> list
                    ? (List<Map<String, Object>>) list : List.of();
            if ("structure".equals(current.get("kind")) && node.equals(current.get("id"))) {
                return children.stream().filter(child -> "structure".equals(child.get("kind")))
                        .map(child -> (String) child.get("id")).toList();
            }
            pending.addAll(children);
        }
        throw new AssertionError("no node " + node);
    }

    private List<String> optionIds() {
        return learnerService.getScopeNavigationOptions(learnerId).stream().map(FrontierGoal::id).toList();
    }

    private static List<List<String>> offered(JsonNode navigation) {
        List<List<String>> offered = new ArrayList<>();
        for (JsonNode option : navigation.path("navigationOptions")) {
            offered.add(StreamSupport.stream(option.path("goalIds").spliterator(), false).map(JsonNode::asText).toList());
        }
        return offered;
    }

    private static boolean isAtom(LearningGoal goal) {
        return goal != null && !"cluster".equals(goal.getType()) && (goal.getContains() == null || goal.getContains().isEmpty());
    }

    private void pass(List<String> goals) {
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(goals.stream().map(goal -> new Mastery(learner, goal, 1.0)).toList());
    }

    /**
     * Prior knowledge of a learner who arrives at the unit in order: every atomic goal of the learner outside the unit is
     * passed, except what builds on the unit (directly or transitively, a cluster counting for its atoms).
     */
    private void credit(Set<String> unit) {
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> after = new HashSet<>(unit);
        boolean grown = true;
        while (grown) {
            grown = false;
            for (LearningGoal goal : structural.values()) {
                if (after.contains(goal.getId()) || goal.getRequires() == null) continue;
                boolean buildsOn = goal.getRequires().stream().anyMatch(required -> after.contains(required)
                        || atoms(required, structural).stream().anyMatch(after::contains));
                if (buildsOn) grown |= after.add(goal.getId());
            }
        }
        pass(visible.values().stream().filter(ClaudeV1ChildUnitNavigationIntegrationTest::isAtom)
                .map(LearningGoal::getId).filter(id -> !after.contains(id)).toList());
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
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private void createLearner(String subject, String jurisdiction, String stage, String course, boolean autoPilot) throws Exception {
        learnerId = "child-unit-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "filterId", jurisdiction, "stage", stage)));
        if ("CrossStage".equals(stage)) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        config.put(subject, new LinkedHashMap<>(Map.of("selected", true, "filterId", course)));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        JsonNode pending = read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of()).path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private List<String> focusIds() {
        return plannedGoals.findByLearner_SkillpilotId(learnerId).stream().map(PlannedGoal::getGoalId).toList();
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

    private static List<String> learnable(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> !"memory".equals(entry.path("nodeKind").asText())).map(entry -> entry.path("id").asText()).toList();
    }
}
