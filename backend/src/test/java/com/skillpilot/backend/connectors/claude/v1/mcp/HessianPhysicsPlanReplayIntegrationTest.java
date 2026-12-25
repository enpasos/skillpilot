package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.*;

import com.skillpilot.backend.api.LevelCompletionActionRequest;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/** Plan blocks stored before the cuts and task moves of Hessian Physics, read today. */
class HessianPhysicsPlanReplayIntegrationTest extends HessianPlanReplaySupport {
    @ParameterizedTest
    @CsvSource({"GK,exercises", "LK,exercises", "GK,magnet", "LK,magnet", "GK,capacitor"})
    void hessianQ1CutKeepsHistoricalPlanSelections(String course, String topic) throws Exception {
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        selectHessianMotionUnit("G9", "SekII", course);
        com.fasterxml.jackson.databind.JsonNode capture;
        try (var input = getClass().getResourceAsStream("/fixtures/he-physics-q1-before-cut-20261204.json")) {
            assertThat(input).isNotNull();
            capture = mapper.readTree(input).required("cases").required(topic + "-" + course);
        }
        var block = mapper.treeToValue(capture.required("block"), LearnerLearningPlanApi.Block.class);
        var captured = List.of(block);
        var day = block.startDate();
        var current = learners.resolveLearningPlanGoalIds(learnerId, physics, block.focusGoalIds());
        if ("exercises".equals(topic)) {
            // Only the LK field-vector task must wait here for the conversion to a direction angle.
            if ("LK".equals(course)) {
                String vectors = "5307fc57-f913-5e44-893d-b9130f656cf5";
                assertThat(block.atomicGoalIds()).contains(vectors);
                assertThat(current).containsExactly(vectors);
            } else {
                assertThat(current).isEmpty();
            }
        } else {
            String moved = "magnet".equals(topic) ? "1a037489-3c95-540b-8cae-0acd360358ee"
                    : "0b4f2020-8486-5372-9cb9-6e59f698ac2d";
            assertThat(block.atomicGoalIds()).contains(moved);
            assertThat(current).doesNotContain(moved);
        }

        // Create the row through the public service. Replay the original block and its capture fingerprint.
        var rowSeed = "98e42cda-9e5d-5910-b2c0-3e631fd20c78";
        var seed = new LearnerLearningPlanApi.Block("seed", "learning", rowSeed, "Feldstärke", day, day,
                null, List.of(rowSeed), List.of(rowSeed), true);
        learningPlans.upsert(learnerId, physics, new LearnerLearningPlanApi.UpsertRequest(0L, "Q1", List.of(seed)), day);
        var stored = storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learnerId, physics).orElseThrow();
        stored.setBlocksJson(mapper.writeValueAsString(captured));
        stored.setScopeFingerprint(capture.required("scopeFingerprint").asText());
        storedPlans.saveAndFlush(stored);
        // A learner could save the exercises section itself as their general focus before task placement.
        if ("exercises".equals(topic)) {
            focus.deleteAll(focus.findByLearner_SkillpilotId(learnerId));
            focus.flush();
            focus.saveAndFlush(new PlannedGoal(learnerRepository.findById(learnerId).orElseThrow(),
                    block.focusGoalIds().getFirst()));
        }
        var original = learningPlans.getPlan(learnerId, physics, day);
        assertThat(original.stale()).isFalse();
        assertThat(original.blocks()).isEqualTo(captured);

        learners.importLearner(learnerId, learners.exportLearner(learnerId));
        var restored = learningPlans.getPlan(learnerId, physics, day);
        assertThat(restored.stale()).isFalse();
        assertThat(restored.blocks()).isEqualTo(captured);
        var edited = learningPlans.upsert(learnerId, physics, new LearnerLearningPlanApi.UpsertRequest(
                restored.revision(), "Q1 weiterlernen", restored.blocks()), day);
        assertThat(edited.stale()).isFalse();
        assertThat(edited.blocks()).isEqualTo(captured);

