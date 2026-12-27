package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

/** One joint assignment in the national course. Scores simulate coach writes, never an observed experiment. */
class ClaudeV1MotionClosingIntegrationTest extends ClaudeV1SectionWalkSupport {
    private static final String MEASURE = "ce431132-dfc4-42c2-aff6-bd72035190f8";
    private static final String UNIFORM = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
    private static final String AREA = "1e459a1b-4159-5049-84eb-9928129c1610";
    private static final String CLOSING = "eb19a416-1df6-5016-b7ef-1f0b99d42c46";
    private static final List<String> LESSONS = List.of(CART_OPENING, MEASURE, UNIFORM, TANGENT, AREA);
    // Individual checks of the Länder. The course without a Land closes each block with its own task instead.
    private static final Set<String> SINGLES = Set.of("cd182a3c-be23-5f5a-87f6-0898ea16cb74",
            "74cc92a7-129c-5ba0-a4cc-96d89b68b458", "092df3f3-a556-547b-a9cc-3c50e9bbedc2", TANGENT_EXAM);
    private static final Set<String> CARDS = Set.of(DIAGRAM_CARD, "physics_e_cov_008", "physics_motion_signed_area",
            "physics_motion_velocity_triangle", TANGENT_CARD);

    @Test
    void courseRootKeepsAnExplicitAdditionalExam() throws Exception {
        var course = motionWalks("MV", "CrossStage").filter(walk -> "GK".equals(walk.course())).findFirst().orElseThrow();
        createLearner(course, false);
        verifyCourses(course, projection());
        String root = "bf980fff-b62b-4ea4-a20d-31681a7ad785";
        var required = learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(root));
        assertThat(required).contains(CLOSING).doesNotContainAnyElementsOf(SINGLES);

