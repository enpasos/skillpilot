package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.api.CompletionAssessmentStart;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LevelCompletionResponse;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.LearnerLearningPlanService;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * An existing learner of one of the 171 combinations on the first read after the course default of 4 December 2026
 * (decided under the Product Owner's standing approval): Mathematics in Hesse, upper stage, no stored course. Before,
 * the backend read no course, found no view and delivered the catalog with its clusters as units; now it reads both
 * courses and delivers the merged Hessian view, as for a stored {@code ALL}.
 *
 * <p>The state is written on the catalog through the real write paths while the stored Personal Curriculum names no
 * stage, which the backend reads exactly as it read the upper stage without a course before (no view, the catalog);
 * then the stage is stored directly, so the state meets the new reading on its first read. The digest of a running
 * completion route hashes the stored Personal Curriculum, which in reality never changed, so the test carries that
 * digest along with the stored stage.
 *
 * <p>Required: a read does not write, an active goal stays active, a plan keeps its goals or is shown as outdated by
 * the existing rule. That holds for a stored focus on a catalog cluster the view shows, a plan captured on catalog
 * clusters (kept, shown as outdated), mastery of goals the view does not carry (kept, no longer counted in the view),
 * and an ordinary goal or an exam in progress that the view carries. Three cases do not hold and are open points,
 * reported and not decided; their tests assert what happens today, so a change that makes them safe changes them: a
 * goal or an exam in progress that the view does not carry, a direct assessment of such an exam, and a stored focus on a
 * cluster the view does not show. The coach reads write nothing in every case; the first Cockpit read clears the active
 * goal (and pauses the direct assessment's route) or replaces the focus by the subject's default, by the existing rules
 * for a learner whose curriculum no longer holds the goal or the focus. Summed over the 171 combinations, 12,531 atomic
 * catalog targets (4,495 of them tasks) are not in the view and 1,614 catalog units are no focus there (measured on
 * 4 December 2026; in Latin none).
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:course-default-existing;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
class ClaudeV1CourseDefaultLearnerIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String MERGED_VIEW = "merged:de-he-gym-sekii-math-lk+de-he-gym-sekii-math-gk";
    /** A catalog cluster with five places that the view still shows, though no longer as a unit. */
    private static final String CLUSTER_SHOWN = "2d055630-0655-4b23-ad2b-972fbb0d05cd";
    /** A catalog cluster of the lower stage that the upper-stage view does not show ("Achsenspiegelungen ..."). */
    private static final String CLUSTER_NOT_SHOWN = "1335dff9-db1e-5dd6-aa55-3938b6d3b0ec";
    /** An ordinary goal of the catalog that the view does not carry. */
    private static final String GOAL_NOT_SHOWN = "0190e463-51a7-4860-9b35-d875530a85ba";
    /** An exam of the catalog that the view does not carry ("Prüfungsaufgabe: Wurzelfunktionen graphisch untersuchen"). */
    private static final String EXAM_NOT_SHOWN = "0220bbbc-c51f-5f7c-92e6-9ea2598baf74";
    /** The Mathematics root, a goal and an exam that the catalog and the view both carry. */
    private static final String MATH_ROOT = "c01b1ce9-a667-4a46-b251-ec33ae602b15";
    private static final String GOAL_SHOWN = "f3167cab-bb23-4bb9-8a27-22e3c5015d44";
    private static final String EXAM_SHOWN = "03b00864-7001-5c6a-875b-dc269b3484d9";

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired LearnerService learnerService;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    /** The learner now reads as a stored ALL: the merged view instead of the catalog, nothing else of the scope. */
    @Test
    void theFirstReadDeliversTheViewOfAStoredAll() throws Exception {
        catalogEra();
        courseDefault();
        Object projection = projection(learners.findById(learnerId).orElseThrow().getPersonalCurriculum());
        Object all = projection(personalCurriculum(true, "ALL"));
        assertThat((Set<String>) invoke(projection, "compositionViewIds")).containsExactly(MERGED_VIEW)
                .isEqualTo(invoke(all, "compositionViewIds"));
        assertThat((Set<String>) invoke(projection, "catalogUnitLandscapeIds")).isEmpty();
        assertThat((Set<String>) invoke(projection, "targetGoalIds")).isEqualTo(invoke(all, "targetGoalIds"));
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        System.out.println("Course default: cluster shown " + visible.containsKey(CLUSTER_SHOWN) + ", cluster not shown "
                + visible.containsKey(CLUSTER_NOT_SHOWN) + ", goal " + visible.containsKey(GOAL_NOT_SHOWN) + ", exam "
                + visible.containsKey(EXAM_NOT_SHOWN));
        assertThat(visible).containsKeys(CLUSTER_SHOWN, GOAL_SHOWN, EXAM_SHOWN, MATH_ROOT)
                .doesNotContainKeys(CLUSTER_NOT_SHOWN, GOAL_NOT_SHOWN, EXAM_NOT_SHOWN);
        assertThat((Set<String>) invoke(projection, "targetGoalIds")).contains(GOAL_SHOWN, EXAM_SHOWN);
        Object catalog = projection(personalCurriculum(false, null));
        assertThat((Map<String, LearningGoal>) invoke(catalog, "visibleGoals"))
                .containsKeys(CLUSTER_SHOWN, CLUSTER_NOT_SHOWN, GOAL_SHOWN, EXAM_SHOWN, GOAL_NOT_SHOWN, EXAM_NOT_SHOWN, MATH_ROOT);
    }

    /** A stored focus on a catalog cluster that the view shows, though no longer as a unit: it stays, no read writes. */
    @Test
    void aStoredFocusOnAClusterTheViewShowsStays() throws Exception {
        catalogEra();
        learnerService.setPlannedGoals(learnerId, Set.of(CLUSTER_SHOWN));
        List<String> catalogFrontier = settle();
        Reads reads = readAfterTheCourseDefault();
        System.out.println("Focus " + CLUSTER_SHOWN + ": catalog frontier " + catalogFrontier.size() + ", view frontier "
                + frontierIds(reads.coach()).size() + ", read as " + effectiveFocus());
        assertThat(reads.afterCoach()).isEqualTo(reads.before());
        assertThat(reads.after()).isEqualTo(reads.before());
        assertThat(reads.after().focus()).containsExactly(CLUSTER_SHOWN);
        assertThat(effectiveFocus()).containsExactly(CLUSTER_SHOWN);
    }

    /**
     * Open point of 4 December 2026 (not safe, reported, not decided): a stored focus on a catalog cluster that the view
     * does not show. The coach read writes nothing and reads the subject's default focus; the first Cockpit read deletes
     * the stored focus and stores the default (the existing rule for a focus that selects nothing,
     * {@code ensurePersistedDefaultProjectedFocus}). A change that keeps it stored changes this test.
     */
    @Test
    void openPointAStoredFocusOnAClusterTheViewDoesNotShowIsReplacedByTheDefault() throws Exception {
        catalogEra();
        learnerService.setPlannedGoals(learnerId, Set.of(CLUSTER_NOT_SHOWN));
        settle();
        Reads reads = readAfterTheCourseDefault();
        assertThat(reads.before().focus()).containsExactly(CLUSTER_NOT_SHOWN);
        assertThat(reads.afterCoach()).as("the coach read").isEqualTo(reads.before());
        assertThat(frontierIds(reads.coach())).isNotEmpty();
        assertThat(reads.after().focus()).as("after the Cockpit read").containsExactly(MATH_ROOT);
        assertThat(reads.after().revision()).isEqualTo(reads.before().revision() + 1);
        assertThat(reads.after().withFocusAndRevisionOf(reads.before())).isEqualTo(reads.before());
    }

    /**
     * A plan with one block captured on a catalog cluster the view shows and one on a cluster it does not show: the plan
     * keeps its stored blocks with every captured goal and is shown as outdated by the existing rule (issue #205), each
     * block on its own as well; no read writes.
     */
    @Test
    void aPlanCapturedOnCatalogClustersKeepsItsBlocksAndShowsAsOutdated() throws Exception {
        catalogEra();
        List<String> capturedNotShown = select(CLUSTER_NOT_SHOWN);
        List<String> capturedShown = select(CLUSTER_SHOWN);
        assertThat(capturedNotShown).isNotEmpty();
        assertThat(capturedShown).isNotEmpty();
        var captured = learningPlans.upsert(learnerId, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Katalog",
                List.of(block("shown", CLUSTER_SHOWN, monday(), capturedShown),
                        block("not-shown", CLUSTER_NOT_SHOWN, monday().plusWeeks(1), capturedNotShown))), today());
        assertThat(captured.stale()).isFalse();
        settle();
        Reads reads = readAfterTheCourseDefault();
        var plan = learningPlans.getPlan(learnerId, MATHEMATICS, today());
        System.out.println("Plan: stale " + plan.stale() + ", blocks " + plan.blocks().stream()
                .map(block -> block.id() + "=" + block.atomicGoalIds().size()).toList());
        assertThat(reads.afterCoach()).isEqualTo(reads.before());
        assertThat(reads.after()).isEqualTo(reads.before());
        assertThat(snapshot()).as("after the plan read").isEqualTo(reads.before());
        assertThat(plan.blocks().stream().map(LearnerLearningPlanApi.Block::atomicGoalIds).toList())
                .isEqualTo(captured.blocks().stream().map(LearnerLearningPlanApi.Block::atomicGoalIds).toList());
        assertThat(plan.stale()).as("outdated by the existing rule").isTrue();
        // Each stored block as continuation and handoff check it: neither holds alone, also the one on the shown cluster.
        var stored = mapper.readValue(planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, MATHEMATICS)
                .orElseThrow().getBlocksJson(), LearnerLearningPlanApi.Block[].class);
        Map<String, Boolean> compatible = new LinkedHashMap<>();
        for (var block : stored) {
            compatible.put(block.id(), learnerService.isLearningPlanCompatible(learnerId, ROOT, MATHEMATICS, List.of(block)));
        }
        System.out.println("Plan blocks compatible one by one: " + compatible);
        assertThat(compatible).containsExactly(Map.entry("shown", false), Map.entry("not-shown", false));
    }

    /** Mastery of goals the view does not carry stays stored, and no read writes. */
    @Test
    void masteryOfGoalsTheViewDoesNotCarryStaysStored() throws Exception {
        catalogEra();
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(List.of(new Mastery(learner, GOAL_NOT_SHOWN, 1.0), new Mastery(learner, EXAM_NOT_SHOWN, 1.0)));
        settle();
        Reads reads = readAfterTheCourseDefault();
        assertThat(reads.afterCoach()).isEqualTo(reads.before());
        assertThat(reads.after()).isEqualTo(reads.before());
        assertThat(reads.after().mastery()).containsEntry(GOAL_NOT_SHOWN, 1.0).containsEntry(EXAM_NOT_SHOWN, 1.0);
    }

    /** An ordinary goal in progress that the view carries stays active, and no read writes. */
    @Test
    void anOrdinaryGoalInProgressThatTheViewCarriesStaysActive() throws Exception {
        assertStaysActive(GOAL_SHOWN);
    }

    /** An exam in progress, started in chat as an ordinary goal, that the view carries stays active. */
    @Test
    void anExamInProgressThatTheViewCarriesStaysActive() throws Exception {
        assertStaysActive(EXAM_SHOWN);
    }

    /**
     * Open point of 4 December 2026 (not safe, reported, not decided): an ordinary goal in progress that the view does not
     * carry. The coach read writes nothing but shows no active goal; the first Cockpit read clears it (the existing rule
     * for an active goal outside the learner's view, {@code ACTIVE_GOAL_CLEARED_INVALID_VIEW}). Its mastery is untouched.
     */
    @Test
    void openPointAnOrdinaryGoalInProgressThatTheViewDoesNotCarryIsCleared() throws Exception {
        assertClearedByTheFirstCockpitRead(GOAL_NOT_SHOWN);
    }

    /** Open point of 4 December 2026, as above: an exam in progress, started in chat, that the view does not carry. */
    @Test
    void openPointAnExamInProgressThatTheViewDoesNotCarryIsCleared() throws Exception {
        assertClearedByTheFirstCockpitRead(EXAM_NOT_SHOWN);
    }

    /**
     * Open point of 4 December 2026 (not safe, reported, not decided): a direct assessment of an exam that the view does
     * not carry, started under the automatic completion of the Personal Curriculum. The binding no longer holds (the
     * compiled scope of the view has no such assessment), so the coach shows no active goal and the first Cockpit read
     * clears it and pauses the route ({@code ACTIVE_GOAL_CLEARED_ASSESSMENT_BINDING}).
     */
    @Test
    void openPointADirectAssessmentOfAnExamThatTheViewDoesNotCarryIsCleared() throws Exception {
        catalogEra();
        Learner stored = learners.findById(learnerId).orElseThrow();
        stored.setFollowLearningPlans(false);
        stored.setUseAssessmentShortcuts(false);
        learners.saveAndFlush(stored);
        var offered = learnerService.getLearnerState(learnerId).levelCompletion();
        assertThat(offered).isNotNull();
        assertThat(offered.profileOptions()).extracting(LevelCompletionResponse.ProfileOption::profileId)
                .containsExactly("automatic:personal-curriculum");
        assertThat(offered.profileOptions().getFirst().assessments()).anySatisfy(assessment -> {
            assertThat(assessment.goalId()).isEqualTo(EXAM_NOT_SHOWN);
            assertThat(assessment.startAvailable()).isTrue();
        });
        long version = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start",
                new CompletionAssessmentStart("automatic:personal-curriculum", EXAM_NOT_SHOWN, version))).learningSessionId();
        authenticate();
        confirmPendingContract();
        assertThat(activeId(context())).isEqualTo(EXAM_NOT_SHOWN);
        learnerService.getLearnerState(learnerId);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).as("on the catalog").isEqualTo(EXAM_NOT_SHOWN);

        courseDefault();
        Snapshot before = snapshot();
        JsonNode coach = context();
        Snapshot afterCoach = snapshot();
        learnerService.getLearnerState(learnerId);
        Snapshot after = snapshot();
        assertThat(mapper.readTree(before.completionWorkflow()).path("directAssessment").path("goalId").asText()).isEqualTo(EXAM_NOT_SHOWN);
        assertThat(activeId(coach)).as("the coach read shows no active goal").isEmpty();
        assertThat(afterCoach).as("the coach read").isEqualTo(before);
        assertThat(after.activeGoalId()).as("after the Cockpit read").isNull();
        assertThat(after.learningState()).isEqualTo(LearningState.FRONTIER);
        JsonNode route = mapper.readTree(after.completionWorkflow());
        assertThat(route.path("navigationIntent").asText()).isEqualTo("paused");
        assertThat(route.path("directAssessment").isNull()).isTrue();
        assertThat(after.revision()).isEqualTo(before.revision() + 1);
        assertThat(after.mastery()).isEqualTo(before.mastery());
    }

    private void assertStaysActive(String goalId) throws Exception {
        Reads reads = inProgress(goalId);
        assertThat(activeId(reads.coach())).as("a coach read").isEqualTo(goalId);
        assertThat(reads.afterCoach()).isEqualTo(reads.before());
        assertThat(reads.after()).as("a Cockpit read").isEqualTo(reads.before());
    }

    private void assertClearedByTheFirstCockpitRead(String goalId) throws Exception {
        Reads reads = inProgress(goalId);
        assertThat(reads.before().activeGoalId()).isEqualTo(goalId);
        assertThat(activeId(reads.coach())).as("the coach read shows no active goal").isEmpty();
        assertThat(reads.afterCoach()).as("the coach read").isEqualTo(reads.before());
        assertThat(reads.after().activeGoalId()).as("after the Cockpit read").isNull();
        assertThat(reads.after().learningState()).isEqualTo(LearningState.FRONTIER);
        assertThat(reads.after().revision()).isEqualTo(reads.before().revision() + 1);
        assertThat(reads.after().focus()).isEqualTo(reads.before().focus());
        assertThat(reads.after().mastery()).isEqualTo(reads.before().mastery());
    }

    /** A goal in progress, as the coach starts it: active and in teaching, the focus the subject root. */
    private Reads inProgress(String goalId) throws Exception {
        catalogEra();
        learnerService.setPlannedGoals(learnerId, Set.of(MATH_ROOT));
        Learner learner = learners.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(goalId);
        learner.setLearningState(LearningState.TEACHING);
        learners.saveAndFlush(learner);
        settle();
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).as("in progress on the catalog").isEqualTo(goalId);
        return readAfterTheCourseDefault();
    }

    /** The reads of an existing learner on the catalog before the change, so that their own writes lie behind; the frontier. */
    private List<String> settle() throws Exception {
        learnerService.getLearnerState(learnerId);
        newChat();
        return frontierIds(context());
    }

    /** The stage stored, then the first reads: a coach read in a new chat, a Cockpit read and a second coach read. */
    private Reads readAfterTheCourseDefault() throws Exception {
        courseDefault();
        Snapshot before = snapshot();
        newChat();
        JsonNode coach = context();
        Snapshot afterCoach = snapshot();
        learnerService.getLearnerState(learnerId);
        context();
        return new Reads(before, coach, afterCoach, snapshot());
    }

    record Reads(Snapshot before, JsonNode coach, Snapshot afterCoach, Snapshot after) {
    }

    /** What a read must leave as it is. */
    record Snapshot(long revision, String activeGoalId, LearningState learningState, String personalCurriculum,
            List<String> focus, String completionWorkflow, List<String> plans, Map<String, Double> mastery) {
        Snapshot withFocusAndRevisionOf(Snapshot other) {
            return new Snapshot(other.revision(), activeGoalId, learningState, personalCurriculum, other.focus(),
                    completionWorkflow, plans, mastery);
        }
    }

    private Snapshot snapshot() {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Map<String, Double> mastery = new TreeMap<>();
        masteries.findByLearner_SkillpilotId(learnerId).forEach(row -> mastery.put(row.getGoalKey(), row.getValue()));
        List<String> plans = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, MATHEMATICS).stream()
                .map(plan -> plan.getRevision() + ":" + plan.getCurriculumId() + ":" + plan.getBlocksJson()).toList();
        return new Snapshot(learner.getCoachStateRevision(), learner.getActiveGoalId(), learner.getLearningState(),
                learner.getPersonalCurriculum(), plannedGoals.findByLearner_SkillpilotId(learnerId).stream()
                        .map(PlannedGoal::getGoalId).sorted().toList(), learner.getCompletionWorkflow(), plans, mastery);
    }

    /** A learner of Mathematics in Hesse whose stored Personal Curriculum the backend reads as the catalog. */
    private void catalogEra() throws Exception {
        learnerId = "course-default-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setPersonalCurriculum(personalCurriculum(false, null));
        learners.saveAndFlush(learner);
        Object projection = projection(learner.getPersonalCurriculum());
        assertThat((Set<String>) invoke(projection, "compositionViewIds")).as("the catalog era").isEmpty();
        assertThat((Set<String>) invoke(projection, "catalogUnitLandscapeIds")).containsExactly(MATHEMATICS);
    }

    /** Stores the stage the learner had all along; the completion route keeps the digest of the stored curriculum. */
    private void courseDefault() throws Exception {
        Learner learner = learners.findById(learnerId).orElseThrow();
        String before = learner.getPersonalCurriculum();
        learner.setPersonalCurriculum(personalCurriculum(true, null));
        if (learner.getCompletionWorkflow() != null) {
            ObjectNode workflow = (ObjectNode) mapper.readTree(learner.getCompletionWorkflow());
            assertThat(workflow.path("personalCurriculumDigest").asText()).isEqualTo(digest(learner.getSelectedCurriculum(), before));
            workflow.put("personalCurriculumDigest", digest(learner.getSelectedCurriculum(), learner.getPersonalCurriculum()));
            learner.setCompletionWorkflow(mapper.writeValueAsString(workflow));
        }
        learners.saveAndFlush(learner);
    }

    private String personalCurriculum(boolean upperStage, String course) throws Exception {
        Map<String, Object> config = new LinkedHashMap<>();
        Map<String, Object> root = new LinkedHashMap<>(Map.of("selected", true, "filterId", "DE-HE"));
        if (upperStage) root.put("stage", "SekII");
        config.put(ROOT, root);
        Map<String, Object> subject = new LinkedHashMap<>(Map.of("selected", true));
        if (course != null) subject.put("filterId", course);
        config.put(MATHEMATICS, subject);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        return mapper.writeValueAsString(config);
    }

    private static String digest(String curriculumId, String personalCurriculum) throws Exception {
        byte[] input = (curriculumId + "\n" + personalCurriculum).getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(input));
    }

    private static LocalDate today() {
        return LocalDate.now(ZoneId.of("Europe/Berlin"));
    }

    private static LocalDate monday() {
        return today().with(DayOfWeek.MONDAY);
    }

    private List<String> select(String focus) {
        return learnerService.resolveLearningPlanGoalIds(learnerId, MATHEMATICS, List.of(focus));
    }

    private static LearnerLearningPlanApi.Block block(String id, String focus, LocalDate start, List<String> goals) {
        return new LearnerLearningPlanApi.Block(id, "learning", focus, id, start, start.plusDays(6), null, goals, List.of(focus), true);
    }

    private Object projection(String personalCurriculum) {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", ROOT, personalCurriculum);
    }

    /** The focus as the frontier and the coach read it. */
    private List<String> effectiveFocus() {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        Learner learner = learners.findById(learnerId).orElseThrow();
        return ReflectionTestUtils.invokeMethod(target, "resolveEffectiveProjectedFocusIds", learner,
                projection(learner.getPersonalCurriculum()));
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        authenticate();
        confirmPendingContract();
    }

    private void confirmPendingContract() throws Exception {
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private void authenticate() {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
    }

    private JsonNode context() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        var response = tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isFalse();
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private static String activeId(JsonNode context) {
        return context.path("activeGoal").path("id").asText();
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
