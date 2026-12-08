package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doReturn;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.util.AopTestUtils;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Issue #212, review of the reuse of the plan check: in the repository mode without the completion system nothing pins
 * the catalog, and a changed file is reloaded at once, also within one transaction. There the check is evaluated anew on
 * every call, as before, and a reload in the middle of a transaction is seen by the next call.
 */
@SpringBootTest(properties = {
        "skillpilot.completion.enabled=false",
        "spring.datasource.url=jdbc:h2:mem:plan-compatibility-unpinned;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
class LearningPlanCompatibilityUnpinnedCatalogIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    /** The catalog cluster "Übungen Q2" and two of its tasks that both courses offer. */
    private static final String EXERCISES_Q2 = "9dd7c596-a751-523c-acba-916f73e900a5";
    private static final List<String> SHARED_Q2_TASKS = List.of("82feb329-c3bc-58ba-a5b0-6ccdf226dbeb",
            "b15f3e47-6051-5382-aa86-1e4f09e245d5");

    @MockitoSpyBean LearnerService learners;
    @MockitoSpyBean LandscapeService landscapes;
    @Autowired GoalMappingService mappings;
    @Autowired DeckResourceService decks;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired LearnerRepository learnerRepository;
    @Autowired PlatformTransactionManager transactionManager;
    @Autowired ObjectMapper mapper;

    private final AtomicInteger checks = new AtomicInteger();
    private final AtomicInteger evaluations = new AtomicInteger();

    @BeforeEach
    void countTheChecks() {
        doAnswer(invocation -> {
            checks.incrementAndGet();
            return invocation.callRealMethod();
        }).when(learners).isLearningPlanCompatible(any(), any(), any(), any());
        doAnswer(invocation -> {
            evaluations.incrementAndGet();
            return invocation.callRealMethod();
        }).when(learners).evaluateLearningPlanCompatibility(any(), any(), any(), any());
    }

    @Test
    void withoutAPinnedCatalogEveryCheckIsEvaluatedAndSeesAReloadAtOnce() throws Exception {
        assertThat(landscapes.runtimeGenerationFixed()).isFalse();
        assertThat(mappings.runtimeGenerationFixed()).isFalse();
        assertThat(decks.runtimeGenerationFixed()).isFalse();
        String learner = learner();
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        learningPlans.upsert(learner, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                new LearnerLearningPlanApi.Block("q2", "learning", EXERCISES_Q2, "q2", today.with(DayOfWeek.MONDAY),
                        today.with(DayOfWeek.MONDAY).plusDays(6), null, SHARED_Q2_TASKS, List.of(EXERCISES_Q2), true))),
                today);
        List<LearnerLearningPlanApi.Block> blocks = mapper.readValue(planRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learner, PHYSICS).orElseThrow().getBlocksJson(),
                new TypeReference<>() { });

        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            checks.set(0);
            evaluations.set(0);
            for (int repeat = 0; repeat < 3; repeat++) {
                assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isTrue();
            }
            assertThat(checks.get()).isEqualTo(3);
            assertThat(evaluations.get()).as("no reuse without a pinned catalog").isEqualTo(3);
            assertThat(evaluated(learner, blocks)).isTrue();

            // A reload within the same transaction takes a planned task out of Physics: the next check sees it.
            doReturn(null).when(landscapes).getLandscapeIdForGoal(SHARED_Q2_TASKS.getFirst());
            assertThat(learners.isLearningPlanCompatible(learner, ROOT, PHYSICS, blocks)).isFalse();
            assertThat(evaluated(learner, blocks)).isFalse();
            status.setRollbackOnly();
        });
    }

    private boolean evaluated(String learner, List<LearnerLearningPlanApi.Block> blocks) {
        LearnerService service = AopTestUtils.getUltimateTargetObject(learners);
        return service.evaluateLearningPlanCompatibility(learner, ROOT, PHYSICS, blocks);
    }

    /** A learner of the Hessian Physics Grundkurs, upper stage, as {@code CourseTaskScopeIntegrationTest} writes one. */
    private String learner() throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("plan-compatibility-unpinned-" + UUID.randomUUID());
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "stage", "SekII", "filterId", "DE-HE")));
        config.put(PHYSICS, new LinkedHashMap<>(Map.of("selected", true, "filterId", "GK")));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learnerRepository.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }
}
