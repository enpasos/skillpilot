package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.LearningGoal;
import java.nio.file.Files;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/**
 * One learner travels through the two national GK views. The simulated learner requests the
 * named topics in the order of Weg A. AutoPilot may start a different goal in a wider chapter.
 * Only an explicit request for a currently offered goal redirects it. No provider or human trial.
 */
class ClaudeV1PathAIntegrationTest extends ClaudeV1SectionWalkSupport {
    private static final String PHYSICS_GK = "de-de-gym-physics-gk";
    private static final String MATH_GK = "de-de-gym-math-gk";
    private static final String CART = "physics-motion-cart";
    private static final String FLASH = "cf93e0c9";
    private static final Set<String> BRIDGES = Set.of("31a2ef52", "a94cfe1c", "5f289cdc", "c1c71daa",
            "bbee4c52", "1730c01d", "9f59a088", "f1a078ae", "28237994", "53196a71");

    // Short IDs are resolved exactly once against the loaded graph, never by title.
    private record Stage(String name, String lessons, String task, int maximum, double pass, int criteria) {}

    private static final List<Stage> PATH = List.of(
            new Stage("S1.06 Camera", "d848a3f7 ce431132 971beafa 1e459a1b bf8517a9", "eb19a416", 60, 51, 6),
            new Stage("S1.07 Ramp", "19872eeb e4b38061 677a192d", "8613e5e5", 15, 12.5, 5),
            new Stage("S1.07 Handover", "262f807a", "627f0953", 20, 17, 5),
            new Stage("MA2.13 Rate", "ae20183e 2143e9e8", "a91ccbba", 12, 10, 4),
            new Stage("MA2.13 Derivative", "7156558c b1dcc191 b42bdfcc 7e613c02 01acfcc8", "47a31060", 12, 10, 4),
            new Stage("MA2.14 Graphs", "5518ceb3 845440ce", "0f708970", 12, 10, 4),
            new Stage("MA2.14 Rules", "e9445479 dde9ae98 623cd47f 9f2fc0d1", "7982e06c", 12, 10, 4),
            new Stage("MA2.14 Fan", "e28e906e 2411b2e9 f9fdb733 3401d95d", "8f62c193", 12, 10, 4),
            new Stage("MA2.16 Extrema", "350fc8b1 2850e8f6", "698250fa", 12, 10, 4),
            new Stage("MA2.16 Curvature", "ad66009f b3604df4", "17d5efb6", 12, 10, 4),
            new Stage("MA2.16 Polynomial", "d2b8f4e7 d5feba00 e9c401b1 d78946f9", "c8d21ed5", 15, 12.5, 5),
            new Stage("MA2.18 Reservoir", "269675a9", "eba9f2b4", 16, 13, 4),
            new Stage("MA2.18 Paint", "2afba4a2 94d63ad9 3862890e b559e2ea ece68088", "8c523d15", 20, 17, 5),
            // The course places the exponential function before the fundamental theorem.
            new Stage("MA2.15 Fleece", "3a5bf7e5 ccd47872 628928a6 9db266a2 f05acdc5", "e44319d8", 15, 12.5, 5),
            new Stage("MA2.15 Map", "c3c057a3 858113c5", "6bce8322", 12, 10, 4),
            new Stage("MA2.15 Tape", "2713980f cf48c918 1341c20b 864f9a45 d0a9e407 e9ad45b9", "386de529", 15, 12.5, 5),
            new Stage("MA2.18b Trail", "0404f20e 31be24f0 21676dae 85eda551", "07991822", 12, 10, 4),
            new Stage("MA2.18b Snow", "24f21c0c 90662398 8675a3d8 b9bbd2a8 649b673c a9ed219d", "89d5798e", 15, 12.5, 5),
            new Stage("MA2.18b Bicycles", "5042fd2b 9441bb35 e9114fc2 34604a97 23c8b5f9 647888d2", "bfa19370", 15, 12.5, 5),
            new Stage("S3.02 Meters", "28237994 f1a078ae 53196a71", "88542cf3", 12, 10, 4),
            new Stage("S3.02 Resistance", "14fc5a25 66256e22", "f20874c8", 12, 10, 4),
            new Stage("S3.09 Capacitor",
                    "31a2ef52 a94cfe1c 5f289cdc c1c71daa bbee4c52 1730c01d 9f59a088 0b4f2020 6d9cfc4f",
                    "47bd8cd3", 15, 12.5, 5),
            new Stage("Weg A Solar cell", "", FLASH, 20, 17, 5));

