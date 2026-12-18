package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

/** The camera applies two measurements. Passing it does not certify the cart's four independent skills. */
class ClaudeV1MotionCameraIntegrationTest extends ClaudeV1SectionWalkSupport {
    private static final String PROTOCOL = "f13ca187-b680-5f47-b4ad-76bd474bd8a2";
    private static final String FREE_FALL = "f41e4e30-794e-5ce4-ba5e-cc72712cd691";
    private static final String MEASURE = "ce431132-dfc4-42c2-aff6-bd72035190f8";
    private static final String UNIFORM = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
    private static final String AREA = "1e459a1b-4159-5049-84eb-9928129c1610";
    private static final String ERRORS = "8aff7aac-321b-5172-ac55-877876bfd2cd";
    private static final String BOUNDS = "f6b1d812-ce8b-5852-b417-e6c29b533c7a";
    private static final String CAMERA = "ee7d5f3d-858f-59d6-89b0-e5a7f437f458";
    private static final String FALL = "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e";
    private static final List<String> CORE_EXAMS = List.of("cd182a3c-be23-5f5a-87f6-0898ea16cb74",
            "74cc92a7-129c-5ba0-a4cc-96d89b68b458", "092df3f3-a556-547b-a9cc-3c50e9bbedc2", TANGENT_EXAM);
    private static final Set<String> FIRST_CARDS = Set.of(DIAGRAM_CARD, "physics_e_cov_008", TANGENT_CARD);
    private static final Set<String> FALL_CARDS = Set.of("physics_e1_drop_log", "physics_motion_signed_area",
            "physics_motion_velocity_triangle", "physics_e_cov_007", "physics_e_cov_009", "physics_e_cov_001",
            "physics_e1_uncertainty_notation", "physics_e_cov_010");

    static Stream<Arguments> courses() {
        return Stream.of("SekII", "G8", "G9", "CrossStage").flatMap(model -> {
            String stage = model.equals("SekII") ? model : "CrossStage";
            String duration = model.startsWith("G") ? model : null;
            return motionWalks("HE", stage).map(w -> new Walk(w.name() + " " + model, PHYSICS, "DE-HE", stage, w.course(),
                    duration == null ? w.viewFile() : w.viewFile().replace(".view.json", "-" + model.toLowerCase(java.util.Locale.ROOT) + ".view.json"),
                    "physics-e1-uniform-motion", CART_OPENING, duration));
        }).flatMap(walk -> Stream.of(Arguments.of(walk, true), Arguments.of(walk, false)));
    }

