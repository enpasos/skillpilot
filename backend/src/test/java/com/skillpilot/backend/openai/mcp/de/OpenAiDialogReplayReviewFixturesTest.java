package com.skillpilot.backend.openai.mcp.de;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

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
    void autoPilotStartUsesTheSecondOfferedGoalFromTheRead() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P1");
        var read = call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of());
        assertThat(read.isError()).isFalse();
        assertThat(read.structuredContent().toString()).contains("AutoPilot chose goalId=" + OpenAiDialogReplayReviewFixtures.CONTENT_ID);
        assertThat(fixture.state.activeGoal()).isNull();
        assertThat(fixture.state.frontier()).hasSize(2);
        var chosen = fixture.state.frontier().get(1);
        assertThat(chosen.id()).isEqualTo(OpenAiDialogReplayReviewFixtures.CONTENT_ID);
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, Map.of("goalId", chosen.id())).isError()).isFalse();
        assertThat(fixture.state.activeGoal().id()).isEqualTo(chosen.id());
    }

    @Test
    void orientationCompletionUsesCurrentAdapterAndMutableSuccessorState() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P2");
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of()).isError()).isFalse();
        assertThat(fixture.snapshot().get("masteryWrites")).isEqualTo(0L);
        var result = call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.ORIENTATION_ID,
                "orientationPathId", "change-and-models"));
        assertThat(result.isError()).isFalse();
        assertThat(fixture.state.activeGoal().id()).isEqualTo(OpenAiDialogReplayReviewFixtures.CONTENT_ID);
        assertThat(fixture.currentStateVersion()).isEqualTo(1L);
        assertThat(fixture.domainState.get("mastery")).isEqualTo(Map.of(OpenAiDialogReplayReviewFixtures.ORIENTATION_ID, 1.0));
    }

    @Test
    void examContextHidesProtectedSolutionButEvaluationUsesTwentyFivePointFixture() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P4");
        var context = call(fixture, OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of());
        assertThat(context.isError()).isFalse();
        assertThat(context.content().toString()).doesNotContain("19,46", "104,03", "Kriterium");
        assertThat(context.structuredContent().toString()).doesNotContain("19,46", "104,03", "Kriterium");
        var evaluation = call(fixture, OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.EXAM_ID));
        assertThat(evaluation.isError()).isFalse();
        assertThat(evaluation.structuredContent().toString()).contains("25", "13", "19,46");
        assertThat(fixture.snapshot().get("masteryWrites")).isEqualTo(0L);
        var result = (Map<?, ?>) evaluation.structuredContent();
        var passed = call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.EXAM_ID, "earnedPoints", 25,
                "evaluationCapability", result.get("evaluationCapability")));
        assertThat(passed.isError()).isFalse();
        assertThat(fixture.domainState.get("mastery")).isEqualTo(Map.of(OpenAiDialogReplayReviewFixtures.EXAM_ID, 1.0));
    }

    @Test
    void consentedScopeFixturePreservesIndependentRootAndExistingMastery() {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P5");
        Object before = fixture.domainState.get("mastery");
        var options = call(fixture, OpenAiDeV1McpContractAdapter.GET_NAVIGATION, Map.of("target", "scope"));
        assertThat(options.isError()).isFalse();
        assertThat(options.structuredContent().toString()).contains(OpenAiDialogReplayReviewFixtures.SCOPE_TITLE);
        assertThat(fixture.snapshot().get("scopeWrites")).isEqualTo(0L);
        var updated = call(fixture, OpenAiDeV1McpContractAdapter.SET_SCOPE, Map.of("goalIds",
                List.of(OpenAiDialogReplayReviewFixtures.SCOPE_ID, OpenAiDialogReplayReviewFixtures.INDEPENDENT_SCOPE_ID)));
        assertThat(updated.isError()).isFalse();
        assertThat(fixture.domainState.get("mastery")).isEqualTo(before);
        assertThat(fixture.domainState.get("scopeGoalIds")).isEqualTo(
                List.of(OpenAiDialogReplayReviewFixtures.SCOPE_ID, OpenAiDialogReplayReviewFixtures.INDEPENDENT_SCOPE_ID));
    }

    @ParameterizedTest
    @ValueSource(booleans = {true, false})
    @SuppressWarnings("unchecked")
    void unitCardRatingSchedulesAndRecallChecksTheReleasedCard(boolean correct) {
        var fixture = OpenAiDialogReplayReviewFixtures.create("P3");
        var lockedPractice = call(fixture, OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.MEMORY_ID,
                "practiceScopeId", OpenAiDialogReplayReviewFixtures.UNIT_SCOPE));
        assertThat(lockedPractice.isError()).isTrue();

        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.ORIENTATION_ID)).isError()).isFalse();
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.MOMENTUM_ID)).isError()).isFalse();
        assertThat(call(fixture, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                Map.of("goalId", OpenAiDialogReplayReviewFixtures.MOMENTUM_ID)).isError()).isFalse();
        Object understandingMastery = fixture.domainState.get("mastery");

        var practice = call(fixture, OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE, Map.of(
                "goalId", OpenAiDialogReplayReviewFixtures.MEMORY_ID,
                "practiceScopeId", OpenAiDialogReplayReviewFixtures.UNIT_SCOPE));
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

        var prompts = call(fixture, OpenAiDeV1McpContractAdapter.START_RECALL,
                Map.of("practiceScopeId", OpenAiDialogReplayReviewFixtures.UNIT_SCOPE,
                        "expectedStateVersion", fixture.currentStateVersion()));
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
