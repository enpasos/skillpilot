package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.core.context.SecurityContextHolder;

/** Real Claude tools and the Hessian catalog. Prior knowledge and learner replies are fixtures, not a live classroom trial. */
class HessianMathQ43OpeningIntegrationTest extends ClaudeV1CompletionRouteTestSupport {
    private static final String PARENT = "he-upper-4-q4-3";
    private static final String CHILD = PARENT + "-forms-arithmetic-equations";
    private static final String OPENING = "d21d3651-bec2-5511-a63b-379438f8d648";
    private static final String POINTS = "b2fab23f-4b80-5f94-97a8-4e821a1bb642";
    private static final String ADD = "22b66c1e-50b1-505f-a388-c39131a4e1c3";
    private static final String MULTIPLY = "9a0987cd-1e6e-5c09-a602-9fda43b8f655";
    private static final String EQUATION = "5922affd-b1f9-5ad9-963e-25d3734c3b72";
    private static final String POLAR = "4f64f771-20ba-581a-86ba-bcdb1759e4d2";
    private static final String TRANSLATE = "f198e1c7-2c58-4c41-a444-7b3b4040b07e";
    private static final String MATRIX = "eda8580e-1f10-5dbd-9aaf-92367f40a6bd";

    @Override
    @BeforeEach
    void launchSupportedProfileSession() {
        var learner = new Learner();
        learnerId = "q43-opening-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learner.setAutoPilot(false);
        learnerRepository.saveAndFlush(learner);
    }

    @Test
    void allEightViewsBindTheIntroductionToTheNestedUnit() {
        for (String course : List.of("gk", "lk")) {
            for (String view : List.of("de-he-gym-sekii-math-" + course, "de-he-gym-math-" + course,
                    "de-he-gym-math-" + course + "-g8", "de-he-gym-math-" + course + "-g9")) {
                var material = unitMaterials.find(MATH, view, CHILD).orElseThrow();
                assertThat(material.orientationGoalId()).as(view).isEqualTo(OPENING);
                assertThat(material.guidedStudyOrder()).isEmpty();
                for (String language : List.of("de", "en")) {
                    var intro = material.introduction(language);
                    assertThat(intro.question()).as(view).endsWith("?");
                    assertThat(intro.imageUrl()).contains(OPENING);
                    assertThat(intro.topics()).hasSize(4);
                }
            }
        }
    }