    // A named card cannot be practised or verified before its lesson. Other cards reachable
    // through the same unit are handled from the published practice and recall actions.
    private static final Map<String, String> CARD_ORIGIN = Map.ofEntries(
            Map.entry(DIAGRAM_CARD, "ce431132"), Map.entry("physics_e_cov_008", "971beafa"),
            Map.entry("physics_motion_signed_area", "1e459a1b"), Map.entry("physics_motion_velocity_triangle", "1e459a1b"),
            Map.entry(TANGENT_CARD, "bf8517a9"), Map.entry("physics_motion_mean_acceleration_sign", "19872eeb"),
            Map.entry("math_analysis_c04", "d0a9e407"), Map.entry("math_analysis_c15", "b9bbd2a8"),
            Map.entry("math_analysis_c20", "ece68088"), Map.entry("math_analysis_c21", "23c8b5f9"),
            Map.entry("physics_resistance_pairs_ammeter", "f1a078ae"), Map.entry("physics_resistance_pairs_state", "14fc5a25"),
            Map.entry("physics_discharge_record_capacitance", "9f59a088"), Map.entry("physics_discharge_record_tail", "6d9cfc4f"));
    private final Map<String, String> ids = new LinkedHashMap<>();
    private final Set<String> done = new LinkedHashSet<>();
    private final Set<String> reviewed = new LinkedHashSet<>();
    private final Set<String> verified = new LinkedHashSet<>();
    private final Set<String> cards = new LinkedHashSet<>();
    private final Set<String> automatic = new LinkedHashSet<>();
    private Map<String, LearningGoal> graph;
    private Map<String, LearningGoal> structure;
    private Map<String, Map<String, Object>> learnerViews;
    private boolean autoPilot;

    @ParameterizedTest(name = "Weg A, national GK, AutoPilot {0}")
    @ValueSource(booleans = {false, true})
    void fromTheCartToTheSolarCell(boolean enabled) throws Exception {
        autoPilot = enabled;
        prepare();
        // One account across separate study and assessment sessions. A simulated pupil can
        // finish several school years faster than one connection's normal tool budget.
        for (Stage stage : PATH) {
            int taught = 0;
            for (String key : lessons(stage)) {
                if (taught++ % 2 == 0) newChat();
                var lesson = start(stage, key);
                if (key.equals("d848a3f7")) {
                    var intro = lesson.at("/activeGoalContext/unitIntroduction");
                    assertThat(intro.required("orientationGoalId").asText()).isEqualTo(CART_OPENING);
                    assertThat(intro.required("question").asText()).contains("Wagen");
                } else if (BRIDGES.contains(key)) {
                    assertThat(lesson.at("/activeGoal/description").asText()).as(key).isNotBlank();
                } else {
                    var practice = lesson.at("/activeGoalContext/practiceExercise");
                    assertThat(practice.at("/prompt").asText()).as("%s %s", stage.name(), key).isNotBlank();
                    assertThat(practice.required("evidenceCriteria").isEmpty()).isFalse();
                    if (key.equals("ce431132") || key.equals("269675a9")) {
                        newChat();
                        lesson = context();
                        assertThat(activeId(lesson)).isEqualTo(id(key));
                        assertThat(lesson.at("/activeGoalContext/practiceExercise")).isEqualTo(practice);
                    }
                }
                complete(lesson);
                record(key);
                cards(context());
            }
            newChat();
            assess(stage);
        }
        var results = learnerService.getMastery(learnerId);
        for (String goal : done) assertThat(results).containsEntry(goal, 1.0);
        for (String key : List.of("327d1635", "616e5896", "3701f1c3")) assertThat(results).containsEntry(id(key), 1.0);
        assertThat(reviewed).containsAll(CARD_ORIGIN.keySet());
        assertThat(verified).containsAll(CARD_ORIGIN.keySet());
        if (enabled) assertThat(automatic).contains(PHYSICS_GK, MATH_GK);
        else assertThat(automatic).isEmpty();
        newChat();
        assertThat(frontierIds(context())).doesNotContain(id(FLASH));
        // A single path does not prepare a learner for a complete Q4 paper. Return
        // through the published focus options to the rest of upper secondary Physics.
        var path = path(PHYSICS_GK, id(FLASH));
        assertThat(path).endsWith("physics-sekii-gk", "physics-q4", "physics-q4-review");
        assertThat(descend(path.subList(0, path.indexOf("physics-q4")))).isTrue();
        var offer = cards(context());
        String next = chooseGoal(offer, autoPilot);
        assertThat(next).isNotBlank().isNotIn(done);
        assertThat(activeId(activate(offer, next))).isEqualTo(next);
    }

