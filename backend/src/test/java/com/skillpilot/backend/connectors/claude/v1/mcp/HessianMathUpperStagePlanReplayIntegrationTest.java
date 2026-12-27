package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.*;

import com.skillpilot.backend.api.LevelCompletionActionRequest;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.service.CourseTaskScopeTestData;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;

/** Plan blocks stored before the cuts of Hessian upper-stage Mathematics, read today. */
class HessianMathUpperStagePlanReplayIntegrationTest extends HessianPlanReplaySupport {
    private static final String Q43_OPENING = "d21d3651-bec2-5511-a63b-379438f8d648";
    private static final String ARCHIVED_Q43_EXAM =
            com.skillpilot.backend.service.CourseTaskScopeTestData.HISTORICAL_COMPLEX_TASK;
    private static final String Q43_CORE = "95445a98-d6c5-53e5-b4d9-b11e8a0ea962";
    private static final String Q43_MATRIX = "29a3514b-f2fa-577f-8888-f0bd6f408194";
    /** The folder of proof and number theory in Q4.2 and its card deck. */
    private static final String PROOF_FOLDER = "a5f07620-a895-52db-a0cc-1d05bf64c3d6";
    private static final String PROOF_DECK = "5f002398-7091-5bdd-a6cf-dd5deed64d9c";

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalMathEPlanSelections")
    void hessianMathECutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                       com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        configureSubjectTestCurriculum(duration, stage, course, "DE-HE", MATH);
        // A subject-local seed, different from every observed fallback. The helper replaces its entire plan row.
        String seed = "09f47964-2cd0-410e-93ee-9632b582fc91";
        var block = replayHistoricalHessianBlock(MATH, capture, seed);
        String target = capture.required("target").asText();
        if (section.equals("learner/he-upper-0-e-1")) {
            // Moving this goal into its own official topic leaves the historic selection intact.
            assertThat(block.atomicGoalIds()).contains(target);
            assertThat(learners.resolveLearningPlanGoalIds(learnerId, MATH, block.focusGoalIds())).doesNotContain(target);
        }
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        if (historicalTargetLeftTheCourse(MATH, target, today)) return;
        String offered = offerHistoricalHessianGoal(MATH, block, target, HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalHessianResume(offered);
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalMathEPlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-math-e-before-cut-20261204.json");
    }

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalMathQ1PlanSelections")
    void hessianMathQ1CutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                       com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        configureSubjectTestCurriculum(duration, stage, course, "DE-HE", MATH);
        var block = replayHistoricalHessianBlock(MATH, capture, "09f47964-2cd0-410e-93ee-9632b582fc91");
        String target = capture.required("target").asText();
        if (section.equals("learner/he-upper-1-q1-3")) {
            // The form-ansatz goal moved to Q1.4, but an existing Q1.3 plan keeps its original selection.
            assertThat(block.atomicGoalIds()).contains(target);
            assertThat(learners.resolveLearningPlanGoalIds(learnerId, MATH, block.focusGoalIds())).doesNotContain(target);
        }
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        if (historicalTargetLeftTheCourse(MATH, target, today)) return;
        var offered = offerHistoricalHessianGoal(MATH, block, target, HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalHessianResume(offered);
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalMathQ1PlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-math-q1-before-cut-20261205.json");
    }

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalMathQ2PlanSelections")
    void hessianMathQ2CutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                       com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        // Blocks captured on the six Q2 sections before the Themenfelder were grouped into children (package MQ2).
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        configureSubjectTestCurriculum(duration, stage, course, "DE-HE", MATH);
        var block = replayHistoricalHessianBlock(MATH, capture, "09f47964-2cd0-410e-93ee-9632b582fc91");
        String target = capture.required("target").asText();
        if (section.equals("learner/he-upper-2-q2-3") || section.equals("learner/he-source-extraction-supplements-sekii")) {
            // The dot-product angle goal moved to Q2.2, the parameter goal of group D to Q2.1 and the angle between
            // two lines from the supplements into the lines group of Q2.3, but an existing plan keeps its selection.
            assertThat(block.atomicGoalIds()).contains(target);
            assertThat(learners.resolveLearningPlanGoalIds(learnerId, MATH, block.focusGoalIds())).doesNotContain(target);
        }
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        var offered = offerHistoricalHessianGoal(MATH, block, target, HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalHessianResume(offered);
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalMathQ2PlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-math-q2-before-cut-20261205.json");
    }