    private static Walk section(Walk w, String node, String opening) {
        return new Walk(w.name(), PHYSICS, w.jurisdiction(), w.stage(), w.course(), w.viewFile(), node, opening, w.durationModel());
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("courses")
    void predict(Walk walk, boolean autoPilot) throws Exception {
        Walk fall = section(walk, "physics-e1-accelerated-and-free-fall", FALL);
        // Supply outside prerequisites only. Do not supply the first lesson when testing the second.
        prepareMotionWalk(section(walk, "physics-e1-motion", null), autoPilot);
        Object projection = projection();
        Set<String> views = invoke(projection, "compositionViewIds");
        String prefix = walk.stage().equals("SekII") ? "de-he-gym-sekii-physics-" : "de-he-gym-physics-";
        String suffix = walk.durationModel() == null ? "" : "-" + walk.durationModel().toLowerCase(java.util.Locale.ROOT);
        var expected = Stream.of(walk.course().split("[+]"))
                .map(course -> prefix + course.toLowerCase(java.util.Locale.ROOT) + suffix).toList();
        assertThat(views.stream().flatMap(v -> Stream.of(v.replaceFirst("^merged:", "").split("[+]")))
                .filter(v -> v.contains("-physics-")).toList()).containsExactlyInAnyOrderElementsOf(expected);
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        assertThat(scope.seedAtomicGoalIds()).contains(CAMERA, MEASURE, UNIFORM, AREA, TANGENT, ERRORS, BOUNDS, MOTION_CLOSING)
                .containsAll(CORE_EXAMS);
        var before = learnerService.getMastery(learnerId);
        for (String id : List.of(CAMERA, MEASURE, UNIFORM, AREA, TANGENT, ERRORS, BOUNDS)) {
            assertThat(before.getOrDefault(id, 0.0)).as(id).isZero();
        }

        assertThat(descend(chain(walk))).isTrue();
        var cards = new LinkedHashSet<String>();
        for (String id : List.of(CART_OPENING, MEASURE, UNIFORM, TANGENT)) {
            var offer = practiseDueCards(context(), cards, FIRST_CARDS);
            assertThat(chooseGoal(offer, autoPilot)).isEqualTo(id);
            var active = activate(offer, id);
            if (id.equals(TANGENT)) assertTangentExercise(active);
            learn(active, id, CART_OPENING);
        }
        var ready = practiseDueCards(context(), cards, FIRST_CARDS);
        assertThat(cards).containsExactlyInAnyOrderElementsOf(FIRST_CARDS);
        checkCards(ready, FIRST_CARDS, 0);
        motionTrace.add(Map.of("step", "cards", "checked", cards.stream().sorted().toList()));

        // A second visit starts the free-fall unit on the same account.
        newChat();
        var first = learnerService.getMastery(learnerId);
        for (String id : List.of(MEASURE, UNIFORM, TANGENT)) assertThat(first).containsEntry(id, 1.0);
        assertThat(descend(chain(fall))).isTrue();
        var seen = new LinkedHashSet<String>();
        var lessons = placedUnder(fall);
        while (!seen.contains(CAMERA)) {
            var offer = practiseDueCards(context(), cards, FALL_CARDS);
            if (!seen.contains(BOUNDS)) {
                assertThat(frontierIds(offer)).doesNotContain(CAMERA);
                assertThat(activeId(offer)).isNotEqualTo(CAMERA);
            }
            String id = chooseGoal(offer, autoPilot);
            assertThat(id).as("after %s, offered %s", seen, frontierIds(offer)).isIn(lessons);
            if (seen.isEmpty()) assertThat(id).isEqualTo(FALL);
            assertThat(seen.add(id)).as("new step %s", id).isTrue();
            JsonNode active = activate(offer, id);
            if (id.equals(CAMERA)) {
                assertThat(seen).containsSubsequence(ERRORS, BOUNDS, CAMERA);
                assertThat(cards).contains("physics_e_cov_001", "physics_e1_uncertainty_notation");
                motionTrace.add(Map.of("step", "cards", "reviewed", List.of("physics_e_cov_001", "physics_e1_uncertainty_notation")));
                assessCamera(active);
            } else if (id.equals(PROTOCOL)) {
                passMotionAssessment(active, id, 20);
            } else if (id.equals(FREE_FALL)) {
                passMotionAssessment(active, id, 26);
            } else {
                learn(active, id, FALL);
            }
        }
        newChat();
        var after = learnerService.getMastery(learnerId);
        assertThat(after).containsEntry(CAMERA, 1.0).containsEntry(ERRORS, 1.0).containsEntry(BOUNDS, 1.0);
        for (String exam : CORE_EXAMS) {
            assertThat(before.getOrDefault(exam, 0.0)).as(exam).isZero();
            assertThat(after.getOrDefault(exam, 0.0)).as(exam).isZero();
        }
        var follow = practiseDueCards(context(), cards, FALL_CARDS);
        if (activeId(follow).isBlank() && learnable(follow).isEmpty()) {
            assertThat(descend(chain(section(walk, "physics-e1-motion", null)))).isTrue();
            follow = context();
        }
        String next = chooseGoal(follow, autoPilot);
        assertThat(next).isNotBlank().isNotIn(seen);
        assertThat(activeId(activate(follow, next))).isEqualTo(next);
        assertThat(next).isIn(PROTOCOL, FREE_FALL);
        motionTrace.add(Map.of("step", "continue", "anotherTask", true));
        passMotionAssessment(context(), next, next.equals(PROTOCOL) ? 20 : 26);
        // The next visit has an explicit assignment of the four individual exams.
        // This fixture changes only the saved focus. The joint task is a different assignment.
        learnerService.setPlannedGoals(learnerId, new LinkedHashSet<>(CORE_EXAMS));
        newChat();
        assertThat(focusIds()).containsExactlyInAnyOrderElementsOf(CORE_EXAMS);
        for (String id : CORE_EXAMS) {
            JsonNode offer = context();
            assertThat(frontierIds(offer)).doesNotContain(MOTION_CLOSING);
            if (!id.equals(activeId(offer))) {
                assertThat(frontierIds(offer)).contains(id);
                write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, offer, Map.of("goalId", id, "redirect", !activeId(offer).isBlank()));
            }
            var attempt = context();
            assertThat(activeId(attempt)).isEqualTo(id);
            var retry = retryMotionAssessment(attempt, id);
            passMotionAssessment(retry, id, id.equals(TANGENT_EXAM) ? 6 : 10);
            assertThat(learnerService.getMastery(learnerId)).containsEntry(id, 1.0);
        }
        var result = learnerService.getMastery(learnerId);
        for (String id : CORE_EXAMS) assertThat(result).containsEntry(id, 1.0);
        assertThat(result).containsEntry(CAMERA, 1.0);
        assertThat(result.getOrDefault(MOTION_CLOSING, 0.0)).isZero();
        assertThat(descend(chain(section(walk, "physics-e-phase", null)))).isTrue();
        var proceed = context();
        String option = chooseGoal(proceed, autoPilot);
        assertThat(option).isNotBlank().isNotIn(CORE_EXAMS).isNotEqualTo(CAMERA);
        assertThat(activeId(activate(proceed, option))).isEqualTo(option);
        motionTrace.add(Map.of("step", "continue", "corePassed", true));
        // The protocol can come before or after the camera. It has its own assessment.
        var observed = motionTrace.stream().filter(event -> !PROTOCOL.equals(event.get("goal"))
                && !FREE_FALL.equals(event.get("goal"))).toList();
        var trace = VIEWS.resolveSibling("quality/learning-units/applications/chat-camera.json");
        assertThat(mapper.<JsonNode>valueToTree(observed)).isEqualTo(mapper.readTree(trace.toFile()));
    }

