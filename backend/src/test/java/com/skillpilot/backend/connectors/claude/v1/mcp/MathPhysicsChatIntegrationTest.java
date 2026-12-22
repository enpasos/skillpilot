package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.TestPropertySource;

/**
 * Three pilot paths and the revised learning placements. The fixture supplies the learner's scope, focus and prior
 * knowledge. From the first offer onwards every learning action goes through the Claude MCP tools.
 * A pause is a break between two independent sessions, without replaying the old conversation.
 */
@TestPropertySource(properties = "spring.jpa.show-sql=false")
class MathPhysicsChatIntegrationTest extends ClaudeV1CompletionRouteTestSupport {
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String INSTANTANEOUS_RATE = "2143e9e8-b176-545b-b2fa-91bbb6c8cf5c";
    private static final String QUOTIENT_LIMIT = "b42bdfcc-3db7-5697-8b3e-69e50962ca86";
    private static final String DIFFERENTIATION_RULES = "858113c5-e53b-57bb-b01f-ba95c3ddcb6f";
    private static final String EXTREMA_EXAM = "65cfab82-2269-4a28-880b-5d702e8cfe7a";
    private static final String ACCELERATION = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
    private static final String TABLE = "f39c49c7-003b-471a-a33e-6cfea1d7b7b1";
    private static final String TABLE_TASK = "54ce7136-5bdd-5d36-b0a5-f9a781bff82a";
    private static final String UNITS = "3ed3279e-c524-5230-a277-dda89493df6d";
    private static final String MASS = "af0e2efb-f634-5f2d-abea-b2e1a67a2894";
    private static final String CURRENT = "bbee4c52-4e95-5529-990f-706aa99316a3";
    private static final String CONDUCTOR_FORCE = "c6355a22-24cf-5d8b-88af-ea11711460fb";
    private static final String REPRESENTATIONS = "f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0";
    private static final String LINEAR_VALUES = "e09072f9-67d9-412c-b872-24ecbf329232";
    private static final String COST_COMPARISON = "4553367f-6265-511b-8632-46d99109e69b";
    private static final String COUNTING = "3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6";
    private static final String SIMULATION = "e55edcb9-2184-4a24-890e-70cc91028990";
    private static final String SENSOR_TASK = "e5055665-89ae-5be6-8fc7-42a9e991d63d";

    enum Path {
        A_TANGENT(MATH, INSTANTANEOUS_RATE, "b1dcc191-d046-50de-984a-ee5c17157628"),
        A_DERIVATIVE(MATH, "b1dcc191-d046-50de-984a-ee5c17157628", "01acfcc8-7204-5c22-8774-13f6383f4fd4"),
        A_EXTREMA(MATH, "d2b8f4e7-2418-412b-881f-917f04d26fca", "d5feba00-4336-4f26-8dba-0537a797eddb"),
        B_CIRCUIT(PHYSICS, "78cf6eff-b3bc-5444-9ef8-5d39dae8d17d", "ac4ba260-6086-5fcc-bea2-c06f1425a1cc"),
        B_COMPARISON(PHYSICS, "ac4ba260-6086-5fcc-bea2-c06f1425a1cc", "a844895e-2cdc-4665-aad2-a49c62f11759"),
        B_DIPOLE(PHYSICS, "ac4ba260-6086-5fcc-bea2-c06f1425a1cc", "5da7d4d0-878e-44fd-b398-1b1de8b636a4"),
        C_MOTION(PHYSICS, "ae67bcf1-f3ee-50d6-9a12-25a159dff659", "ce431132-dfc4-42c2-aff6-bd72035190f8"),
        C_AREA(PHYSICS, "1e459a1b-4159-5049-84eb-9928129c1610", ACCELERATION),
        C_FIELD(PHYSICS, "98e42cda-9e5d-5910-b2c0-3e631fd20c78", "4ca83b3f-3605-5c0d-abc4-9f24b9e29bbe"),
        C_FLUX(PHYSICS, "eb1ea150-ec6c-5000-bce3-f46c820dccf8", "37f28bc4-def2-57cf-a06b-191dfd228205");