    private static List<String> lessons(Stage stage) {
        return stage.lessons().isEmpty() ? List.of() : List.of(stage.lessons().split(" "));
    }

    private void prepare() throws Exception {
        learnerId = "path-a-" + UUID.randomUUID();
        var learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setFollowLearningPlans(false);
        learner.setUseAssessmentShortcuts(false);
        learner.setLearningStrategy("SEQUENTIAL");
        var selected = Map.of("selected", true);
        var gk = Map.of("selected", true, "filterId", "GK");
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, Map.of("selected", true, "stage", "CrossStage"),
                PHYSICS, gk, MATHEMATICS, gk, "__skillpilot_stage_scope_sek1__", selected,
                "__skillpilot_stage_scope_sek2__", selected,
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learners.saveAndFlush(learner);
        Object projection = projection();
        Set<String> views = invoke(projection, "compositionViewIds");
        assertThat(views).contains(PHYSICS_GK, MATH_GK);
        structure = invoke(projection, "structuralGoals");
        // Navigation uses the learner's sections after task placement, including exams
        // moved out of a standalone task group and into the unit they assess.
        learnerViews = invoke(projection, "learnerViews");
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var order = new LinkedHashSet<String>();
        for (Stage stage : PATH) {
            for (String key : lessons(stage)) assertThat(order.add(id(key))).as(key).isTrue();
            var goal = graph.get(id(stage.task()));
            var exam = goal.getExamData();
            assertThat(exam.getReviewStatus()).as(stage.name()).isEqualTo("released");
            assertThat(scope.seedAtomicGoalIds()).as(stage.name()).contains(goal.getId());
            if (exam.getCoveredGoalIds() != null) assertThat(order).as(stage.name()).containsAll(exam.getCoveredGoalIds());
            assertThat(order.add(goal.getId())).isTrue();
        }
        assertThat(scope.learningAtomicGoalIds()).containsAll(order);
        assertThat(scope.seedAtomicGoalIds()).doesNotContain("940f7db8-a810-5aca-9a11-a612c8ba00b7");
        // Only independent background knowledge may be supplied. A bridge that depends on a
        // path goal must be taught in this session, even if it is only a preparation in this GK.
        var deps = new CompletionProfileCompiler().normalizePrerequisites(graph);
        var prior = new LinkedHashSet<String>();
        var reached = new LinkedHashSet<String>();
        for (String goal : order) {
            for (String pre : deps.transitivePrerequisites(goal)) {
                if (order.contains(pre)) assertThat(reached).as("before %s", goal).contains(pre);
                else if (scope.learningAtomicGoalIds().contains(pre)) prior.add(pre);
            }
            reached.add(goal);
        }
        for (String pre : prior) {
            assertThat(deps.transitivePrerequisites(pre)).as("bridge %s", pre).doesNotContainAnyElementsOf(order);
            assertThat(graph.get(pre).getExamData()).isNull();
            assertThat(CompletionProfileCompiler.isMemory(graph.get(pre))).isFalse();
        }
        var saved = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(prior.stream().map(pre -> new Mastery(saved, pre, 1.0)).toList());
        letTheNextDayCome(jdbc, learnerId);
        var before = learnerService.getMastery(learnerId);
        for (String goal : order) assertThat(before.getOrDefault(goal, 0.0)).as(goal).isZero();
        assertThat(learnerService.getClientState(learnerId, id("616e5896")).lockedCardIds())
                .containsExactly("physics_resistance_pairs_state", "physics_resistance_pairs_ammeter");
        assertThat(learnerService.getClientState(learnerId, id("3701f1c3")).lockedCardIds())
                .containsExactly("physics_discharge_record_tail", "physics_discharge_record_capacitance");
        assertThat(learnerService.getClientState(learnerId, id("327d1635")).lockedCardIds())
                .containsExactly("physics_motion_mean_acceleration_sign");
        // Only IDs, no card contents or answers, are used to limit the shared practice helper.
        for (String target : scope.seedAtomicGoalIds()) {
            var goal = graph.get(target);
            if (!CompletionProfileCompiler.isMemory(goal) || goal.getExtendedData() == null) continue;
            if (!(goal.getExtendedData().get("vocabularySource") instanceof String source)) continue;
            var file = VIEWS.resolveSibling("memory-decks").resolve(source.substring(source.lastIndexOf('/') + 1));
            if (Files.isRegularFile(file)) for (var card : mapper.readTree(file.toFile()).path("cards")) {
                cards.add(card.required("id").asText());
            }
        }
        assertThat(cards).containsAll(CARD_ORIGIN.keySet());
    }

