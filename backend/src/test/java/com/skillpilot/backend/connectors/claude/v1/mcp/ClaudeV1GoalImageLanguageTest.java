package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.landscape.LandscapeSummary;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/**
 * A goal image in two editions: an English session sees the English file only with that file's
 * own approval; otherwise the approved main image stays, never the English bytes under the main
 * file's approval.
 */
class ClaudeV1GoalImageLanguageTest {

    private static final String GOAL = "c0ffee00-0000-5000-8000-000000000001";
    private static final String MAIN = "/assets/goal-visualizations/mathematik/" + GOAL + "/" + GOAL + ".png";
    private static final String ENGLISH = "/assets/goal-visualizations/mathematik/" + GOAL + "/" + GOAL + ".en.png";

    private final ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
            mock(CoachStateProjection.class), mock(CoachToolFacade.class), "https://skillpilot.test");
    private final LandscapeSummary curriculum = new LandscapeSummary(
            "curriculum", "Mathematik", "", "DE", "", "school", "Mathematik", "de", List.of());

    @Test
    void eachSessionSeesTheImageEditionOfItsLanguage() {
        FrontierGoal goal = goal("approved");

        Map<String, Object> german = projector.projectGoalVisualization(curriculum, goal, "de");
        assertThat(german).containsEntry("imageUrl", "https://skillpilot.test" + MAIN)
                .containsEntry("altText", "Parabel mit zwei Nullstellen")
                .containsEntry("title", "Nullstellen bestimmen");

        Map<String, Object> english = projector.projectGoalVisualization(
                curriculum, CoachStateProjection.inLanguage(goal, "en"), "en");
        assertThat(english).containsEntry("imageUrl", "https://skillpilot.test" + ENGLISH)
                .containsEntry("altText", "Parabola with two roots")
                .containsEntry("title", "Find roots");
    }

    @Test
    void anUnapprovedEnglishImageFallsBackToTheApprovedMainImage() {
        for (String englishStatus : new String[] {null, "review_candidate", "rejected"}) {
            Map<String, Object> english = projector.projectGoalVisualization(
                    curriculum, CoachStateProjection.inLanguage(goal(englishStatus), "en"), "en");
            assertThat(english).as("English status %s", englishStatus)
                    .containsEntry("imageUrl", "https://skillpilot.test" + MAIN)
                    .containsEntry("altText", "Parabola with two roots");
        }
    }

    private static FrontierGoal goal(String englishStatus) {
        GoalSourceLink image = new GoalSourceLink("goal-visualization", "Abbildung: Nullstellen", MAIN, "image",
                "SkillPilot", List.of(), null, "de", null, GOAL, "primary", "Parabel mit zwei Nullstellen",
                "approved", "Figure: roots", null, "Parabola with two roots", ENGLISH, englishStatus);
        return new FrontierGoal(GOAL, "Nullstellen bestimmen", "Die lernende Person kann Nullstellen bestimmen.",
                "atomic", "tutor", null, "active", List.of(), List.of(image), null, null, null, null, false)
                .withEnglishText("Find roots", "The learner can find roots.");
    }
}
