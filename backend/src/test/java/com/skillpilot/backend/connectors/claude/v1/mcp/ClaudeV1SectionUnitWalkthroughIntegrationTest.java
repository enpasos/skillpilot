package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.LearningGoal;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;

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
class ClaudeV1SectionUnitWalkthroughIntegrationTest extends ClaudeV1SectionWalkSupport {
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
        // The recipient explicitly selected the individual exam. Importing the source's
        // parent focus then makes the joint task the next required assessment.
        learnerService.setPlannedGoals(learnerId, Set.of(exam));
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
        assertThat(focusIds()).containsExactlyElementsOf(archive.data().plannedGoals());
        assertThat(frontierIds(boundary)).contains(MOTION_CLOSING).doesNotContain(TANGENT_EXAM);
        assertThat(autopilotChoice(boundary)).isNull();
        assertThat(boundary.at("/cardStep/dueCards").asInt(-1)).isEqualTo(1);
        assertThat(boundary.at("/cardStep/practiceAction").isObject()).isTrue();
        Set<String> reviewed = new LinkedHashSet<>();
        JsonNode ready = practiseDueCards(boundary, reviewed, Set.of(TANGENT_CARD));
        assertThat(reviewed).containsExactly(TANGENT_CARD);
        assertThat(chooseGoal(ready, true)).isEqualTo(MOTION_CLOSING);
    }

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
        if (lower) {
            assertThat(chain(laws)).endsWith("physics-st-unit-j9", "physics-st-j9-topic-c3f9e8323c3a", laws.node());
        } else {
            assertThat(chain(laws)).endsWith("physics-st-unit-j9", "physics-st-j9-topic-c3f9e8323c3a",
                    "physics-motion-and-acceleration", laws.node());
        }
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
            String acceleration = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
            PersonalCurriculumLearningScope scope = invoke(projection(), "learningScope");
            assertThat(scope.seedAtomicGoalIds()).contains(acceleration, "262f807a-30d0-503e-986f-856cbd048e8e")
                    .doesNotContain(TANGENT, TANGENT_EXAM);
            assertThat(scope.requiredByPaths().get(TANGENT)).containsExactly(acceleration, TANGENT);
            assertThat(description).containsOnlyOnce("Diese Vorbereitung hilft dir")
                    .contains("Gleichmäßig beschleunigte Bewegung und Beschleunigung");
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

    /** Basic knowledge cards whose goals in this curriculum are all passed. The deck itself spans grades 5 to 10. */
    private static Set<String> basicCards(Set<String> curriculum, Set<String> passed) throws Exception {
        Path deck = VIEWS.resolveSibling("memory-decks/de_gymnasium_physics_flashcards_seki_core.de.json");
        Set<String> cards = new LinkedHashSet<>();
        for (JsonNode card : JSON.readTree(deck.toFile()).required("cards")) {
            Set<String> origins = new LinkedHashSet<>();
            card.required("originGoalIds").forEach(id -> origins.add(id.asText()));
            origins.retainAll(curriculum);
            if (!origins.isEmpty() && passed.containsAll(origins)) cards.add(card.required("id").asText());
        }
        return cards;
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
        // Year six includes the circuit lessons. The other three mechanics cards belong to year nine.
        String resistanceDeck = "616e5896-9ad0-53a4-96ca-4c941aebe431";
        Set<String> circuitCards = Set.of("physics_resistance_pairs_state", "physics_resistance_pairs_ammeter");
        Set<String> own = placedUnder(grade, true);
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        own.retainAll(visible.keySet());
        assertThat(own).contains(MEASUREMENT_OPENING, measurement, "cd182a3c-be23-5f5a-87f6-0898ea16cb74")
                .contains("f1a078ae-6262-4444-a4bc-a5ab275621cf", "14fc5a25-0c9b-510f-8bdc-b3ec14704d07", resistanceDeck)
                .doesNotContain(uniform, area);
        Set<String> earned = new LinkedHashSet<>(own);
        earned.remove(resistanceDeck); // Both decks need actual recall, even with all lessons complete.
        assertThat(earned).doesNotContain(MECHANICS_DECK, resistanceDeck);
        var learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(earned.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        letTheNextDayCome(jdbc, learnerId);
        newChat();
        Set<String> reviewed = new LinkedHashSet<>();
        JsonNode before = context();
        Set<String> yearSixCards = new LinkedHashSet<>(circuitCards);
        yearSixCards.add(DIAGRAM_CARD);
        Set<String> basics = basicCards(visible.keySet(), earned);
        assertThat(basics).isNotEmpty().doesNotContainAnyElementsOf(yearSixCards);
        yearSixCards.addAll(basics);
        assertThat(before.at("/cardStep/dueCards").asInt(-1)).isEqualTo(yearSixCards.size());
        JsonNode ready = practiseDueCards(before, reviewed, yearSixCards);
        assertThat(reviewed).containsExactlyInAnyOrderElementsOf(yearSixCards);
        assertThat(learnerService.getMastery(learnerId).get(resistanceDeck)).isZero();
        // One verified batch for each small deck. The basic knowledge of all years needs several.
        Set<String> checked = new LinkedHashSet<>();
        for (JsonNode offer = ready; offer.at("/cardStep/checkAction").isObject(); offer = context()) {
            JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, mapper.convertValue(
                    offer.at("/cardStep/checkAction").required("arguments"), new TypeReference<Map<String, Object>>() {}));
            Set<String> ids = new LinkedHashSet<>();
            batch.required("cards").forEach(card -> ids.add(card.required("cardId").asText()));
            assertThat(ids).isNotEmpty().noneMatch(checked::contains);
            Set<String> deck = Stream.of(Set.of(DIAGRAM_CARD), circuitCards, basics)
                    .filter(cards -> cards.containsAll(ids)).findFirst().orElseThrow();
            if (deck != basics) assertThat(ids).isEqualTo(deck);
            verifyCardBatch(offer, batch, ids, (int) deck.stream().filter(checked::contains).count());
            checked.addAll(ids);
        }
        assertThat(checked).isEqualTo(yearSixCards);
        newChat();
        JsonNode end = context();
        var mastery = learnerService.getMastery(learnerId);
        assertThat(mastery.getOrDefault(uniform, 0.0)).isZero();
        assertThat(mastery.getOrDefault(area, 0.0)).isZero();
        assertThat(mastery.get(MECHANICS_DECK)).isZero();
        assertThat(mastery.get(resistanceDeck)).isEqualTo(1.0);
        assertThat(end.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(end.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(end.at("/progress/masteredGoals").asInt(-1))
                .isEqualTo(end.at("/progress/totalGoals").asInt(-2));
        assertThat(end.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
    }

    private static final String NET_RATE = "23c8b5f9-ab35-4071-a3d4-b76a669a0995";
    private static final String STORED_AMOUNT = "ece68088-71a8-466b-874c-09e6baac19fc";
    private static final String PAINT = "8c523d15-865e-5dcf-bf30-4bab96faab30";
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
        assertThat(placedUnder(second)).containsExactlyInAnyOrder(STORED_AMOUNT, PAINT, CISTERN);
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var deps = new com.skillpilot.backend.completion.CompletionProfileCompiler().normalizePrerequisites(graph);
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        Set<String> prior = new LinkedHashSet<>(deps.transitivePrerequisites(CISTERN));
        assertThat(prior).contains(NET_RATE, STORED_AMOUNT, "0b23413e-a334-5dd3-98e5-de067208819e");
        var paintPrerequisites = deps.transitivePrerequisites(PAINT);
        assertThat(paintPrerequisites).contains(STORED_AMOUNT, "b559e2ea-60ef-4b3f-a37c-669b867ace29",
                "3862890e-9ea9-4c62-bcf2-e354c9d8f306");
        prior.addAll(paintPrerequisites);
        prior.removeAll(Set.of(NET_RATE, STORED_AMOUNT, PAINT, CISTERN));
        prior.retainAll(visible.keySet());
        var learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        letTheNextDayCome(jdbc, learnerId);

        newChat();
        Set<String> reviewed = new LinkedHashSet<>();
        for (Walk section : List.of(first, second)) {
            boolean start = section == first;
            String goal = start ? NET_RATE : STORED_AMOUNT;
            String card = start ? "math_analysis_c21" : "math_analysis_c20";
            assertThat(descend(chain(section))).as("enter %s in chat", section).isTrue();
            JsonNode offer = context();
            assertThat(chooseGoal(offer, autoPilot)).isEqualTo(goal);
            assertThat(frontierIds(offer)).doesNotContain(PAINT, CISTERN);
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
                // Both tasks require the battery lesson. A started assessment owns navigation until it is passed.
                for (String task : List.of(PAINT, CISTERN)) {
                    assertThat(chooseGoal(ready, autoPilot)).isEqualTo(task);
                    JsonNode problem = activate(ready, task);
                    assertThat(problem.at("/activeGoal/examData/task").asText())
                            .containsIgnoringCase(task.equals(PAINT) ? "Mischanlage" : "Zisterne");
                    newChat();
                    JsonNode resumed = context();
                    assertThat(activeId(resumed)).isEqualTo(task);
                    assertThat(resumed.required("stateVersion")).isEqualTo(problem.required("stateVersion"));
                    assertThat(resumed.at("/activeGoal/examData/task")).isEqualTo(problem.at("/activeGoal/examData/task"));
                    JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", task));
                    assertThat(evaluation.at("/scoring/passingPoints").asDouble()).isEqualTo(17.0);
                    write(ClaudeV1Contract.TOOL_SET_MASTERY, resumed, Map.of("goalId", task, "earnedPoints", 17,
                            "evaluationCapability", evaluation.required("evaluationCapability").asText()));
                    assertThat(learnerService.getMastery(learnerId).get(task)).isEqualTo(1.0);
                    ready = practiseDueCards(context(), reviewed, Set.of(card));
                }
            }
            assertThat(reviewed).contains(card);
            assertThat(ready.at("/cardStep/boxCards").asInt(-1)).isEqualTo(1);
            // The verification counter is for the shared deck across the two years, the batch for this section.
            checkCards(ready, Set.of(card), start ? 0 : 1);
            newChat();
            JsonNode end = context();
            assertThat(end.at("/progress/masteredGoals").asInt(-1)).isEqualTo(start ? 1 : 3);
            assertThat(end.at("/cardStep/boxCards").asInt(-1)).isZero();
            assertThat(end.at("/cardStep/dueCards").asInt(-1)).isZero();
            assertThat(end.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        }
        assertThat(reviewed).containsExactly("math_analysis_c21", "math_analysis_c20");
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
        assertThat(fiveSubjects).isEqualTo(445);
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
}
