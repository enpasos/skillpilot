package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class ClaudeV1UpperMotionIntegrationTest extends ClaudeV1SectionWalkSupport {
    static Stream<Arguments> courses() {
        return upperMotionCourses("ST", "BB");
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("courses")
    void finishUpperCartAndFollowTangent(Walk walk, boolean autoPilot) throws Exception {
        walkUpperMotion(walk, autoPilot);
    }

    /** The block on the accuracy of a prediction closes with its own task. */
    private static final String PREDICTION_CLOSING = "c4b23663-92e2-5c2c-b33d-60a087f9a291";

    static Stream<Arguments> nationalMeasurements() {
        return Stream.of("SekII", "CrossStage").flatMap(stage -> motionWalks("DE", stage))
                .flatMap(walk -> Stream.of(PREDICTION, LIMITS)
                        .filter(extension -> extension == PREDICTION || !"GK".equals(walk.course()))
                        .flatMap(extension -> Stream.of(false, true).map(autoPilot -> Arguments.of(walk, autoPilot, extension))));
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}, {2}")
    @MethodSource("nationalMeasurements")
    void finishNationalMeasurement(Walk course, boolean autoPilot, MotionExtension extension) throws Exception {
        boolean prediction = extension == PREDICTION;
        // The extra topic has a learning place in the LK view only, also when both profiles are selected.
        String view = prediction ? course.viewFile() : course.viewFile().replace("-gk.view.json", "-lk.view.json");
        String section = prediction ? "e5aeee62-98e5-5e14-a939-1d475ccf2a20" : "45bba9ee-8538-5222-8926-0d5cd4777dca";
        Walk walk = new Walk(course.name(), PHYSICS, "DE", course.stage(), course.course(), view, section, null);
        createLearner(walk, autoPilot);
        Object projection = projection();
        verifyCourses(walk, projection);
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        String exam = prediction ? PREDICTION_CLOSING : extension.exam();
        Set<String> own = Set.of(extension.goal(), exam, extension.deck());
        assertThat(scope.seedAtomicGoalIds()).containsAll(own);
        assertThat(placedUnder(walk)).contains(extension.goal(), exam);
        // The individual check on predictions belongs to three Länder. The block has its own task instead.
        if (prediction) assertThat(scope.learningAtomicGoalIds()).doesNotContain(extension.exam());
        var path = chain(walk);
        if (prediction) assertThat(path).endsWith("physics-e1", section);
        else assertThat(path).contains("physics-extensions");
        // The combined course offers a single upper stage between the root and the semester or extensions.
        if ("CrossStage".equals(course.stage()) && "GK+LK".equals(course.course())) {
            assertThat(path).startsWith("physics-root", prediction ? "physics-sekii-gk" : "physics-sekii-lk");
            path.set(1, "physics-sekii-gk-lk");
        }
        // The unrelated chaos lesson must not advance any prerequisites of this measurement.
        var prior = creditExternalPrerequisites(walk, Set.of(), prediction ? placedUnder(walk) : own);
        assertThat(prior).doesNotContainAnyElementsOf(own).doesNotContain(TANGENT, TANGENT_EXAM);
        var deck = learnerService.getClientState(learnerId, extension.deck());
        assertThat(deck.excludedCardIds()).isEmpty();
        assertThat(deck.lockedCardIds()).containsExactly(extension.card());
        newChat();
        assertThat(descend(path)).isTrue();
        if (prediction) {
            Set<String> reviewed = new LinkedHashSet<>();
            Set<String> cards = Set.of("physics_e_cov_001", "physics_e1_uncertainty_notation");
            for (String id : List.of("8aff7aac-321b-5172-ac55-877876bfd2cd", "f6b1d812-ce8b-5852-b417-e6c29b533c7a",
                    "b615830a-e8b0-5754-81e0-99da98343a8d", "f23fdfa9-38b6-5157-8301-ed302476c456")) {
                var lesson = startOfferedGoal(autoPilot, id);
                assertThat(lesson.at("/activeGoal/description").asText()).isNotBlank();
                motionTrace.add(Map.of("step", "learning", "goal", activeId(lesson)));
                complete(lesson);
                var ready = practiseDueCards(context(), reviewed, cards);
                if (id.startsWith("8aff7aac")) assertThat(reviewed).containsExactly("physics_e_cov_001");
                if (id.startsWith("f6b1d812")) {
                    assertThat(reviewed).containsExactlyInAnyOrderElementsOf(cards);
                    checkCards(ready, cards, 0);
                    motionTrace.add(Map.of("step", "cards", "checked", reviewed.stream().sorted().toList(), "deck", MECHANICS_DECK));
                }
            }
        }
        if (prediction) {
            learnMotionExtension(extension, autoPilot, section);
            var offer = context();
            assertThat(chooseGoal(offer, autoPilot)).isEqualTo(exam);
            passBlockClosing(offer, exam);
            return;
        }
        finishMotionExtension(extension, autoPilot, section);
        var trace = VIEWS.resolveSibling("quality/learning-units/math-physics-learning-flow-20261215-measurement-uncertainty-v1")
                .resolve("chat-de-limits.json");
        assertThat(mapper.<JsonNode>valueToTree(motionTrace)).isEqualTo(mapper.readTree(trace.toFile()));
    }
}
