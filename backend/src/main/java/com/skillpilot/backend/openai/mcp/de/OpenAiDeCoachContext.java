package com.skillpilot.backend.openai.mcp.de;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;
import java.util.Map;

/** Compact, allowlist-only state returned to the OpenAI Coach V1. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record OpenAiDeCoachContext(
        String learningState,
        String requiredAction,
        String interactionMode,
        Curriculum curriculum,
        Orientation orientation,
        OrientationOutlook orientationOutlook,
        ActiveGoal activeGoal,
        List<Option> options,
        CurriculumCatalog curriculumCatalog,
        PersonalizationHistory personalizationHistory,
        Decision decision,
        List<Goal> frontier,
        List<Resource> resources,
        GoalVisualization goalVisualization,
        List<String> nextAllowedTools,
        Progress progress,
        Completion completion,
        List<String> policies,
        String instruction,
        OpenAiDeLearningPlanToday learningPlanToday,
        Map<String, Object> levelCompletion,
        CompletionContract completionContract,
        Map<String, Object> activeGoalContext,
        Map<String, Object> focusedUnitContext,
        Map<String, Object> cardStep) {

    public OpenAiDeCoachContext(String learningState, String requiredAction, String interactionMode,
            Curriculum curriculum, Orientation orientation, OrientationOutlook orientationOutlook,
            ActiveGoal activeGoal, List<Option> options, CurriculumCatalog curriculumCatalog,
            PersonalizationHistory personalizationHistory, Decision decision, List<Goal> frontier,
            List<Resource> resources, GoalVisualization goalVisualization, List<String> nextAllowedTools,
            Progress progress, Completion completion, List<String> policies, String instruction,
            OpenAiDeLearningPlanToday learningPlanToday) {
        this(learningState, requiredAction, interactionMode, curriculum, orientation, orientationOutlook,
                activeGoal, options, curriculumCatalog, personalizationHistory, decision, frontier, resources,
                goalVisualization, nextAllowedTools, progress, completion, policies, instruction, learningPlanToday,
                null, null, null, null, null);
    }

    /** The same context with the goal choices of the shared offer (issue #230). */
    public OpenAiDeCoachContext withGoalChoices(List<Option> goalOptions, List<Goal> goalFrontier,
            String goalInstruction) {
        return new OpenAiDeCoachContext(learningState, requiredAction, interactionMode, curriculum, orientation,
                orientationOutlook, activeGoal, goalOptions, curriculumCatalog, personalizationHistory, decision,
                goalFrontier, resources, goalVisualization, nextAllowedTools, progress, completion, policies,
                goalInstruction, learningPlanToday, levelCompletion, completionContract, activeGoalContext,
                focusedUnitContext, cardStep);
    }

    public OpenAiDeCoachContext withUnits(Map<String, Object> goalDetail, Map<String, Object> focusedDetail,
            Map<String, Object> cards, List<String> nextTools) {
        return new OpenAiDeCoachContext(learningState, requiredAction, interactionMode, curriculum, orientation,
                orientationOutlook, activeGoal, options, curriculumCatalog, personalizationHistory, decision,
                frontier, resources, goalVisualization, nextTools, progress, completion, policies, instruction,
                learningPlanToday, levelCompletion, completionContract, goalDetail, focusedDetail, cards);
    }

    public OpenAiDeCoachContext withCompletion(Map<String, Object> levelCompletion,
            CompletionContract completionContract, boolean ownsNavigation, List<String> nextTools) {
        boolean awaitingChoice = ownsNavigation && activeGoal == null;
        String routeAction = levelCompletion != null && levelCompletion.get("choices") instanceof List<?> choices
                && !choices.isEmpty() ? "chooseCompletionRoute" : "completionUnavailable";
        return new OpenAiDeCoachContext(
                awaitingChoice ? "levelCompletion" : learningState,
                awaitingChoice ? routeAction : requiredAction,
                awaitingChoice ? "levelCompletion" : interactionMode,
                curriculum, orientation, orientationOutlook, activeGoal,
                ownsNavigation ? List.of() : options, curriculumCatalog, personalizationHistory, decision,
                ownsNavigation ? List.of() : frontier, resources, goalVisualization, nextTools,
                progress, completion, policies,
                awaitingChoice ? (String) levelCompletion.get("instruction") : instruction,
                ownsNavigation ? null : learningPlanToday, levelCompletion, completionContract,
                activeGoalContext, focusedUnitContext, cardStep);
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record CompletionContract(String status, String receiptCapability) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Curriculum(
            String curriculumId,
            String title,
            String subject) {
    }

    /**
     * User-facing orientation for guided setup.
     *
     * <p>Only the current decision's options are executable. Later questions
     * are published here solely so a conversational client can ask for all
     * missing information together and retain an order-independent answer.</p>
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Orientation(
            String establishedContext,
            List<OpenQuestion> openQuestions) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record OpenQuestion(
            String topic,
            String question) {
    }

    /**
     * Reviewed map of the actual material downstream from the active
     * orientation goal. It is already filtered to the learner's target scope.
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record OrientationOutlook(
            List<OrientationPath> paths) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record OrientationPath(
            String pathId,
            String title,
            String learningOutlook,
            List<String> practicalContexts,
            List<String> representativeGoalTitles) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ActiveGoal(
            String goalId,
            String title,
            String description,
            String type,
            String nodeKind,
            String semanticKind,
            String cockpitUrl,
            ExamTask exam) {
    }

    /** Normal context exposes the task and maximum score, never the solution or rubric. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ExamTask(
            String taskContent,
            Double maxPoints,
            boolean hasImage,
            boolean missingRequiredImage) {
    }

    @JsonInclude(JsonInclude.Include.NON_EMPTY)
    public record Option(
            String kind,
            String id,
            String label,
            String description,
            List<String> goalIds,
            List<String> filterIds,
            String action) {
    }

    /** Presentation-only facets bound one-to-one to the published curriculum options. */
    public record CurriculumCatalog(int schemaVersion, List<CurriculumCatalogEntry> entries) {
        public CurriculumCatalog {
            entries = List.copyOf(entries);
        }
    }

    public record CurriculumCatalogEntry(
            String optionId,
            String category,
            String qualityStatus,
            int sortRank) {
    }

    /** Bounded, human-facing history of the authored personalization flow. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record PersonalizationHistory(
            int schemaVersion,
            PersonalizationDecision currentDecision,
            List<PersonalizationDecision> completedDecisions,
            List<PersonalizationDecision> preservedDecisions) {

        public PersonalizationHistory {
            completedDecisions = List.copyOf(completedDecisions);
            preservedDecisions = List.copyOf(preservedDecisions);
        }
    }

    /**
     * Only the opaque rewind reference and learner-facing labels are exposed;
     * authored stage, group, landscape and filter identifiers stay private.
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record PersonalizationDecision(
            String rewindId,
            String stageLabel,
            String groupLabel,
            List<String> selectedLabels) {

        public PersonalizationDecision {
            selectedLabels = List.copyOf(selectedLabels);
        }
    }

    /**
     * User-facing metadata for the currently open authored decision.
     *
     * <p>Technical stage, group, instance, landscape and filter identifiers
     * are deliberately not part of this projection.</p>
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Decision(
            String stageLabel,
            String groupLabel,
            int minSelections,
            int maxSelections,
            int selectedCount) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Goal(
            String goalId,
            String title,
            String description,
            String type,
            String nodeKind,
            String semanticKind,
            String reason) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Resource(
            String type,
            String title,
            String url,
            String resourceType,
            String provider,
            String altText,
            boolean requiresCockpit) {
    }

    /**
     * Public, learner-facing image data for the MCP Apps inline component.
     *
     * <p>The field is present only for an active atomic goal with a matching,
     * canonical {@code goal-visualization} resource link.</p>
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record GoalVisualization(
            String goalId,
            String title,
            String description,
            String imageUrl,
            String altText,
            String cockpitUrl) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Progress(
            long masteredAtomic,
            long totalAtomic,
            GoalProgress personalized,
            GoalProgress scope,
            boolean scopeCompleted) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record GoalProgress(
            long masteredAtomic,
            long totalAtomic) {
    }

    public record Completion(
            boolean scopeComplete,
            boolean curriculumComplete) {
    }
}
