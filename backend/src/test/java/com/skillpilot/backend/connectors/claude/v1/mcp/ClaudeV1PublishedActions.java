package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.BiFunction;
import java.util.stream.StreamSupport;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Issue #230: offer and write agree. Collects every action a Claude coach context publishes (frontier,
 * unit activities, card step, plan capabilities, completion choices, focus choices and the opening a
 * focused unit names) and runs each through its real MCP write inside a transaction that is rolled
 * back, so every action is checked on the same learner state.
 */
final class ClaudeV1PublishedActions {
    record Action(String tool, Map<String, Object> arguments, String description) { }

    record Practice(JsonNode context, Set<String> reviewed) { }

    /** Follow each published practice action in chat and read AutoPilot's choice after the last card. */
    static Practice practiseDueCards(ObjectMapper mapper,
            BiFunction<String, Map<String, Object>, McpSchema.CallToolResult> caller, JsonNode context) throws Exception {
        Set<String> reviewed = new java.util.LinkedHashSet<>();
        while (context.at("/cardStep/practiceAction").isObject()) {
            JsonNode action = context.at("/cardStep/practiceAction");
            assertThat(action.required("tool").asText()).isEqualTo(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE);
            var args = mapper.convertValue(action.required("arguments"), new TypeReference<Map<String, Object>>() {});
            var response = caller.apply(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, args);
            assertThat(response.isError()).as("%s", response.content()).isFalse();
            JsonNode cards = mapper.<JsonNode>valueToTree(response.meta()).at("/skillpilotMemoryCard/cardBatch/cards");
            assertThat(cards.size()).isPositive();
            for (JsonNode card : cards) {
                String id = card.required("id").asText();
                assertThat(reviewed.add(id)).as("newly due card %s", id).isTrue();
                var review = caller.apply(ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD, Map.of(
                        "goalId", args.get("goalId"), "cardId", id, "rating", "known",
                        "reviewCapability", card.required("reviewCapability").asText(),
                        "expectedStateVersion", context.required("stateVersion").asLong(),
                        "clientRequestId", UUID.randomUUID().toString()));
                assertThat(review.isError()).as("%s", review.content()).isFalse();
                var read = caller.apply(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
                assertThat(read.isError()).as("%s", read.content()).isFalse();
                context = mapper.readTree(((McpSchema.TextContent) read.content().getFirst()).text());
            }
        }
        assertThat(context.at("/cardStep/dueCards").asInt(0)).isZero();
        return new Practice(context, Set.copyOf(reviewed));
    }

    private static final Set<String> WRITES_WITH_REQUEST_ID = Set.of(
            ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, ClaudeV1Contract.TOOL_SET_FOCUS,
            ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT,
            ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE);

    private final ObjectMapper mapper;
    private final TransactionTemplate transactions;
    private final BiFunction<String, Map<String, Object>, McpSchema.CallToolResult> caller;

    ClaudeV1PublishedActions(ObjectMapper mapper, TransactionTemplate transactions,
            BiFunction<String, Map<String, Object>, McpSchema.CallToolResult> caller) {
        this.mapper = mapper;
        this.transactions = transactions;
        this.caller = caller;
    }

    /** Every published action of the context, the focus choices included. */
    List<Action> collect(JsonNode context, JsonNode navigationOptions) {
        long version = context.path("stateVersion").asLong(-1);
        boolean active = context.path("activeGoal").isObject();
        List<Action> actions = new ArrayList<>();
        for (JsonNode goal : context.path("frontier")) {
            Map<String, Object> arguments = new LinkedHashMap<>();
            arguments.put("goalId", goal.path("id").asText());
            arguments.put("expectedStateVersion", version);
            if (active) arguments.put("redirect", true);
            actions.add(new Action(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, arguments, "frontier " + goal.path("id").asText()));
        }
        for (String block : List.of("activeGoalContext", "focusedUnitContext")) {
            for (JsonNode activity : context.path(block).path("activities")) {
                JsonNode action = activity.path("action");
                if (action.isObject()) {
                    actions.add(new Action(action.path("tool").asText(), arguments(action.path("arguments")),
                            block + " activity " + activity.path("goalId").asText()));
                }
            }
            JsonNode introduction = context.path(block).path("unitIntroduction");
            if ("focusedUnitContext".equals(block) && "orientation".equals(introduction.path("state").asText())
                    && introduction.path("orientationGoalId").isTextual()) {
                actions.add(new Action(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of(
                        "goalId", introduction.path("orientationGoalId").asText(), "expectedStateVersion", version),
                        "opening named by the focused unit"));
            }
        }
        for (String key : List.of("practiceAction", "checkAction")) {
            JsonNode action = context.path("cardStep").path(key);
            if (action.isObject()) {
                actions.add(new Action(action.path("tool").asText(), arguments(action.path("arguments")), "cardStep " + key));
            }
        }
        JsonNode plan = context.path("learningPlanToday");
        if (plan.path("resumeAvailable").asBoolean(false)) {
            actions.add(new Action(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN,
                    Map.of("expectedStateVersion", version), "resume"));
        }
        for (JsonNode subject : plan.path("subjects")) {
            if (subject.path("canContinue").asBoolean(false) && !subject.path("current").asBoolean(false)) {
                actions.add(new Action(ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT, Map.of(
                        "subject", subject.path("subject").asText(), "expectedStateVersion", version),
                        "subject " + subject.path("subject").asText()));
            }
        }
        for (JsonNode choice : context.path("levelCompletion").path("choices")) {
            actions.add(new Action(ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE, Map.of(
                    "choice", choice.asText(), "expectedStateVersion", version), "completion choice " + choice.asText()));
        }
        if (navigationOptions != null) {
            for (JsonNode option : navigationOptions) {
                List<String> goalIds = StreamSupport.stream(option.path("goalIds").spliterator(), false)
                        .map(JsonNode::asText).toList();
                actions.add(new Action(ClaudeV1Contract.TOOL_SET_FOCUS, Map.of(
                        "goalIds", goalIds, "expectedStateVersion", version), "focus " + option.path("title").asText()));
            }
        }
        return actions;
    }

    /** Runs every published action through its write on the unchanged state; each one must be accepted. */
    List<Action> assertEveryPublishedActionIsAccepted(JsonNode context, JsonNode navigationOptions) {
        List<Action> actions = collect(context, navigationOptions);
        for (Action action : actions) {
            McpSchema.CallToolResult result = callAndRollBack(action.tool(), action.arguments());
            assertThat(result.isError()).as("published %s (%s) must be accepted, got %s",
                    action.description(), action.tool(), result.content()).isNotEqualTo(Boolean.TRUE);
        }
        return actions;
    }

    /** One call whose effects are rolled back, so the learner state is the same afterwards. */
    McpSchema.CallToolResult callAndRollBack(String tool, Map<String, Object> arguments) {
        Map<String, Object> request = new LinkedHashMap<>(arguments);
        if (WRITES_WITH_REQUEST_ID.contains(tool)) request.put("clientRequestId", UUID.randomUUID().toString());
        return transactions.execute(status -> {
            status.setRollbackOnly();
            return caller.apply(tool, request);
        });
    }

    private Map<String, Object> arguments(JsonNode node) {
        return mapper.convertValue(node, new TypeReference<>() { });
    }
}