    @ParameterizedTest(name = "Q4.3 {0}, AutoPilot {1}, {2}, coordinates known {3}")
    @CsvSource({"GK, false, de, true", "GK, true, en, true", "LK, false, en, true", "LK, true, de, true",
            "GK, false, en, false", "GK, true, de, false", "LK, false, de, false", "LK, true, en, false"})
    void enterChildResumeAndContinueWithoutChoosingAPath(String course, boolean autoPilot, String language,
            boolean coordinatesKnown) throws Exception {
        toolLanguage = language;
        prepare(course, autoPilot, false, coordinatesKnown);
        var before = stored();
        var parent = newChat();
        assertThat(before.scores().containsKey(POINTS)).isEqualTo(coordinatesKnown);
        assertThat(offered(parent)).contains(OPENING).doesNotContain(POINTS, ADD, POLAR);
        JsonNode navigation = mapper.valueToTree(successful(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()));
        var child = section(course, CHILD);
        assertThat(navigation.required("navigationOptions").findValues("goalIds"))
                .as("the parent offers its child in chat").contains(mapper.<JsonNode>valueToTree(List.of(child)));
        assertThat(stored()).isEqualTo(before);

        write(navigation, ClaudeV1Contract.TOOL_SET_FOCUS, Map.of("goalIds", List.of(child)));
        JsonNode start = readOnly();
        assertThat(stored().focus()).containsExactly(child);
        if (!autoPilot) {
            assertThat(active(start)).isEmpty();
            assertThat(offered(start)).containsExactly(OPENING);
            assertThat(start.at("/focusedUnitContext/unitIntroduction/orientationGoalId").asText()).isEqualTo(OPENING);
            write(start, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", OPENING));
            start = readOnly();
        }
        assertThat(active(start)).as("AutoPilot starts the opening on focus, otherwise the learner starts it").isEqualTo(OPENING);
        var intro = start.at("/activeGoalContext/unitIntroduction");
        assertThat(intro.path("orientationGoalId").asText()).isEqualTo(OPENING);
        assertThat(intro.path("state").asText()).isEqualTo("orientation");
        assertThat(intro.path("question").asText()).isEqualTo(language.equals("de")
                ? "Kannst du aus eins die Zahl minus eins machen, indem du zweimal mit derselben Zahl multiplizierst?"
                : "Can you get from one to minus one by multiplying by the same number twice?");
        assertThat(intro.path("scene").asText()).isNotBlank();
        assertThat(intro.path("promise").asText()).isNotBlank();
        assertThat(intro.path("imageUrl").asText()).contains(OPENING);
        assertThat(intro.path("topics").size()).isEqualTo(4);
        assertThat(start.has("orientationOutlook")).isFalse();
        assertThat(start.at("/activeGoalContext").hasNonNull("practiceExercise")).isFalse();
        assertThat(intro.has("paths")).isFalse();
        assertThat(stored().scores()).isEqualTo(before.scores());

        // Pause by leaving this conversation. The new launch has its own receipt and the same learning state.
        var paused = stored();
        JsonNode resumed = newChat();
        assertThat(stored()).isEqualTo(paused);
        assertThat(active(resumed)).isEqualTo(OPENING);
        assertThat(resumed.at("/activeGoalContext/unitIntroduction")).isEqualTo(intro);
        assertThat(resumed.required("stateVersion")).isEqualTo(start.required("stateVersion"));

        // "Continue" is enough. No topic id, path id, exam response or answer to the puzzle is supplied.
        var result = write(resumed, ClaudeV1Contract.TOOL_SET_MASTERY, Map.of("goalId", OPENING));
        assertThat(result).containsEntry("savedGoalId", OPENING).doesNotContainKey("orientationPathId");
        var expected = new LinkedHashMap<>(before.scores());
        expected.put(OPENING, 1.0);
        JsonNode learning = readOnly();
        if (!coordinatesKnown) {
            assertThat(stored().scores()).isEqualTo(expected);
            if (!autoPilot) {
                assertThat(offered(learning)).containsExactly(POINTS);
                write(learning, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", POINTS));
            }
            var coordinates = newChat();
            assertThat(active(coordinates)).isEqualTo(POINTS);
            assertThat(stored().focus()).containsExactly(child);
            assertThat(stored().scores()).isEqualTo(expected);
            // Locating 2-3i and reading (-4,0). A swapped coordinate pair earns no completion.
            assertThat(new Answers(-3, 2, -4, 0).demonstrate(POINTS)).isFalse();
            assertThat(new Answers(2, -3, -4, 0).demonstrate(POINTS)).isTrue();
            write(coordinates, ClaudeV1Contract.TOOL_SET_MASTERY, Map.of("goalId", POINTS));
            expected.put(POINTS, 1.0);
            learning = readOnly();
        }
        if (!autoPilot) {
            assertThat(active(learning)).isEmpty();
            assertThat(offered(learning)).containsExactlyInAnyOrder(ADD, POLAR);
            // Exercise both learner choices. Neither is imposed on AutoPilot.
            String choice = course.equals("GK") ? ADD : POLAR;
            write(learning, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", choice));
            learning = readOnly();
            assertThat(active(learning)).isEqualTo(choice);
        } else {
            assertThat(active(learning)).as("a ready mathematical performance of this unit").isIn(ADD, POLAR);
        }
        assertThat(learning.at("/activeGoalContext/unitIntroduction/state").asText()).isEqualTo("learning");
        assertThat(learning.at("/activeGoal/description").asText()).isNotBlank();
        assertThat(stored().focus()).containsExactly(child);
        assertThat(stored().scores()).isEqualTo(expected);
        assertThat(learners.getRequiredUnitOrientationGoalId(learnerId, active(learning))).isNull();
        applyAndContinue(active(learning), child, autoPilot);
    }

    // Private responses to fresh tasks. The coach checks the reasoning in the conversation.
    // The ordinary mastery tool must never receive student work, a score or invented feedback.
    private record Answers(double a, double b, double c, double d) {
        boolean demonstrate(String goal) {
            return switch (goal) {
                // Add (-4+3i) and (1-5i). Independently subtract (-1-3i) from (5-4i).
                // Check the second result by reversing the subtraction.
                case POINTS -> a == 2 && b == -3 && c == -4 && d == 0;
                case ADD -> a == -4 + 1 && b == 3 - 5 && c + (-1) == 5 && d + (-3) == -4;
                // Express -sqrt(3)+i as (r, angle). Convert 4 exp(-i*pi/3) back to (x, y).
                case POLAR -> a > 0 && Math.abs(a * Math.cos(b) + Math.sqrt(3)) < 1e-10
                        && Math.abs(a * Math.sin(b) - 1) < 1e-10
                        && Math.abs(c - 4 * Math.cos(-Math.PI / 3)) < 1e-10
                        && Math.abs(d - 4 * Math.sin(-Math.PI / 3)) < 1e-10;
                default -> throw new AssertionError("Unexpected first performance: " + goal);
            };
        }
    }

    private void applyAndContinue(String first, String child, boolean autoPilot) throws Exception {
        // A wrong sign in the difference or a wrong quadrant leaves the performance open.
        var incomplete = first.equals(ADD) ? new Answers(-3, -2, 6, -7)
                : new Answers(2, Math.PI / 6, 2, -2 * Math.sqrt(3));
        assertThat(incomplete.demonstrate(first)).isFalse();
        var pending = stored();
        assertThat(pending.scores()).doesNotContainKeys(ADD, POLAR, TRANSLATE);
        var resumed = newChat();
        assertThat(stored()).isEqualTo(pending);
        assertThat(active(resumed)).isEqualTo(first);

        // A new conversation needs the learner's complete response, not a remembered partial answer.
        var answer = first.equals(ADD) ? new Answers(-3, -2, 6, -1)
                : new Answers(2, 5 * Math.PI / 6, 2, -2 * Math.sqrt(3));
        assertThat(answer.demonstrate(first)).isTrue();
        var result = write(resumed, ClaudeV1Contract.TOOL_SET_MASTERY, Map.of("goalId", first));
        assertThat(result).containsEntry("savedGoalId", first);
        assertThat(result.get("presentationInstruction").toString())
                .contains("Only after the learner explicitly chooses to continue");
        var expected = new LinkedHashMap<>(pending.scores());
        expected.put(first, 1.0);
        assertThat(stored().scores()).isEqualTo(expected);
        JsonNode feedback = mapper.valueToTree(result.get("context"));
        String next = active(feedback);
        if (autoPilot) {
            assertThat(next).isNotBlank().isEqualTo(stored().active());
        } else {
            assertThat(next).isEmpty();
            // The learner explicitly asks for this next step. Feedback can omit other choices.
            next = first.equals(ADD) ? TRANSLATE : ADD;
            var options = readOnly();
            assertThat(offered(options)).contains(next);
            write(options, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", next));
        }

        // After consent to continue, a fresh chat resumes the actual successor. No work on it yet.
        var continuation = newChat();
        assertThat(active(continuation)).isEqualTo(next);
        assertThat(continuation.at("/activeGoal/description").asText()).isNotBlank();
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(learnerId, MATH, List.of(child))).contains(next);
        var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var requirements = new CompletionProfileCompiler().normalizePrerequisites(graph);
        assertThat(expected.keySet()).containsAll(requirements.transitivePrerequisites(next));
        assertThat(stored().focus()).containsExactly(child);
        assertThat(stored().scores()).isEqualTo(expected).doesNotContainKeys(next, TRANSLATE);
    }

    @ParameterizedTest
    @CsvSource({"GK, de, " + MULTIPLY, "LK, en, " + MULTIPLY, "GK, en, " + EQUATION, "LK, de, " + EQUATION})
    void revisitTheGameFromEitherGoalWithoutAwardingCreditForThePuzzle(
            String course, String language, String selected) throws Exception {
        toolLanguage = language;
        prepare(course, false, false);
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(List.of(new Mastery(learner, OPENING, 1.0), new Mastery(learner, ADD, 1.0)));
        learners.setPlannedGoals(learnerId, Set.of(section(course, CHILD)));
        var initial = stored().scores();
        var offer = newChat();
        assertThat(initial).doesNotContainKeys(MULTIPLY, EQUATION);
        assertThat(offered(offer)).contains(MULTIPLY, EQUATION);
        write(offer, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", selected));
        var context = readOnly();
        assertThat(active(context)).isEqualTo(selected);
        var exercise = context.at("/activeGoalContext/practiceExercise");
        var material = mapper.readTree(java.nio.file.Path.of(
                "../curricula/DE/Gymnasium/materials/mathematik/he-q4-complex-numbers.json").toFile());
        var expected = material.required("exercises").valueStream()
                .filter(row -> selected.equals(row.required("goalId").asText())).findFirst().orElseThrow()
                .required(language);
        for (String key : List.of("title", "prompt", "evidenceCriteria")) {
            assertThat(exercise.required(key)).isEqualTo(expected.required(key));
        }
        String prompt = exercise.required("prompt").asText();
        if (selected.equals(MULTIPLY)) {
            assertThat(prompt).contains("−1", "−4", "2-3i", "1+2i").doesNotContain("$2i$", "$-2i$");
        } else {
            // Complete the square-root argument even if the multiplication goal has not been taught.
            assertThat(prompt).contains("−25", "i^2=-1", "a^2-b^2=(a-b)(a+b)").doesNotContain("5i");
        }
        assertThat(exercise.has("solution") || exercise.has("hint")).isFalse();
        var paused = stored();
        var resumed = newChat();
        assertThat(active(resumed)).isEqualTo(selected);
        assertThat(resumed.at("/activeGoalContext/practiceExercise")).isEqualTo(exercise);
        assertThat(stored()).isEqualTo(paused);
        assertThat(stored().scores()).isEqualTo(initial).doesNotContainKeys(MULTIPLY, EQUATION);
    }

    @ParameterizedTest
    @ValueSource(strings = {"GK", "LK"})
    void oldRecordedAdditionAndActiveTranslationSurviveOpeningReads(String course) throws Exception {
        prepare(course, false, true);
        var old = stored();
        assertThat(old.scores()).containsEntry(ADD, 1.0).doesNotContainKeys(OPENING, TRANSLATE);
        assertThat(active(newChat())).isEqualTo(TRANSLATE);
        assertThat(active(newChat())).isEqualTo(TRANSLATE);
        assertThat(stored()).isEqualTo(old);
    }

    private void prepare(String course, boolean autoPilot, boolean historical) throws Exception {
        prepare(course, autoPilot, historical, true);
    }

    private void prepare(String course, boolean autoPilot, boolean historical, boolean coordinatesKnown) throws Exception {
        configureSubjectTestCurriculum(null, "SekII", course, "DE-HE", MATH);
        String child = section(course, CHILD);
        Set<String> local = learners.getLearningPlanFocusAtomicGoalIds(learnerId, MATH, List.of(child));
        assertThat(local).contains(OPENING, ADD, POLAR, TRANSLATE);
        assertThat(local.contains(MATRIX)).isEqualTo(course.equals("LK"));
        var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var requirements = new CompletionProfileCompiler().normalizePrerequisites(graph);
        Set<String> prior = new LinkedHashSet<>();
        for (String id : local) prior.addAll(requirements.transitivePrerequisites(id));
        prior.removeAll(local);
        if (coordinatesKnown) prior.add(POINTS);
        else prior.remove(POINTS);
        if (historical) prior.add(ADD);
        var initial = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(prior.stream().map(id -> new Mastery(initial, id, 1.0)).toList());
        learners.setPlannedGoals(learnerId, Set.of(historical ? child : section(course, PARENT)));
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(autoPilot);
        if (historical) {
            learner.setActiveGoalId(TRANSLATE);
            learner.setLearningState(LearningState.TEACHING);
        }
        learnerRepository.saveAndFlush(learner);
    }

    private static String section(String course, String node) {
        return "composition:de-he-gym-sekii-math-" + course.toLowerCase(java.util.Locale.ROOT) + ":structure:" + node;
    }

    private record State(long revision, String active, String pending, List<String> focus, Map<String, Double> scores) {}

    private State stored() {
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        return new State(learner.getCoachStateRevision(), learner.getActiveGoalId(), learner.getPendingUnitEntry(),
                learners.getPlannedGoals(learnerId), masteryRepository.findByLearner_SkillpilotId(learnerId).stream()
                        .collect(Collectors.toMap(Mastery::getGoalKey, Mastery::getValue)));
    }

    private JsonNode newChat() throws Exception {
        SecurityContextHolder.clearContext();
        String previous = session;
        session = sessions.createFirstPartyLaunch(learnerId,
                new ClaudeV1CoachStartRequest(toolLanguage, "web-start")).learningSessionId();
        assertThat(session).isNotBlank().isNotEqualTo(previous);
        authenticate();
        JsonNode first = readOnly();
        var receipt = first.at("/completionContract/receiptCapability");
        if (!receipt.isTextual()) return first;
        successful(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", receipt.asText()));
        return readOnly();
    }

    private JsonNode readOnly() throws Exception {
        var before = stored();
        JsonNode result = mapper.valueToTree(context());
        assertThat(stored()).as("context reads preserve focus, active goal, pending entry, revision and results")
                .isEqualTo(before);
        return result;
    }

    private Map<String, Object> write(JsonNode before, String tool, Map<String, Object> arguments) throws Exception {
        var request = new LinkedHashMap<>(arguments);
        request.put("expectedStateVersion", before.required("stateVersion").asLong());
        request.put("clientRequestId", UUID.randomUUID().toString());
        return successful(tool, request);
    }

    private static String active(JsonNode context) {
        return context.at("/activeGoal/id").asText();
    }

    private static List<String> offered(JsonNode context) {
        return StreamSupport.stream(context.required("frontier").spliterator(), false)
                .map(item -> item.required("id").asText()).toList();
    }
}
