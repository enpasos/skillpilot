package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Issue #372: the plan continuation starts the opening of a planned goal's unit first and parks the return to that
 * goal; stored are the opening as the active goal and the goal as the focus. A backup restored into the same learner
 * keeps this unit entry running, with its focus and its parked return, as the read of the learner state keeps it. A
 * focus choice and a changed personalization end the parked return, and with it an opening outside the new focus, as
 * before. Measured as in the issue: Hessian English of the upper stage (a catalog without a view), AutoPilot off, the
 * task {@link #TASK} of the plan open and the subject's opening {@link #OPENING} not passed.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:plan-unit-entry-restore;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
class PlanUnitEntryRestoreIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String ENGLISH = "c8c84073-46ae-57ec-898a-882d08d7a72f";
    /** The opening of English, the subject root's own orientation goal. */
    private static final String OPENING = "8610bd4b-6c16-579e-a741-5f602b3c2ea4";
    /** A task of "Übungen Q1" that the task rule moves into the unit {@link #TASK_UNIT}. */
    private static final String TASK = "e8ee5aa7-0111-585f-a8fd-7b5a3b275db9";
    private static final String TASK_UNIT = "dd148c99-e5a8-5e78-9681-7d560cbc0626";
    /** "Growing up", a unit of English that does not hold the task. */
    private static final String GROWING_UP = "aefe30a8-cb8e-54dc-b1db-da7634f32584";
    private static final String BIOLOGY = "08a43a1b-d97e-522c-9dfa-c950a493364e";

    /** The two plan blocks of the issue whose goal the continuation starts under the goal's own focus. */
    enum Block { WITHOUT_SECTION, TWO_SECTIONS }

    @Autowired LearnerService learnerService;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired ObjectMapper mapper;
    private String learnerId;

    /**
     * The round trip of the issue (caller: backup import). "weiter" starts the opening, the backup is restored into the
     * same learner, and the opening stays active with the focus and the parked return; confirming the opening then
     * returns to the task.
     */
    @ParameterizedTest(name = "{0}")
    @EnumSource(Block.class)
    void aBackupRestoredIntoTheSameLearnerKeepsTheUnitEntryTheContinuationStarted(Block block) throws Exception {
        startUnitEntry(block);
        String parked = learners.findById(learnerId).orElseThrow().getPendingUnitEntry();

        var backup = learnerService.exportLearner(learnerId);
        learnerService.importLearner(learnerId, backup);

        assertUnitEntryRuns();
        assertThat(learners.findById(learnerId).orElseThrow().getPendingUnitEntry()).isEqualTo(parked);
        // The read of the learner state agrees and writes nothing.
        long revision = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        assertThat(learnerService.getLearnerState(learnerId).activeGoal().id()).isEqualTo(OPENING);
        assertThat(learners.findById(learnerId).orElseThrow().getCoachStateRevision()).isEqualTo(revision);
        assertUnitEntryRuns();

        // The parked return still works: the confirmed opening leads to the task.
        learnerService.setMastery(learnerId, new MasteryUpdateRequest(Map.of(OPENING, 1.0), OPENING));
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(TASK);
        assertThat(focusIds()).containsExactly(TASK);
    }

    /**
     * Counter-test (caller: focus write). A focus choice ends the parked return, as it did before the fix: a new focus
     * that does not hold the return ends the opening outside it.
     */
    @Test
    void aFocusChangeThatLeavesOutTheReturnEndsTheUnitEntryAsBefore() throws Exception {
        startUnitEntry(Block.WITHOUT_SECTION);

        learnerService.setPlannedGoals(learnerId, Set.of(GROWING_UP));

        Learner learner = learners.findById(learnerId).orElseThrow();
        assertThat(learner.getActiveGoalId()).isNull();
        assertThat(learner.getPendingUnitEntry()).isNull();
        assertThat(focusIds()).containsExactly(GROWING_UP);
        assertThat(learnerService.getLearnerState(learnerId).activeGoal()).isNull();
    }

    /**
     * Caller: personalization. The parked return is bound to the digest of the Personal Curriculum, so a changed
     * personalization ends it. The shared revalidation, which a personalization write runs before it stores the new
     * Personal Curriculum, therefore ends the opening outside the focus at once, as the next read would, also when the
     * focus still holds the return; with an unchanged Personal Curriculum it keeps the unit entry, as the import does.
     * The Cockpit's write of the Personal Curriculum opens the personalization and ends the unit entry as before.
     */
    @Test
    void aChangedPersonalizationEndsTheUnitEntryAtOnceAndAnUnchangedOneKeepsIt() throws Exception {
        startUnitEntry(Block.WITHOUT_SECTION);
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);

        Learner unchanged = learners.findById(learnerId).orElseThrow();
        ReflectionTestUtils.invokeMethod(target, "revalidatePlannedGoalsForProjectedScope", unchanged,
                storedConfig(unchanged));
        assertThat(unchanged.getActiveGoalId()).isEqualTo(OPENING);

        Learner changed = learners.findById(learnerId).orElseThrow();
        Map<String, Object> withBiology = storedConfig(changed);
        withBiology.put(BIOLOGY, new LinkedHashMap<>(Map.of("selected", true)));
        ReflectionTestUtils.invokeMethod(target, "revalidatePlannedGoalsForProjectedScope", changed, withBiology);
        assertThat(focusIds()).as("the focus still holds the return").containsExactly(TASK);
        assertThat(changed.getActiveGoalId()).isNull();

        // Nothing of the two revalidations above was stored; the Cockpit's write ends the unit entry.
        assertUnitEntryRuns();
        Map<String, Object> cockpit = storedConfig(learners.findById(learnerId).orElseThrow());
        cockpit.remove("__skillpilotPersonalizationFlow");
        cockpit.put(BIOLOGY, new LinkedHashMap<>(Map.of("selected", true)));
        learnerService.setPersonalCurriculum(learnerId, cockpit, null, null);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
    }

    /** A learner of Hessian English who follows plans, a plan with the task in the given block, and "weiter". */
    private void startUnitEntry(Block block) throws Exception {
        createLearner();
        credit(Set.of(TASK));
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        var planBlock = switch (block) {
            case WITHOUT_SECTION -> new LearnerLearningPlanApi.Block("task", "learning", null, "Aufgabe", monday,
                    monday.plusDays(6), null, List.of(TASK), null, true);
            case TWO_SECTIONS -> new LearnerLearningPlanApi.Block("two", "learning", TASK_UNIT, "Zwei Abschnitte", monday,
                    monday.plusDays(6), null, List.of(TASK), List.of(TASK_UNIT, GROWING_UP), true);
        };
        learningPlans.upsert(learnerId, ENGLISH,
                new LearnerLearningPlanApi.UpsertRequest(0L, "Q1", List.of(planBlock)), today);
        // The explicit continuation ("weiter" in chat) starts the task's required opening under the task's own focus.
        var continued = learningPlans.resumeExplicitly(learnerId, new LearnerLearningPlanApi.ReconcileRequest(today));
        assertThat(continued.changed()).isTrue();
        assertThat(continued.state().activeGoal().id()).isEqualTo(OPENING);
        assertUnitEntryRuns();
    }

    /** Stored: the opening as the active goal, the task as the focus and the parked return to the task. */
    private void assertUnitEntryRuns() throws Exception {
        Learner learner = learners.findById(learnerId).orElseThrow();
        assertThat(learner.getActiveGoalId()).isEqualTo(OPENING);
        assertThat(focusIds()).containsExactly(TASK);
        assertThat(learner.getPendingUnitEntry()).isNotNull();
        var parked = mapper.readTree(learner.getPendingUnitEntry());
        assertThat(parked.path("targetGoalId").asText()).isEqualTo(TASK);
        assertThat(parked.path("openingGoalId").asText()).isEqualTo(OPENING);
    }

    private void createLearner() throws Exception {
        learnerId = "plan-unit-entry-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setFollowLearningPlans(true);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "filterId", "DE-HE", "stage", "SekII")));
        config.put(ENGLISH, new LinkedHashMap<>(Map.of("selected", true)));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> storedConfig(Learner learner) throws Exception {
        return new LinkedHashMap<>(mapper.readValue(learner.getPersonalCurriculum(), Map.class));
    }

    /** Passes every goal the given goals require, directly or transitively, outside them, except the opening. */
    private void credit(Set<String> goals) {
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> before = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(goals);
        Set<String> seen = new HashSet<>();
        while (!pending.isEmpty()) {
            LearningGoal goal = structural.get(pending.removeLast());
            if (goal == null || goal.getRequires() == null || !seen.add(goal.getId())) continue;
            for (String required : goal.getRequires()) {
                for (String atom : atoms(required, structural)) {
                    if (!goals.contains(atom) && before.add(atom)) pending.add(atom);
                }
            }
        }
        // The task requires the subject's opening too; it stays open, as in the issue.
        assertThat(before).contains(OPENING);
        before.remove(OPENING);
        Learner learner = learners.findById(learnerId).orElseThrow();
        List<Mastery> credited = new ArrayList<>();
        for (String id : before) {
            LearningGoal goal = visible.get(id);
            if (goal != null && !"cluster".equals(goal.getType())) credited.add(new Mastery(learner, id, 1.0));
        }
        masteries.saveAllAndFlush(credited);
    }

    private static Set<String> atoms(String id, Map<String, LearningGoal> goals) {
        Set<String> result = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(id));
        Set<String> seen = new HashSet<>();
        while (!pending.isEmpty()) {
            String current = pending.removeLast();
            if (!seen.add(current)) continue;
            LearningGoal goal = goals.get(current);
            if (goal == null || goal.getContains() == null || goal.getContains().isEmpty()) result.add(current);
            else pending.addAll(goal.getContains());
        }
        return result;
    }

    private Object projection() {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(),
                learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private List<String> focusIds() {
        return plannedGoals.findByLearner_SkillpilotId(learnerId).stream().map(PlannedGoal::getGoalId).toList();
    }
}