    @Test
    void hessianAbiturTaskPlannedBeforeTheGoalItNowRequiresKeepsTheStoredPlanValid() throws Exception {
        // Package MA (7 December 2026): the Hessian Abitur task GK A8 5c56c1ee requires the point test 7aa1abee, which it
        // examines; before (package MS, bd601fde4d) it required only the subject's opening 71cec9fb. A plan stored then
        // could put the task on one day and the point test on a later day, or both into one block in that order. Since
        // the Product Owner decision of 7 December 2026 (package E) the order of a stored plan is checked when it is
        // saved, not when it is read: both stored plans stay valid and read as stored, nothing stored is rewritten, the
        // plan offers the task only after the point test, and the order with the goal first is saved as submitted.
        String task = "5c56c1ee-5440-5455-a9f4-f3fd05ec4dd8";
        String pointTest = "7aa1abee-d6ec-528a-b110-f2260b0cda51";
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        configureSubjectTestCurriculum("G9", "SekII", "GK", "DE-HE", MATH);
        assertThat(learners.getLearningPlanCompletionContext(learnerId).canonicalGoals().get(task).getRequires())
                .containsExactly(pointTest);
        var monday = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"))
                .with(java.time.temporal.TemporalAdjusters.next(java.time.DayOfWeek.MONDAY));
        var tuesday = monday.plusDays(1);
        java.util.function.BiFunction<String, java.time.LocalDate, LearnerLearningPlanApi.Block> day = (goal, date) ->
                new LearnerLearningPlanApi.Block("day-" + goal.substring(0, 8), "learning", goal, "Einzelziel", date, date,
                        null, List.of(goal), List.of(goal), true);

        // The order the graph asks for now is a valid plan and is stored as submitted.
        var valid = List.of(day.apply(pointTest, monday), day.apply(task, tuesday));
        var saved = learningPlans.upsert(learnerId, MATH, new LearnerLearningPlanApi.UpsertRequest(0L, "Lernplan", valid), monday);
        assertThat(saved.stale()).isFalse();
        assertThat(saved.blocks()).isEqualTo(valid);
        var stored = storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learnerId, MATH).orElseThrow();

