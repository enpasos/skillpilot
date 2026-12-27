package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** A migrated account with no course filter. This is the repository catalog, not a selectable German course. */
class ClaudeV1MotionCatalogIntegrationTest extends ClaudeV1SectionWalkSupport {
    private static final String E = "942de15b-32f1-5713-80e5-e7aeb8749fc4";
    private static final String METHODS = "1e9ec823-384b-5e5f-974c-4ce224d05c19";
    private static final String UNCERTAINTY = "0dd6d3f9-a92f-564c-a730-6772619c7bf8";
    private static final String MOTION = "65ddd780-0323-45d1-8f94-5e31bf28da23";
    private static final String CART = "7b025a5d-2fac-5a6c-9713-2ecb7c854c86";
    private static final String TRIP = "8343c3eb-db9f-585f-b8a8-3bf721ad6f10";
    private static final String RATE = "13b338eb-f761-5817-9058-11043b9cb253";
    private static final String ERRORS = "8aff7aac-321b-5172-ac55-877876bfd2cd";
    private static final String BOUNDS = "f6b1d812-ce8b-5852-b417-e6c29b533c7a";
    private static final String ROUNDING = "b615830a-e8b0-5754-81e0-99da98343a8d";
    private static final String MEASURE = "ce431132-dfc4-42c2-aff6-bd72035190f8";
    private static final String UNIFORM = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
    private static final String AREA = "1e459a1b-4159-5049-84eb-9928129c1610";
    private static final String PREDICT = "ec183d9d-9d14-534c-a106-b788f3c8844a";
    private static final String LIMITS = "fb45c7a0-61e2-553b-aeac-5c815b1870b7";
    private static final String CAMERA = "ee7d5f3d-858f-59d6-89b0-e5a7f437f458";
    private static final String ACCELERATION = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
    private static final String FIRST_EXAM = "cd182a3c-be23-5f5a-87f6-0898ea16cb74";
    private static final Map<String, Integer> PASS = Map.of(FIRST_EXAM, 10, TANGENT_EXAM, 6,
            "74cc92a7-129c-5ba0-a4cc-96d89b68b458", 10, "092df3f3-a556-547b-a9cc-3c50e9bbedc2", 10,
            "13f07a51-71a4-5d5e-aa41-f50efa800590", 17, "7837d03e-8ab8-5b59-bb0b-db4eb3f83e91", 10);
    private static final Map<String, Set<String>> CARDS = Map.of(
            ERRORS, Set.of("physics_e_cov_001"), BOUNDS, Set.of("physics_e1_uncertainty_notation"),
            MEASURE, Set.of(DIAGRAM_CARD), UNIFORM, Set.of("physics_e_cov_008"), TANGENT, Set.of(TANGENT_CARD),
            AREA, Set.of("physics_motion_signed_area", "physics_motion_velocity_triangle"),
            PREDICT, Set.of("physics_motion_prediction_check"), LIMITS, Set.of("physics_motion_limits_fit_all"));
    private static final Map<String, String> DECKS = Map.of(
            PREDICT, "c1812ded-4ed2-50af-80ae-7f3e52af9b1a", LIMITS, "3bf7cf08-daa9-556b-9f02-7c83914be8f6");
    private final Set<String> reviewed = new LinkedHashSet<>();
    private int verifiedMechanics;
    private String pendingCheck;
    private boolean areaCheckDeferred;

