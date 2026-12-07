package com.skillpilot.backend.ai;

import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.completion.CompletionRouteChoices;
import java.util.Objects;

/**
 * The one offer function of every coach lane (issue #230): it projects a learner state the caller has
 * already read and builds the {@link CoachGoalOffer} that a fresh context at that state publishes. A
 * context read publishes its frontier from it, and a write checks a selection against it on the state it
 * read under the learner lock, so the coach starts exactly what was offered.
 *
 * <p>Provider-neutral: Claude and ChatGPT use the same projection, completion-route test and active-goal
 * derivation; each adapter formats the offer its own way. A lane without plan choices (the ChatGPT lane
 * with its daily-plan tools off) passes {@code planChoices=false} and keeps the ordinary frontier.</p>
 */
public final class CoachGoalOffers {

    private final CoachStateProjection stateProjection;
    private final CoachToolFacade coachTools;

    public CoachGoalOffers(CoachStateProjection stateProjection, CoachToolFacade coachTools) {
        this.stateProjection = Objects.requireNonNull(stateProjection, "stateProjection");
        this.coachTools = Objects.requireNonNull(coachTools, "coachTools");
    }

    /**
     * The offer of a fresh context at a raw state the caller has already read: what {@code frontier}
     * would publish now. It reads no further coach state.
     */
    public CoachGoalOffer at(String skillpilotId, UnifiedLearnerStateResponse rawState, String language,
            boolean planChoices) {
        return ofProjected(skillpilotId,
                stateProjection.project(rawState, language, CoachStateProjection.ExamImages.INLINE),
                language, planChoices);
    }

    /** The offer at a state already projected by {@link CoachStateProjection#project}. */
    public CoachGoalOffer ofProjected(String skillpilotId, UnifiedLearnerStateResponse projectedState,
            String language, boolean planChoices) {
        if (projectedState == null) return CoachGoalOffer.of(null, null, true, null);
        boolean completionRoute = CompletionRouteChoices.active(projectedState.levelCompletion());
        // A completion route owns navigation and offers no goal, so its active goal does not matter here.
        return of(skillpilotId, projectedState, completionRoute ? null : projectedState.activeGoal(),
                completionRoute, language, planChoices);
    }

    /**
     * The offer with the active goal the coach is shown.
     *
     * @param activeGoal the active goal the coach is shown (null when hidden)
     * @param completionRoute whether a completion route owns navigation
     * @param planChoices whether the lane publishes the backend's plan choices
     */
    public CoachGoalOffer of(String skillpilotId, UnifiedLearnerStateResponse projectedState,
            FrontierGoal activeGoal, boolean completionRoute, String language, boolean planChoices) {
        return CoachGoalOffer.of(projectedState, activeGoal, completionRoute, planChoices
                ? () -> coachTools.getManualCoachPlanGoals(skillpilotId, language)
                : null);
    }
}
