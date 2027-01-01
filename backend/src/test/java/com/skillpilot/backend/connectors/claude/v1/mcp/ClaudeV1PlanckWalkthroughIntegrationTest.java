package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.landscape.LearningGoal;
import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

class ClaudeV1PlanckWalkthroughIntegrationTest extends ClaudeV1UnitCourseWalkthroughSupport {
    private static final Course COURSE = Course.registered("planck");
    @TempDir static Path edition;

    ClaudeV1PlanckWalkthroughIntegrationTest() {
        super(COURSE, edition, new ExpectedCounts(14, 3, 2, 33, 60), "planck");
    }

    @DynamicPropertySource
    static void pinCourseEdition(DynamicPropertyRegistry properties) throws IOException {
        pinCourseEdition(properties, COURSE, edition);
    }

    @Override
    void checkGoalOrder(List<String> shortKeys) {
        assertThat(shortKeys).startsWith("planck-course-opening", "planck-part-1-opening")
                .containsSequence("planck-part-1-exam", "planck-part-2-opening")
                .endsWith("planck-part-2-exam");
    }

    // The learner completes only the named rubric steps. Score that partial response
    // against the published evaluation before trying to record it as a pass.
    @Override
    double incompleteSubmissionScore(LearningGoal goal, JsonNode scoring, boolean autoPilot) {
        Set<String> completed = switch (goal.getShortKey()) {
            case "planck-two-states-closing-task" -> Set.of("ratio-single", "level-claim", "level-weights", "level-shares");
            case "planck-why-exponential-closing-task" -> Set.of("equal-likelihood", "count-transitions", "two-step-rule", "excited-share");
            case "planck-temperature-closing-task" -> Set.of("paired-states", "measured-beta", "boltzmann-constant", "energy-decides");
            case "planck-thermal-motion-closing-task" -> Set.of("gauss-reason", "gas-temperature", "hotter-gas", "dish-idea");
            case "planck-part-1-exam" -> Set.of("funnel-geometry", "funnel-weight", "height-peak", "empty-tip");
            case "planck-reading-spectra-closing-task" -> Set.of("strip-areas", "density-not-energy", "black-cup");
            case "planck-counting-modes-closing-task" -> Set.of("pattern-frequency", "projection", "same-frequency", "shell-count");
            case "planck-classical-failure-closing-task" -> Set.of("equal-share", "growing-ranges", "bright-room");
            case "planck-mode-occupation-closing-task" -> Set.of("both-modes", "two-or-more", "mean-flipped");
            case "planck-the-law-closing-task" -> Set.of("two-errors", "correct-law", "two-ends");
            case "planck-oven-to-sun-closing-task" -> Set.of("peak-temperature", "star-radius", "band-widths");
            case "planck-einstein-closing-task" -> Set.of("transitions-count", "upper-share", "without-stimulation", "both-rates");
            case "planck-sunlight-to-sight-closing-task" -> Set.of("cooler-layer", "layer-temperature", "missing-power", "band-share", "humid-air");
            case "planck-part-2-exam" -> Set.of("plane-law", "plane-factors", "plane-energy", "plane-scaling", "test-limits");
            default -> throw new AssertionError("Missing partial response for " + goal.getShortKey());
        };
        var credited = scoring.path("steps").valueStream()
                .filter(step -> completed.contains(step.path("id").asText())).toList();
        assertThat(credited).extracting(step -> step.path("id").asText()).containsExactlyInAnyOrderElementsOf(completed);
        double score = credited.stream().mapToDouble(step -> step.required("points").asDouble()).sum();
        assertThat(score).isPositive().isLessThan(scoring.required("passingPoints").asDouble());
        return score;
    }
}
