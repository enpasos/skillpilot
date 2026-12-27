package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class ClaudeV1MotionFilmIntegrationTest extends ClaudeV1SectionWalkSupport {
    private static final String MEAN = "19872eeb-cfb0-5251-9a54-faaccb780fe1";
    private static final String DECK = "327d1635-b6fe-546d-a779-3c82b57b6f62";
    private static final String CARD = "physics_motion_mean_acceleration_sign";
    private static final String FILM = "3c5bfda6-7bce-5857-ba47-51e2f367a034";
    private static final String WINDOWS = "677a192d-8bbe-57fc-bb7a-1c1ed5fba32b";
    private static final String EXPERIMENT = "7c2a3450-9b82-54e6-b302-358a964b34ec";
    private static final String MODEL = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
    private static final String LAWS = "262f807a-30d0-503e-986f-856cbd048e8e";

    @ParameterizedTest(name = "BY 8, AutoPilot {0}")
    @ValueSource(booleans = {false, true})
    void fromLiftToFilmAndOwnMeasurement(boolean autoPilot) throws Exception {
        var unit = new Walk("BY 8", PHYSICS, "DE-BY", "SekI", null,
                "physik/de-by-seki.view.json", "physics-motion-mean-acceleration", null);
        prepareMotionWalk(unit, autoPilot);
        Object projection = projection();
        verifyCourses(unit, projection);
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        assertThat(scope.seedAtomicGoalIds()).contains(MEAN, DECK, FILM, WINDOWS, EXPERIMENT);
        var path = chain(unit);
        assertThat(path).contains("physics-by-year-8");
        assertThat(placedUnder(unit)).contains(MEAN, DECK, FILM, WINDOWS);
        var before = learnerService.getMastery(learnerId);
        for (String id : List.of(MEAN, DECK, FILM, WINDOWS, EXPERIMENT, TANGENT, MODEL, LAWS)) {
            assertThat(before.getOrDefault(id, 0.0)).as("prior %s", id).isZero();
        }

        assertThat(descend(path)).isTrue();
        JsonNode start = context();
        assertThat(frontierIds(start)).doesNotContain(FILM);
        assertThat(learnerService.getClientState(learnerId, DECK).lockedCardIds()).containsExactly(CARD);
        JsonNode lift = next(start, autoPilot, MEAN);
        var practice = lift.at("/activeGoalContext/practiceExercise");
        assertThat(practice.required("prompt").asText()).contains("Aufzug", "$-5\\,\\mathrm{m/s}$", "$-2\\,\\mathrm{m/s}$");
        assertThat(practice.required("evidenceCriteria").toString()).contains("Zwischenwerte", "Anfangswert");
        complete(lift);

        JsonNode due = context();
        assertThat(due.at("/cardStep/practiceAction/arguments/goalId").asText()).isEqualTo(DECK);
        var reviewed = new LinkedHashSet<String>();
        JsonNode ready = practiseDueCards(due, reviewed, Set.of(CARD));
        assertThat(reviewed).containsExactly(CARD);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(DECK, 0.0)).isZero();
        checkCards(ready, Set.of(CARD), 0);
        newChat();
        assertThat(learnerService.getMastery(learnerId)).containsEntry(MEAN, 1.0).containsEntry(DECK, 1.0);

        JsonNode film = next(context(), autoPilot, FILM);
        assertThat(film.at("/activeGoal/examData/task").asText())
                .contains("\\(2{,}5\\,\\mathrm{s}\\)", "fehlende Anzeige", "= 0\\,\\mathrm{m/s}\\)");
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", FILM));
        assertThat(evaluation.required("solutionContent").asText()).isNotBlank();
        var scoring = evaluation.required("scoring");
        assertThat(scoring.required("maxPoints").asInt()).isEqualTo(20);
        assertThat(scoring.required("passingPoints").asInt()).isEqualTo(17);
        var steps = scoring.required("steps");
        assertThat(steps.size()).isEqualTo(5);
        assertThat(steps.get(2).required("description").asText()).contains("Schnittzeit", "andere mögliche Umkehrzeit");
        assertThat(steps.get(3).required("description").asText()).contains("Rückrechnung");
        assertThat(steps.get(4).required("description").asText()).contains("arithmetisches Mittel");
        // Omitting the cut-time argument leaves at most 16 points. Resume the same attempt in a new chat.
        assertThat(steps.get(2).required("points").asInt()).isEqualTo(4);
        JsonNode resumed = retryAfterFeedback(film, FILM, evaluation, List.of(16, 16.5));
        passMotionAssessment(resumed, FILM, 17);

        newChat();
        JsonNode measurement = next(context(), autoPilot, WINDOWS);
        var experiment = measurement.at("/activeGoalContext/practiceExercise");
        assertThat(experiment.required("prompt").asText()).contains("$20$ Bildabstände", "eigene Messung");
        assertThat(experiment.required("evidenceCriteria").toString()).contains("Abstand der Fenstermitten", "eigenen Aufbau");
        // The film supplies no evidence that the learner has carried out a real experiment.
        var after = learnerService.getMastery(learnerId);
        assertThat(after).containsEntry(FILM, 1.0);
        for (String id : List.of(WINDOWS, EXPERIMENT, TANGENT, MODEL, LAWS)) {
            assertThat(after.getOrDefault(id, 0.0)).as("after film %s", id).isZero();
        }
    }

    private JsonNode next(JsonNode offer, boolean autoPilot, String expected) throws Exception {
        String id = chooseGoal(offer, autoPilot);
        assertThat(id).as("offered %s", frontierIds(offer)).isEqualTo(expected);
        if (activeId(offer).isBlank()) assertThat(autopilotChoice(offer)).isEqualTo(autoPilot ? id : null);
        return activate(offer, id);
    }
}