        // Stored on MS: the task on Monday, the point test on Tuesday.
        var taskFirst = List.of(day.apply(task, monday), day.apply(pointTest, tuesday));
        stored.setBlocksJson(mapper.writeValueAsString(taskFirst));
        storedPlans.saveAndFlush(stored);
        var read = learningPlans.getPlan(learnerId, MATH, monday);
        assertThat(read.stale()).as("task before its goal on two days").isFalse();
        assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::atomicGoalIds)
                .as("read as stored").containsExactly(List.of(task), List.of(pointTest));
        var next = read.nextEligibleGoal();
        assertThat(next == null ? null : next.goalId()).as("the plan offers the task only after its goal")
                .isNotEqualTo(task);
        assertThat(mapper.readValue(storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learnerId, MATH).orElseThrow()
                .getBlocksJson(), new com.fasterxml.jackson.core.type.TypeReference<List<LearnerLearningPlanApi.Block>>() {}))
                .as("the read rewrites nothing").isEqualTo(taskFirst);

        // Stored on MS: one block with the task before the point test.
        var oneBlock = List.of(new LearnerLearningPlanApi.Block("both", "learning", task, "Zwei Einzelziele", monday, monday,
                null, List.of(task, pointTest), List.of(task, pointTest), true));
        stored = storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learnerId, MATH).orElseThrow();
        stored.setBlocksJson(mapper.writeValueAsString(oneBlock));
        storedPlans.saveAndFlush(stored);
        assertThat(learningPlans.getPlan(learnerId, MATH, monday).stale()).as("task before its goal in one block").isFalse();
        assertThat(mapper.readValue(storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learnerId, MATH).orElseThrow()
                .getBlocksJson(), new com.fasterxml.jackson.core.type.TypeReference<List<LearnerLearningPlanApi.Block>>() {}))
                .as("the read rewrites nothing").isEqualTo(oneBlock);
    }

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalMathQ3PlanSelections")
    void hessianMathQ3CutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                       com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        // Blocks captured before the Q3 Themenfelder were grouped into children (package MQ3): the semester, its five
        // Themenfelder, the exercises in learner and authored reading and the catalog clusters as foci, among them
        // dd550132 and f1a95baf, which the cut opens in the two pure upper-stage views.
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        configureSubjectTestCurriculum(duration, stage, course, "DE-HE", MATH);
        var block = replayHistoricalHessianBlock(MATH, capture, "09f47964-2cd0-410e-93ee-9632b582fc91",
                CourseTaskScopeTestData.HISTORICAL_HYPOTHESIS_TASK, CourseTaskScopeTestData.HISTORICAL_DATA_TASK);
        assertThat(block.atomicGoalIds()).doesNotContain(CourseTaskScopeTestData.HYPOTHESIS_TASK, CourseTaskScopeTestData.DATA_TASK);
        if (section.equals("learner/q3")) {
            assertThat(block.atomicGoalIds()).contains(CourseTaskScopeTestData.HISTORICAL_HYPOTHESIS_TASK,
                    CourseTaskScopeTestData.HISTORICAL_DATA_TASK);
            var fresh = freshLearningPlanSelection(section, block);
            assertThat(fresh).doesNotContain(CourseTaskScopeTestData.HISTORICAL_HYPOTHESIS_TASK,
                    CourseTaskScopeTestData.HISTORICAL_DATA_TASK);
            var current = List.of(CourseTaskScopeTestData.HYPOTHESIS_TASK, CourseTaskScopeTestData.DATA_TASK);
            if (course.equals("GK")) assertThat(fresh).doesNotContainAnyElementsOf(current);
            else assertThat(fresh).containsAll(current);
        }
        String target = capture.required("target").asText();
        if (section.equals("learner/he-upper-3-q3-1")) {
            // The prediction-interval goal moved from Q3.1 to Q3.4, but an existing Q3.1 plan keeps its selection.
            assertThat(block.atomicGoalIds()).contains(target);
            assertThat(learners.resolveLearningPlanGoalIds(learnerId, MATH, block.focusGoalIds())).doesNotContain(target);
        }
        // The course filter removes four current tasks from GK. The archived editions leave every course.
        var hidden = hiddenByTheHessianGrundkurs(course, CourseTaskScopeTestData.HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS);
        assertThat(block.atomicGoalIds().stream().filter(replayCourseExcluded::contains).distinct().sorted().toList())
                .as("the entries the course rule hides").isEqualTo(
                        block.atomicGoalIds().stream().filter(hidden::contains).distinct().sorted().toList());
        var leftOut = new java.util.TreeSet<>(hidden);
        leftOut.add(CourseTaskScopeTestData.HISTORICAL_HYPOTHESIS_TASK);
        leftOut.add(CourseTaskScopeTestData.HISTORICAL_DATA_TASK);
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        if (leftOut.contains(target)) {
            // In GK, "Übungen Q3" and f24096c6 targeted the archived data task c83dc2d1.
            // The target of Q3.4 is 410221ed "Stichprobenumfang für vorgegebene Konfidenzniveaus
            // planen (LK)", which was in the Grundkurs basis only as a prerequisite of 3c8c4a64.
            var left = block.atomicGoalIds().stream().filter(id -> !leftOut.contains(id)).distinct().toList();
            if (left.isEmpty()) {
                // Q3.4 (410221ed, 77d607e0) and the learner reading of the exercises (9cf020ee, c83dc2d1): nothing of
                // the block is left, so the plan is not evaluable (outdated, ordinary learning open) and no path offers
                // the target.
                assertThat(learningPlans.getPlan(learnerId, MATH, today).stale()).isTrue();
                assertThat(historicalTargetLeftTheCourse(MATH, target, today)).isTrue();
                return;
            }
            // The authored exercises and the cluster keep 77940875, 3f884dbe and 6644a4dc. At the original learning
            // state, every other goal of the block passed, the block is complete and the plan goes on beyond it.
            var learner = learnerRepository.findById(learnerId).orElseThrow();
            masteryRepository.saveAllAndFlush(block.atomicGoalIds().stream().distinct().filter(id -> !id.equals(target))
                    .map(id -> new Mastery(learner, id, 1.0)).toList());
            learners.setPreferences(learnerId, null, false, true, null, true);
            var next = learningPlans.getPlan(learnerId, MATH, today).nextEligibleGoal();
            assertThat(next).isNotNull();
            assertContinuationBeyondTheBlock(block, target, next.goalId());
            assertThat(historicalTargetLeftTheCourse(MATH, target, today)).isTrue();
            assertHistoricalPlanProgress(MATH, block, target, leftOut, today);
            return;
        }
        var offered = offerHistoricalHessianGoal(MATH, block, target, HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalPlanProgress(MATH, block, target, leftOut, today);
        assertHistoricalHessianResume(offered);
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalMathQ3PlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-math-q3-before-cut-20261205.json");
    }

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalMathQ4PlanSelections")
    void hessianMathQ4CutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                       com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        // Blocks captured before the Q4 Themenfelder were grouped into children (package MQ4) and before AO moved two
        // task places of the pure upper-stage views: the semester, its three Themenfelder and the exercises in learner
        // and authored reading, the Leistungskurs clusters as foci (the cut opens a5f07620 into atom references) and, in
        // de-he-sekii-gk and de-he-sekii-lk, the E-phase sections AO touches.
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        configureSubjectTestCurriculum(duration, stage, course, "DE-HE", MATH);
        var capturedBlock = mapper.treeToValue(capture.required("block"),
                com.skillpilot.backend.api.LearnerLearningPlanApi.Block.class);
        boolean checkNotation = "SekII".equals(stage) && "LK".equals(course) && "learner/he-upper-0-e-1".equals(section);
        var ordinary = checkNotation ? freshLearningPlanSelection(section, capturedBlock) : List.<String>of();
        var block = replayHistoricalHessianBlock(MATH, capture, "09f47964-2cd0-410e-93ee-9632b582fc91", ARCHIVED_Q43_EXAM);
        // The course rule of tasks (Product Owner, 5 December 2026): the Grundkurs does not offer the Q4 tasks 1969d4dc,
        // 4c319dfd, 7337049a, 99b3435a, b9a501c4, e45a39e5 and f77b9b40 (each directly requires a goal of the
        // Leistungskurs only), and the goals that only they brought into the learning basis leave it with them, among
        // them, in the E.4 blocks of de-he-sekii-gk, 49f9059a (brought in only by 1969d4dc).
        // The stored block is unchanged; its reading leaves exactly these entries out, as computed here independently.
        // In every course a8525adc stays on file only. Neither replacement enters a stored block.
        assertThat(block.atomicGoalIds()).doesNotContain(Q43_CORE, Q43_MATRIX);
        var hidden = hiddenByTheHessianGrundkurs(course,
                com.skillpilot.backend.service.CourseTaskScopeTestData.HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS);
        assertThat(block.atomicGoalIds().stream().filter(replayCourseExcluded::contains).distinct().sorted().toList())
                .as("the entries the course rule hides").isEqualTo(
                        block.atomicGoalIds().stream().filter(hidden::contains).distinct().sorted().toList());
        // A historical GK block may have captured the roots-of-unity or matrix goal through
        // the former combined exam. Both are now outside the GK basis, but still taught in LK.
        var outsideTheGrundkurs = course.equals("GK")
                ? java.util.Set.of("8e18154d-41d6-592e-ba98-537edad338e8", "eda8580e-1f10-5dbd-9aaf-92367f40a6bd")
                : java.util.Set.<String>of();
        var omitted = block.atomicGoalIds().stream().filter(outsideTheGrundkurs::contains).toList();
        if (!omitted.isEmpty()) assertThat(goalsOutsideLearningScope(MATH)).containsAll(omitted);
        var leftOut = new java.util.TreeSet<>(hidden);
        leftOut.addAll(outsideTheGrundkurs);
        leftOut.add(ARCHIVED_Q43_EXAM);
        // A stored block keeps every goal it captured. A fresh selection reflects moves, new preparations and
        // assessments and, in the Grundkurs, the entries left out there. The moved goal
        // 8e18154d is one of them, so a new Q4.2 or Q4.3 selection of the Grundkurs shows its move no longer.
        var moved = mathQ4MovedGoals(stage, course, section);
        var fresh = freshLearningPlanSelection(section, block);
        assertThat(moved.getKey()).allMatch(block.atomicGoalIds()::contains);
        assertThat(moved.getValue()).noneMatch(block.atomicGoalIds()::contains);
        var expected = new java.util.LinkedHashSet<>(block.atomicGoalIds());
        expected.removeAll(moved.getKey());
        expected.addAll(moved.getValue());
        expected.removeAll(leftOut);
        if (checkNotation) {
            assertThat(ordinary).containsExactlyInAnyOrderElementsOf(expected);
            assertThat(learners.getPlanningScope(learnerId, MATH).scopeAtomicGoalIds())
                    .contains("9278bc5e-a77f-5f72-8636-0d0d3e3d32ae");
        }
        assertThat(fresh).containsExactlyInAnyOrderElementsOf(expected);
        String target = capture.required("target").asText();
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        if (hidden.contains(target) || ARCHIVED_Q43_EXAM.equals(target)) {
            // In LK and the combined course eight exercise blocks targeted the old assessment.
            // When all other entries are done, the plan must continue beyond these blocks too.
            // Grundkurs, in all four configurations: the target of the semester (learner and authored reading) and of
            // the exercises (learner and authored reading) is 7337049a, which directly requires d0475ed5 of the
            // Leistungskurs only.
            var left = block.atomicGoalIds().stream().filter(id -> !leftOut.contains(id)).distinct().toList();
            if (left.isEmpty()) {
                // The learner reading of the exercises in the three cross-stage views (7337049a, e45a39e5 and without a
                // duration 4c319dfd): nothing of the block is left, so the plan is not evaluable (outdated, ordinary
                // learning open) and no path offers the target.
                assertThat(learningPlans.getPlan(learnerId, MATH, today).stale()).isTrue();
                assertThat(historicalTargetLeftTheCourse(MATH, target, today)).isTrue();
                return;
            }
            // The semester blocks, the authored exercises (0c44524c and 3095e125, in de-he-sekii-gk also 9634bfe1 and
            // 0b2c68f9) and the learner exercises of de-he-sekii-gk (0b2c68f9) keep goals. At the original learning
            // state, every other goal of the block passed, the block is complete and the plan goes on beyond it.
            var learner = learnerRepository.findById(learnerId).orElseThrow();
            masteryRepository.saveAllAndFlush(block.atomicGoalIds().stream().distinct().filter(id -> !id.equals(target))
                    .map(id -> new Mastery(learner, id, 1.0)).toList());
            learners.setPreferences(learnerId, null, false, true, null, true);
            var next = learningPlans.getPlan(learnerId, MATH, today).nextEligibleGoal();
            assertThat(next).isNotNull();
            assertContinuationBeyondTheBlock(block, target, next.goalId());
            assertThat(historicalTargetLeftTheCourse(MATH, target, today)).isTrue();
            assertHistoricalPlanProgress(MATH, block, target, leftOut, today);
            return;
        }
        prepareHistoricalHessianGoal(block, target, HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN);
        boolean entersQ43 = section.endsWith("/he-upper-4-q4-3");
        if (entersQ43) {
            // An unfinished goal of the old block keeps its place. The new opening comes first on
            // resume, contributes no credit for the goal and never becomes a historical plan target.
            var before = new java.util.LinkedHashMap<>(learners.getMastery(learnerId));
            assertThat(before).doesNotContainKeys(Q43_OPENING, target);
            assertThat(historicalHessianOffer(MATH, Q43_OPENING, today)).isEqualTo(Q43_OPENING);
            assertThat(learners.getUncompactedRichFrontierForFocus(learnerId, List.of(target)))
                    .extracting(goal -> goal.id()).containsExactly(Q43_OPENING);
            assertHistoricalPlanProgress(MATH, block, target, leftOut, today);
            assertHistoricalHessianResume(Q43_OPENING);
            var completion = learners.setMastery(learnerId, new MasteryUpdateRequest(Map.of(Q43_OPENING, 1.0), Q43_OPENING));
            assertThat(completion.activeGoal()).isNotNull();
            assertThat(completion.activeGoal().id()).isEqualTo(target);
            assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(target);
            before.put(Q43_OPENING, 1.0);
            assertThat(learners.getMastery(learnerId)).isEqualTo(before);
        }
        var offered = historicalHessianOffer(MATH, target, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalPlanProgress(MATH, block, target, leftOut, today);
        if (!entersQ43) assertHistoricalHessianResume(offered);
    }

    /** Differences between a captured Q4 block and a fresh selection of the same focus. */
    private static Map.Entry<List<String>, List<String>> mathQ4MovedGoals(String stage, String course, String section) {
        var toQ43 = course.equals("GK") ? List.of("8e18154d-41d6-592e-ba98-537edad338e8") : List.of(
                "8e18154d-41d6-592e-ba98-537edad338e8", "a8fdbaeb-7c0a-58ff-aab5-2fb871ae2fb0", "e105bad8-b4e5-53fc-b02e-604f1df5b503");
        boolean learner = section.startsWith("learner/");
        boolean lk = !course.equals("GK");
        // The learner reading places 1ff9d055 in Q4.3-2. Both readings place the new exams in the unit.
        var tasksToQ43 = learner && lk ? List.of("1ff9d055-70cd-52d7-98b1-4338bc1ee59a") : List.<String>of();
        String exponential = "9634bfe1-39ea-5428-a042-c3f970f811a3";
        String vertex = "0b2c68f9-f9d4-57c1-af56-3b7d639f1631";
        boolean upperGk = stage.equals("SekII") && course.equals("GK");
        boolean upperLk = stage.equals("SekII") && course.equals("LK");
        String focus = section.substring(section.indexOf('/') + 1);
        var out = new java.util.ArrayList<String>();
        var in = new java.util.ArrayList<String>();
        // A fresh Q4.3 selection includes its opening, reading coordinates, translating points and
        // the independent translation task. The historical block retains its original IDs.
        if (focus.equals("q4") || focus.equals("he-upper-4-q4-3")) {
            in.add(Q43_OPENING);
            in.add(Q43_CORE);
            if (lk) in.add(Q43_MATRIX);
            in.add("b2fab23f-4b80-5f94-97a8-4e821a1bb642");
            in.add("f198e1c7-2c58-4c41-a444-7b3b4040b07e");
            in.add("0908a10d-9b8c-4c09-8e8f-04e236bd2af8");
        }
        // The deck joined the catalog on 27 December 2026 and closes Q4.2. A stored block does not gain it.
        if (List.of("q4", "he-upper-4-q4-2", PROOF_FOLDER).contains(focus)) in.add(PROOF_DECK);
        switch (focus) {
            case "he-upper-4-q4-2" -> { out.addAll(toQ43); out.addAll(tasksToQ43); }
            case "he-upper-4-q4-3" -> {
                in.addAll(toQ43);
                in.addAll(tasksToQ43);
            }
            case "he-upper-4-exercises" -> {
                if (upperGk) out.add(vertex);
                if (upperGk && !learner) out.add(exponential);
            }
            case "q4" -> {
                if (upperGk) out.add(vertex);
                if (upperGk && !learner) out.add(exponential);
            }
            case "he-upper-0-exercises" -> {
                if (upperLk) out.add(vertex);
                if (upperGk && !learner) in.add(exponential);
            }
            case "he-upper-0-e-1" -> {
                in.add(vertex);
                // Only the LK learner selection of the full E.1 now includes simplifying fractional expressions.
                if (upperLk && learner) {
                    in.add("c420e0be-1e74-4050-834c-d8da7f41095a");
                    // The older E.1 selection alone held the general notation preparation here.
                    out.add("9278bc5e-a77f-5f72-8636-0d0d3e3d32ae");
                }
            }
            case "he-upper-0-e-1-special-points" -> in.add(vertex);
            case "he-upper-0-e-4" -> {
                // Both readings of E.4 include the new tasks on the illuminated sign and the light pulse.
                if (upperGk || upperLk) {
                    in.add("9c63daa7-f20b-5434-8a48-6b3caa06719c");
                    in.add("c6ed91ff-81e9-5945-a40f-2febf34be21d");
                }
            }
            default -> { }
        }
        return Map.entry(List.copyOf(out), List.copyOf(in));
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalMathQ4PlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-math-q4-before-cut-20261205.json");
    }
}
