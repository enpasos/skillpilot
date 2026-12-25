package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.domain.Mastery;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class ClaudeV1MotionHandoverIntegrationTest extends ClaudeV1SectionWalkSupport {
    private static final String LAWS = "262f807a-30d0-503e-986f-856cbd048e8e";
    private static final String HANDOVER = "627f0953-1c61-5215-922e-158b39b78428";
    private static final String LOG = "e0004439-ed34-5caf-858a-6107918224eb";
    private static final String LAW_CARD = "physics_e_cov_009";
    private static final Set<String> CARDS = Set.of(DIAGRAM_CARD, TANGENT_CARD, "physics_e_cov_008",
            "physics_e1_drop_log", "physics_motion_signed_area", "physics_motion_velocity_triangle",
            "physics_motion_mean_acceleration_sign", "physics_e_cov_007", LAW_CARD);
    // The Hessian course spans both stages: the lower-stage deck brings this card on changes per time interval,
    // whose goal the learner has already passed when the walk starts.
    private static final Set<String> CROSS_STAGE_CARDS =
            Stream.concat(CARDS.stream(), Stream.of("physics_seki_c07")).collect(Collectors.toUnmodifiableSet());

    static Stream<Arguments> courses() {
        return Stream.concat(motionWalks("HE", "CrossStage"), motionWalks("DE", "SekII"))
                .filter(w -> "GK".equals(w.course()))
                .flatMap(w -> Stream.of(Arguments.of(w, false), Arguments.of(w, true)));
    }

    private static Walk section(Walk w, String node) {
        return new Walk(w.name(), PHYSICS, w.jurisdiction(), w.stage(), w.course(), w.viewFile(), node, null);
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("courses")
    void resumeTheTwoClocksThenTestTheHandoverAndContinue(Walk walk, boolean autoPilot) throws Exception {
        boolean hessen = "DE-HE".equals(walk.jurisdiction());
        Set<String> cards = hessen ? CROSS_STAGE_CARDS : CARDS;
        Walk motion = section(walk, hessen ? "physics-e1-motion" : "e731801c-04dd-58b8-b8fc-834a821ab26f");
        Walk fall = section(walk, "physics-e1-accelerated-and-free-fall");
        Walk lesson = hessen ? fall : motion;
        Walk exam = hessen ? section(walk, "physics-e-phase") : motion;
        // Passing the handover says nothing about the other task on accelerated motion.
        String other = hessen ? "f13ca187-b680-5f47-b4ad-76bd474bd8a2" : "bc2d44e7-f3e1-57ae-9f00-52fc50150e6a";

        createLearner(walk, autoPilot);
        Object projection = projection();
        verifyCourses(walk, projection);
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        assertThat(scope.seedAtomicGoalIds()).contains(LAWS, HANDOVER, other);
        assertThat(placedUnder(lesson)).contains(LAWS);
        assertThat(placedUnder(exam)).contains(HANDOVER);
        assertThat(placedUnder(motion).contains(HANDOVER)).isEqualTo(!hessen);

        // Start just before the laws. In Hessen the learner also knows how to log the drop.
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var deps = new CompletionProfileCompiler().normalizePrerequisites(graph);
        assertThat(deps.directPrerequisites(HANDOVER)).contains(LAWS);
        var prior = new LinkedHashSet<>(deps.transitivePrerequisites(LAWS));
        if (hessen) {
            prior.add("b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e");
            prior.add(LOG);
            prior.addAll(deps.transitivePrerequisites(LOG));
        }
        prior.retainAll(scope.learningAtomicGoalIds());
        assertThat(prior).doesNotContain(LAWS, HANDOVER).allSatisfy(id -> assertThat(graph.get(id).getExamData()).isNull());
        var learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        newChat();
        assertThat(descend(chain(hessen ? exam : motion))).isTrue();
        JsonNode before = context();
        assertThat(frontierIds(before)).doesNotContain(HANDOVER);
        assertThat(activeId(before)).isNotEqualTo(HANDOVER);

        assertThat(descend(chain(lesson))).isTrue();
        var reviewed = new LinkedHashSet<String>();
        JsonNode offer = practiseDueCards(context(), reviewed, cards);
        assertThat(reviewed).doesNotContain(LAW_CARD);
        if (autoPilot) assertThat(chooseGoal(offer, true)).as("offered %s", frontierIds(offer)).isEqualTo(LAWS);
        JsonNode active = activate(offer, LAWS);
        JsonNode exercise = active.at("/activeGoalContext/practiceExercise");
        assertThat(exercise.required("prompt").asText()).contains("Mia", "Stoppuhr", "4 s, 6 s und 8 s");
        assertThat(exercise.required("evidenceCriteria").toString()).contains("Zeitabstand", "Ort und Ortsänderung");
        assertThat(exercise.toString()).doesNotContain("\"solution\"", "\"hint\"", "Päckchens");
        newChat();
        JsonNode resumed = context();
        assertThat(activeId(resumed)).isEqualTo(LAWS);
        assertThat(resumed.at("/activeGoalContext/practiceExercise")).isEqualTo(exercise);
        complete(resumed);
        assertThat(learnerService.getMastery(learnerId)).containsEntry(LAWS, 1.0);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(HANDOVER, 0.0)).isZero();

        practiseDueCards(context(), reviewed, cards);
        assertThat(descend(chain(exam))).isTrue();
        // An explicit learner request may select this offered task even when AutoPilot started another one.
        JsonNode ready = practiseDueCards(context(), reviewed, cards);
        if (!HANDOVER.equals(activeId(ready))) {
            assertThat(frontierIds(ready)).contains(HANDOVER);
            JsonNode started = write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, ready,
                    Map.of("goalId", HANDOVER, "redirect", !activeId(ready).isBlank()));
            assertNoAnswers(started);
        }
        JsonNode attempt = context();
        assertThat(activeId(attempt)).isEqualTo(HANDOVER);
        assertThat(attempt.at("/activeGoal/examData/task").asText())
                .contains("Päckchens", "Filmzeit \\(3\\,\\mathrm{s}\\)", "zwei Ortsmessungen", "zweier möglicher Fahrten")
                .contains("Zeit-Ort-Diagramm");
        assertNoAnswers(attempt);
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", HANDOVER));
        assertThat(evaluation.required("solutionContent").asText()).contains("\\(-0{,}5\\,\\mathrm{m}\\)", "\\(-4\\,\\mathrm{m}\\)");
        JsonNode scoring = evaluation.required("scoring");
        assertThat(scoring.required("maxPoints").asDouble()).isEqualTo(20);
        assertThat(scoring.required("passingPoints").asDouble()).isEqualTo(17);
        JsonNode steps = scoring.required("steps");
        assertThat(steps.size()).isEqualTo(5);
        for (int i = 0; i < steps.size(); i++) {
            assertThat(steps.get(i).required("id").asText()).isEqualTo("handover_" + (i + 1));
            assertThat(steps.get(i).required("points").asDouble()).isEqualTo(4);
        }
        assertThat(steps.at("/3/description").asText()).contains("Rückrechnung");
        assertThat(steps.at("/4/description").asText()).contains("verschiedenen Endgeschwindigkeiten");
        JsonNode retry = retryAfterFeedback(attempt, HANDOVER, evaluation, List.of(16, 16.5));
        assertNoAnswers(retry);
        passMotionAssessment(retry, HANDOVER, 17);
        newChat();
        var earned = learnerService.getMastery(learnerId);
        assertThat(earned).containsEntry(LAWS, 1.0).containsEntry(HANDOVER, 1.0);
        assertThat(earned.getOrDefault(other, 0.0)).isZero();
        if (!hessen) {
            // The national block ends at the handover. Continue in its semester via chat.
            var path = chain(exam);
            assertThat(path).endsWith("physics-e1", exam.node());
            assertThat(descend(path.subList(0, path.size() - 1))).isTrue();
        }
        JsonNode follow = practiseDueCards(context(), reviewed, cards);
        String next = chooseGoal(follow, autoPilot);
        assertThat(next).isNotBlank().isNotIn(LAWS, HANDOVER);
        assertThat(activeId(activate(follow, next))).isEqualTo(next);
    }

    private static void assertNoAnswers(JsonNode context) {
        assertThat(context.toString()).doesNotContain("solutionContent", "passingPoints", "evaluationCapability",
                "practiceExercise", "handover_1", "−0,5 m", "−4 m", "v_B = −1",
                "-0{,}5\\\\,\\\\mathrm{m}", "-4\\\\,\\\\mathrm{m}", "v_B=-1");
    }
}
