package com.skillpilot.backend.ai;

import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import java.util.List;
import java.util.Objects;

/**
 * The goals a coach may start by selection in one learner state (issue #230). The same function
 * publishes the choices in a coach context and checks a selection in the write, on the coach state
 * the write has already read under the learner lock, so a coach starts exactly what was offered and
 * every offered goal is accepted.
 *
 * <p>The offer is the atomic goals of the coach state's frontier, without the active goal. A
 * completion route owns navigation and publishes its own choices; while plans are followed the
 * plan guidance owns the next step; a mastery result that already carries an active successor
 * offers no competing goal. In these cases nothing is offered.</p>
 *
 * <p>Provider-neutral: adapters format the choices; transitions the backend starts itself
 * (AutoPilot, plan handoff, plan resume and subject switch, completion routes) keep their paths.</p>
 */
public record CoachGoalOffer(List<FrontierGoal> frontierGoals) {

    public CoachGoalOffer {
        frontierGoals = frontierGoals == null ? List.of() : List.copyOf(frontierGoals);
    }

    /**
     * @param projectedState the coach state after {@link CoachStateProjection#project}
     * @param activeGoal the active goal the coach is shown (null when hidden)
     * @param completionRoute whether a completion route owns navigation
     * @param followsPlans whether the learner follows learning plans
     * @param suppressCompetingFrontier whether the state is a mastery result whose active successor
     *        must not compete with other goals
     */
    public static CoachGoalOffer of(UnifiedLearnerStateResponse projectedState, FrontierGoal activeGoal,
            boolean completionRoute, boolean followsPlans, boolean suppressCompetingFrontier) {
        if (completionRoute || followsPlans || projectedState == null || projectedState.frontier() == null
                || suppressCompetingFrontier && activeGoal != null) {
            return new CoachGoalOffer(List.of());
        }
        String activeGoalId = activeGoal == null ? null : activeGoal.id();
        return new CoachGoalOffer(projectedState.frontier().stream()
                .filter(Objects::nonNull)
                .filter(goal -> "atomic".equals(goal.type()) && goal.id() != null && !goal.id().isBlank())
                .filter(goal -> !Objects.equals(activeGoalId, goal.id()))
                .toList());
    }

    /** The offered goal ids in their published order. */
    public List<String> goalIds() {
        return frontierGoals.stream().map(FrontierGoal::id).toList();
    }

    public boolean offers(String goalId) {
        return goalId != null && goalIds().contains(goalId);
    }
}
