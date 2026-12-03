package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearnerLearningPlan;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;

/**
 * A subject plan could only be replaced, never removed: a plan a trainer had removed in the editor stayed with
 * the learner and had to be sent along with every later activation. Removing one subject plan changes nothing
 * else. Real catalog, real services: a learner of Hesse, G9, both stages, with Mathematics and Physics.
 */
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:plan-removal;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
    "spring.jpa.show-sql=false"
})
@ActiveProfiles("test")
class LearningPlanRemovalIntegrationTest {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    static final String FREE_FALL = "09029573-864f-40ca-bf8a-cee7bf6dcb73";
    static final String PHYSICS_SECTION =
            "composition:merged:de-he-gym-physics-lk-g9+de-he-gym-physics-gk-g9:structure:physics-sekii-gk-lk";
    static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");

    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository learnerRepository;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired ObjectMapper json;

    @Test
    void removingASubjectPlanLeavesTheOtherPlanAndTheLearnersNavigationAsTheyAre() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        var mathematics = mathematicsBlocks(id, day);
        plans.activatePlans(id, new LearnerLearningPlanApi.ActivateRequest(day, List.of(
                new LearnerLearningPlanApi.ActivationPlan(PHYSICS, 0L, "Physik", physicsBlocks(day)),
                new LearnerLearningPlanApi.ActivationPlan(MATHEMATICS, 0L, "Mathematik", mathematics))));
        Learner before = learners.getLearner(id);
        Boolean following = before.getFollowLearningPlans();
        String activeGoal = before.getActiveGoalId();
        Map<String, Double> mastery = learners.getMastery(id);
        long mathematicsRevision = stored(id, MATHEMATICS).getRevision();
        String mathematicsDocument = stored(id, MATHEMATICS).getBlocksJson();
        assertThat(following).isTrue();

        plans.removePlan(id, PHYSICS, stored(id, PHYSICS).getRevision());

        assertThat(planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, PHYSICS)).isEmpty();
        assertThat(plans.getPlans(id, day).plans())
                .extracting(LearnerLearningPlanApi.PlanSummary::landscapeId).containsExactly(MATHEMATICS);
        assertThatThrownBy(() -> plans.getPlan(id, PHYSICS, day))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        exception -> assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
        assertThat(stored(id, MATHEMATICS).getRevision()).isEqualTo(mathematicsRevision);
        assertThat(stored(id, MATHEMATICS).getBlocksJson()).isEqualTo(mathematicsDocument);
        Learner after = learners.getLearner(id);
        assertThat(after.getFollowLearningPlans()).isEqualTo(following);
        assertThat(after.getActiveGoalId()).isEqualTo(activeGoal);
        assertThat(learners.getMastery(id)).isEqualTo(mastery);
    }

    @Test
    void afterTheRemovalAnotherSubjectCanBeActivatedOnItsOwn() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        long physicsRevision = plans.upsert(id, PHYSICS,
                new LearnerLearningPlanApi.UpsertRequest(0L, "Physik", physicsBlocks(day)), day).revision();
        var mathematicsOnly = new LearnerLearningPlanApi.ActivateRequest(day, List.of(
                new LearnerLearningPlanApi.ActivationPlan(MATHEMATICS, 0L, "Mathematik", mathematicsBlocks(id, day))));
        // The stored Physics plan is current, so an activation may not leave it out.
        assertThatThrownBy(() -> plans.activatePlans(id, mathematicsOnly))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        exception -> assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));

        plans.removePlan(id, PHYSICS, physicsRevision);

        assertThat(plans.activatePlans(id, mathematicsOnly).plans())
                .extracting(LearnerLearningPlanApi.PlanDetail::landscapeId).containsExactly(MATHEMATICS);
    }

    @Test
    void aPlanThatNoLongerFitsTheCurriculumCanBeRemoved() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        plans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Physik", physicsBlocks(day)), day);
        LearnerLearningPlan stored = stored(id, PHYSICS);
        stored.setBlocksJson(stored.getBlocksJson().replace(PHYSICS_SECTION,
                "composition:merged:no-such-view:structure:no-such-section"));
        planRepository.saveAndFlush(stored);
        assertThat(plans.getPlan(id, PHYSICS, day).stale()).isTrue();

        plans.removePlan(id, PHYSICS, stored.getRevision());

        assertThat(plans.getPlans(id, day).plans()).isEmpty();
    }

    @Test
    void anotherRevisionThanTheOneSeenRemovesNothing() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        long revision = plans.upsert(id, PHYSICS,
                new LearnerLearningPlanApi.UpsertRequest(0L, "Physik", physicsBlocks(day)), day).revision();

        assertThatThrownBy(() -> plans.removePlan(id, PHYSICS, revision + 1))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        exception -> assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
        assertThatThrownBy(() -> plans.removePlan(id, PHYSICS, null))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        exception -> assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));

        assertThat(stored(id, PHYSICS).getRevision()).isEqualTo(revision);
    }

    @Test
    void aPlanWithAUnitAssignmentIsRemovedLikeAnyOther() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        plans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Physik", physicsBlocks(day)), day);
        LearnerLearningPlan stored = stored(id, PHYSICS);
        // Removing always works: the assignment goes with the plan, learning results stay.
        Map<String, Double> mastery = learners.getMastery(id);
        stored.setBlocksJson(stored.getBlocksJson().replaceFirst("\\{",
                "{\"unitAssignment\":{\"sectionGoalId\":\"section\",\"revision\":\"1\",\"fingerprint\":\"f\"},"));
        planRepository.saveAndFlush(stored);

        assertThat(stored(id, PHYSICS).getBlocksJson()).contains("unitAssignment");

        plans.removePlan(id, PHYSICS, stored.getRevision());

        assertThat(planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, PHYSICS)).isEmpty();
        assertThat(learners.getMastery(id)).isEqualTo(mastery);
    }

    @Test
    void aSubjectWithoutAPlanIsReportedAsNotFound() throws Exception {
        String id = learner();

        assertThatThrownBy(() -> plans.removePlan(id, PHYSICS, 1L))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        exception -> assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    private List<LearnerLearningPlanApi.Block> physicsBlocks(LocalDate day) {
        return List.of(new LearnerLearningPlanApi.Block("oberstufe", "learning", PHYSICS_SECTION, "Oberstufe Physik",
                day, day.plusDays(27), null, List.of(FREE_FALL), null, true));
    }

    /** One open Mathematics goal of the learner, planned as its own section. */
    private List<LearnerLearningPlanApi.Block> mathematicsBlocks(String learnerId, LocalDate day) {
        String goal = learners.getPlanningScope(learnerId, MATHEMATICS).openAtomicGoalIds().getFirst();
        return List.of(new LearnerLearningPlanApi.Block("mathe", "learning", goal, "Mathe",
                day, day.plusDays(27), null, List.of(goal), null, true));
    }

    private LearnerLearningPlan stored(String learnerId, String landscapeId) {
        return planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, landscapeId).orElseThrow();
    }

    private String learner() throws Exception {
        Learner learner = learners.createLearner();
        learner.setSelectedCurriculum(ROOT);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "CrossStage", "durationModel", "G9"));
        config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
        config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        config.put(PHYSICS, Map.of("selected", true, "filterId", "GK+LK"));
        config.put(MATHEMATICS, Map.of("selected", true, "filterId", "GK+LK"));
        config.put("__skillpilotPersonalizationFlow",
                Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(json.writeValueAsString(config));
        learnerRepository.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }
}
