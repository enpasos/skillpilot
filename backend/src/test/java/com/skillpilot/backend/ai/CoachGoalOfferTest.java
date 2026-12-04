package com.skillpilot.backend.ai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.service.LearnerLearningPlanService.CoachPlanGoal;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;

/** The offer carries the backend's AutoPilot choice only as one of its offered frontier goals (4 December 2026). */
class CoachGoalOfferTest {

    @Test
    void theOrdinaryFrontierCarriesTheChoiceWithoutChangingTheOffer() {
        FrontierGoal a = goal("a");
        FrontierGoal b = goal("b");
        CoachGoalOffer offer = CoachGoalOffer.of(state(List.of(a, b), null, "b"), null, false, Optional::empty);

        assertThat(offer.route()).isEqualTo(CoachGoalOffer.Route.FRONTIER);
        assertThat(offer.goalIds()).containsExactly("a", "b");
        assertThat(offer.backendChoice()).isSameAs(b);
        assertThat(offer.offers("a")).isTrue();
        assertThat(offer.offers("b")).isTrue();
        assertThat(CoachGoalOffer.of(state(List.of(a, b), null, null), null, false, Optional::empty).goalIds())
                .isEqualTo(offer.goalIds());
    }

    @Test
    void noChoiceOutsideTheOrdinaryFrontierOrWithAGoalInProgress() {
        FrontierGoal a = goal("a");
        FrontierGoal b = goal("b");
        // A completion route owns navigation.
        assertThat(CoachGoalOffer.of(state(List.of(a, b), null, "a"), null, true, Optional::empty).backendChoice()).isNull();
        // The learner chooses among plan choices.
        CoachGoalOffer plan = CoachGoalOffer.of(state(List.of(a, b), null, "a"), null, false,
                () -> Optional.of(List.of(new CoachPlanGoal("a", "A", "Mathematik", true))));
        assertThat(plan.route()).isEqualTo(CoachGoalOffer.Route.PLAN);
        assertThat(plan.backendChoice()).isNull();
        // A goal is in progress.
        assertThat(CoachGoalOffer.of(state(List.of(a, b), a, "b"), a, false, Optional::empty).backendChoice()).isNull();
        // The choice is not offered, or the frontier is empty.
        assertThat(CoachGoalOffer.of(state(List.of(a), null, "z"), null, false, Optional::empty).backendChoice()).isNull();
        assertThat(CoachGoalOffer.of(state(List.of(), null, "a"), null, false, Optional::empty).backendChoice()).isNull();
        // No choice in the state.
        assertThat(CoachGoalOffer.of(state(List.of(a, b), null, null), null, false, Optional::empty).backendChoice()).isNull();
    }

    @Test
    void aChoiceMustBeAnOfferedFrontierGoal() {
        FrontierGoal a = goal("a");
        assertThatThrownBy(() -> new CoachGoalOffer(CoachGoalOffer.Route.FRONTIER, List.of(a), List.of(), goal("b")))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new CoachGoalOffer(CoachGoalOffer.Route.NONE, List.of(), List.of(), a))
                .isInstanceOf(IllegalArgumentException.class);
        assertThat(new CoachGoalOffer(CoachGoalOffer.Route.FRONTIER, List.of(a), List.of()).backendChoice()).isNull();
    }

    private static UnifiedLearnerStateResponse state(List<FrontierGoal> frontier, FrontierGoal active, String choice) {
        return new UnifiedLearnerStateResponse(null, null, frontier, null, List.of(), List.of(), Set.of(), "FRONTIER",
                active, null, null, choice);
    }

    private static FrontierGoal goal(String id) {
        return new FrontierGoal(id, id, "", "atomic", "tutor", "content", null, List.of(), List.of(), null, null, null,
                null, false, null, null);
    }
}