    static Stream<Arguments> nationalCourses() {
        return upperMotionCourses("DE");
    }

    @ParameterizedTest(name = "E1 camera, {0}, AutoPilot {1}")
    @MethodSource("nationalCourses")
    void applyBothMeasurements(Walk course, boolean autoPilot) throws Exception {
        Walk practice = section(course, "physics-e1-practice", null);
        createLearner(practice, autoPilot);
        Object projection = projection();
        verifyCourses(practice, projection);
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        assertThat(scope.seedAtomicGoalIds()).contains(CAMERA, UNIFORM, BOUNDS);
        assertThat(placedUnder(practice)).contains(CAMERA);
        var path = chain(practice);
        assertThat(path).endsWith("physics-e1", practice.node());
        // The combined course offers a single upper stage between the root and the semester or extensions.
        if ("CrossStage".equals(course.stage()) && "GK+LK".equals(course.course())) {
            assertThat(path).startsWith("physics-root", "physics-sekii-gk");
            path.set(1, "physics-sekii-gk-lk");
        }
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        assertThat(graph.get(CAMERA).getRequires()).containsExactlyInAnyOrder(UNIFORM, BOUNDS);
        var supplied = creditExternalPrerequisites(practice, Set.of(), Set.of(CAMERA));
        assertThat(supplied).contains(MEASURE, UNIFORM, ERRORS, BOUNDS).doesNotContain(AREA, TANGENT, CAMERA)
                .allSatisfy(id -> assertThat(graph.get(id).getExamData()).isNull());
        newChat();
        assertThat(descend(path)).isTrue();
        // Request this additional task explicitly, without giving credit for any other task in E1.
        var offer = context();
        if (!CAMERA.equals(activeId(offer))) {
            assertThat(frontierIds(offer)).contains(CAMERA);
            write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, offer,
                    Map.of("goalId", CAMERA, "redirect", !activeId(offer).isBlank()));
        }
        var attempt = context();
        assertThat(activeId(attempt)).isEqualTo(CAMERA);
        assertThat(attempt.toString()).doesNotContain("solutionContent", "passingPoints", "evaluationCapability");
        motionTrace.add(Map.of("step", "pause", "goal", CAMERA, "section", practice.node()));
        newChat();
        var resumed = context();
        assertThat(activeId(resumed)).isEqualTo(CAMERA);
        assertThat(resumed.at("/activeGoal/examData/task")).isEqualTo(attempt.at("/activeGoal/examData/task"));
        motionTrace.add(Map.of("step", "resume", "goal", CAMERA));
        assessCamera(resumed);
        var earned = learnerService.getMastery(learnerId);
        assertThat(earned).containsEntry(CAMERA, 1.0);
        for (String id : CORE_EXAMS) assertThat(earned.getOrDefault(id, 0.0)).isZero();
        assertThat(earned.getOrDefault(MOTION_CLOSING, 0.0)).isZero();
        var trace = VIEWS.resolveSibling("quality/learning-units/applications/chat-de-camera.json");
        assertThat(mapper.<JsonNode>valueToTree(motionTrace)).isEqualTo(mapper.readTree(trace.toFile()));
    }

    private void learn(JsonNode active, String id, String opening) throws Exception {
        JsonNode exercise = active.at("/activeGoalContext/practiceExercise");
        if (id.equals(opening)) {
            var intro = active.at("/activeGoalContext/unitIntroduction");
            if (intro.isMissingNode()) intro = active.at("/focusedUnitContext/unitIntroduction");
            assertThat(intro.required("orientationGoalId").asText()).isEqualTo(opening);
            assertThat(intro.required("question").asText()).isNotBlank();
        } else if (Set.of(MEASURE, UNIFORM, AREA, TANGENT, ERRORS, BOUNDS).contains(id)) {
            assertThat(exercise.required("prompt").asText()).isNotBlank();
            assertThat(exercise.required("evidenceCriteria").isEmpty()).isFalse();
        }
        if (id.equals(ERRORS)) assertThat(exercise.required("prompt").asText()).contains("40 cm", "Gruppe A", "Gruppe B");
        if (id.equals(BOUNDS)) {
            assertThat(exercise.required("prompt").asText()).contains("12,4 cm", "21,0 cm", "Spielzeugauto");
            assertThat(exercise.required("evidenceCriteria").toString()).contains("gegenläufige", "Tempo");
            motionTrace.add(Map.of("step", "pause", "goal", id));
            newChat();
            active = context();
            assertThat(activeId(active)).isEqualTo(id);
            assertThat(active.at("/activeGoalContext/practiceExercise")).isEqualTo(exercise);
            motionTrace.add(Map.of("step", "resume", "goal", id));
        }
        complete(active);
        motionTrace.add(Map.of("step", id.equals(opening) ? "entry" : "learning", "goal", id));
    }

    private void assessCamera(JsonNode attempt) throws Exception {
        assertThat(attempt.at("/activeGoal/examData/task").asText()).contains("Kamera", "1,90", "0,50");
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", CAMERA));
        assertThat(evaluation.required("solutionContent").asText()).isNotBlank();
        assertThat(evaluation.required("instruction").asText()).contains("begründe jeden Abzug konkret", "fehlende Belege");
        var scoring = evaluation.required("scoring");
        assertThat(scoring.required("maxPoints").asInt()).isEqualTo(17);
        assertThat(scoring.required("passingPoints").asInt()).isEqualTo(14);
        var steps = scoring.required("steps");
        assertThat(steps.size()).isEqualTo(8);
        assertThat(steps.get(1).required("id").asText()).isEqualTo("A2");
        assertThat(steps.get(1).required("description").asText()).contains("quantitativ", "Gegengrenze");
        motionTrace.add(Map.of("step", "feedback", "goal", CAMERA, "missingCriterion", "A2"));
        var retry = retryAfterFeedback(attempt, CAMERA, evaluation, List.of(13, 13.5));
        passMotionAssessment(retry, CAMERA, 17);
    }
}
