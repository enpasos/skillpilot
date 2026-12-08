package com.skillpilot.backend.api;

import com.skillpilot.backend.domain.CopySource;
import com.skillpilot.backend.landscape.LandscapeSummary;
import java.util.List;
import java.util.Set;

/**
 * The learner state of one read.
 *
 * @param autopilotChoiceGoalId only in a coach read, which activates nothing: the frontier goal that AutoPilot
 *        would start in this state, chosen by the same function and on the same frontier as the Cockpit read that
 *        activates it (4 December 2026); null when AutoPilot is off, a goal is in progress, a learning plan is
 *        followed, a completion route owns navigation or AutoPilot would choose nothing. Never serialized directly.
 *        The Claude and ChatGPT context reads project the choice through their respective public contracts.
 */
public record UnifiedLearnerStateResponse(
        String skillpilotId,
        LandscapeSummary curriculum,
        List<FrontierGoal> frontier,
        LearnerGoals goals,
        List<String> nextAllowedActions,
        List<String> activeFilters,
        Set<CopySource> copySources,
        String learningState,
        FrontierGoal activeGoal,
        StateMachineInfo stateMachine,
        @com.fasterxml.jackson.annotation.JsonInclude(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL)
        LevelCompletionResponse levelCompletion,
        @com.fasterxml.jackson.annotation.JsonIgnore
        String autopilotChoiceGoalId) {
    public UnifiedLearnerStateResponse(String skillpilotId, LandscapeSummary curriculum,
            List<FrontierGoal> frontier, LearnerGoals goals, List<String> nextAllowedActions,
            List<String> activeFilters, Set<CopySource> copySources, String learningState,
            FrontierGoal activeGoal, StateMachineInfo stateMachine, LevelCompletionResponse levelCompletion) {
        this(skillpilotId, curriculum, frontier, goals, nextAllowedActions, activeFilters,
                copySources, learningState, activeGoal, stateMachine, levelCompletion, null);
    }

    public UnifiedLearnerStateResponse(String skillpilotId, LandscapeSummary curriculum,
            List<FrontierGoal> frontier, LearnerGoals goals, List<String> nextAllowedActions,
            List<String> activeFilters, Set<CopySource> copySources, String learningState,
            FrontierGoal activeGoal, StateMachineInfo stateMachine) {
        this(skillpilotId, curriculum, frontier, goals, nextAllowedActions, activeFilters,
                copySources, learningState, activeGoal, stateMachine, null, null);
    }
}
