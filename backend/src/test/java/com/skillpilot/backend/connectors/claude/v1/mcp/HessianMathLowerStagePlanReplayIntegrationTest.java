package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.*;

import com.skillpilot.backend.api.LevelCompletionActionRequest;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.params.ParameterizedTest;

/** Plan blocks stored before the cut of Hessian lower-stage Mathematics, read today. */
class HessianMathLowerStagePlanReplayIntegrationTest extends HessianPlanReplaySupport {
    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalMathSekIPlanSelections")
    void hessianMathSekICutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                         com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        // Blocks captured before the twelve Sek I sections of the five Hessian views for G9 or without a duration were
        // grouped into topic children and twelve trigonometry goals moved from 10.1 and 10.3 to 10.4 (package MS): each
        // of the twelve sections and each school year in learner reading, in the Sek I view for G9 and in the
        // cross-stage views for G9 and without a duration with GK, LK and GK+LK.
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        configureSubjectTestCurriculum(duration, stage, course, "DE-HE", MATH);
        var block = replayHistoricalHessianBlock(MATH, capture, "09f47964-2cd0-410e-93ee-9632b582fc91");
        // The course rule of tasks (Product Owner, 5 December 2026) touches none of these blocks: none holds a task of
        // HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS, and the Grundkurs selections captured before the cut already left out
        // the goals only those tasks bring in (four of the school year 7 and one of the school year 8 for G9). The
        // check stays as in the Q3 and Q4 replays, computed independently.
        var hidden = hiddenByTheHessianGrundkurs(course,
                com.skillpilot.backend.service.CourseTaskScopeTestData.HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS);
        assertThat(block.atomicGoalIds().stream().filter(replayCourseExcluded::contains).distinct().sorted().toList())
                .as("the entries the course rule hides").isEqualTo(
                        block.atomicGoalIds().stream().filter(hidden::contains).distinct().sorted().toList());
        // A stored block keeps every goal it captured. A new selection reflects the trigonometry move
        // and the additional preparation for the derivative in the standalone Sek I view.
        var moved = mathSekIMovedGoals(stage, duration, section);
        var fresh = freshLearningPlanSelection(section, block);
        assertThat(moved.getKey()).allMatch(block.atomicGoalIds()::contains);
        assertThat(moved.getValue()).noneMatch(block.atomicGoalIds()::contains);
        var expected = new java.util.LinkedHashSet<>(block.atomicGoalIds());
        expected.removeAll(moved.getKey());
        expected.addAll(moved.getValue());
        expected.removeAll(hidden);
        assertThat(fresh).containsExactlyInAnyOrderElementsOf(expected);
        String target = capture.required("target").asText();
        assertThat(hidden).doesNotContain(target);
        if (section.equals("learner/he-lower-10-g9-10-1") || section.equals("learner/he-lower-10-g9-10-3")) {
            // The target moved to 10.4 (302a857d to its sine and cosine child, 71a483ba to its triangle child), but an
            // existing 10.1 or 10.3 plan keeps its selection, and the plan still offers the goal under its own focus.
            assertThat(block.atomicGoalIds()).contains(target);
            assertThat(fresh).doesNotContain(target);
        }
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        var offered = offerHistoricalHessianGoal(MATH, block, target, HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalPlanProgress(MATH, block, target, hidden, today);
        assertHistoricalHessianResume(offered);
    }

    /** Goals removed from (key) and added to (value) a fresh selection of the captured focus. */
    private static Map.Entry<List<String>, List<String>> mathSekIMovedGoals(String stage, String duration, String section) {
        var from101 = List.of("302a857d-ad71-4bdf-81f3-851c95aeefe1", "46bdcc16-418f-417a-89cf-033d7ae6c8cc",
                "82597dfb-0ec6-4a77-abaf-e1d6bdd12041", "895a60ea-606a-4e77-a5af-ecc13d68e8fb",
                "a6c8db0a-a8a2-46bf-af04-d73d69d6c8b1");
        var from103 = List.of("71a483ba-9680-4654-bb5e-5ab5427f0919", "97b3232d-b89f-48b8-9fa1-7a25a1bdbb3d",
                "8d30d241-0247-48ac-83d3-4e0de61584d3", "c8818eae-0c4d-4fa1-9085-04a9c95a668b",
                "53b47494-ec60-4128-840d-2a4c4bab6d32", "e663cc67-5249-55db-b103-357b58a1ca91",
                "6c122f0e-8017-4ec1-91d6-0d7a1c75f8c9");
        // The task rule follows them: 4d46f8c4 examines two goals of the triangle child and moves from 10.3 to it. For
        // G9 a8dfd3ce and 967e0b4a examine 82597dfb and 46bdcc16 and move from 10.1 into the radian and the sine
        // children; without a duration those goals are preparations, so both tasks examine nothing and stay in
        // "Übungsaufgaben Jahrgang 10" before and after the cut.
        var tasksFrom101 = "G9".equals(duration) ? List.of("a8dfd3ce-7e43-560c-8ac1-c8b1ee7c5547",
                "967e0b4a-8b18-541f-8ba0-2bc24982a470") : List.<String>of();
        var tasksFrom103 = List.of("4d46f8c4-b83a-5f7a-aba4-6d0e03dff998");
        var out = new java.util.ArrayList<String>();
        var in = new java.util.ArrayList<String>();
        switch (section.substring(section.indexOf('/') + 1)) {
            case "j9-g9" -> {
                // In Sek I alone, year 9 includes b1dcc191 and now its prerequisite, instantaneous rate of change.
                if (stage.equals("SekI")) in.add("2143e9e8-b176-545b-b2fa-91bbb6c8cf5c");
            }
            case "he-lower-10-g9-10-1" -> { out.addAll(from101); out.addAll(tasksFrom101); }
            case "he-lower-10-g9-10-3" -> { out.addAll(from103); out.addAll(tasksFrom103); }
            case "he-lower-10-g9-10-4" -> {
                in.addAll(from101);
                in.addAll(from103);
                in.addAll(tasksFrom101);
                in.addAll(tasksFrom103);
            }
            default -> { }
        }
        return Map.entry(List.copyOf(out), List.copyOf(in));
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalMathSekIPlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-math-seki-before-cut-20261205.json");
    }
}
