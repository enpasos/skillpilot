package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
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
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Walkthroughs in coach chat on the real catalog for the rule of 3 December 2026 (every section of a view is a learning
 * unit of the view's course), with AutoPilot off and on. A learner who has passed everything outside one section, except
 * what builds on it, learns that section in chat only. The coach focuses the section with the published navigation
 * options (since 3 December 2026 they offer the child units of the focus). A section whose learning material binds an
 * opening (a child of the Hessian Physics unit E.2) starts at that opening; a section without one (Mathematics Q1 in
 * Berlin, the Bavarian Chemistry Sek I section, a Bavarian Physics section, a Bavarian cross-stage Mathematics section)
 * offers its goals at once: nothing waits for an opening. A merged Grundkurs and Leistungskurs learner and a cross-stage
 * learner are among them. The focus stays the section's own id, {@code composition:<view>:structure:<node>}.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:section-unit-walkthrough;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
class ClaudeV1SectionUnitWalkthroughIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String CHEMISTRY = "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0";
    private static final Path VIEWS = Path.of("../curricula/DE/Gymnasium/composition-views");
    private static final ObjectMapper JSON = new ObjectMapper();

    /** One walkthrough: the learner's scope, the authored view that names the section, and the section's opening (null: none). */
    record Walk(String name, String subject, String jurisdiction, String stage, String course, String viewFile, String node,
            String opening) {
        @Override
        public String toString() {
            return name;
        }
    }

    static Stream<Arguments> walks() {
        List<Walk> walks = List.of(
                // A unit with an opening: the learning material of E.2 binds it; the Hessian view is cross-stage.
                new Walk("Hessian Physics E.2 inertia", PHYSICS, "DE-HE", "CrossStage", "GK", "physik/de-he-gk.view.json",
                        "physics-e2-inertia", "a470456b-a93c-5668-884b-3621b4bbbc43"),
                // Units without an opening.
                new Walk("Berlin Mathematics Q1", MATHEMATICS, "DE-BE", "SekII", "GK", "mathematik/de-be-sekii-gk.view.json",
                        "math-layout-sekii-q1", null),
                new Walk("Bavarian Chemistry Sek I", CHEMISTRY, "DE-BY", "SekI", null, "chemie/de-by-seki.view.json",
                        "chemistry-seki", null),
                new Walk("Bavarian Physics Ph8.2", PHYSICS, "DE-BY", "SekI", null, "physik/de-by-seki.view.json",
                        "physics-by-ph8-2", null),
                // A merged Grundkurs and Leistungskurs learner, in a unit with an opening.
                new Walk("Hessian Physics GK+LK E.2 force", PHYSICS, "DE-HE", "CrossStage", "GK+LK", "physik/de-he-gk.view.json",
                        "physics-e2-force-mass-acceleration", "7d956a48-cc3f-5edb-80ad-f717d4fdb961"),
                // A cross-stage learner in a lower-stage section of a Bavarian view.
                new Walk("Bavarian cross-stage Mathematics year 5", MATHEMATICS, "DE-BY", "CrossStage", "GK",
                        "mathematik/de-by-gk.view.json",
                        "gk-sek-i-j5-weitere-kompetenzen-seki-j5-subject-content-ca834a7d-5a66-4876-b24c-143b1464d937", null));
        // An optional pattern narrows a local run to some walks; CI leaves it unset.
        String only = System.getenv().getOrDefault("SKILLPILOT_SECTION_WALK_ONLY", ".*");
        return walks.stream().filter(walk -> walk.name().matches(only))
                .flatMap(walk -> Stream.of(Arguments.of(walk, false), Arguments.of(walk, true)));
    }

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired LearnerService learnerService;
    @Autowired com.skillpilot.backend.service.CompositionViewService compositionViews;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("walks")
    void aSectionIsLearnedInChatWithItsOpeningOrWithoutOne(Walk walk, boolean autoPilot) throws Exception {
        List<String> chain = chain(walk);
        createLearner(walk, autoPilot);
        Set<String> sectionGoals = sectionGoals(walk);
        assertThat(sectionGoals).as("goals of %s", walk.node()).isNotEmpty();
        // The goals of the section in the learner's resolved view; prior knowledge is everything else except what builds on them.
        Set<String> placed = placedUnder(walk);
        placed.removeIf(id -> !sectionGoals.contains(id));
        assertThat(placed).as("goals placed under %s", walk.node()).isNotEmpty();
        credit(walk.subject(), placed);
        newChat();

        // With AutoPilot on, the start of the chat has nothing in progress: the coach context marks the frontier goal
        // AutoPilot chose, with its guidance (4 December 2026). No fallback: a missing mark fails here, before the
        // focus write, which starts a goal itself.
        if (autoPilot) {
            JsonNode start = context();
            assertThat(activeId(start)).as("nothing in progress at the start").isBlank();
            assertThat(frontierIds(start)).as("goals on offer at the start").isNotEmpty();
            String startChoice = autopilotChoice(start);
            if (startChoice == null) dump(walk, autoPilot, -1, start);
            assertThat(startChoice).as("AutoPilot's choice is marked at the start").isNotNull().isIn(frontierIds(start));
            assertThat(start.path("learningPlanToday").path("guidance").path("state").asText()).isEqualTo("autopilotChoice");
        }

        // The coach enters the section through the published navigation options, which offer the child units of the
        // focus since 3 December 2026: every section is reached in chat, the ones without an opening included.
        boolean focused = descend(chain);
        assertThat(focused).as("%s is reached through navigation", walk.node()).isTrue();
        assertThat(focusIds()).as("stored focus").anySatisfy(id -> assertThat(id).endsWith(":structure:" + walk.node()));
        assertThat(focusIds()).allSatisfy(id -> assertThat(id).startsWith("composition:"));

        List<String> learned = new ArrayList<>();
        JsonNode first = null;
        for (int step = 0; step < 3; step++) {
            JsonNode context = context();
            if (first == null) first = context;
            String active = activeId(context);
            List<String> frontier = frontierIds(context);
            if (active.isBlank() && frontier.isEmpty()) {
                dump(walk, autoPilot, step, context);
                diagnose(walk, autoPilot, placed);
            }
            assertThat(active.isBlank() && frontier.isEmpty()).as("step %d offers something to learn (context in build/section-walk)", step)
                    .isFalse();
            // With AutoPilot on the backend starts the successor of every passed goal; a context without a goal in
            // progress marks the frontier goal AutoPilot chose (autopilotChoice), which the coach starts (4 December 2026).
            if (autoPilot && step > 0) assertThat(active).as("AutoPilot starts the next goal after step %d", step - 1).isNotBlank();
            // A card deck is practised in its own card step, not passed here: the coach then starts the next goal on offer.
            // The coach takes the goal AutoPilot started or chose; otherwise the learner names one of the section's goals on offer.
            List<String> learnable = learnable(context).stream().filter(placed::contains).toList();
            String chosen = autopilotChoice(context);
            // No fallback: with AutoPilot on and nothing in progress the context must carry the backend's choice.
            if (autoPilot && active.isBlank()) {
                if (chosen == null) dump(walk, autoPilot, step, context);
                assertThat(chosen).as("step %d: AutoPilot's choice is marked when no goal is in progress", step).isNotNull();
            }
            String goal = !active.isBlank() && autoPilot ? active : placed.contains(active) ? active
                    : autoPilot ? chosen : learnable.isEmpty() ? null : learnable.getFirst();
            if (goal == null) dump(walk, autoPilot, step, context);
            assertThat(goal).as("step %d offers a goal of the section to learn in chat", step).isNotNull();
            complete(activate(context, goal));
            learned.add(goal);
        }
        // The section's goals come first; AutoPilot may continue with a goal that builds on the section.
        assertThat(learned.getFirst()).as("first goal learned in %s", walk).isIn(placed);
        assertThat(learned).as("learned in %s", walk).allSatisfy(goal -> assertThat(placed.contains(goal) || lastAfter.contains(goal)).isTrue());
        if (!autoPilot) assertThat(learned).as("learned in %s", walk).allSatisfy(goal -> assertThat(placed).contains(goal));
        System.out.println("SectionWalk: " + walk.name() + ", AutoPilot " + autoPilot + ": focused through navigation " + focused
                + ", first context active '" + activeId(first) + "' frontier " + frontierIds(first).stream().filter(placed::contains).count()
                + " of the section's " + placed.size() + " goals, learned " + learned);
        JsonNode introduction = first.path("focusedUnitContext").path("unitIntroduction");
        if (introduction.isMissingNode()) introduction = first.path("activeGoalContext").path("unitIntroduction");
        if (walk.opening() != null) {
            // The opening comes first; the coach introduces the unit with it.
            // AutoPilot starts it; without AutoPilot it is the one goal offered, which the coach starts in chat.
            assertThat(learned.getFirst()).isEqualTo(walk.opening());
            if (autoPilot) assertThat(activeId(first)).isEqualTo(walk.opening());
            else assertThat(frontierIds(first).stream().filter(placed::contains).toList()).containsExactly(walk.opening());
            assertThat(introduction.path("orientationGoalId").asText()).isEqualTo(walk.opening());
        } else {
            // Nothing waits for an opening that does not exist: the first goal is one of the section's own goals,
            // and no introduction names an orientation goal.
            assertThat(introduction.path("orientationGoalId").asText("")).isEmpty();
            assertThat(learned).doesNotHaveDuplicates();
        }
    }

    private static final String MEASUREMENT_OPENING = "156708d0-605f-5f94-8996-8ffa96e3ad13";
    private static final String CART_OPENING = "d848a3f7-b4a8-51f4-8488-709ed645a82e";
    private static final Set<String> CART_CARDS = Set.of("physics_e_cov_008", "physics_e1_ts_diagram_reading",
            "physics_motion_signed_area", "physics_motion_velocity_triangle");

    private static final String MECHANICS_DECK = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
    private static final String DIAGRAM_CARD = "physics_e1_ts_diagram_reading";
    private static final Set<String> YEAR_NINE_CARDS = Set.of("physics_e_cov_008", "physics_motion_signed_area",
            "physics_motion_velocity_triangle");

    static Stream<Arguments> cartCourses() {
        return Stream.of(
                new Walk("SL 7", PHYSICS, "DE-SL", "SekI", null, "physik/de-sl-seki.view.json",
                        "physics-motion-measurement", MEASUREMENT_OPENING),
                new Walk("SN 6", PHYSICS, "DE-SN", "SekI", null, "physik/de-sn-seki.view.json",
                        "physics-motion-measurement", MEASUREMENT_OPENING),
                new Walk("ST 6", PHYSICS, "DE-ST", "SekI", null, "physik/de-st-seki.view.json",
                        "physics-motion-measurement", MEASUREMENT_OPENING),
                new Walk("BY 8", PHYSICS, "DE-BY", "SekI", null, "physik/de-by-seki.view.json",
                        "physics-motion-cart", CART_OPENING),
                new Walk("BE GK", PHYSICS, "DE-BE", "SekII", "GK", "physik/de-be-sekii-gk.view.json",
                        "physics-motion-cart", CART_OPENING),
                new Walk("BE LK", PHYSICS, "DE-BE", "SekII", "LK", "physik/de-be-sekii-lk.view.json",
                        "physics-motion-cart", CART_OPENING),
                new Walk("BE GK+LK", PHYSICS, "DE-BE", "SekII", "GK+LK", "physik/de-be-sekii-gk.view.json",
                        "physics-motion-cart", CART_OPENING))
                .flatMap(walk -> Stream.of(Arguments.of(walk, false), Arguments.of(walk, true)));
    }

    /** Test the published tools with simulated explanations, marks and recall. No client or provider is involved. */
    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("cartCourses")
    void finishCartUnitAndContinueInChat(Walk walk, boolean autoPilot) throws Exception {
        prepareMotionWalk(walk, autoPilot);
        finishMotionSection(walk, autoPilot, false, MEASUREMENT_OPENING.equals(walk.opening()));
        continueAfterCart(walk, autoPilot);
    }

    private static final String TANGENT = "bf8517a9-142b-5789-826a-767f3b277998";
    private static final String TANGENT_EXAM = "235a6d5f-efc1-5c67-8cf4-c7301c82f6de";
    private static final String TANGENT_CARD = "physics_e1_secant_tangent";
    private static final String ACCELERATION = "e4b38061-1f28-43ad-8371-a3e7c0e81856";

    static Stream<Arguments> upperMotionCourses() {
        return Stream.of("ST", "BB", "NI", "NW", "HB").flatMap(land -> Stream.of("GK", "LK", "GK+LK").map(course -> {
            String view = "physik/de-" + land.toLowerCase(java.util.Locale.ROOT) + "-sekii-"
                    + ("LK".equals(course) ? "lk" : "gk") + ".view.json";
            return new Walk(land + " " + course, PHYSICS, "DE-" + land, "SekII", course, view,
                    "physics-motion-cart", CART_OPENING);
        })).flatMap(walk -> Stream.of(Arguments.of(walk, true), Arguments.of(walk, false)));
    }

    /** Only Saxony-Anhalt assesses the tangent in this set of courses. */
    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("upperMotionCourses")
    void finishUpperCartAndFollowTangent(Walk walk, boolean autoPilot) throws Exception {
        boolean preparation = !"DE-ST".equals(walk.jurisdiction());
        Walk unit = new Walk(walk.name(), PHYSICS, walk.jurisdiction(), walk.stage(), walk.course(), walk.viewFile(),
                "physics-motion-and-acceleration", null);
        Walk speed = new Walk(walk.name(), PHYSICS, walk.jurisdiction(), walk.stage(), walk.course(), walk.viewFile(),
                "physics-motion-speed", null);
        assertThat(chain(walk)).endsWith(unit.node(), walk.node());
        assertThat(chain(speed)).endsWith(unit.node(), speed.node());
        createLearner(walk, autoPilot);
        // Include the mathematics for acceleration up front. The learner earns the preparation in chat.
        creditExternalPrerequisites(unit, Set.of(TANGENT));
        newChat();
        assertThat(placedUnder(speed)).containsExactlyInAnyOrderElementsOf(
                preparation ? Set.of(ACCELERATION) : Set.of(TANGENT, TANGENT_EXAM));
        assertThat(placedUnder(speed, true)).contains(TANGENT);
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        assertThat(visible).containsKeys(TANGENT, MECHANICS_DECK);
        // A necessary preparation is in the learning basis. Its path to a course goal distinguishes it from a seed.
        assertThat(scope.requiredByPaths().containsKey(TANGENT)).isEqualTo(preparation);
        assertThat(scope.seedAtomicGoalIds().contains(TANGENT)).isEqualTo(!preparation);
        if (preparation) assertThat(scope.requiredByPaths().get(TANGENT)).containsExactly(ACCELERATION, TANGENT);
        assertThat(scope.learningAtomicGoalIds().contains(TANGENT_EXAM)).isEqualTo(!preparation);
        var before = learnerService.getClientState(learnerId, MECHANICS_DECK);
        assertThat(before.excludedCardIds()).doesNotContainAnyElementsOf(CART_CARDS);
        assertThat(before.lockedCardIds()).containsAll(CART_CARDS);
        finishMotionSection(walk, autoPilot, false, true);

        assertThat(learnerService.getMastery(learnerId).getOrDefault(TANGENT, 0.0)).isZero();
        assertThat(continueAfterCart(walk, autoPilot)).isEqualTo(TANGENT);
        newChat();
        JsonNode tangent = context();
        assertTangentExercise(tangent);
        motionTrace.add(Map.of("step", "continue", "goal", activeId(tangent), "preparation", preparation));
        motionTrace.add(Map.of("step", "learning", "goal", activeId(tangent)));
        String description = tangent.at("/activeGoal/description").asText();
        if (preparation) {
            assertThat(description).containsOnlyOnce("Diese Vorbereitung hilft dir")
                    .contains("Gleichmäßig beschleunigte Bewegung und Beschleunigung");
        } else {
            assertThat(description).isNotBlank().doesNotContain("Diese Vorbereitung hilft dir");
        }
        var pending = learnerService.getClientState(learnerId, MECHANICS_DECK);
        assertThat(pending.excludedCardIds().contains(TANGENT_CARD)).isEqualTo(preparation);
        assertThat(pending.lockedCardIds()).contains(TANGENT_CARD);
        complete(tangent);
        newChat();
        assertThat(learnerService.getMastery(learnerId).get(TANGENT)).isEqualTo(1.0);
        var after = learnerService.getClientState(learnerId, MECHANICS_DECK);
        assertThat(after.excludedCardIds().contains(TANGENT_CARD)).isEqualTo(preparation);
        assertThat(after.lockedCardIds().contains(TANGENT_CARD)).isEqualTo(preparation);
        if (preparation) {
            JsonNode offer = context();
            assertThat(frontierIds(offer)).doesNotContain(TANGENT_EXAM);
            assertThat(offer.at("/cardStep/dueCards").asInt(0)).isZero();
            String next = chooseGoal(offer, autoPilot);
            assertThat(next).isEqualTo(ACCELERATION);
            JsonNode accelerated = activate(offer, next);
            assertThat(activeId(accelerated)).isEqualTo(ACCELERATION);
            motionTrace.add(Map.of("step", "continue", "goal", activeId(accelerated)));
            // All four courses must reproduce the reviewed preparation sequence exactly.
            checkUpperTrace("bb");
            return;
        }

        Set<String> reviewed = new LinkedHashSet<>();
        // The next exam would hide the card step. Even with AutoPilot its activation waits for practice.
        JsonNode boundary = context();
        assertThat(activeId(boundary)).isBlank();
        assertThat(autopilotChoice(boundary)).isNull();
        assertThat(boundary.at("/cardStep/dueCards").asInt(-1)).isEqualTo(1);
        assertThat(boundary.at("/cardStep/practiceAction").isObject()).isTrue();
        JsonNode ready = practiseDueCards(boundary, reviewed, Set.of(TANGENT_CARD));
        assertThat(reviewed).containsExactly(TANGENT_CARD);
        checkCards(ready, reviewed, CART_CARDS.size());
        motionTrace.add(Map.of("step", "cards", "checked", reviewed.stream().sorted().toList()));
        newChat();
        JsonNode offer = context();
        String next = chooseGoal(offer, autoPilot);
        assertThat(next).isEqualTo(TANGENT_EXAM);
        JsonNode exam = activate(offer, next);
        assertThat(exam.at("/activeGoal/examData/task").asText()).contains("Messwagen", "Tangente", "Tacho");
        JsonNode retry = retryMotionAssessment(exam, TANGENT_EXAM);
        passMotionAssessment(retry, TANGENT_EXAM, 6);
        newChat();
        assertThat(learnerService.getMastery(learnerId).get(TANGENT_EXAM)).isEqualTo(1.0);
        JsonNode closed = context();
        assertThat(closed.at("/progress/totalGoals").asInt(-1)).isEqualTo(9);
        assertThat(closed.at("/progress/masteredGoals").asInt(-1)).isEqualTo(9);
        assertThat(closed.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(closed.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(closed.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        String successor = continueAfterCart(unit, autoPilot);
        assertThat(activeId(context())).isEqualTo(successor);
        checkUpperTrace("st");
    }

    /** A signed import can complete the still-visible exam at the recipient's cursor. No Cockpit read follows. */
    @Test
    void importedPassAtActiveExamAllowsDueUnitPracticeInAutoPilotChat() throws Exception {
        String exam = "092df3f3-a556-547b-a9cc-3c50e9bbedc2";
        Walk cart = new Walk("ST GK", PHYSICS, "DE-ST", "SekII", "GK", "physik/de-st-sekii-gk.view.json",
                "physics-motion-cart", CART_OPENING);
        Walk unit = new Walk(cart.name(), PHYSICS, cart.jurisdiction(), cart.stage(), cart.course(), cart.viewFile(),
                "physics-motion-and-acceleration", null);

        // The source passed the cart exam and its cards in chat and just released the tangent card.
        createLearner(cart, true);
        creditExternalPrerequisites(unit, Set.of(TANGENT));
        newChat();
        finishMotionSection(cart, true, false, false);
        assertThat(continueAfterCart(cart, true)).isEqualTo(TANGENT);
        complete(context());
        var archive = learnerService.exportLearner(learnerId);
        assertThat(archive.data().mastery().get(exam).value()).isEqualTo(1.0);
        assertThat(archive.data().plannedGoals()).singleElement().asString().endsWith(":structure:" + unit.node());

        // The recipient is still taking that exam. Activate it through the real frontier before the import.
        createLearner(cart, true);
        creditExternalPrerequisites(unit, Set.of(TANGENT));
        var recipient = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(placedUnder(cart).stream().filter(id -> !exam.equals(id))
                .map(id -> new Mastery(recipient, id, 1.0)).toList());
        learnerService.setPlannedGoals(learnerId, Set.copyOf(archive.data().plannedGoals()));
        newChat();
        JsonNode taking = activate(context(), exam);
        assertThat(taking.at("/activeGoal/examData/task").asText()).isNotBlank();
        assertThat(taking.at("/cardStep/practiceAction").isObject()).isFalse();
        learnerService.importLearner(learnerId, archive);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(exam);

        // A read leaves the stored cursor untouched. The published practice must also be startable.
        JsonNode boundary = context();
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(exam);
        assertThat(activeId(boundary)).isBlank();
        assertThat(frontierIds(boundary)).contains(TANGENT_EXAM);
        assertThat(autopilotChoice(boundary)).isNull();
        assertThat(boundary.at("/cardStep/dueCards").asInt(-1)).isEqualTo(1);
        assertThat(boundary.at("/cardStep/practiceAction").isObject()).isTrue();
        Set<String> reviewed = new LinkedHashSet<>();
        JsonNode ready = practiseDueCards(boundary, reviewed, Set.of(TANGENT_CARD));
        assertThat(reviewed).containsExactly(TANGENT_CARD);
        assertThat(chooseGoal(ready, true)).isEqualTo(TANGENT_EXAM);
    }

    private void checkUpperTrace(String land) throws Exception {
        Path trace = VIEWS.resolveSibling("quality/learning-units/math-physics-learning-flow-20261214-upper-motion-v1")
                .resolve("chat-" + land + ".json");
        assertThat(mapper.<JsonNode>valueToTree(motionTrace)).isEqualTo(mapper.readTree(trace.toFile()));
    }

    private static void assertTangentExercise(JsonNode active) {
        assertThat(activeId(active)).isEqualTo(TANGENT);
        JsonNode practice = active.at("/activeGoalContext/practiceExercise");
        assertThat(practice.required("prompt").asText()).contains("Sekante", "Tangente", "H (2 | 3)");
        assertThat(practice.required("evidenceCriteria").toString()).contains("Zeit-Geschwindigkeits-Diagramm");
    }

    private String continueAfterCart(Walk walk, boolean autoPilot) throws Exception {
        List<String> chain = chain(walk);
        Set<String> own = placedUnder(walk);
        String parent = walk.jurisdiction().equals("DE-SL") ? "physics-sl-unit-j7" : chain.get(chain.size() - 2);
        JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        List<String> broader = StreamSupport.stream(navigation.required("navigationOptions").spliterator(), false)
                .map(item -> StreamSupport.stream(item.required("goalIds").spliterator(), false).map(JsonNode::asText).toList())
                .filter(ids -> ids.stream().anyMatch(id -> id.endsWith(":structure:" + parent))).findFirst().orElseThrow();
        write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", broader));
        JsonNode outside = context();
        String next = chooseGoal(outside, autoPilot);
        assertThat(next).isNotBlank().isNotIn(own);
        activate(outside, next);
        return next;
    }

    // A trace contains only public curriculum identifiers and the checked transitions.
    private final List<Map<String, Object>> motionTrace = new ArrayList<>();

    static Stream<Arguments> saxonyAnhaltCourses() {
        return Stream.of("seki", "gk", "lk")
                .flatMap(view -> Stream.of(Arguments.of(view, false), Arguments.of(view, true)));
    }

    /** Pre-credit only outside prerequisites. The same learner earns both sections and all four recalls in chat. */
    @ParameterizedTest(name = "ST 6 and 9 {0}, AutoPilot {1}")
    @MethodSource("saxonyAnhaltCourses")
    void followMeasurementIntoYearNine(String view, boolean autoPilot) throws Exception {
        boolean lower = "seki".equals(view);
        String stage = lower ? "SekI" : "CrossStage";
        String course = lower ? null : view.toUpperCase(java.util.Locale.ROOT);
        String file = "physik/de-st-" + view + ".view.json";
        Walk measurement = new Walk("ST 6", PHYSICS, "DE-ST", stage, course, file,
                "physics-motion-measurement", MEASUREMENT_OPENING);
        Walk laws = new Walk("ST 9", PHYSICS, "DE-ST", stage, course, file, "physics-motion-cart", CART_OPENING);
        assertThat(chain(measurement)).endsWith("physics-st-unit-j6", "physics-st-j6-topic-dc91c82d464d", measurement.node());
        assertThat(chain(laws)).endsWith("physics-st-unit-j9", "physics-st-j9-topic-c3f9e8323c3a", laws.node());
        prepareMotionWalk(measurement, autoPilot);
        finishMotionSection(measurement, autoPilot, false, true);
        assertThat(learnerService.getMastery(learnerId).get(MECHANICS_DECK)).isZero();
        // Linear functions belong to the intervening years. The first experiment must work without them.
        assertThat(learnerService.getMastery(learnerId).getOrDefault("af3d6bff-c5fb-4ec6-a9f0-c0be09fc9186", 0.0)).isZero();
        creditExternalPrerequisites(laws, placedUnder(measurement));
        newChat();
        finishMotionSection(laws, autoPilot, true, true);
        assertThat(learnerService.getMastery(learnerId).get(MECHANICS_DECK)).isEqualTo(lower ? 1.0 : 0.0);
        String next = continueAfterCart(laws, autoPilot);
        assertThat(next).as("Compare average and instantaneous speed after the model").isEqualTo(TANGENT);
        newChat();
        JsonNode continued = context();
        assertTangentExercise(continued);
        String description = continued.at("/activeGoal/description").asText();
        if (lower) {
            assertThat(description).containsOnlyOnce("Diese Vorbereitung hilft dir")
                    .contains("Bewegungen mit Zeit-Ort- und Zeit-Geschwindigkeits-Gesetzen beschreiben");
            motionTrace.add(Map.of("step", "continue", "preparation", activeId(continued)));
            motionTrace.add(Map.of("step", "learning", "goal", activeId(continued)));
            complete(continued);
            newChat();
            assertThat(learnerService.getMastery(learnerId).get(next)).isEqualTo(1.0);
            // Both choices of AutoPilot must reproduce the same independently reviewed route.
            Path trace = VIEWS.resolveSibling("quality/learning-units/math-physics-learning-flow-20261214-st-motion-v1/chat-seki.json");
            assertThat(mapper.<JsonNode>valueToTree(motionTrace)).isEqualTo(mapper.readTree(trace.toFile()));
        } else {
            assertThat(description).isNotBlank().doesNotContain("Diese Vorbereitung hilft dir");
        }
    }

    private void prepareMotionWalk(Walk walk, boolean autoPilot) throws Exception {
        createLearner(walk, autoPilot);
        creditExternalPrerequisites(walk, Set.of());
        newChat();
    }

    private void creditExternalPrerequisites(Walk walk, Set<String> learnedInChat) throws Exception {
        Set<String> own = placedUnder(walk);
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var deps = new com.skillpilot.backend.completion.CompletionProfileCompiler().normalizePrerequisites(graph);
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        Set<String> prior = new LinkedHashSet<>();
        for (String id : own) prior.addAll(deps.transitivePrerequisites(id));
        prior.removeAll(own);
        prior.retainAll(visible.keySet());
        if (MEASUREMENT_OPENING.equals(walk.opening())) assertThat(prior).contains("ae67bcf1-f3ee-50d6-9a12-25a159dff659",
                "80c232f1-8f72-5829-9dbe-5a610ccab3be", "25593605-5e13-55cc-9a05-8f3d737e15e9");
        var learner = learners.findById(learnerId).orElseThrow();
        prior.removeAll(learnedInChat);
        prior.removeAll(learnerService.getMastery(learnerId).keySet());
        masteries.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
    }

    private void finishMotionSection(Walk walk, boolean autoPilot, boolean afterMeasurement, boolean retryAssessments)
            throws Exception {
        assertThat(descend(chain(walk))).as("enter %s in chat", walk).isTrue();
        Set<String> own = placedUnder(walk);
        boolean early = MEASUREMENT_OPENING.equals(walk.opening());
        Set<String> cards = early ? Set.of(DIAGRAM_CARD) : afterMeasurement ? YEAR_NINE_CARDS : CART_CARDS;
        List<String> expected = early ? List.of("156708d0", "ce431132", "cd182a3c")
                : afterMeasurement ? List.of("d848a3f7", "971beafa", "74cc92a7", "1e459a1b", "092df3f3")
                : List.of("d848a3f7", "ce431132", "cd182a3c", "971beafa", "74cc92a7", "1e459a1b", "092df3f3");
        assertThat(own).hasSize(expected.size()).contains(walk.opening());
        Set<String> reviewed = new LinkedHashSet<>();
        for (int step = 0; step < expected.size(); step++) {
            JsonNode offer = practiseDueCards(context(), reviewed, cards);
            String id = chooseGoal(offer, autoPilot);
            assertThat(id).as("step %d", step).isIn(own).startsWith(expected.get(step));
            if (activeId(offer).isBlank()) {
                var marked = StreamSupport.stream(offer.path("frontier").spliterator(), false)
                        .filter(entry -> entry.path("autopilotChoice").asBoolean())
                        .map(entry -> entry.path("id").asText()).toList();
                assertThat(marked).isEqualTo(autoPilot ? List.of(id) : List.of());
            }
            JsonNode active = practiseDueCards(activate(offer, id), reviewed, cards);
            assertThat(activeId(active)).isEqualTo(id);
            assertThat(active.at("/progress/masteredGoals").asInt(-1)).isEqualTo(step);
            if (step == 0) {
                JsonNode intro = active.at("/activeGoalContext/unitIntroduction");
                assertThat(intro.required("orientationGoalId").asText()).isEqualTo(walk.opening());
                assertThat(intro.required("question").asText()).isNotBlank();
                assertThat(intro.required("promise").asText()).isNotBlank();
                motionTrace.add(Map.of("step", "entry", "goal", activeId(active), "section", walk.node()));
                complete(active);
            } else if (step % 2 == 1) {
                JsonNode practice = active.at("/activeGoalContext/practiceExercise");
                assertThat(practice.required("prompt").asText()).isNotBlank();
                assertThat(practice.required("evidenceCriteria").isEmpty()).isFalse();
                if (early) {
                    assertThat(practice.required("prompt").asText()).contains("Fahrtbeginn", "Fahrtende", "XY-Punktdiagramm");
                    assertThat(practice.required("evidenceCriteria").toString())
                            .contains("Durchschnittstempo der gesamten Fahrt mit Pause", "Zeitabstände");
                }
                // Only cards for already completed skills may be offered at this point.
                motionTrace.add(Map.of("step", "learning", "goal", activeId(active)));
                if (step == 1) assertThat(reviewed).isEmpty();
                if (step == 3) assertThat(reviewed).containsExactly(afterMeasurement ? "physics_e_cov_008" : DIAGRAM_CARD);
                if (step == 5) assertThat(reviewed).containsExactlyInAnyOrder(DIAGRAM_CARD, "physics_e_cov_008");
                complete(active);
            } else {
                assertThat(active.at("/activeGoal/examData/task").asText()).isNotBlank();
                motionTrace.add(Map.of("step", "pause", "goal", activeId(active)));
                newChat();
                JsonNode back = context();
                assertThat(activeId(back)).isEqualTo(id);
                assertThat(back.required("stateVersion")).isEqualTo(active.required("stateVersion"));
                assertThat(back.at("/activeGoal/examData/task")).isEqualTo(active.at("/activeGoal/examData/task"));
                motionTrace.add(Map.of("step", "resume", "goal", activeId(back)));
                if (retryAssessments) back = retryMotionAssessment(back, id);
                passMotionAssessment(back, id, 10);
            }
        }
        JsonNode ready = practiseDueCards(context(), reviewed, cards);
        assertThat(reviewed).containsExactlyInAnyOrderElementsOf(cards);
        assertThat(ready.at("/cardStep/boxCards").asInt(-1)).isEqualTo(cards.size());
        assertThat(ready.required("cardStep").required("proposeCheck").asBoolean(true)).isFalse();
        // The learner explicitly asks to verify recall after today's practice.
        checkCards(ready, cards, afterMeasurement ? 1 : 0);
        motionTrace.add(Map.of("step", "cards", "checked", reviewed.stream().sorted().toList()));
        newChat();
        JsonNode end = context();
        assertThat(end.at("/progress/totalGoals").asInt(-1)).isEqualTo(own.size());
        assertThat(end.at("/progress/masteredGoals").asInt(-1)).isEqualTo(own.size());
        assertThat(end.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(end.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(end.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
    }

    private void passMotionAssessment(JsonNode attempt, String id, int points) throws Exception {
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", id));
        write(ClaudeV1Contract.TOOL_SET_MASTERY, attempt, Map.of("goalId", id, "earnedPoints", points,
                "evaluationCapability", evaluation.required("evaluationCapability").asText()));
        motionTrace.add(Map.of("step", "assessment", "goal", id, "acceptedPoints", points));
    }

    private JsonNode retryMotionAssessment(JsonNode attempt, String id) throws Exception {
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", id));
        assertThat(evaluation.required("instruction").asText()).contains("begründe jeden Abzug konkret", "fehlende Belege");
        assertThat(evaluation.required("solutionContent").asText()).isNotBlank();
        JsonNode scoring = evaluation.required("scoring");
        boolean tangent = TANGENT_EXAM.equals(id);
        assertThat(scoring.required("passingPoints").asInt()).isEqualTo(tangent ? 6 : 10);
        assertThat(scoring.required("maxPoints").asInt()).isEqualTo(tangent ? 8 : 12);
        JsonNode steps = scoring.required("steps");
        assertThat(steps.size()).isEqualTo(tangent ? 2 : 3);
        for (JsonNode part : steps) {
            assertThat(part.required("points").asInt()).isEqualTo(4);
            assertThat(part.required("description").asText()).isNotBlank();
        }
        // The learner omits the last part. The coach must be able to identify what is missing
        // from the delivered rubric. The conversation itself stays outside the write tool.
        String missing = switch (id.substring(0, 8)) {
            case "cd182a3c" -> "Steilheit";
            case "74cc92a7" -> "gerichtete Ortsänderung";
            case "092df3f3" -> "Endort";
            case "235a6d5f" -> "Tangentensteigung";
            default -> throw new AssertionError(id);
        };
        JsonNode last = steps.get(steps.size() - 1);
        assertThat(last.required("description").asText()).contains(missing);
        motionTrace.add(Map.of("step", "feedback", "goal", id, "missingCriterion", last.required("id").asText()));
        // One missing performance and the nearest half point below the pass mark must both leave the task open.
        List<Number> rejected = tangent ? List.of(4, 5.5) : List.of(8, 9.5);
        for (Number points : rejected) {
            var failure = callTool(ClaudeV1Contract.TOOL_SET_MASTERY, Map.of("goalId", id, "earnedPoints", points,
                    "evaluationCapability", evaluation.required("evaluationCapability").asText(),
                    "expectedStateVersion", attempt.required("stateVersion").asLong(),
                    "clientRequestId", UUID.randomUUID().toString()));
            assertThat(failure.isError()).isTrue();
            assertThat(failure.content().toString()).contains("not been passed", "same exam goal remains active");
            assertThat(learnerService.getMastery(learnerId).getOrDefault(id, 0.0)).isZero();
        }
        newChat();
        JsonNode retry = context();
        assertThat(activeId(retry)).isEqualTo(id);
        assertThat(retry.required("stateVersion")).isEqualTo(attempt.required("stateVersion"));
        assertThat(retry.at("/activeGoal/examData/task")).isEqualTo(attempt.at("/activeGoal/examData/task"));
        motionTrace.add(Map.of("step", "openAttempt", "goal", activeId(retry), "rejectedPoints", rejected));
        return retry;
    }

    @ParameterizedTest(name = "{0} 6 closes without year nine")
    @ValueSource(strings = {"sn", "st"})
    void yearSixClosesAfterItsOwnRecallWithoutYearNine(String state) throws Exception {
        String land = state.toUpperCase(java.util.Locale.ROOT);
        Walk grade = new Walk(land + " 6", PHYSICS, "DE-" + land, "SekI", null, "physik/de-" + state + "-seki.view.json",
                "physics-" + state + "-unit-j6", null);
        String measurement = "ce431132-dfc4-42c2-aff6-bd72035190f8";
        String uniform = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
        String area = "1e459a1b-4159-5049-84eb-9928129c1610";
        createLearner(grade, false);
        newChat();
        assertThat(descend(chain(grade))).isTrue();
        // The entire year includes preparation taught here. The other three cards are first taught in year nine.
        Set<String> own = placedUnder(grade, true);
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        own.retainAll(visible.keySet());
        assertThat(own).contains(MEASUREMENT_OPENING, measurement, "cd182a3c-be23-5f5a-87f6-0898ea16cb74")
                .doesNotContain(uniform, area);
        Set<String> earned = new LinkedHashSet<>(own);
        assertThat(earned).doesNotContain(MECHANICS_DECK);
        var learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(earned.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        newChat();
        Set<String> reviewed = new LinkedHashSet<>();
        JsonNode before = context();
        JsonNode ready = practiseDueCards(before, reviewed, Set.of(DIAGRAM_CARD));
        assertThat(reviewed).containsExactly(DIAGRAM_CARD);
        checkCards(ready, Set.of(DIAGRAM_CARD), 0);
        newChat();
        JsonNode end = context();
        var mastery = learnerService.getMastery(learnerId);
        assertThat(mastery.getOrDefault(uniform, 0.0)).isZero();
        assertThat(mastery.getOrDefault(area, 0.0)).isZero();
        assertThat(mastery.get(MECHANICS_DECK)).isZero();
        assertThat(end.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(end.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(end.at("/progress/masteredGoals").asInt(-1))
                .isEqualTo(end.at("/progress/totalGoals").asInt(-2));
        assertThat(end.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
    }

    private static final String NET_RATE = "23c8b5f9-ab35-4071-a3d4-b76a669a0995";
    private static final String STORED_AMOUNT = "ece68088-71a8-466b-874c-09e6baac19fc";
    private static final String CISTERN = "9cad015d-6dad-5658-bf0e-84529d49dab4";

    private static Walk balanceSection(String course, int year) {
        String level = course.toLowerCase(java.util.Locale.ROOT);
        return new Walk("BY J" + year + " " + course, MATHEMATICS, "DE-BY", "SekII", course,
                "mathematik/de-by-sekii-" + level + ".view.json", level + "-sek-ii-only-q1-weitere-kompetenzen-sekii-j"
                + year + "-subject-content-809ef78a-f282-5593-89be-0f2cb95570ac", null);
    }

    static Stream<Arguments> byCourses() {
        return Stream.of("GK", "LK").flatMap(course -> Stream.of(false, true).map(auto -> Arguments.of(course, auto)));
    }

    /** One learner crosses the year boundary using only coach tools. Explanations and scores are simulated. */
    @ParameterizedTest(name = "BY {0}, AutoPilot {1}")
    @MethodSource("byCourses")
    void followWater(String course, boolean autoPilot) throws Exception {
        Walk first = balanceSection(course, 12);
        Walk second = balanceSection(course, 13);
        createLearner(first, autoPilot);
        assertThat(placedUnder(first)).containsExactly(NET_RATE);
        assertThat(placedUnder(second)).containsExactlyInAnyOrder(STORED_AMOUNT, CISTERN);
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var deps = new com.skillpilot.backend.completion.CompletionProfileCompiler().normalizePrerequisites(graph);
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        Set<String> prior = new LinkedHashSet<>(deps.transitivePrerequisites(CISTERN));
        assertThat(prior).contains(NET_RATE, STORED_AMOUNT, "0b23413e-a334-5dd3-98e5-de067208819e");
        prior.removeAll(Set.of(NET_RATE, STORED_AMOUNT, CISTERN));
        prior.retainAll(visible.keySet());
        var learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());

        newChat();
        Set<String> reviewed = new LinkedHashSet<>();
        for (Walk section : List.of(first, second)) {
            boolean start = section == first;
            String goal = start ? NET_RATE : STORED_AMOUNT;
            String card = start ? "math_analysis_c21" : "math_analysis_c20";
            assertThat(descend(chain(section))).as("enter %s in chat", section).isTrue();
            JsonNode offer = context();
            assertThat(chooseGoal(offer, autoPilot)).isEqualTo(goal);
            assertThat(frontierIds(offer)).doesNotContain(CISTERN);
            assertThat(offer.at("/cardStep/practiceAction").isObject()).isFalse();
            JsonNode active = activate(offer, goal);
            JsonNode intro = active.at("/activeGoalContext/unitIntroduction");
            assertThat(intro.required("question").asText()).contains(start ? "Mehlsilo" : "Akku");
            assertThat(intro.required("promise").asText()).isNotBlank();
            JsonNode practice = active.at("/activeGoalContext/practiceExercise");
            assertThat(practice.required("prompt").asText()).contains(start ? "Mehl" : "Akku");
            assertThat(practice.required("evidenceCriteria").isEmpty()).isFalse();
            newChat();
            JsonNode back = context();
            assertThat(activeId(back)).isEqualTo(goal);
            assertThat(back.required("stateVersion")).isEqualTo(active.required("stateVersion"));
            assertThat(back.at("/activeGoalContext/practiceExercise")).isEqualTo(practice);
            complete(back);
            JsonNode ready = practiseDueCards(context(), reviewed, Set.of(card));
            if (!start) {
                // A started assessment owns navigation. Finish it before practising any newly due card.
                assertThat(chooseGoal(ready, autoPilot)).isEqualTo(CISTERN);
                JsonNode problem = activate(ready, CISTERN);
                assertThat(problem.at("/activeGoal/examData/task").asText()).containsIgnoringCase("Zisterne");
                newChat();
                JsonNode resumed = context();
                assertThat(activeId(resumed)).isEqualTo(CISTERN);
                assertThat(resumed.required("stateVersion")).isEqualTo(problem.required("stateVersion"));
                assertThat(resumed.at("/activeGoal/examData/task")).isEqualTo(problem.at("/activeGoal/examData/task"));
                JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", CISTERN));
                write(ClaudeV1Contract.TOOL_SET_MASTERY, resumed, Map.of("goalId", CISTERN, "earnedPoints", 17,
                        "evaluationCapability", evaluation.required("evaluationCapability").asText()));
                ready = practiseDueCards(context(), reviewed, Set.of(card));
            }
            assertThat(reviewed).contains(card);
            assertThat(ready.at("/cardStep/boxCards").asInt(-1)).isEqualTo(1);
            // The verification counter is for the shared deck across the two years, the batch for this section.
            checkCards(ready, Set.of(card), start ? 0 : 1);
            newChat();
            JsonNode end = context();
            assertThat(end.at("/progress/masteredGoals").asInt(-1)).isEqualTo(start ? 1 : 2);
            assertThat(end.at("/cardStep/boxCards").asInt(-1)).isZero();
            assertThat(end.at("/cardStep/dueCards").asInt(-1)).isZero();
            assertThat(end.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        }
        assertThat(reviewed).containsExactly("math_analysis_c21", "math_analysis_c20");
    }

    private static String chooseGoal(JsonNode offer, boolean autoPilot) {
        if (!activeId(offer).isBlank()) return activeId(offer);
        return autoPilot ? autopilotChoice(offer) : learnable(offer).getFirst();
    }

    private JsonNode practiseDueCards(JsonNode offer, Set<String> reviewed, Set<String> allowed) throws Exception {
        while (offer.at("/cardStep/practiceAction").isObject()) {
            JsonNode action = offer.at("/cardStep/practiceAction");
            assertThat(action.required("tool").asText()).isEqualTo(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE);
            var args = mapper.convertValue(action.required("arguments"), new TypeReference<Map<String, Object>>() {});
            var response = toolResult(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, args);
            JsonNode cards = mapper.<JsonNode>valueToTree(response.meta()).at("/skillpilotMemoryCard/cardBatch/cards");
            assertThat(cards.size()).isPositive();
            for (JsonNode card : cards) {
                String id = card.required("id").asText();
                assertThat(id).isIn(allowed);
                assertThat(reviewed.add(id)).isTrue();
                write(ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD, offer, Map.of("goalId", args.get("goalId"),
                        "cardId", id, "reviewCapability", card.required("reviewCapability").asText(), "rating", "known"));
                offer = context();
            }
        }
        return offer;
    }

    private void checkCards(JsonNode offer, Set<String> expected, int previous) throws Exception {
        JsonNode check = offer.at("/cardStep/checkAction");
        assertThat(check.required("tool").asText()).isEqualTo(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL);
        JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL,
                mapper.convertValue(check.required("arguments"), new TypeReference<Map<String, Object>>() {}));
        JsonNode answers = read(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                Map.of("batchCapability", batch.required("batchCapability").asText()));
        List<String> ids = StreamSupport.stream(batch.required("cards").spliterator(), false)
                .map(card -> card.required("cardId").asText()).toList();
        assertThat(ids).containsExactlyInAnyOrderElementsOf(expected);
        assertThat(batch.required("verifiedCards").asInt(-1)).isEqualTo(previous);
        JsonNode recorded = write(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS, offer,
                Map.of("gradingCapability", answers.required("gradingCapability").asText(),
                        "results", ids.stream().map(id -> Map.of("cardId", id, "passed", true)).toList()));
        assertThat(recorded.required("verifiedCards").asInt(-1)).isEqualTo(previous + expected.size());
    }

    /**
     * The real catalog loads with the rule: every authored view (all subjects) loads, no view has a target under two
     * units (level 1 would refuse it), and rules 2 and 4 are findings with counts. Prints the counts for the report.
     */
    @org.junit.jupiter.api.Test
    void everyViewLoadsAndRulesTwoAndFourAreMeasured() throws Exception {
        List<Path> files;
        try (var walk = java.nio.file.Files.walk(VIEWS)) {
            files = walk.filter(path -> path.toString().endsWith(".view.json")).sorted().toList();
        }
        Map<String, Integer> units = new java.util.TreeMap<>();
        Map<String, Integer> declared = new java.util.TreeMap<>();
        int fiveSubjects = 0;
        for (Path file : files) {
            Map<String, Object> authored = JSON.readValue(file.toFile(), new TypeReference<>() {});
            String viewId = (String) authored.get("viewId");
            Map<String, Object> loaded = compositionViews.findViewById(viewId);
            assertThat(loaded).as("view %s loads", viewId).isNotNull();
            String subject = VIEWS.relativize(file).getName(0).toString();
            if (List.of("biologie", "chemie", "mathematik", "physik", "wirtschaft").contains(subject)) fiveSubjects++;
            var viewUnits = com.skillpilot.backend.composition.CompositionViewUnits.units(loaded);
            units.merge(subject, viewUnits.size(), Integer::sum);
            declared.merge(subject, (int) viewUnits.stream().filter(com.skillpilot.backend.composition.CompositionViewUnits.Unit::declared).count(),
                    Integer::sum);
        }
        assertThat(fiveSubjects).isEqualTo(289);
        var findings = compositionViews.unitFindings();
        Map<String, Long> byRule = new java.util.TreeMap<>(findings.values().stream().flatMap(List::stream)
                .collect(java.util.stream.Collectors.groupingBy(finding -> finding.level() + " " + finding.rule(),
                        java.util.stream.Collectors.counting())));
        assertThat(byRule.keySet()).allSatisfy(rule -> assertThat(rule).isIn("3 opening", "2 onePlace", "2 family"));
        System.out.println("SectionUnitsCatalog: " + files.size() + " views, units by subject " + units + ", declared " + declared
                + ", findings by rule " + byRule + " in " + findings.size() + " views or families");
        System.out.println("SectionUnitsCatalog opening findings by kind " + new java.util.TreeMap<>(findings.values().stream()
                .flatMap(List::stream).filter(finding -> "opening".equals(finding.rule()))
                .collect(java.util.stream.Collectors.groupingBy(finding -> finding.detail().replaceAll("[0-9a-f]{8}-[0-9a-f-]{27}", "<goal>")
                        .replaceAll("\\b[0-9]+\\b", "<n>"), java.util.stream.Collectors.counting()))));
        findings.forEach((view, list) -> list.stream().filter(finding -> !"opening".equals(finding.rule()))
                .forEach(finding -> System.out.println("SectionUnitsCatalog finding: " + view + " " + finding)));
    }

    private void dump(Walk walk, boolean autoPilot, int step, JsonNode context) throws Exception {
        Path directory = java.nio.file.Files.createDirectories(Path.of("build/section-walk"));
        mapper.writerWithDefaultPrettyPrinter().writeValue(directory.resolve(walk.name().replaceAll("[^A-Za-z0-9]+", "-")
                + "-" + autoPilot + "-" + step + ".json").toFile(), context);
    }

    /** The structure nodes from the view root down to the walk's section, from the authored view. */
    @SuppressWarnings("unchecked")
    private static List<String> chain(Walk walk) throws Exception {
        Map<String, Object> view = JSON.readValue(VIEWS.resolve(walk.viewFile()).toFile(), new TypeReference<>() {});
        List<String> path = new ArrayList<>();
        if (!find((List<Map<String, Object>>) view.get("rootNodes"), walk.node(), path)) throw new AssertionError("no node " + walk.node());
        return path;
    }

    @SuppressWarnings("unchecked")
    private static boolean find(List<Map<String, Object>> nodes, String id, List<String> path) {
        for (Map<String, Object> node : nodes == null ? List.<Map<String, Object>>of() : nodes) {
            if (!"structure".equals(node.get("kind"))) continue;
            path.add((String) node.get("id"));
            if (id.equals(node.get("id")) || find((List<Map<String, Object>>) node.get("children"), id, path)) return true;
            path.removeLast();
        }
        return false;
    }

    /**
     * Follows the navigation options toward the deepest offered node of the chain until the section is the focus;
     * false when no published option leads further.
     */
    private boolean descend(List<String> chain) throws Exception {
        String target = chain.getLast();
        for (int round = 0; round <= chain.size(); round++) {
            if (focusIds().stream().anyMatch(id -> id.endsWith(":structure:" + target))) return true;
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            JsonNode best = null;
            int depth = -1;
            for (JsonNode option : navigation.path("navigationOptions")) {
                for (JsonNode goal : option.path("goalIds")) {
                    for (int index = chain.size() - 1; index > depth; index--) {
                        if (goal.asText().endsWith(":structure:" + chain.get(index))) {
                            best = option;
                            depth = index;
                        }
                    }
                }
            }
            if (best == null) return false;
            List<String> goalIds = StreamSupport.stream(best.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", goalIds));
        }
        throw new AssertionError("The focus did not reach " + target + ": " + focusIds());
    }

    /** The atomic targets placed under the section in the authored view, canonical subtrees expanded. */
    private Set<String> placedUnder(Walk walk) throws Exception {
        return placedUnder(walk, false);
    }

    @SuppressWarnings("unchecked")
    private Set<String> placedUnder(Walk walk, boolean withPreparation) throws Exception {
        Map<String, Object> view = JSON.readValue(VIEWS.resolve(walk.viewFile()).toFile(), new TypeReference<>() {});
        Map<String, LearningGoal> goals = invoke(projection(), "structuralGoals");
        List<Map<String, Object>> pending = new ArrayList<>((List<Map<String, Object>>) view.get("rootNodes"));
        Map<String, Object> section = null;
        while (!pending.isEmpty() && section == null) {
            Map<String, Object> node = pending.removeLast();
            if ("structure".equals(node.get("kind")) && walk.node().equals(node.get("id"))) section = node;
            else if (node.get("children") instanceof List<?> children) pending.addAll((List<Map<String, Object>>) children);
        }
        Set<String> atoms = new LinkedHashSet<>();
        List<Map<String, Object>> below = new ArrayList<>((List<Map<String, Object>>) section.get("children"));
        while (!below.isEmpty()) {
            Map<String, Object> node = below.removeLast();
            if ("structure".equals(node.get("kind"))) {
                below.addAll((List<Map<String, Object>>) node.get("children"));
            } else if (node.get("goalId") instanceof String goal
                    && (withPreparation || !"prerequisiteOnly".equals(node.get("projectionRole")))) {
                List<String> stack = new ArrayList<>(List.of(goal));
                while (!stack.isEmpty()) {
                    LearningGoal current = goals.get(stack.removeLast());
                    if (current == null) continue;
                    if (current.getContains() == null || current.getContains().isEmpty()) atoms.add(current.getId());
                    else if ("canonicalSubtree".equals(node.get("kind"))) stack.addAll(current.getContains());
                }
            }
        }
        return atoms;
    }

    /** The complete selection of the section in the learner's resolved view (its focus id names that view). */
    private Set<String> sectionGoals(Walk walk) {
        Set<String> views = invoke(projection(), "compositionViewIds");
        assertThat(views).as("resolved views").isNotEmpty();
        for (String view : views) {
            try {
                List<String> goals = learnerService.resolveLearningPlanGoalIds(learnerId, walk.subject(),
                        List.of("composition:" + view + ":structure:" + walk.node()));
                if (!goals.isEmpty()) return new LinkedHashSet<>(goals);
            } catch (org.springframework.web.server.ResponseStatusException refused) {
                // Not a section of this view.
            }
        }
        throw new AssertionError("no view of " + views + " holds " + walk.node());
    }

    /**
     * Prior knowledge of a learner who arrives at the section in order: every atomic target outside the section is
     * passed, except what builds on the section (directly or transitively, a requirement on a cluster counting for its
     * atoms). Nothing that builds on the section is passed, so no indirect credit covers the section's goals.
     */
    private void credit(String subject, Set<String> section) {
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> targets = invoke(projection, "targetGoalIds");
        Set<String> after = new java.util.HashSet<>(section);
        boolean grown = true;
        while (grown) {
            grown = false;
            for (LearningGoal goal : structural.values()) {
                if (after.contains(goal.getId()) || goal.getRequires() == null) continue;
                boolean buildsOn = goal.getRequires().stream().anyMatch(required -> atoms(required, structural).stream().anyMatch(after::contains)
                        || after.contains(required));
                if (buildsOn) grown |= after.add(goal.getId());
            }
        }
        Learner learner = learners.findById(learnerId).orElseThrow();
        List<Mastery> credited = new ArrayList<>();
        for (LearningGoal goal : visible.values()) {
            if ("cluster".equals(goal.getType()) || (goal.getContains() != null && !goal.getContains().isEmpty())) continue;
            if (!after.contains(goal.getId())) credited.add(new Mastery(learner, goal.getId(), 1.0));
        }
        masteries.saveAllAndFlush(credited);
        lastAfter = after;
    }

    private Set<String> lastAfter = Set.of();

    /** Why the section's goals are not offered: their unpassed requirements, for the dump. */
    private void diagnose(Walk walk, boolean autoPilot, Set<String> placed) throws Exception {
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> targets = invoke(projection, "targetGoalIds");
        Set<String> passed = new java.util.HashSet<>();
        masteries.findByLearner_SkillpilotId(learnerId).forEach(m -> { if (m.getValue() >= 1.0) passed.add(m.getGoalKey()); });
        Map<String, Object> report = new LinkedHashMap<>();
        for (String id : placed) {
            LearningGoal goal = structural.get(id);
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("title", goal == null ? null : goal.getTitle());
            entry.put("visible", visible.containsKey(id));
            entry.put("target", targets.contains(id));
            entry.put("tags", goal == null ? null : goal.getTags());
            List<Map<String, Object>> open = new ArrayList<>();
            for (String required : goal == null || goal.getRequires() == null ? List.<String>of() : goal.getRequires()) {
                for (String atom : atoms(required, structural)) {
                    if (passed.contains(atom)) continue;
                    LearningGoal r = structural.get(atom);
                    open.add(new LinkedHashMap<>(Map.of("id", atom, "title", String.valueOf(r == null ? null : r.getTitle()),
                            "visible", visible.containsKey(atom), "after", lastAfter.contains(atom), "section", placed.contains(atom),
                            "tags", String.valueOf(r == null ? null : r.getTags()))));
                }
            }
            entry.put("openRequirements", open);
            report.put(id, entry);
        }
        Path directory = java.nio.file.Files.createDirectories(Path.of("build/section-walk"));
        mapper.writerWithDefaultPrettyPrinter().writeValue(directory.resolve(walk.name().replaceAll("[^A-Za-z0-9]+", "-")
                + "-" + autoPilot + "-diagnosis.json").toFile(), report);
    }

    private static Set<String> atoms(String id, Map<String, LearningGoal> goals) {
        Set<String> result = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(id));
        Set<String> seen = new java.util.HashSet<>();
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
        learnerId = "section-walk-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> root = new LinkedHashMap<>(Map.of("selected", true, "filterId", walk.jurisdiction(), "stage", walk.stage()));
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, root);
        if ("CrossStage".equals(walk.stage())) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (walk.course() != null) entry.put("filterId", walk.course());
        config.put(walk.subject(), entry);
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

    private McpSchema.CallToolResult callTool(String name, Map<String, ?> args) throws Exception {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private McpSchema.CallToolResult toolResult(String name, Map<String, ?> args) throws Exception {
        var response = callTool(name, args);
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isFalse();
        return response;
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        var response = toolResult(name, args);
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private static String activeId(JsonNode context) {
        return context.path("activeGoal").path("id").asText();
    }

    /** The frontier goal the backend marked as its AutoPilot choice, or null. */
    private static String autopilotChoice(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> entry.path("autopilotChoice").asBoolean()).map(entry -> entry.path("id").asText())
                .findFirst().orElse(null);
    }

    private static List<String> learnable(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> !"memory".equals(entry.path("nodeKind").asText())).map(entry -> entry.path("id").asText()).toList();
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
