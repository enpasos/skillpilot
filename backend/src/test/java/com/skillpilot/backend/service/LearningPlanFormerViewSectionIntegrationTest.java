package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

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
import org.springframework.test.context.ActiveProfiles;

/**
 * A stored plan names a section by the ID of its view. The Hessian Physics views got new IDs per duration model
 * on 17 November 2026; a plan captured before that names the view without a duration model. Real catalog, real
 * services: the learner of the production report (Hesse, G9, both stages, Physics basic and advanced course).
 */
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:plan-former-view-section;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
    "spring.jpa.show-sql=false"
})
@ActiveProfiles("test")
class LearningPlanFormerViewSectionIntegrationTest {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    static final String FREE_FALL = "09029573-864f-40ca-bf8a-cee7bf6dcb73";
    static final String CURRENT_VIEW = "merged:de-he-gym-physics-lk-g9+de-he-gym-physics-gk-g9";
    static final String FORMER_VIEW = "merged:de-he-gym-physics-lk+de-he-gym-physics-gk";
    static final String CURRENT_SECTION = "composition:" + CURRENT_VIEW + ":structure:physics-sekii-gk-lk";
    static final String FORMER_SECTION = "composition:" + FORMER_VIEW + ":structure:physics-sekii-gk-lk";
    static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");

    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository learnerRepository;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired ObjectMapper json;

    @Test
    void aStoredSectionOfTheFormerViewReadsAsTheSameSectionOfTheCurrentView() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        var saved = plans.upsert(id, PHYSICS, request(0L, CURRENT_SECTION, day), day);
        assertThat(saved.stale()).isFalse();
        storeSection(id, CURRENT_SECTION, FORMER_SECTION);

        var read = plans.getPlan(id, PHYSICS, day);

        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::goalId).containsExactly(CURRENT_SECTION);
        assertThat(plans.getPlans(id, day).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isFalse());
        // Reading writes nothing: the stored document stays as it was captured.
        assertThat(storedBlocks(id)).contains(FORMER_SECTION).doesNotContain(CURRENT_SECTION);
    }

    @Test
    void aCockpitThatStillSendsTheFormerSectionCanPreviewAndSave() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        long revision = plans.upsert(id, PHYSICS, request(0L, CURRENT_SECTION, day), day).revision();
        storeSection(id, CURRENT_SECTION, FORMER_SECTION);
        var former = request(revision, FORMER_SECTION, day);

        var preview = plans.previewPlans(id, new LearnerLearningPlanApi.ActivateRequest(day, List.of(
                new LearnerLearningPlanApi.ActivationPlan(PHYSICS, revision, "Physik", former.blocks()))));
        var updated = plans.upsert(id, PHYSICS, former, day);

        assertThat(preview.days()).hasSize(7);
        assertThat(updated.stale()).isFalse();
        assertThat(updated.blocks()).extracting(LearnerLearningPlanApi.Block::goalId).containsExactly(CURRENT_SECTION);
        // The save writes the current reference.
        assertThat(storedBlocks(id)).contains(CURRENT_SECTION).doesNotContain(FORMER_SECTION);
    }

    @Test
    void aSectionThatTheCurrentViewDoesNotHoldStaysAsItIsAndThePlanOutdated() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        plans.upsert(id, PHYSICS, request(0L, CURRENT_SECTION, day), day);
        String unknown = "composition:" + FORMER_VIEW + ":structure:no-such-section";
        storeSection(id, CURRENT_SECTION, unknown);

        var read = plans.getPlan(id, PHYSICS, day);

        assertThat(read.stale()).isTrue();
        assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::goalId).containsExactly(unknown);
    }

    private LearnerLearningPlanApi.UpsertRequest request(long expectedRevision, String section, LocalDate day) {
        return new LearnerLearningPlanApi.UpsertRequest(expectedRevision, "Physik", List.of(
                new LearnerLearningPlanApi.Block("oberstufe", "learning", section, "Oberstufe Physik",
                        day, day.plusDays(27), null, List.of(FREE_FALL), null, true)));
    }

    private void storeSection(String learnerId, String from, String to) {
        LearnerLearningPlan stored = planRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow();
        assertThat(stored.getBlocksJson()).contains(from);
        stored.setBlocksJson(stored.getBlocksJson().replace(from, to));
        planRepository.saveAndFlush(stored);
    }

    private String storedBlocks(String learnerId) {
        return planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow().getBlocksJson();
    }

    private String learner() throws Exception {
        Learner learner = learners.createLearner();
        learner.setSelectedCurriculum(ROOT);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "CrossStage", "durationModel", "G9"));
        config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
        config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        config.put(PHYSICS, Map.of("selected", true, "filterId", "GK+LK"));
        config.put("__skillpilotPersonalizationFlow",
                Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(json.writeValueAsString(config));
        learnerRepository.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }
}