        if ("exercises".equals(topic)) {
            String exercise = "908a7f3d-0e2e-56e3-b04e-bff50c899309";
            assertThat(block.atomicGoalIds()).contains(exercise);
            var completed = new java.util.LinkedHashSet<>(block.atomicGoalIds());
            completed.remove(exercise);
            var prerequisites = new CompletionProfileCompiler().normalizePrerequisites(
                    learners.getLearningPlanCompletionContext(learnerId).canonicalGoals());
            completed.addAll(prerequisites.transitivePrerequisites(exercise));
            var learner = learnerRepository.findById(learnerId).orElseThrow();
            masteryRepository.saveAllAndFlush(completed.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
            learners.setPreferences(learnerId, null, false, true, null, true);

            var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
            var offer = learningPlans.getPlan(learnerId, physics, today);
            assertThat(offer.canContinue()).isTrue();
            assertThat(offer.nextEligibleGoal()).isNotNull();
            String offered = offer.nextEligibleGoal().goalId();
            // The retained exercise now starts under its own focus, even when the old section
            // still contains a different task (LK).
            assertThat(offered).isEqualTo(exercise);
            assertHistoricalHessianResume(offered);
        }
    }

    @ParameterizedTest
    @CsvSource({"GK,exercises", "LK,exercises", "GK,single", "LK,single", "GK,waves", "LK,waves",
            "GK,induction", "LK,induction", "GK,currentExercises", "LK,currentExercises", "GK,preparation"})
    void hessianQ2CutKeepsHistoricalPlanSelections(String course, String topic) throws Exception {
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        boolean crossStage = "preparation".equals(topic);
        selectHessianMotionUnit(crossStage ? "G8" : "G9", crossStage ? "CrossStage" : "SekII", course);
        com.fasterxml.jackson.databind.JsonNode capture;
        try (var input = getClass().getResourceAsStream("/fixtures/he-physics-q2-before-cut-20261204.json")) {
            assertThat(input).isNotNull();
            capture = mapper.readTree(input).required("cases").required(topic + "-" + course);
        }
        var block = replayHistoricalHessianBlock(physics, capture);
        if ("preparation".equals(topic)) {
            // Course-boundary case 6 (decision D4 of 7 December 2026): the four capacitor goals of the section
            // "Notwendige Grundlagen" are no Grundkurs preparation any more, and the three cross-stage Grundkurs views
            // lose the section. Nothing of the block is left: the plan is outdated before and after the backup import,
            // the import stores the block as captured (asserted in the replay) and the focus is the subject's default
            // focus. No goal of the block is offered.
            var day = block.startDate();
            assertThat(learningPlans.getPlan(learnerId, physics, day).stale()).isTrue();
            assertThat(focus.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                    .containsExactly("bf980fff-b62b-4ea4-a20d-31681a7ad785");
            return;
        }
        String target = switch (topic) {
            case "exercises" -> "82feb329-c3bc-58ba-a5b0-6ccdf226dbeb";
            case "single" -> "e0932fef-9e1c-5c95-b00c-7589e76d0e83";
            case "waves" -> "d5772db3-120c-5c37-ab46-2336d02236b0";
            case "induction" -> "fdcd5faf-f9bf-4fa9-87f4-4e22d8d3387c";
            case "currentExercises" -> "dbe230d5-31e1-5fca-8e11-2226821952ff";
            default -> throw new IllegalArgumentException(topic);
        };
        var current = learners.resolveLearningPlanGoalIds(learnerId, physics, block.focusGoalIds());
        if ("single".equals(topic)) {
            assertThat(current).isEmpty();
        }

        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        if (historicalTargetLeftTheCourse(physics, target, today)) return;
        var offered = offerHistoricalHessianGoal(physics, block, target, HistoricalPlanProgress.ONLY_TARGET_OPEN, today);
        // Also the retained task whose section task placement has emptied ("single") starts
        // under its own focus (4 December 2026, PR #373).
        assertThat(offered).isEqualTo(target);
        assertHistoricalHessianResume(offered);
    }

    @ParameterizedTest
    @CsvSource({
            "GK,optics", "LK,optics",
            "GK,crossOptics", "LK,crossOptics",
            "GK,dualism", "LK,dualism",
            "GK,atoms", "LK,atoms",
            "GK,quanta", "LK,quanta",
            "GK,technology", "LK,technology",
            "GK,q3AuthoredExercises", "LK,q3AuthoredExercises",
            "GK,q3Exercises", "LK,q3Exercises",
            "GK,q4AuthoredExercises", "LK,q4AuthoredExercises",
            "GK,q4Exercises", "LK,q4Exercises",
            "GK,crossAuthoredExercises", "LK,crossAuthoredExercises",
            "GK,crossExercises", "LK,crossExercises",
            "GK,crossAuthoredMaterials", "LK,crossAuthoredMaterials",
            "GK,q3", "LK,q3",
            "GK,q4", "LK,q4"
    })
    void hessianQ3CutKeepsHistoricalPlanSelections(String course, String topic) throws Exception {
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        boolean crossStage = topic.startsWith("cross");
        selectHessianMotionUnit(crossStage ? "G8" : "G9", crossStage ? "CrossStage" : "SekII", course);
        com.fasterxml.jackson.databind.JsonNode capture;
        try (var input = getClass().getResourceAsStream("/fixtures/he-physics-q3-before-cut-20261204.json")) {
            assertThat(input).isNotNull();
            capture = mapper.readTree(input).required("cases").required(topic + "-" + course);
        }
        var block = replayHistoricalHessianBlock(physics, capture);
        String target = capture.required("target").asText();
        var fresh = learners.resolveLearningPlanGoalIds(learnerId, physics, block.focusGoalIds());
        if (List.of("atoms", "dualism", "quanta").contains(topic)) {
            // This target crossed the semester boundary after the original plan was saved.
            assertThat(fresh).doesNotContain(target);
        }
        // Full-semester blocks start with the first due goal. For a smaller block, leave its target for last.
        boolean semester = "q3".equals(topic) || "q4".equals(topic);
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        if (historicalTargetLeftTheCourse(physics, target, today)) return;
        String offered = offerHistoricalHessianGoal(physics, block, target,
                semester ? HistoricalPlanProgress.ALL_OPEN : HistoricalPlanProgress.ONLY_TARGET_OPEN, today);
        if ("crossAuthoredMaterials".equals(topic)) {
            // Task placement empties the former one-task Q4 section in both G8 courses; the
            // retained task still starts under its own focus (PR #373).
            assertThat(fresh).isEmpty();
        }
        boolean waived = historicalTargetWaived(target);
        if ("GK".equals(course) && ("optics".equals(topic) || "crossOptics".equals(topic))) {
            // The passed optics exercise would cover polarization on its own. The pending card
            // physics_q3_c02 still needs that origin, even though its deck is outside this block.
            String deck = "341ec911-6624-529c-8799-b5a5113ee907";
            assertThat(target).isEqualTo("549269d3-1aef-5c55-9640-ee2a8e2ee9a1");
            assertThat(block.atomicGoalIds()).doesNotContain(deck);
            assertThat(historicalTargetCreditedInTheCourse(block, target)).isTrue();
            var context = learners.getLearningPlanCompletionContext(learnerId);
            var mastery = learners.getMastery(learnerId);
            var inputs = learners.resolveLearningPlanCompletionMastery(learnerId, mastery, java.util.Set.of(deck));
            assertThat(inputs.pendingCardOrigins().get(deck)).contains(target);
            assertThat(new com.skillpilot.backend.completion.LearningPlanCompletionProjection()
                    .waivedGoals(context, java.util.Set.of(target), ids -> mastery)).contains(target);
            assertThat(waived).isFalse();
        }
        if (waived) {
            assertThat(historicalTargetCreditedInTheCourse(block, target)).as("only the course rule credits it").isTrue();
            assertContinuationBeyondTheBlock(block, target, offered);
            return;
        }
        assertThat(offered).isEqualTo(target);
        assertHistoricalHessianResume(offered);
    }

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalQ4PlanSelections")
    void hessianQ4CutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                    com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        selectHessianMotionUnit(duration, stage, course);
        var block = replayHistoricalHessianBlock(physics, capture);
        String target = capture.required("target").asText();
        if (section.endsWith("-children-6")) {
            // The capture left the orientation goal of "Festkörperphysik" open. It is no required unit entry and
            // no obligation of its own: with every other goal of the block passed it has no remaining demand, the
            // block is complete and continuation goes on beyond it (the fallback the capture records). Leave a
            // task of the section open instead.
            assertThat(capture.required("beforeCutFallback").asText()).isEqualTo(MOTION_OPENING);
            target = "5902ebe8-2025-5a7c-b95d-13057398d6e6";
        }
        var fresh = learners.resolveLearningPlanGoalIds(learnerId, physics, block.focusGoalIds());
        if (section.equals("learner/physics-b034-nuclear-sekii")) {
            // The cross-stage predecessor held radiation risk. New selections put that goal in the first child.
            String radiationRisk = "bb5c5eab-2fc1-5336-b8cf-14d147695487";
            assertThat(block.atomicGoalIds()).contains(radiationRisk);
            assertThat(fresh).doesNotContain(radiationRisk);
        } else if (section.equals("learner/physics-b034-stars")) {
            // Reusing the star section ID must preserve the one-goal block saved under its previous title.
            assertThat(block.atomicGoalIds()).containsExactly(target);
            assertThat(fresh).contains(target);
        } else if ("CrossStage".equals(stage) && section.equals("authored/physics-b034-assessments")) {
            assertThat(fresh).isEmpty();
        }
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        if (historicalTargetLeftTheCourse(physics, target, today)) return;
        boolean semester = section.equals("learner/physics-q4");
        String offered = offerHistoricalHessianGoal(physics, block, target,
                semester ? HistoricalPlanProgress.ALL_OPEN : HistoricalPlanProgress.ONLY_TARGET_OPEN, today);
        if (historicalTargetWaived(target)) {
            // Grundkurs, G9 and G8: the course does not offer the Q4 exams that still required the transistor switch
            // and the structure of the solar system ("Q4-Klausuraufgaben Physik selbstständig lösen", for the transistor
            // also "Festkoerperphysik und Halbleiterelektronik"); passed practice tasks of the block cover both. At the
            // original learning state the block is complete. Continue beyond it in the current open offer.
            assertThat(historicalTargetCreditedInTheCourse(block, target)).as("only the course rule credits it").isTrue();
            // Both views now introduce motion before the upper-stage maths opening. Only the transistor
            // replay has already covered the lower-stage maths opening through its prerequisites.
            String lower = "65365dce-f33f-49d8-9516-42f75883aa86";
            if (section.equals("learner/physics-b034-transistor")) {
                assertThat(learners.getMastery(learnerId)).containsEntry(lower, 1.0);
                assertThat(offered).isEqualTo(MOTION_OPENING);
            } else {
                assertThat(target).isEqualTo("af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93");
                assertThat(learners.getMastery(learnerId).getOrDefault(lower, 0.0)).isLessThan(1.0);
                assertThat(offered).isEqualTo(lower);
            }
            assertContinuationBeyondTheBlock(block, target, offered);
            return;
        }
        // Every stored block continues with the goal left open, also a retained task whose section task
        // placement has emptied (PR #373; the capture of two such blocks records the earlier fallback).
        assertThat(offered).isEqualTo(target);
        assertHistoricalHessianResume(offered);
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalQ4PlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-physics-q4-before-cut-20261204.json");
    }

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalE5E7PlanSelections")
    void hessianE5E7CutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                      com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        // Blocks captured before E.5 to E.7 were cut into child sections (package PE, 5 December 2026): the three
        // topics, the Einführungsphase and the catalog clusters eb31f0a7, 423e21b9, 5e7c8fdb and 7c33dae8 as foci.
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        selectHessianMotionUnit(duration, stage, course);
        var block = replayHistoricalHessianBlock(physics, capture);
        String target = capture.required("target").asText();
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        if (historicalTargetLeftTheCourse(physics, target, today)) return;
        String offered = offerHistoricalHessianGoal(physics, block, target,
                HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalHessianResume(offered);
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalE5E7PlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-physics-e5-e7-before-cut-20261205.json");
    }

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalLowerStagePlanSelections")
    void hessianLowerStageCutKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                           com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        // Blocks captured before 7.1, 7.4 and 8.2 were cut into child sections (package PS, 5 December 2026): the
        // lower stage, years 7 and 8, their sections and exercise collections and the catalog clusters inside them.
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        configurePhysicsTestUnit(duration, stage, course, "DE-HE", "physics-he-seki-light");
        // The plan row is created with a goal of the learner's scope; a Sek I learner has no upper-stage goal.
        String rowSeed = stage.equals("SekI") ? "dd7cdcea-0950-461b-96ac-ce49989fca47" : "98e42cda-9e5d-5910-b2c0-3e631fd20c78";
        var block = replayHistoricalHessianBlock(physics, capture, rowSeed);
        String target = capture.required("target").asText();
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        String offered = offerHistoricalHessianGoal(physics, block, target,
                HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalHessianResume(offered);
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalLowerStagePlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-physics-ps-before-cut-20261205.json");
    }

