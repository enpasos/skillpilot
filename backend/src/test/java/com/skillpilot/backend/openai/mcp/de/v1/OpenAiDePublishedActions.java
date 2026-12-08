package com.skillpilot.backend.openai.mcp.de.v1;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
 * Issue #230 in the ChatGPT lane (since 7 December 2026): offer and write agree. Collects every action a ChatGPT
 * coach context publishes (goal and scope options, frontier, unit activities, card step, plan capabilities,
 * completion choices and the published navigation) and runs each through its real MCP write inside a transaction
 * that is rolled back, so every action is checked on the same learner state.
 */
final class OpenAiDePublishedActions {
    record Action(String tool, Map<String, Object> arguments, String description) { }

    private static final Set<String> WRITES = Set.of(
            OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, OpenAiDeV1McpContractAdapter.SET_SCOPE,
            OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN,
            OpenAiDeV1McpContractAdapter.SWITCH_LEARNING_PLAN_SUBJECT,
            OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE);

    private final ObjectMapper mapper;
    private final TransactionTemplate transactions;
    private final BiFunction<String, Map<String, Object>, McpSchema.CallToolResult> caller;

    OpenAiDePublishedActions(ObjectMapper mapper, TransactionTemplate transactions,
            BiFunction<String, Map<String, Object>, McpSchema.CallToolResult> caller) {
        this.mapper = mapper;
        this.transactions = transactions;
        this.caller = caller;
    }

    /** Every published action of the context and of the navigation results given (target=scope and target=goal). */
    List<Action> collect(JsonNode context, JsonNode... navigations) {
        long version = context.path("stateVersion").asLong(-1);
        boolean active = context.path("activeGoal").isObject();
        List<Action> actions = new ArrayList<>();
        addOptions(actions, context.path("options"), version, active, "options");
        for (JsonNode goal : context.path("frontier")) {
            actions.add(goalAction(goal.path("goalId").asText(), version, active, "frontier"));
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
                actions.add(goalAction(introduction.path("orientationGoalId").asText(), version, false,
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
            actions.add(new Action(OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN,
                    Map.of("expectedStateVersion", version), "resume"));
        }
        for (JsonNode subject : plan.path("subjects")) {
            if (subject.path("canContinue").asBoolean(false) && !subject.path("current").asBoolean(false)) {
                actions.add(new Action(OpenAiDeV1McpContractAdapter.SWITCH_LEARNING_PLAN_SUBJECT, Map.of(
                        "subject", subject.path("subject").asText(), "expectedStateVersion", version),
                        "subject " + subject.path("subject").asText()));
            }
        }
        for (JsonNode choice : context.path("levelCompletion").path("choices")) {
            String label = choice.isTextual() ? choice.asText() : choice.path("choice").asText();
            actions.add(new Action(OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE, Map.of(
                    "choice", label, "expectedStateVersion", version), "completion choice " + label));
        }
        for (JsonNode navigation : navigations) {
            if (navigation != null) {
                addOptions(actions, navigation.path("options"), version, active,
                        "navigation " + navigation.path("target").asText());
            }
        }
        return actions;
    }

    /** Runs every published action through its write on the unchanged state; each one must be accepted. */
    List<Action> assertEveryPublishedActionIsAccepted(JsonNode context, JsonNode... navigations) {
        List<Action> actions = collect(context, navigations);
        for (Action action : actions) {
            McpSchema.CallToolResult result = callAndRollBack(action.tool(), action.arguments());
            assertThat(result.isError()).as("published %s (%s) must be accepted, got %s",
                    action.description(), action.tool(), result.content()).isNotEqualTo(Boolean.TRUE);
            if (OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL.equals(action.tool())) {
                // Accepted means started: the requested goal is active afterwards, never a substitute.
                JsonNode written = mapper.valueToTree(result.structuredContent());
                JsonNode successor = written.path("context").isObject() ? written.path("context") : written;
                assertThat(successor.path("activeGoal").path("goalId").asText())
                        .as("published %s must start exactly that goal", action.description())
                        .isEqualTo(action.arguments().get("goalId"));
            }
        }
        return actions;
    }

    /** One call whose effects are rolled back, so the learner state is the same afterwards. */
    McpSchema.CallToolResult callAndRollBack(String tool, Map<String, Object> arguments) {
        Map<String, Object> request = new LinkedHashMap<>(arguments);
        if (WRITES.contains(tool)) request.put("clientRequestId", UUID.randomUUID().toString());
        return transactions.execute(status -> {
            status.setRollbackOnly();
            return caller.apply(tool, request);
        });
    }

    private void addOptions(List<Action> actions, JsonNode options, long version, boolean active, String source) {
        for (JsonNode option : options) {
            switch (option.path("kind").asText()) {
                case "goal" -> actions.add(goalAction(option.path("id").asText(), version, active, source));
                case "scope" -> actions.add(new Action(OpenAiDeV1McpContractAdapter.SET_SCOPE, Map.of(
                        "goalIds", StreamSupport.stream(option.path("goalIds").spliterator(), false)
                                .map(JsonNode::asText).toList(),
                        "expectedStateVersion", version), source + " scope " + option.path("label").asText()));
                default -> { }
            }
        }
    }

    private static Action goalAction(String goalId, long version, boolean redirect, String source) {
        Map<String, Object> arguments = new LinkedHashMap<>();
        arguments.put("goalId", goalId);
        arguments.put("expectedStateVersion", version);
        if (redirect) arguments.put("redirect", true);
        return new Action(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, arguments, source + " " + goalId);
    }

    private Map<String, Object> arguments(JsonNode node) {
        return mapper.convertValue(node, new TypeReference<>() { });
    }
}
