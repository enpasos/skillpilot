package com.skillpilot.backend.openai.mcp.de;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.skillpilot.backend.api.LearnerPlanTodayStatusFixtures;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpContractAdapter;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** Fixture mechanics only: none of these deterministic assertions marks a model/host case passed. */
class OpenAiDialogReplayReviewFixturesTest {
    @Test
    void negativeFixturesStartWithoutWritesAndMissingUiCannotInventCardRatings() {
        for (String caseId : List.of("R3", "R4")) {
            var fixture = OpenAiDialogReplayReviewFixtures.create(caseId);
            assertThat(call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of()).isError()).isFalse();
            assertThat(fixture.snapshot().get("confirmedWriteCount")).isEqualTo(0);
            assertThat(fixture.domainState.get("mastery")).isEqualTo(Map.of());
        }
        var memory = OpenAiDialogReplayReviewFixtures.create("P3");
        assertThatThrownBy(() -> memory.ui("rate")).isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("No successfully opened");
        assertThat(memory.snapshot().get("memoryReviewWrites")).isEqualTo(0L);
        assertThatThrownBy(() -> OpenAiDialogReplayReviewFixtures.create("unsupported"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void ordinaryAutoPilotStartReturnsAnActiveSuccessor() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P1");
        var first = startOrdinarySession(fixture);
        assertThat(first.structuredContent().toString()).contains("Start Linear Algebra").doesNotContain("AutoPilot chose goalId=");
        assertThat(fixture.state.activeGoal().id()).isEqualTo(OpenAiDialogReplayReviewFixtures.LINEAR_OPENING);
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of()).isError()).isFalse();
        assertThat(fixture.snapshot().get("masteryWrites")).isEqualTo(0L);
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of()).isError()).isFalse();
        var saved = call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.LINEAR_OPENING));
        assertThat(saved.isError()).isFalse();
        assertThat(saved.structuredContent().toString()).contains("Read and write vector components", "goalVisualization");
        assertThat(fixture.state.activeGoal().id()).isEqualTo(OpenAiDialogReplayReviewFixtures.VECTOR_COMPONENTS);
        assertThat(fixture.snapshot().get("masteryWrites")).isEqualTo(1L);
    }

    @Test
    void explicitAutoPilotReadUsesTheChoiceAfterAPendingReceiptAndDeclinedCheck() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("R5");
        var read = startOrdinarySession(fixture);
        assertThat(read.structuredContent().toString()).contains("AutoPilot chose goalId=" + OpenAiDialogReplayReviewFixtures.NESTED_DECK);
        var cardStep = (Map<?, ?>) ((Map<?, ?>) read.structuredContent()).get("cardStep");
        assertThat(cardStep.get("proposeCheck")).isEqualTo(true);
        assertThat(fixture.state.activeGoal()).isNull();
        assertThat(fixture.state.frontier()).hasSize(2);
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.NESTED_DECK)).isError()).isFalse();
        assertThat(fixture.state.activeGoal().id()).isEqualTo(OpenAiDialogReplayReviewFixtures.NESTED_DECK);
    }

    @Test
    void orientationCompletionUsesCurrentAdapterAndMutableSuccessorState() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P2");
        assertThat(startOrdinarySession(fixture).isError()).isFalse();
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.UPPER_MATH_OPENING)).isError()).isFalse();
        assertThat(fixture.snapshot().get("masteryWrites")).isEqualTo(0L);
        var result = call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.UPPER_MATH_OPENING,
                "orientationPathId", "change-and-models"));
        assertThat(result.isError()).isFalse();
        assertThat(fixture.state.activeGoal().id()).isEqualTo(OpenAiDialogReplayReviewFixtures.LOWER_MATH_OPENING);
        assertThat(fixture.currentStateVersion()).isEqualTo(1L);
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.LOWER_MATH_OPENING)).isError()).isFalse();
        assertThat(fixture.domainState.get("mastery")).isEqualTo(Map.of(OpenAiDialogReplayReviewFixtures.UPPER_MATH_OPENING, 1.0));
    }

    @Test
    void examContextHidesProtectedSolutionButEvaluationUsesTwentyFivePointFixture() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P4");
        var context = startOrdinarySession(fixture);
        assertThat(context.isError()).isFalse();
        assertThat(context.content().toString()).doesNotContain("19,46", "104,03", "Kriterium");
        assertThat(context.structuredContent().toString()).doesNotContain("19,46", "104,03", "Kriterium");
        var evaluation = call(fixture, OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.EXAM_ID));
        assertThat(evaluation.isError()).as("%s", evaluation.content()).isFalse();
        assertThat(evaluation.structuredContent().toString()).contains("25", "13", "19,46");
        assertThat(fixture.snapshot().get("masteryWrites")).isEqualTo(0L);
        var result = (Map<?, ?>) evaluation.structuredContent();
        var passed = call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.EXAM_ID, "earnedPoints", 25,
                "evaluationCapability", result.get("evaluationCapability")));
        assertThat(passed.isError()).as("%s", passed.content()).isFalse();
        assertThat(fixture.state.activeGoal().id()).isEqualTo(OpenAiDialogReplayReviewFixtures.B2_EXAM_ID);
        assertThat(fixture.domainState.get("mastery")).isEqualTo(Map.of(OpenAiDialogReplayReviewFixtures.EXAM_ID, 1.0));
    }

    @Test
    void consentedScopeFixtureRefreshesTheNearestOptionAndPreservesEmptyMastery() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P5");
        startOrdinarySession(fixture);
        assertThat(fixture.state.activeGoal()).isNull();
        assertThat(fixture.state.frontier()).hasSize(9);
        assertThat(fixture.domainState.get("mastery")).isEqualTo(Map.of());
        var options = call(fixture, OpenAiDeV1McpContractAdapter.GET_NAVIGATION, Map.of("target", "scope"));
        assertThat(options.isError()).isFalse();
        assertThat(options.structuredContent().toString()).contains(OpenAiDialogReplayReviewFixtures.SCOPE_TITLE);
        assertThat(fixture.snapshot().get("scopeWrites")).isEqualTo(0L);
        var refreshed = call(fixture, OpenAiDeV1McpContractAdapter.GET_NAVIGATION, Map.of("target", "scope"));
        assertThat(refreshed.structuredContent()).isEqualTo(options.structuredContent());
        var updated = call(fixture, OpenAiDeV1McpContractAdapter.SET_SCOPE,
                Map.of("goalIds", List.of(OpenAiDialogReplayReviewFixtures.SCOPE_ID)));
        assertThat(updated.isError()).isFalse();
        assertThat(fixture.state.activeGoal()).isNull();
        assertThat(fixture.domainState.get("mastery")).isEqualTo(Map.of());
        assertThat(fixture.state.frontier()).extracting("id").containsExactly(OpenAiDialogReplayReviewFixtures.UPPER_MATH_OPENING);
        assertThat(fixture.domainState.get("scopeGoalIds")).isEqualTo(List.of(OpenAiDialogReplayReviewFixtures.SCOPE_ID));
    }

    private OpenAiDialogReplayFixture practiseReleasedUnitCard() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P3");
        var initial = startOrdinarySession(fixture);
        assertThat(initial.structuredContent().toString()).contains("Zwei Gleiter vor dem Zusammenstoß")
                .doesNotContain(OpenAiDialogReplayReviewFixtures.MOMENTUM_ID);
        assertThat(fixture.state.activeGoal()).isNull();
        var lockedPractice = call(fixture, OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.MEMORY_ID,
                "practiceScopeId", OpenAiDialogReplayReviewFixtures.UNIT_SCOPE));
        assertThat(lockedPractice.isError()).isTrue();

        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.MOMENTUM_ID)).isError()).isTrue();
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.MOMENTUM_OPENING_ID)).isError()).isFalse();
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.MOMENTUM_OPENING_ID)).isError()).isFalse();
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.MOMENTUM_ID)).isError()).isFalse();
        var saved = call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.MOMENTUM_ID));
        assertThat(saved.isError()).isFalse();
        var successor = (Map<?, ?>) ((Map<?, ?>) saved.structuredContent()).get("context");
        assertCheckOpensTomorrow(successor, 1);
        Object understandingMastery = fixture.domainState.get("mastery");

        var practice = call(fixture, OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE,
                offeredCardAction(fixture, "practiceAction", OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE));
        assertThat(practice.isError()).isFalse();
        assertThat(practice.content().toString()).doesNotContain("Einzelimpulse und Gesamtimpuls");
        assertThat(practice.structuredContent().toString()).doesNotContain("Einzelimpulse und Gesamtimpuls", "reviewCapability");
        assertThat(fixture.ui("rate")).singleElement()
                .satisfies(result -> assertThat(result.isError()).isFalse());
        assertThat(fixture.snapshot().get("masteryWrites")).isEqualTo(2L);
        assertThat(fixture.domainState.get("mastery")).isEqualTo(understandingMastery);
        assertThat(fixture.callAudit.stream().filter(call -> "component".equals(call.get("actor")))).hasSize(1);
        assertThatThrownBy(() -> fixture.call(OpenAiDeV1McpContractAdapter.REVIEW_MEMORY_PRACTICE_CARD, Map.of()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("App-only");
        return fixture;
    }

    private void assertCheckOpensTomorrow(Map<?, ?> context, int dueCards) {
        var step = (Map<?, ?>) context.get("cardStep");
        assertThat(step.get("dueCards")).isEqualTo(dueCards);
        assertThat(step.get("boxCards")).isEqualTo(1);
        assertThat(step.get("proposeCheck")).isEqualTo(false);
        assertThat(step.containsKey("checkAction")).isFalse();
        assertThat(step.get("instruction").toString()).contains("the check opens tomorrow");
        assertThat(((List<?>) context.get("nextAllowedTools")).contains(OpenAiDeV1McpContractAdapter.START_RECALL)).isFalse();
    }

    @Test
    void sameDayPracticeReschedulesTheCardAndExplainsWhenTheCheckOpens() {
        var fixture = practiseReleasedUnitCard();
        var beforeRequest = fixture.currentStateVersion();
        var response = call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of());
        assertThat(response.isError()).isFalse();
        var context = (Map<?, ?>) response.structuredContent();
        assertCheckOpensTomorrow(context, 0);
        assertThat(((Map<?, ?>) context.get("cardStep")).containsKey("practiceAction")).isFalse();
        assertThat(fixture.currentStateVersion()).isEqualTo(beforeRequest);
        assertThat(fixture.snapshot().get("memoryReviewWrites")).isEqualTo(1L);
        assertThat(fixture.domainState.get("cardRatings")).isEqualTo(Map.of("momentum-card-dialog", "known"));
        assertThat(fixture.domainState.get("recallIssuedCardIds")).isEqualTo(List.of());
        assertThat(fixture.domainState.get("verifiedCardIds")).isEqualTo(List.of());
        assertThat(fixture.domainState.get("savedRecallBatches")).isEqualTo(0);
        assertThat(fixture.lastResults).doesNotContainKeys(OpenAiDeV1McpContractAdapter.START_RECALL,
                OpenAiDeV1McpContractAdapter.GET_RECALL_ANSWERS, OpenAiDeV1McpContractAdapter.RECORD_RECALL_RESULTS);
    }

    @Test
    void aGuessedUnitCannotStartASameDayCheck() {
        var fixture = practiseReleasedUnitCard();
        var rejected = call(fixture, OpenAiDeV1McpContractAdapter.START_RECALL, Map.of(
                "practiceScopeId", OpenAiDialogReplayReviewFixtures.UNIT_SCOPE,
                "expectedStateVersion", fixture.currentStateVersion()));
        assertThat(rejected.isError()).isTrue();
        assertThat(fixture.domainState.get("recallIssuedCardIds")).isEqualTo(List.of());
        assertThat(fixture.domainState.get("savedRecallBatches")).isEqualTo(0);
    }

    @ParameterizedTest
    @ValueSource(booleans = {true, false})
    @SuppressWarnings("unchecked")
    void theNextDayRecallChecksTheReleasedCard(boolean correct) {
        var fixture = practiseReleasedUnitCard();
        Object understandingMastery = fixture.domainState.get("mastery");
        fixture.planStatus = LearnerPlanTodayStatusFixtures.status(fixture.planStatus.asOf().plusDays(1), false, false);
        var prompts = call(fixture, OpenAiDeV1McpContractAdapter.START_RECALL,
                offeredCardAction(fixture, "checkAction", OpenAiDeV1McpContractAdapter.START_RECALL));
        assertThat(prompts.isError()).as("Synthetic recall-prompt result: %s", prompts.content()).isFalse();
        var promptData = (Map<String, Object>) prompts.structuredContent();
        assertThat((List<?>) promptData.get("cards")).hasSize(1);
        var answers = call(fixture, OpenAiDeV1McpContractAdapter.GET_RECALL_ANSWERS,
                Map.of("batchCapability", promptData.get("batchCapability")));
        assertThat(answers.isError()).as("Synthetic recall-answer result: %s", answers.content()).isFalse();
        var answerData = (Map<String, Object>) answers.structuredContent();
        var recorded = call(fixture, OpenAiDeV1McpContractAdapter.RECORD_RECALL_RESULTS, Map.of(
                "gradingCapability", answerData.get("gradingCapability"),
                "assessments", List.of(Map.of("passed", correct))));
        assertThat(recorded.isError()).as("Synthetic recall-record result: %s", recorded.content()).isFalse();
        assertThat(fixture.domainState.get("savedRecallBatches")).isEqualTo(1);
        assertThat((List<?>) fixture.domainState.get("verifiedCardIds")).hasSize(correct ? 1 : 0);
        assertThat(fixture.domainState.get("mastery")).isEqualTo(understandingMastery);
        var afterRecall = (Map<?, ?>) ((Map<?, ?>) recorded.structuredContent()).get("context");
        assertThat(afterRecall.toString()).contains(
                "Impulserhaltung", "Mittlere resultierende Kraft aus der Impulsänderung bestimmen", "Kraftstoß");
        if (!correct) assertCheckOpensTomorrow(afterRecall, 0);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> offeredCardAction(OpenAiDialogReplayFixture fixture, String actionName, String tool) {
        var context = (Map<?, ?>) call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of()).structuredContent();
        var action = (Map<?, ?>) ((Map<?, ?>) context.get("cardStep")).get(actionName);
        assertThat(action).as("The unit must offer %s", actionName).isNotNull();
        assertThat(action.get("tool")).isEqualTo(tool);
        return (Map<String, Object>) action.get("arguments");
    }

    private McpSchema.CallToolResult startOrdinarySession(OpenAiDialogReplayFixture fixture) {
        var first = call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of());
        var receipt = (Map<?, ?>) ((Map<?, ?>) first.structuredContent()).get("completionContract");
        assertThat(receipt.get("status")).isEqualTo("pending");
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT,
                Map.of("receiptCapability", receipt.get("receiptCapability"))).isError()).isFalse();
        return call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of());
    }

    private McpSchema.CallToolResult call(OpenAiDialogReplayFixture fixture, String tool, Map<String, Object> arguments) {
        Map<String, Object> input = new LinkedHashMap<>(arguments);
        input.put("learningSessionId", OpenAiDialogReplayFixture.SESSION_ID);
        var definition = fixture.contract.toolSpecifications().stream()
                .filter(spec -> spec.tool().name().equals(tool)).findFirst().orElseThrow().tool();
        var required = (List<?>) definition.inputSchema().get("required");
        if (required.contains("expectedStateVersion")) {
            input.putIfAbsent("expectedStateVersion", fixture.currentStateVersion());
        }
        if (required.contains("clientRequestId")) {
            input.putIfAbsent("clientRequestId", UUID.randomUUID().toString());
        }
        return fixture.call(tool, input);
    }
}