    /** The two tasks that moved from "Halbleiter und Dioden: notwendige Vorbereitung" into "Dioden" (6 December 2026). */
    private static final List<String> DIODE_TASKS = List.of(
            "a8d99168-62cc-5771-bb5d-9ba833d84193", "8670cff6-fe9c-5f7e-8cba-d170134965a6");
    /**
     * The two preparations the tasks examine. Since the correction of 6 December 2026 each has one explicit place in each
     * authored view, its learning place in "Halbleiter und Dioden: notwendige Vorbereitung", also where the Grundkurs and
     * Leistungskurs views merge. "Dioden" includes `dc55adac` once more inside the cluster `7f0798cb`.
     */
    private static final List<String> SEMICONDUCTOR_PREPARATIONS = List.of(
            "9f265f49-1342-5ba7-9c5d-54e97fdb2f19", "dc55adac-91a5-5cc3-ab47-be008480616f");
    /**
     * Since #428 (8 December 2026) the Grundkurs offers the Q4 task f532c772 "Relativitaet und Raumzeit": it no longer
     * requires a Leistungskurs goal that none of its parts examines. The quantum task b585ff81 stays out of the
     * Grundkurs: its own tags name the Leistungskurs only.
     */
    private static final String RELATIVITY_TASK_GRUNDKURS_SINCE_428 = "f532c772-7b6e-59aa-ad65-e0eeafc3767f";
    private static final String SINGLE_PHOTON_INTERFERENCE = "c5413852-abae-566b-b435-f9939209ca63";
    /**
     * Since #459 (10 December 2026) the Bell task 528c6dca examines the locality goal b9fcbad4 in every Hessian GK and LK
     * view, so the learner reading places it in Q4 beside that goal. The locality goal no longer requires the
     * Leistungskurs goal 8c97c234 (delayed choice); in the Grundkurs that goal is then reached only through the Q4 task
     * 4a58df57, which the course does not offer, and the course rule of tasks takes it out of a new selection.
     */
    private static final String BELL_CORRELATION_TASK_SINCE_459 = "528c6dca-bf5f-51c5-990e-ed3cd2c7d446";
    private static final String SOLAR_CELL_FLASH_TASK = "cf93e0c9-f911-5305-af90-07dbb5c9f6fa";
    private static final String DELAYED_CHOICE_LEISTUNGSKURS = "8c97c234-a932-5e84-aed5-237b4e2a8336";
    private static final String CONDUCTORS_AND_INSULATORS = "baa2bf3c-798a-5ec3-a667-031bf062d96c";
    private static final String HEAT_TRANSFER = "eeba6bf8-a2b9-4d7d-a1d6-67286c923cef";
    private static final String DIODE_MERGED_VIEW = "merged:de-he-gym-physics-lk-g9+de-he-gym-physics-gk-g9";
    private static final String MERGED_SEMICONDUCTOR = "composition:" + DIODE_MERGED_VIEW
            + ":structure:physics-semiconductor-sekii";

