package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayDeque;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;

/** Historical two-goal selections from the real BY and BW views before the acceleration split. */
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:plan-former-view-section;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
    "spring.jpa.show-sql=false"
})
@ActiveProfiles("test")
class LearningPlanMotionPlacementIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String CART = "d848a3f7-b4a8-51f4-8488-709ed645a82e";
    private static final String AREA = "1e459a1b-4159-5049-84eb-9928129c1610";
    private static final String MEAN = "19872eeb-cfb0-5251-9a54-faaccb780fe1";
    private static final String FILM = "3c5bfda6-7bce-5857-ba47-51e2f367a034";
    private static final String MODEL = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
    private static final String INSTANT = "bf8517a9-142b-5789-826a-767f3b277998";
    private static final String OSCILLATION = "d03f1cb6-c224-53db-ad91-76cc7827978d";
    private static final String PERIOD = "fcf8580c-ecfd-58ea-bbf5-a1b29c9ecf8e";

    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository learnerRepository;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired MasteryRepository masteries;
    @Autowired LandscapeService catalog;
    @Autowired CompositionViewService views;
    @Autowired ObjectMapper json;

    record Move(String land, String view, String from, String to, String done, String next) {
        String section(String node) { return "composition:" + view + ":structure:" + node; }
        boolean lowerOnly() { return view.endsWith("-seki-physics"); }
    }

    static Stream<Move> lowerYears() {
        return Stream.of(
                new Move("DE-BY", "de-by-gym-seki-physics", "physics-by-year-8", "physics-by-year-10", AREA, MODEL),
                new Move("DE-BW", "de-bw-gym-seki-physics", "physics-bw-unit-j7-8", "physics-bw-unit-j9-10", AREA, MODEL));
    }

    static Stream<Move> moves() {
        return Stream.concat(lowerYears(), Stream.of(
                new Move("DE-BY", "de-by-gym-seki-physics", "physics-motion-and-acceleration",
                        "physics-motion-speed", AREA, MODEL),
                // In the Bavarian lower-only view these two were just prerequisite references.
                new Move("DE-BY", "de-by-gym-physics-gk", "physics-by-ph9-2", "physics-by-ph11-2", OSCILLATION, PERIOD)));
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("moves")
    void theSavedSelectionKeepsItsDatesAndProgressAndResumesTheMovedGoal(Move move) throws Exception {
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        String id = createLearner(move);
        var block = historicalBlock(move, day);
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(id, PHYSICS, block.focusGoalIds()))
                .isNotNull().doesNotContain(move.next());
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(id, PHYSICS, List.of(move.section(move.to()))))
                .contains(move.next());
        // A new plan may not borrow the permission to retain a former selection.
        assertThatThrownBy(() -> learners.validateLearningPlanBlockFoci(id, PHYSICS, List.of(block)))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode().value()).isEqualTo(400));
        capture(id, block, day);
        creditPrerequisites(id, move, true);
        String before = stored(id);

        var read = plans.getPlan(id, PHYSICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(block);
        assertThat(read.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(move.next()));
        assertThat(plans.getPlans(id, day).plans()).singleElement().satisfies(summary -> {
            assertThat(summary.stale()).isFalse();
            assertThat(summary.nextEligibleGoal()).isEqualTo(read.nextEligibleGoal());
        });
        assertThat(stored(id)).isEqualTo(before);

        var saved = plans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(
                read.revision(), "Physik", read.blocks()), day);
        assertThat(saved.stale()).isFalse();
        assertThat(saved.planId()).isEqualTo(read.planId());
        assertThat(saved.revision()).isEqualTo(read.revision() + 1);
        assertThat(saved.blocks()).containsExactly(block);
        String afterSave = stored(id);
        var resumed = plans.resumeExplicitly(id, new LearnerLearningPlanApi.ReconcileRequest(day));
        assertThat(resumed.changed()).isTrue();
        assertThat(resumed.planId()).isEqualTo(saved.planId());
        assertThat(resumed.focusGoalId()).isEqualTo(move.next());
        assertThat(resumed.activeGoalId()).isEqualTo(move.next());
        assertThat(resumed.state().activeGoal().id()).isEqualTo(move.next());
        assertThat(learners.getMastery(id)).containsEntry(move.done(), 1.0).doesNotContainKey(move.next());
        assertThat(stored(id)).isEqualTo(afterSave);
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("lowerYears")
    void theNewMeanAccelerationIsLearnedBeforeResumingTheModelWithoutChangingThePlan(Move move) throws Exception {
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        String id = createLearner(move);
        var block = historicalBlock(move, day);
        capture(id, block, day);
        creditPrerequisites(id, move, false);
        var targets = learners.getPlanningScope(id, PHYSICS).scopeAtomicGoalIds();
        assertThat(targets).contains(AREA, MODEL);
        if (move.land().equals("DE-BY")) {
            assertThat(targets).contains(MEAN, FILM);
            // The preparation keeps its former section ID, even though its parent moved two years.
            var former = move.section("physics-required-preparation-physics-by-ph8-3");
            assertThat(views.resolveStructureReference(former).referencedGoalIds()).containsExactly(INSTANT);
        } else {
            // A preparation can be in the learning basis. Its assessment stays outside the course.
            assertThat(targets).doesNotContain(FILM);
        }
        String before = stored(id);
        var read = plans.getPlan(id, PHYSICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(block);
        assertThat(learners.getMastery(id)).containsEntry(AREA, 1.0).doesNotContainKeys(MEAN, MODEL);
        assertThat(read.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(MEAN));
        var resumed = plans.resumeExplicitly(id, new LearnerLearningPlanApi.ReconcileRequest(day));
        assertThat(resumed.changed()).isTrue();
        assertThat(resumed.state().activeGoal().id()).isEqualTo(MEAN);
        assertThat(stored(id)).isEqualTo(before);
        assertThat(learners.getMastery(id)).doesNotContainKeys(MEAN, MODEL);

        var learned = learners.setMastery(id, new MasteryUpdateRequest(Map.of(MEAN, 1.0), MEAN));
        var active = learned.activeGoal() == null
                ? plans.resumeExplicitly(id, new LearnerLearningPlanApi.ReconcileRequest(day)).state().activeGoal()
                : learned.activeGoal();
        assertThat(active.id()).isEqualTo(MODEL);
        assertThat(learners.getMastery(id)).containsEntry(MEAN, 1.0).doesNotContainKeys(MODEL, FILM);
        assertThat(stored(id)).isEqualTo(before);
    }

    private LearnerLearningPlanApi.Block historicalBlock(Move move, LocalDate day) {
        String focus = move.section(move.from());
        return new LearnerLearningPlanApi.Block("physik", "learning", focus, "Physik",
                day.minusDays(6), day, null, List.of(move.done(), move.next()), List.of(focus), true);
    }

    private void capture(String id, LearnerLearningPlanApi.Block block, LocalDate day) throws Exception {
        // Establish a real plan with both goals, then restore the section captured before the regrouping.
        var unfocused = new LearnerLearningPlanApi.Block(block.id(), block.kind(), null, block.title(),
                block.startDate(), block.endDate(), null, block.atomicGoalIds(), null, true);
        var saved = plans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(
                0L, "Physik", List.of(unfocused)), day);
        assertThat(saved.blocks()).containsExactly(unfocused);
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, PHYSICS).orElseThrow();
        row.setBlocksJson(json.writeValueAsString(List.of(block)));
        planRepository.saveAndFlush(row);
    }

    private String stored(String id) {
        return planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, PHYSICS).orElseThrow().getBlocksJson();
    }

    private void creditPrerequisites(String id, Move move, boolean knowsMean) {
        var before = new LinkedHashSet<String>();
        var pending = new ArrayDeque<>(List.of(move.next()));
        while (!pending.isEmpty()) {
            var goal = catalog.getGoalDefinition(pending.removeFirst());
            assertThat(goal).isNotNull();
            assertThat(goal.getContains()).isNullOrEmpty();
            if (goal.getRequires() == null) continue;
            for (String required : goal.getRequires()) {
                if (before.add(required)) pending.addLast(required);
            }
        }
        assertThat(before).contains(move.done(), MEAN).doesNotContain(move.next());
        before.add(CART);
        if (!knowsMean) before.remove(MEAN);
        var owner = learnerRepository.findById(id).orElseThrow();
        masteries.saveAllAndFlush(before.stream().map(goal -> new Mastery(owner, goal, 1.0)).toList());
    }

    private String createLearner(Move move) throws Exception {
        Learner learner = learners.createLearner();
        learner.setSelectedCurriculum(ROOT);
        learner.setFollowLearningPlans(true);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, Map.of("selected", true, "filterId", move.land(),
                "stage", move.lowerOnly() ? "SekI" : "CrossStage"));
        if (!move.lowerOnly()) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        config.put(PHYSICS, move.lowerOnly() ? Map.of("selected", true) : Map.of("selected", true, "filterId", "GK"));
        config.put("__skillpilotPersonalizationFlow",
                Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(json.writeValueAsString(config));
        learnerRepository.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }
}
