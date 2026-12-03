package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.domain.Learner;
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
 * A learning focus is a freely chosen set of goals the learner concentrates on (Product Owner, 3 December
 * 2026). It is a plan on its own: a trainer who selected six goals of different sections for a learner could
 * not apply them, because a plan had to hold a learning section beside the selection. Real catalog, real
 * services: a learner of Hesse, G9, both stages, with Mathematics and Physics.
 */
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:focus-without-section;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
    "spring.jpa.show-sql=false"
})
@ActiveProfiles("test")
class LearningFocusWithoutSectionIntegrationTest {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    /** Six goals of different sections: domain, range, end behaviour, extrema, inflection points, conditions. */
    static final List<String> SELECTION = List.of(
            "502ecaa7-cca6-5c51-a1cc-da09a7b2382c", "741a8120-71ad-5f87-b9d8-be9d778b097b",
            "0b47fec8-33ec-5f29-8d3e-64941a7c8ac5", "350fc8b1-ead0-4239-b28a-217cbd3bd1c3",
            "b3604df4-15a8-41c8-a8b0-50dadd698bd3", "d5feba00-4336-4f26-8dba-0537a797eddb");
    static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");

    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository learnerRepository;
    @Autowired ObjectMapper json;

    @Test
    void aFocusOnFreelyChosenGoalsIsAPlanOnItsOwn() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        var request = new LearnerLearningPlanApi.ActivateRequest(day, List.of(new LearnerLearningPlanApi.ActivationPlan(
                MATHEMATICS, 0L, "Mathematik", List.of(focus(day.plusDays(5), SELECTION, true)))));

        // The check before the confirmation and the activation itself accept the same plan.
        assertThat(plans.previewPlans(id, request).days()).isNotEmpty();
        var activated = plans.activatePlans(id, request);

        var plan = activated.plans().getFirst();
        assertThat(plan.stale()).isFalse();
        assertThat(plan.blocks()).hasSize(1);
        assertThat(plan.learningScope().kind()).isEqualTo("exam");
        assertThat(plan.learningScope().goalIds()).containsExactlyInAnyOrderElementsOf(SELECTION);
        assertThat(plan.learningScope().targetGoalCount()).isEqualTo(6);
        assertThat(plan.learningScope().schedulingState()).isEqualTo("unscheduled");
        // The selection is the learner's focus, and nothing else of the subject is.
        assertThat(learners.getStoredLearningPlanFocus(id, MATHEMATICS)).containsExactlyInAnyOrderElementsOf(SELECTION);
        var status = plans.getTodayStatus(id, "de").subjects().stream()
                .filter(subject -> subject.landscapeIds().contains(MATHEMATICS)).findFirst().orElseThrow();
        assertThat(status.subjectLine()).contains("Lernfokus: 0 von 6");
        assertThat(plans.getTodayStatus(id, "en").subjects().stream()
                .filter(subject -> subject.landscapeIds().contains(MATHEMATICS)).findFirst().orElseThrow()
                .subjectLine()).contains("Learning focus: 0 of 6");
    }

    @Test
    void theFocusReplacesTheSectionsOfAnEarlierPlanOfTheSubject() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        String goal = learners.getPlanningScope(id, MATHEMATICS).openAtomicGoalIds().getFirst();
        long revision = plans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Mathematik",
                List.of(new LearnerLearningPlanApi.Block("course", "learning", goal, "Kurs",
                        day, day.plusDays(27), null, List.of(goal), null, true))), day).revision();

        var saved = plans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(revision, "Mathematik",
                List.of(focus(day.plusDays(5), SELECTION, true))), day);

        assertThat(saved.blocks()).extracting(LearnerLearningPlanApi.Block::kind).containsExactly("milestone");
        assertThat(saved.learningScope().goalIds()).containsExactlyInAnyOrderElementsOf(SELECTION);
    }

    @Test
    void aPausedFocusPausesThePlanAndBindsNothing() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        long revision = plans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Mathematik",
                List.of(focus(day.plusDays(5), SELECTION, true))), day).revision();

        var paused = plans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(revision, "Mathematik",
                List.of(focus(day.plusDays(5), SELECTION, false))), day);

        assertThat(paused.stale()).isFalse();
        assertThat(paused.blocks()).singleElement().satisfies(block -> assertThat(block.isActive()).isFalse());
        assertThat(paused.learningScope()).isNull();
    }

    @Test
    void aDateWithoutGoalsIsStillNoPlan() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        for (boolean active : List.of(true, false)) {
            assertThatThrownBy(() -> plans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(
                    0L, "Mathematik", List.of(focus(day.plusDays(5), List.of(), active))), day))
                    .isInstanceOfSatisfying(ResponseStatusException.class, exception -> {
                        assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
                        assertThat(exception.getReason()).contains("no currently open atomic goals");
                    });
        }
        assertThat(plans.getPlans(id, day).plans()).isEmpty();
    }

    private static LearnerLearningPlanApi.Block focus(LocalDate date, List<String> goalIds, boolean active) {
        return new LearnerLearningPlanApi.Block("focus", "milestone", null, "Klausur", null, null, date, null,
                goalIds, active);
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