    private String id(String key) {
        return ids.computeIfAbsent(key, token -> {
            var matches = graph.keySet().stream().filter(candidate -> candidate.startsWith(token + "-")).toList();
            assertThat(matches).as("unique goal %s", token).hasSize(1);
            return matches.getFirst();
        });
    }

    private List<String> path(String view, String goal) {
        var paths = compositionViews.findLearnerFacingFocusAncestorPaths(view, goal, structure, learnerViews);
        assertThat(paths).as("regular learning place of %s in %s", goal, view).hasSize(1);
        var sections = paths.getFirst().reversed().stream()
                .filter(p -> p.syntheticGoalId().contains(":structure:")).toList();
        var result = sections.stream().map(p -> p.nodeId()).toList();
        if (result.contains(CART)) {
            int cart = result.indexOf(CART);
            assertThat(cart).isPositive();
            assertThat(result.get(cart - 1)).isEqualTo("physics-e1");
            assertThat(sections.get(cart).referencedGoalIds()).contains(CART_OPENING, MOTION_CLOSING, TANGENT);
        }
        assertThat(result).as(goal).isNotEmpty();
        return result;
    }

    private JsonNode start(Stage stage, String key) throws Exception {
        String view = stage.name().startsWith("MA") ? MATH_GK : PHYSICS_GK;
        // In the national course charge rate and potential now have their own regular learning places.
        var chain = path(view, id(key));
        if (FLASH.equals(key)) assertThat(chain).contains("physics-q4");
        if (stage == PATH.getFirst()) {
            assertThat(chain).contains(CART);
            chain = chain.subList(0, chain.indexOf(CART) + 1);
        }
        assertThat(descend(chain)).as("%s %s via %s", stage.name(), key, chain).isTrue();
        for (int attempt = 0; attempt < 8; attempt++) {
            var offer = cards(context());
            var active = activeId(offer);
            var proposed = active.isBlank() ? autopilotChoice(offer) : active;
            if (!autoPilot) assertThat(autopilotChoice(offer)).isNull();
            var offered = frontierIds(offer);
            for (var item : offer.required("frontier")) {
                assertThat(item.has("examData")).as("unselected task in %s", stage.name()).isFalse();
            }
            if (!id(key).equals(active) && !offered.contains(id(key))) {
                String opening = active.isBlank() ? offered.stream()
                        .filter(g -> CompletionProfileCompiler.isOrientation(graph.get(g))).findFirst().orElse(null) : active;
                assertThat(opening).as("%s %s missing from %s in %s", stage.name(), key, offered, focusIds()).isNotNull();
                assertThat(CompletionProfileCompiler.isOrientation(graph.get(opening)))
                        .as("%s needs %s, active %s, offer %s", stage.name(), key, active, offered).isTrue();
                complete(activate(offer, opening));
                continue;
            }
            if (autoPilot && stage == PATH.getFirst() && !id(key).equals(proposed)) {
                // Each block of the cart ends with its own task, and AutoPilot closes the finished block first.
                // This pupil asks for the next topic of Weg A instead.
                assertThat(NATIONAL_CLOSINGS).as("joint assignment %s", key).contains(proposed);
                assertThat(done).as("goals of the block closed by %s", proposed)
                        .containsAll(graph.get(proposed).getExamData().getCoveredGoalIds());
            }
            if (autoPilot && id(key).equals(proposed)) automatic.add(view);
            if (!id(key).equals(active)) {
                var started = write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, offer,
                        Map.of("goalId", id(key), "redirect", !active.isBlank()));
                if (key.equals(stage.task())) assertNoSolution(started);
                offer = context();
            }
            assertThat(activeId(offer)).as(stage.name()).isEqualTo(id(key));
            return offer;
        }
        throw new AssertionError("Could not reach " + key + " from " + focusIds());
    }

    private void record(String key) {
        assertThat(learnerService.getMastery(learnerId)).containsEntry(id(key), 1.0);
        assertThat(done.add(id(key))).as("duplicate step %s", key).isTrue();
    }

    private JsonNode cards(JsonNode offer) throws Exception {
        for (int turn = 0; turn < 30; turn++) {
            offer = practiseDueCards(offer, reviewed, cards);
            for (var entry : CARD_ORIGIN.entrySet()) {
                if (reviewed.contains(entry.getKey())) assertThat(done).as(entry.getKey()).contains(id(entry.getValue()));
            }
            // The learner explicitly requests the available card check here, even before a proactive suggestion.
            var action = offer.at("/cardStep/checkAction");
            boolean activeDeck = Set.of(id("616e5896"), id("3701f1c3"), id("327d1635")).contains(activeId(offer));
            if (!action.isObject() && !activeDeck) return offer;
            Map<String, Object> args = activeDeck ? Map.of()
                    : mapper.convertValue(action.required("arguments"), new TypeReference<>() {});
            var batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, args);
            var expected = new LinkedHashSet<String>();
            for (var card : batch.required("cards")) {
                var cardId = card.required("cardId").asText();
                assertThat(reviewed).contains(cardId);
                assertThat(verified.add(cardId)).as("duplicate recall %s", cardId).isTrue();
                expected.add(cardId);
            }
            assertThat(expected).isNotEmpty();
            verifyCardBatch(offer, batch, expected, batch.required("verifiedCards").asInt());
            offer = context();
        }
        throw new AssertionError("Card offer persists in " + focusIds());
    }

    private static void assertNoSolution(JsonNode response) {
        var exam = response.at("/activeGoal/examData");
        for (String field : List.of("passingPoints", "scoring", "steps")) {
            assertThat(exam.has(field)).as("reserved for grading: %s", field).isFalse();
        }
        assertThat(response.toString()).doesNotContain("solutionContent", "evaluationCapability",
                "solar_flash_1", "1 cm weiter rechts", "130/3");
    }

    private void assess(Stage stage) throws Exception {
        String task = id(stage.task());
        var attempt = start(stage, stage.task());
        String prompt = attempt.at("/activeGoal/examData/task").asText();
        assertThat(prompt).as(stage.name()).isNotBlank();
        assertNoSolution(attempt);
        assertThat(attempt.at("/activeGoalContext/practiceExercise").isObject()).isFalse();
        if (FLASH.equals(stage.task())) {
            assertThat(prompt).contains("Messfenster", "kleinste nötige Verschiebung", "Ladestand");
        }
        var evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", task));
        assertThat(evaluation.required("solutionContent").asText()).isNotBlank();
        var scoring = evaluation.required("scoring");
        assertThat(scoring.required("maxPoints").asDouble()).isEqualTo(stage.maximum());
        assertThat(scoring.required("passingPoints").asDouble()).isEqualTo(stage.pass());
        var steps = scoring.required("steps");
        assertThat(steps.size()).isEqualTo(stage.criteria());
        var source = graph.get(task).getExamData().getScoring().getSteps();
        int sum = 0;
        for (int n = 0; n < steps.size(); n++) {
            var part = steps.get(n);
            assertThat(part.required("id").asText()).isEqualTo(source.get(n).getId());
            assertThat(part.required("description").asText()).isNotBlank();
            assertThat(part.required("points").asDouble()).isEqualTo(source.get(n).getPoints());
            int points = part.required("points").asInt();
            assertThat(points).isPositive();
            sum += points;
            assertThat((double) stage.maximum() - points).as("%s without %s", stage.name(), part.get("id"))
                    .isLessThan(stage.pass());
        }
        assertThat(sum).isEqualTo(stage.maximum());
        int omitted = stage.maximum() - steps.get(0).required("points").asInt();
        List<Number> rejected = omitted < stage.pass() ? List.of(omitted, stage.pass() - .5) : List.of(stage.pass() - .5);
        var retry = retryAfterFeedback(attempt, task, evaluation, rejected);
        assertNoSolution(retry);
        var fresh = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", task));
        write(ClaudeV1Contract.TOOL_SET_MASTERY, retry, Map.of("goalId", task, "earnedPoints", stage.pass(),
                "evaluationCapability", fresh.required("evaluationCapability").asText()));
        record(stage.task());
    }
}
