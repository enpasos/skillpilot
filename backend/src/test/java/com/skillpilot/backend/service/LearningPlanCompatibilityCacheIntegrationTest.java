package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LevelCompletionActionRequest;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.mcp.ClaudeV1McpContractAdapter;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Issue #212, point 2: one call of the coach asks for the compatibility of a stored plan many times. Within one
 * transaction the answer is reused for exactly the same inputs ({@code LearnerService.PlanCompatibilityKey}). These
 * tests show that a write in the same transaction that changes an input never leaves a stale answer, that a write on
 * something that is no input leaves the answer as a new check gives it, and that the public coach calls answer the
 * same with and without the reuse.
 */
@SpringBootTest(properties = {
        "skillpilot.completion.unit-assessment-pilot-enabled=true",
        ClaudeV1TestProperties.ENABLED, ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET, ClaudeV1TestProperties.BETA_DISABLED,
        "spring.datasource.url=jdbc:h2:mem:plan-compatibility-cache;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
class LearningPlanCompatibilityCacheIntegrationTest {
    private static final String PROFILE = "automatic:personal-curriculum";
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATH = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String PREPARATION = "3016ec37-1c2e-47db-83f5-e767923bc97e";
    /** The catalog cluster "Übungen Q2" and two of its tasks that both courses offer. */
    private static final String EXERCISES_Q2 = "9dd7c596-a751-523c-acba-916f73e900a5";
    private static final List<String> SHARED_Q2_TASKS = List.of("82feb329-c3bc-58ba-a5b0-6ccdf226dbeb",
            "b15f3e47-6051-5382-aa86-1e4f09e245d5");
    /**
     * "Q2-Klausuraufgaben Physik selbstständig lösen" (GK, LK), a task of "Übungen Q2" that requires Leistungskurs goals:
     * the course rule takes it out of the Grundkurs. Until #428 (8 December 2026) this test used the two wave tasks
     * eecb0af8 and ab2b9c0f, which the Grundkurs offers since then.
     */
    private static final List<String> LEISTUNGSKURS_Q2_TASKS = List.of("50328a4f-91e8-5c8b-8d61-8f9c98a5cddf");
    /** A goal the catalog does not know. */
    private static final String UNKNOWN_GOAL = "00000000-0000-4000-8000-000000071208";

    @MockitoSpyBean LearnerService learners;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired CompositionViewService compositionViews;
    @Autowired LearnerRepository learnerRepository;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository focus;
    @Autowired LandscapeService landscapes;
    @Autowired PlatformTransactionManager transactionManager;
    @Autowired ObjectMapper mapper;

    private final AtomicInteger checks = new AtomicInteger();
    private final AtomicInteger evaluations = new AtomicInteger();
    private final AtomicLong checkNanos = new AtomicLong();
    private String learnerId;
    private String session;

    @BeforeEach
    void countTheChecks() {
        doAnswer(invocation -> {
            long start = System.nanoTime();
            try {
                return invocation.callRealMethod();
            } finally {
                checkNanos.addAndGet(System.nanoTime() - start);
                checks.incrementAndGet();
            }
        }).when(learners).isLearningPlanCompatible(any(), any(), any(), any());
        doAnswer(invocation -> {
            evaluations.incrementAndGet();
            return invocation.callRealMethod();
        }).when(learners).evaluateLearningPlanCompatibility(any(), any(), any(), any());
    }

    /** The check evaluated anew, past the reuse; package-private, so it is called on the service itself. */
    private boolean evaluated(String learner, String curriculum, String subject, List<LearnerLearningPlanApi.Block> blocks) {
        LearnerService service = AopTestUtils.getUltimateTargetObject(learners);
        return service.evaluateLearningPlanCompatibility(learner, curriculum, subject, blocks);
    }

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void oneTransactionChecksAStoredPlanOnceForTheSameInputsAndAnotherTransactionChecksAgain() throws Exception {
        String learner = learner("GK");
        LocalDate monday = LocalDate.now(ZoneId.of("Europe/Berlin")).with(DayOfWeek.MONDAY);
        save(learner, List.of(block("q2", monday, SHARED_Q2_TASKS)));
        var blocks = storedBlocks(learner);
        // The test profile pins the catalog at start, as production does with the completion system.
        assertThat(landscapes.runtimeGenerationFixed()).isTrue();

        inOneTransaction(() -> {
            reset();
            for (int repeat = 0; repeat < 3; repeat++) {
                assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isTrue();
            }
            // A copy of the same blocks names the same inputs.
            assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, mapper.readValue(
                    mapper.writeValueAsString(blocks), new TypeReference<List<LearnerLearningPlanApi.Block>>() { })))
                    .isTrue();
            assertThat(checks.get()).isEqualTo(4);
            assertThat(evaluations.get()).isEqualTo(1);
            // Other inputs are other checks: another subject, another curriculum of the plan.
            assertThat(learners.isLearningPlanCompatible(learner, ROOT, MATH, blocks)).isFalse();
            assertThat(learners.isLearningPlanCompatible(learner, "another-curriculum", PHYSICS, blocks)).isFalse();
            assertThat(evaluations.get()).isEqualTo(3);
        });
        reset();
        assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isTrue();
        assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isTrue();
        assertThat(evaluations.get()).as("no reuse across transactions").isEqualTo(2);
    }

    @Test
    void aCallerThatChangesItsBlocksAfterACheckDoesNotChangeALaterAnswer() throws Exception {
        String learner = learner("GK");
        LocalDate monday = LocalDate.now(ZoneId.of("Europe/Berlin")).with(DayOfWeek.MONDAY);
        save(learner, List.of(block("q2", monday, SHARED_Q2_TASKS)));
        inOneTransaction(() -> {
            List<String> goals = new ArrayList<>(SHARED_Q2_TASKS);
            List<LearnerLearningPlanApi.Block> blocks = new ArrayList<>(List.of(block("q2", monday, goals)));
            reset();
            assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isTrue();
            // The caller changes the goals of its block and its list of blocks after the check.
            goals.add(UNKNOWN_GOAL);
            assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isFalse()
                    .isEqualTo(evaluated(learner, ROOT, PHYSICS, blocks));
            goals.remove(UNKNOWN_GOAL);
            blocks.add(block("more", monday.plusDays(7), List.of(UNKNOWN_GOAL)));
            assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isFalse()
                    .isEqualTo(evaluated(learner, ROOT, PHYSICS, blocks));
            blocks.removeLast();
            // Back as they were at the first check: the answer kept for them is still the one of that check.
            int before = evaluations.get();
            assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isTrue();
            assertThat(evaluations.get()).isEqualTo(before);
        });
    }

    @Test
    void theReadingWithoutTheCourseRuleOfTasksIsAnotherCheck() throws Exception {
        // A Grundkurs plan as a backup holds it: with the course rule nothing of it is left, so it is not evaluable;
        // the import checks it without the rule (CourseTaskScopeIntegrationTest).
        String learner = learner("GK");
        LocalDate monday = LocalDate.now(ZoneId.of("Europe/Berlin")).with(DayOfWeek.MONDAY);
        save(learner, List.of(block("q2", monday, SHARED_Q2_TASKS)));
        storeBlocks(learner, List.of(block("q2-exam", monday, LEISTUNGSKURS_Q2_TASKS)));
        var blocks = storedBlocks(learner);
        inOneTransaction(() -> {
            reset();
            for (int repeat = 0; repeat < 2; repeat++) {
                assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isFalse();
                assertThat(LearnerService.withoutCourseRuleOfTasks(
                        () -> learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks))).isTrue();
            }
            assertThat(evaluations.get()).as("one check per reading").isEqualTo(2);
            assertThat(evaluated(learner, ROOT, PHYSICS, blocks)).isFalse();
            assertThat(LearnerService.withoutCourseRuleOfTasks(() -> evaluated(learner, ROOT, PHYSICS, blocks))).isTrue();
        });
    }

    @Test
    void aMasteryWriteInTheSameTransactionLeavesTheAnswerThatANewCheckGives() throws Exception {
        String learner = learner("GK");
        LocalDate monday = LocalDate.now(ZoneId.of("Europe/Berlin")).with(DayOfWeek.MONDAY);
        save(learner, List.of(block("q2", monday, SHARED_Q2_TASKS)));
        inOneTransaction(() -> {
            assertThat(check(learner)).isTrue();
            Learner owner = learnerRepository.findById(learner).orElseThrow();
            // Every goal of the plan passed: the plan has no open goal left and still reads as it is.
            for (String goal : SHARED_Q2_TASKS) masteries.saveAndFlush(new Mastery(owner, goal, 1.0));
            assertThat(learners.getPlanningScope(learner, PHYSICS).openAtomicGoalIds())
                    .doesNotContainAnyElementsOf(SHARED_Q2_TASKS);
            int before = evaluations.get();
            assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, storedBlocks(learner))).isTrue();
            assertThat(evaluations.get()).as("results are no input").isEqualTo(before);
            assertThat(check(learner)).isTrue();
        });
    }

    @Test
    void aPlanSavedInTheSameTransactionIsCheckedAnew() throws Exception {
        String learner = learner("GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        save(learner, List.of(block("q2", monday, SHARED_Q2_TASKS)));
        inOneTransaction(() -> {
            assertThat(check(learner)).isTrue();
            // A new revision through the plan service.
            var current = learningPlans.getPlan(learner, PHYSICS, today);
            learningPlans.upsert(learner, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(current.revision(), "Q2",
                    List.of(block("q2", monday, List.of(SHARED_Q2_TASKS.getFirst())))), today);
            assertThat(storedBlocks(learner).getFirst().atomicGoalIds()).containsExactly(SHARED_Q2_TASKS.getFirst());
            assertThat(check(learner)).isTrue();
            // A stored block with a goal the catalog does not know makes the plan outdated at once.
            List<String> unknown = new ArrayList<>(SHARED_Q2_TASKS);
            unknown.add(UUID.randomUUID().toString());
            storeBlocks(learner, List.of(block("q2", monday, unknown)));
            assertThat(check(learner)).isFalse();
            // And the plan as it was reads valid again.
            storeBlocks(learner, List.of(block("q2", monday, SHARED_Q2_TASKS)));
            assertThat(check(learner)).isTrue();
        });
    }

    @Test
    void aChangeOfThePersonalCurriculumInTheSameTransactionIsCheckedAnew() throws Exception {
        String learner = learner("GK");
        LocalDate monday = LocalDate.now(ZoneId.of("Europe/Berlin")).with(DayOfWeek.MONDAY);
        writeSubject(learner, MATH, Map.of("selected", true, "filterId", "GK"));
        save(learner, List.of(block("q2", monday, SHARED_Q2_TASKS)));
        inOneTransaction(() -> {
            assertThat(check(learner)).isTrue();
            // The learner deselects Physics: its plan is history.
            writeSubject(learner, PHYSICS, Map.of("selected", false, "filterId", "GK"));
            assertThat(check(learner)).isFalse();
            writeSubject(learner, PHYSICS, Map.of("selected", true, "filterId", "GK"));
            assertThat(check(learner)).isTrue();
        });
    }

    @Test
    void aChangeOfCourseInTheSameTransactionIsCheckedAnew() throws Exception {
        String learner = courseChangingLearner("LK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        List<String> advanced = goalsOutsideTheGrundkurs(2);
        learningPlans.upsert(learner, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "LK", List.of(
                new LearnerLearningPlanApi.Block("lk", "learning", null, "lk", monday, monday.plusDays(6), null,
                        advanced, null, true))), today);
        inOneTransaction(() -> {
            assertThat(check(learner)).isTrue();
            // The learner's own change of course as the Cockpit saves it: in the Grundkurs every goal of the plan
            // has left the scope, so nothing is left to read and the plan is outdated.
            changeCourse(learner, "GK");
            assertThat(check(learner)).isFalse();
            assertThat(learningPlans.getPlan(learner, PHYSICS, today).stale()).isTrue();
            changeCourse(learner, "LK");
            assertThat(check(learner)).isTrue();
            assertThat(learningPlans.getPlan(learner, PHYSICS, today).stale()).isFalse();
        });
    }

    /**
     * The public calls of issue #212, with and without the reuse: the coach context and the resume with its answer
     * context of a learner who follows a Physics plan with an exam day answer the same.
     */
    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void theCoachContextAndTheResumeAnswerTheSameWithAndWithoutReuse(boolean autoPilot) throws Exception {
        followAPlanWithAnExamDay(autoPilot);
        reset();
        Map<String, Object> context = context();
        assertThat(map(context, "learningPlanToday")).containsEntry("evaluable", true).containsEntry("resumeAvailable", true);
        assertThat(evaluations.get()).as("the context reuses its checks").isPositive().isLessThan(checks.get());
        Map<String, Object> resumed = successful(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, writeArgs("resume", version()));
        String active = learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId();
        assertThat(active).isNotNull();
        Map<String, Object> contextWithReuse = comparable(context);
        Map<String, Object> resumedWithReuse = comparable(resumed);

        // Without reuse: every check is evaluated anew.
        doAnswer(invocation -> {
            checks.incrementAndGet();
            return evaluated(invocation.getArgument(0), invocation.getArgument(1), invocation.getArgument(2),
                    invocation.getArgument(3));
        }).when(learners).isLearningPlanCompatible(any(), any(), any(), any());
        followAPlanWithAnExamDay(autoPilot);
        reset();
        Map<String, Object> contextAnew = context();
        assertThat(evaluations.get()).isEqualTo(checks.get()).isGreaterThan(1);
        Map<String, Object> resumedAnew = successful(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, writeArgs("resume", version()));
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(active);
        assertThat(contextWithReuse).containsKeys("learningPlanToday", "frontier");
        assertThat(resumedWithReuse).isNotEmpty();
        assertThat(comparable(contextAnew)).isEqualTo(contextWithReuse);
        assertThat(comparable(resumedAnew)).isEqualTo(resumedWithReuse);
    }

    /**
     * The measurement of issue #212 (not part of CI): a learner who follows a Physics plan with an exam day on the
     * Hessian E.1 section, as in the tests of issue #205. Per AutoPilot value, three warm coach contexts on one learner
     * and three resumes with their answer context, each on a fresh learner whose context was read once before.
     */
    @Test
    @EnabledIfEnvironmentVariable(named = "SKILLPILOT_I212_MEASURE", matches = "1")
    void measureTheChecksOfOneCoachContextAndOneResume() throws Exception {
        List<String> lines = new ArrayList<>();
        for (boolean autoPilot : List.of(false, true)) {
            followAPlanWithAnExamDay(autoPilot);
            context();
            for (int sample = 0; sample < 3; sample++) {
                reset();
                var context = context();
                assertThat(map(context, "learningPlanToday")).containsEntry("evaluable", true);
                lines.add(sample("coachContext", autoPilot, sample));
            }
            for (int sample = 0; sample < 3; sample++) {
                followAPlanWithAnExamDay(autoPilot);
                assertThat(map(context(), "learningPlanToday")).containsEntry("resumeAvailable", true);
                reset();
                successful(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, writeArgs("resume-" + sample, version()));
                lines.add(sample("resume", autoPilot, sample));
            }
        }
        lines.forEach(line -> System.out.println("I212_MEASURE " + line));
    }

    private void reset() {
        checks.set(0);
        evaluations.set(0);
        checkNanos.set(0);
    }

    private String sample(String call, boolean autoPilot, int sample) {
        return String.format(java.util.Locale.ROOT,
                "call=%s autoPilot=%s sample=%d checks=%d evaluations=%d checkMillis=%.1f",
                call, autoPilot, sample, checks.get(), evaluations.get(), checkNanos.get() / 1_000_000.0);
    }

    /** The answer in this transaction, which must equal a check evaluated anew; also the plan view's reading. */
    private boolean check(String learner) throws Exception {
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learner, PHYSICS).orElseThrow();
        var blocks = storedBlocks(learner);
        boolean reused = learners.isLearningPlanCompatible(learner, row.getCurriculumId(), PHYSICS, blocks);
        assertThat(evaluated(learner, row.getCurriculumId(), PHYSICS, blocks))
                .as("the answer equals a new check").isEqualTo(reused);
        assertThat(learners.isLearningPlanCompatible(learner, row.getCurriculumId(), PHYSICS, blocks)).isEqualTo(reused);
        return reused;
    }

    private interface Step {
        void run() throws Exception;
    }

    /** Runs the step in one transaction, as one call of the coach runs, and rolls it back afterwards. */
    private void inOneTransaction(Step step) {
        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            try {
                step.run();
            } catch (RuntimeException | Error failure) {
                throw failure;
            } catch (Exception failure) {
                throw new IllegalStateException(failure);
            }
            status.setRollbackOnly();
        });
    }

    /** Parts of an answer that differ between two learners with the same history: IDs, revisions, receipts, times. */
    private static final java.util.regex.Pattern VOLATILE = java.util.regex.Pattern.compile(
            "(?i).*(revision|version|requestid|receipt|planid|expires|issued|generated|timestamp|createdat|updatedat"
                    + "|startedat|capturedat|fingerprint|digest|token|nonce).*");

    /** An answer of the coach without the parts that differ between two learners with the same history. */
    @SuppressWarnings("unchecked")
    private Map<String, Object> comparable(Map<String, Object> answer) throws Exception {
        String text = mapper.writeValueAsString(answer).replace(learnerId, "<learner>").replace(session, "<session>");
        return (Map<String, Object>) withoutVolatileParts(mapper.readValue(text, new TypeReference<Map<String, Object>>() { }));
    }

    private static Object withoutVolatileParts(Object value) {
        if (value instanceof Map<?, ?> map) {
            Map<String, Object> result = new java.util.TreeMap<>();
            map.forEach((key, entry) -> {
                if (!VOLATILE.matcher(String.valueOf(key)).matches()) {
                    result.put(String.valueOf(key), withoutVolatileParts(entry));
                }
            });
            return result;
        }
        if (value instanceof List<?> list) {
            return list.stream().map(LearningPlanCompatibilityCacheIntegrationTest::withoutVolatileParts).toList();
        }
        return value;
    }

    private static LearnerLearningPlanApi.Block block(String id, LocalDate start, List<String> goals) {
        return new LearnerLearningPlanApi.Block(id, "learning", EXERCISES_Q2, id, start, start.plusDays(6), null, goals,
                List.of(EXERCISES_Q2), true);
    }

    private void save(String learner, List<LearnerLearningPlanApi.Block> blocks) {
        learningPlans.upsert(learner, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", blocks),
                LocalDate.now(ZoneId.of("Europe/Berlin")));
    }

    private void storeBlocks(String learner, List<LearnerLearningPlanApi.Block> blocks) throws Exception {
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learner, PHYSICS).orElseThrow();
        row.setBlocksJson(mapper.writeValueAsString(blocks));
        planRepository.saveAndFlush(row);
    }

    private List<LearnerLearningPlanApi.Block> storedBlocks(String learner) throws Exception {
        return mapper.readValue(planRepository.findByLearner_SkillpilotIdAndLandscapeId(learner, PHYSICS).orElseThrow()
                .getBlocksJson(), new TypeReference<>() { });
    }

    @SuppressWarnings("unchecked")
    private void writeSubject(String learner, String subject, Map<String, Object> entry) throws Exception {
        Learner stored = learnerRepository.findById(learner).orElseThrow();
        Map<String, Object> config = mapper.readValue(stored.getPersonalCurriculum(), new TypeReference<>() { });
        config.put(subject, new LinkedHashMap<>(entry));
        stored.setPersonalCurriculum(mapper.writeValueAsString(config));
        learnerRepository.saveAndFlush(stored);
    }

    /** The learner's own change of course as the Cockpit saves it, as in {@code CourseTaskScopeIntegrationTest}. */
    @SuppressWarnings("unchecked")
    private void changeCourse(String learner, String course) throws Exception {
        Learner stored = learnerRepository.findById(learner).orElseThrow();
        Map<String, Object> config = mapper.readValue(stored.getPersonalCurriculum(), new TypeReference<>() { });
        config.remove(CurriculumPersonalizationPlanner.FLOW_STATE_CONFIG_KEY);
        Map<String, Object> entry = new LinkedHashMap<>((Map<String, Object>) config.get(PHYSICS));
        entry.put("filterId", course);
        config.put(PHYSICS, entry);
        learners.setPersonalCurriculum(learner, config, null, null);
        assertThat(learners.getPersonalizationPlan(learner).stage())
                .isEqualTo(com.skillpilot.backend.api.PersonalizationPlan.Stage.COMPLETE);
    }

    /** A learner whose Physics holds the saved scope choice "maximum", so a change of course keeps it complete. */
    private String courseChangingLearner(String course) throws Exception {
        String learner = learner(course);
        writeSubject(learner, PHYSICS, Map.of("selected", true, "filterId", course,
                SubjectExtensionScope.KEY, SubjectExtensionScope.storedValue(SubjectExtensionScope.MAXIMUM)));
        return learner;
    }

    /** Understanding goals of Hessian Physics that the Leistungskurs plans and the Grundkurs does not, in ID order. */
    private List<String> goalsOutsideTheGrundkurs(int count) throws Exception {
        String grundkurs = learner("GK");
        Set<String> inGrundkurs = Set.copyOf(learners.getPlanningScope(grundkurs, PHYSICS).scopeAtomicGoalIds());
        Learner stored = learnerRepository.findById(grundkurs).orElseThrow();
        LearnerService service = AopTestUtils.getUltimateTargetObject(learners);
        Object projection = ReflectionTestUtils.invokeMethod(service, "getGoalProjection",
                stored.getSelectedCurriculum(), stored.getPersonalCurriculum());
        Set<String> courseRule = ReflectionTestUtils.invokeMethod(projection, "courseExcludedGoalIds");
        List<String> chosen = learners.getPlanningScope(learner("LK"), PHYSICS).scopeAtomicGoalIds().stream()
                .filter(id -> !inGrundkurs.contains(id) && !courseRule.contains(id))
                .filter(id -> {
                    LearningGoal goal = landscapes.getGoalDefinition(id);
                    return goal != null && !CourseTaskScope.isTask(goal) && !CompletionProfileCompiler.isMemory(goal)
                            && (goal.getExtendedData() == null
                                    || !"excluded".equals(goal.getExtendedData().get("applicabilityProjection")));
                })
                .sorted().limit(count).toList();
        assertThat(chosen).hasSize(count);
        return chosen;
    }

    /** A learner of the Hessian Physics upper stage in the given course, as {@code CourseTaskScopeIntegrationTest} writes one. */
    private String learner(String course) throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("plan-compatibility-" + UUID.randomUUID());
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "stage", "SekII", "filterId", "DE-HE")));
        config.put(PHYSICS, new LinkedHashMap<>(Map.of("selected", true, "filterId", course)));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learnerRepository.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }

    /**
     * The set-up of the #205 tests: a learner with a Claude session, the Hessian Physics Grundkurs (G9, upper stage)
     * focused on the E.1 section, a plan with one learning block and an exam day on that section, plans followed.
     */
    private String followAPlanWithAnExamDay(boolean autoPilot) throws Exception {
        Learner learner = new Learner();
        learnerId = "plan-compatibility-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setStrictMode(true);
        learner.setAutoPilot(false);
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "CrossStage", "durationModel", "G9"),
                MATH, Map.of("selected", true, "filterId", "GK+LK"),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learner = learnerRepository.saveAndFlush(learner);
        focus.saveAndFlush(new PlannedGoal(learner, PREPARATION));
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest(
                "selectProfile", PROFILE, null, null, learner.getCoachStateRevision()));
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start"))
                .learningSessionId();
        authenticate();
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest(
                "leaveProfile", PROFILE, null, null, version()));

        Learner configured = learnerRepository.findById(learnerId).orElseThrow();
        configured.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "SekII", "durationModel", "G9"),
                PHYSICS, Map.of("selected", true, "filterId", "GK"),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        configured.setFollowLearningPlans(false);
        configured.setUseAssessmentShortcuts(false);
        learnerRepository.saveAndFlush(configured);
        var requested = new HashMap<>(Map.of("schoolForm", "Gymnasium", "jurisdiction", "DE-HE",
                "stage", "SekII", "courseProfile", "GK", "durationModel", "G9"));
        String view = (String) compositionViews.findLearnerScopeView(PHYSICS, requested).get("viewId");
        String section = "composition:" + view + ":structure:physics-e1-motion";
        learners.setPlannedGoals(learnerId, Set.of(section));

        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        var required = learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(section));
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "E.1 mit Klausur", List.of(
                new LearnerLearningPlanApi.Block("section", "learning", section, "E.1", monday, monday,
                        null, required, List.of(section), true),
                new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                        null, null, monday.plusDays(10), null, List.of(section), true))), today);
        Learner following = learnerRepository.findById(learnerId).orElseThrow();
        following.setFollowLearningPlans(true);
        following.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(following);
        return section;
    }

    private void authenticate() {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
    }

    private long version() {
        return learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
    }

    private Map<String, Object> context() throws Exception {
        return successful(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    private Map<String, Object> writeArgs(String request, long revision) {
        var result = new LinkedHashMap<String, Object>();
        result.put("clientRequestId", UUID.nameUUIDFromBytes((learnerId + request)
                .getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString());
        result.put("expectedStateVersion", revision);
        return result;
    }

    private Map<String, Object> successful(String tool, Map<String, Object> arguments) throws Exception {
        Map<String, Object> request = new LinkedHashMap<>(arguments);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var specification = adapter.toolSpecifications().stream()
                .filter(spec -> tool.equals(spec.tool().name())).findFirst().orElseThrow();
        var response = specification.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(tool, request));
        assertThat(response.isError()).as("%s: %s", tool, response.content()).isFalse();
        return mapper.readValue(((McpSchema.TextContent) response.content().getFirst()).text(), new TypeReference<>() { });
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> map(Map<String, Object> parent, String key) {
        assertThat(parent.get(key)).as(key).isInstanceOf(Map.class);
        return (Map<String, Object>) parent.get(key);
    }
}