        final String subject;
        final String first;
        final String next;

        Path(String subject, String first, String next) {
            this.subject = subject;
            this.first = first;
            this.next = next;
        }
    }

    // The parent fixture normally selects a completion route before launching its first session.
    // These learners start in ordinary study, with no route and no Cockpit read.
    @Override
    @BeforeEach
    void launchSupportedProfileSession() {
        Learner learner = new Learner();
        learnerId = "math-physics-chat-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learnerRepository.saveAndFlush(learner);
    }

    static Stream<Arguments> paths() {
        return Stream.of(Path.values()).flatMap(path -> {
            var lands = switch (path) {
                case A_EXTREMA, C_AREA, C_MOTION -> Stream.of("DE-BE", "DE-BY", "DE-HE");
                default -> Stream.of("DE-HE");
            };
            return lands.flatMap(land -> Stream.of(false, true).map(auto -> Arguments.of(path, land, auto)));
        });
    }

    @ParameterizedTest(name = "{0}, {1} GK, AutoPilot {2}")
    @MethodSource("paths")
    void resumeAndContinueInChat(Path path, String land, boolean autoPilot) throws Exception {
        configureSubjectTestCurriculum(null, "SekII", "GK", land, path.subject);
        transactions.executeWithoutResult(ignored -> prepare(path, land, autoPilot));
        JsonNode offer = newSession();
        assertThat(offer.path("activeGoal").isObject()).isFalse();
        assertThat(ids(offer, false)).contains(path.first).doesNotContain(path.next);
        assertThat(ids(offer, true)).isEqualTo(autoPilot ? List.of(path.first) : List.of());
        JsonNode started = writeGoal(offer, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, path.first);
        assertThat(active(started)).isEqualTo(path.first);
        String description = started.at("/activeGoal/description").asText();
        assertThat(description).isNotBlank();
        if (path == Path.A_EXTREMA) {
            if ("DE-BE".equals(land)) assertThat(description).containsOnlyOnce("Diese Vorbereitung hilft dir");
            else assertThat(description).doesNotContain("Diese Vorbereitung hilft dir");
        }

        JsonNode resumed = newSession();
        assertThat(resumed.path("activeGoal")).isEqualTo(started.path("activeGoal"));
        assertThat(resumed.path("stateVersion")).isEqualTo(started.path("stateVersion"));
        assertThat(ids(resumed, true)).isEmpty();
        assertThat(recordedGoals()).doesNotContain(path.first, path.next);

        // A simulated successful explanation is the only new evidence in this walk.
        JsonNode after = writeGoal(resumed, ClaudeV1Contract.TOOL_SET_MASTERY, path.first);
        if (!autoPilot) {
            assertThat(active(after)).isEmpty();
            assertThat(ids(after, false)).contains(path.next);
            after = writeGoal(after, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, path.next);
        }
        assertThat(active(after)).isEqualTo(path.next);
        assertThat(recordedGoals()).contains(path.first).doesNotContain(path.next);
        if (path == Path.A_DERIVATIVE) {
            assertThat(List.of(active(started), active(resumed), active(after))).doesNotContain(DIFFERENTIATION_RULES);
            assertThat(learners.getMastery(learnerId)).doesNotContainKey(DIFFERENTIATION_RULES);
            assertThat(learners.getUnitPlanningCredits(learnerId)).doesNotContainKey(DIFFERENTIATION_RULES);
        }
    }

    // The cart belongs in Bavarian Sek I. A stored course still applies to the learner's
    // profile there. It does not create two different year-8 tasks.
    static Stream<Arguments> rateTasks() {
        return Stream.of("DE-HE", "DE-BY", "DE-BE").flatMap(land -> Stream.of("GK", "LK")
                .flatMap(course -> Stream.of(true, false).flatMap(pilot -> Stream.of(true, false)
                        .map(cart -> Arguments.of(land, course, pilot, cart)))));
    }