        var requested = new LinkedHashSet<>(List.of(TANGENT_EXAM, TANGENT, CLOSING, root));
        assertThat(learnerService.setPlannedGoals(learnerId, requested)).containsExactlyInAnyOrder(root, TANGENT_EXAM);
        assertThat(focusIds()).containsExactlyInAnyOrder(root, TANGENT_EXAM);
        var restored = learnerService.getPlannedGoals(learnerId);
        assertThat(restored).containsExactlyInAnyOrder(root, TANGENT_EXAM);
        var expected = new LinkedHashSet<>(required);
        expected.add(TANGENT_EXAM);
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, restored))
                .containsExactlyInAnyOrderElementsOf(expected);
        assertThat(learnerService.setPlannedGoals(learnerId, Set.of(root))).containsExactly(root);
    }

    static Stream<Arguments> courses() {
        return Stream.of("SekII", "CrossStage").flatMap(stage -> motionWalks("DE", stage))
                .flatMap(walk -> Stream.of(Arguments.of(walk, false), Arguments.of(walk, true)));
    }

    @ParameterizedTest(name = "S1.06, {0}, AutoPilot {1}")
    @MethodSource("courses")
    void measureExplainAndFindTheStart(Walk unit, boolean autoPilot) throws Exception {
        prepareMotionWalk(unit, autoPilot);
        Object projection = projection();
        verifyCourses(unit, projection);
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        var goals = new LinkedHashSet<>(LESSONS);
        goals.add(CLOSING);
        goals.addAll(NATIONAL_CLOSINGS);
        assertThat(placedUnder(unit)).containsExactlyInAnyOrderElementsOf(goals);
        assertThat(scope.seedAtomicGoalIds()).containsAll(goals).doesNotContainAnyElementsOf(SINGLES);
        assertThat(scope.learningAtomicGoalIds()).doesNotContainAnyElementsOf(SINGLES);
        var before = learnerService.getMastery(learnerId);
        for (String id : goals) assertThat(before.getOrDefault(id, 0.0)).as(id).isZero();
        assertThat(learnerService.getClientState(learnerId, MECHANICS_DECK).lockedCardIds()).containsAll(CARDS);

        // Stay in the parent. Selecting a child would explicitly ask for its separate assessments.
        assertThat(descend(chain(unit))).isTrue();
        var cards = new LinkedHashSet<String>();
        for (String id : LESSONS) {
            var offer = passBlockClosings(autoPilot, cards);
            assertClosedBlocks(id.equals(TANGENT) ? 1 : id.equals(AREA) ? 2 : 0);
            assertThat(frontierIds(offer)).doesNotContain(CLOSING);
            var active = start(offer, autoPilot, id);
            if (id.equals(CART_OPENING)) {
                var intro = active.at("/activeGoalContext/unitIntroduction");
                if (intro.isMissingNode()) intro = active.at("/focusedUnitContext/unitIntroduction");
                assertThat(intro.required("orientationGoalId").asText()).isEqualTo(id);
                assertThat(intro.required("question").asText()).contains("Wagen");
                assertThat(intro.required("promise").asText()).contains("Umkehr");
            } else {
                var exercise = active.at("/activeGoalContext/practiceExercise");
                assertThat(exercise.required("evidenceCriteria").isEmpty()).isFalse();
                var prompt = exercise.required("prompt").asText();
                if (id.equals(MEASURE)) {
                    assertThat(cards).isEmpty();
                    assertThat(prompt).contains("mindestens acht", "Bildabstände", "Pause", "Messgenauigkeit");
                    motionTrace.add(Map.of("step", "pause", "goal", activeId(active)));
                    newChat();
                    active = context();
                    assertThat(activeId(active)).isEqualTo(id);
                    assertThat(active.at("/activeGoalContext/practiceExercise")).isEqualTo(exercise);
                    motionTrace.add(Map.of("step", "resume", "goal", activeId(active)));
                } else if (id.equals(UNIFORM)) {
                    assertThat(prompt).contains("11 und 31 cm", "mindestens vier Marken");
                } else if (id.equals(AREA)) {
                    assertThat(prompt).contains("Flächen", "Zeitachse", "Ortsänderung");
                } else {
                    assertTangentExercise(active);
                }
            }
            var saved = complete(active).required("context");
            // The saved result already names the step that a fresh context suggests. With AutoPilot nothing is suggested.
            assertThat(suggested(saved)).isEqualTo(suggested(context()));
            if (autoPilot) assertThat(suggested(saved)).isNull();
            else assertThat(suggested(saved)).isIn(frontierIds(saved));
            motionTrace.add(Map.of("step", id.equals(CART_OPENING) ? "entry" : "learning", "goal", activeId(active)));
        }
        var ready = practiseDueCards(context(), cards, CARDS);
        assertThat(cards).containsExactlyInAnyOrderElementsOf(CARDS);
        checkCards(ready, CARDS, 0);
        motionTrace.add(Map.of("step", "cards", "checked", cards.stream().sorted().toList()));
        newChat();
        var closable = passBlockClosings(autoPilot, cards);
        assertClosedBlocks(3);
        var attempt = start(closable, autoPilot, CLOSING);
        assertNoAnswers(attempt);
        assertThat(attempt.at("/activeGoal/examData/task").asText()).contains("eigenes unverändertes Protokoll",
                "gleichförmige Fahrt", "Tachoanzeige", "Wo muss sie starten?", "was Pia zählt")
                .contains("A zählt 20 Punkte, B bis E zählen je 10 Punkte.")
                .doesNotContain("Bestanden ab");

        var evaluation = evaluation();
        var scoring = evaluation.required("scoring");
        assertThat(scoring.required("maxPoints").asDouble()).isEqualTo(60);
        assertThat(scoring.required("passingPoints").asDouble()).isEqualTo(51);
        var steps = scoring.required("steps");
        var criteria = List.of("acht eigene", "drei gerichteten Mittelwerte", "alle vier Messbereiche",
                "Momentangeschwindigkeit aus der Tangente", "Rückrechnung vom Endort auf den Startort",
                "Unterscheidung von Bildern und Zeitabständen");
        assertThat(steps.size()).isEqualTo(criteria.size());
        for (int i = 0; i < criteria.size(); i++) {
            assertThat(steps.get(i).required("id").asText()).isEqualTo("camera_" + (i + 1));
            assertThat(steps.get(i).required("points").asDouble()).isEqualTo(10);
            assertThat(steps.get(i).required("description").asText()).contains(criteria.get(i));
        }
        // Five complete criteria with one missing cannot pass. A fresh chat keeps the attempt,
        // but obtains a new capability before reporting a corrected answer at the exact threshold.
        motionTrace.add(Map.of("step", "feedback", "goal", activeId(attempt),
                "missingCriterion", steps.get(5).required("id").asText()));
        var retry = retryAfterFeedback(attempt, CLOSING, evaluation, List.of(50, 50.5));
        assertNoAnswers(retry);
        int threshold = scoring.required("passingPoints").asInt();
        var passed = write(ClaudeV1Contract.TOOL_SET_MASTERY, retry, Map.of("goalId", CLOSING, "earnedPoints", threshold,
                "evaluationCapability", evaluation().required("evaluationCapability").asText()));
        assertThat(passed.required("savedGoalId").asText()).isEqualTo(CLOSING);
        motionTrace.add(Map.of("step", "assessment", "goal", activeId(retry), "acceptedPoints", threshold));
        newChat();
        var closed = passBlockClosings(autoPilot, cards);
        var earned = learnerService.getMastery(learnerId);
        assertThat(NATIONAL_CLOSINGS).allSatisfy(id -> assertThat(earned).containsEntry(id, 1.0));
        for (String lesson : LESSONS) assertThat(earned).containsEntry(lesson, 1.0);
        assertThat(earned).containsEntry(CLOSING, 1.0);
        for (String id : SINGLES) assertThat(earned.getOrDefault(id, 0.0)).as(id).isZero();
        assertThat(activeId(closed)).isBlank();
        assertThat(learnable(closed)).isEmpty();
        assertThat(closed.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(closed.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        String next = continueAfterCart(unit, autoPilot);
        assertThat(activeId(context())).isEqualTo(next);
        motionTrace.add(Map.of("step", "continue", "outsideUnit", !goals.contains(next)));
        var trace = VIEWS.resolveSibling("quality/learning-units/applications/chat-motion-closing.json");
        // The course now teaches the tangent before the turning point, because the closing task of the turning point uses
        // it. The reviewed trace names these two lessons in the former order.
        var reviewed = new ArrayList<>(motionTrace);
        Collections.swap(reviewed, lessonStep(TANGENT), lessonStep(AREA));
        assertThat(mapper.<JsonNode>valueToTree(reviewed)).isEqualTo(mapper.readTree(trace.toFile()));
    }

    private int lessonStep(String goalId) {
        return motionTrace.indexOf(Map.of("step", "learning", "goal", goalId));
    }

    // Each block of the course without a Land ends with a task of its own. The joint task connects the blocks.
    // The reviewed trace holds the lessons and the joint task only.
    private JsonNode passBlockClosings(boolean autoPilot, Set<String> cards) throws Exception {
        while (true) {
            var offer = practiseDueCards(context(), cards, CARDS);
            boolean open = !activeId(offer).isBlank() || !learnable(offer).isEmpty();
            String next = open ? chooseGoal(offer, autoPilot) : null;
            if (next == null || !NATIONAL_CLOSINGS.contains(next)) return offer;
            passBlockClosing(offer, next);
        }
    }

    /** A block is closed before the next one starts, with AutoPilot as well as by the first offer. */
    private void assertClosedBlocks(int count) {
        var earned = learnerService.getMastery(learnerId);
        var closed = NATIONAL_CLOSINGS.stream().filter(id -> earned.getOrDefault(id, 0.0) == 1.0).toList();
        assertThat(closed).as("closed blocks").isEqualTo(NATIONAL_CLOSINGS.subList(0, count));
    }

    private JsonNode start(JsonNode offer, boolean autoPilot, String expected) throws Exception {
        assertThat(frontierIds(offer)).doesNotContainAnyElementsOf(SINGLES);
        var chosen = chooseGoal(offer, autoPilot);
        assertThat(chosen).as("offered %s", frontierIds(offer)).isEqualTo(expected);
        if (activeId(offer).isBlank()) {
            assertThat(autopilotChoice(offer)).isEqualTo(autoPilot ? chosen : null);
            assertThat(frontierIds(offer)).contains(chosen);
            var started = write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, offer, Map.of("goalId", chosen));
            if (CLOSING.equals(chosen)) assertNoAnswers(started);
            offer = context();
        }
        assertThat(activeId(offer)).isEqualTo(expected);
        return offer;
    }

    private JsonNode evaluation() throws Exception {
        var result = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", CLOSING));
        assertThat(result.required("solutionContent").asText()).contains("ersetzt keine Messung",
                "18{,}5", "50 Abstände");
        assertThat(result.required("evaluationCapability").asText()).isNotBlank();
        return result;
    }

    private static void assertNoAnswers(JsonNode context) {
        assertThat(context.toString()).doesNotContain("solutionContent", "passingPoints", "evaluationCapability",
                "practiceExercise", "camera_1", "ersetzt keine Messung", "18{,}5", "18,5 m", "50 Abstände");
    }
}
