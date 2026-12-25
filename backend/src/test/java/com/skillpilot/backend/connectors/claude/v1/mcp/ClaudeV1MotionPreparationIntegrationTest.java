package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.composition.TaskUnitPlacement;
import com.skillpilot.backend.domain.Mastery;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

/** These courses exercise the cart as preparation only. A later course task tests the chat handoff. */
class ClaudeV1MotionPreparationIntegrationTest extends ClaudeV1SectionWalkSupport {
    static final String MEASURE = "ce431132-dfc4-42c2-aff6-bd72035190f8";
    static final String UNIFORM = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
    static final String AREA = "1e459a1b-4159-5049-84eb-9928129c1610";
    static final String CHANGE = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
    static final String TRAFFIC = "dfd2628f-b44e-51b3-86e8-99158861be8c";
    static final String FIELD = "d044ffb0-eba1-5063-bd71-ee1d351b036f";
    static final List<String> PREPARATION = List.of(MEASURE, UNIFORM, AREA, TANGENT, CHANGE);

    static Stream<Arguments> courses() {
        var lower = new Walk("RP Sek I", PHYSICS, "DE-RP", "SekI", null,
                "physik/de-rp-seki.view.json", "physics-rp-source-lower-additional", null);
        var upper = Stream.of("BY", "BW").flatMap(land -> motionWalks(land, "SekII"))
                .map(w -> new Walk(w.name(), PHYSICS, w.jurisdiction(), w.stage(), w.course(), w.viewFile(),
                        w.jurisdiction().equals("DE-BY") ? "physics-by-ph11-1" : "physics-bw-q11-12-topic-814409581a6f", null));
        return Stream.concat(Stream.of(lower), upper)
                .flatMap(walk -> Stream.of(Arguments.of(walk, true), Arguments.of(walk, false)));
    }