    @ParameterizedTest(name = "{0} {1}, AutoPilot {2}, cart {3}")
    @MethodSource("rateTasks")
    void applyRatesInChatAndResumeWithTheSameUnfinishedTask(
            String land, String course, boolean autoPilot, boolean cart) throws Exception {
        String subject = cart ? PHYSICS : MATH;
        String stage = cart && land.equals("DE-BY") ? "SekI" : "SekII";
        // Vary the missing skill across the fixtures. All three are needed in every course.
        String start = cart ? Path.C_AREA.first : switch (land) {
            case "DE-HE" -> "ece68088-71a8-466b-874c-09e6baac19fc"; // reconstruct the stock
            case "DE-BY" -> "23c8b5f9-ab35-4071-a3d4-b76a669a0995"; // balance the rates
            case "DE-BE" -> "0b23413e-a334-5dd3-98e5-de067208819e"; // locate the intersection
            default -> throw new IllegalArgumentException(land);
        };
        String exam = cart ? "092df3f3-a556-547b-a9cc-3c50e9bbedc2" : "9cad015d-6dad-5658-bf0e-84529d49dab4";
        int pass = cart ? 10 : 17;
        configureSubjectTestCurriculum(land.equals("DE-HE") ? "G9" : null, stage, course, land, subject);

        // Only the last preparation is open. The fixture establishes neither the unit opening
        // nor the cards. The first coach read must still withhold the task.
        transactions.executeWithoutResult(ignored -> {
            var scope = learners.getLearnerLandscapeClosure(learnerId, ROOT, "de").stream()
                    .filter(row -> subject.equals(row.getLandscapeId()))
                    .findFirst().orElseThrow().getPersonalCurriculumProjection();
            assertThat(scope.seedAtomicGoalIds()).as("regular task").contains(exam);
            var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
            var deps = new CompletionProfileCompiler().normalizePrerequisites(graph);
            var prior = new LinkedHashSet<>(deps.transitivePrerequisites(exam));
            assertThat(prior.remove(start)).isTrue();
            assertThat(prior).doesNotContain(start, exam);
            seedFocus(prior, start, exam, autoPilot);
        });
        var initial = recordedGoals();
        assertThat(initial).doesNotContain(start, exam);
        var offer = newSession();
        assertThat(ids(offer, false)).contains(start).doesNotContain(exam);
        assertThat(ids(offer, true)).isEqualTo(autoPilot ? List.of(start) : List.of());
        var work = writeGoal(offer, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, start);
        assertThat(active(work)).isEqualTo(start);
        assertThat(work.at("/activeGoal/description").asText()).isNotBlank();
        var back = newSession();
        assertThat(back.required("activeGoal")).isEqualTo(work.required("activeGoal"));
        assertThat(back.required("stateVersion")).isEqualTo(work.required("stateVersion"));

        var next = writeGoal(back, ClaudeV1Contract.TOOL_SET_MASTERY, start);
        if (autoPilot && (cart || !"DE-BE".equals(land))) {
            // The final preparation releases practice before the exam. Berlin's intersection
            // goal for the cistern has no such pause in this focus.
            JsonNode boundary = mapper.valueToTree(context());
            assertThat(active(next)).isEmpty();
            assertThat(active(boundary)).isEmpty();
            assertThat(ids(boundary, false)).contains(exam);
            assertThat(ids(boundary, true)).isEmpty();
            var practice = ClaudeV1PublishedActions.practiseDueCards(mapper, this::call, boundary);
            assertThat(practice.reviewed()).isNotEmpty();
            assertThat(ids(practice.context(), true)).containsExactly(exam);
            next = writeGoal(practice.context(), ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, exam);
        } else if (!autoPilot) {
            assertThat(ids(next, false)).contains(exam);
            next = writeGoal(next, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, exam);
        }
        assertThat(active(next)).isEqualTo(exam);
        assertThat(next.at("/activeGoal/examData/task").asText()).isNotBlank();
        var resumed = newSession();
        assertThat(active(resumed)).isEqualTo(exam);
        assertThat(resumed.at("/activeGoal/examData/task")).isEqualTo(next.at("/activeGoal/examData/task"));
        assertThat(resumed.required("stateVersion")).isEqualTo(next.required("stateVersion"));
        assertThat(recordedGoals()).contains(start).doesNotContain(exam);

        // Simulate the marks for an omitted performance, then the closest half point below
        // the threshold. Neither attempt may change the learner state or invalidate the retry.
        var evaluation = successful(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", exam));
        var key = evaluation.get("evaluationCapability");
        long old = version();
        for (double points : new double[] { cart ? 8 : 16, pass - 0.5 }) {
            var fail = call(ClaudeV1Contract.TOOL_SET_MASTERY, Map.of("goalId", exam, "earnedPoints", points,
                    "evaluationCapability", key, "expectedStateVersion", old, "clientRequestId", UUID.randomUUID().toString()));
            assertThat(fail.isError()).isTrue();
            assertThat(fail.content().toString()).contains("not been passed");
            assertThat(recordedGoals()).doesNotContain(exam);
            assertThat(version()).isEqualTo(old);
        }
        var retry = newSession();
        assertThat(active(retry)).isEqualTo(exam);
        assertThat(retry.required("stateVersion")).isEqualTo(resumed.required("stateVersion"));
        assertThat(retry.at("/activeGoal/examData/task")).isEqualTo(resumed.at("/activeGoal/examData/task"));
        var fresh = successful(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", exam));
        write(retry, ClaudeV1Contract.TOOL_SET_MASTERY,
                Map.of("goalId", exam, "earnedPoints", pass, "evaluationCapability", fresh.get("evaluationCapability")));
        assertThat(recordedGoals()).containsAll(initial).contains(start, exam).hasSize(initial.size() + 2);
        var continued = newSession();
        assertThat(active(continued)).isNotEqualTo(exam);
        assertThat(ids(continued, false)).doesNotContain(exam);
        assertThat(continued.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
    }

    private record Placement(String label, String land, String stage, String subject, String first, String next,
                             boolean preparation, String beforeGoal) {
        @Override public String toString() { return label + " " + land + " " + stage; }
    }

    static Stream<Arguments> placements() {
        return Stream.of(
                new Placement("Tables", "DE-BW", "SekI", MATH, TABLE, TABLE_TASK, true, null),
                new Placement("Tables", "DE-TH", "SekI", MATH, TABLE, TABLE_TASK, true, null),
                new Placement("Mass", "DE-MV", "SekI", PHYSICS, UNITS, MASS, false, null),
                new Placement("Mass", "DE-ST", "SekI", PHYSICS, UNITS, MASS, false, null),
                new Placement("Conductor", "DE-SN", "SekII", PHYSICS, CURRENT, CONDUCTOR_FORCE, false, CONDUCTOR_FORCE),
                new Placement("J8", "DE-BE", "SekI", MATH, REPRESENTATIONS, COST_COMPARISON, true, LINEAR_VALUES),
                new Placement("J10", "DE-BE", "SekI", MATH, COUNTING, SENSOR_TASK, true, SIMULATION))
                .flatMap(p -> Stream.of(false, true).map(auto -> Arguments.of(p, auto)));
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("placements")
    void resumeAtReorderedPlacementWithoutChangingTheCourseRole(
            Placement placement, boolean autoPilot) throws Exception {
        String subject = placement.subject();
        String first = placement.first();
        String next = placement.next();
        configureSubjectTestCurriculum(null, placement.stage(), "GK", placement.land(), subject);
        if (placement.beforeGoal() != null) {
            // Check the actual course order separately. An earlier place alone does not block the other goal.
            var view = compositionViews.findLearnerScopeView(subject, Map.of("schoolForm", "Gymnasium",
                    "jurisdiction", placement.land(), "stage", placement.stage(), "courseProfile", "GK"));
            JsonNode tree = mapper.valueToTree(view);
            assertThat(tree.required("rootNodes").findValuesAsText("goalId")).as(placement.label())
                    .containsSubsequence(first, placement.beforeGoal());
        }
        transactions.executeWithoutResult(ignored -> {
            var scope = learners.getLearnerLandscapeClosure(learnerId, ROOT, "de").stream()
                    .filter(row -> subject.equals(row.getLandscapeId()))
                    .findFirst().orElseThrow().getPersonalCurriculumProjection();
            assertThat(scope.targetGoalIds()).contains(first, next);
            assertThat(scope.seedAtomicGoalIds()).contains(next);
            if (placement.preparation()) {
                assertThat(scope.seedAtomicGoalIds()).doesNotContain(first);
                assertThat(scope.requiredByPaths()).containsKey(first);
            } else {
                assertThat(scope.seedAtomicGoalIds()).contains(first);
            }
            var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
            var prerequisites = new CompletionProfileCompiler().normalizePrerequisites(graph);
            var prior = new LinkedHashSet<>(prerequisites.transitivePrerequisites(next));
            assertThat(prior.remove(first)).as("prerequisite role in %s", placement)
                    .isEqualTo(placement.preparation());
            prior.addAll(prerequisites.transitivePrerequisites(first));
            assertThat(prior).doesNotContain(first, next);
            seedFocus(prior, first, next, autoPilot);
        });

        var stored = recordedGoals();
        assertThat(stored).doesNotContain(first, next);
        JsonNode offer = newSession();
        if (placement.preparation()) assertThat(ids(offer, false)).contains(first).doesNotContain(next);
        else assertThat(ids(offer, false)).contains(first, next);
        var marked = ids(offer, true);
        assertThat(marked).hasSize(autoPilot ? 1 : 0);
        String selected = autoPilot ? marked.getFirst() : first;
        assertThat(selected).isIn(first, next);
        String remaining = selected.equals(first) ? next : first;
        var started = writeGoal(offer, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, selected);
        assertThat(active(started)).isEqualTo(selected);
        var resumed = newSession();
        assertThat(active(resumed)).isEqualTo(selected);
        assertThat(resumed.required("stateVersion")).isEqualTo(started.required("stateVersion"));
        assertThat(recordedGoals()).containsExactlyInAnyOrderElementsOf(stored);
        var after = writeGoal(resumed, ClaudeV1Contract.TOOL_SET_MASTERY, selected);
        if (!autoPilot) {
            assertThat(ids(after, false)).contains(remaining);
            after = writeGoal(after, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, remaining);
        }
        assertThat(active(after)).isEqualTo(remaining);
        assertThat(recordedGoals()).containsAll(stored).contains(selected).doesNotContain(remaining)
                .hasSize(stored.size() + 1);
        if (placement.preparation()) assertThat(after.at("/activeGoal/examData/task").asText()).isNotBlank();
        if (placement.beforeGoal() != null) {
            var continued = newSession();
            assertThat(active(continued)).isEqualTo(remaining);
            assertThat(continued.required("stateVersion")).isEqualTo(after.required("stateVersion"));
            assertThat(recordedGoals()).containsAll(stored).contains(selected).doesNotContain(remaining)
                    .hasSize(stored.size() + 1);
            if (placement.preparation()) assertThat(continued.at("/activeGoal/examData/task").asText())
                    .isEqualTo(after.at("/activeGoal/examData/task").asText());
        }
    }

    @Test
    void hessianMotionPartDGrantsOnePlanningCreditWithoutPassingTheUnitOrWritingAnIndividualResult() throws Exception {
        configureHessianMotionUnit("G9", "SekII", "GK");
        String part = "f13ca187-b680-5f47-b4ad-76bd474bd8a2";
        JsonNode overview = newSession();
        String section = StreamSupport.stream(overview.at("/levelCompletion/choices").spliterator(), false)
                .map(JsonNode::asText).filter(label -> label.startsWith("Abschnitt wählen: E.1 ")).findFirst()
                .orElseThrow(() -> new AssertionError(overview.at("/levelCompletion/choices")));
        JsonNode offer = write(overview, ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE,
                Map.of("choice", section));
        String title = landscapeDefinitions.getGoalDefinition(part).getTitle();
        String choice = StreamSupport.stream(offer.at("/levelCompletion/choices").spliterator(), false)
                .map(JsonNode::asText).filter(label -> label.endsWith(title)).findFirst().orElseThrow();
        JsonNode attempt = write(offer, ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE,
                Map.of("choice", choice));
        assertThat(active(attempt)).isEqualTo(part);
        assertThat(learners.getUnitPlanningCredits(learnerId)).isEmpty();
        var evaluation = successful(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", part));
        JsonNode result = write(attempt, ClaudeV1Contract.TOOL_SET_MASTERY, Map.of(
                "goalId", part, "earnedPoints", 17, "evaluationCapability", evaluation.get("evaluationCapability")));
        JsonNode unit = result.at("/levelCompletion/unitAssessment");
        assertThat(unit.required("passed").asBoolean()).isFalse();
        assertThat(unit.required("passedPartCount").asInt()).isOne();
        assertThat(unit.required("partCount").asInt()).isEqualTo(4);
        assertThat(unit.required("creditedForPlanningCount").asInt()).isOne();
        assertThat(unit.required("individuallyOpenCount").asInt()).isEqualTo(12);
        assertThat(learners.getUnitPlanningCredits(learnerId)).containsOnlyKeys(ACCELERATION);
        assertThat(recordedGoals()).containsExactly(part);
    }

    private List<String> recordedGoals() {
        return masteryRepository.findByLearner_SkillpilotId(learnerId).stream()
                .filter(row -> Mastery.isMastered(row.getValue())).map(Mastery::getGoalKey).toList();
    }

    private void prepare(Path path, String land, boolean autoPilot) {
        var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        if (path == Path.A_EXTREMA || path == Path.C_MOTION || path == Path.C_AREA) checkCourseRole(path, land);
        var prerequisites = new CompletionProfileCompiler().normalizePrerequisites(graph);
        var prior = new LinkedHashSet<>(prerequisites.transitivePrerequisites(path.next));
        if (path == Path.A_TANGENT) {
            // Reading a slope starts from an instantaneous rate. The algebraic limit is
            // still indispensable for the separate calculation route.
            assertThat(prior).doesNotContain(QUOTIENT_LIMIT, DIFFERENTIATION_RULES);
            assertThat(prerequisites.transitivePrerequisites(DIFFERENTIATION_RULES)).contains(QUOTIENT_LIMIT);
        }
        assertThat(prior.remove(path.first)).as("earlier step required by %s", path.next).isTrue();
        assertThat(prior).doesNotContain(path.next);
        if (path == Path.A_DERIVATIVE) {
            assertThat(prior).as("from graphical slopes to the derivative function").doesNotContain(DIFFERENTIATION_RULES);
        }
        seedFocus(prior, path.first, path.next, autoPilot);
    }

    private void seedFocus(Set<String> prior, String first, String next, boolean autoPilot) {
        seedFocus(prior, Set.of(first, next), autoPilot);
    }

    private void seedFocus(Set<String> prior, Set<String> goals, boolean autoPilot) {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(learner);
        masteryRepository.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        learners.setPlannedGoals(learnerId, goals);
        for (String goal : goals) {
            String opening;
            while ((opening = learners.getRequiredUnitOrientationGoalId(learnerId, goal)) != null) {
                assertThat(prior.add(opening)).as("each entry is needed at most once").isTrue();
                masteryRepository.saveAndFlush(new Mastery(learner, opening, 1.0));
            }
        }
    }

    // The planning scope also includes preparations. Only the projected seeds distinguish them
    // from the regular targets. A derived goal must have a witness in the learner's own graph.
    private void checkCourseRole(Path path, String land) {
        var scope = learners.getLearnerLandscapeClosure(learnerId, ROOT, "de").stream()
                .filter(row -> path.subject.equals(row.getLandscapeId()))
                .findFirst().orElseThrow().getPersonalCurriculumProjection();
        assertThat(scope.targetGoalIds()).contains(path.first, path.next);
        if (path == Path.A_EXTREMA) {
            if ("DE-BE".equals(land)) {
                assertThat(scope.seedAtomicGoalIds()).doesNotContain(path.first);
                assertThat(scope.requiredByPaths().get(path.first)).containsExactly(path.next, path.first);
                assertThat(scope.targetGoalIds()).doesNotContain(EXTREMA_EXAM);
            } else {
                assertThat(scope.seedAtomicGoalIds()).contains(path.first, EXTREMA_EXAM);
            }
        } else if ("DE-BY".equals(land)) {
            assertThat(scope.seedAtomicGoalIds()).doesNotContain(path.first, path.next);
            assertThat(scope.requiredByPaths()).containsKeys(path.first, path.next);
        } else {
            assertThat(scope.seedAtomicGoalIds()).contains(path.next);
        }
    }

    static Stream<Arguments> rateExercises() {
        String rate = INSTANTANEOUS_RATE;
        return Stream.of("GK", "LK").flatMap(course -> Stream.of(
                Arguments.of("DE-BE", course, rate, "Wie schnell steigt das Wasser gerade?",
                        "How fast is the water level rising right now?"),
                Arguments.of("DE-HE", course, rate, "Wie schnell steigt das Wasser gerade?",
                        "How fast is the water level rising right now?"),
                Arguments.of("DE-BE", course, Path.A_DERIVATIVE.next, "Ein zweiter Graph", "A second graph")));
    }

    @ParameterizedTest(name = "{0}, {1} – {3}")
    @MethodSource("rateExercises")
    void practiseRatesAtTheirOwnLearningLocations(String land, String course, String goal, String de, String en)
            throws Exception {
        configureSubjectTestCurriculum(null, "SekII", course, land, MATH);
        transactions.executeWithoutResult(ignored -> {
            var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
            var prior = new LinkedHashSet<>(new CompletionProfileCompiler().normalizePrerequisites(graph)
                    .transitivePrerequisites(goal));
            seedFocus(prior, Set.of(goal), false);
        });
        var offer = newSession();
        assertThat(ids(offer, false)).contains(goal);
        var started = writeGoal(offer, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, goal);
        assertThat(started.at("/activeGoalContext/practiceExercise/title").asText()).isEqualTo(de);
        var resumed = newSession("en");
        assertThat(active(resumed)).isEqualTo(goal);
        assertThat(resumed.path("stateVersion")).isEqualTo(started.path("stateVersion"));
        var exercise = resumed.at("/activeGoalContext/practiceExercise");
        assertThat(exercise.path("title").asText()).isEqualTo(en);
        assertThat(exercise.path("prompt").asText()).isNotBlank();
        assertThat(exercise.has("solution") || exercise.has("hint")).isFalse();
        assertThat(recordedGoals()).doesNotContain(goal);
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void explainPreparationInAnOpenBerlinCourse(boolean autoPilot) throws Exception {
        Path path = Path.A_EXTREMA;
        configureSubjectTestCurriculum(null, "SekII", "GK", "DE-BE", MATH);
        checkCourseRole(path, "DE-BE");
        var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var prior = new LinkedHashSet<>(new CompletionProfileCompiler().normalizePrerequisites(graph)
                .transitivePrerequisites(path.first));
        prior.removeIf(id -> CompletionProfileCompiler.isOrientation(graph.get(id)));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        // Open both course entries in chat. Start the measured session with the selected
        // preference, no active goal, no explicit focus and every other branch still open.
        learner.setAutoPilot(false);
        learnerRepository.saveAndFlush(learner);
        masteryRepository.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        var opening = newSession();
        for (int step = 0; step < 2; step++) {
            var entry = ids(opening, false).stream().filter(id ->
                    CompletionProfileCompiler.isOrientation(graph.get(id))).findFirst().orElseThrow();
            opening = writeGoal(opening, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, entry);
            opening = writeGoal(opening, ClaudeV1Contract.TOOL_SET_MASTERY, entry);
        }
        Learner ready = learnerRepository.findById(learnerId).orElseThrow();
        ready.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(ready);
        var offer = newSession();
        var full = learners.getUncompactedRichFrontier(learnerId);
        assertThat(active(offer)).isBlank();
        assertThat(full.size()).isGreaterThan(ids(offer, false).size());
        assertThat(ids(offer, true)).hasSize(autoPilot ? 1 : 0);
        assertThat(ids(offer, false)).contains(path.first).doesNotContain(path.next, EXTREMA_EXAM);
        assertThat(ids(offer, false)).containsAll(ids(offer, true));
        var row = StreamSupport.stream(offer.required("frontier").spliterator(), false)
                .filter(item -> path.first.equals(item.path("id").asText())).findFirst().orElseThrow();
        String purpose = graph.get(path.next).getTitle();
        assertThat(row.path("description").asText()).contains(purpose);
        var started = writeGoal(offer, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, path.first);
        assertThat(active(started)).isEqualTo(path.first);
        assertThat(started.at("/activeGoal/description").asText()).contains(purpose);
        assertThat(started.at("/activeGoalContext/practiceExercise/evidenceCriteria").size()).isEqualTo(2);
        assertThat(recordedGoals()).doesNotContain(path.first, path.next);
        assertThat(started.at("/activeGoalContext/practiceExercise/title").asText()).isEqualTo("Zwei waagerechte Tangenten");
        var resumed = newSession("en");
        var exercise = resumed.at("/activeGoalContext/practiceExercise");
        assertThat(exercise.path("title").asText()).isEqualTo("Two horizontal tangents");
        assertThat(exercise.path("prompt").asText()).contains("2-x^6", "2x^5-1").doesNotContain("x^3", "x^4");
        assertThat(exercise.has("solution") || exercise.has("hint")).isFalse();
        assertThat(active(resumed)).isEqualTo(path.first);
        assertThat(resumed.at("/activeGoal/description").asText()).contains(graph.get(path.next).getTitleEn())
                .doesNotContain(purpose);
        assertThat(resumed.path("stateVersion")).isEqualTo(started.path("stateVersion"));
        var after = writeGoal(resumed, ClaudeV1Contract.TOOL_SET_MASTERY, path.first);
        // The second prerequisite of the course goal is still open.
        assertThat(active(after)).isNotEqualTo(path.next);
        assertThat(ids(after, false)).doesNotContain(path.next, EXTREMA_EXAM);
        assertThat(recordedGoals()).contains(path.first).doesNotContain(path.next);
    }

    private JsonNode newSession() throws Exception {
        return newSession("de");
    }

    private JsonNode newSession(String language) throws Exception {
        toolLanguage = language;
        SecurityContextHolder.clearContext();
        String previous = session;
        session = sessions.createFirstPartyLaunch(learnerId,
                new ClaudeV1CoachStartRequest(language, "web-start")).learningSessionId();
        assertThat(session).isNotBlank().isNotEqualTo(previous);
        authenticate();
        JsonNode initial = mapper.valueToTree(context());
        JsonNode receipt = initial.at("/completionContract/receiptCapability");
        if (!receipt.isTextual()) return initial;
        successful(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", receipt.asText()));
        return mapper.valueToTree(context());
    }

    private JsonNode writeGoal(JsonNode before, String tool, String goal) throws Exception {
        return write(before, tool, Map.of("goalId", goal));
    }

    private JsonNode write(JsonNode before, String tool, Map<String, Object> arguments) throws Exception {
        var request = new LinkedHashMap<>(arguments);
        request.put("expectedStateVersion", before.required("stateVersion").asLong());
        request.put("clientRequestId", UUID.randomUUID().toString());
        var result = successful(tool, request);
        if (ClaudeV1Contract.TOOL_SET_MASTERY.equals(tool)) {
            assertThat(result).containsEntry("savedGoalId", request.get("goalId"));
            return mapper.valueToTree(result.get("context"));
        }
        return mapper.valueToTree(context());
    }

    private static String active(JsonNode context) {
        return context.at("/activeGoal/id").asText();
    }

    private static List<String> ids(JsonNode context, boolean markedOnly) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(row -> !markedOnly || row.path("autopilotChoice").asBoolean())
                .map(row -> row.required("id").asText()).toList();
    }
}
