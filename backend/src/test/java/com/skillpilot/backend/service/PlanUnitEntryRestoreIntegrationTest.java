package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.api.PersonalizationPlan;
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
import java.util.function.Consumer;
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
 * focus choice ends the parked return, and with it the opening outside the new focus, as before. The parked return is
 * bound to the digest of the stored text of the Personal Curriculum, so a personalization write keeps it exactly when
 * the text it stores is unchanged, as the next read judges it. Measured as in the issue: Hessian English of the upper
 * stage (a catalog without a view), AutoPilot off, the task {@link #TASK} of the plan open and the subject's opening
 * {@link #OPENING} not passed. The subject holds a saved scope choice, so that a Cockpit write of the Personal
 * Curriculum keeps the personalization complete ({@code SubjectExtensionScope}).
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

    /** A new focus without the return, and the same focus as before. */
    enum Focus {
        OTHER_UNIT(GROWING_UP), SAME_TASK(TASK);

        final String goalId;

        Focus(String goalId) {
            this.goalId = goalId;
        }
    }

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
        assertReadAgrees(OPENING);
        assertUnitEntryRuns();
        assertParkedReturnLeadsToTheTask();
    }

    /**
     * Counter-test (caller: focus write). A focus choice ends the parked return, as it did before the fix, and with it
     * the opening outside the new focus: a focus without the return, and also the same focus on the task again.
     */
    @ParameterizedTest(name = "{0}")
    @EnumSource(Focus.class)
    void aFocusChoiceEndsTheUnitEntryAsBefore(Focus focus) throws Exception {
        startUnitEntry(Block.WITHOUT_SECTION);

        learnerService.setPlannedGoals(learnerId, Set.of(focus.goalId));

        Learner learner = learners.findById(learnerId).orElseThrow();
        assertThat(learner.getActiveGoalId()).isNull();
        assertThat(learner.getPendingUnitEntry()).isNull();
        assertThat(focusIds()).containsExactly(focus.goalId);
        assertReadAgrees(null);
    }

    /**
     * Caller: personalization, through the Cockpit's write of the Personal Curriculum. An unchanged personalization
     * stores the same text, so the parked return keeps its digest and the unit entry runs on, as the read finds it.
     */
    @Test
    void anUnchangedPersonalizationSavedInTheCockpitKeepsTheUnitEntry() throws Exception {
        startUnitEntry(Block.WITHOUT_SECTION);
        String before = storedText();

        assertThat(saveInCockpit(config -> { })).as("the Cockpit stores the same text").isEqualTo(before);

        assertUnitEntryRuns();
        assertReadAgrees(OPENING);
        assertParkedReturnLeadsToTheTask();
    }

    /**
     * Regression test of the review: the same personalization in another stored text (here the server-managed flow
     * state first, which the Cockpit write puts last) gives another digest. The read then no longer finds the parked
     * return, so the write ends the opening outside the focus at once, and the read agrees and writes nothing.
     */
    @Test
    void theSamePersonalizationInAnotherStoredTextEndsTheUnitEntryAtOnceAsTheReadDoes() throws Exception {
        startUnitEntry(Block.WITHOUT_SECTION, true);
        String before = storedText();

        String after = saveInCockpit(config -> { });

        assertThat(after).as("another stored text").isNotEqualTo(before);
        assertThat(mapper.readValue(after, Map.class)).as("the same personalization")
                .isEqualTo(mapper.readValue(before, Map.class));
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        assertThat(focusIds()).containsExactly(TASK);
        assertReadAgrees(null);
    }

    /**
     * Caller: personalization, through the Cockpit's write. A changed personalization changes the digest, so the write
     * ends the opening outside the focus at once, also when the focus still holds the return.
     */
    @Test
    void aChangedPersonalizationEndsTheUnitEntryAtOnce() throws Exception {
        startUnitEntry(Block.WITHOUT_SECTION);

        saveInCockpit(config -> config.put(BIOLOGY, new LinkedHashMap<>(Map.of("selected", true))));

        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        assertThat(focusIds()).as("the focus still holds the return").containsExactly(TASK);
        assertReadAgrees(null);
    }

    private void startUnitEntry(Block block) throws Exception {
        startUnitEntry(block, false);
    }

    /**
     * A learner of Hessian English who follows plans, a plan with the task in the given block, and "weiter". With
     * {@code flowFirst} the stored text holds the server-managed flow state first, else last, as the service writes it.
     */
    private void startUnitEntry(Block block, boolean flowFirst) throws Exception {
        createLearner(flowFirst);
        assertThat(learnerService.getPersonalizationPlan(learnerId).stage())
                .isEqualTo(PersonalizationPlan.Stage.COMPLETE);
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

    /** Confirming the opening leads through the parked return to the task. */
    private void assertParkedReturnLeadsToTheTask() {
        learnerService.setMastery(learnerId, new MasteryUpdateRequest(Map.of(OPENING, 1.0), OPENING));
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(TASK);
        assertThat(focusIds()).containsExactly(TASK);
    }

    /** The read of the learner state shows the given active goal and writes nothing. */
    private void assertReadAgrees(String activeGoalId) {
        long revision = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        var active = learnerService.getLearnerState(learnerId).activeGoal();
        assertThat(active == null ? null : active.id()).as("the read").isEqualTo(activeGoalId);
        assertThat(learners.findById(learnerId).orElseThrow().getCoachStateRevision()).isEqualTo(revision);
    }

    /**
     * The Cockpit's write of the Personal Curriculum, as {@code CourseTaskScopeIntegrationTest#changeCourse} does it: the
     * stored config without the server-managed flow state, changed by {@code change}. Returns the stored text.
     */
    private String saveInCockpit(Consumer<Map<String, Object>> change) throws Exception {
        Map<String, Object> config = storedConfig(learners.findById(learnerId).orElseThrow());
        config.remove(CurriculumPersonalizationPlanner.FLOW_STATE_CONFIG_KEY);
        change.accept(config);
        learnerService.setPersonalCurriculum(learnerId, config, null, null);
        assertThat(learnerService.getPersonalizationPlan(learnerId).stage()).as("the personalization stays complete")
                .isEqualTo(PersonalizationPlan.Stage.COMPLETE);
        return storedText();
    }

    private void createLearner(boolean flowFirst) throws Exception {
        learnerId = "plan-unit-entry-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setFollowLearningPlans(true);
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("selected", true);
        root.put("filterId", "DE-HE");
        root.put("stage", "SekII");
        Map<String, Object> english = new LinkedHashMap<>();
        english.put("selected", true);
        english.put(SubjectExtensionScope.KEY, SubjectExtensionScope.storedValue(SubjectExtensionScope.MAXIMUM));
        Map<String, Object> flow = new LinkedHashMap<>();
        flow.put("rootLandscapeId", ROOT);
        flow.put("completedOptionIds", List.of());
        flow.put("migrationCompleted", true);
        Map<String, Object> config = new LinkedHashMap<>();
        if (flowFirst) config.put(CurriculumPersonalizationPlanner.FLOW_STATE_CONFIG_KEY, flow);
        config.put(ROOT, root);
        config.put(ENGLISH, english);
        if (!flowFirst) config.put(CurriculumPersonalizationPlanner.FLOW_STATE_CONFIG_KEY, flow);
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
    }

    private String storedText() {
        return learners.findById(learnerId).orElseThrow().getPersonalCurriculum();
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
