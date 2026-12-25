package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.test.context.TestPropertySource;

/** The original blocks and destination selections come from the backend at bf966ea812. */
@TestPropertySource(properties = "spring.jpa.show-sql=false")
class MathPhysicsPlanReplayIntegrationTest extends HessianPlanReplaySupport {
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String CURRENT = "bbee4c52-4e95-5529-990f-706aa99316a3";
    private static final String CURRENT_TASK = "28884133-b448-5eb2-a589-8907a78d7687";
    private static final String CHARGE = "dc7dd287-6eac-574d-818d-65cfb23a2d94";
    private static final String MASS_AND_WEIGHT = "9c328f68-41ed-55dd-9e02-34414a6246f2";
    private static final String FORCE = "c6355a22-24cf-5d8b-88af-ea11711460fb";

    @Override
    @BeforeEach
    void launchSupportedProfileSession() {
        var learner = new Learner();
        learnerId = "placement-plan-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learnerRepository.saveAndFlush(learner);
    }

    @ParameterizedTest
    @CsvSource({"SekII,GK", "SekII,LK", "CrossStage,GK", "CrossStage,LK", "SekII,GK+LK", "CrossStage,GK+LK"})
    void saxonyKeepsTheOldPlanAndResumesCurrentUnderItsOwnFocus(String stage, String course) throws Exception {
        configureSubjectTestCurriculum(null, stage, course, "DE-SN", PHYSICS);
        var capture = capture("sn-physics", stage + "-" + course);
        // Learning about force first was and remains valid.
        masteryRepository.saveAndFlush(new Mastery(learnerRepository.findById(learnerId).orElseThrow(), FORCE, 1.0));
        var block = replayHistoricalHessianBlock(PHYSICS, capture, CURRENT);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactlyElementsOf(block.focusGoalIds());
        var context = learners.getLearningPlanCompletionContext(learnerId);
        var topology = new CompletionProfileCompiler().normalizePrerequisites(context.canonicalGoals());
        assertThat(topology.transitivePrerequisites(FORCE)).doesNotContain(CURRENT);

        // The stored section also includes prerequisites absent from the course-filtered unit list.
        if (!course.equals("GK+LK")) {
            boolean basic = course.equals("GK");
            String topic = basic ? "e28381b4-50ef-5cac-bfa4-b7c8e03aef82" : "6d18104b-5704-5c45-b39a-2c84565b1796";
            var preparations = basic ? Set.of("ea2d5085-4ec1-5e33-87e0-15edcad635bf")
                    : Set.of("d873ffa2-04b3-5978-a955-89563802a348", "25edd154-b1d8-546c-94a5-88502b6725cd",
                            "15b56a1e-3eec-52ca-82fa-b4df9ce88415");
            assertThat(block.atomicGoalIds()).containsAll(preparations);
            // The course may need a preparation in a different section from its consumer.
            assertThat(context.level2TargetGoalIds()).contains(topic);
            assertThat(topology.transitivePrerequisites(topic)).containsAll(preparations);
            assertThat(context.ownDemand().rootGoalIds()).doesNotContainAnyElementsOf(preparations);
        }

        // In the combined stages charge and directed arrows already have their own earlier places.
        Set<String> moved = new LinkedHashSet<>(stage.equals("SekII") ? Set.of(CURRENT, CURRENT_TASK, CHARGE,
                "b77a7e93-22f9-5722-a4cc-f18a149ab030") : Set.of(CURRENT, CURRENT_TASK));
        // Without Sek I, four foundations of force and field have their first learning place in induction (25 December 2026).
        Set<String> enteredDestination = stage.equals("SekII")
                ? Set.of(MASS_AND_WEIGHT, "af0e2efb-f634-5f2d-abea-b2e1a67a2894",
                        "67ffd0f0-a5ab-518f-8c45-4c0e7eb18390", "f778a659-1467-4aa7-97b2-bed78c530634") : Set.of();
        // Both separate courses also keep mass and weight as a prerequisite of the former section.
        if (stage.equals("SekII") && course.equals("GK+LK")) moved.add(MASS_AND_WEIGHT);
        // The combined stages now teach oscillations and waves here, after the colour comparison.
        // New selections also pick up the charge estimate, deck and lab task alongside
        // the capacitor. Its mathematical preparations belong to the Mathematics plan.
        Set<String> added = new LinkedHashSet<>(List.of("6d9cfc4f-2464-5ca6-9e50-361fa4cf658e",
                "3701f1c3-aa3d-59e9-8cfc-cac6df053f0c", "bba51b09-e00f-5ee2-ad45-64b88327d54e"));
        Set<String> leftDestination = new LinkedHashSet<>();
        if (stage.equals("CrossStage")) {
            added.addAll(List.of("d03f1cb6-c224-53db-ad91-76cc7827978d",
                    "fcf8580c-ecfd-58ea-bbf5-a1b29c9ecf8e", "cb0ced6d-b7c1-5b7d-9922-8c394f6030e8"));
            if (course.equals("GK+LK")) {
                String momentum = capture.required("block").required("goalId").asText()
                        .replace("physics-sn-q11-topic-c4407de522ff", "physics-sn-q11-momentum-preparation");
                assertThat(learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(momentum)))
                        .containsExactly("53afbda1-5776-502b-8867-471975d7b766");
            }
        } else {
            // Directed arrows are now taught in induction. Both field tasks return to their
            // captured destination and the new handover follows the motion laws in the old section.
            String destination = capture.required("destination").asText();
            String exercises = destination.replace("physics-sn-q11-topic-ab144bb3aa87", "physics-sn-unit-q11-practice");
            var fieldTasks = Set.of("b4175564-4397-5c08-90ba-4f13231a75ec", "cb45d084-4e0f-5926-958c-f1d0ce456906");
            assertThat(learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(destination)))
                    .containsAll(fieldTasks);
            assertThat(learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(exercises)))
                    .doesNotContainAnyElementsOf(fieldTasks);
            added.add("627f0953-1c61-5215-922e-158b39b78428");
            // Without Sek I, resistance has its first learning place before the capacitor.
            added.add("14fc5a25-0c9b-510f-8bdc-b3ec14704d07");

            // The cart now has its own unit. The subject opening, reading diagrams and the
            // subsequent acceleration goal belong directly to Q11, outside induction as well.
            var formerCart = Set.of("ce431132-dfc4-42c2-aff6-bd72035190f8", "cd182a3c-be23-5f5a-87f6-0898ea16cb74",
                    "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd", "1e459a1b-4159-5049-84eb-9928129c1610",
                    "bf8517a9-142b-5789-826a-767f3b277998");
            // The previous capture contains only the first of the four individual tests.
            var individual = List.of("cd182a3c-be23-5f5a-87f6-0898ea16cb74", "74cc92a7-129c-5ba0-a4cc-96d89b68b458",
                    "092df3f3-a556-547b-a9cc-3c50e9bbedc2", "235a6d5f-efc1-5c67-8cf4-c7301c82f6de");
            var cart = new LinkedHashSet<>(formerCart);
            cart.removeAll(individual);
            cart.addAll(List.of("d848a3f7-b4a8-51f4-8488-709ed645a82e", "eb19a416-1df6-5016-b7ef-1f0b99d42c46"));
            String motion = destination.replace("physics-sn-q11-topic-ab144bb3aa87", "physics-motion-and-acceleration");
            assertThat(learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(motion)))
                    .containsExactlyInAnyOrderElementsOf(cart);
            for (String id : individual) {
                var explicit = new LinkedHashSet<>(cart);
                explicit.add(id);
                assertThat(learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(motion, id)))
                        .containsExactlyInAnyOrderElementsOf(explicit);
            }
            leftDestination.addAll(formerCart);
            leftDestination.addAll(List.of("5c44b9ba-9b05-4774-95d5-073230d3fc4f", "ae67bcf1-f3ee-50d6-9a12-25a159dff659",
                    "e4b38061-1f28-43ad-8371-a3e7c0e81856"));
        }
        assertNewSelections(PHYSICS, capture, moved, added, leftDestination, enteredDestination);

        var today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var next = offerHistoricalHessianGoal(PHYSICS, block, CURRENT,
                HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN, today);
        assertThat(next).isEqualTo(CURRENT);
        assertHistoricalPlanProgress(PHYSICS, block, CURRENT, Set.of(), today);
        assertHistoricalHessianResume(next);
        assertThat(focus.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                .containsExactly(CURRENT);
        var plan = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(plan.stale()).isFalse();
        assertThat(plan.blocks()).containsExactly(block);
        assertThat(learners.getMastery(learnerId)).containsEntry(FORCE, 1.0).doesNotContainKey(CURRENT);
    }

    @ParameterizedTest
    @CsvSource({"J8,f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0", "J10,3d8f5e4c-8f7b-49cf-bd83-1d9876db5bf6"})
    void berlinKeepsAPassedPreparationInTheOldAssessmentSectionPlan(String year, String preparation) throws Exception {
        configureSubjectTestCurriculum(null, "SekI", "GK", "DE-BE", MATH);
        var capture = capture("be-math", "SekI-" + year);
        masteryRepository.saveAndFlush(new Mastery(learnerRepository.findById(learnerId).orElseThrow(), preparation, 1.0));
        // Seed the database row with another goal: a new block must have at least one open goal.
        String open = capture.required("block").required("atomicGoalIds").get(0).asText();
        assertThat(open).isNotEqualTo(preparation);
        var block = replayHistoricalHessianBlock(MATH, capture, open);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactlyElementsOf(block.focusGoalIds());
        assertThat(learners.getMastery(learnerId)).containsEntry(preparation, 1.0);
        // The year 8 assessment waits for the cylinder and tangent preparations in the exam section.
        Set<String> added = year.equals("J8") ? Set.of("3045f00d-a5b9-547c-b568-593aeac9ffa3") : Set.of();
        assertNewSelections(MATH, capture, Set.of(preparation), added, Set.of(), Set.of());

        var plan = learningPlans.getPlan(learnerId, MATH, block.startDate());
        assertThat(plan.stale()).isFalse();
        assertThat(plan.blocks()).containsExactly(block);
        assertThat(plan.learningScope().goalIds()).containsExactlyInAnyOrderElementsOf(block.atomicGoalIds());
        assertThat(plan.learningScope().achievedGoalCount()).isEqualTo(1);
        if (plan.nextEligibleGoal() != null) assertThat(plan.nextEligibleGoal().goalId()).isNotEqualTo(preparation);
    }

    private JsonNode capture(String subject, String key) throws Exception {
        try (var input = getClass().getResourceAsStream("/fixtures/" + subject + "-before-placement-20261212.json")) {
            assertThat(input).isNotNull();
            return mapper.readTree(input).required("cases").required(key);
        }
    }

    private void assertNewSelections(String subject, JsonNode capture, Set<String> moved, Set<String> added,
                                     Set<String> leftDestination, Set<String> enteredDestination) throws Exception {
        var block = capture.required("block");
        var former = new LinkedHashSet<>(List.of(mapper.treeToValue(block.required("atomicGoalIds"), String[].class)));
        var destination = new LinkedHashSet<>(List.of(mapper.treeToValue(capture.required("destinationIds"), String[].class)));
        assertThat(former).containsAll(moved);
        assertThat(destination).doesNotContainAnyElementsOf(moved);
        if (!added.isEmpty()) assertThat(former).doesNotContainAnyElementsOf(added);
        if (!leftDestination.isEmpty()) assertThat(destination).containsAll(leftDestination);
        if (!enteredDestination.isEmpty()) assertThat(destination).doesNotContainAnyElementsOf(enteredDestination);
        destination.removeAll(leftDestination);
        destination.addAll(enteredDestination);
        former.removeAll(moved);
        former.addAll(added);
        destination.addAll(moved);
        assertThat(learners.resolveLearningPlanGoalIds(learnerId, subject, List.of(block.required("goalId").asText())))
                .containsExactlyInAnyOrderElementsOf(former);
        assertThat(learners.resolveLearningPlanGoalIds(learnerId, subject, List.of(capture.required("destination").asText())))
                .containsExactlyInAnyOrderElementsOf(destination);
    }
}