    private void assertNoMotionCards(JsonNode active) {
        assertThat(active.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(active.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(active.at("/cardStep/practiceAction").isObject()).isFalse();
        assertThat(active.at("/cardStep/checkAction").isObject()).isFalse();
    }

    /** Cards of earlier topics may wait in the box. The preparation itself must add none. */
    private int boxWithoutMotionCards(JsonNode context, int before) {
        if (!activeId(context).isBlank()) {
            assertNoMotionCards(context);
            return before;
        }
        int box = context.at("/cardStep/boxCards").asInt(-1);
        assertThat(box).isNotNegative();
        if (before >= 0) assertThat(box).isEqualTo(before);
        return box;
    }

    private Set<String> segment(Walk walk, boolean withPreparation) throws Exception {
        var ids = new LinkedHashSet<>(placedUnder(walk, withPreparation));
        if ("GK+LK".equals(walk.course())) {
            ids.addAll(placedUnder(new Walk(walk.name(), PHYSICS, walk.jurisdiction(), walk.stage(), "LK",
                    walk.viewFile().replace("-gk.view.json", "-lk.view.json"), walk.node(), null), withPreparation));
        }
        return ids;
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("courses")
    void prepare(Walk walk, boolean autoPilot) throws Exception {
        createLearner(walk, autoPilot);
        Object projection = projection();
        verifyCourses(walk, projection);
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        String assessment = walk.stage().equals("SekI") ? TRAFFIC : FIELD;
        assertThat(scope.learningAtomicGoalIds()).containsAll(PREPARATION).contains(assessment, MOTION_MEAN)
                .doesNotContain(MECHANICS_DECK, TANGENT_EXAM, MOTION_MEAN_DECK)
                .noneMatch(id -> id.startsWith("cd182a3c") || id.startsWith("74cc92a7") || id.startsWith("092df3f3"));
        assertThat(scope.seedAtomicGoalIds()).doesNotContainAnyElementsOf(PREPARATION)
                .doesNotContain(MOTION_MEAN).contains(assessment);
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var deps = new com.skillpilot.backend.completion.CompletionProfileCompiler().normalizePrerequisites(graph);
        // Isolate this return to the cart. No credit for the measurement, its successors or any exam.
        assertThat(deps.transitivePrerequisites(assessment)).containsAll(PREPARATION);
        Set<String> prior = new LinkedHashSet<>(deps.transitivePrerequisites(assessment));
        assertThat(deps.directPrerequisites(CHANGE)).contains(AREA, TANGENT, MOTION_MEAN);
        boolean split = "DE-BY".equals(walk.jurisdiction());
        Walk ramp = new Walk(walk.name(), PHYSICS, walk.jurisdiction(), walk.stage(), walk.course(),
                walk.viewFile(), split ? "physics-by-ph11-2" : walk.node(), null);
        var targets = segment(walk, false);
        if (split) {
            assertThat(segment(walk, true)).contains(MEASURE, UNIFORM).doesNotContain(AREA, TANGENT, CHANGE);
            assertThat(segment(ramp, true)).contains(AREA, TANGENT, CHANGE).doesNotContain(MEASURE, UNIFORM);
            targets.addAll(segment(ramp, false));
        } else {
            assertThat(segment(walk, true)).containsAll(PREPARATION);
        }
        for (String id : targets) {
            prior.addAll(deps.transitivePrerequisites(id));
            if (graph.get(id).getExamData() == null) prior.add(id);
        }
        prior.removeIf(id -> PREPARATION.contains(id) || deps.transitivePrerequisites(id).contains(MEASURE));
        prior.retainAll(scope.learningAtomicGoalIds());
        assertThat(prior).contains(MOTION_MEAN).allSatisfy(id -> assertThat(graph.get(id).getExamData()).as(id).isNull());
        var learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        newChat();
        assertThat(descend(chain(walk))).isTrue();
        motionTrace.add(Map.of("step", "entry", "role", "preparation"));
        // On returning in the next Bavarian section the speed comparison comes first.
        // Both that comparison and the signed area must precede the ramp.
        var order = split ? List.of(MEASURE, UNIFORM, TANGENT, AREA, CHANGE) : PREPARATION;
        int earlierCards = -1;
        for (String id : order) {
            if (split && TANGENT.equals(id)) {
                var learned = learnerService.getMastery(learnerId);
                assertThat(learned).containsEntry(MEASURE, 1.0).containsEntry(UNIFORM, 1.0);
                for (String later : List.of(AREA, TANGENT, CHANGE)) {
                    assertThat(learned.getOrDefault(later, 0.0)).as(later).isZero();
                }
                newChat();
                assertThat(descend(chain(ramp))).as("return to %s in chat", ramp).isTrue();
                earlierCards = -1;
            }
            JsonNode offer = context();
            earlierCards = boxWithoutMotionCards(offer, earlierCards);
            String next = autoPilot ? chooseGoal(offer, true) : id;
            assertThat(next).as(walk.name()).isEqualTo(id);
            JsonNode active = activate(offer, next);
            JsonNode exercise = active.at("/activeGoalContext/practiceExercise");
            assertThat(exercise.required("prompt").asText()).isNotBlank();
            assertNoMotionCards(active);
            assertThat(exercise.required("evidenceCriteria").isEmpty()).isFalse();
            if (id.equals(TANGENT)) {
                motionTrace.add(Map.of("step", "pause", "goal", id));
                assertTangentExercise(active);
                newChat();
                active = context();
                assertThat(activeId(active)).isEqualTo(id);
                assertThat(active.at("/activeGoalContext/practiceExercise")).isEqualTo(exercise);
                motionTrace.add(Map.of("step", "resume", "goal", id));
            }
            if (id.equals(CHANGE)) assertRampExercise(active);
            complete(active);
            motionTrace.add(Map.of("step", "learning", "goal", id));
        }
        boxWithoutMotionCards(context(), earlierCards);
        motionTrace.add(Map.of("step", "cards", "offered", false));
        var learned = learnerService.getMastery(learnerId);
        for (String id : PREPARATION) assertThat(learned).containsEntry(id, 1.0);
        // A later visit on the same account. Only the intervening topics are supplied.
        var newPrior = new LinkedHashSet<>(deps.transitivePrerequisites(assessment));
        newPrior.retainAll(scope.learningAtomicGoalIds());
        newPrior.removeAll(learnerService.getMastery(learnerId).keySet());
        assertThat(newPrior).doesNotContainAnyElementsOf(PREPARATION);
        assertThat(newPrior).isNotEmpty().allSatisfy(id -> assertThat(graph.get(id).getExamData()).isNull());
        masteries.saveAllAndFlush(newPrior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        newChat();
        if (assessment.equals(FIELD)) {
            Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
            var moves = placements.values().stream().flatMap(result -> result.moves().stream())
                    .filter(row -> row.taskId().equals(assessment)).map(TaskUnitPlacement.Placement::unit).toList();
            assertThat(moves).hasSize(1);
            var practice = new Walk(walk.name(), PHYSICS, walk.jurisdiction(), walk.stage(), walk.course(),
                    walk.viewFile(), moves.getFirst(), null);
            assertThat(descend(chain(practice))).isTrue();
        }
        // The learner explicitly asks for this *offered* course task even with AutoPilot on.
        JsonNode offer = context();
        if (!assessment.equals(activeId(offer))) {
            assertThat(frontierIds(offer)).contains(assessment);
            write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, offer, Map.of("goalId", assessment, "redirect", !activeId(offer).isBlank()));
        }
        JsonNode attempt = context();
        assertThat(activeId(attempt)).isEqualTo(assessment);
        assertThat(attempt.at("/activeGoal/examData/task").asText()).isNotBlank();
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", assessment));
        assertThat(evaluation.required("solutionContent").asText()).isNotBlank();
        assertThat(evaluation.required("instruction").asText()).contains("begründe jeden Abzug konkret", "fehlende Belege");
        JsonNode scoring = evaluation.required("scoring");
        boolean traffic = assessment.equals(TRAFFIC);
        int pass = traffic ? 12 : 10;
        int maximum = traffic ? 16 : 12;
        assertThat(scoring.required("passingPoints").asInt()).isEqualTo(pass);
        assertThat(scoring.required("maxPoints").asInt()).isEqualTo(maximum);
        JsonNode omitted = scoring.required("steps").get(traffic ? 5 : 1);
        assertThat(omitted.required("id").asText()).isEqualTo(traffic ? "B_URT" : "k2");
        assertThat(omitted.required("description").asText()).contains(traffic ? "Beurteilung" : "Anfangsbewegung");
        int score = maximum - omitted.required("points").asInt();
        assertThat(score).isLessThan(pass);
        motionTrace.add(Map.of("step", "feedback", "goal", assessment, "missingCriterion", omitted.required("id").asText()));
        var retry = retryAfterFeedback(attempt, assessment, evaluation, List.of(score, pass - 0.5));
        passMotionAssessment(retry, assessment, maximum);
        newChat();
        assertThat(learnerService.getMastery(learnerId)).containsEntry(assessment, 1.0);
        var follow = context();
        var next = chooseGoal(follow, autoPilot);
        assertThat(next).isNotBlank().isNotEqualTo(assessment).isNotIn(PREPARATION);
        assertThat(activeId(activate(follow, next))).isEqualTo(next);
        motionTrace.add(Map.of("step", "continue", "outsidePreparation", true));
        var trace = VIEWS.resolveSibling("quality/learning-units/applications/chat-ramp.json");
        assertThat(mapper.<JsonNode>valueToTree(motionTrace))
                .isEqualTo(mapper.readTree(trace.toFile()).required(traffic ? "traffic" : split ? "fieldReturn" : "field"));
    }
}