    @ParameterizedTest(name = "{0}, {1}, {2}: {3}")
    @org.junit.jupiter.params.provider.MethodSource("historicalDiodePlanSelections")
    void hessianDiodeTaskMoveKeepsHistoricalPlanSelections(String stage, String duration, String course, String section,
                                                           com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        // Blocks captured before the two tasks moved from "Halbleiter und Dioden: notwendige Vorbereitung" to the end of
        // "Dioden" (package "Diodenaufgaben", 6 December 2026): both sections, "Festkörperphysik" and Q4, in the learner
        // and the authored reading.
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        selectHessianMotionUnit(duration, stage, course);
        var block = replayHistoricalHessianBlock(physics, capture);
        String target = capture.required("target").asText();
        boolean semiconductor = section.endsWith("/physics-semiconductor-sekii");
        var fresh = learners.resolveLearningPlanGoalIds(learnerId, physics, block.focusGoalIds());
        if (semiconductor) {
            // A new selection takes the two preparations, which have their learning place there, in every course.
            assertThat(fresh).containsExactlyInAnyOrderElementsOf(SEMICONDUCTOR_PREPARATIONS);
        } else {
            // "Dioden" gains both tasks; "Festkörperphysik" and Q4 hold them before and after the move.
            assertThat(fresh).containsAll(DIODE_TASKS);
            boolean diodes = section.endsWith("/physics-final-diode-sekii");
            if (diodes) {
                // "Dioden" no longer holds `9f265f49`, which has its one place in the semiconductor section; it keeps
                // `dc55adac` inside the cluster `7f0798cb`.
                assertThat(block.atomicGoalIds()).containsAll(SEMICONDUCTOR_PREPARATIONS);
                assertThat(fresh).doesNotContain(SEMICONDUCTOR_PREPARATIONS.getFirst())
                        .contains(SEMICONDUCTOR_PREPARATIONS.getLast());
            }
            if (section.startsWith("learner/")) {
                var expected = new java.util.LinkedHashSet<>(block.atomicGoalIds());
                expected.addAll(DIODE_TASKS);
                if (diodes) expected.remove(SEMICONDUCTOR_PREPARATIONS.getFirst());
                // Conduction in solids builds on the lower-stage goal on conductors and insulators (25 December 2026). A
                // view of the upper stage only prepares it here; a view of both stages holds it in the lower stage.
                else if ("SekII".equals(stage)) expected.add(CONDUCTORS_AND_INSULATORS);
                if (section.equals("learner/physics-q4")) {
                    assertThat(block.atomicGoalIds()).contains(SINGLE_PHOTON_INTERFERENCE, DELAYED_CHOICE_LEISTUNGSKURS)
                            .doesNotContain(BELL_CORRELATION_TASK_SINCE_459, SOLAR_CELL_FLASH_TASK);
                    // A new selection of Q4 takes the Bell task and the solar cell flash task in every course.
                    expected.add(BELL_CORRELATION_TASK_SINCE_459);
                    expected.add(SOLAR_CELL_FLASH_TASK);
                    if ("SekII".equals(stage)) expected.add(HEAT_TRANSFER);
                    if ("GK".equals(course)) {
                        expected.add(RELATIVITY_TASK_GRUNDKURS_SINCE_428);
                        // A fresh Grundkurs plan can now reach the two-path interferometer without the LK experiment.
                        expected.remove(SINGLE_PHOTON_INTERFERENCE);
                        // The locality goal no longer needs the LK delayed-choice goal; only a task outside the course does.
                        expected.remove(DELAYED_CHOICE_LEISTUNGSKURS);
                    }
                }
                assertThat(fresh).containsExactlyInAnyOrderElementsOf(expected);
            }
        }
        // The course rule of tasks (Product Owner, 5 December 2026) hides the Hessian Physics tasks the Grundkurs does not
        // offer; the stored block is read without exactly the entries computed here independently.
        var hidden = hiddenByTheHessianGrundkurs(course,
                com.skillpilot.backend.service.CourseTaskScopeTestData.HESSIAN_PHYSICS_TASKS_OUTSIDE_GRUNDKURS);
        assertThat(block.atomicGoalIds().stream().filter(replayCourseExcluded::contains).distinct().sorted().toList())
                .as("the entries the course rule hides").isEqualTo(
                        block.atomicGoalIds().stream().filter(hidden::contains).distinct().sorted().toList());
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        String offered = offerHistoricalHessianGoal(physics, block, target,
                HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalPlanProgress(physics, block, target, hidden, today);
        assertHistoricalHessianResume(offered);
        // A task the section no longer holds is offered under its own focus; every other block keeps its section.
        assertThat(focus.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                .containsExactly(semiconductor ? target : block.focusGoalIds().getFirst());
        // A learner who had the first task in progress under this focus keeps it in progress.
        var stored = learnerRepository.findById(learnerId).orElseThrow();
        stored.setActiveGoalId(DIODE_TASKS.getFirst());
        stored.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(stored);
        assertThat(learners.getCoachLearnerState(learnerId).activeGoal()).isNotNull()
                .extracting(com.skillpilot.backend.api.FrontierGoal::id).isEqualTo(DIODE_TASKS.getFirst());
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(DIODE_TASKS.getFirst());
    }

    private static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalDiodePlanSelections()
            throws java.io.IOException {
        return historicalSectionPlanSelections("/fixtures/he-physics-diode-tasks-before-20261206.json");
    }

    /**
     * Grundkurs and Leistungskurs together (6 December 2026, corrected after the review): each of the two preparations has
     * one explicit place, its learning place in "Halbleiter und Dioden: notwendige Vorbereitung", so the merged view keeps
     * the section with both. A block and a focus stored on it before the move read as on any section a cut changed: the
     * plan is not outdated, the block keeps its captured tasks and offers them under their own focus, a new selection
     * takes the two preparations, and a new focus and a new block on the section are accepted. No special reading in the
     * backend. The block is the one captured on the base commit 76021e4942.
     */
    @Test
    void hessianDiodeMoveKeepsTheSemiconductorSectionInTheMergedCourseView() throws Exception {
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        selectHessianMotionUnit("G9", "CrossStage", "GK+LK");
        var day = java.time.LocalDate.of(2026, 12, 4);
        var capture = mapper.createObjectNode();
        capture.set("block", mapper.valueToTree(new LearnerLearningPlanApi.Block("section", "learning",
                MERGED_SEMICONDUCTOR, "Halbleiter und Dioden: notwendige Vorbereitung", day, day, null, DIODE_TASKS,
                List.of(MERGED_SEMICONDUCTOR), true)));
        capture.put("scopeFingerprint", "sha256:f2bbd2c217f1cdcdb94603217ca8d59076ca9ec50172f94ca89966cdc5ab04b6");
        // Read, restored from a backup and saved again, the plan is not outdated and the block keeps both tasks.
        var block = replayHistoricalHessianBlock(physics, capture);
        assertThat(block.atomicGoalIds()).containsExactlyElementsOf(DIODE_TASKS);

        // The merged view keeps the section with both preparations: a new selection takes them, and the stored focus
        // stays the section.
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(learnerId, physics, List.of(MERGED_SEMICONDUCTOR)))
                .containsExactlyInAnyOrderElementsOf(SEMICONDUCTOR_PREPARATIONS);
        assertThat(learners.resolveLearningPlanGoalIds(learnerId, physics, List.of(MERGED_SEMICONDUCTOR)))
                .containsExactlyInAnyOrderElementsOf(SEMICONDUCTOR_PREPARATIONS);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactly(MERGED_SEMICONDUCTOR);
        // "Dioden" selects both tasks; of the two preparations only `dc55adac`, inside the cluster `7f0798cb`.
        String diodes = "composition:" + DIODE_MERGED_VIEW + ":structure:physics-final-diode-sekii";
        assertThat(learners.resolveLearningPlanGoalIds(learnerId, physics, List.of(diodes)))
                .containsAll(DIODE_TASKS).contains(SEMICONDUCTOR_PREPARATIONS.getLast())
                .doesNotContain(SEMICONDUCTOR_PREPARATIONS.getFirst());

        // Plan navigation offers the captured task under its own focus, and the block keeps its section.
        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        String target = DIODE_TASKS.getFirst();
        String offered = offerHistoricalHessianGoal(physics, block, target,
                HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(offered).isEqualTo(target);
        assertHistoricalPlanProgress(physics, block, target, java.util.Set.of(), today);
        assertHistoricalHessianResume(offered);
        assertThat(focus.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId).containsExactly(target);
        var plan = learningPlans.getPlan(learnerId, physics, today);
        assertThat(plan.stale()).isFalse();
        assertThat(plan.blocks()).singleElement().satisfies(stored -> {
            assertThat(stored.focusGoalIds()).containsExactly(MERGED_SEMICONDUCTOR);
            assertThat(stored.atomicGoalIds()).containsExactlyElementsOf(DIODE_TASKS);
        });

        // A new focus and a new plan block on the section are accepted (the block spans the current week, so it holds
        // workdays on any day the test runs).
        learners.setPlannedGoals(learnerId, java.util.Set.of(MERGED_SEMICONDUCTOR));
        assertThat(focus.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                .containsExactly(MERGED_SEMICONDUCTOR);
        var monday = today.with(java.time.DayOfWeek.MONDAY);
        var renewed = learningPlans.upsert(learnerId, physics, new LearnerLearningPlanApi.UpsertRequest(plan.revision(),
                "Halbleiter", List.of(new LearnerLearningPlanApi.Block("section", "learning", MERGED_SEMICONDUCTOR,
                        "Halbleiter und Dioden", monday, monday.plusDays(6), null, SEMICONDUCTOR_PREPARATIONS,
                        List.of(MERGED_SEMICONDUCTOR), true))), today);
        assertThat(renewed.stale()).isFalse();
        // The offer above passed everything the task builds on, `9f265f49` included; the new block keeps the open one.
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId)).extracting(Mastery::getGoalKey)
                .contains(SEMICONDUCTOR_PREPARATIONS.getFirst()).doesNotContain(SEMICONDUCTOR_PREPARATIONS.getLast());
        assertThat(renewed.blocks()).singleElement().satisfies(stored ->
                assertThat(stored.atomicGoalIds()).containsExactly(SEMICONDUCTOR_PREPARATIONS.getLast()));
    }

    /**
     * A focus on "Halbleiter und Dioden: notwendige Vorbereitung" stays a Physics focus in Grundkurs, Leistungskurs and
     * both (review of 6 December 2026): the section holds the two preparations only, no regular target. Once everything
     * they build on is passed, the frontier offers exactly them, also while the learner follows a Physics plan on the
     * section and a Mathematics exam is going on; the stored focus, the focus the backup exports and the next goal of the
     * Physics plan stay Physics.
     */
    @ParameterizedTest
    @CsvSource({"GK", "LK", "GK+LK"})
    void hessianSemiconductorFocusStaysAPhysicsFocusDuringAMathematicsExam(String course) throws Exception {
        String physics = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        String section = configurePhysicsTestUnit("G9", "CrossStage", course, "DE-HE", "physics-semiconductor-sekii");
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        var curriculum = mapper.readValue(learner.getPersonalCurriculum(), com.fasterxml.jackson.databind.node.ObjectNode.class);
        curriculum.set(MATH, mapper.valueToTree(Map.of("selected", true, "filterId", "LK")));
        learner.setPersonalCurriculum(mapper.writeValueAsString(curriculum));
        learner.setAutoPilot(false);
        learnerRepository.saveAndFlush(learner);
        learners.setPlannedGoals(learnerId, java.util.Set.of(section));
        var selected = learners.resolveLearningPlanGoalIds(learnerId, physics, List.of(section));
        assertThat(selected).containsExactlyInAnyOrderElementsOf(SEMICONDUCTOR_PREPARATIONS);
        // Everything the two preparations build on is passed.
        var graph = new CompletionProfileCompiler().normalizePrerequisites(
                learners.getLearningPlanCompletionContext(learnerId).canonicalGoals());
        var prior = new java.util.HashSet<String>();
        for (String goal : SEMICONDUCTOR_PREPARATIONS) prior.addAll(graph.transitivePrerequisites(goal));
        prior.removeAll(SEMICONDUCTOR_PREPARATIONS);
        var masteredBy = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(prior.stream().map(id -> new Mastery(masteredBy, id, 1.0)).toList());
        java.util.function.Predicate<String> isPhysics = id -> physics.equals(landscapeDefinitions.getLandscapeIdForGoal(id));
        assertThat(learners.getFrontier(learnerId)).containsExactlyInAnyOrderElementsOf(SEMICONDUCTOR_PREPARATIONS);

        var today = java.time.LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        var monday = today.with(java.time.DayOfWeek.MONDAY);
        var physicsPlan = learningPlans.upsert(learnerId, physics, new LearnerLearningPlanApi.UpsertRequest(0L, "Halbleiter",
                List.of(new LearnerLearningPlanApi.Block("section", "learning", section, "Halbleiter", monday,
                        monday.plusDays(6), null, selected, List.of(section), true))), today);
        assertThat(physicsPlan.stale()).isFalse();
        transactions.executeWithoutResult(status -> {
            var following = learnerRepository.findById(learnerId).orElseThrow();
            following.setFollowLearningPlans(true);
            learnerRepository.saveAndFlush(following);
        });
        String mathGoal = "2850e8f6-2330-50d3-a577-d519540d9924";
        var mathPlan = learningPlans.upsert(learnerId, MATH, new LearnerLearningPlanApi.UpsertRequest(0L, "Mathematik mit Klausur", List.of(
                new LearnerLearningPlanApi.Block("topic", "learning", mathGoal, "Mathematik", monday, monday.plusDays(4),
                        null, List.of(mathGoal), List.of(mathGoal), true),
                new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                        null, null, monday.plusDays(10), null, List.of(mathGoal), true))), today);
        assertThat(mathPlan.learningScope().kind()).isEqualTo("exam");
        assertThat(mathPlan.learningScope().goalIds()).containsExactly(mathGoal);

        var frontier = learners.getFrontier(learnerId);
        assertThat(frontier).containsExactlyInAnyOrderElementsOf(SEMICONDUCTOR_PREPARATIONS).allMatch(isPhysics);
        assertThat(learners.getUncompactedRichFrontier(learnerId)).extracting(com.skillpilot.backend.api.FrontierGoal::id)
                .containsExactlyInAnyOrderElementsOf(SEMICONDUCTOR_PREPARATIONS);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactly(section);
        assertThat(learners.exportLearner(learnerId).data().plannedGoals()).containsExactly(section);
        assertThat(learningPlans.getPlan(learnerId, physics, today).nextEligibleGoal())
                .extracting(LearnerLearningPlanApi.NextEligibleGoal::goalId).isEqualTo(SEMICONDUCTOR_PREPARATIONS.getFirst());
    }
}
