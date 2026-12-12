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
    private static final String DIFFERENTIATION_RULES = "858113c5-e53b-57bb-b01f-ba95c3ddcb6f";
    private static final String EXTREMA_EXAM = "65cfab82-2269-4a28-880b-5d702e8cfe7a";
    private static final String ACCELERATION = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
    private static final String TABLE = "f39c49c7-003b-471a-a33e-6cfea1d7b7b1";
    private static final String TABLE_TASK = "54ce7136-5bdd-5d36-b0a5-f9a781bff82a";
    private static final String UNITS = "3ed3279e-c524-5230-a277-dda89493df6d";
    private static final String MASS = "af0e2efb-f634-5f2d-abea-b2e1a67a2894";

    enum Path {
        A_TANGENT(MATH, "b42bdfcc-3db7-5697-8b3e-69e50962ca86", "b1dcc191-d046-50de-984a-ee5c17157628"),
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
        assertThat(started.at("/activeGoal/description").asText()).isNotBlank();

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

    static Stream<Arguments> placements() {
        return Stream.of("DE-BW", "DE-TH", "DE-MV", "DE-ST").flatMap(land ->
                Stream.of(false, true).map(auto -> Arguments.of(land, auto)));
    }

    @ParameterizedTest(name = "{0}, Sek I, AutoPilot {1}")
    @MethodSource("placements")
    void resumeAtReorderedPlacementWithoutChangingTheCourseRole(String land, boolean autoPilot) throws Exception {
        boolean tables = land.equals("DE-BW") || land.equals("DE-TH");
        String subject = tables ? MATH : PHYSICS;
        String first = tables ? TABLE : UNITS;
        String next = tables ? TABLE_TASK : MASS;
        configureSubjectTestCurriculum(null, "SekI", "GK", land, subject);
        transactions.executeWithoutResult(ignored -> {
            var scope = learners.getLearnerLandscapeClosure(learnerId, ROOT, "de").stream()
                    .filter(row -> subject.equals(row.getLandscapeId()))
                    .findFirst().orElseThrow().getPersonalCurriculumProjection();
            assertThat(scope.targetGoalIds()).contains(first, next);
            assertThat(scope.seedAtomicGoalIds()).contains(next);
            if (tables) {
                assertThat(scope.seedAtomicGoalIds()).doesNotContain(TABLE);
                assertThat(scope.requiredByPaths()).containsKey(TABLE);
            } else {
                assertThat(scope.seedAtomicGoalIds()).contains(UNITS);
            }
            var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
            var prerequisites = new CompletionProfileCompiler().normalizePrerequisites(graph);
            var prior = new LinkedHashSet<>(prerequisites.transitivePrerequisites(next));
            assertThat(prior.remove(first)).as("only the table is a hard prerequisite").isEqualTo(tables);
            prior.addAll(prerequisites.transitivePrerequisites(first));
            assertThat(prior).doesNotContain(first, next);
            seedFocus(prior, first, next, autoPilot);
        });

        var stored = recordedGoals();
        JsonNode offer = newSession();
        if (tables) assertThat(ids(offer, false)).contains(TABLE).doesNotContain(TABLE_TASK);
        else assertThat(ids(offer, false)).contains(UNITS, MASS);
        var marked = ids(offer, true);
        assertThat(marked).hasSize(autoPilot ? 1 : 0);
        String selected = autoPilot ? marked.getFirst() : first;
        assertThat(selected).isIn(first, next);
        String remaining = selected.equals(first) ? next : first;
        var started = writeGoal(offer, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, selected);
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
        if (tables) assertThat(after.at("/activeGoal/examData/task").asText()).isNotBlank();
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
        var prior = new LinkedHashSet<>(new CompletionProfileCompiler().normalizePrerequisites(graph)
                .transitivePrerequisites(path.next));
        assertThat(prior.remove(path.first)).as("earlier step required by %s", path.next).isTrue();
        assertThat(prior).doesNotContain(path.next);
        if (path == Path.A_DERIVATIVE) {
            assertThat(prior).as("from graphical slopes to the derivative function").doesNotContain(DIFFERENTIATION_RULES);
        }
        seedFocus(prior, path.first, path.next, autoPilot);
    }

    private void seedFocus(Set<String> prior, String first, String next, boolean autoPilot) {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(learner);
        masteryRepository.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        learners.setPlannedGoals(learnerId, Set.of(first, next));
        for (String goal : List.of(first, next)) {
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

    private JsonNode newSession() throws Exception {
        SecurityContextHolder.clearContext();
        String previous = session;
        session = sessions.createFirstPartyLaunch(learnerId,
                new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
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
