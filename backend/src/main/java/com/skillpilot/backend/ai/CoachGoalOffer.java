package com.skillpilot.backend.ai;

import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.service.LearnerLearningPlanService.CoachPlanGoal;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Supplier;

/**
 * The goals a coach may start by selection in one learner state, and the route that starts them
 * (issue #230). The same function publishes the choices in a coach context and checks a selection
 * in the write, on the coach state the write has already read under the learner lock, so a coach
 * starts exactly what was offered and every offered goal is accepted.
 *
 * <ul>
 *   <li>{@link Route#NONE}: a completion route owns navigation; it publishes its own choices.</li>
 *   <li>{@link Route#PLAN}: the learner follows plans with AutoPilot off, no goal is in progress and
 *       the backend has plan choices. The learner chooses among them, the plan's next goal first
 *       (Product Owner, 1 December 2026); a selection runs through the plan transition.</li>
 *   <li>{@link Route#FRONTIER}: otherwise the atomic goals of the coach state's frontier, without
 *       the active goal. Plans prioritize work and never limit learning, so the frontier stays
 *       selectable while plans are followed. A mastery result that already carries an active
 *       successor offers no competing goal.</li>
 * </ul>
 *
 * <p>Provider-neutral: adapters format the choices; transitions the backend starts itself
 * (AutoPilot, plan handoff, plan resume and subject switch, completion routes) keep their paths.</p>
 */
public record CoachGoalOffer(Route route, List<FrontierGoal> frontierGoals, List<CoachPlanGoal> planChoices) {

    public enum Route { NONE, FRONTIER, PLAN }

    public CoachGoalOffer {
        frontierGoals = frontierGoals == null ? List.of() : List.copyOf(frontierGoals);
        planChoices = planChoices == null ? List.of() : List.copyOf(planChoices);
    }

    /**
     * @param projectedState the coach state after {@link CoachStateProjection#project}
     * @param activeGoal the active goal the coach is shown (null when hidden)
     * @param completionRoute whether a completion route owns navigation
     * @param suppressCompetingFrontier whether the state is a mastery result whose active successor
     *        must not compete with other goals
     * @param manualPlanChoices the backend's plan choices; consulted only without an active goal
     */
    public static CoachGoalOffer of(UnifiedLearnerStateResponse projectedState, FrontierGoal activeGoal,
            boolean completionRoute, boolean suppressCompetingFrontier,
            Supplier<Optional<List<CoachPlanGoal>>> manualPlanChoices) {
        if (completionRoute || projectedState == null) return new CoachGoalOffer(Route.NONE, List.of(), List.of());
        if (activeGoal == null && manualPlanChoices != null) {
            Optional<List<CoachPlanGoal>> choices = manualPlanChoices.get();
            List<CoachPlanGoal> offered = choices == null ? List.of() : choices.orElse(List.of()).stream()
                    .filter(Objects::nonNull).filter(choice -> choice.goalId() != null).toList();
            // Without a plan choice the ordinary frontier stays the offer.
            if (!offered.isEmpty()) return new CoachGoalOffer(Route.PLAN, List.of(), offered);
        }
        List<FrontierGoal> frontier = projectedState.frontier();
        if (frontier == null || suppressCompetingFrontier && activeGoal != null) {
            return new CoachGoalOffer(Route.FRONTIER, List.of(), List.of());
        }
        String activeGoalId = activeGoal == null ? null : activeGoal.id();
        return new CoachGoalOffer(Route.FRONTIER, frontier.stream()
                .filter(Objects::nonNull)
                .filter(goal -> "atomic".equals(goal.type()) && goal.id() != null && !goal.id().isBlank())
                .filter(goal -> !Objects.equals(activeGoalId, goal.id()))
                .toList(), List.of());
    }

    /** The offered goal ids in their published order. */
    public List<String> goalIds() {
        return route == Route.PLAN
                ? planChoices.stream().map(CoachPlanGoal::goalId).toList()
                : frontierGoals.stream().map(FrontierGoal::id).toList();
    }

    public boolean offers(String goalId) {
        return goalId != null && goalIds().contains(goalId);
    }

    /** The learner chooses among the plan choices; a selection runs through the plan transition. */
    public boolean learnerChoosesFromPlan() {
        return route == Route.PLAN;
    }
}
