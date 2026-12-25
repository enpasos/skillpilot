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
        var before = mapper.treeToValue(capture.required("block"),
                com.skillpilot.backend.api.LearnerLearningPlanApi.Block.class);
        var ordinary = freshLearningPlanSelection(section, before);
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
        // A replay must retain every captured preparation without offering it to a new selection.
        assertThat(learners.getPlanningScope(learnerId, MATH).scopeAtomicGoalIds())
                .containsAll(block.atomicGoalIds());
        var moved = mathSekIMovedGoals(stage, duration, course, section);
        var fresh = freshLearningPlanSelection(section, block);
        assertThat(moved.getKey()).allMatch(block.atomicGoalIds()::contains);
        assertThat(moved.getValue()).noneMatch(block.atomicGoalIds()::contains);
        var expected = new java.util.LinkedHashSet<>(block.atomicGoalIds());
        expected.removeAll(moved.getKey());
        expected.addAll(moved.getValue());
        expected.removeAll(hidden);
        assertThat(ordinary).containsExactlyInAnyOrderElementsOf(expected);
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
    private static Map.Entry<List<String>, List<String>> mathSekIMovedGoals(String stage, String duration, String course,
                                                                           String section) {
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
        // Adding fractions and decimals needs their forms, so these preparations now stand before it in year 5. Figures in
        // a coordinate system need the number line with negative numbers (25 December 2026). A stored year 6 plan keeps them.
        var fractionForms = List.of("6b0075bb-f71c-59f6-ab98-fb894568cc26", "f6a54a49-b6cf-4ab7-a185-aa08bfcb6c97",
                "2f565855-bcd6-4da5-bc80-4b72a2d93d50", "339a7bf5-f1df-5d5a-9ec4-41f471f0c111");
        String numberLine = "199fe2ed-2576-4611-b8de-fd56fb9f78fc";
        switch (section.substring(section.indexOf('/') + 1)) {
            case "he-lower-5-g9-5-1" -> in.addAll(fractionForms);
            case "he-lower-5-g9-5-2" -> in.add(numberLine);
            case "j5", "j5-g9" -> {
                in.addAll(fractionForms);
                in.add(numberLine);
                // Reading an assignment from a table needs the table.
                if ("G9".equals(duration)) in.add("f39c49c7-003b-471a-a33e-6cfea1d7b7b1");
            }
            case "he-lower-6-g9-6-1", "j6", "j6-g9" -> { out.addAll(fractionForms); out.add(numberLine); }
            case "j7-g9" -> {
                // Drawing and reading a representation needs axes and scales. Only the captured Grundkurs block lacked them.
                if (stage.equals("CrossStage") && "GK".equals(course)) in.add("80c232f1-8f72-5829-9dbe-5a610ccab3be");
            }
            case "j8-g9" -> {
                // Precise use of a term no longer requires the general notation lesson.
                if (stage.equals("CrossStage")) out.add("9278bc5e-a77f-5f72-8636-0d0d3e3d32ae");
            }
            case "j10-g9" -> {
                // Reading an answer in context and identifying the unknown no longer pull in
                // independent modelling, the full proof sequence and factorials in the lower stage.
                if (stage.equals("SekI")) out.addAll(List.of(
                        "fde351a8-98b1-5d75-b4df-813beb2bbe3c", "7e1b43e2-40f9-5751-9735-d97763eb4ea2",
                        "bd637a72-6609-54f5-bb33-8a9e898bf7a0", "70efdec0-110c-5564-849b-bc05cfff0f6a",
                        "cedbd525-fefb-52d3-9bdd-947543ee3f2f", "935a68e3-b0c5-5a4a-9b2f-ac43007fdd2e",
                        "c1a23239-08c5-5fe2-a68f-f2075fdeb454", "3de1d5b0-0a26-5124-b066-92b65a882c5e",
                        "04118376-6dd8-532e-ab38-be22017ba93d", "1e164a09-0a2b-55ab-b927-08a4a278f72b"));
            }
            case "j9-g9" -> {
                // In Sek I alone, year 9 includes b1dcc191 and now its prerequisite, instantaneous rate of change.
                if (stage.equals("SekI")) {
                    in.add("2143e9e8-b176-545b-b2fa-91bbb6c8cf5c");
                    // Parallel and perpendicular edges of simple solids need the solids, no spatial vectors and
                    // no dot product (24 December 2026). A plan that captured these preparations keeps them.
                    out.addAll(List.of(
                            "50eb5156-5046-5887-80dc-3128c5f8cbd6", "69eda7f9-1898-5220-932d-e7bec839b7af",
                            "9460c3ff-e72d-4107-bc73-087d217200aa", "68d4faef-1a56-5898-9c31-80b7d5d2e430",
                            "be0e8715-3c3a-5ffb-937a-0b6bce4f01d8", "fb7a4fa0-03b5-53b4-bd86-608480b748a1",
                            "3b6fa042-af1e-5c48-a9d0-798a2ab876d0", "bffb05f4-9887-54d8-99f0-5ec670e8e04c"));
                }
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
