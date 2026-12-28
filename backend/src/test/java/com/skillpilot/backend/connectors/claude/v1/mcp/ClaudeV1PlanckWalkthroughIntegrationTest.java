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
        super(COURSE, edition, new ExpectedCounts(13, 3, 2, 30, 56), "planck");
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
            case "planck-why-exponential-closing-task" -> Set.of("equal-likelihood", "no-preference", "givers-takers", "excited-share");
            case "planck-temperature-closing-task" -> Set.of("paired-states", "measured-beta", "boltzmann-constant", "same-speeds");
            case "planck-thermal-motion-closing-task" -> Set.of("gauss-reason", "gas-temperature", "hotter-gas", "mirror-idea");
            case "planck-part-1-exam" -> Set.of("ring-geometry", "ring-weight", "distance-peak", "empty-centre");
            case "planck-reading-spectra-closing-task" -> Set.of("strip-areas", "density-not-energy", "two-ovens");
            case "planck-counting-modes-closing-task" -> Set.of("pattern-frequency", "projection", "same-frequency", "shell-count");
            case "planck-classical-failure-closing-task" -> Set.of("equal-share", "growing-ranges", "bright-room");
            case "planck-mode-occupation-closing-task" -> Set.of("one-photon", "two-or-more", "mean-value");
            case "planck-the-law-closing-task" -> Set.of("two-errors", "correct-law", "two-ends");
            case "planck-oven-to-sun-closing-task" -> Set.of("peak-temperature", "star-radius", "convert-density");
            case "planck-einstein-closing-task" -> Set.of("transitions-count", "upper-share", "without-stimulation", "hot-balance");
            case "planck-part-2-exam" -> Set.of("layer-law", "layer-factors", "layer-energy", "layer-scaling", "test-limits");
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
