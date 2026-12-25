package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.Map;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;

/** Start with an empty learner record. Follow the published offer even outside the unit. */
class ClaudeV1FirstMeasurementIntegrationTest extends ClaudeV1SectionWalkSupport {
    private static final String LINE = "af3d6bff-c5fb-4ec6-a9f0-c0be09fc9186";
    private static final String RATE = "13b338eb-f761-5817-9058-11043b9cb253";
    private static final List<String> PREPARATION = List.of(
            "25593605-5e13-55cc-9a05-8f3d737e15e9", "5c44b9ba-9b05-4774-95d5-073230d3fc4f",
            "65365dce-f33f-49d8-9516-42f75883aa86", "80c232f1-8f72-5829-9dbe-5a610ccab3be",
            "ae67bcf1-f3ee-50d6-9a12-25a159dff659");

    @Autowired com.skillpilot.backend.landscape.LandscapeService landscapes;

    static Stream<Arguments> courses() {
        return Stream.of("SN", "ST", "SL").flatMap(land -> {
            String name = land + ("SL".equals(land) ? " 7" : " 6");
            Walk walk = new Walk(name, PHYSICS, "DE-" + land, "SekI", null,
                    "physik/de-" + land.toLowerCase(java.util.Locale.ROOT) + "-seki.view.json",
                    "physics-motion-measurement", MEASUREMENT_OPENING);
            return Stream.of(Arguments.of(walk, false), Arguments.of(walk, true));
        });
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("courses")
    void enterLearnPrepareReturnAndFinish(Walk walk, boolean autoPilot) throws Exception {
        firstMeasurement(walk, autoPilot);
        if ("DE-SN".equals(walk.jurisdiction())) {
            // In grade 9 the original measurement and its card must still count.
            // The first visit covered neither the slope of a general line nor the interval rate.
            assertThat(learnerService.getMastery(learnerId).get(MECHANICS_DECK)).isZero();
            Walk laws = new Walk("SN 9", PHYSICS, walk.jurisdiction(), walk.stage(), walk.course(),
                    walk.viewFile(), "physics-motion-cart", CART_OPENING);
            assertThat(chain(laws)).contains("physics-sn-unit-j9");
            interveningMathematics(walk, laws);
            newChat();
            finishMotionSection(laws, autoPilot, true, true);
            assertThat(learnerService.getMastery(learnerId).get(MECHANICS_DECK)).isEqualTo(1.0);
            String next = continueAfterCart(laws, autoPilot);
            // The chapter also covers the free fall experiment. Follow any selected
            // measurement lesson before returning to speed. Never force AutoPilot.
            for (String method : List.of("8aff7aac", "f6b1d812")) {
                if (TANGENT.equals(next)) break;
                assertThat(autoPilot).isTrue();
                assertThat(next).startsWith(method);
                complete(context());
                var offer = context();
                next = chooseGoal(offer, true);
                activate(offer, next);
            }
            assertThat(next).as("Compare the instant with an interval").isEqualTo(TANGENT);
            newChat();
            JsonNode continued = context();
            assertTangentExercise(continued);
            assertThat(continued.at("/activeGoal/description").asText()).containsOnlyOnce("Diese Vorbereitung hilft dir");
            motionTrace.add(Map.of("step", "continue", "preparation", activeId(continued)));
            motionTrace.add(Map.of("step", "learning", "goal", activeId(continued)));
            complete(continued);
            newChat();
            assertThat(learnerService.getMastery(learnerId).get(next)).isEqualTo(1.0);
            // The common cart trace deliberately excludes the new preliminary exercises.
            var trace = VIEWS.resolveSibling("quality/learning-units/math-physics-learning-flow-20261214-st-motion-v1/chat-seki.json");
            assertThat(mapper.<JsonNode>valueToTree(motionTrace)).isEqualTo(mapper.readTree(trace.toFile()));
        } else {
            continueAfterCart(walk, autoPilot);
            if ("DE-SL".equals(walk.jurisdiction())) {
                assertThat(learnerService.getMastery(learnerId).get(MECHANICS_DECK)).isEqualTo(1.0);
                assertThat(focusIds()).singleElement().asString().endsWith(":structure:physics-sl-unit-j7");
                motionTrace.add(Map.of("step", "continue", "section", "physics-sl-unit-j7"));
                var trace = VIEWS.resolveSibling("quality/learning-units/applications/chat-measurement-sl.json");
                assertThat(mapper.<JsonNode>valueToTree(motionTrace)).isEqualTo(mapper.readTree(trace.toFile()));
            }
        }
    }

    private void firstMeasurement(Walk walk, boolean autoPilot) throws Exception {
        createLearner(walk, autoPilot);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).isEmpty();
        assertThat(learnerService.getMastery(learnerId).values()).allMatch(value -> value == 0.0);
        newChat();
        assertThat(descend(chain(walk))).isTrue();
        List<String> unit = focusIds();
        assertThat(unit).hasSize(1);
        JsonNode start = context();
        assertThat(chooseGoal(start, autoPilot)).isEqualTo(walk.opening());
        JsonNode opening = activate(start, walk.opening());
        assertThat(opening.at("/activeGoalContext/unitIntroduction/promise").asText()).isNotBlank();
        assertThat(navigationOptions(read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of())))
                .noneMatch(ids -> ids.contains(unit.getFirst()));
        motionTrace.add(Map.of("step", "entry", "goal", activeId(opening), "section", walk.node()));
        JsonNode blocked = write(ClaudeV1Contract.TOOL_SET_MASTERY, opening,
                Map.of("goalId", activeId(opening))).required("context");
        assertThat(blocked.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        assertThat(frontierIds(blocked)).isEmpty();
        var combined = new ArrayList<>(unit);
        combined.addAll(PREPARATION);
        // Navigate straight from the answer. A fresh chat must not be required to discover this step.
        choosePublishedFocus(blocked, combined);
        newChat();
        assertThat(navigationOptions(read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of())))
                .doesNotContain(unit);
        var open = new LinkedHashSet<>(PREPARATION);
        while (!open.isEmpty()) {
            JsonNode offer = context();
            assertThat(frontierIds(offer)).isSubsetOf(open);
            String next = chooseGoal(offer, autoPilot);
            assertThat(open.remove(next)).as("published prerequisite %s", next).isTrue();
            JsonNode active = activate(offer, next);
            if (next.startsWith("25593605") || next.startsWith("80c232f1") || next.startsWith("ae67bcf1")) {
                JsonNode exercise = active.at("/activeGoalContext/practiceExercise");
                assertThat(exercise.required("prompt").asText()).isNotBlank();
                assertThat(exercise.required("evidenceCriteria").isEmpty()).isFalse();
            }
            complete(active);
        }
        newChat();
        JsonNode ready = context();
        assertThat(chooseGoal(ready, autoPilot)).startsWith("ce431132");
        assertThat(focusIds()).containsExactlyInAnyOrderElementsOf(combined);
        if (!autoPilot) choosePublishedFocus(ready, unit);
        newChat();
        finishOpenedMotion(walk, autoPilot, false, true, true);
    }

    private void interveningMathematics(Walk measurement, Walk unit) throws Exception {
        var inChat = new LinkedHashSet<>(placedUnder(measurement));
        // The extra physics preparation uses RATE. Supply it only after the learner has earned RATE.
        inChat.addAll(List.of(RATE, LINE, MOTION_MEAN));
        // Proportional functions are prior knowledge. Two points on a line that
        // does not pass through the origin must still be interpreted in chat.
        assertThat(creditExternalPrerequisites(unit, inChat))
                .contains("f3167cab-bb23-4bb9-8a27-22e3c5015d44")
                .allSatisfy(id -> assertThat(landscapes.getLandscapeIdForGoal(id)).as(id).isEqualTo(MATHEMATICS));
        assertThat(learnerService.getMastery(learnerId)).doesNotContainKeys(RATE, LINE, TANGENT, MOTION_MEAN);
    }

    static Stream<Arguments> fullCourses() {
        return Stream.of("SN", "SL", "ST").flatMap(land -> motionWalks(land, "CrossStage"))
                .flatMap(walk -> Stream.of(Arguments.of(walk, true), Arguments.of(walk, false)));
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("fullCourses")
    void returnToTheCartAndReadTheSpeedometer(Walk laws, boolean autoPilot) throws Exception {
        Walk measurement = new Walk(laws.name(), PHYSICS, laws.jurisdiction(), laws.stage(), laws.course(),
                laws.viewFile(), "physics-motion-measurement", MEASUREMENT_OPENING);
        Walk unit = new Walk(laws.name(), PHYSICS, laws.jurisdiction(), laws.stage(), laws.course(),
                laws.viewFile(), "physics-motion-and-acceleration", null);
        assertThat(chain(laws)).endsWith(unit.node(), laws.node());
        firstMeasurement(measurement, autoPilot);
        verifyCourses(laws, projection());
        assertThat(learnerService.getMastery(learnerId).get(MECHANICS_DECK)).isZero();
        interveningMathematics(measurement, unit);
        newChat();
        finishMotionSection(laws, autoPilot, true, true);
        assertThat(learnerService.getMastery(learnerId).get(MECHANICS_DECK)).isZero();
        assertThat(continueAfterCart(laws, autoPilot)).isEqualTo(TANGENT);
        newChat();
        learnTangent(false);
        // The early measurement is a separate visit. This later focus contains only
        // three of the four skills, so it already offers the individual speedometer task.
        var closed = assessTangent(autoPilot, null);
        // AutoPilot stays with the two preparations and the selected unit.
        assertThat(focusIds().contains(RATE)).isEqualTo(autoPilot);
        assertThat(focusIds().contains(LINE)).isEqualTo(autoPilot);
        // The voluntary closing is still visible and has no invented result.
        int expectedTotal = autoPilot ? 10 : 8;
        assertThat(closed.at("/progress/totalGoals").asInt(-1)).isEqualTo(expectedTotal);
        assertThat(closed.at("/progress/masteredGoals").asInt(-1)).isEqualTo(expectedTotal - 1);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(MOTION_CLOSING, 0.0)).isZero();
        String focus = focusIds().stream().filter(id -> id.endsWith(":structure:" + unit.node())).findFirst().orElseThrow();
        var later = new LinkedHashSet<>(placedUnder(unit));
        assertThat(later.remove(MOTION_CLOSING)).isTrue();
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(focus)))
                .containsExactlyInAnyOrderElementsOf(later);
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(focus, MOTION_CLOSING)))
                .containsExactlyInAnyOrderElementsOf(placedUnder(unit));
        String course = focus.substring(0, focus.length() - unit.node().length()) + chain(unit).getFirst();
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(course)))
                .contains(MOTION_CLOSING).doesNotContain(TANGENT_EXAM, "cd182a3c-be23-5f5a-87f6-0898ea16cb74");
        assertThat(closed.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(closed.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(closed.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        // Only this external prerequisite remains before the return to accelerated motion.
        var earned = learnerService.getMastery(learnerId);
        assertThat(earned).containsEntry(RATE, 1.0).containsEntry(LINE, 1.0).containsEntry(TANGENT, 1.0);
        assertThat(earned.getOrDefault(MOTION_MEAN, 0.0)).isZero();
        assertThat(creditExternalPrerequisites(unit, Set.of(TANGENT))).containsExactly(MOTION_MEAN);
        newChat();
        String next = continueAfterCart(unit, autoPilot);
        assertThat(activeId(context())).isEqualTo(next);
        var trace = VIEWS.resolveSibling("quality/learning-units/applications/chat-two-visits.json");
        assertThat(mapper.<JsonNode>valueToTree(motionTrace)).isEqualTo(mapper.readTree(trace.toFile()));
    }

    @Override
    int completedPreparations(Walk walk, int step, boolean autoPilot) {
        // AutoPilot can continue in the published focus without a second selection.
        if (!autoPilot) return 0;
        var extra = MEASUREMENT_OPENING.equals(walk.opening()) ? PREPARATION
                : step >= 1 ? List.of(RATE, LINE) : List.<String>of();
        assertThat(focusIds()).hasSize(1 + extra.size()).containsAll(extra);
        return extra.size();
    }

    @Override
    JsonNode beforeMotionStep(Walk walk, int step, boolean autoPilot, JsonNode offer) throws Exception {
        if (!CART_OPENING.equals(walk.opening()) || step != 1) return offer;
        assertThat(offer.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        var unit = focusIds();
        assertThat(unit).hasSize(1);
        choosePublishedFocus(offer, List.of(unit.getFirst(), RATE, LINE));
        // Compare intervals, then find the slope and the intercept of a new journey.
        // With AutoPilot the backend chooses. Otherwise the learner may pick either open goal.
        var open = new LinkedHashSet<>(List.of(RATE, LINE));
        while (!open.isEmpty()) {
            JsonNode needed = context();
            assertThat(frontierIds(needed)).isSubsetOf(open);
            String next = chooseGoal(needed, autoPilot);
            assertThat(open.remove(next)).as("preparation before uniform motion").isTrue();
            var active = activate(needed, next);
            JsonNode exercise = active.at("/activeGoalContext/practiceExercise");
            assertThat(exercise.required("prompt").asText()).contains(RATE.equals(next)
                    ? new String[] { "$30\\,\\mathrm{cm}$", "$12\\,\\mathrm{cm}$", "zwei Fahrten" }
                    : new String[] { "26 cm", "10 cm", "Ursprung" });
            assertThat(exercise.required("evidenceCriteria").isEmpty()).isFalse();
            complete(active);
        }
        if (!autoPilot) choosePublishedFocus(context(), unit);
        newChat();
        assertThat(learnerService.getMastery(learnerId)).containsEntry(RATE, 1.0).containsEntry(LINE, 1.0);
        return context();
    }

    private void choosePublishedFocus(JsonNode before, List<String> expected) throws Exception {
        JsonNode nav = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        assertThat(nav.required("stateVersion")).isEqualTo(before.required("stateVersion"));
        var options = navigationOptions(nav);
        if (expected.size() > 1) {
            assertThat(options.indexOf(expected)).as("keep wider choices first").isPositive();
            assertThat(nav.path("navigationOptions").get(options.indexOf(expected)).path("title").asText())
                    .startsWith("Vorwissen für ");
        }
        assertThat(options).containsOnlyOnce(expected);
        write(ClaudeV1Contract.TOOL_SET_FOCUS, nav, Map.of("goalIds", expected));
        assertThat(focusIds()).containsExactlyInAnyOrderElementsOf(expected);
    }

    private List<List<String>> navigationOptions(JsonNode nav) {
        return StreamSupport.stream(nav.required("navigationOptions").spliterator(), false)
                .map(option -> StreamSupport.stream(option.required("goalIds").spliterator(), false)
                        .map(JsonNode::asText).toList()).toList();
    }
}
