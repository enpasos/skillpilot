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
    private static final String HESSE_MATHEMATICS = "de-he-gym-sekii-math-gk";
    private static final String BIOLOGY = "08a43a1b-d97e-522c-9dfa-c950a493364e";
    private static final String ENGLISH = "c8c84073-46ae-57ec-898a-882d08d7a72f";
    private static final String ITALIAN = "25c6b527-10d6-5d92-9d76-fab23585f29b";
    /** Mathematics in Hesse without a course: "Funktionsgrundlagen", which rule 2 leaves without a goal (package C). */
    private static final String MATH_FUNCTION_BASICS = "5c6b7342-0f67-4b4c-894d-fd83a6df64b3";

    /** A subject the learner gets without a view, so its catalog clusters are its units (package C, 3 December 2026). */
    record CatalogScope(String name, String subject, String jurisdiction, String stage) {
        @Override
        public String toString() {
            return name;
        }
    }

    static Stream<CatalogScope> catalogScopes() {
        return Stream.of(new CatalogScope("Biology Bavaria Sek II", BIOLOGY, "DE-BY", "SekII"),
                new CatalogScope("English Hesse Sek II", ENGLISH, "DE-HE", "SekII"),
                new CatalogScope("Mathematics Hesse Sek II without a course", MATHEMATICS, "DE-HE", "SekII"));
    }

    /** The catalog shapes of the reachability walk: Italian has no view at all and its root is its only unit. */
    static Stream<CatalogScope> reachScopes() {
        return Stream.of(new CatalogScope("Biology Bavaria Sek II", BIOLOGY, "DE-BY", "SekII"),
                new CatalogScope("English Hesse Sek II", ENGLISH, "DE-HE", "SekII"),
                new CatalogScope("Italian Bavaria Sek II", ITALIAN, "DE-BY", "SekII"),
                new CatalogScope("Mathematics Hesse without a stage", MATHEMATICS, "DE-HE", null));
    }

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
            // (AutoPilot may start it; with nothing in progress the coach starts it with set_skillpilot_active_goal, the goal
            // AutoPilot chose where it is on).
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
     * stay. The child is the first one of Q1 without a card deck (a deck counts by its cards, not by a stored result).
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
        // Every child with a regular target is offered. Since the Grundkurs teaches the product rule (24 December 2026),
        // "Vertiefung der Analysis" holds one as well.
        assertThat(withoutTarget).as("children of Q1 without a regular target in the Grundkurs").isEmpty();
        assertThat(optionIds()).containsAll(children);
        assertThat(targetsByChild).as("a child of Q1 without a card deck").isNotEmpty();
        String child = targetsByChild.keySet().iterator().next();
        List<String> childTargets = targetsByChild.get(child);
        List<String> siblings = children.stream().filter(id -> !id.equals(child)).toList();
        pass(childTargets.subList(0, childTargets.size() - 1));
        assertThat(optionIds()).as("one target of %s is open", child).contains(child).containsAll(siblings);
        assertThat(topicIds()).contains(child).containsAll(siblings);
        pass(List.of(childTargets.getLast()));
        assertThat(optionIds()).as("every target of %s is passed", child).doesNotContain(child).containsAll(siblings);
        assertThat(topicIds()).doesNotContain(child).containsAll(siblings);
    }

    /**
     * A child without a regular target for the learner is never offered. In Hesse the section on Taylor polynomials of
     * E.7 holds only goals of the Leistungskurs; the Grundkurs gets its siblings on sequences and series.
     */
    @Test
    void aChildWithoutATargetForTheCourseIsNeverOffered() throws Exception {
        createLearner(MATHEMATICS, "DE-HE", "SekII", "GK", false);
        learnerService.setPlannedGoals(learnerId, Set.of(section(HESSE_MATHEMATICS, "he-upper-0-e-7")));
        assertThat(authoredChildSections("mathematik/de-he-sekii-gk.view.json", "he-upper-0-e-7")).containsExactly(
                "he-upper-0-e-7-sequences", "he-upper-0-e-7-series", "he-upper-0-e-7-taylor-polynomials");
        assertThat(optionIds()).contains(section(HESSE_MATHEMATICS, "he-upper-0-e-7-sequences"),
                        section(HESSE_MATHEMATICS, "he-upper-0-e-7-series"))
                .doesNotContain(section(HESSE_MATHEMATICS, "he-upper-0-e-7-taylor-polynomials"));
    }

    /**
     * A section the task placement left without a goal is not offered from the section above it; with the authored tree
     * it holds its tasks and is. In Berlin it is the E-phase task "Prüfungsaufgabe zu zusammengesetzten trigonometrischen
     * Funktionen", whose task moved into its unit (since package C the Abitur tasks, which examine only the subject's
     * opening, stay where they are).
     */
    @Test
    void anEmptiedSectionIsNeverOffered() throws Exception {
        createLearner(MATHEMATICS, "DE-BE", "SekII", "GK", false);
        String emptiedNode = "math-v7-assessment-under-sek-ii-sekii-e-subject-content-d7290a35-dc08-588b-86d5-0cc725355b64";
        String emptied = section(BERLIN, emptiedNode);
        String ePhase = section(BERLIN, "math-layout-sekii-e");
        learnerService.setPlannedGoals(learnerId, Set.of(ePhase));
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection(), "taskPlacements");
        assertThat(placements.get(BERLIN).emptiedSections()).containsEntry(emptiedNode, "math-layout-sekii-e");
        List<String> siblings = authoredChildSections(BERLIN_FILE, "math-layout-sekii-e").stream()
                .map(node -> section(BERLIN, node)).toList();
        assertThat(siblings).contains(emptied);
        List<String> options = optionIds();
        assertThat(options.stream().filter(siblings::contains).toList()).as("child sections of the E phase").isNotEmpty();
        assertThat(options).doesNotContain(emptied);
        learnerService.setPlannedGoals(learnerId, Set.of(section(BERLIN, "sek-ii")));
        assertThat(optionIds()).as("from Sek II").contains(ePhase).doesNotContain(emptied);

        authoredTrees(true);
        learnerService.setPlannedGoals(learnerId, Set.of(ePhase));
        assertThat(optionIds()).as("the authored tree, before the task placement").contains(emptied);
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

    /**
     * A learner who names a topic finds it wherever the focus is (2 January 2027): the same read also publishes the units
     * further below as {@code focusTopics}, the nested outline of the course with no unit twice, and the focus write accepts
     * one of them directly. An atomic goal is never a topic.
     */
    @Test
    void aNamedTopicIsPublishedFromAnyFocusAndAcceptedByTheFocusWrite() throws Exception {
        createLearner(MATHEMATICS, "DE-BE", "SekII", "GK", false);
        String q1 = section(BERLIN, "math-layout-sekii-q1");
        String topic = section(BERLIN, "analysis-basics-sekii-q1");
        for (String focus : List.of(section(BERLIN, "math-layout-sekii-q2"), q1)) {
            learnerService.setPlannedGoals(learnerId, Set.of(focus));
            newChat();
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            List<List<String>> topics = new ArrayList<>();
            List<JsonNode> pending = new ArrayList<>();
            navigation.path("focusTopics").forEach(pending::add);
            assertThat(pending).isNotEmpty().allSatisfy(root -> assertThat(root.has("goalIds")).isFalse());
            while (!pending.isEmpty()) {
                JsonNode entry = pending.removeFirst();
                assertThat(entry.path("title").asText()).isNotBlank();
                if (entry.has("goalIds")) {
                    topics.add(StreamSupport.stream(entry.path("goalIds").spliterator(), false).map(JsonNode::asText).toList());
                }
                entry.path("topics").forEach(pending::add);
            }
            int length = navigation.path("focusTopics").toString().length();
            System.out.println("FocusTopics: " + topics.size() + " topics, " + length + " characters");
            assertThat(length).as("the outline stays short enough for one answer").isLessThan(40_000);
            assertThat(topics).doesNotHaveDuplicates().contains(List.of(topic));
            assertThat(navigation.path("instruction").asText()).contains("focusTopics");
            assertThat(offered(navigation).contains(List.of(topic))).isEqualTo(focus.equals(q1));
            if (focus.equals(q1)) continue;
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", List.of(topic)));
            assertThat(focusIds()).containsExactly(topic);
        }
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        assertThat(topicIds()).isNotEmpty().allSatisfy(id -> assertThat(isAtom(visible.get(id))).isFalse());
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

    /**
     * A catalog focus (package C) is navigated as a view focus, one level per step (4 December 2026): its child options
     * are the child units of the learner's placed catalog tree, a child with exactly the focus's targets standing for its
     * own children. Each is offered and the focus write accepts it as offered. No unit further below is offered (no
     * grandchild), and no sibling: every catalog option is the focus's child or one of its ancestors. A cluster of that
     * tree that is no unit (rule 2 or the task rule left it without a goal, so it is not shown) and a cluster whose place
     * in the focus rule 2 dropped are not offered from it, no option names a cluster of a subject the learner did not
     * select, and no option comes twice.
     */
    @ParameterizedTest(name = "{0}")
    @MethodSource("catalogScopes")
    void aCatalogFocusOffersTheChildUnitsOfTheLearnersCatalogTree(CatalogScope scope) throws Exception {
        createLearner(scope.subject(), scope.jurisdiction(), scope.stage(), null, false);
        Object projection = projection();
        assertThat((Set<String>) invoke(projection, "catalogUnitLandscapeIds")).as("%s has no view", scope).contains(scope.subject());
        Object trees = invoke(projection, "catalogTrees");
        Object declared = invoke(projection, "declaredUnits");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Map<String, String> parents = invoke(trees, "parents");
        Map<String, String> landscapes = invoke(trees, "landscapes");
        String root = landscapes.entrySet().stream().filter(entry -> scope.subject().equals(entry.getValue()))
                .map(Map.Entry::getKey).filter(id -> !parents.containsKey(id) && treeCluster(trees, id)).findFirst().orElseThrow();

        // The root, then the first two units in tree order with at least two child units.
        List<String> foci = new ArrayList<>(List.of(root));
        List<String> pending = new ArrayList<>(treeChildren(trees, root));
        while (!pending.isEmpty() && foci.size() < 3) {
            String next = pending.removeFirst();
            if (!treeCluster(trees, next) || !unit(declared, next)) continue;
            if (treeChildren(trees, next).stream().filter(child -> unit(declared, child)).count() >= 2) foci.add(next);
            pending.addAll(treeChildren(trees, next));
        }
        assertThat(foci).as("units with child units in %s", scope).hasSizeGreaterThan(1);
        for (String focus : foci) {
            List<String> childUnits = childUnits(trees, declared, focus);
            List<String> below = descendants(trees, focus).stream().filter(id -> unit(declared, id) && !childUnits.contains(id)).toList();
            List<String> notShown = treeChildren(trees, focus).stream()
                    .filter(child -> treeCluster(trees, child) && !unit(declared, child)).toList();
            LearningGoal goal = structural.get(focus);
            List<String> droppedPlaces = (goal == null || goal.getContains() == null ? List.<String>of() : goal.getContains())
                    .stream().filter(child -> treeCluster(trees, child) && !treeChildren(trees, focus).contains(child)
                            && !unit(declared, child)).toList();
            Set<String> ancestors = new LinkedHashSet<>();
            for (String at = parents.get(focus); at != null && ancestors.add(at); at = parents.get(at)) { }
            learnerService.setPlannedGoals(learnerId, Set.of(focus));
            newChat();
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            List<List<String>> offered = offered(navigation);
            List<String> ids = offered.stream().flatMap(List::stream).toList();
            assertThat(offered).as("no option twice from %s", focus).doesNotHaveDuplicates();
            for (String child : childUnits) assertThat(offered).as("child unit %s of %s", child, focus).contains(List.of(child));
            // One level per step: no unit below a child unit is offered at the focus (the flat list offered them all).
            assertThat(ids.stream().filter(below::contains).toList()).as("units below the child units of %s", focus).isEmpty();
            assertThat(ids.stream().filter(id -> scope.subject().equals(landscapes.get(id)) && !childUnits.contains(id)
                    && !ancestors.contains(id)).toList()).as("catalog options of %s that are no child and no ancestor", focus).isEmpty();
            assertThat(ids.stream().filter(id -> notShown.contains(id) || droppedPlaces.contains(id)).toList())
                    .as("not shown below %s, or a place rule 2 dropped", focus).isEmpty();
            // Every catalog option belongs to the selected subject: a subject that only supplies preparations has no units.
            assertThat(ids.stream().filter(id -> !id.startsWith("composition:") && landscapes.containsKey(id))
                    .map(landscapes::get).distinct().toList()).as("subjects of the options from %s", focus)
                    .allSatisfy(landscape -> assertThat(landscape).isEqualTo(scope.subject()));
            assertThat(ids.stream().filter(id -> !id.startsWith("composition:") && !landscapes.containsKey(id)
                    && !ROOT.equals(id) && structural.containsKey(id)).toList()).as("catalog options outside the trees").isEmpty();
            // Offer and write agree: the focus write accepts every child option as published.
            for (String child : childUnits) {
                learnerService.setPlannedGoals(learnerId, Set.of(focus));
                JsonNode fresh = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
                assertThat(offered(fresh)).contains(List.of(child));
                write(ClaudeV1Contract.TOOL_SET_FOCUS, fresh, Map.of("goalIds", List.of(child)));
                assertThat(focusIds()).as("focus after writing %s", child).containsExactly(child);
            }
            System.out.println("CatalogChildOptions: " + scope + ", focus " + focus + " (" + (goal == null ? "?" : goal.getTitle())
                    + "): " + offered.size() + " options, " + childUnits.size() + " child units offered and written, "
                    + below.size() + " units further below, " + notShown.size() + " not shown and " + droppedPlaces.size()
                    + " dropped places not offered");
        }
    }

    /**
     * Reachability in chat (4 December 2026): with one unit passed completely, every unit of the subject's catalog tree
     * that holds a regular target the learner has not passed is reached from the root by choosing an offered child at
     * every step, each with {@code set_skillpilot_focus} as offered, and no other unit is (no unit lost, the passed one
     * not offered). A learner who has chosen no focus reads the overview root, which holds exactly the subject root's
     * targets and stands for it: the root's child units are offered there. From every unit the root and the nearest
     * ancestor that adds an open target are offered (no dead end), and from a deepest unit reached the learner returns to
     * the root by accepting offered broader options only. A unit with exactly the targets of a reached unit only wraps
     * them and counts as reached with it.
     */
    @ParameterizedTest(name = "{0}")
    @MethodSource("reachScopes")
    void everyOpenCatalogUnitIsReachedFromTheRootOneLevelPerStep(CatalogScope scope) throws Exception {
        createLearner(scope.subject(), scope.jurisdiction(), scope.stage(), null, false);
        Object projection = projection();
        assertThat((Set<String>) invoke(projection, "catalogUnitLandscapeIds")).as("%s has no view", scope).contains(scope.subject());
        Object trees = invoke(projection, "catalogTrees");
        Object declared = invoke(projection, "declaredUnits");
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, String> parents = invoke(trees, "parents");
        Map<String, String> landscapes = invoke(trees, "landscapes");
        String root = landscapes.keySet().stream().filter(id -> scope.subject().equals(landscapes.get(id)) && !parents.containsKey(id))
                .filter(id -> treeCluster(trees, id)).findFirst().orElseThrow();
        List<String> units = new ArrayList<>(List.of(root));
        units.addAll(descendants(trees, root).stream().filter(id -> treeCluster(trees, id) && unit(declared, id)).toList());
        String passed = units.stream().filter(id -> parents.get(id) != null && unit(declared, parents.get(id))
                        && !unitAtoms(declared, id).equals(unitAtoms(declared, parents.get(id)))
                        && unitAtoms(declared, id).stream().noneMatch(atom -> CompletionProfileCompiler.isMemory(visible.get(atom))))
                .findFirst().orElse(null);
        if (passed != null) pass(List.copyOf(unitAtoms(declared, passed)));
        Object service = AopTestUtils.getUltimateTargetObject(learnerService);
        Map<String, Double> effective = ReflectionTestUtils.invokeMethod(service, "computeEffectiveMastery", visible,
                learnerService.getMastery(learnerId));
        java.util.function.Predicate<String> openAtom = atom -> effective.getOrDefault(atom, 0.0) < Mastery.LEGACY_MASTERED_THRESHOLD;
        Set<String> open = new LinkedHashSet<>(units.stream().filter(id -> unitAtoms(declared, id).stream().anyMatch(openAtom)).toList());

        // The learner has chosen no focus: the overview root stands for the subject's root.
        newChat();
        assertThat(focusIds()).isEmpty();
        List<List<String>> start = offered(read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()));
        List<String> rootChildren = childUnits(trees, declared, root).stream().filter(open::contains).toList();
        for (String child : rootChildren) assertThat(start).as("child unit %s of the root without a focus", child).contains(List.of(child));
        assertThat(start.stream().flatMap(List::stream).filter(id -> units.contains(id) && !rootChildren.contains(id) && !root.equals(id))
                .toList()).as("units below the root's child units without a focus").isEmpty();

        // Breadth first from the root: a unit is entered from its parent's offer, one level per step.
        Map<String, String> enteredFrom = new LinkedHashMap<>();
        enteredFrom.put(root, null);
        List<String> pending = new ArrayList<>(List.of(root));
        int longest = 0;
        while (!pending.isEmpty()) {
            String unit = pending.removeFirst();
            String from = enteredFrom.get(unit);
            if (from == null) {
                learnerService.setPlannedGoals(learnerId, Set.of(unit));
            } else {
                learnerService.setPlannedGoals(learnerId, Set.of(from));
                write(ClaudeV1Contract.TOOL_SET_FOCUS, currentVersion(), Map.of("goalIds", List.of(unit)));
                assertThat(focusIds()).as("focus after choosing %s in %s", unit, from).containsExactly(unit);
            }
            List<List<String>> offered = offered(read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()));
            longest = Math.max(longest, offered.size());
            Set<String> atoms = unitAtoms(declared, unit);
            if (!unit.equals(root) && !unitAtoms(declared, root).equals(atoms)) {
                assertThat(offered).as("the root from %s", unit).contains(List.of(root));
            }
            String up = null;
            for (String at = parents.get(unit); at != null && up == null; at = parents.get(at)) {
                if (unitAtoms(declared, at).stream().anyMatch(atom -> !atoms.contains(atom) && openAtom.test(atom))) up = at;
            }
            if (up != null) assertThat(offered).as("the nearest broader unit %s from %s", up, unit).contains(List.of(up));
            Set<String> below = descendants(trees, unit);
            for (List<String> option : offered) {
                if (option.size() != 1 || !below.contains(option.getFirst()) || enteredFrom.containsKey(option.getFirst())) continue;
                enteredFrom.put(option.getFirst(), unit);
                pending.add(option.getFirst());
            }
        }
        Set<Set<String>> reachedScopes = new HashSet<>();
        enteredFrom.keySet().forEach(id -> reachedScopes.add(unitAtoms(declared, id)));
        List<String> wrappers = open.stream().filter(id -> !enteredFrom.containsKey(id) && reachedScopes.contains(unitAtoms(declared, id))).toList();
        assertThat(open.stream().filter(id -> !enteredFrom.containsKey(id) && !wrappers.contains(id)).toList())
                .as("open units of %s not reached", scope).isEmpty();
        assertThat(enteredFrom.keySet()).as("reached units of %s", scope).allSatisfy(id -> assertThat(open).contains(id));
        if (passed != null) assertThat(enteredFrom).as("the passed unit").doesNotContainKey(passed);

        // The way back: from a deepest unit reached, the learner returns to the root by accepting offered broader
        // options only (the write refuses a unit that was not offered), each time the nearest ancestor offered.
        String deepest = enteredFrom.keySet().stream()
                .max(java.util.Comparator.comparingInt(id -> treeAncestors(parents, id).size())).orElseThrow();
        List<String> wayBack = new ArrayList<>(List.of(deepest));
        learnerService.setPlannedGoals(learnerId, Set.of(deepest));
        for (String at = deepest; !at.equals(root); ) {
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            List<List<String>> offered = offered(navigation);
            String next = treeAncestors(parents, at).stream().filter(id -> offered.contains(List.of(id))).findFirst().orElse(null);
            assertThat(next).as("a broader option offered at %s on the way back %s; offered %s", at, wayBack, offered).isNotNull();
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", List.of(next)));
            assertThat(focusIds()).as("focus after going back to %s", next).containsExactly(next);
            wayBack.add(next);
            at = next;
        }

        // Report only (the write is unchanged): does the focus write accept a unit that is not offered at this step?
        String deeper = units.stream().filter(id -> open.contains(id) && parents.get(id) != null && !root.equals(parents.get(id))
                && !rootChildren.contains(id)).findFirst().orElse(null);
        String unofferedWrite = "none below the root's children";
        if (deeper != null) {
            learnerService.setPlannedGoals(learnerId, Set.of(root));
            assertThat(optionIds()).doesNotContain(deeper);
            unofferedWrite = (accepted(ClaudeV1Contract.TOOL_SET_FOCUS, Map.of("goalIds", List.of(deeper))) ? "accepted" : "refused")
                    + " for " + deeper + ", focus now " + focusIds();
        }
        System.out.println("CatalogReach: " + scope + ": " + units.size() + " units, " + open.size() + " open, " + enteredFrom.size()
                + " reached one level per step, " + wrappers.size() + " only wrapping a reached unit, passed "
                + passed + ", longest list " + longest + ", root without a focus " + start.size()
                + " options, way back from a deepest unit in " + (wayBack.size() - 1) + " steps (depth "
                + treeAncestors(parents, deepest).size() + "); write of a unit not offered from the root: " + unofferedWrite);
    }

    /**
     * A catalog cluster the task rule or rule 2 left without a goal (an exercise collection such as "Übungen Q3" whose
     * tasks moved into their units, or "Funktionsgrundlagen") is never offered: not from the subject's root, not from
     * its parent, and not as a stored focus, which reads as the nearest shown cluster above.
     */
    @ParameterizedTest(name = "{0}")
    @MethodSource("catalogScopes")
    void anEmptiedCatalogClusterIsNeverOffered(CatalogScope scope) throws Exception {
        createLearner(scope.subject(), scope.jurisdiction(), scope.stage(), null, false);
        Object projection = projection();
        Object service = AopTestUtils.getUltimateTargetObject(learnerService);
        Object trees = invoke(projection, "catalogTrees");
        Map<String, String> parents = invoke(trees, "parents");
        Map<String, String> landscapes = invoke(trees, "landscapes");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        List<String> emptied = landscapes.keySet().stream().filter(id -> scope.subject().equals(landscapes.get(id)))
                .filter(id -> ReflectionTestUtils.invokeMethod(service, "emptiedBy", id, projection) != null).sorted().toList();
        List<String> titles = emptied.stream().map(id -> structural.get(id).getTitle()).toList();
        System.out.println("CatalogEmptied: " + scope + ": " + emptied.size() + " clusters left without a goal " + titles);
        assertThat(emptied).as("clusters left without a goal in %s", scope).isNotEmpty();
        if (BIOLOGY.equals(scope.subject())) assertThat(titles).as("an exercise collection").anySatisfy(t -> assertThat(t).startsWith("Übungen"));
        if (MATHEMATICS.equals(scope.subject())) assertThat(emptied).contains(MATH_FUNCTION_BASICS);

        String root = landscapes.keySet().stream().filter(id -> scope.subject().equals(landscapes.get(id)) && !parents.containsKey(id))
                .filter(id -> treeCluster(trees, id)).findFirst().orElseThrow();
        learnerService.setPlannedGoals(learnerId, Set.of(root));
        assertThat(optionIds()).as("from the root of %s", scope).doesNotContainAnyElementsOf(emptied);
        for (String parent : emptied.stream().map(parents::get).filter(id -> id != null && !emptied.contains(id)).distinct().limit(3).toList()) {
            learnerService.setPlannedGoals(learnerId, Set.of(parent));
            assertThat(optionIds()).as("from %s", parent).doesNotContainAnyElementsOf(emptied);
        }
        Learner learner = learners.findById(learnerId).orElseThrow();
        plannedGoals.deleteAll(plannedGoals.findByLearner_SkillpilotId(learnerId));
        plannedGoals.saveAndFlush(new PlannedGoal(learner, emptied.getFirst()));
        assertThat(optionIds()).as("from a stored focus on %s", emptied.getFirst()).doesNotContainAnyElementsOf(emptied);
        assertThat(focusIds()).as("the stored focus stays").containsExactly(emptied.getFirst());
    }

    private static List<String> treeChildren(Object trees, String id) {
        Map<String, List<String>> children = invoke(trees, "children");
        return children.getOrDefault(id, List.of());
    }

    /**
     * The child units of a cluster in the learner's catalog tree, in tree order, for a learner who has passed nothing: a
     * child unit with exactly the cluster's targets only wraps them and stands for its own child units.
     */
    private static List<String> childUnits(Object trees, Object declared, String id) {
        Set<String> atoms = unitAtoms(declared, id);
        List<String> result = new ArrayList<>();
        for (String child : treeChildren(trees, id)) {
            if (!treeCluster(trees, child) || !unit(declared, child)) continue;
            if (unitAtoms(declared, child).equals(atoms)) result.addAll(childUnits(trees, declared, child));
            else result.add(child);
        }
        return result;
    }

    /** The clusters above a node in the learner's catalog tree, the nearest first. */
    private static List<String> treeAncestors(Map<String, String> parents, String id) {
        List<String> result = new ArrayList<>();
        for (String at = parents.get(id); at != null && !result.contains(at); at = parents.get(at)) result.add(at);
        return result;
    }

    private static Set<String> descendants(Object trees, String id) {
        return ReflectionTestUtils.invokeMethod(trees, "descendants", id);
    }

    private static Set<String> unitAtoms(Object declared, String id) {
        Object unit = ReflectionTestUtils.invokeMethod(declared, "focus", id);
        return unit == null ? Set.of() : invoke(unit, "atoms");
    }

    private static boolean treeCluster(Object trees, String id) {
        return Boolean.TRUE.equals(ReflectionTestUtils.invokeMethod(trees, "cluster", id));
    }

    private static boolean unit(Object declared, String id) {
        return ReflectionTestUtils.invokeMethod(declared, "focus", id) != null;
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

    private List<String> topicIds() {
        List<String> ids = new ArrayList<>();
        List<LearnerService.FocusTopic> pending = new ArrayList<>(learnerService.getFocusTopics(learnerId));
        while (!pending.isEmpty()) {
            LearnerService.FocusTopic topic = pending.removeFirst();
            ids.add(topic.goal().id());
            pending.addAll(topic.topics());
        }
        return ids;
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
        Map<String, Object> root = new LinkedHashMap<>(Map.of("selected", true, "filterId", jurisdiction));
        if (stage != null) root.put("stage", stage);
        config.put(ROOT, root);
        if ("CrossStage".equals(stage)) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (course != null) entry.put("filterId", course);
        config.put(subject, entry);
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

    /** The state version a write expects now, read from the learner (the navigation read reports the same). */
    private JsonNode currentVersion() {
        return mapper.createObjectNode().put("stateVersion", learners.findById(learnerId).orElseThrow().getCoachStateRevision());
    }

    /** Whether a write at the current state version is accepted (no tool error). */
    private boolean accepted(String name, Map<String, ?> extra) {
        Map<String, Object> request = new LinkedHashMap<>(extra);
        request.put("expectedStateVersion", learners.findById(learnerId).orElseThrow().getCoachStateRevision());
        request.put("clientRequestId", UUID.randomUUID().toString());
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return !tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request)).isError();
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