    @Test
    void catalogFocusKeepsOnlyTheExplicitAdditionalExamAlongsideTheWholeUnit() throws Exception {
        migrateAndPrepare(false);
        var requested = new LinkedHashSet<>(List.of(TANGENT_EXAM, TANGENT, MOTION_CLOSING, CART));
        assertThat(learnerService.setPlannedGoals(learnerId, requested)).containsExactlyInAnyOrder(CART, TANGENT_EXAM);
        assertThat(focusIds()).containsExactlyInAnyOrder(CART, TANGENT_EXAM);
        var restored = learnerService.getPlannedGoals(learnerId);
        assertThat(restored).containsExactlyInAnyOrder(CART, TANGENT_EXAM);
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, restored))
                .contains(TANGENT_EXAM, MOTION_CLOSING).doesNotContain(FIRST_EXAM);
        // The measurement alone still requires its own exam. It is redundant as an extra focus here.
        assertThat(learnerService.setPlannedGoals(learnerId, Set.of(TRIP, FIRST_EXAM))).containsExactly(TRIP);
        assertThat(learnerService.setPlannedGoals(learnerId, Set.of(CART))).containsExactly(CART);
    }

    @ParameterizedTest(name = "Catalog S1.06, AutoPilot {0}")
    @ValueSource(booleans = {false, true})
    void readTheCameraAndStillDemonstrateEachSkill(boolean autoPilot) throws Exception {
        var earlierAssignment = migrateAndPrepare(autoPilot);
        newChat();
        enter("bf980fff-b62b-4ea4-a20d-31681a7ad785", E, METHODS);
        learn(request(RATE), RATE);
        assertThat(learnerService.getMastery(learnerId)).containsEntry(RATE, 1.0);
        enter(UNCERTAINTY);
        for (String id : List.of(ERRORS, BOUNDS, ROUNDING)) step(autoPilot, Set.of(id));

        // A later visit returns to the same account after the measurement methods.
        newChat();
        assertThat(learnerService.getMastery(learnerId)).containsEntry(ROUNDING, 1.0);
        enter(METHODS, E, MOTION, CART);
        step(autoPilot, Set.of(CART_OPENING));
        enter(TRIP);
        for (String id : List.of(MEASUREMENT_OPENING, MEASURE, FIRST_EXAM)) step(autoPilot, Set.of(id));
        enter(CART);
        step(autoPilot, Set.of(UNIFORM));

        newChat();
        assertThat(learnerService.getMastery(learnerId)).containsEntry(UNIFORM, 1.0);
        // The learner asks for this offered application in its parent unit, before the other assessments.
        enter(MOTION);
        JsonNode attempt = request(CAMERA);
        assertThat(attempt.at("/activeGoal/examData/task").asText()).contains("Kamera", "1,90", "0,50");
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", CAMERA));
        assertThat(evaluation.at("/scoring/passingPoints").asInt()).isEqualTo(14);
        assertThat(evaluation.at("/scoring/steps/1/description").asText()).contains("quantitativ", "Gegengrenze");
        motionTrace.add(Map.of("step", "feedback", "goal", CAMERA, "missingCriterion", "A2"));
        var retry = retryAfterFeedback(attempt, CAMERA, evaluation, List.of(13, 13.5));
        passMotionAssessment(retry, CAMERA, 17);
        // Return with the precise earlier set of goals, including the individual exams.
        // This is a saved-focus fixture, not a way to enter the current joint assignment.
        learnerService.setPlannedGoals(learnerId, earlierAssignment);
        newChat();
        assertThat(focusIds()).containsExactlyInAnyOrderElementsOf(earlierAssignment);
        var remaining = new LinkedHashSet<>(PASS.keySet());
        remaining.remove(FIRST_EXAM);
        remaining.addAll(List.of(AREA, TANGENT, PREDICT, LIMITS));
        var after = learnerService.getMastery(learnerId);
        assertThat(after).containsEntry(CAMERA, 1.0).containsEntry(FIRST_EXAM, 1.0);
        for (String id : remaining) assertThat(after.getOrDefault(id, 0.0)).as(id).isZero();

        assertThat(frontierIds(context())).doesNotContain(MOTION_CLOSING);
        while (!remaining.isEmpty()) remaining.remove(step(autoPilot, remaining));
        assertThat(pendingCheck).isNull();
        assertThat(areaCheckDeferred).isEqualTo(autoPilot);
        var done = learnerService.getMastery(learnerId);
        for (String exam : PASS.keySet()) assertThat(done).containsEntry(exam, 1.0);
        assertThat(done.getOrDefault(MOTION_CLOSING, 0.0)).isZero();
        assertThat(reviewed).containsExactlyInAnyOrderElementsOf(CARDS.values().stream().flatMap(Set::stream).toList());
        enter("bf980fff-b62b-4ea4-a20d-31681a7ad785", E, MOTION);
        if (areaCheckDeferred) {
            var parent = context();
            assertThat(parent.at("/cardStep/checkAction/arguments/practiceScopeId").asText()).isEqualTo(MOTION);
            checkCards(parent, CARDS.get(AREA), verifiedMechanics);
            motionTrace.add(Map.of("step", "cards", "checked", CARDS.get(AREA).stream().sorted().toList()));
        }
        assertThat(request(ACCELERATION).at("/activeGoalContext/practiceExercise/prompt").asText()).isNotBlank();
        motionTrace.add(Map.of("step", "continue", "goal", ACCELERATION));
        var trace = VIEWS.resolveSibling("quality/learning-units/applications/chat-catalog.json");
        assertThat(mapper.<JsonNode>valueToTree(motionTrace))
                .isEqualTo(mapper.readTree(trace.toFile()).required(autoPilot ? "autoPilot" : "manual"));
    }

    private Set<String> migrateAndPrepare(boolean autoPilot) throws Exception {
        learnerId = "cart-catalog-" + UUID.randomUUID();
        var learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        var selected = Map.of("selected", true);
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, Map.of("selected", true, "filterId", "ALL"), PHYSICS, selected,
                "__skillpilot_stage_scope_sek1__", selected, "__skillpilot_stage_scope_sek2__", selected)));
        learners.saveAndFlush(learner);
        var plan = learnerService.getPersonalizationPlan(learnerId);
        assertThat(plan.valid() && !plan.required()).isTrue();
        var migrated = learners.findById(learnerId).orElseThrow();
        var saved = mapper.readTree(migrated.getPersonalCurriculum());
        assertThat(saved.path(ROOT).path("stage").asText()).isEqualTo("CrossStage");
        assertThat(saved.at("/__skillpilotPersonalizationFlow/migrationCompleted").asBoolean()).isTrue();
        assertThat(saved.path(PHYSICS).has("filterId")).isFalse();
        Object projection = projection();
        Set<String> catalogs = invoke(projection, "catalogUnitLandscapeIds");
        Set<String> views = invoke(projection, "compositionViewIds");
        assertThat(catalogs).containsExactly(PHYSICS);
        assertThat(views).isEmpty();

        var own = new LinkedHashSet<>(PASS.keySet());
        own.addAll(List.of(CART_OPENING, MEASUREMENT_OPENING, MEASURE, UNIFORM, AREA, TANGENT, PREDICT, LIMITS));
        own.addAll(DECKS.values());
        var earlierAssignment = new LinkedHashSet<>(own);
        own.add(MOTION_CLOSING);
        var required = new LinkedHashSet<>(own);
        required.removeAll(List.of(FIRST_EXAM, TANGENT_EXAM,
                "74cc92a7-129c-5ba0-a4cc-96d89b68b458", "092df3f3-a556-547b-a9cc-3c50e9bbedc2"));
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(CART)))
                .containsExactlyInAnyOrderElementsOf(required);
        own.addAll(List.of(RATE, ERRORS, BOUNDS, ROUNDING, CAMERA, ACCELERATION));
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        assertThat(scope.seedAtomicGoalIds()).containsAll(own);
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var deps = new CompletionProfileCompiler().normalizePrerequisites(graph);
        assertThat(deps.transitivePrerequisites(AREA)).contains(RATE);
        var prior = new LinkedHashSet<String>();
        for (String id : own) prior.addAll(deps.transitivePrerequisites(id));
        prior.removeAll(own);
        prior.retainAll(scope.learningAtomicGoalIds());
        assertThat(prior).isNotEmpty().allSatisfy(id -> assertThat(graph.get(id).getExamData()).isNull());
        masteries.saveAllAndFlush(prior.stream().map(id -> new Mastery(migrated, id, 1.0)).toList());
        letTheNextDayCome(jdbc, learnerId);
        var before = learnerService.getMastery(learnerId);
        for (String id : own) assertThat(before.getOrDefault(id, 0.0)).as(id).isZero();
        return earlierAssignment;
    }

    // Consume only published navigation options. A raw "contains" also lists duplicate learning places.
    private void enter(String... path) throws Exception {
        String target = path[path.length - 1];
        for (int step = 0; step < path.length && !focusIds().equals(List.of(target)); step++) {
            var navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            var ids = new ArrayList<String>();
            for (var option : navigation.path("navigationOptions")) {
                var goals = option.path("goalIds");
                if (goals.size() == 1) ids.add(goals.get(0).asText());
            }
            String next = null;
            for (String id : path) if (ids.contains(id)) next = id;
            assertThat(next).as("from %s towards %s via %s", focusIds(), target, ids).isNotNull();
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", List.of(next)));
        }
        assertThat(focusIds()).containsExactly(target);
    }

    private JsonNode request(String id) throws Exception {
        JsonNode offer = context();
        if (!id.equals(activeId(offer))) {
            assertThat(frontierIds(offer)).contains(id);
            write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, offer, Map.of("goalId", id, "redirect", !activeId(offer).isBlank()));
        }
        JsonNode active = context();
        assertThat(activeId(active)).isEqualTo(id);
        return active;
    }

    private String step(boolean autoPilot, Set<String> allowed) throws Exception {
        JsonNode offer = context();
        // The reviewed manual trace follows a learner who takes the first offered goal and passes over the suggestion.
        boolean ownChoice = !autoPilot && activeId(offer).isBlank();
        String id = ownChoice ? learnable(offer).getFirst() : chooseGoal(offer, autoPilot);
        assertThat(id).as("focus %s, frontier %s", focusIds(), frontierIds(offer)).isIn(allowed);
        JsonNode active = activate(offer, id);
        if (PASS.containsKey(id)) {
            assertThat(active.at("/activeGoal/examData/task").asText()).isNotBlank();
            passMotionAssessment(retryMotionAssessment(active, id), id, PASS.get(id));
        } else {
            learn(active, id);
            if (CARDS.containsKey(id)) {
                assertThat(pendingCheck).isNull();
                pendingCheck = id;
            }
        }
        if (pendingCheck != null) {
            var expected = CARDS.get(pendingCheck);
            var ready = practiseDueCards(context(), reviewed, expected);
            // An exam that has already started owns the session. Resume the card check as soon as it ends.
            if (PASS.containsKey(activeId(ready))) {
                assertThat(ready.at("/cardStep/checkAction").isMissingNode()).isTrue();
            } else if (AREA.equals(pendingCheck) && PREDICT.equals(activeId(ready))
                    && ready.at("/cardStep/checkAction").isMissingNode()) {
                // Starting prediction moves an old multi-goal focus into its own card box.
                // Return to the parent for the pending area check after the individual exams.
                assertThat(autoPilot).isTrue();
                assertThat(reviewed).containsAll(expected);
                areaCheckDeferred = true;
                pendingCheck = null;
            } else {
                assertThat(reviewed).containsAll(expected);
                var deck = DECKS.get(pendingCheck);
                if (deck != null && deck.equals(activeId(ready))) {
                    // With AutoPilot the deck itself can be active. A unit check would conflict with it.
                    assertThat(ready.at("/cardStep/checkAction").isMissingNode()).isTrue();
                    verifyCardBatch(ready, read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, Map.of()), expected, 0);
                    assertThat(learnerService.getMastery(learnerId)).containsEntry(deck, 1.0);
                } else {
                    checkCards(ready, expected, deck == null ? verifiedMechanics : 0);
                }
                motionTrace.add(Map.of("step", "cards", "checked", expected.stream().sorted().toList()));
                if (deck == null) verifiedMechanics += expected.size();
                pendingCheck = null;
            }
        }
        assertThat(learnerService.getMastery(learnerId)).containsEntry(id, 1.0);
        return id;
    }

    private void learn(JsonNode active, String id) throws Exception {
        var description = active.at("/activeGoal/description").asText();
        if (id.equals(CART_OPENING)) assertThat(description).contains("Wagen", "vorhersagen");
        else if (id.equals(MEASUREMENT_OPENING)) assertThat(description).contains("Maßband", "Uhr");
        else if (id.equals(ROUNDING)) assertThat(description).contains("Unsicherheit", "runden");
        else {
            JsonNode exercise = active.at("/activeGoalContext/practiceExercise");
            assertThat(exercise.required("prompt").asText()).isNotBlank();
            assertThat(exercise.required("evidenceCriteria").isEmpty()).isFalse();
            if (id.equals(TANGENT)) assertTangentExercise(active);
        }
        if (id.equals(RATE)) {
            assertThat(active.at("/activeGoalContext/practiceExercise/prompt").asText()).contains("$30\\,\\mathrm{cm}$", "$12\\,\\mathrm{cm}$", "stillstehen");
            motionTrace.add(Map.of("step", "pause", "goal", id));
            newChat();
            JsonNode resumed = context();
            assertThat(activeId(resumed)).isEqualTo(id);
            assertThat(resumed.at("/activeGoalContext/practiceExercise")).isEqualTo(active.at("/activeGoalContext/practiceExercise"));
            motionTrace.add(Map.of("step", "resume", "goal", id));
            active = resumed;
        }
        complete(active);
        boolean entry = id.equals(CART_OPENING) || id.equals(MEASUREMENT_OPENING);
        motionTrace.add(Map.of("step", entry ? "entry" : "learning", "goal", id));
    }
}
