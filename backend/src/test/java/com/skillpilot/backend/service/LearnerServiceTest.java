package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.MasteryEntryDTO;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.ClientStateRequest;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.api.MemoryPracticeReviewRequest;
import com.skillpilot.backend.api.MemoryPracticeStartRequest;
import com.skillpilot.backend.api.VerifiedRecallAnswerRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerCard;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchCardResult;
import com.skillpilot.backend.api.VerifiedRecallBatchResultRequest;
import com.skillpilot.backend.api.VerifiedRecallPromptCard;
import com.skillpilot.backend.api.VerifiedRecallResultRequest;
import com.skillpilot.backend.api.VerifiedRecallStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearnerLearningPlan;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.MasteryId;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.CompositionViewService.CompositionStructureResolution;
import com.skillpilot.backend.service.learningplan.PeriodBasis;
import com.skillpilot.backend.service.learningplan.PlanBalanceResult;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
public class LearnerServiceTest {

    private static final int SCOPE_COMPLETION_SAFETY_MARGIN = 5;
    // Allow full curriculum projections to finish on CI while keeping concurrency waits bounded.
    private static final int CONCURRENT_COMPLETION_TIMEOUT_SECONDS = 60;
    private static final String CANONICAL_GYMNASIUM_ROOT_ID = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String CANONICAL_MATH_LANDSCAPE_ID = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String CANONICAL_MATH_ROOT_SCOPE_ID =
            "c01b1ce9-a667-4a46-b251-ec33ae602b15";
    private static final String CANONICAL_PHYSICS_ROOT_SCOPE_ID =
            "bf980fff-b62b-4ea4-a20d-31681a7ad785";
    private static final String CANONICAL_PHYSICS_LANDSCAPE_ID =
            "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String CANONICAL_PHYSICS_ORIENTATION_ID =
            "5c44b9ba-9b05-4774-95d5-073230d3fc4f";
    private static final String CANONICAL_MATH_ORIENTATION_ID =
            "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2";
    private static final String CANONICAL_E_ONE_SCOPE_ID =
            "c9d92f32-167a-4006-a940-b8063a6ed434";
    private static final String CANONICAL_REPRESENTATION_CLUSTER_ID =
            "34047d7c-3a92-59fa-91b4-354211ff36e1";
    private static final String CANONICAL_CHOOSE_REPRESENTATION_ID =
            "8dd9f210-2683-5902-acab-e3be22725232";
    private static final String CANONICAL_CREATE_REPRESENTATION_ID =
            "3f4d1340-1fbb-5109-b9c2-08fc61303133";
    private static final String CANONICAL_READ_REPRESENTATION_ID =
            "cf4fe700-dec2-502f-888b-90acefa307bb";
    private static final String CANONICAL_STATEMENT_CLUSTER_ID =
            "1c974e5c-c4a2-5790-85e3-6d1d34b87390";
    private static final String CANONICAL_CLARIFY_STATEMENT_ID =
            "50b9426f-ebec-526d-8b9d-e61d9707a46e";
    private static final String CANONICAL_TEST_STATEMENT_ID =
            "1e164a09-0a2b-55ab-b927-08a4a278f72b";
    private static final String CANONICAL_MATH_SEK_ONE_ORIENTATION_ID =
            "65365dce-f33f-49d8-9516-42f75883aa86";
    private static final String COMPOSITION_SEK_ONE_G9_SCOPE_ID =
            "composition:de-he-gym-math-gk-g9:structure:sek1-g9";
    private static final String COMPOSITION_HE_G9_MATH_ROOT_SCOPE_ID =
            "composition:de-he-gym-math-gk-g9:structure:math-root";
    private static final String COMPOSITION_J7_SCOPE_ID =
            "composition:de-he-gym-math-gk-g9:structure:j7-g9";
    private static final String COMPOSITION_J8_SCOPE_ID =
            "composition:de-he-gym-math-gk-g9:structure:j8-g9";
    private static final String COMPOSITION_J9_SCOPE_ID =
            "composition:de-he-gym-math-gk-g9:structure:j9-g9";
    private static final String COMPOSITION_J10_SCOPE_ID =
            "composition:de-he-gym-math-gk-g9:structure:j10-g9";
    private static final String COMPOSITION_MERGED_DE_J8_SCOPE_ID =
            "composition:merged:de-de-gym-math-lk+de-de-gym-math-gk:structure:j8";
    private static final String COMPOSITION_DE_MATH_GK_REPRESENTATIONS_SCOPE_ID =
            "composition:de-de-gym-math-gk:structure:5563167a-6382-5b54-a02b-03df62dfc839";
    private static final String COMPOSITION_DE_MATH_LK_ROOT_SCOPE_ID =
            "composition:de-de-gym-math-lk:structure:math-root";
    private static final String COMPOSITION_DE_MATH_LK_POWERS_SCOPE_ID =
            "composition:de-de-gym-math-lk:structure:3c474b87-978e-558c-ab4c-42f5c01741d1";
    private static final String COMPOSITION_HE_SEK_TWO_MATH_LK_ROOT_SCOPE_ID =
            "composition:de-he-gym-sekii-math-lk:structure:sek2-lk";
    private static final String COMPOSITION_HE_SEK_TWO_MATH_LK_E_ONE_SCOPE_ID =
            "composition:de-he-gym-sekii-math-lk:structure:he-upper-0-e-1";
    private static final String COMPOSITION_HE_SEK_TWO_MATH_LK_E_ONE_REPRESENTATIONS_SCOPE_ID =
            "composition:de-he-gym-sekii-math-lk:structure:he-upper-0-e-1-representations";
    private static final String COMPOSITION_HE_SEK_TWO_MATH_LK_E_PHASE_SCOPE_ID =
            "composition:de-he-gym-sekii-math-lk:structure:e-phase";
    private static final String COMPOSITION_DE_PHYSICS_LK_ROOT_SCOPE_ID =
            "composition:de-de-gym-physics-lk:structure:physics-root";
    private static final String CANONICAL_SPANISH_LANDSCAPE_ID =
            "90eedebf-9ea8-5247-85dd-31c147f907c3";
    private static final String CANONICAL_SPANISH_ROOT_SCOPE_ID =
            "1b23eb50-e5f6-5958-8c99-ff8ca9668031";
    private static final String SEK1_EXERCISES_SCOPE_ID = "bfc4fe23-bfa4-4836-9bd2-793f4305d682";
    private static final String REMOVED_SEK1_CAPSTONE_ID = "30b62966-80d0-45f1-bdd9-b4fb815c7111";
    private static final String VISIBLE_POLYNOMIAL_FUNCTIONS_ID = "1ce8af38-082a-477b-af48-b924c92761bf";
    private static final String HIDDEN_TRIGONOMETRIC_EXPONENTIAL_CORRIDOR_ID =
            "0756b198-0074-49d5-becd-9bb9f161a291";
    private static final String POLYNOMIAL_END_BEHAVIOR_ID = "283ec44e-747c-55e3-9a61-4a4cc70ebfab";
    private static final String SEK1_CORE_FORMULAS_FLASHCARDS_ID = "4eefbd04-9e49-41ea-a087-9ad6ac71ec5a";
    private static final String FUNCTIONS_FLASHCARDS_ID = "77259806-add7-5fcb-b89c-376e1b0c88d6";
    private static final String LEGACY_HIDDEN_CURRICULUM_ID = "f050ee48-6891-4f83-995f-0f8be5e31b7f";
    private static final String COMPATIBILITY_CURRICULUM_ID = "bbbf39f3-4a5b-46cf-9edd-48f2c54ae0da";
    private static final String J8_EXAM_TASK_3_ID = "9accf4e2-f92d-5ff1-8d47-dfec33a8a707";
    private static final String J8_EXAM_TASK_1_ID = "4553367f-6265-511b-8632-46d99109e69b";
    private static final String J8_EXAM_TASK_2_ID = "df9ecf0f-f4c9-5859-b99e-11cb62f6bb35";
    private static final String J8_EXAM_TASK_4_ID = "e96bc8e4-463b-5e86-b0c4-2c87b74d68f5";
    private static final String J8_EXAM_TASK_5_ID = "3045f00d-a5b9-547c-b568-593aeac9ffa3";
    private static final String J8_EXAM_TASK_6_ID = "fbf10244-9e55-597a-98d4-006d972a5c41";
    private static final String J8_EXAM_TASK_7_ID = "10a77422-6ceb-57ce-a90f-0ebc1179aaae";
    private static final String J8_EXAM_TASK_8_ID = "a70d4194-1f95-5dc4-884d-8ca856663601";
    private static final String J8_EXAM_TASK_9_ID = "0d2cfddc-7af6-5709-819f-929e6cf9c192";

    @Autowired
    private LearnerService learnerService;

    @Autowired
    private LearnerLearningPlanService learnerLearningPlanService;

    @Autowired
    private LearnerRepository learnerRepository;

    @Autowired
    private MasteryRepository masteryRepository;

    @Autowired
    private PlannedGoalRepository plannedGoalRepository;

    @Autowired
    private LearnerLearningPlanRepository learnerLearningPlanRepository;

    @Autowired
    private LearnerClientStateRepository learnerClientStateRepository;

    @Autowired
    private com.skillpilot.backend.repository.LearnerCardStateRepository learnerCardStateRepository;

    @Autowired
    private com.skillpilot.backend.service.srs.SrsCardStateStore cardStateStore;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LandscapeService landscapeService;

    @Autowired
    private CompositionViewService compositionViewService;

    @Autowired
    private DeckResourceService deckResourceService;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbc;

    private String learnerId;
    private Clock originalPlanClock;

    @BeforeEach
    void setUp() {
        originalPlanClock = (Clock) ReflectionTestUtils.getField(learnerLearningPlanService, "clock");
        Learner learner = new Learner();
        learner.setSkillpilotId("test-learner");
        learner.setLearningPlanPeriodBasis(PeriodBasis.DAY);
        learner.setLearningStrategy("RANDOM");
        learner.setAutoPilot(false);
        learnerRepository.save(learner);
        learnerId = learner.getSkillpilotId();
    }

    @AfterEach
    void tearDown() {
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock", originalPlanClock);
        ReflectionTestUtils.setField(learnerService, "verifiedRecallClock", Clock.systemUTC());
        ReflectionTestUtils.setField(
                learnerService,
                "learningPlanClock",
                Clock.system(ZoneId.of("Europe/Berlin")));
        learnerClientStateRepository.deleteAll();
        learnerCardStateRepository.deleteAll();
        learnerLearningPlanRepository.deleteAll();
        masteryRepository.deleteAll();
        plannedGoalRepository.deleteAll();
        learnerRepository.deleteAll();
    }

    @Test
    void newLearnersUseSequentialLearningWithAutopilotByDefault() {
        Learner created = learnerService.createLearner();

        Learner persisted = learnerRepository.findById(created.getSkillpilotId()).orElseThrow();
        assertThat(persisted.getLearningStrategy()).isEqualTo("SEQUENTIAL");
        assertThat(persisted.getAutoPilot()).isTrue();
        assertThat(persisted.getFollowLearningPlans()).isFalse();
        assertThat(persisted.getLearningPlanPeriodBasis()).isEqualTo(PeriodBasis.WEEK);
    }

    @Test
    void explicitManualPreferencesRemainUnchanged() {
        Learner created = learnerService.createLearner();
        learnerService.setPreferences(created.getSkillpilotId(), "RANDOM", false, null, null);

        Learner persisted = learnerRepository.findById(created.getSkillpilotId()).orElseThrow();
        assertThat(persisted.getLearningStrategy()).isEqualTo("RANDOM");
        assertThat(persisted.getAutoPilot()).isFalse();
    }

    @Test
    @Transactional
    void setPlannedGoals_isIdempotentForSameTargetSet() {
        selectCompletedCanonicalMathCurriculum();
        assertThatCode(() -> learnerService.setPlannedGoals(
                        learnerId,
                        Set.of(COMPOSITION_J8_SCOPE_ID)))
                .doesNotThrowAnyException();
        assertThatCode(() -> learnerService.setPlannedGoals(
                        learnerId,
                        Set.of(COMPOSITION_J8_SCOPE_ID)))
                .doesNotThrowAnyException();

        var goals = plannedGoalRepository.findByLearner_SkillpilotId(learnerId);
        assertThat(goals).hasSize(1);
        assertThat(goals.get(0).getGoalId()).isEqualTo(COMPOSITION_J8_SCOPE_ID);
    }

    @Test
    void publicPracticeSyncCannotCreateVerifiedRecall() {
        var saved = learnerService.upsertClientState(learnerId, "recall-node",
                new ClientStateRequest(Instant.parse("2099-01-01T00:00:00Z"), Map.of(
                        "card-1", Map.of("interval", 1, "repetition", 1, "ef", 2.5,
                                "nextReview", 42,
                                "verifiedRecall", Map.of("status", "passed", "passedAt", "2026-01-01T00:00:00Z")))));

        assertThat(learnerService.getClientState(learnerId, "recall-node").srsState())
                .containsEntry("card-1", Map.of("id", "card-1", "interval", 1, "repetition", 1,
                        "ef", 2.5, "nextReview", 42));
        assertThat(saved.savedAt()).isBefore(Instant.parse("2099-01-01T00:00:00Z"));
    }

    @Test
    void stalePracticeSyncCannotOverwriteRecallOrSchedulingWithANewerClientClock() {
        Instant recordedAt = Instant.parse("2026-10-01T10:00:00Z");
        Map<String, Object> server = Map.of("card-1", Map.of("id", "card-1", "interval", 6,
                "nextReview", 10000, "verifiedRecall", Map.of("status", "passed", "passedAt", recordedAt.toString())));
        seedTrustedSrsFixture(learnerId, "recall-node", new ClientStateRequest(recordedAt, server));
        long before = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();

        assertThatThrownBy(() -> learnerService.upsertClientState(learnerId, "recall-node",
                new ClientStateRequest(Instant.parse("2099-01-01T00:00:00Z"),
                        Map.of("card-1", Map.of("interval", 0, "nextReview", 0)),
                        recordedAt.minusSeconds(1))))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("409");

        assertThat(learnerService.getClientState(learnerId, "recall-node").srsState()).isEqualTo(server);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision()).isEqualTo(before);
    }

    @Test
    void currentPracticeSyncPreservesRecallIncludingAnOmittedVerifiedCard() {
        Instant recordedAt = Instant.parse("2026-10-01T10:00:00Z");
        Map<String, Object> verified = Map.of("status", "passed", "passedAt", recordedAt.toString());
        seedTrustedSrsFixture(learnerId, "recall-node", new ClientStateRequest(recordedAt, Map.of(
                "card-1", Map.of("id", "card-1", "nextReview", 100, "verifiedRecall", verified),
                "card-2", Map.of("id", "card-2", "nextReview", 200, "verifiedRecall", verified))));

        learnerService.upsertClientState(learnerId, "recall-node", new ClientStateRequest(null,
                Map.of("card-1", Map.of("nextReview", 300, "verifiedRecall", Map.of("status", "failed"))),
                learnerService.getClientState(learnerId, "recall-node").updatedAt()));
        var state = learnerService.getClientState(learnerId, "recall-node").srsState();
        assertThat(state.get("card-1")).isEqualTo(Map.of("id", "card-1", "nextReview", 300, "verifiedRecall", verified));
        assertThat(state.get("card-2")).isEqualTo(Map.of("id", "card-2", "nextReview", 200, "verifiedRecall", verified));
    }

    @Test
    void signedLearnerExportRestoresAuthoritativeCardStateAndRejectsTampering() {
        Learner source = learnerService.createLearner();
        Map<String, Object> cards = Map.of("card-1", Map.of("id", "card-1", "nextReview", 200,
                "verifiedRecall", Map.of("status", "passed", "passedAt", "2026-10-01T10:00:00Z")));
        seedTrustedSrsFixture(source.getSkillpilotId(), "recall-node", new ClientStateRequest(Instant.now(), cards));
        var archive = learnerService.exportLearner(source.getSkillpilotId());
        assertThat(archive.data().srsData().schemaVersion()).isEqualTo(1);
        assertThat(archive.data().srsData().states()).containsEntry("recall-node", cards);
        Learner target = learnerRepository.findById(learnerId).orElseThrow();
        target.setCompletionWorkflow("{\"profileId\":\"private-navigation\"}");
        learnerRepository.save(target);
        learnerService.importLearner(learnerId, archive);
        assertThat(learnerService.getClientState(learnerId, "recall-node").srsState()).isEqualTo(cards);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCompletionWorkflow()).isNull();

        var data = archive.data();
        var forged = new com.skillpilot.backend.api.LearnerDataDTO(data.learner(), data.mastery(), data.plannedGoals(),
                data.copySources(), data.learningPlans(), new com.skillpilot.backend.api.PortableSrsData(1, Map.of()));
        assertThatThrownBy(() -> learnerService.importLearner(learnerId,
                new com.skillpilot.backend.api.SignedLearnerDataDTO(forged, archive.signature())))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("Invalid data signature");
        assertThat(learnerService.getClientState(learnerId, "recall-node").srsState()).isEqualTo(cards);
    }

    abstract static class PreAssessmentShortcutLearnerJson {
        @com.fasterxml.jackson.annotation.JsonIgnore
        abstract Boolean getUseAssessmentShortcuts();
    }

    abstract static class PrePlanCountingLearnerJson {
        @com.fasterxml.jackson.annotation.JsonIgnore
        abstract Boolean getLearningPlanCountOnlyExplicitGoals();
    }

    @Test
    void planCountingPreferencePreservesLegacySignaturesAndRoundTripsExplicitChoice() throws Exception {
        Learner source = learnerService.createLearner();
        var exported = learnerService.exportLearner(source.getSkillpilotId());
        ObjectMapper oldMapper = objectMapper.copy().addMixIn(Learner.class, PrePlanCountingLearnerJson.class);
        String oldPayload = oldMapper.writeValueAsString(exported.data());
        assertThat(oldPayload).doesNotContain("learningPlanCountOnlyExplicitGoals");
        String secret = (String) ReflectionTestUtils.getField(learnerService, "signingSecret");
        javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256"));
        String signature = java.util.HexFormat.of().formatHex(mac.doFinal(oldPayload.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        var oldData = objectMapper.readValue(oldPayload, com.skillpilot.backend.api.LearnerDataDTO.class);
        learnerService.setPreferences(learnerId, null, null, null, null, null, null, true);
        learnerService.importLearner(learnerId, new com.skillpilot.backend.api.SignedLearnerDataDTO(oldData, signature));
        assertThat(learnerService.getLearner(learnerId).getLearningPlanCountOnlyExplicitGoals()).isFalse();

        learnerService.setPreferences(source.getSkillpilotId(), null, null, null, null, null, null, true);
        String explicitJson = objectMapper.writeValueAsString(learnerService.exportLearner(source.getSkillpilotId()));
        assertThat(explicitJson).contains("\"learningPlanCountOnlyExplicitGoals\":true");
        learnerService.importLearner(learnerId, objectMapper.readValue(explicitJson,
                com.skillpilot.backend.api.SignedLearnerDataDTO.class));
        assertThat(learnerService.getLearner(learnerId).getLearningPlanCountOnlyExplicitGoals()).isTrue();
        var tampered = objectMapper.readValue(explicitJson.replace(
                "\"learningPlanCountOnlyExplicitGoals\":true", "\"learningPlanCountOnlyExplicitGoals\":false"),
                com.skillpilot.backend.api.SignedLearnerDataDTO.class);
        assertThatThrownBy(() -> learnerService.importLearner(learnerId, tampered))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("Invalid data signature");
        assertThat(learnerService.getLearner(learnerId).getLearningPlanCountOnlyExplicitGoals()).isTrue();
    }

    @Test
    void legacyAssessmentShortcutArchiveSignaturesAndStoredValuesRoundTrip() throws Exception {
        Learner source = learnerService.createLearner();
        var exported = learnerService.exportLearner(source.getSkillpilotId());
        // Independently reproduce the old format: the property did not exist at all.
        ObjectMapper oldMapper = objectMapper.copy().addMixIn(Learner.class, PreAssessmentShortcutLearnerJson.class);
        String oldPayload = oldMapper.writeValueAsString(exported.data());
        assertThat(oldPayload).doesNotContain("useAssessmentShortcuts");
        String secret = (String) ReflectionTestUtils.getField(learnerService, "signingSecret");
        javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256"));
        String oldSignature = java.util.HexFormat.of().formatHex(mac.doFinal(oldPayload.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        var imported = objectMapper.readValue(oldPayload, com.skillpilot.backend.api.LearnerDataDTO.class);
        learnerService.importLearner(learnerId, new com.skillpilot.backend.api.SignedLearnerDataDTO(imported, oldSignature));
        assertThat(learnerService.getLearner(learnerId).getUseAssessmentShortcuts()).isTrue();

        source.setUseAssessmentShortcuts(false);
        learnerRepository.saveAndFlush(source);
        var disabledExport = learnerService.exportLearner(source.getSkillpilotId());
        String disabledJson = objectMapper.writeValueAsString(disabledExport);
        assertThat(disabledJson).contains("\"useAssessmentShortcuts\":false");
        var disabledRoundTrip = objectMapper.readValue(disabledJson, com.skillpilot.backend.api.SignedLearnerDataDTO.class);
        learnerService.importLearner(learnerId, disabledRoundTrip);
        assertThat(learnerService.getLearner(learnerId).getUseAssessmentShortcuts()).isFalse();
        // Tampering with the opt-out is still detected; compatibility never weakens signatures.
        var tampered = objectMapper.readValue(disabledJson.replace("\"useAssessmentShortcuts\":false", "\"useAssessmentShortcuts\":true"),
                com.skillpilot.backend.api.SignedLearnerDataDTO.class);
        assertThatThrownBy(() -> learnerService.importLearner(learnerId, tampered))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("Invalid data signature");
        assertThat(learnerService.getLearner(learnerId).getUseAssessmentShortcuts()).isFalse();
    }

    @Test
    void anOlderSignedCardBackupCannotEraseAnAlreadySavedRecallSuccess() {
        Map<String, Object> verified = Map.of("status", "passed", "passedAt", "2026-10-01T10:00:00Z");
        Map<String, Object> current = Map.of("card", Map.of("id", "card", "nextReview", 900, "verifiedRecall", verified));
        seedTrustedSrsFixture(learnerId, "recall-node", new ClientStateRequest(Instant.now(), current));
        var archived = new com.skillpilot.backend.api.LearnerDataDTO(null, Map.of(), null, Set.of(), null,
                new com.skillpilot.backend.api.PortableSrsData(1, Map.of("recall-node", Map.of(
                        "card", Map.of("id", "card", "nextReview", 0,
                                "verifiedRecall", Map.of("status", "failed", "lastTestedAt", "2026-09-01T10:00:00Z"))))));
        String signature = ReflectionTestUtils.invokeMethod(learnerService, "calculateSignature", archived);
        learnerService.importLearner(learnerId, new com.skillpilot.backend.api.SignedLearnerDataDTO(archived, signature));
        assertThat(learnerService.getClientState(learnerId, "recall-node").srsState()).isEqualTo(current);
    }

    @Test
    void legacyArchiveWithUnrestorableRecallMasteryIsRejectedBeforeMutation() {
        var legacy = new com.skillpilot.backend.api.LearnerDataDTO(null,
                Map.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID, new MasteryEntryDTO(1, Instant.now())),
                List.of(), Set.of(), null);
        String signature = ReflectionTestUtils.invokeMethod(learnerService, "calculateSignature", legacy);
        long before = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
        assertThatThrownBy(() -> learnerService.importLearner(learnerId,
                new com.skillpilot.backend.api.SignedLearnerDataDTO(legacy, signature)))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("without signed card state");
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId)).isEmpty();
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision()).isEqualTo(before);
    }

    @Test
    void unreadableStoredCardStateIsATechnicalFailure() {
        // A former block that could not be read is migrated as a damaged node record.
        Instant damagedAt = Instant.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS);
        var nodeRecord = new com.skillpilot.backend.domain.LearnerCardState(
                new com.skillpilot.backend.domain.LearnerCardStateId(learnerId, "recall-node", ""));
        nodeRecord.setInvalidReason("invalid");
        nodeRecord.setInvalidState("invalid-json");
        nodeRecord.setUpdatedAt(damagedAt);
        learnerCardStateRepository.save(nodeRecord);
        assertThatThrownBy(() -> learnerService.getClientState(learnerId, "recall-node"))
                .isInstanceOf(com.skillpilot.backend.service.srs.SrsStateUnavailableException.class);
        assertThatThrownBy(() -> learnerService.upsertClientState(learnerId, "recall-node",
                new ClientStateRequest(null, Map.of(), damagedAt)))
                .isInstanceOf(com.skillpilot.backend.service.srs.SrsStateUnavailableException.class);
        assertThat(learnerCardStateRepository.findNode(learnerId, "recall-node")).singleElement()
                .satisfies(row -> assertThat(row.getInvalidState()).isEqualTo("invalid-json"));
    }

    @Test
    void cockpitWritesAdvanceTheCanonicalCoachStateRevision() {
        Learner initialLearner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(initialLearner.getCoachStateRevision()).isZero();
        assertThat(initialLearner.getShowGoalVisualizationsInChat()).isTrue();
        assertThat(initialLearner.getFollowLearningPlans()).isFalse();
        assertThat(learnerService.showGoalVisualizationsInChat(learnerId)).isTrue();

        learnerService.setCurriculum(learnerId, CANONICAL_GYMNASIUM_ROOT_ID);
        assertThat(learnerRepository.findById(learnerId).orElseThrow()
                .getCoachStateRevision()).isEqualTo(1L);

        learnerService.upsertClientState(
                learnerId,
                "recall-node",
                new ClientStateRequest(Instant.now(), Map.of("card-1", Map.of("status", "pending"))));
        assertThat(learnerRepository.findById(learnerId).orElseThrow()
                .getCoachStateRevision()).isEqualTo(2L);

        learnerService.setPlannedGoals(learnerId, Set.of());
        assertThat(learnerRepository.findById(learnerId).orElseThrow()
                .getCoachStateRevision()).isEqualTo(3L);

        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, true, false, true);
        Learner updatedLearner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(updatedLearner.getCoachStateRevision()).isEqualTo(4L);
        assertThat(updatedLearner.getShowGoalVisualizationsInChat()).isFalse();
        assertThat(updatedLearner.getFollowLearningPlans()).isTrue();
        assertThat(learnerService.showGoalVisualizationsInChat(learnerId)).isFalse();

        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, true, null, null);
        Learner unchangedLearner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(unchangedLearner.getCoachStateRevision()).isEqualTo(4L);
        assertThat(unchangedLearner.getShowGoalVisualizationsInChat()).isFalse();
        assertThat(unchangedLearner.getFollowLearningPlans()).isTrue();
    }

    @Test
    void followLearningPlansPreferenceAdvancesCoachRevisionExactlyOncePerRealChange() {
        long initialRevision = learnerRepository.findById(learnerId).orElseThrow()
                .getCoachStateRevision();

        learnerService.setPreferences(learnerId, null, null, null, null, true);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(initialRevision + 1L);

        learnerService.setPreferences(learnerId, null, null, null, null, true);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(initialRevision + 1L);

        learnerService.setPreferences(learnerId, null, null, null, null, false);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(initialRevision + 2L);
    }

    @Test
    @Transactional
    void setPlannedGoals_updatesDiffWithoutDuplicates() {
        selectCompletedCanonicalMathCurriculum();
        learnerService.setPlannedGoals(
                learnerId,
                Set.of(COMPOSITION_J8_SCOPE_ID, COMPOSITION_J9_SCOPE_ID));
        learnerService.setPlannedGoals(
                learnerId,
                Set.of(COMPOSITION_J9_SCOPE_ID));

        var goals = plannedGoalRepository.findByLearner_SkillpilotId(learnerId);
        assertThat(goals).hasSize(1);
        assertThat(goals.get(0).getGoalId()).isEqualTo(COMPOSITION_J9_SCOPE_ID);
    }

    @Test
    @Transactional
    void setPlannedGoals_requiresABaseCurriculumForNonEmptyFocusButAllowsClearing() {
        assertThatThrownBy(() ->
                        learnerService.setPlannedGoals(learnerId, Set.of("GOAL_1")))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(error -> assertThat(
                                ((ResponseStatusException) error).getStatusCode())
                        .isEqualTo(org.springframework.http.HttpStatus.CONFLICT));

        assertThat(learnerService.setPlannedGoals(learnerId, Set.of()))
                .isEmpty();
    }

    @Test
    void incompletePersonalCurriculumReadsFocusWithoutMutationAndCanClearStoredFocusAndActiveGoal() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum("{}");
        learner.setActiveGoalId("stale-active-goal");
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);
        plannedGoalRepository.saveAndFlush(new PlannedGoal(learner, "stale-focus"));
        long revision = learner.getCoachStateRevision();

        assertThat(learnerService.getPlannedGoals(learnerId)).isEmpty();
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId).containsExactly("stale-focus");
        Learner afterRead = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(afterRead.getCoachStateRevision()).isEqualTo(revision);
        assertThat(afterRead.getActiveGoalId()).isEqualTo("stale-active-goal");
        assertThatThrownBy(() -> learnerService.setPlannedGoals(learnerId, Set.of(CANONICAL_MATH_ROOT_SCOPE_ID)))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(error -> assertThat(((ResponseStatusException) error).getStatusCode())
                        .isEqualTo(org.springframework.http.HttpStatus.CONFLICT));

        assertThat(learnerService.setPlannedGoals(learnerId, Set.of())).isEmpty();
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId)).isEmpty();
        Learner afterClear = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(afterClear.getCoachStateRevision()).isEqualTo(revision + 1L);
        assertThat(afterClear.getActiveGoalId()).isNull();
        assertThat(afterClear.getLearningState()).isEqualTo(LearningState.FRONTIER);
    }

    @Test
    void importLearnerPreservesCurriculumAndMasteryWhileDiscardingFocusFromIncompletePersonalization() {
        String sourceLearnerId = "legacy-export-source";
        String staleFocusId = "legacy-stale-focus";
        String masteryGoalId = "legacy-global-mastery";
        Learner sourceLearner = new Learner();
        sourceLearner.setSkillpilotId(sourceLearnerId);
        sourceLearner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        sourceLearner.setPersonalCurriculum("{}");
        sourceLearner.setShowGoalVisualizationsInChat(false);
        learnerRepository.saveAndFlush(sourceLearner);
        plannedGoalRepository.saveAndFlush(new PlannedGoal(sourceLearner, staleFocusId));
        masteryRepository.saveAndFlush(new Mastery(sourceLearner, masteryGoalId, 0.625));
        Mastery storedMastery = masteryRepository.findByLearner_SkillpilotId(sourceLearnerId).stream()
                .filter(mastery -> masteryGoalId.equals(mastery.getGoalKey())).findFirst().orElseThrow();

        assertThat(learnerService.getPlannedGoals(sourceLearnerId)).isEmpty();
        assertThat(learnerService.getMastery(sourceLearnerId)).containsEntry(masteryGoalId, 0.625);
        var signedExport = learnerService.exportLearner(sourceLearnerId);
        assertThat(signedExport.data().mastery()).containsEntry(
                masteryGoalId, new MasteryEntryDTO(storedMastery.getValue(), storedMastery.getUpdatedAt()));
        assertThat(signedExport.data().plannedGoals()).containsExactly(staleFocusId);
        assertThat(signedExport.data().copySources()).isEmpty();
        assertThat(objectMapper.valueToTree(signedExport).toString())
                .doesNotContain("lastActivityAt");

        assertThatCode(() -> learnerService.importLearner(learnerId, signedExport))
                .doesNotThrowAnyException();

        Learner importedLearner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(importedLearner.getSelectedCurriculum())
                .isEqualTo(CANONICAL_GYMNASIUM_ROOT_ID);
        assertThat(importedLearner.getPersonalCurriculum()).isEqualTo("{}");
        assertThat(importedLearner.getShowGoalVisualizationsInChat()).isFalse();
        assertThat(importedLearner.getCopySources())
                .extracting(com.skillpilot.backend.domain.CopySource::getSourceId)
                .contains(sourceLearnerId);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .isEmpty();
        assertThat(masteryRepository.findById(new MasteryId(learnerId, masteryGoalId)))
                .get()
                .extracting(Mastery::getValue)
                .isEqualTo(0.625);
    }

    @Test
    void importFromAnAlreadyDeletedSourceSucceedsWithoutRecreatingItsIdAsProvenance() {
        Learner sourceLearner = new Learner();
        sourceLearner.setSkillpilotId("deleted-export-source");
        learnerRepository.saveAndFlush(sourceLearner);
        var signedExport = learnerService.exportLearner(sourceLearner.getSkillpilotId());
        learnerRepository.delete(sourceLearner);
        learnerRepository.flush();

        assertThatCode(() -> learnerService.importLearner(learnerId, signedExport))
                .doesNotThrowAnyException();

        Learner importedLearner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(importedLearner.getCopySources()).isEmpty();
    }

    @Test
    void signedExportAndImportCarryOnlyTheLearnerOwnedPortablePlans() throws Exception {
        selectCompletedCanonicalMathCurriculum();
        Learner targetConfiguration = learnerRepository.findById(learnerId).orElseThrow();

        Learner source = new Learner();
        source.setSkillpilotId("personal-plan-export-source");
        source.setSelectedCurriculum(targetConfiguration.getSelectedCurriculum());
        source.setPersonalCurriculum(targetConfiguration.getPersonalCurriculum());
        source.setFollowLearningPlans(true);
        learnerRepository.saveAndFlush(source);

        var scope = learnerService.getPlanningScope(
                source.getSkillpilotId(),
                CANONICAL_MATH_LANDSCAPE_ID);
        String atomicGoalId = scope.openAtomicGoalIds().get(0);
        var blocks = List.of(new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "math-section",
                "learning",
                COMPOSITION_HE_G9_MATH_ROOT_SCOPE_ID,
                "Mathematik",
                java.time.LocalDate.parse("2026-09-01"),
                java.time.LocalDate.parse("2026-09-30"),
                null,
                List.of(atomicGoalId)));
        LearnerLearningPlan sourcePlan = new LearnerLearningPlan();
        sourcePlan.setLearner(source);
        sourcePlan.setLandscapeId(CANONICAL_MATH_LANDSCAPE_ID);
        sourcePlan.setCurriculumId(scope.curriculumId());
        sourcePlan.setScopeFingerprint(learnerService.learningPlanFingerprint(
                source.getSkillpilotId(),
                CANONICAL_MATH_LANDSCAPE_ID,
                blocks));
        sourcePlan.setRevision(7);
        sourcePlan.setPlanLabel("Mein Matheplan");
        sourcePlan.setBlocksJson(objectMapper.writeValueAsString(blocks));
        sourcePlan.setCapturedAt(scope.capturedAt());
        sourcePlan = learnerLearningPlanRepository.saveAndFlush(sourcePlan);
        java.util.UUID sourcePlanId = sourcePlan.getId();

        var signed = learnerService.exportLearner(source.getSkillpilotId());
        assertThat(signed.data().learningPlans())
                .singleElement()
                .satisfies(portable -> {
                    assertThat(portable.landscapeId()).isEqualTo(CANONICAL_MATH_LANDSCAPE_ID);
                    assertThat(portable.planLabel()).isEqualTo("Mein Matheplan");
                    assertThat(portable.blocks().get(0).atomicGoalIds()).containsExactly(atomicGoalId);
                });
        String portableJson = objectMapper.writeValueAsString(signed.data().learningPlans());
        assertThat(portableJson)
                .doesNotContain(source.getSkillpilotId())
                .doesNotContain("teacher")
                .doesNotContain("classId")
                .doesNotContain("planId")
                .doesNotContain("scopeFingerprint")
                .doesNotContain("revision");

        learnerService.importLearner(learnerId, signed);

        Learner imported = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(imported.getFollowLearningPlans()).isTrue();
        assertThat(learnerLearningPlanRepository
                        .findByLearner_SkillpilotIdOrderByLandscapeIdAsc(learnerId))
                .singleElement()
                .satisfies(plan -> {
                    assertThat(plan.getId()).isNotEqualTo(sourcePlanId);
                    assertThat(plan.getRevision()).isEqualTo(1);
                    assertThat(plan.getPlanLabel()).isEqualTo("Mein Matheplan");
                    assertThat(plan.getBlocksJson()).contains(atomicGoalId);
                });
    }

    @Test
    void importAcceptsLegacySignedPayloadWithoutLearningPlansField() throws Exception {
        Learner source = new Learner();
        source.setSkillpilotId("legacy-no-plan-field-source");
        learnerRepository.saveAndFlush(source);
        var data = new com.skillpilot.backend.api.LearnerDataDTO(
                source,
                Map.of(),
                List.of(),
                Set.of(),
                null);

        var legacyJson = objectMapper.createObjectNode();
        legacyJson.set("learner", objectMapper.valueToTree(source));
        legacyJson.set("mastery", objectMapper.valueToTree(Map.of()));
        legacyJson.set("plannedGoals", objectMapper.valueToTree(List.of()));
        legacyJson.set("copySources", objectMapper.valueToTree(Set.of()));
        String legacySerialized = objectMapper.writeValueAsString(legacyJson);
        String currentSerialized = objectMapper.writeValueAsString(data);
        assertThat(currentSerialized).isEqualTo(legacySerialized);
        assertThat(currentSerialized).doesNotContain("learningPlans", "followLearningPlans");

        String signingSecret = (String) ReflectionTestUtils.getField(learnerService, "signingSecret");
        javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(
                signingSecret.getBytes(java.nio.charset.StandardCharsets.UTF_8),
                "HmacSHA256"));
        String legacySignature = java.util.HexFormat.of().formatHex(mac.doFinal(
                legacySerialized.getBytes(java.nio.charset.StandardCharsets.UTF_8)));

        assertThatCode(() -> learnerService.importLearner(
                        learnerId,
                        new com.skillpilot.backend.api.SignedLearnerDataDTO(data, legacySignature)))
                .doesNotThrowAnyException();
    }

    // A signed plan that names a goal outside the subject scope used to refuse the whole backup.
    // Since the Product Owner decision of 25 November 2026 the learning results are restored and
    // the plan is kept as outdated: no reader follows it, and saving a plan with the same block is
    // still refused.
    @Test
    void signedPlanImportKeepsAPlanWithAtomicGoalsOutsideThePersonalSubjectScopeAsOutdated() {
        selectCompletedCanonicalMathCurriculum();
        Learner targetConfiguration = learnerRepository.findById(learnerId).orElseThrow();
        Learner source = new Learner();
        source.setSkillpilotId("invalid-plan-source");
        source.setSelectedCurriculum(targetConfiguration.getSelectedCurriculum());
        source.setPersonalCurriculum(targetConfiguration.getPersonalCurriculum());
        learnerRepository.saveAndFlush(source);

        var invalidBlock = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "foreign-section",
                "learning",
                COMPOSITION_HE_G9_MATH_ROOT_SCOPE_ID,
                "Fachfremder Inhalt",
                java.time.LocalDate.parse("2026-09-01"),
                java.time.LocalDate.parse("2026-09-30"),
                null,
                List.of(CANONICAL_PHYSICS_ROOT_SCOPE_ID));
        var portable = new com.skillpilot.backend.api.LearnerLearningPlanApi.PortablePlan(
                CANONICAL_MATH_LANDSCAPE_ID,
                "Manipulierter Plan",
                List.of(invalidBlock));
        var data = new com.skillpilot.backend.api.LearnerDataDTO(
                source,
                Map.of(CANONICAL_MATH_ORIENTATION_ID, new com.skillpilot.backend.api.MasteryEntryDTO(
                        1.0, java.time.Instant.parse("2026-09-02T08:00:00Z"))),
                List.of(),
                Set.of(),
                List.of(portable));
        String signature = ReflectionTestUtils.invokeMethod(
                learnerService,
                "calculateSignature",
                data);

        learnerService.importLearner(
                learnerId,
                new com.skillpilot.backend.api.SignedLearnerDataDTO(data, signature));

        assertThat(learnerService.getMastery(learnerId)).containsEntry(CANONICAL_MATH_ORIENTATION_ID, 1.0);
        var stored = learnerLearningPlanRepository
                .findByLearner_SkillpilotIdOrderByLandscapeIdAsc(learnerId);
        assertThat(stored).singleElement().satisfies(plan -> {
            assertThat(plan.getLandscapeId()).isEqualTo(CANONICAL_MATH_LANDSCAPE_ID);
            assertThat(plan.getCurriculumId())
                    .isEqualTo(com.skillpilot.backend.domain.LearnerLearningPlan.RESTORED_OUTDATED_CURRICULUM_ID);
        });
        var today = java.time.LocalDate.parse("2026-09-02");
        assertThat(learnerLearningPlanService.getPlans(learnerId, today).plans()).singleElement().satisfies(plan -> {
            assertThat(plan.stale()).isTrue();
            assertThat(plan.nextEligibleGoal()).isNull();
            assertThat(plan.canContinue()).isFalse();
        });
        assertThat(learnerService.isLearningPlanCompatible(
                learnerId, stored.getFirst().getCurriculumId(), CANONICAL_MATH_LANDSCAPE_ID, List.of(invalidBlock)))
                .isFalse();
        // The same block is refused when a plan is saved, also over the outdated plan.
        long revision = stored.getFirst().getRevision();
        assertThatThrownBy(() -> learnerLearningPlanService.upsert(
                        learnerId,
                        CANONICAL_MATH_LANDSCAPE_ID,
                        new com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest(
                                revision, "Manipulierter Plan", List.of(invalidBlock)),
                        today))
                .isInstanceOfSatisfying(ResponseStatusException.class, exception ->
                        assertThat(exception.getStatusCode())
                                .isEqualTo(org.springframework.http.HttpStatus.BAD_REQUEST));
        assertThat(learnerLearningPlanRepository
                .findByLearner_SkillpilotIdOrderByLandscapeIdAsc(learnerId)).singleElement().satisfies(plan ->
                        assertThat(plan.getCurriculumId()).isEqualTo(
                                com.skillpilot.backend.domain.LearnerLearningPlan.RESTORED_OUTDATED_CURRICULUM_ID));
    }

    @Test
    void learningPlanBlockFocusMustStayInSubjectAndContainItsMaterializedAtoms() {
        selectCompletedCanonicalMathCurriculum();
        var scope = learnerService.getPlanningScope(
                learnerId,
                CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(scope.scopeAtomicGoalIds()).contains(CANONICAL_MATH_ORIENTATION_ID);

        var validBlock = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "math-root",
                "learning",
                COMPOSITION_HE_G9_MATH_ROOT_SCOPE_ID,
                "Mathematik",
                java.time.LocalDate.parse("2026-09-01"),
                java.time.LocalDate.parse("2026-09-30"),
                null,
                List.of(CANONICAL_MATH_ORIENTATION_ID));
        assertThatCode(() -> learnerService.validateLearningPlanBlockFoci(
                        learnerId,
                        CANONICAL_MATH_LANDSCAPE_ID,
                        List.of(validBlock)))
                .doesNotThrowAnyException();

        var foreignFocus = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "foreign-focus",
                "learning",
                CANONICAL_PHYSICS_ROOT_SCOPE_ID,
                "Falsches Fach",
                validBlock.startDate(),
                validBlock.endDate(),
                null,
                validBlock.atomicGoalIds());
        var unrelatedMathFocus = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "unrelated-focus",
                "learning",
                COMPOSITION_J8_SCOPE_ID,
                "Falscher Abschnitt",
                validBlock.startDate(),
                validBlock.endDate(),
                null,
                validBlock.atomicGoalIds());

        for (var invalid : List.of(foreignFocus, unrelatedMathFocus)) {
            assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                            learnerId,
                            CANONICAL_MATH_LANDSCAPE_ID,
                            List.of(invalid)))
                    .isInstanceOfSatisfying(ResponseStatusException.class, exception ->
                            assertThat(exception.getStatusCode())
                                    .isEqualTo(org.springframework.http.HttpStatus.BAD_REQUEST));
        }
    }

    @Test
    void multiRootPreparationValidatesTheUnionAndRejectsOutsidersEvenWhenInactive() {
        selectCompletedCanonicalMathCurriculum();
        var atoms = learnerService.getPlanningScope(learnerId, CANONICAL_MATH_LANDSCAPE_ID).scopeAtomicGoalIds();
        String first = atoms.get(0);
        String second = atoms.get(1);
        String outside = atoms.get(2);
        var valid = new LearnerLearningPlanApi.Block("prep", "learning", first, "Vorbereitung",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-30"), null,
                List.of(first, second), List.of(first, second), true);
        assertThatCode(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, CANONICAL_MATH_LANDSCAPE_ID, List.of(valid))).doesNotThrowAnyException();
        for (Boolean active : List.of(true, false)) {
            var outsider = new LearnerLearningPlanApi.Block(valid.id(), valid.kind(), first, valid.title(),
                    valid.startDate(), valid.endDate(), null, List.of(first, outside), valid.goalIds(), active);
            var foreignRoot = new LearnerLearningPlanApi.Block(valid.id(), valid.kind(), first, valid.title(),
                    valid.startDate(), valid.endDate(), null, List.of(first),
                    List.of(first, CANONICAL_PHYSICS_ROOT_SCOPE_ID), active);
            for (var invalid : List.of(outsider, foreignRoot)) {
                assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                        learnerId, CANONICAL_MATH_LANDSCAPE_ID, List.of(invalid)))
                        .isInstanceOfSatisfying(ResponseStatusException.class, exception ->
                                assertThat(exception.getStatusCode()).isEqualTo(org.springframework.http.HttpStatus.BAD_REQUEST));
            }
        }
    }

    @Test
    void inactiveBlocksDoNotCreatePrerequisiteOrderingConflictsOrLoseTheirContents() {
        var inactive = new LearnerLearningPlanApi.Block("later-prerequisite", "learning", "topic-a", "Pausiert",
                LocalDate.parse("2026-09-30"), LocalDate.parse("2026-09-30"), null,
                List.of("atom-b", "atom-a"), List.of("topic-a", "topic-b"), false);
        var active = new LearnerLearningPlanApi.Block("active", "learning", "topic-b", "Aktiv",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-01"), null,
                List.of("atom-b"), List.of("topic-b"), true);
        assertThat(learnerService.orderLearningPlanBlocksForPrerequisites(
                List.of(active, inactive), Map.of("atom-b", List.of("atom-a"))))
                .containsExactly(active, inactive);
        assertThat(learnerService.orderLearningPlanBlocksForPrerequisites(
                List.of(inactive), Map.of("atom-b", List.of("atom-a"))))
                .containsExactly(inactive);
    }

    @Test
    void milestoneTopicsAllowMasteredTargetsButRejectForeignAndUnknownRoots() {
        selectCompletedCanonicalMathCurriculum();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, CANONICAL_MATH_ORIENTATION_ID, 1.0));
        var valid = new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                null, null, LocalDate.parse("2026-09-30"), null,
                List.of(COMPOSITION_HE_G9_MATH_ROOT_SCOPE_ID, CANONICAL_MATH_ORIENTATION_ID));

        assertThatCode(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, CANONICAL_MATH_LANDSCAPE_ID, List.of(valid))).doesNotThrowAnyException();
        assertThat(learnerService.getPlanningScope(learnerId, CANONICAL_MATH_LANDSCAPE_ID)
                .openAtomicGoalIds()).doesNotContain(CANONICAL_MATH_ORIENTATION_ID);

        for (String invalidId : List.of(CANONICAL_PHYSICS_ROOT_SCOPE_ID, "unknown-topic")) {
            var invalid = new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                    null, null, valid.date(), null, List.of(CANONICAL_MATH_ORIENTATION_ID, invalidId));
            assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                    learnerId, CANONICAL_MATH_LANDSCAPE_ID, List.of(invalid)))
                    .isInstanceOfSatisfying(ResponseStatusException.class, exception ->
                            assertThat(exception.getStatusCode())
                                    .isEqualTo(org.springframework.http.HttpStatus.BAD_REQUEST));
        }
    }

    @Test
    void learningPlanActivationGuardPreservesAnotherUnmasteredActiveGoal() {
        selectCompletedCanonicalMathCurriculum();
        var scope = learnerService.getPlanningScope(learnerId, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(scope.openAtomicGoalIds()).hasSizeGreaterThan(1);
        String activeGoalId = scope.openAtomicGoalIds().get(0);
        String proposedGoalId = scope.openAtomicGoalIds().get(1);
        learnerService.setPlannedGoals(learnerId, Set.of(COMPOSITION_HE_G9_MATH_ROOT_SCOPE_ID));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(activeGoalId);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);

        assertThatThrownBy(() -> learnerService.assertLearningPlanMayActivateGoal(
                        learnerId,
                        proposedGoalId))
                .isInstanceOfSatisfying(ResponseStatusException.class, exception ->
                        assertThat(exception.getStatusCode())
                                .isEqualTo(org.springframework.http.HttpStatus.CONFLICT));
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                .isEqualTo(activeGoalId);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(COMPOSITION_HE_G9_MATH_ROOT_SCOPE_ID);

        assertThatCode(() -> learnerService.assertLearningPlanMayActivateGoal(
                        learnerId,
                        activeGoalId))
                .doesNotThrowAnyException();

        masteryRepository.saveAndFlush(new Mastery(learner, activeGoalId, 1.0));
        assertThatCode(() -> learnerService.assertLearningPlanMayActivateGoal(
                        learnerId,
                        proposedGoalId))
                .doesNotThrowAnyException();
    }

    @Test
    void learnerPlanPersistsPrerequisitesBeforeDependentsWithoutReorderingUnrelatedBlocks() {
        selectCompletedCanonicalMathCurriculum();
        var scope = learnerService.getPlanningScope(learnerId, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(scope.openAtomicGoalIds())
                .contains(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID);
        var reversed = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "representations",
                "learning",
                CANONICAL_REPRESENTATION_CLUSTER_ID,
                "Darstellungen",
                java.time.LocalDate.parse("2026-09-01"),
                java.time.LocalDate.parse("2026-09-02"),
                null,
                List.of(CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_CHOOSE_REPRESENTATION_ID));

        var created = learnerLearningPlanService.upsert(
                learnerId,
                CANONICAL_MATH_LANDSCAPE_ID,
                new com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest(
                        0L,
                        "Topologischer Plan",
                        List.of(reversed)),
                java.time.LocalDate.parse("2026-09-01"));

        assertThat(created.blocks().get(0).atomicGoalIds()).containsExactly(
                CANONICAL_CHOOSE_REPRESENTATION_ID,
                CANONICAL_CREATE_REPRESENTATION_ID);
        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                created.blocks(), LocalDate.parse("2026-09-01"))).hasSize(1);
        assertThat(learnerLearningPlanRepository
                        .findByLearner_SkillpilotIdAndLandscapeId(
                                learnerId,
                                CANONICAL_MATH_LANDSCAPE_ID))
                .get()
                .extracting(LearnerLearningPlan::getBlocksJson)
                .asString()
                .contains(CANONICAL_CHOOSE_REPRESENTATION_ID)
                .contains(CANONICAL_CREATE_REPRESENTATION_ID);
    }

    @Test
    void learnerPlanKeepsAnAlreadyDueValidCrossBlockOrderExactly() {
        selectCompletedCanonicalMathCurriculum();
        var prerequisiteBlock = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "same-due-prerequisites",
                "learning",
                null,
                "Voraussetzungen am selben Tag",
                java.time.LocalDate.parse("2026-09-07"),
                java.time.LocalDate.parse("2026-09-09"),
                null,
                List.of(
                        CANONICAL_MATH_SEK_ONE_ORIENTATION_ID,
                        CANONICAL_CHOOSE_REPRESENTATION_ID,
                        J8_EXAM_TASK_3_ID));
        var dependentBlock = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "later-dependent",
                "learning",
                null,
                "Spaeteres abhaengiges Ziel",
                java.time.LocalDate.parse("2026-09-08"),
                java.time.LocalDate.parse("2026-09-08"),
                null,
                List.of(CANONICAL_CREATE_REPRESENTATION_ID));

        assertThat(learnerService.orderLearningPlanBlocksByPrerequisites(
                        learnerId,
                        List.of(prerequisiteBlock, dependentBlock)))
                .containsExactly(prerequisiteBlock, dependentBlock);
    }

    @Test
    void learnerPlanKeepsAuthoredOrderWhenGlobalSlotsAlreadyPutPrerequisiteFirst() {
        selectCompletedCanonicalMathCurriculum();
        var prerequisiteBlock = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "prerequisite-block",
                "learning",
                null,
                "Voraussetzung und unabhaengiges Ziel",
                java.time.LocalDate.parse("2026-09-07"),
                java.time.LocalDate.parse("2026-09-08"),
                null,
                List.of(
                        CANONICAL_MATH_SEK_ONE_ORIENTATION_ID,
                        CANONICAL_CHOOSE_REPRESENTATION_ID));
        var dependentBlock = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "dependent-block",
                "learning",
                null,
                "Abhaengiges Ziel",
                java.time.LocalDate.parse("2026-09-07"),
                java.time.LocalDate.parse("2026-09-08"),
                null,
                List.of(CANONICAL_CREATE_REPRESENTATION_ID));

        var ordered = learnerService.orderLearningPlanBlocksByPrerequisites(
                learnerId,
                List.of(prerequisiteBlock, dependentBlock));

        assertThat(ordered).extracting(com.skillpilot.backend.api.LearnerLearningPlanApi.Block::id)
                .containsExactly("prerequisite-block", "dependent-block");
        assertThat(ordered.get(0).startDate()).isEqualTo(prerequisiteBlock.startDate());
        assertThat(ordered.get(0).endDate()).isEqualTo(prerequisiteBlock.endDate());
        assertThat(ordered.get(0).atomicGoalIds()).containsExactly(
                CANONICAL_MATH_SEK_ONE_ORIENTATION_ID,
                CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(ordered.get(1)).isEqualTo(dependentBlock);
        assertThat(learnerService.orderLearningPlanBlocksByPrerequisites(learnerId, ordered))
                .containsExactlyElementsOf(ordered);
    }

    @Test
    void learnerPlanRejectsTiedDependentFirstBlockThatCannotMoveBehindPrerequisites() {
        var blockA = learningPlanBlock(
                "block-a",
                "2026-09-07",
                "2026-09-08",
                List.of("a0", "a1"));
        var blockB = learningPlanBlock(
                "block-b",
                "2026-09-07",
                "2026-09-08",
                List.of("b0", "b1"));
        Map<String, Set<String>> prerequisitesByDependent = Map.of(
                "a0", Set.of("b0", "b1"),
                "a1", Set.of("b1"),
                "b0", Set.of(),
                "b1", Set.of());

        assertThatThrownBy(() -> learnerService.orderLearningPlanBlocksForPrerequisites(
                        List.of(blockA, blockB),
                        prerequisitesByDependent))
                .isInstanceOf(LearningPlanPrerequisiteScheduleConflictException.class);
    }

    @Test
    void learnerPlanRejectsDependentFirstGlobalSlotWithoutAReorderPosition() {
        var prerequisiteBlock = learningPlanBlock(
                "prerequisite-block",
                "2026-09-07",
                "2026-09-11",
                List.of("prerequisite"));
        var dependentBlock = learningPlanBlock(
                "dependent-block",
                "2026-09-07",
                "2026-09-11",
                List.of("dependent"));

        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                List.of(dependentBlock, prerequisiteBlock),
                LocalDate.parse("2026-09-08")))
                .containsExactly("dependent");
        assertThatThrownBy(() -> learnerService.orderLearningPlanBlocksForPrerequisites(
                        List.of(dependentBlock, prerequisiteBlock),
                        Map.of(
                                "prerequisite", Set.of(),
                                "dependent", Set.of("prerequisite"))))
                .isInstanceOf(LearningPlanPrerequisiteScheduleConflictException.class);
    }

    @Test
    void learnerPlanKeepsDensePrefixWhenPrerequisiteAndDependentShareFinalSlotDate() {
        var prerequisiteBlock = learningPlanBlock(
                "dense-prerequisite-block",
                "2026-09-01",
                "2026-09-02",
                List.of("unrelated-0", "unrelated-1", "prerequisite"));
        var dependentBlock = learningPlanBlock(
                "dependent-block",
                "2026-09-01",
                "2026-09-02",
                List.of("dependent"));

        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                List.of(prerequisiteBlock, dependentBlock),
                LocalDate.parse("2026-09-01")))
                .containsExactly("unrelated-0", "unrelated-1");

        var ordered = learnerService.orderLearningPlanBlocksForPrerequisites(
                List.of(prerequisiteBlock, dependentBlock),
                Map.of(
                        "unrelated-0", Set.of(),
                        "unrelated-1", Set.of(),
                        "prerequisite", Set.of(),
                        "dependent", Set.of("prerequisite")));

        assertThat(ordered.get(0).atomicGoalIds())
                .containsExactly("unrelated-0", "unrelated-1", "prerequisite");
        assertThat(ordered.get(1)).isEqualTo(dependentBlock);
    }

    @Test
    void learnerPlanKeepsPrefixWhenGlobalSlotsAlreadyMakePrerequisiteDueEarlier() {
        var prerequisiteBlock = learningPlanBlock(
                "prerequisite-block",
                "2026-09-01",
                "2026-09-03",
                List.of("independent-a", "prerequisite"));
        var dependentBlock = learningPlanBlock(
                "dependent-block",
                "2026-09-01",
                "2026-09-03",
                List.of("independent-b", "dependent"));

        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                List.of(prerequisiteBlock, dependentBlock),
                LocalDate.parse("2026-09-02")))
                .containsExactly("independent-a", "prerequisite", "independent-b");

        var ordered = learnerService.orderLearningPlanBlocksForPrerequisites(
                List.of(prerequisiteBlock, dependentBlock),
                Map.of(
                        "independent-a", Set.of(),
                        "prerequisite", Set.of(),
                        "independent-b", Set.of(),
                        "dependent", Set.of("prerequisite")));

        assertThat(ordered.get(0).atomicGoalIds())
                .containsExactly("independent-a", "prerequisite");
        assertThat(ordered.get(1)).isEqualTo(dependentBlock);
    }

    @Test
    void learnerPlanRejectsMoreThanOneThousandActiveWorkdaysBeforeDueSweep() {
        LocalDate start = LocalDate.parse("2026-01-01");
        var oversizedBlock = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "oversized-block",
                "learning",
                null,
                "oversized-block",
                start,
                start.plusDays(1_400),
                null,
                List.of("goal"));

        assertThatThrownBy(() -> learnerService.orderLearningPlanBlocksForPrerequisites(
                        List.of(oversizedBlock),
                        Map.of("goal", Set.of())))
                .isInstanceOf(LearningPlanPrerequisiteScheduleConflictException.class);
    }

    @Test
    void learnerPlanAcceptsDenseValidPrerequisitesWithoutADayByGoalSweep() {
        List<String> goalIds = new ArrayList<>();
        Map<String, Set<String>> prerequisitesByDependent = new LinkedHashMap<>();
        for (int index = 0; index < 320; index++) {
            String goalId = "budget-goal-" + index;
            prerequisitesByDependent.put(goalId, new LinkedHashSet<>(goalIds));
            goalIds.add(goalId);
        }
        LocalDate start = LocalDate.parse("2026-01-01");
        var denseBlock = learningPlanBlock(
                "dense-budget-block",
                start.toString(),
                start.plusDays(1_399).toString(),
                goalIds);

        assertThat(learnerService.orderLearningPlanBlocksForPrerequisites(
                        List.of(denseBlock),
                        prerequisitesByDependent))
                .containsExactly(denseBlock);
    }

    @Test
    void learnerPlanRejectsDependentScheduledBeforeItsPrerequisiteAcrossBlocks() {
        selectCompletedCanonicalMathCurriculum();
        var dependent = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "dependent",
                "learning",
                null,
                "Abhaengiges Ziel",
                java.time.LocalDate.parse("2026-09-01"),
                java.time.LocalDate.parse("2026-09-01"),
                null,
                List.of(CANONICAL_CREATE_REPRESENTATION_ID));
        var prerequisite = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "prerequisite",
                "learning",
                null,
                "Voraussetzung",
                java.time.LocalDate.parse("2026-09-02"),
                java.time.LocalDate.parse("2026-09-02"),
                null,
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID));

        assertThatThrownBy(() -> learnerService.orderLearningPlanBlocksByPrerequisites(
                        learnerId,
                        List.of(dependent, prerequisite)))
                .isInstanceOfSatisfying(
                        LearningPlanPrerequisiteScheduleConflictException.class,
                        exception ->
                        assertThat(exception.getStatusCode())
                                .isEqualTo(org.springframework.http.HttpStatus.BAD_REQUEST));
    }

    /**
     * The order of a stored plan is checked when it is saved, not when it is read (Product Owner,
     * 7 December 2026). The pattern is the measurement of case 4 of the course boundary, where the
     * first day holds {@code 6f896466} and the second {@code 50877233}, which a correction of the
     * catalog made a prerequisite of the first: here "create" on the first day requires "choose" on
     * the second. Such a plan reads as valid, every offer starts with the prerequisite, an unchanged
     * save, a pause and a backup keep it as held, and an edit is refused only for a new conflict.
     */
    @Test
    void aStoredPlanWhoseOrderALaterPrerequisiteContradictsStaysValidAndOffersThePrerequisiteFirst()
            throws Exception {
        prepareRepresentationLearningPlan();
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        LocalDate day = LocalDate.parse("2026-09-02");
        Clock clock = Clock.fixed(day.atStartOfDay(berlin).toInstant(), berlin);
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock", clock);
        ReflectionTestUtils.setField(learnerService, "learningPlanClock", clock);
        List<LearnerLearningPlanApi.Block> held = List.of(
                new LearnerLearningPlanApi.Block("first", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Erster Tag", day, day, null, List.of(CANONICAL_CREATE_REPRESENTATION_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), true),
                new LearnerLearningPlanApi.Block("second", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Zweiter Tag", day.plusDays(1), day.plusDays(1), null,
                        List.of(CANONICAL_CHOOSE_REPRESENTATION_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), true));
        // The plan as it was saved before the catalog let "create" require "choose".
        LearnerLearningPlan record = learnerLearningPlanRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        record.setBlocksJson(objectMapper.writeValueAsString(held));
        learnerLearningPlanRepository.saveAndFlush(record);
        assertThat(learnerService.learningPlanOrderConflicts(learnerId, held))
                .containsExactly(List.of(CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_CHOOSE_REPRESENTATION_ID));
        assertThatThrownBy(() -> learnerService.orderLearningPlanBlocksByPrerequisites(learnerId, held))
                .isInstanceOf(LearningPlanPrerequisiteScheduleConflictException.class);

        // It reads as valid and as held, and every offer starts with the prerequisite.
        learnerService.setPreferences(learnerId, "SEQUENTIAL", false, null, null, true);
        var read = learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::atomicGoalIds).containsExactly(
                List.of(CANONICAL_CREATE_REPRESENTATION_ID), List.of(CANONICAL_CHOOSE_REPRESENTATION_ID));
        assertThat(learnerLearningPlanService.getPlans(learnerId, day).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isFalse());
        assertThat(read.nextEligibleGoal()).isNotNull()
                .extracting(LearnerLearningPlanApi.NextEligibleGoal::goalId)
                .isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerLearningPlanService.getManualCoachPlanGoals(learnerId, "de")).hasValueSatisfying(choices ->
                assertThat(choices.getFirst()).satisfies(first -> {
                    assertThat(first.goalId()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
                    assertThat(first.planProposal()).isTrue();
                }));
        var resumed = learnerLearningPlanService.resumeExplicitly(
                learnerId, new LearnerLearningPlanApi.ReconcileRequest(day));
        assertThat(resumed.state().activeGoal().id()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);

        // An unchanged save keeps the plan as held.
        var saved = learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(storedMathPlan().getRevision(), "Darstellungen", held), day);
        assertThat(saved.stale()).isFalse();
        assertThat(storedMathPlanBlocks()).isEqualTo(held);
        var backup = learnerService.exportLearner(learnerId);

        // An edit that adds goals the server can order is repaired as before, the old conflict kept.
        var repairable = List.of(
                new LearnerLearningPlanApi.Block("first", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Erster Tag", day.minusDays(2), day, null,
                        List.of(CANONICAL_TEST_STATEMENT_ID, CANONICAL_CLARIFY_STATEMENT_ID,
                                CANONICAL_CREATE_REPRESENTATION_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID, CANONICAL_STATEMENT_CLUSTER_ID), true),
                held.get(1));
        assertThat(learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(storedMathPlan().getRevision(), "Darstellungen", repairable),
                day).stale()).isFalse();
        assertThat(storedMathPlanBlocks()).extracting(LearnerLearningPlanApi.Block::atomicGoalIds).containsExactly(
                List.of(CANONICAL_CLARIFY_STATEMENT_ID, CANONICAL_TEST_STATEMENT_ID,
                        CANONICAL_CREATE_REPRESENTATION_ID),
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID));

        // An edit with a new conflict that no order inside the blocks repairs is refused, and nothing is written.
        long revisionBeforeRefusal = storedMathPlan().getRevision();
        String blocksBeforeRefusal = storedMathPlan().getBlocksJson();
        var newConflict = List.of(
                new LearnerLearningPlanApi.Block("first", "learning", CANONICAL_STATEMENT_CLUSTER_ID,
                        "Erster Tag", day, day, null, List.of(CANONICAL_TEST_STATEMENT_ID),
                        List.of(CANONICAL_STATEMENT_CLUSTER_ID), true),
                new LearnerLearningPlanApi.Block("second", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Zweiter Tag", day.plusDays(1), day.plusDays(1), null,
                        List.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID,
                                CANONICAL_CLARIFY_STATEMENT_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID, CANONICAL_STATEMENT_CLUSTER_ID), true));
        assertThatThrownBy(() -> learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(revisionBeforeRefusal, "Darstellungen", newConflict), day))
                .isInstanceOfSatisfying(LearningPlanPrerequisiteScheduleConflictException.class, exception ->
                        assertThat(exception.getStatusCode()).isEqualTo(org.springframework.http.HttpStatus.BAD_REQUEST));
        assertThat(storedMathPlan().getRevision()).isEqualTo(revisionBeforeRefusal);
        assertThat(storedMathPlan().getBlocksJson()).isEqualTo(blocksBeforeRefusal);

        // A backup restores the plan as it held it, valid and not outdated.
        learnerService.importLearner(learnerId, backup);
        assertThat(storedMathPlan().getCurriculumId())
                .isNotEqualTo(LearnerLearningPlan.RESTORED_OUTDATED_CURRICULUM_ID);
        assertThat(storedMathPlanBlocks()).isEqualTo(held);
        assertThat(learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, day).stale()).isFalse();

        // A pause saves. The conflicts the stored plan tolerates are read with its paused blocks
        // (coordinator decision of 7 December 2026): a pause only hides the conflict the plan had.
        var paused = held.stream().map(block -> block.withActive(false)).toList();
        assertThat(learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(storedMathPlan().getRevision(), "Darstellungen", paused),
                day).stale()).isFalse();
        assertThat(storedMathPlanBlocks()).isEqualTo(paused);
        assertThat(learnerService.storedLearningPlanOrderConflicts(learnerId, CANONICAL_MATH_LANDSCAPE_ID, paused))
                .containsExactly(List.of(CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_CHOOSE_REPRESENTATION_ID));
        // Counter-probe: taking the pause back with a conflict the stored plan has nowhere is refused.
        long pausedRevision = storedMathPlan().getRevision();
        assertThatThrownBy(() -> learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(pausedRevision, "Darstellungen", newConflict), day))
                .isInstanceOf(LearningPlanPrerequisiteScheduleConflictException.class);
        assertThat(storedMathPlan().getRevision()).isEqualTo(pausedRevision);
        assertThat(storedMathPlanBlocks()).isEqualTo(paused);
        // Taking the pause back in the same order saves the plan as it was held.
        var resumedPlan = learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(pausedRevision, "Darstellungen", held), day);
        assertThat(resumedPlan.stale()).isFalse();
        assertThat(storedMathPlanBlocks()).isEqualTo(held);
    }

    /** Counter-probe: a stored plan whose due dates cannot be computed stays outdated when it is read. */
    @Test
    void aStoredPlanWhoseScheduleCannotBeComputedStaysOutdated() throws Exception {
        prepareRepresentationLearningPlan();
        LocalDate day = LocalDate.parse("2026-09-02");
        // More active workdays than the schedule check computes (1,000), in an order that has no conflict.
        List<LearnerLearningPlanApi.Block> tooLong = List.of(
                new LearnerLearningPlanApi.Block("long", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Zu lang", day, day.plusDays(1_500), null,
                        List.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), true));
        LearnerLearningPlan record = storedMathPlan();
        record.setBlocksJson(objectMapper.writeValueAsString(tooLong));
        learnerLearningPlanRepository.saveAndFlush(record);
        var scope = learnerService.getPlanningScope(learnerId, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(LearnerLearningPlanService.normalizeBlocks(tooLong, scope, Set.of(), true)).isEqualTo(tooLong);
        assertThatThrownBy(() -> learnerService.requireComputableLearningPlanSchedule(tooLong))
                .isInstanceOf(LearningPlanPrerequisiteScheduleConflictException.class);

        assertThat(learnerService.isLearningPlanCompatible(
                learnerId, record.getCurriculumId(), CANONICAL_MATH_LANDSCAPE_ID, tooLong)).isFalse();
        assertThat(learnerLearningPlanService.getPlans(learnerId, day).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isTrue());
        assertThat(storedMathPlanBlocks()).isEqualTo(tooLong);

        // A backup with it restores the learning results and keeps the plan as held, marked outdated.
        var backup = learnerService.exportLearner(learnerId);
        masteryRepository.deleteById(new MasteryId(learnerId, CANONICAL_MATH_ORIENTATION_ID));
        learnerService.importLearner(learnerId, backup);
        assertThat(masteryRepository.findById(new MasteryId(learnerId, CANONICAL_MATH_ORIENTATION_ID))).isPresent();
        assertThat(storedMathPlan().getCurriculumId()).isEqualTo(LearnerLearningPlan.RESTORED_OUTDATED_CURRICULUM_ID);
        assertThat(storedMathPlanBlocks()).isEqualTo(tooLong);
        assertThat(learnerLearningPlanService.getPlans(learnerId, day).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isTrue());
    }

    /**
     * Counter-probe of the review of 7 December 2026: the order is checked on saving in two readings, as the plan is
     * and with every paused block active. Pausing two blocks while reversing their order would carry a new conflict
     * in once they are active again; it is refused at once.
     */
    @Test
    void pausingTwoBlocksWhileReversingTheirOrderIsRefused() throws Exception {
        prepareRepresentationLearningPlan();
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        LocalDate day = LocalDate.parse("2026-09-02");
        Clock clock = Clock.fixed(day.atStartOfDay(berlin).toInstant(), berlin);
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock", clock);
        ReflectionTestUtils.setField(learnerService, "learningPlanClock", clock);
        // "create" requires "choose": the valid order holds "choose" first.
        List<LearnerLearningPlanApi.Block> valid = List.of(
                new LearnerLearningPlanApi.Block("first", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Erster Tag", day, day, null, List.of(CANONICAL_CHOOSE_REPRESENTATION_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), true),
                new LearnerLearningPlanApi.Block("second", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Zweiter Tag", day.plusDays(1), day.plusDays(1), null,
                        List.of(CANONICAL_CREATE_REPRESENTATION_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), true));
        assertThat(learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(storedMathPlan().getRevision(), "Darstellungen", valid),
                day).stale()).isFalse();
        assertThat(storedMathPlanBlocks()).isEqualTo(valid);

        List<LearnerLearningPlanApi.Block> reversedAndPaused = List.of(
                new LearnerLearningPlanApi.Block("first", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Erster Tag", day, day, null, List.of(CANONICAL_CREATE_REPRESENTATION_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), false),
                new LearnerLearningPlanApi.Block("second", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                        "Zweiter Tag", day.plusDays(1), day.plusDays(1), null,
                        List.of(CANONICAL_CHOOSE_REPRESENTATION_ID),
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), false));
        long revision = storedMathPlan().getRevision();
        assertThatThrownBy(() -> learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(revision, "Darstellungen", reversedAndPaused), day))
                .isInstanceOfSatisfying(LearningPlanPrerequisiteScheduleConflictException.class, exception ->
                        assertThat(exception.getStatusCode()).isEqualTo(org.springframework.http.HttpStatus.BAD_REQUEST));
        assertThat(storedMathPlan().getRevision()).isEqualTo(revision);
        assertThat(storedMathPlanBlocks()).isEqualTo(valid);

        // A pause in the same order saves, and so does taking it back.
        var paused = valid.stream().map(block -> block.withActive(false)).toList();
        assertThat(learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(revision, "Darstellungen", paused), day).stale()).isFalse();
        assertThat(learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(storedMathPlan().getRevision(), "Darstellungen", valid),
                day).stale()).isFalse();
        assertThat(storedMathPlanBlocks()).isEqualTo(valid);
    }

    /**
     * Counter-probe of the review of 7 December 2026: a pause changes the due dates of the other blocks, so a conflict
     * can exist in one reading only. Here "choose" lies Monday to Friday and "create", which requires it, Wednesday to
     * Thursday, with a paused block Monday to Friday. Without the pause "create" is due Wednesday and "choose"
     * Thursday; with it active "choose" is due Tuesday. The stored plan keeps the conflict of either reading, so it
     * saves unchanged.
     */
    @Test
    void aStoredConflictThatOnlyThePauseHidesStillLetsThePlanSaveUnchanged() throws Exception {
        prepareRepresentationLearningPlan();
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        LocalDate monday = LocalDate.parse("2026-08-31");
        Clock clock = Clock.fixed(monday.atStartOfDay(berlin).toInstant(), berlin);
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock", clock);
        ReflectionTestUtils.setField(learnerService, "learningPlanClock", clock);
        var choose = new LearnerLearningPlanApi.Block("a", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID, "A",
                monday, monday.plusDays(4), null, List.of(CANONICAL_CHOOSE_REPRESENTATION_ID),
                List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), true);
        var create = new LearnerLearningPlanApi.Block("b", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID, "B",
                monday.plusDays(2), monday.plusDays(3), null, List.of(CANONICAL_CREATE_REPRESENTATION_ID),
                List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), true);
        // The paused block holds a goal of the scope that the order of the other two does not involve.
        String unrelated = learnerService.getPlanningScope(learnerId, CANONICAL_MATH_LANDSCAPE_ID)
                .openAtomicGoalIds().stream().sorted()
                .filter(id -> !Set.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID,
                        CANONICAL_READ_REPRESENTATION_ID).contains(id))
                .filter(id -> learnerService.learningPlanOrderConflicts(learnerId, List.of(choose,
                        pausedBlock(id, monday).withActive(true), create)).isEmpty())
                .findFirst().orElseThrow();
        // In the order a save stores the blocks: by start date.
        List<LearnerLearningPlanApi.Block> held = List.of(choose, pausedBlock(unrelated, monday), create);
        LearnerLearningPlan record = storedMathPlan();
        record.setBlocksJson(objectMapper.writeValueAsString(held));
        learnerLearningPlanRepository.saveAndFlush(record);
        assertThat(learnerService.learningPlanOrderConflicts(learnerId, held))
                .containsExactly(List.of(CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_CHOOSE_REPRESENTATION_ID));
        assertThat(learnerService.storedLearningPlanOrderConflicts(learnerId, CANONICAL_MATH_LANDSCAPE_ID, held))
                .containsExactly(List.of(CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_CHOOSE_REPRESENTATION_ID));

        assertThat(learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, monday).stale()).isFalse();
        var saved = learnerLearningPlanService.upsert(learnerId, CANONICAL_MATH_LANDSCAPE_ID,
                new LearnerLearningPlanApi.UpsertRequest(storedMathPlan().getRevision(), "Darstellungen", held), monday);
        assertThat(saved.stale()).isFalse();
        assertThat(storedMathPlanBlocks()).isEqualTo(held);
    }

    private static LearnerLearningPlanApi.Block pausedBlock(String goalId, LocalDate monday) {
        return new LearnerLearningPlanApi.Block("c", "learning", null, "C", monday, monday.plusDays(4), null,
                List.of(goalId), null, false);
    }

    private LearnerLearningPlan storedMathPlan() {
        return learnerLearningPlanRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
    }

    private List<LearnerLearningPlanApi.Block> storedMathPlanBlocks() throws Exception {
        return objectMapper.readValue(storedMathPlan().getBlocksJson(),
                new com.fasterxml.jackson.core.type.TypeReference<>() { });
    }

    /**
     * The handoff after a passed goal starts the plan's next goal only with AutoPilot on; with it off
     * the learner chooses (Product Owner, 1 December 2026, issue #230).
     */
    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void followedPlanStartsExplicitlyThenHandsOffAfterCompletionOnlyWithAutopilot(boolean autoPilot) {
        prepareRepresentationLearningPlan();
        replaceRepresentationLearningPlanSchedule(
                LocalDate.parse("2026-09-02"),
                LocalDate.parse("2026-09-02"),
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID));
        learnerService.setPreferences(learnerId, "SEQUENTIAL", autoPilot, null, null, true);

        var beforeExplicitStart = learnerService.getLearnerState(learnerId);
        assertThat(beforeExplicitStart.activeGoal()).isNull();
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();

        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);
        var completion = learnerService.setMastery(
                learnerId,
                new MasteryUpdateRequest(
                        Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0),
                        CANONICAL_CHOOSE_REPRESENTATION_ID));

        if (autoPilot) {
            assertThat(completion.activeGoal()).isNotNull();
            assertThat(completion.activeGoal().id())
                    .isEqualTo(CANONICAL_CREATE_REPRESENTATION_ID);
            assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                    .isEqualTo(CANONICAL_CREATE_REPRESENTATION_ID);
        } else {
            assertThat(completion.activeGoal()).isNull();
            assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
            // The plan's next goal stays the learner's choice.
            assertThat(learnerLearningPlanService.getManualCoachPlanGoals(learnerId, "de")).hasValueSatisfying(choices ->
                    assertThat(choices).extracting(LearnerLearningPlanService.CoachPlanGoal::goalId)
                            .startsWith(CANONICAL_CREATE_REPRESENTATION_ID));
        }
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_REPRESENTATION_CLUSTER_ID);
    }

    @Test
    void completingDailyQuotaStopsAutomaticHandoffDespiteEligibleOverdueGoals() {
        prepareRepresentationLearningPlan();
        LocalDate today = LocalDate.parse("2026-09-02");
        replaceRepresentationLearningPlanSchedule(
                today.minusDays(1), today,
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID,
                        CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_READ_REPRESENTATION_ID));
        var before = learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, today);
        var beforeBalance = subjectBalance(today, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(beforeBalance.offenesPeriodenpensum()).isEqualTo(1);
        assertThat(beforeBalance.rueckstand()).isEqualTo(2);
        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                before.blocks(), today.minusDays(1)))
                .contains(CANONICAL_CREATE_REPRESENTATION_ID);
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);

        var completion = learnerService.setMastery(learnerId, new MasteryUpdateRequest(
                Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0), CANONICAL_CHOOSE_REPRESENTATION_ID));

        var afterBalance = subjectBalance(today, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(afterBalance.erfuelltesPeriodenziel()).isEqualTo(1);
        assertThat(afterBalance.offenesPeriodenpensum()).isZero();
        assertThat(afterBalance.rueckstand()).isEqualTo(2);
        assertThat(completion.activeGoal()).isNull();
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        assertThat(learnerService.getUncompactedRichFrontierForFocus(
                learnerId, List.of(CANONICAL_REPRESENTATION_CLUSTER_ID)))
                .extracting(FrontierGoal::id).contains(CANONICAL_CREATE_REPRESENTATION_ID);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(CANONICAL_CREATE_REPRESENTATION_ID, 0.0))
                .isZero();
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId).containsExactly(CANONICAL_REPRESENTATION_CLUSTER_ID);
    }

    @ParameterizedTest
    @ValueSource(strings = { "DAY", "WEEK" })
    void automaticHandoffUsesTheConfiguredPeriodForGoalsScheduledLaterThisWeek(String basisName) {
        prepareRepresentationLearningPlan();
        LocalDate today = LocalDate.parse("2026-09-02");
        LocalDate friday = today.plusDays(2);
        replaceRepresentationLearningPlanSchedule(friday, friday,
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setLearningPlanPeriodBasis(PeriodBasis.valueOf(basisName));
        learnerRepository.saveAndFlush(learner);
        // The handoff after a passed goal runs only with AutoPilot on (1 December 2026).
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        // The learner explicitly starts a permissible goal before its scheduled day.
        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);

        var completion = learnerService.setMastery(learnerId, new MasteryUpdateRequest(
                Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0), CANONICAL_CHOOSE_REPRESENTATION_ID));

        var balance = subjectBalance(today, CANONICAL_MATH_LANDSCAPE_ID);
        if ("WEEK".equals(basisName)) {
            assertThat(balance.offenesPeriodenpensum()).isEqualTo(1);
            assertThat(balance.rueckstand()).isZero();
            assertThat(completion.activeGoal()).isNotNull();
            assertThat(completion.activeGoal().id()).isEqualTo(CANONICAL_CREATE_REPRESENTATION_ID);
        } else {
            assertThat(balance.offenesPeriodenpensum()).isZero();
            assertThat(balance.vorsprung()).isEqualTo(1);
            assertThat(completion.activeGoal()).isNull();
        }
        assertThat(learnerService.getMastery(learnerId)
                .getOrDefault(CANONICAL_CREATE_REPRESENTATION_ID, 0.0)).isZero();
    }

    @Test
    void earlierWorkOnFutureGoalsCoversQuotaAndStopsAutomaticExtraWork() {
        prepareRepresentationLearningPlan();
        LocalDate today = LocalDate.parse("2026-09-02");
        replaceRepresentationLearningPlanSchedule(today, today.plusDays(2),
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID,
                        CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_READ_REPRESENTATION_ID));
        // This mastery was acquired after the plan baseline, with no known completion
        // timestamp. It contributes to I, never to H, and stays in the fixed plan set.
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        var fixedPlan = learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, today);
        assertThat(fixedPlan.blocks()).singleElement().satisfies(block ->
                assertThat(block.atomicGoalIds()).containsExactlyInAnyOrder(
                        CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID,
                        CANONICAL_READ_REPRESENTATION_ID));
        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(fixedPlan.blocks(), today))
                .containsExactly(CANONICAL_CHOOSE_REPRESENTATION_ID);
        masteryRepository.saveAndFlush(new Mastery(learner, CANONICAL_READ_REPRESENTATION_ID, 1.0));
        // Open assessments retain CREATE through the mastered READ intermediate.
        // Only explicit READ contributes to I; no date event contributes to H.
        // Three goals over three days give today's quota of one.
        assertThat(learnerService.getCoachLearnerState(learnerId).levelCompletion().waivedTargetGoalIds())
                .doesNotContain(CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerService.getMastery(learnerId)
                .getOrDefault(CANONICAL_CREATE_REPRESENTATION_ID, 0.0)).isZero();
        assertThat(learnerService.getGoalCompletionsOnDate(learnerId, today)).isEmpty();
        var before = subjectBalance(today, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(before.erfuelltesPeriodenziel()).isEqualTo(1);
        assertThat(before.offenesPeriodenpensum()).isZero();
        assertThat(before.rohsaldo()).isZero();
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        // The learner may explicitly continue after covering today's quota;
        // that extra work must not trigger another automatic task.
        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);

        var completion = learnerService.setMastery(learnerId, new MasteryUpdateRequest(
                Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0), CANONICAL_CHOOSE_REPRESENTATION_ID));

        var balance = subjectBalance(today, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(balance.erfuelltesPeriodenziel()).isEqualTo(1);
        assertThat(balance.offenesPeriodenpensum()).isZero();
        assertThat(balance.vorsprung()).isEqualTo(1);
        assertThat(completion.activeGoal()).isNull();
        assertThat(learnerService.getGoalCompletionsOnDate(learnerId, today))
                .containsOnlyKeys(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerService.getMastery(learnerId)
                .getOrDefault(CANONICAL_CREATE_REPRESENTATION_ID, 0.0)).isZero();
        var afterPlan = learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, today);
        assertThat(afterPlan.blocks()).isEqualTo(fixedPlan.blocks());
        assertThat(afterPlan.revision()).isEqualTo(fixedPlan.revision());
        assertThat(learnerService.getUncompactedRichFrontierForFocus(
                learnerId, List.of(CANONICAL_REPRESENTATION_CLUSTER_ID)))
                .extracting(FrontierGoal::id).contains(CANONICAL_CREATE_REPRESENTATION_ID);
    }

    @Test
    void statusWaitsForConcurrentPeriodAndMasteryUpdateThenReadsOneCommittedState() throws Exception {
        prepareRepresentationLearningPlan();
        LocalDate today = LocalDate.parse("2026-09-02");
        subjectBalance(today, CANONICAL_MATH_LANDSCAPE_ID); // Pin the status clock as well.
        CountDownLatch changesWritten = new CountDownLatch(1);
        CountDownLatch commitAllowed = new CountDownLatch(1);
        CountDownLatch readerStarted = new CountDownLatch(1);
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            Future<?> writer = executor.submit(() -> new TransactionTemplate(transactionManager)
                    .executeWithoutResult(transaction -> {
                        learnerService.acquireLearningPlanMutationLock(learnerId);
                        learnerService.setPreferences(learnerId, null, null, null, null, null, PeriodBasis.WEEK);
                        learnerService.setMastery(learnerId, new MasteryUpdateRequest(
                                Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0),
                                CANONICAL_CHOOSE_REPRESENTATION_ID));
                        changesWritten.countDown();
                        try {
                            assertThat(commitAllowed.await(10, TimeUnit.SECONDS)).isTrue();
                        } catch (InterruptedException exception) {
                            Thread.currentThread().interrupt();
                            throw new IllegalStateException(exception);
                        }
                    }));
            assertThat(changesWritten.await(10, TimeUnit.SECONDS)).isTrue();
            Future<LearnerLearningPlanApi.CollectionResponse> reader = executor.submit(() -> {
                readerStarted.countDown();
                return learnerLearningPlanService.getPlans(learnerId, null, "en");
            });
            assertThat(readerStarted.await(10, TimeUnit.SECONDS)).isTrue();
            assertThatThrownBy(() -> reader.get(200, TimeUnit.MILLISECONDS))
                    .isInstanceOf(java.util.concurrent.TimeoutException.class);
            commitAllowed.countDown();
            writer.get(10, TimeUnit.SECONDS);
            long revisionAfterWrite = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();

            var collection = reader.get(CONCURRENT_COMPLETION_TIMEOUT_SECONDS, TimeUnit.SECONDS);
            assertThat(collection.asOf()).isEqualTo(today);
            assertThat(collection.status().periodBasis()).isEqualTo(PeriodBasis.WEEK);
            assertThat(collection.status().statusText())
                    .isEqualTo("Mathematics: Weekly target 1 of 2 · on track");
            assertThat(collection.status().subjects()).singleElement().satisfies(subject -> {
                assertThat(subject.balance().erfuelltesPeriodenziel()).isEqualTo(1);
                assertThat(subject.balance().offenesPeriodenpensum()).isEqualTo(1);
            });
            assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                    .isEqualTo(revisionAfterWrite);
        } finally {
            commitAllowed.countDown();
            executor.shutdownNow();
            assertThat(executor.awaitTermination(10, TimeUnit.SECONDS)).isTrue();
        }
    }

    @Test
    void periodPreferencePersistsPerLearnerWithoutChangingPlansOrMastery() {
        prepareRepresentationLearningPlan();
        Learner other = learnerService.createLearner();
        var before = learnerLearningPlanRepository.findByLearner_SkillpilotIdAndLandscapeId(
                learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        String blocksBefore = before.getBlocksJson();
        long planRevisionBefore = before.getRevision();
        Map<String, Double> masteryBefore = learnerService.getMastery(learnerId);

        learnerService.setPreferences(learnerId, null, null, null, null, null, PeriodBasis.WEEK);

        assertThat(learnerRepository.findById(learnerId).orElseThrow().getLearningPlanPeriodBasis())
                .isEqualTo(PeriodBasis.WEEK);
        assertThat(learnerRepository.findById(other.getSkillpilotId()).orElseThrow().getLearningPlanPeriodBasis())
                .isEqualTo(PeriodBasis.WEEK);
        var after = learnerLearningPlanRepository.findByLearner_SkillpilotIdAndLandscapeId(
                learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        assertThat(after.getBlocksJson()).isEqualTo(blocksBefore);
        assertThat(after.getRevision()).isEqualTo(planRevisionBefore);
        assertThat(learnerService.getMastery(learnerId)).isEqualTo(masteryBefore);
    }

    /**
     * The automatic reconciliation (the Cockpit calls it whenever plans are followed and no goal is
     * active) starts the plan's next goal only with AutoPilot on; with it off the learner chooses
     * (Product Owner, 1 December 2026, issue #230). An explicit continuation still starts it.
     */
    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void automaticReconciliationStartsAPlanGoalOnlyWithAutopilot(boolean autoPilot) {
        prepareRepresentationLearningPlan();
        Clock planClock = Clock.fixed(Instant.parse("2026-09-02T08:00:00Z"), ZoneId.of("Europe/Berlin"));
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock", planClock);
        ReflectionTestUtils.setField(learnerService, "learningPlanClock", planClock);
        LocalDate today = LocalDate.now(planClock);
        replaceRepresentationLearningPlanSchedule(today, today,
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID));
        learnerService.setPreferences(learnerId, "SEQUENTIAL", autoPilot, null, null, true);
        long revisionBefore = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
        var focusBefore = learnerService.getPlannedGoals(learnerId);

        var reconciled = learnerLearningPlanService.reconcile(learnerId, new LearnerLearningPlanApi.ReconcileRequest(today));

        if (autoPilot) {
            assertThat(reconciled.changed()).isTrue();
            assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                    .isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
            return;
        }
        assertThat(reconciled.changed()).isFalse();
        assertThat(reconciled.activeGoalId()).isNull();
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(learner.getActiveGoalId()).isNull();
        assertThat(learner.getCoachStateRevision()).isEqualTo(revisionBefore);
        assertThat(learnerService.getPlannedGoals(learnerId)).isEqualTo(focusBefore);
        // The plan's next goal is the first choice, and an explicit continuation starts exactly it.
        assertThat(learnerLearningPlanService.getManualCoachPlanGoals(learnerId, "de")).hasValueSatisfying(choices ->
                assertThat(choices.getFirst()).satisfies(first -> {
                    assertThat(first.goalId()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
                    assertThat(first.planProposal()).isTrue();
                }));
        var resumed = learnerLearningPlanService.resumeExplicitly(learnerId, new LearnerLearningPlanApi.ReconcileRequest(today));
        assertThat(resumed.state().activeGoal().id()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
    }

    @Test
    void explicitFurtherLearningStartsFuturePlanAndKeepsPrerequisitesAndScopeIntact() {
        prepareRepresentationLearningPlan();
        LocalDate today = learnerLearningPlanService.getTodayStatus(learnerId, "de").asOf();
        replaceRepresentationLearningPlanSchedule(today.plusDays(1), today.plusDays(7),
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID));
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        var plan = learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, today);
        var masteryBefore = learnerService.getMastery(learnerId);
        var personalBefore = learnerRepository.findById(learnerId).orElseThrow().getPersonalCurriculum();

        assertThat(learnerService.getPersonalCurriculumSubjectIds(learnerId))
                .containsExactly(CANONICAL_MATH_LANDSCAPE_ID);
        var frontier = learnerService.getPersonalCurriculumSubjectFrontier(learnerId, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(frontier).extracting(FrontierGoal::id)
                .contains(CANONICAL_MATH_SEK_ONE_ORIENTATION_ID)
                .doesNotContain(CANONICAL_CREATE_REPRESENTATION_ID);
        // The wider personal scope prioritizes an orientation. The scheduled
        // block still has an eligible goal and must retain selection priority.
        assertThat(learnerService.getUncompactedRichFrontierForFocus(
                learnerId, List.of(CANONICAL_REPRESENTATION_CLUSTER_ID)))
                .extracting(FrontierGoal::id).contains(CANONICAL_CHOOSE_REPRESENTATION_ID)
                .doesNotContain(CANONICAL_CREATE_REPRESENTATION_ID);
        assertThatThrownBy(() -> learnerService.getPersonalCurriculumSubjectFrontier(
                learnerId, CANONICAL_PHYSICS_LANDSCAPE_ID)).isInstanceOf(ResponseStatusException.class);
        var status = learnerLearningPlanService.getTodayStatus(learnerId, "de");
        assertThat(status.periodQuotaFulfilled()).isTrue();
        assertThat(status.statusText()).doesNotContain("im Rückstand");
        assertThat(status.resumeAvailable()).isTrue();
        assertThat(status.automaticResumeAvailable()).isFalse();
        assertThat(learnerLearningPlanService.reconcile(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(today)).changed()).isFalse();

        var continued = learnerLearningPlanService.resumeExplicitly(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(today));

        assertThat(continued.changed()).isTrue();
        assertThat(continued.state().activeGoal().id()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerService.getMastery(learnerId)).isEqualTo(masteryBefore);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getPersonalCurriculum())
                .isEqualTo(personalBefore);
        assertThat(learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, today).blocks())
                .isEqualTo(plan.blocks());
    }

    @Test
    void explicitFurtherLearningLeavesCompletedPlanFocusWithoutInventingMastery() {
        prepareRepresentationLearningPlan();
        LocalDate today = learnerLearningPlanService.getTodayStatus(learnerId, "de").asOf();
        replaceRepresentationLearningPlanSchedule(today.minusDays(7), today.minusDays(1),
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0));
        learnerService.setPlannedGoals(learnerId, Set.of(CANONICAL_CHOOSE_REPRESENTATION_ID));
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        var plan = learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, today);
        var frontier = learnerService.getPersonalCurriculumSubjectFrontier(learnerId, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(frontier).isNotEmpty();
        assertThat(frontier).extracting(FrontierGoal::id).doesNotContain(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerLearningPlanService.getTodayStatus(learnerId, "de").resumeAvailable()).isTrue();

        var continued = learnerLearningPlanService.switchPlan(learnerId, plan.planId(),
                new LearnerLearningPlanApi.ContinueRequest(plan.revision(), today));

        assertThat(continued.changed()).isTrue();
        assertThat(continued.activeGoalId()).isIn(frontier.stream().map(FrontierGoal::id).toList());
        assertThat(learnerService.getMastery(learnerId).getOrDefault(continued.activeGoalId(), 0.0)).isZero();
        assertThat(learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, today).revision())
                .isEqualTo(plan.revision());
    }

    @Test
    void storedMasteryAloneDoesNotHideRemainingVerifiedRecallTargets() {
        selectCompletedCanonicalMathCurriculum();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        var scope = learnerService.getPlanningScope(learnerId, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(learnerService.getPersonalCurriculumAtomicTargetsByLandscape(learnerId)
                .get(CANONICAL_MATH_LANDSCAPE_ID))
                .containsExactlyInAnyOrderElementsOf(scope.scopeAtomicGoalIds());
        masteryRepository.saveAllAndFlush(scope.scopeAtomicGoalIds().stream()
                .map(id -> new Mastery(learner, id, 1.0)).toList());
        // The cards of a goal can be checked from the day after it was passed.
        com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome(jdbc, learnerId);

        // Memory targets derive their real completion from Verified Recall;
        // ordinary stored mastery must not make the personal subject look complete.
        var open = learnerService.getPlanningScope(learnerId, CANONICAL_MATH_LANDSCAPE_ID).openAtomicGoalIds();
        assertThat(open).isNotEmpty();
        assertThat(learnerService.getPersonalCurriculumSubjectFrontier(learnerId, CANONICAL_MATH_LANDSCAPE_ID))
                .extracting(FrontierGoal::id).containsExactlyInAnyOrderElementsOf(open);
    }

    @Test
    void completingAnUnrelatedGoalDoesNotStartTheFirstGoalOfAStoredPlan() {
        prepareRepresentationLearningPlan();
        learnerService.setPreferences(learnerId, "SEQUENTIAL", false, null, null, true);
        learnerService.setPlannedGoals(learnerId, Set.of(CANONICAL_MATH_ROOT_SCOPE_ID));
        assertThat(learnerService.getRichFrontier(learnerId))
                .extracting(FrontierGoal::id)
                .contains(CANONICAL_MATH_SEK_ONE_ORIENTATION_ID);
        learnerService.setActiveGoal(learnerId, CANONICAL_MATH_SEK_ONE_ORIENTATION_ID);

        var completion = learnerService.setMastery(
                learnerId,
                new MasteryUpdateRequest(
                        Map.of(CANONICAL_MATH_SEK_ONE_ORIENTATION_ID, 1.0),
                        CANONICAL_MATH_SEK_ONE_ORIENTATION_ID));

        assertThat(completion.activeGoal()).isNull();
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_MATH_ROOT_SCOPE_ID);
    }

    @Test
    void followedPlanKeepsAnUnfinishedActiveGoal() {
        prepareRepresentationLearningPlan();
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);

        var unfinished = learnerService.setMastery(
                learnerId,
                new MasteryUpdateRequest(
                        Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 0.0),
                        CANONICAL_CHOOSE_REPRESENTATION_ID));

        assertThat(unfinished.activeGoal()).isNotNull();
        assertThat(unfinished.activeGoal().id())
                .isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                .isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
    }

    @Test
    void fulfilledMathQuotaHandsOffToIncompletePhysicsEvenWithEligibleMathBacklog() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "DE-HE",
                    "stage": "CrossStage",
                    "durationModel": "G9"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {
                    "selected": true,
                    "filterId": "GK"
                  },
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {
                    "selected": true,
                    "filterId": "GK"
                  }
                }
                """));
        learnerRepository.saveAndFlush(learner);
        masteryRepository.saveAndFlush(new Mastery(learner, CANONICAL_MATH_ORIENTATION_ID, 1.0));
        learnerService.setPlannedGoals(learnerId, Set.of(CANONICAL_REPRESENTATION_CLUSTER_ID));
        assertThat(learnerService.getUncompactedRichFrontierForFocus(
                        learnerId,
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID)))
                .extracting(FrontierGoal::id)
                .contains(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerService.getPlanningScope(learnerId, CANONICAL_PHYSICS_LANDSCAPE_ID)
                        .openAtomicGoalIds())
                .contains(CANONICAL_PHYSICS_ORIENTATION_ID);

        LocalDate planDate = LocalDate.parse("2026-09-01");
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        ReflectionTestUtils.setField(
                learnerService,
                "learningPlanClock",
                Clock.fixed(planDate.atStartOfDay(berlin).toInstant(), berlin));
        learnerLearningPlanService.upsert(
                learnerId,
                CANONICAL_MATH_LANDSCAPE_ID,
                new com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest(
                        0L,
                        "Mathematik",
                        List.of(new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                                "math",
                                "learning",
                                CANONICAL_REPRESENTATION_CLUSTER_ID,
                                "Mathematik",
                                planDate.minusDays(1),
                                planDate,
                                null,
                                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID,
                                        CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_READ_REPRESENTATION_ID)))),
                planDate);
        learnerLearningPlanService.upsert(
                learnerId,
                CANONICAL_PHYSICS_LANDSCAPE_ID,
                new com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest(
                        0L,
                        "Physik",
                        List.of(new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                                "physics",
                                "learning",
                                CANONICAL_PHYSICS_ROOT_SCOPE_ID,
                                "Physik",
                                planDate,
                                planDate,
                                null,
                                List.of(CANONICAL_PHYSICS_ORIENTATION_ID)))),
                planDate);
        // The handoff after a passed goal runs only with AutoPilot on (Product Owner, 1 December 2026).
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);

        var completion = learnerService.setMastery(
                learnerId,
                new MasteryUpdateRequest(
                        Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0),
                        CANONICAL_CHOOSE_REPRESENTATION_ID));

        assertThat(completion.activeGoal()).isNotNull();
        assertThat(completion.activeGoal().id()).isEqualTo(CANONICAL_PHYSICS_ORIENTATION_ID);
        assertThat(landscapeService.getLandscapeIdForGoal(completion.activeGoal().id()))
                .isEqualTo(CANONICAL_PHYSICS_LANDSCAPE_ID);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_PHYSICS_ROOT_SCOPE_ID);
        var math = learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, planDate);
        var mathBalance = subjectBalance(planDate, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(mathBalance.erfuelltesPeriodenziel()).isEqualTo(1);
        assertThat(mathBalance.offenesPeriodenpensum()).isZero();
        assertThat(mathBalance.rueckstand()).isEqualTo(2);
        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                math.blocks(), planDate.minusDays(1)))
                .contains(CANONICAL_CREATE_REPRESENTATION_ID);
        assertThat(learnerService.getUncompactedRichFrontierForFocus(
                learnerId, List.of(CANONICAL_REPRESENTATION_CLUSTER_ID)))
                .extracting(FrontierGoal::id).contains(CANONICAL_CREATE_REPRESENTATION_ID);
        assertThat(subjectBalance(planDate, CANONICAL_PHYSICS_LANDSCAPE_ID)
                .offenesPeriodenpensum()).isEqualTo(1);
    }

    @Test
    void followingWithoutAStoredPlanSuppressesGenericAutopilotButLeavesManualFrontier() {
        selectCompletedCanonicalMathCurriculum();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, CANONICAL_MATH_ORIENTATION_ID, 1.0));
        learnerService.setPlannedGoals(learnerId, Set.of(CANONICAL_REPRESENTATION_CLUSTER_ID));
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);

        var state = learnerService.getLearnerState(learnerId);

        assertThat(state.activeGoal()).isNull();
        assertThat(state.frontier())
                .extracting(FrontierGoal::id)
                .contains(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(state.nextAllowedActions()).contains("setActiveGoal");
    }

    @Test
    void incompatibleCapturedCurriculumFailsClosedAfterCompletion() {
        prepareRepresentationLearningPlan();
        LearnerLearningPlan plan = learnerLearningPlanRepository
                .findByLearner_SkillpilotIdAndLandscapeId(
                        learnerId,
                        CANONICAL_MATH_LANDSCAPE_ID)
                .orElseThrow();
        plan.setScopeFingerprint("sha256:stale-structure");
        plan.setCurriculumId("different-captured-curriculum");
        learnerLearningPlanRepository.saveAndFlush(plan);
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);

        var completion = learnerService.setMastery(
                learnerId,
                new MasteryUpdateRequest(
                        Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0),
                        CANONICAL_CHOOSE_REPRESENTATION_ID));

        assertThat(completion.activeGoal()).isNull();
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_REPRESENTATION_CLUSTER_ID);
    }

    @Test
    void compatibleHistoricalFingerprintStillAllowsReadAndAutomaticHandoffWithoutRewrite() throws Exception {
        prepareRepresentationLearningPlan();
        replaceRepresentationLearningPlanSchedule(
                LocalDate.parse("2026-09-02"),
                LocalDate.parse("2026-09-02"),
                List.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID));
        LearnerLearningPlan plan = learnerLearningPlanRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        String historicalFingerprint = "sha256:" + "a".repeat(64);
        plan.setScopeFingerprint(historicalFingerprint);
        learnerLearningPlanRepository.saveAndFlush(plan);
        long revision = plan.getRevision();
        String blocksJson = plan.getBlocksJson();
        Instant capturedAt = plan.getCapturedAt();
        assertThat(learnerLearningPlanService.getPlan(
                learnerId, CANONICAL_MATH_LANDSCAPE_ID, LocalDate.parse("2026-09-02")).stale()).isFalse();
        // The handoff after a passed goal runs only with AutoPilot on (Product Owner, 1 December 2026).
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);

        var completion = learnerService.setMastery(learnerId, new MasteryUpdateRequest(
                Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0), CANONICAL_CHOOSE_REPRESENTATION_ID));

        assertThat(completion.activeGoal()).isNotNull();
        assertThat(completion.activeGoal().id()).isEqualTo(CANONICAL_CREATE_REPRESENTATION_ID);
        plan = learnerLearningPlanRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        assertThat(plan.getScopeFingerprint()).isEqualTo(historicalFingerprint);
        assertThat(plan.getRevision()).isEqualTo(revision);
        assertThat(plan.getBlocksJson()).isEqualTo(blocksJson);
        assertThat(plan.getCapturedAt()).isEqualTo(capturedAt);
    }

    @Test
    void currentPlanCompatibilityIgnoresMetadataAndUnrelatedGraphChanges() throws Exception {
        prepareRepresentationLearningPlan();
        LearnerLearningPlan plan = learnerLearningPlanRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        List<com.skillpilot.backend.api.LearnerLearningPlanApi.Block> blocks = objectMapper.readValue(
                plan.getBlocksJson(), new com.fasterxml.jackson.core.type.TypeReference<>() { });
        Map<String, LearningGoal> goals = new HashMap<>();
        landscapeService.getById(CANONICAL_MATH_LANDSCAPE_ID).getGoals().forEach(goal -> goals.put(goal.getId(), goal));
        LearningGoal planned = goals.get(CANONICAL_CHOOSE_REPRESENTATION_ID);
        LearningGoal unrelated = goals.get("f7dcf8c8-06c1-5972-b02a-9d35e5ab7600");
        String oldTitle = planned.getTitle();
        String oldDescription = planned.getDescription();
        var oldResources = planned.getResourceLinks();
        var oldRequires = unrelated.getRequires();
        String capturedHash = plan.getScopeFingerprint();
        String storedBlocks = plan.getBlocksJson();
        long revision = plan.getRevision();
        try {
            planned.setTitle("Updated explanatory title");
            planned.setDescription("Updated explanation only.");
            planned.setResourceLinks(List.of(Map.of("url", "https://example.org/updated-illustration.png")));
            assertThat(learnerService.learningPlanFingerprint(learnerId, CANONICAL_MATH_LANDSCAPE_ID, blocks))
                    .isEqualTo(capturedHash);
            assertThat(learnerService.isLearningPlanCompatible(
                    learnerId, plan.getCurriculumId(), plan.getLandscapeId(), blocks)).isTrue();

            unrelated.setRequires(List.of(CANONICAL_MATH_ORIENTATION_ID));
            assertThat(learnerService.learningPlanFingerprint(learnerId, CANONICAL_MATH_LANDSCAPE_ID, blocks))
                    .isNotEqualTo(capturedHash);
            assertThat(learnerService.isLearningPlanCompatible(
                    learnerId, plan.getCurriculumId(), plan.getLandscapeId(), blocks)).isTrue();
            assertThat(learnerLearningPlanService.getPlan(
                    learnerId, plan.getLandscapeId(), LocalDate.parse("2026-09-02")).stale()).isFalse();
            assertThat(plan.getScopeFingerprint()).isEqualTo(capturedHash);
            assertThat(plan.getBlocksJson()).isEqualTo(storedBlocks);
            assertThat(plan.getRevision()).isEqualTo(revision);
        } finally {
            planned.setTitle(oldTitle);
            planned.setDescription(oldDescription);
            planned.setResourceLinks(oldResources);
            unrelated.setRequires(oldRequires);
        }
    }

    @Test
    void currentPlanCompatibilityRejectsInvalidAtomsAndFocusButNotPrerequisiteOrder() throws Exception {
        prepareRepresentationLearningPlan();
        LearnerLearningPlan plan = learnerLearningPlanRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        List<com.skillpilot.backend.api.LearnerLearningPlanApi.Block> blocks = objectMapper.readValue(
                plan.getBlocksJson(), new com.fasterxml.jackson.core.type.TypeReference<>() { });
        var original = blocks.getFirst();
        assertThat(learnerService.isLearningPlanCompatible(
                learnerId, "different-curriculum", plan.getLandscapeId(), blocks)).isFalse();
        for (List<String> invalidAtoms : List.of(
                List.of("unknown-goal"), List.of(CANONICAL_REPRESENTATION_CLUSTER_ID))) {
            var changed = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                    original.id(), original.kind(), original.goalId(), original.title(), original.startDate(),
                    original.endDate(), original.date(), invalidAtoms);
            assertThat(learnerService.isLearningPlanCompatible(
                    learnerId, plan.getCurriculumId(), plan.getLandscapeId(), List.of(changed))).isFalse();
        }
        // The order of a stored plan is checked when it is saved, not when it is read (Product
        // Owner, 7 December 2026): a dependent stored before its prerequisite leaves it valid.
        var reversed = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                original.id(), original.kind(), original.goalId(), original.title(), original.startDate(),
                original.endDate(), original.date(),
                List.of(CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_CHOOSE_REPRESENTATION_ID));
        assertThat(learnerService.learningPlanOrderConflicts(learnerId, List.of(reversed)))
                .containsExactly(List.of(CANONICAL_CREATE_REPRESENTATION_ID, CANONICAL_CHOOSE_REPRESENTATION_ID));
        assertThat(learnerService.isLearningPlanCompatible(
                learnerId, plan.getCurriculumId(), plan.getLandscapeId(), List.of(reversed))).isTrue();
        // A single goal used as the focus of another goal is damage, never the trace of a
        // regrouping: one goal has no content that a new cut could move away.
        var wrongFocus = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                original.id(), original.kind(), CANONICAL_CHOOSE_REPRESENTATION_ID, original.title(),
                original.startDate(), original.endDate(), original.date(), original.atomicGoalIds());
        assertThat(learnerService.isLearningPlanCompatible(
                learnerId, plan.getCurriculumId(), plan.getLandscapeId(), List.of(wrongFocus))).isFalse();
        // A stored plan keeps goals that lie outside the section of their block: a regrouping of
        // the curriculum moves goals to another section, and the plan still works (Product Owner,
        // 24 November 2026). Here the stored section is the neighbouring cluster "Zwischen
        // Darstellungen wechseln", which holds neither goal today. A new plan with the same block
        // is refused, and so is a focus that does not resolve.
        String otherSection = "e41a9eb4-8d3f-5f45-b3f3-5a88072e6f4e";
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, plan.getLandscapeId(), List.of(otherSection)))
                .isNotEmpty().doesNotContainAnyElementsOf(original.atomicGoalIds());
        var formerSection = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                original.id(), original.kind(), otherSection, original.title(),
                original.startDate(), original.endDate(), original.date(), original.atomicGoalIds());
        assertThat(learnerService.isLearningPlanCompatible(
                learnerId, plan.getCurriculumId(), plan.getLandscapeId(), List.of(formerSection))).isTrue();
        assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, plan.getLandscapeId(), List.of(formerSection)))
                .hasMessageContaining("not a subject-local ancestor");
        // The goals stay with the section they were captured with, not with any section.
        Set<String> heldGoals = Set.copyOf(original.atomicGoalIds());
        assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, plan.getLandscapeId(), List.of(formerSection),
                Map.of(Set.of(CANONICAL_REPRESENTATION_CLUSTER_ID), heldGoals)))
                .hasMessageContaining("not a subject-local ancestor");
        assertThat(LearnerService.learningPlanCapturedSelections(List.of(formerSection)))
                .containsExactly(Map.entry(Set.of(otherSection), heldGoals));
        assertThatCode(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, plan.getLandscapeId(), List.of(formerSection),
                LearnerService.learningPlanCapturedSelections(List.of(formerSection))))
                .doesNotThrowAnyException();
        // ... and only the goals that were captured with it.
        assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, plan.getLandscapeId(), List.of(formerSection),
                Map.of(Set.of(otherSection), Set.of(CANONICAL_CHOOSE_REPRESENTATION_ID))))
                .hasMessageContaining("not a subject-local ancestor");
        // Which of several sections a goal came from is not stored. A block that names another set
        // of sections is therefore a new selection: adding a section must not make it a place of
        // the kept goals, and removing one must not leave them with the other. The third section is
        // "Potenzfunktionen und ganzrationale Funktionen in Grundzügen beschreiben": since the course rule of
        // 5 December 2026 the earlier "Diagramme und Visualisierungen interpretieren" (5da9f264)
        // holds no goal of this Grundkurs learner, whose basis took its four goals in only through
        // the Q4 task 7337049a, which requires the Leistungskurs goal d0475ed5.
        String thirdSection = "7a28dc26-0f05-4d58-a1f0-76f64c19f0bf";
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, plan.getLandscapeId(), List.of(thirdSection)))
                .isNotEmpty().doesNotContainAnyElementsOf(original.atomicGoalIds());
        var twoSections = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                original.id(), original.kind(), otherSection, original.title(), original.startDate(),
                original.endDate(), original.date(), original.atomicGoalIds(), List.of(otherSection, thirdSection), true);
        var remainingSection = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                original.id(), original.kind(), thirdSection, original.title(), original.startDate(),
                original.endDate(), original.date(), original.atomicGoalIds(), List.of(thirdSection), true);
        assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, plan.getLandscapeId(), List.of(twoSections),
                LearnerService.learningPlanCapturedSelections(List.of(formerSection))))
                .hasMessageContaining("not a subject-local ancestor");
        assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, plan.getLandscapeId(), List.of(remainingSection),
                LearnerService.learningPlanCapturedSelections(List.of(twoSections))))
                .hasMessageContaining("not a subject-local ancestor");
        assertThatThrownBy(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, plan.getLandscapeId(), List.of(formerSection),
                LearnerService.learningPlanCapturedSelections(List.of(twoSections))))
                .hasMessageContaining("not a subject-local ancestor");
        // A stored block with two sections stays what it is.
        assertThatCode(() -> learnerService.validateLearningPlanBlockFoci(
                learnerId, plan.getLandscapeId(), List.of(twoSections),
                LearnerService.learningPlanCapturedSelections(List.of(twoSections))))
                .doesNotThrowAnyException();
        var unknownFocus = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                original.id(), original.kind(), "unknown-focus", original.title(),
                original.startDate(), original.endDate(), original.date(), original.atomicGoalIds());
        assertThat(learnerService.isLearningPlanCompatible(
                learnerId, plan.getCurriculumId(), plan.getLandscapeId(), List.of(unknownFocus))).isFalse();
        assertThat(learnerService.isLearningPlanCompatible(
                learnerId, plan.getCurriculumId(), plan.getLandscapeId(), blocks)).isTrue();
    }

    // Passing a plan goal hands over to the next due goal. Each goal is judged under the focus it
    // will run under, as in plan continuation. The frontier of all plan goals taken together offers
    // only the orientation that the plan schedules for next week and would hide the goal due today.
    // With "moved" the due goal sits in a block whose section no longer holds it (found by the
    // independent review of 25 November 2026).
    @ParameterizedTest
    @org.junit.jupiter.params.provider.CsvSource({"false,false", "false,true", "true,false", "true,true"})
    void passingAPlanGoalHandsOverToTheDueGoalAndNotToALaterScheduledOne(boolean pilot, boolean moved)
            throws Exception {
        Object pilotBefore = ReflectionTestUtils.getField(learnerService, "unitAssessmentPilotEnabled");
        ReflectionTestUtils.setField(learnerService, "unitAssessmentPilotEnabled", pilot);
        try {
            LocalDate day = LocalDate.parse("2026-09-02");
            storeTwoDueRepresentationGoals(day, moved, false);
            // The handoff after a passed goal runs only with AutoPilot on (Product Owner, 1 December 2026).
            learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);
            learnerService.setPlannedGoals(learnerId, Set.of(CANONICAL_CHOOSE_REPRESENTATION_ID));
            learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);

            learnerService.setMastery(learnerId, new MasteryUpdateRequest(
                    Map.of(CANONICAL_CHOOSE_REPRESENTATION_ID, 1.0), CANONICAL_CHOOSE_REPRESENTATION_ID));

            assertThat(learnerService.getUncompactedRichFrontierForFocus(learnerId, List.of(
                    CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID,
                    CANONICAL_MATH_SEK_ONE_ORIENTATION_ID)))
                    .extracting(FrontierGoal::id).doesNotContain(CANONICAL_CREATE_REPRESENTATION_ID);
            assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                    .isEqualTo(CANONICAL_CREATE_REPRESENTATION_ID);
            assertThat(learnerService.getStoredLearningPlanFocus(learnerId, CANONICAL_MATH_LANDSCAPE_ID))
                    .containsExactly(moved ? CANONICAL_CREATE_REPRESENTATION_ID : CANONICAL_REPRESENTATION_CLUSTER_ID);
            // Plan continuation agrees: the goal in progress stays.
            assertThat(learnerLearningPlanService.reconcile(
                    learnerId, new LearnerLearningPlanApi.ReconcileRequest(day)).changed()).isFalse();
        } finally {
            ReflectionTestUtils.setField(learnerService, "unitAssessmentPilotEnabled", pilotBefore);
        }
    }

    // Activating a plan with an exam writes under the exam's scope. A goal in progress is kept only
    // if it is eligible there; otherwise the exam's next goal is chosen. Before, the goal was
    // accepted under its own or its block's focus, and the write then refused the activation.
    @ParameterizedTest
    @org.junit.jupiter.params.provider.CsvSource({"false,false", "false,true", "true,false", "true,true"})
    void activatingAnExamPlanReplacesAGoalInProgressThatTheExamScopeDoesNotOfferYet(boolean pilot, boolean moved)
            throws Exception {
        Object pilotBefore = ReflectionTestUtils.getField(learnerService, "unitAssessmentPilotEnabled");
        ReflectionTestUtils.setField(learnerService, "unitAssessmentPilotEnabled", pilot);
        try {
            LocalDate day = LocalDate.parse("2026-09-02");
            var blocks = storeTwoDueRepresentationGoals(day, moved, true);
            long revision = learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, day).revision();
            learnerService.setPlannedGoals(learnerId, Set.of(CANONICAL_CREATE_REPRESENTATION_ID));
            learnerService.setActiveGoal(learnerId, CANONICAL_CREATE_REPRESENTATION_ID);
            assertThat(learnerService.getUncompactedRichFrontierForFocus(learnerId, List.of(
                    CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID)))
                    .extracting(FrontierGoal::id).containsExactly(CANONICAL_CHOOSE_REPRESENTATION_ID);

            var activated = learnerLearningPlanService.activatePlans(learnerId,
                    new LearnerLearningPlanApi.ActivateRequest(day, List.of(new LearnerLearningPlanApi.ActivationPlan(
                            CANONICAL_MATH_LANDSCAPE_ID, revision, "Mit Klausur", blocks))));

            assertThat(activated.activeGoalId()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
            assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                    .isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
            assertThat(learnerService.getStoredLearningPlanFocus(learnerId, CANONICAL_MATH_LANDSCAPE_ID))
                    .containsExactlyInAnyOrder(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID);
        } finally {
            ReflectionTestUtils.setField(learnerService, "unitAssessmentPilotEnabled", pilotBefore);
        }
    }

    /**
     * A stored Mathematics plan with two goals due on {@code day} in two blocks, and either an exam
     * over both or an orientation scheduled a week later. With {@code moved} the block of the second
     * goal names a section that does not hold it today, as after a regrouping.
     */
    private List<LearnerLearningPlanApi.Block> storeTwoDueRepresentationGoals(
            LocalDate day, boolean moved, boolean exam) throws Exception {
        prepareRepresentationLearningPlan();
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock",
                Clock.fixed(day.atStartOfDay(berlin).toInstant(), berlin));
        String section = !moved ? CANONICAL_REPRESENTATION_CLUSTER_ID
                : java.util.stream.Stream.of(COMPOSITION_J10_SCOPE_ID, COMPOSITION_J9_SCOPE_ID, COMPOSITION_J8_SCOPE_ID)
                        .filter(root -> {
                            Set<String> held = learnerService.getLearningPlanFocusAtomicGoalIds(
                                    learnerId, CANONICAL_MATH_LANDSCAPE_ID, List.of(root));
                            return held != null && !held.isEmpty()
                                    && !held.contains(CANONICAL_CHOOSE_REPRESENTATION_ID)
                                    && !held.contains(CANONICAL_CREATE_REPRESENTATION_ID);
                        }).findFirst().orElseThrow();
        List<LearnerLearningPlanApi.Block> blocks = new ArrayList<>();
        blocks.add(new LearnerLearningPlanApi.Block("first", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                "Erste", day, day, null, List.of(CANONICAL_CHOOSE_REPRESENTATION_ID),
                List.of(CANONICAL_REPRESENTATION_CLUSTER_ID), true));
        blocks.add(new LearnerLearningPlanApi.Block("second", "learning", section,
                "Zweite", day, day, null, List.of(CANONICAL_CREATE_REPRESENTATION_ID), List.of(section), true));
        blocks.add(exam
                ? new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur", null, null, day.plusDays(3),
                        null, List.of(CANONICAL_CHOOSE_REPRESENTATION_ID, CANONICAL_CREATE_REPRESENTATION_ID), true)
                : new LearnerLearningPlanApi.Block("later", "learning", CANONICAL_MATH_SEK_ONE_ORIENTATION_ID,
                        "Orientierung", day.plusDays(7), day.plusDays(7), null,
                        List.of(CANONICAL_MATH_SEK_ONE_ORIENTATION_ID),
                        List.of(CANONICAL_MATH_SEK_ONE_ORIENTATION_ID), true));
        LearnerLearningPlan record = learnerLearningPlanRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        record.setBlocksJson(objectMapper.writeValueAsString(blocks));
        learnerLearningPlanRepository.saveAndFlush(record);
        assertThat(learnerLearningPlanService.getPlan(learnerId, CANONICAL_MATH_LANDSCAPE_ID, day).stale()).isFalse();
        return blocks;
    }

    @Test
    void compatibilityGraphChecksExternalReferencesAndSeparateEdgeDagsWithoutMasteryRequirements() {
        var blocks = List.of(learningPlanBlock("plan", "2026-09-01", "2026-09-02", List.of("planned")));
        Map<String, LearningGoal> graph = new HashMap<>();
        graph.put("planned", goal("planned", List.of("external"), List.of()));
        graph.put("external", goal("external", List.of(), List.of()));
        graph.put("unrelated", goal("unrelated", List.of("absent-but-unrelated"), List.of()));
        assertThatCode(() -> learnerService.validateLearningPlanCompatibilityGraph(blocks, graph)).doesNotThrowAnyException();
        graph.remove("external");
        assertThatThrownBy(() -> learnerService.validateLearningPlanCompatibilityGraph(blocks, graph)).isInstanceOf(IllegalStateException.class);
        graph.put("external", goal("external", List.of("planned"), List.of()));
        assertThatThrownBy(() -> learnerService.validateLearningPlanCompatibilityGraph(blocks, graph)).isInstanceOf(IllegalStateException.class);
        graph.put("external", goal("external", List.of(), List.of("nested")));
        graph.put("nested", goal("nested", List.of(), List.of("external")));
        assertThatThrownBy(() -> learnerService.validateLearningPlanCompatibilityGraph(blocks, graph)).isInstanceOf(IllegalStateException.class);
        graph.clear();
        graph.put("parent", goal("parent", List.of("planned"), List.of("planned")));
        graph.put("planned", goal("planned", List.of(), List.of()));
        assertThatCode(() -> learnerService.validateLearningPlanCompatibilityGraph(blocks, graph)).doesNotThrowAnyException();
        graph.put("parent", goal("parent", List.of(), List.of("planned")));
        graph.put("planned", goal("planned", List.of("parent"), List.of()));
        assertThatCode(() -> learnerService.validateLearningPlanCompatibilityGraph(blocks, graph)).doesNotThrowAnyException();
    }

    @Test
    void planPackageActivationEnablesFollowingAndSelectsTheFirstGoalWithoutAnotherAction() {
        // The one goal must be due today, not on whichever Friday preceded the CI run.
        LocalDate friday = LocalDate.parse("2026-09-11");
        var activation = activateRepresentationPlan(friday, friday);

        Learner activated = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(activation.followLearningPlans()).isTrue();
        assertThat(activation.selectedLandscapeId()).isEqualTo(CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(activation.activeGoalId()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(activation.state().activeGoal().id()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(activated.getFollowLearningPlans()).isTrue();
        assertThat(activated.getActiveGoalId()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_REPRESENTATION_CLUSTER_ID);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "2026-09-12", "2026-09-13", "2026-09-14",
            "2026-09-15", "2026-09-16", "2026-09-17"
    })
    void planPackageActivationWithoutTodaysQuotaLeavesBacklogForExplicitContinuation(String activationDate) {
        LocalDate asOf = LocalDate.parse(activationDate);
        var activation = activateRepresentationPlan(asOf, LocalDate.parse("2026-09-11"));

        assertThat(activation.followLearningPlans()).isTrue();
        assertThat(activation.selectedPlanId()).isNull();
        assertThat(activation.selectedLandscapeId()).isNull();
        assertThat(activation.activeGoalId()).isNull();
        assertThat(activation.state().activeGoal()).isNull();
        Learner activated = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(activated.getFollowLearningPlans()).isTrue();
        assertThat(activated.getActiveGoalId()).isNull();

        assertThat(activation.plans()).hasSize(1);
        var plan = activation.plans().getFirst();
        var balance = subjectBalance(asOf, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(balance.erfuelltesPeriodenziel()).isZero();
        assertThat(balance.offenesPeriodenpensum()).isZero();
        assertThat(balance.rueckstand()).isEqualTo(1);
        Map<String, Double> masteryBefore = new LinkedHashMap<>(learnerService.getMastery(learnerId));
        assertThat(masteryBefore.getOrDefault(CANONICAL_CHOOSE_REPRESENTATION_ID, 0.0)).isZero();

        // No automatic obligation does not mean that the overdue goal becomes inaccessible.
        var continuation = learnerLearningPlanService.continuePlan(
                learnerId,
                plan.planId(),
                new LearnerLearningPlanApi.ContinueRequest(plan.revision(), asOf));
        assertThat(continuation.activeGoalId()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(continuation.state().activeGoal().id()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerService.getMastery(learnerId)).isEqualTo(masteryBefore);
    }

    @Test
    void learningPlanTransitionParksWithoutChangingMasteryAndUsesOneRevision() {
        prepareRepresentationLearningPlan();
        learnerService.setActiveGoal(learnerId, CANONICAL_CHOOSE_REPRESENTATION_ID);
        Learner before = learnerRepository.findById(learnerId).orElseThrow();
        long revisionBeforeParking = before.getCoachStateRevision();
        Map<String, Double> masteryBeforeParking = new LinkedHashMap<>(
                learnerService.getMastery(learnerId));

        LearnerService.LearningPlanTransitionResult transition =
                learnerService.applyLearningPlanTransition(
                        learnerId,
                        true,
                        true,
                        null,
                        null,
                        false,
                        "LEARNING_PLAN_PACKAGE_ACTIVATED");

        Learner parked = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(transition.changed()).isTrue();
        assertThat(parked.getFollowLearningPlans()).isTrue();
        assertThat(parked.getActiveGoalId()).isNull();
        assertThat(parked.getLearningState()).isEqualTo(LearningState.FRONTIER);
        assertThat(parked.getCoachStateRevision()).isEqualTo(revisionBeforeParking + 1);
        assertThat(learnerService.getMastery(learnerId)).isEqualTo(masteryBeforeParking);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_REPRESENTATION_CLUSTER_ID);
    }

    @Test
    void completedAnchorSubjectWinsThenCrossSubjectHandoffUsesOldestDueCandidate() {
        var anchor = new LearnerService.LearningPlanHandoffCandidate(
                java.util.UUID.fromString("00000000-0000-0000-0000-000000000001"),
                "math",
                "math-focus",
                "math-next",
                LocalDate.parse("2026-09-01"),
                LocalDate.parse("2026-09-08"),
                true);
        var unrelated = new LearnerService.LearningPlanHandoffCandidate(
                java.util.UUID.fromString("00000000-0000-0000-0000-000000000002"),
                "physics",
                "physics-focus",
                "physics-next",
                LocalDate.parse("2026-08-20"),
                LocalDate.parse("2026-08-27"),
                false);
        var secondAnchor = new LearnerService.LearningPlanHandoffCandidate(
                java.util.UUID.fromString("00000000-0000-0000-0000-000000000003"),
                "second-math-landscape",
                "second-math-focus",
                "second-math-next",
                LocalDate.parse("2026-09-01"),
                LocalDate.parse("2026-09-05"),
                true);
        var secondUnrelated = new LearnerService.LearningPlanHandoffCandidate(
                java.util.UUID.fromString("00000000-0000-0000-0000-000000000004"),
                "biology",
                "biology-focus",
                "biology-next",
                LocalDate.parse("2026-08-25"),
                LocalDate.parse("2026-08-30"),
                false);

        assertThat(LearnerService.selectLearningPlanHandoffCandidate(true, List.of(anchor, unrelated)))
                .contains(anchor);
        assertThat(LearnerService.selectLearningPlanHandoffCandidate(true, List.of(unrelated)))
                .contains(unrelated);
        assertThat(LearnerService.selectLearningPlanHandoffCandidate(false, List.of(unrelated)))
                .isEmpty();
        assertThat(LearnerService.selectLearningPlanHandoffCandidate(
                        true,
                        List.of(secondUnrelated, unrelated)))
                .contains(unrelated);
        assertThat(LearnerService.selectLearningPlanHandoffCandidate(true, List.of(anchor, secondAnchor)))
                .contains(secondAnchor);
    }

    @Test
    void handoffPrioritizesTheGoalDueDateOverTheEndOfItsLongerBlock() {
        var earlierGoalInLongBlock = new LearnerService.LearningPlanHandoffCandidate(
                java.util.UUID.randomUUID(), "math", "math-focus", "older-goal",
                LocalDate.parse("2026-08-24"), LocalDate.parse("2026-09-30"), true,
                LocalDate.parse("2026-08-25"));
        var newerGoalInShortBlock = new LearnerService.LearningPlanHandoffCandidate(
                java.util.UUID.randomUUID(), "math", "math-focus", "newer-goal",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-02"), true,
                LocalDate.parse("2026-09-01"));

        assertThat(LearnerService.selectLearningPlanHandoffCandidate(
                true, List.of(newerGoalInShortBlock, earlierGoalInLongBlock)))
                .contains(earlierGoalInLongBlock);
    }

    @Test
    void learningPlanFingerprintChangesWhenStructureChangesWithoutChangingAtomicScope() {
        var scope = new com.skillpilot.backend.api.LearnerPlanningScopeResponse(
                "curriculum",
                "math",
                List.of("atom-a", "atom-b"),
                2,
                0,
                List.of("atom-a", "atom-b"),
                Instant.parse("2026-09-01T00:00:00Z"));
        var block = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "block",
                "learning",
                "focus",
                "Plan",
                LocalDate.parse("2026-09-01"),
                LocalDate.parse("2026-09-02"),
                null,
                List.of("atom-a", "atom-b"));
        Map<String, LearningGoal> base = new LinkedHashMap<>();
        base.put("root", goal("root", List.of(), List.of("focus")));
        base.put("focus", goal("focus", List.of(), List.of("atom-a", "atom-b")));
        base.put("atom-a", goal("atom-a", List.of(), List.of()));
        base.put("atom-b", goal("atom-b", List.of("atom-a"), List.of()));

        String fingerprint = learnerService.computeLearningPlanFingerprint(
                scope,
                base,
                List.of(block),
                Map.of("focus", List.of("atom-a", "atom-b")));

        Map<String, LearningGoal> changedRequires = new LinkedHashMap<>(base);
        changedRequires.put("atom-b", goal("atom-b", List.of(), List.of()));
        Map<String, LearningGoal> changedContains = new LinkedHashMap<>(base);
        changedContains.put("root", goal("root", List.of(), List.of("focus", "atom-a")));

        assertThat(learnerService.computeLearningPlanFingerprint(
                        scope,
                        changedRequires,
                        List.of(block),
                        Map.of("focus", List.of("atom-a", "atom-b"))))
                .isNotEqualTo(fingerprint);
        assertThat(learnerService.computeLearningPlanFingerprint(
                        scope,
                        changedContains,
                        List.of(block),
                        Map.of("focus", List.of("atom-a", "atom-b"))))
                .isNotEqualTo(fingerprint);
        assertThat(learnerService.computeLearningPlanFingerprint(
                        scope,
                        base,
                        List.of(block),
                        Map.of("focus", List.of("atom-b"))))
                .isNotEqualTo(fingerprint);
    }

    @Test
    void learningPlanFingerprintBindsActiveStateAndEveryPreparationRoot() {
        var scope = new com.skillpilot.backend.api.LearnerPlanningScopeResponse("curriculum", "math",
                List.of("atom-a", "atom-b"), 2, 0, List.of("atom-a", "atom-b"), Instant.parse("2026-09-01T00:00:00Z"));
        Map<String, LearningGoal> goals = Map.of("atom-a", goal("atom-a", List.of(), List.of()),
                "atom-b", goal("atom-b", List.of(), List.of()));
        var prep = new LearnerLearningPlanApi.Block("prep", "learning", "atom-a", "Preparation",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-30"), null,
                List.of("atom-a"), List.of("atom-a", "atom-b"));
        var inactive = new LearnerLearningPlanApi.Block(prep.id(), prep.kind(), prep.goalId(), prep.title(),
                prep.startDate(), prep.endDate(), null, prep.atomicGoalIds(), prep.goalIds(), false);
        var oneRoot = new LearnerLearningPlanApi.Block(prep.id(), prep.kind(), prep.goalId(), prep.title(),
                prep.startDate(), prep.endDate(), null, prep.atomicGoalIds(), List.of("atom-a"));
        String fingerprint = learnerService.computeLearningPlanFingerprint(scope, goals, List.of(prep), Map.of());
        assertThat(learnerService.computeLearningPlanFingerprint(scope, goals, List.of(inactive), Map.of()))
                .isNotEqualTo(fingerprint);
        assertThat(learnerService.computeLearningPlanFingerprint(scope, goals, List.of(oneRoot), Map.of()))
                .isNotEqualTo(fingerprint);
    }

    @Test
    void learningPlanFingerprintIncludesMilestoneTopicsAndPreservesLegacyDigestWithoutThem() {
        var scope = new com.skillpilot.backend.api.LearnerPlanningScopeResponse("curriculum", "math",
                List.of("atom-a"), 1, 0, List.of("atom-a"), Instant.parse("2026-09-01T00:00:00Z"));
        Map<String, LearningGoal> goals = Map.of("atom-a", goal("atom-a", List.of(), List.of()));
        var legacy = new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                null, null, LocalDate.parse("2026-09-30"), null);
        var empty = new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                null, null, legacy.date(), null, List.of());
        var selected = new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                null, null, legacy.date(), null, List.of("atom-a"));
        String legacyFingerprint = learnerService.computeLearningPlanFingerprint(scope, goals,
                List.of(legacy), Map.of());

        assertThat(learnerService.computeLearningPlanFingerprint(scope, goals, List.of(empty), Map.of()))
                .isEqualTo(legacyFingerprint);
        assertThat(learnerService.computeLearningPlanFingerprint(scope, goals, List.of(selected), Map.of()))
                .isNotEqualTo(legacyFingerprint);
    }

    @Test
    void computeEffectiveRequires_inheritsAlongContainsChain() {
        Map<String, LearningGoal> goals = new HashMap<>();
        goals.put("ROOT", goal("ROOT", List.of("PREREQ_ROOT"), List.of("A")));
        goals.put("A", goal("A", List.of("PREREQ_A"), List.of("B")));
        goals.put("B", goal("B", List.of(), List.of()));

        Map<String, List<String>> effective = learnerService.computeEffectiveRequires(goals);

        assertThat(effective.get("ROOT")).containsExactly("PREREQ_ROOT");
        assertThat(effective.get("A")).containsExactlyInAnyOrder("PREREQ_A", "PREREQ_ROOT");
        assertThat(effective.get("B")).containsExactlyInAnyOrder("PREREQ_A", "PREREQ_ROOT");
    }

    @Test
    void computeEffectiveRequires_dropsSelfDependencyFromInherited() {
        Map<String, LearningGoal> goals = new HashMap<>();
        // Parent requires child; child would otherwise inherit itself
        goals.put("PARENT", goal("PARENT", List.of("CHILD"), List.of("CHILD")));
        goals.put("CHILD", goal("CHILD", List.of("LEAF_REQ"), List.of()));

        Map<String, List<String>> effective = learnerService.computeEffectiveRequires(goals);

        assertThat(effective.get("CHILD")).containsExactlyInAnyOrder("LEAF_REQ");
    }

    @Test
    void computeEffectiveRequires_normalizesColonReferences() {
        Map<String, LearningGoal> goals = new HashMap<>();
        goals.put("P", goal("P", List.of("X"), List.of("L1:CH")));
        goals.put("CH", goal("CH", List.of(), List.of()));

        Map<String, List<String>> effective = learnerService.computeEffectiveRequires(goals);
        assertThat(effective.get("CH")).contains("X");
    }

    @Test
    @Transactional
    void getLearnerState_returnsUpdateCurriculum_whenNoCurriculumSelected() {
        var state = learnerService.getLearnerState(learnerId);

        assertThat(state.nextAllowedActions()).containsExactly("setCurriculum");
        assertThat(state.stateMachine().curriculumOptions())
                .extracting(option -> option.getCurriculumId())
                .contains(CANONICAL_GYMNASIUM_ROOT_ID)
                .doesNotContain(LEGACY_HIDDEN_CURRICULUM_ID, COMPATIBILITY_CURRICULUM_ID);
    }

    @Test
    @Transactional
    void setCurriculumFromPublicCatalogAcceptsTheCurrentPublishedRoot() {
        learnerService.setCurriculumFromPublicCatalog(learnerId, CANONICAL_GYMNASIUM_ROOT_ID);

        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(learner.getSelectedCurriculum()).isEqualTo(CANONICAL_GYMNASIUM_ROOT_ID);
        assertThat(learner.getLearningState()).isEqualTo(LearningState.FRONTIER);
    }

    @Test
    @Transactional
    void setCurriculumFromPublicCatalogRejectsCompatibilityAndLegacyHiddenRootsAsConflicts() {
        for (String unpublishedId : List.of(
                LEGACY_HIDDEN_CURRICULUM_ID,
                COMPATIBILITY_CURRICULUM_ID)) {
            assertThatThrownBy(() ->
                            learnerService.setCurriculumFromPublicCatalog(learnerId, unpublishedId))
                    .isInstanceOf(ResponseStatusException.class)
                    .satisfies(error -> assertThat(
                                    ((ResponseStatusException) error).getStatusCode())
                            .isEqualTo(org.springframework.http.HttpStatus.CONFLICT));
        }

        assertThat(learnerRepository.findById(learnerId).orElseThrow().getSelectedCurriculum())
                .isNull();
    }

    @Test
    @Transactional
    void getLearnerState_returnsStandardActions_whenCurriculumSelected() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setStrictMode(true);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"}
                }
                """));
        learnerRepository.save(learner);

        var state = learnerService.getLearnerState(learnerId);
        assertThat(state.nextAllowedActions()).containsExactlyInAnyOrder(
                "setScope", "getFrontier", "setActiveGoal");
    }

    @Test
    void patchPersonalCurriculumRejectsAStaleSelectionWithoutChangingCockpitConfiguration() throws Exception {
        String mathLandscapeId = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
        String physicsLandscapeId = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "GK"}
                }
                """);
        learnerRepository.saveAndFlush(learner);

        assertThatThrownBy(() -> learnerService.patchPersonalCurriculum(
                        learnerId,
                        Map.of(),
                        List.of(),
                        List.of("DE-HE")))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("stale");

        Learner updated = learnerRepository.findById(learnerId).orElseThrow();
        JsonNode config = objectMapper.readTree(updated.getPersonalCurriculum());
        assertThat(config.path(CANONICAL_GYMNASIUM_ROOT_ID).path("filterId").asText()).isEqualTo("ALL");
        assertThat(config.path(mathLandscapeId).path("filterId").asText()).isEqualTo("GK");
        assertThat(config.path(physicsLandscapeId).path("filterId").asText()).isEqualTo("GK");
    }

    @Test
    void patchPersonalCurriculumInitializesAnEmptyCanonicalRootForHessen() throws Exception {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(null);
        learnerRepository.saveAndFlush(learner);

        var state = learnerService.patchPersonalCurriculum(
                learnerId,
                Map.of(),
                List.of(),
                List.of("DE-HE"));

        Learner updated = learnerRepository.findById(learnerId).orElseThrow();
        JsonNode config = objectMapper.readTree(updated.getPersonalCurriculum());
        assertThat(config.path(CANONICAL_GYMNASIUM_ROOT_ID).path("selected").asBoolean()).isTrue();
        assertThat(config.path(CANONICAL_GYMNASIUM_ROOT_ID).path("filterId").asText()).isEqualTo("DE-HE");
        assertThat(state.activeFilters()).contains("DE-HE");
    }

    @Test
    void patchPersonalCurriculumRejectsAStaleFilterForCompleteCockpitConfiguration() throws Exception {
        Map<String, Object> fullCockpitConfig = new LinkedHashMap<>();
        for (SkillLandscape landscape : landscapeService.getClosure(CANONICAL_GYMNASIUM_ROOT_ID)) {
            Map<String, Object> settings = new LinkedHashMap<>();
            settings.put("selected", true);
            if (landscape.getFilters() != null && !landscape.getFilters().isEmpty()) {
                settings.put("filterId", landscape.getFilters().getFirst().getId());
            }
            fullCockpitConfig.put(landscape.getLandscapeId(), settings);
        }
        fullCockpitConfig.putIfAbsent(
                CANONICAL_GYMNASIUM_ROOT_ID,
                new LinkedHashMap<>(Map.of("selected", true)));

        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(objectMapper.writeValueAsString(fullCockpitConfig));
        learnerRepository.saveAndFlush(learner);

        assertThatThrownBy(() -> learnerService.patchPersonalCurriculum(
                        learnerId,
                        Map.of(),
                        List.of(),
                        List.of("DE-HE")))
                .isInstanceOf(ResponseStatusException.class);

        Learner updated = learnerRepository.findById(learnerId).orElseThrow();
        JsonNode config = objectMapper.readTree(updated.getPersonalCurriculum());
        assertThat(config.size()).isEqualTo(fullCockpitConfig.size());
    }

    @Test
    void patchPersonalCurriculumAcceptsLegacyLandscapeConfigurationForHessen() throws Exception {
        String legacyConfiguration = """
                {
                  "24f2ca0f-b94a-444e-bb70-677cb6f85c02": {"selected": false},
                  "bbbf39f3-4a5b-46cf-9edd-48f2c54ae0da": {"selected": true},
                  "2796fc7b-ba9d-446f-8f26-711dd6d8a9a3": {"selected": true, "filterId": "LK"},
                  "obsolete-landscape": {"selected": "true", "filterId": 17}
                }
                """;
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(legacyConfiguration);
        learner.setActiveGoalId("legacy-goal-that-no-longer-exists");
        learnerRepository.saveAndFlush(learner);

        var state = learnerService.patchPersonalCurriculum(
                learnerId,
                Map.of(),
                List.of(),
                List.of("DE-HE"));

        Learner updated = learnerRepository.findById(learnerId).orElseThrow();
        JsonNode config = objectMapper.readTree(updated.getPersonalCurriculum());
        assertThat(config.path(CANONICAL_GYMNASIUM_ROOT_ID).path("filterId").asText()).isEqualTo("DE-HE");
        assertThat(config.path("2796fc7b-ba9d-446f-8f26-711dd6d8a9a3").path("filterId").asText())
                .isEqualTo("LK");
        assertThat(updated.getActiveGoalId()).isNull();
        assertThat(state.activeFilters()).contains("DE-HE");
    }

    @Test
    void patchPersonalCurriculumRecoversFromMalformedStoredConfigurationForHessen() throws Exception {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum("{not-valid-json");
        learnerRepository.saveAndFlush(learner);

        var state = learnerService.patchPersonalCurriculum(
                learnerId,
                Map.of(),
                List.of(),
                List.of("DE-HE"));

        Learner updated = learnerRepository.findById(learnerId).orElseThrow();
        JsonNode config = objectMapper.readTree(updated.getPersonalCurriculum());
        assertThat(config.path(CANONICAL_GYMNASIUM_ROOT_ID).path("filterId").asText()).isEqualTo("DE-HE");
        assertThat(state.activeFilters()).contains("DE-HE");
    }

    @Test
    void setPersonalCurriculumKeepsFullReplacementSemanticsForCockpitWrites() throws Exception {
        String obsoleteLandscapeId = "obsolete-landscape";
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "obsolete-landscape": {"selected": true, "filterId": "OLD"}
                }
                """);
        learnerRepository.saveAndFlush(learner);

        learnerService.setPersonalCurriculum(
                learnerId,
                Map.of(
                        CANONICAL_GYMNASIUM_ROOT_ID,
                        Map.of("selected", true, "filterId", "DE-HE")),
                null,
                null);

        Learner updated = learnerRepository.findById(learnerId).orElseThrow();
        JsonNode config = objectMapper.readTree(updated.getPersonalCurriculum());
        assertThat(config.has(CANONICAL_GYMNASIUM_ROOT_ID)).isTrue();
        assertThat(config.has(obsoleteLandscapeId)).isFalse();
    }

    @Test
    @Transactional
    void getLearnerState_resolvesCompositionViewPlannedScopeForAiFrontier() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "DE-HE",
                    "stage": "CrossStage",
                    "durationModel": "G9"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learnerRepository.save(learner);

        learnerService.setPlannedGoals(learnerId, Set.of(COMPOSITION_J8_SCOPE_ID));

        var state = learnerService.getLearnerState(learnerId);

        assertThat(state.goals().planned())
                .singleElement()
                .satisfies(goal -> {
                    assertThat(goal.id()).isEqualTo(COMPOSITION_J8_SCOPE_ID);
                    assertThat(goal.title()).isEqualTo("Jahrgangsstufe 8");
                    assertThat(goal.type()).isEqualTo("cluster");
                });
        assertThat(state.goals().scope()).isNotNull();
        assertThat(state.goals().scope().total_atomic()).isLessThan(state.goals().personalized().total_atomic());
        assertThat(state.frontier())
                .extracting(goal -> goal.title())
                .doesNotContain("Mathematik", "Physik");
        assertThat(state.stateMachine().requiredAction()).isNotEqualTo("setScope");
    }

    @Test
    @Transactional
    void coachStateOffersTheClosingTasksOfYearEightOnceTheirGoalsArePassed() {
        selectCompletedCanonicalMathCrossStageCurriculum();
        masterMathematicsPrerequisitesOutsideScope(COMPOSITION_MERGED_DE_J8_SCOPE_ID);
        learnerService.setPlannedGoals(learnerId, Set.of(COMPOSITION_MERGED_DE_J8_SCOPE_ID));
        String cylinderSurfaceTaskId = "3abdee3e-ba70-5680-a393-9afa1a397f5b";
        // Closing tasks whose block teaches a goal that only later belonged to Year 8.
        Set<String> remainingExamTaskIds = Set.of(
                "6cc7d5ed-9df5-5d12-8b00-d0bc03101e8b",
                "6f068f99-ac51-545c-9a2d-7d35c04c24e2",
                cylinderSurfaceTaskId,
                "f9277795-521b-55fd-9eec-421d7b97e812",
                "c192bb22-e0d2-59bb-a2ad-4977732b2aa7",
                "c2cc22a6-6da2-5779-a877-b2a5555274bf",
                "692df834-cd1a-5900-a8fa-d31431bc041b",
                "b0e3e545-132a-5a91-ad5c-5e1473ab0c53",
                "c72dd9c3-f05a-52ef-80ef-d6cf898d716d");
        // The earlier tasks left the course without a Land on 26 December 2026. Saved plans still know them.
        Set<String> olderExamTaskIds = Set.of(
                J8_EXAM_TASK_1_ID, J8_EXAM_TASK_2_ID, J8_EXAM_TASK_3_ID,
                J8_EXAM_TASK_4_ID, J8_EXAM_TASK_5_ID, J8_EXAM_TASK_6_ID,
                J8_EXAM_TASK_7_ID, J8_EXAM_TASK_8_ID, J8_EXAM_TASK_9_ID,
                "e2174adb-545f-5119-8f23-45f67e358d70");
        Map<String, LearningGoal> canonicalGoals = landscapeService.getById(CANONICAL_MATH_LANDSCAPE_ID)
                .getGoals().stream()
                .collect(java.util.stream.Collectors.toMap(LearningGoal::getId, goal -> goal));
        Set<String> directExamRequirementIds = new LinkedHashSet<>();
        remainingExamTaskIds.stream()
                .map(canonicalGoals::get)
                .flatMap(goal -> goal.getRequires().stream())
                .forEach(directExamRequirementIds::add);
        Set<String> previousJ8 = new LinkedHashSet<>();
        compositionViewService.formerSectionGoals(COMPOSITION_MERGED_DE_J8_SCOPE_ID, CANONICAL_MATH_LANDSCAPE_ID)
                .forEach(id -> collectAtomicGoalIds(id, canonicalGoals, previousJ8));
        assertThat(previousJ8).hasSize(50).containsAll(olderExamTaskIds);
        Set<String> currentJ8 = new LinkedHashSet<>();
        for (String viewId : List.of(
                "de-de-gym-math-gk",
                "de-de-gym-math-lk")) {
            CompositionStructureResolution sourceJ8Scope = compositionViewService
                    .resolveStructureReference("composition:" + viewId + ":structure:j8");
            Set<String> sourceJ8AtomicGoalIds = new LinkedHashSet<>();
            sourceJ8Scope.referencedGoalIds()
                    .forEach(goalId -> collectAtomicGoalIds(goalId, canonicalGoals, sourceJ8AtomicGoalIds));
            Set<String> former = new LinkedHashSet<>();
            compositionViewService.formerSectionGoals("composition:" + viewId + ":structure:j8", CANONICAL_MATH_LANDSCAPE_ID)
                    .forEach(id -> collectAtomicGoalIds(id, canonicalGoals, former));
            assertThat(former).as(viewId).containsExactlyInAnyOrderElementsOf(previousJ8);
            assertThat(sourceJ8AtomicGoalIds).as(viewId).hasSize(100)
                    .containsAll(remainingExamTaskIds)
                    .doesNotContainAnyElementsOf(olderExamTaskIds);
            if (currentJ8.isEmpty()) currentJ8.addAll(sourceJ8AtomicGoalIds);
            assertThat(sourceJ8AtomicGoalIds).as(viewId).containsExactlyInAnyOrderElementsOf(currentJ8);
            assertThat(personalLearningScope(learnerRepository.findById(learnerId).orElseThrow())
                    .learningAtomicGoalIds()).containsAll(directExamRequirementIds);
        }
        CompositionStructureResolution j8Scope = compositionViewService
                .resolveStructureReference(COMPOSITION_MERGED_DE_J8_SCOPE_ID);
        Set<String> j8AtomicGoalIds = new LinkedHashSet<>();
        j8Scope.referencedGoalIds()
                .forEach(goalId -> collectAtomicGoalIds(goalId, canonicalGoals, j8AtomicGoalIds));
        // Of the 22 supplemental competencies in the previous J8, seven are now taught in J7.
        Set<String> earlierCompetencies = Set.of(
                "15512e77-31e3-5222-8a6b-84791618e5ce",
                "17c9e061-fe52-5553-be81-fec7a525fcbd",
                "1842da92-ca2c-5fed-a946-e6413a6285bb",
                "21342eb9-9cfd-4fbf-b28e-60aa2b48f702",
                "36728db8-da44-4add-97b8-0fdd7cfd9c41",
                "570d5931-f126-5bb4-8b7f-db236d6b727f",
                "647ec09d-68ae-57db-9ca4-aeb2da4218f1",
                "743e5470-ff39-551e-9aba-529656418c66",
                "74dc4b0d-a167-564c-bdc1-5cf510aee280",
                "76478e47-5ff9-5de1-b601-5e6e436ad855",
                "9278bc5e-a77f-5f72-8636-0d0d3e3d32ae",
                "959cc50b-6c81-4fa1-800f-4804a707b1ee",
                "96c55cb6-d2c7-5145-8567-b5f570f55a8a",
                "cf8c5677-f3c5-5563-8f0a-68443fbab7bf",
                "e02c58a2-2a32-49bd-b110-7b307e0317fb",
                "e42c208d-9555-43cc-92f5-5bb4c0688726",
                "f17935b0-189f-5e0c-988d-ce508b710097",
                "f6574cdc-e29c-5a8f-a009-9f28b3bcf9be",
                "f65ab452-1884-57b0-9be3-c7d9e4944891",
                "f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0",
                "fa0b6b69-ce54-4711-90e6-26f27249cd71",
                "fc34449a-fbf4-574c-884f-ecdf48b42d2e");
        assertThat(j8AtomicGoalIds).containsExactlyInAnyOrderElementsOf(currentJ8);
        assertThat(earlierCompetencies).hasSize(22).doesNotContainAnyElementsOf(olderExamTaskIds);
        assertThat(previousJ8).containsAll(earlierCompetencies);
        Set<String> movedToJ7 = new LinkedHashSet<>(previousJ8);
        movedToJ7.removeAll(j8AtomicGoalIds);
        movedToJ7.removeAll(olderExamTaskIds);
        assertThat(movedToJ7).hasSize(7).isSubsetOf(earlierCompetencies);
        assertThat(compositionViewService.resolveStructureReference(
                "composition:merged:de-de-gym-math-lk+de-de-gym-math-gk:structure:j7").referencedGoalIds())
                .containsAll(movedToJ7);
        Set<String> additionalCompetencyAtomicGoalIds = new LinkedHashSet<>(earlierCompetencies);
        additionalCompetencyAtomicGoalIds.removeAll(movedToJ7);
        assertThat(additionalCompetencyAtomicGoalIds).hasSize(15).isSubsetOf(j8AtomicGoalIds);

        // These closing tasks must wait for the competencies, even when all other work of Year 8 is complete.
        Set<String> formerlyVisibleGoalIds = new LinkedHashSet<>(j8AtomicGoalIds);
        formerlyVisibleGoalIds.removeAll(additionalCompetencyAtomicGoalIds);
        assertThat(formerlyVisibleGoalIds)
                .hasSize(j8AtomicGoalIds.size() - additionalCompetencyAtomicGoalIds.size());
        Set<String> formerlyCompletedGoalIds = new LinkedHashSet<>(formerlyVisibleGoalIds);
        formerlyCompletedGoalIds.removeAll(remainingExamTaskIds);
        formerlyCompletedGoalIds.add(CANONICAL_MATH_SEK_ONE_ORIENTATION_ID);
        Set<String> formerlyCompletedAtomicGoalIds = new LinkedHashSet<>(formerlyCompletedGoalIds);
        formerlyCompletedAtomicGoalIds.retainAll(j8AtomicGoalIds);
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(formerlyCompletedGoalIds.stream()
                .map(goalId -> new Mastery(learner, goalId, 1.0))
                .toList());

        var resumedCoachState = learnerService.getCoachLearnerState(learnerId);

        assertThat(resumedCoachState.goals().scope().total_atomic()).isEqualTo(j8AtomicGoalIds.size());
        assertThat(resumedCoachState.goals().scope().mastered_atomic())
                .isEqualTo(formerlyCompletedAtomicGoalIds.size());
        assertThat(resumedCoachState.stateMachine().requiredAction()).isEqualTo("setActiveGoal");
        assertThat(resumedCoachState.stateMachine().goalOptions()).isNotEmpty();
        assertThat(resumedCoachState.stateMachine().goalOptions())
                .extracting(FrontierGoal::id)
                .allMatch(additionalCompetencyAtomicGoalIds::contains);

        masteryRepository.saveAllAndFlush(additionalCompetencyAtomicGoalIds.stream()
                .map(goalId -> new Mastery(learner, goalId, 1.0))
                .toList());

        // The task on surfaces needs the cylinder mantle, which needs circumference. The former
        // focus acquired circumference as a preparation. Both are now regular targets.
        String cylinderMantleId = "f65ab452-1884-57b0-9be3-c7d9e4944891";
        String circleCircumferenceId = "4dbb8e8e-c0b5-5d51-8897-0024d77e8602";
        assertThat(canonicalGoals.get(cylinderSurfaceTaskId).getRequires()).contains(cylinderMantleId);
        assertThat(canonicalGoals.get(cylinderMantleId).getRequires()).contains(circleCircumferenceId);
        assertThat(learnerService.getMastery(learnerId)).containsEntry(circleCircumferenceId, 1.0);
        PersonalCurriculumLearningScope learningScope = personalLearningScope(learner);
        var earlier = PersonalCurriculumLearningScope.compile(canonicalGoals, previousJ8);
        assertThat(earlier.seedAtomicGoalIds()).contains(cylinderMantleId).doesNotContain(circleCircumferenceId);
        assertThat(earlier.learningAtomicGoalIds()).contains(circleCircumferenceId);
        assertCanonicalRequirementPath(earlier.requiredByPaths().get(circleCircumferenceId), canonicalGoals);
        assertThat(learningScope.seedAtomicGoalIds()).contains(cylinderMantleId, circleCircumferenceId);
        assertThat(learningScope.learningAtomicGoalIds()).contains(circleCircumferenceId);
        assertThat(assertMathFocusAtomicTargets(learner, List.of(COMPOSITION_MERGED_DE_J8_SCOPE_ID)))
                .containsExactlyInAnyOrderElementsOf(j8AtomicGoalIds)
                .contains(circleCircumferenceId);

        var coachState = learnerService.getCoachLearnerState(learnerId);

        assertThat(coachState.goals().scope().total_atomic()).isEqualTo(j8AtomicGoalIds.size());
        assertThat(coachState.goals().scope().mastered_atomic())
                .isEqualTo(coachState.goals().scope().total_atomic() - remainingExamTaskIds.size());
        assertThat(coachState.goals().scope().total_atomic()
                        - coachState.goals().scope().mastered_atomic())
                .isEqualTo(9);
        assertThat(coachState.stateMachine().requiredAction()).isEqualTo("setActiveGoal");
        assertThat(coachState.stateMachine().goalOptions())
                .extracting(FrontierGoal::id)
                .containsExactlyInAnyOrderElementsOf(remainingExamTaskIds);
        assertThat(coachState.stateMachine().goalOptions())
                .allSatisfy(goal -> {
                    assertThat(goal.nodeKind()).isEqualTo("exam");
                    assertThat(goal.examData()).isNull();
                    assertThat(goal.examReadyForSelection()).isTrue();
                });

        var projected = new CoachStateProjection("https://skillpilot.test").project(coachState);
        assertThat(projected.stateMachine().goalOptions())
                .extracting(FrontierGoal::id)
                .containsExactlyInAnyOrderElementsOf(remainingExamTaskIds);
    }

    @Test
    @Transactional
    void focusMutationClearsOutOfScopeActiveGoalAndReturnsNewAutopilotState() {
        selectCompletedCanonicalMathCurriculum();
        masterMathematicsPrerequisitesOutsideScope(COMPOSITION_J7_SCOPE_ID);
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setAutoPilot(false);
        learnerRepository.saveAndFlush(learner);

        var j7Preview = learnerService
                .setPlannedGoalsAndGetState(learnerId, Set.of(COMPOSITION_J7_SCOPE_ID))
                .state();
        Set<String> j7FrontierIds = j7Preview.frontier().stream()
                .filter(goal -> "atomic".equals(goal.type()))
                .map(FrontierGoal::id)
                .collect(java.util.stream.Collectors.toCollection(LinkedHashSet::new));
        assertThat(j7FrontierIds).isNotEmpty();

        learnerService.setPlannedGoals(learnerId, Set.of(COMPOSITION_J8_SCOPE_ID));
        learner = learnerRepository.findById(learnerId).orElseThrow();
        // Task 2 stays in Year 8; task 3 examines a Year 7 goal and belongs to Year 7 since 3 December 2026.
        learner.setActiveGoalId(J8_EXAM_TASK_2_ID);
        learner.setLearningState(LearningState.TEACHING);
        learner.setAutoPilot(true);
        learnerRepository.saveAndFlush(learner);

        var mutation = learnerService.setPlannedGoalsAndGetState(
                learnerId,
                Set.of(COMPOSITION_J7_SCOPE_ID));

        assertThat(mutation.goals()).containsExactly(COMPOSITION_J7_SCOPE_ID);
        assertThat(mutation.state().goals().planned())
                .extracting(FrontierGoal::id)
                .containsExactly(COMPOSITION_J7_SCOPE_ID);
        assertThat(mutation.state().activeGoal()).isNotNull();
        assertThat(mutation.state().activeGoal().id())
                .isNotEqualTo(J8_EXAM_TASK_2_ID)
                .isIn(j7FrontierIds);
        assertThat(mutation.state().learningState()).isEqualTo("TEACHING");
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                .isEqualTo(mutation.state().activeGoal().id());
    }

    @Test
    @Transactional
    void focusMutationWithoutAutopilotClearsOutOfScopeActiveGoal() {
        selectCompletedCanonicalMathCurriculum();
        learnerService.setPlannedGoals(learnerId, Set.of(COMPOSITION_J8_SCOPE_ID));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setAutoPilot(false);
        // Task 2 stays in Year 8; task 3 examines a Year 7 goal and belongs to Year 7 since 3 December 2026.
        learner.setActiveGoalId(J8_EXAM_TASK_2_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);

        var mutation = learnerService.setPlannedGoalsAndGetState(
                learnerId,
                Set.of(COMPOSITION_J7_SCOPE_ID));

        assertThat(mutation.goals()).containsExactly(COMPOSITION_J7_SCOPE_ID);
        assertThat(mutation.state().activeGoal()).isNull();
        assertThat(mutation.state().learningState()).isEqualTo("FRONTIER");
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
    }

    @Test
    @Transactional
    void crossStageStructureIncludesPreparationAndSuppressesEquivalentNavigation() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "ALL",
                    "stage": "CrossStage"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {
                    "selected": true,
                    "filterId": "LK"
                  }
                }
                """));
        learnerRepository.saveAndFlush(learner);

        var initialState = learnerService.getLearnerState(learnerId);

        assertThat(initialState.stateMachine().requiredAction()).isEqualTo("setActiveGoal");
        assertThat(initialState.goals().planned())
                .extracting(goal -> goal.id())
                .containsExactly(CANONICAL_MATH_ROOT_SCOPE_ID);
        assertThat(initialState.frontier())
                .extracting(FrontierGoal::id)
                .containsExactly(
                        CANONICAL_MATH_SEK_ONE_ORIENTATION_ID,
                        CANONICAL_MATH_ORIENTATION_ID);
        assertThat(initialState.frontier())
                .extracting(FrontierGoal::semanticKind)
                .containsOnly("orientation");
        // The view root holds exactly the targets of the focus and is no option; since 3 December 2026 its child
        // sections are (it only wraps them), and nothing else.
        assertThat(learnerService.getScopeNavigationOptions(learnerId))
                .extracting(FrontierGoal::id)
                .doesNotContain(COMPOSITION_DE_MATH_LK_ROOT_SCOPE_ID)
                .containsExactly(
                        "composition:de-de-gym-math-lk:structure:sek1",
                        "composition:de-de-gym-math-lk:structure:sek2-lk");
        assertCanonicalMathRootAndStructureIncludeCircumference(learner);

        assertThatCode(() -> learnerService.setScope(
                        learnerId,
                        List.of(COMPOSITION_DE_MATH_LK_ROOT_SCOPE_ID)))
                .doesNotThrowAnyException();
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(COMPOSITION_DE_MATH_LK_ROOT_SCOPE_ID);
    }

    @Test
    @Transactional
    void hessenSekTwoLkFocusNavigationWidensEOneToEPhaseAndPreservesActiveGoal() {
        selectCompletedHessenSekTwoLkCurriculum();
        masterMathematicsPrerequisitesOutsideScope(COMPOSITION_HE_SEK_TWO_MATH_LK_E_ONE_SCOPE_ID);
        learnerService.setPlannedGoals(learnerId, Set.of(COMPOSITION_HE_SEK_TWO_MATH_LK_E_ONE_SCOPE_ID));

        String activeGoalId = learnerService.getLearnerState(learnerId).frontier().stream()
                .filter(goal -> "atomic".equals(goal.type()))
                .findFirst()
                .orElseThrow()
                .id();
        learnerService.setActiveGoal(learnerId, activeGoalId);

        assertThat(learnerService.getScopeNavigationOptions(learnerId))
                .extracting(FrontierGoal::id)
                .startsWith(
                        COMPOSITION_HE_SEK_TWO_MATH_LK_E_PHASE_SCOPE_ID,
                        COMPOSITION_HE_SEK_TWO_MATH_LK_ROOT_SCOPE_ID);

        var widenedState = learnerService.setScope(
                learnerId,
                List.of(COMPOSITION_HE_SEK_TWO_MATH_LK_E_PHASE_SCOPE_ID));

        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(COMPOSITION_HE_SEK_TWO_MATH_LK_E_PHASE_SCOPE_ID);
        assertThat(widenedState.activeGoal()).isNotNull();
        assertThat(widenedState.activeGoal().id()).isEqualTo(activeGoalId);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                .isEqualTo(activeGoalId);
    }

    @Test
    @Transactional
    void blockedIncompleteStrictFocusProposesTheBroaderFocusWithoutWideningIt() {
        selectCompletedHessenSekTwoLkCurriculum();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setStrictMode(true);
        learnerRepository.saveAndFlush(learner);
        learnerService.setPlannedGoals(
                learnerId,
                Set.of(CANONICAL_CREATE_REPRESENTATION_ID));

        var state = learnerService.getLearnerState(learnerId);

        // The strict focus waits for the open orientation outside it. It stays incomplete, and instead of an empty
        // frontier the learner gets the broader-focus choices (review of 4 December 2026). Nothing is widened until
        // the learner accepts a choice.
        assertThat(state.goals().scope_completed()).isFalse();
        assertThat(state.frontier()).isEmpty();
        assertThat(state.stateMachine().requiredAction()).isEqualTo("setScope");
        assertThat(state.stateMachine().goalOptions()).isNotEmpty();
        assertThat(learnerService.getPlannedGoals(learnerId)).containsExactly(CANONICAL_CREATE_REPRESENTATION_ID);
        assertThat(learnerService.getMastery(learnerId)).doesNotContainKey(CANONICAL_MATH_ORIENTATION_ID);
    }

    @Test
    @Transactional
    void masteredDependentDoesNotMasterPrerequisiteAfterFocusWidening() {
        selectCompletedHessenSekTwoLkCurriculum();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAll(List.of(
                new Mastery(learner, CANONICAL_MATH_ORIENTATION_ID, 1.0),
                new Mastery(learner, CANONICAL_CREATE_REPRESENTATION_ID, 1.0)));
        learnerService.setPlannedGoals(
                learnerId,
                Set.of(CANONICAL_CREATE_REPRESENTATION_ID));

        var completedNarrowState = learnerService.getLearnerState(learnerId);

        assertThat(completedNarrowState.goals().scope_completed()).isTrue();
        assertThat(completedNarrowState.stateMachine().requiredAction()).isEqualTo("setScope");
        assertThat(completedNarrowState.stateMachine().goalOptions())
                .extracting(FrontierGoal::id)
                .startsWith(
                        COMPOSITION_HE_SEK_TWO_MATH_LK_E_ONE_REPRESENTATIONS_SCOPE_ID,
                        COMPOSITION_HE_SEK_TWO_MATH_LK_E_ONE_SCOPE_ID,
                        COMPOSITION_HE_SEK_TWO_MATH_LK_E_PHASE_SCOPE_ID);

        var widenedState = learnerService.setScope(
                learnerId,
                List.of(COMPOSITION_HE_SEK_TWO_MATH_LK_E_ONE_SCOPE_ID));

        assertThat(learnerService.getMastery(learnerId))
                .containsEntry(CANONICAL_CREATE_REPRESENTATION_ID, 1.0)
                .doesNotContainKey(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(widenedState.goals().scope_completed()).isFalse();
        assertThat(widenedState.frontier())
                .extracting(FrontierGoal::id)
                .contains(CANONICAL_CHOOSE_REPRESENTATION_ID);
    }

    @Test
    @Transactional
    void completedMultiSubjectPlanDefaultsToFirstVisibleCanonicalRootAndKeepsFocusNonEmpty() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "ALL",
                    "stage": "CrossStage"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {
                    "selected": true,
                    "filterId": "LK"
                  },
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {
                    "selected": true,
                    "filterId": "LK"
                  }
                }
                """));
        learnerRepository.saveAndFlush(learner);

        var initialState = learnerService.getLearnerState(learnerId);

        assertThat(initialState.goals().planned())
                .extracting(FrontierGoal::id)
                .containsExactly(CANONICAL_MATH_ROOT_SCOPE_ID);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_MATH_ROOT_SCOPE_ID);
        // A Physics learner still needs diffusion to explain the resting potential.
        var basis = personalLearningScope(learner);
        String diffusion = "5dd180f1-f1c8-5f76-9c9a-ea3fc3d921bf";
        String restingPotential = "db47ac91-7bb0-5ba3-b39d-e2d6fc98396e";
        assertThat(basis.seedAtomicGoalIds()).contains(restingPotential).doesNotContain(diffusion);
        assertThat(basis.learningAtomicGoalIds()).contains(diffusion);
        assertThat(basis.requiredByPaths().get(diffusion)).containsExactly(restingPotential, diffusion);
        assertThat(learnerService.getPersonalCurriculumSubjectIds(learnerId))
                .containsExactlyInAnyOrder(CANONICAL_MATH_LANDSCAPE_ID, CANONICAL_PHYSICS_LANDSCAPE_ID);

        // Direct entry into the cart is offered before the Physics root and the children of Mathematics.
        assertThat(learnerService.getScopeNavigationOptions(learnerId))
                .extracting(FrontierGoal::id)
                .containsExactly(
                        "composition:de-de-gym-physics-lk:structure:physics-motion-cart",
                        COMPOSITION_DE_PHYSICS_LK_ROOT_SCOPE_ID,
                        "composition:de-de-gym-math-lk:structure:sek1",
                        "composition:de-de-gym-math-lk:structure:sek2-lk");
        assertCanonicalMathRootAndStructureIncludeCircumference(learner);

        learnerService.setScope(
                learnerId,
                List.of(
                        COMPOSITION_DE_MATH_LK_ROOT_SCOPE_ID,
                        COMPOSITION_DE_PHYSICS_LK_ROOT_SCOPE_ID));
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactlyInAnyOrder(
                        COMPOSITION_DE_MATH_LK_ROOT_SCOPE_ID,
                        COMPOSITION_DE_PHYSICS_LK_ROOT_SCOPE_ID);
        assertThat(learnerService.getLearnerState(learnerId).goals().planned())
                .extracting(FrontierGoal::id)
                .containsExactlyInAnyOrder(
                        COMPOSITION_DE_MATH_LK_ROOT_SCOPE_ID,
                        COMPOSITION_DE_PHYSICS_LK_ROOT_SCOPE_ID);

        assertThat(learnerService.setPlannedGoals(
                        learnerId,
                        Set.of(CANONICAL_PHYSICS_ROOT_SCOPE_ID)))
                .containsExactly(CANONICAL_PHYSICS_ROOT_SCOPE_ID);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_PHYSICS_ROOT_SCOPE_ID);

        assertThat(learnerService.setPlannedGoals(learnerId, Set.of()))
                .containsExactly(CANONICAL_MATH_ROOT_SCOPE_ID);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(CANONICAL_MATH_ROOT_SCOPE_ID);
    }

    @Test
    @Transactional
    void explicitlySelectedChemistryKeepsItsOwnNavigationRootAlongsidePhysics() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL", "stage": "CrossStage"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "LK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "LK"},
                  "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0": {"selected": true, "filterId": "LK"}
                }
                """));
        learnerRepository.saveAndFlush(learner);
        learnerService.getLearnerState(learnerId);

        assertThat(learnerService.getPersonalCurriculumSubjectIds(learnerId))
                .containsExactlyInAnyOrder(CANONICAL_MATH_LANDSCAPE_ID, CANONICAL_PHYSICS_LANDSCAPE_ID,
                        "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0");
        assertThat(personalLearningScope(learner).seedAtomicGoalIds())
                .contains("5dd180f1-f1c8-5f76-9c9a-ea3fc3d921bf");
        assertThat(learnerService.getScopeNavigationOptions(learnerId))
                .extracting(FrontierGoal::id)
                .contains(COMPOSITION_DE_PHYSICS_LK_ROOT_SCOPE_ID,
                        "composition:de-de-gym-chemistry-lk:structure:chemistry-root")
                .doesNotContain("442c31c5-c561-5c7a-90bb-2335d779175c");
    }

    @Test
    @Transactional
    void multiRootFocusWideningPreservesTheUntouchedPhysicsFocus() {
        // The complete Physics root now also acquires the Math foundations;
        // optics provides a genuinely independent focus for the preservation test.
        // Widen from the domain and range of a square-root function to power and root graphs.
        String mathFocusId = "composition:de-de-gym-math-lk:structure:8c461268-4e9c-5470-b1ac-7f9df606bd88";
        String physicsFocusId = "composition:de-de-gym-physics-lk:structure:physics-canonical-lower-optics";
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "ALL",
                    "stage": "CrossStage"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {
                    "selected": true,
                    "filterId": "LK"
                  },
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {
                    "selected": true,
                    "filterId": "LK"
                  }
                }
                """));
        learnerRepository.saveAndFlush(learner);
        learnerService.setPlannedGoals(
                learnerId,
                new LinkedHashSet<>(List.of(
                        mathFocusId,
                        physicsFocusId)));
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactlyInAnyOrder(
                        mathFocusId,
                        physicsFocusId);
        String activeGoalId = learnerService.getLearnerState(learnerId).frontier().stream()
                .filter(goal -> "atomic".equals(goal.type()))
                .findFirst()
                .orElseThrow()
                .id();
        learnerService.setActiveGoal(learnerId, activeGoalId);

        FrontierGoal broaderAnalysis = learnerService.getScopeNavigationOptions(learnerId).stream()
                .filter(option -> COMPOSITION_DE_MATH_LK_POWERS_SCOPE_ID.equals(option.id()))
                .findFirst()
                .orElseThrow();
        assertThat(broaderAnalysis.selectionGoalIds()).containsExactly(
                COMPOSITION_DE_MATH_LK_POWERS_SCOPE_ID,
                physicsFocusId);

        var widenedState = learnerService.setScope(
                learnerId,
                broaderAnalysis.selectionGoalIds());

        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactlyInAnyOrderElementsOf(broaderAnalysis.selectionGoalIds());
        assertThat(widenedState.goals().planned())
                .extracting(FrontierGoal::id)
                .containsExactlyInAnyOrderElementsOf(broaderAnalysis.selectionGoalIds());
        assertThat(widenedState.activeGoal()).isNotNull();
        assertThat(widenedState.activeGoal().id()).isEqualTo(activeGoalId);
    }

    @Test
    void compositionRolesUseNearestReferenceAtSharedDagDescendants() {
        Map<String, LearningGoal> goals = new LinkedHashMap<>();
        List.of(
                goal("root", List.of(), List.of("near", "chain")),
                goal("chain", List.of(), List.of("far")),
                goal("far", List.of(), List.of("middle")),
                goal("middle", List.of(), List.of("shared")),
                goal("near", List.of(), List.of("shared")),
                goal("shared", List.of(), List.of()))
                .forEach(goal -> goals.put(goal.getId(), goal));
        Map<String, Object> nearTarget = Map.of(
                "kind", "canonicalSubtree", "goalId", "near", "projectionRole", "target");
        Map<String, Object> farExclusion = Map.of(
                "kind", "canonicalSubtree", "goalId", "far", "projectionRole", "prerequisiteOnly");
        for (List<Map<String, Object>> nodes : List.of(
                List.of(nearTarget, farExclusion), List.of(farExclusion, nearTarget))) {
            assertThat(compositionRoleForGoal(nodes, goals, "shared"))
                    .as("Near target wins over the globally deeper but farther exclusion, independent of order")
                    .isEqualTo("TARGET");
        }
        goals.get("far").setContains(List.of("shared"));
        assertThat(compositionRoleForGoal(List.of(nearTarget, farExclusion), goals, "shared"))
                .as("Target wins at equal reference distance despite unequal global root depths")
                .isEqualTo("TARGET");
        Map<String, Object> directExclusion = Map.of(
                "kind", "goalEntry", "goalId", "shared", "projectionRole", "prerequisiteOnly");
        assertThat(compositionRoleForGoal(List.of(nearTarget, farExclusion, directExclusion), goals, "shared"))
                .as("A direct goalEntry still outranks inherited subtree roles")
                .isEqualTo("PREREQUISITE_ONLY");
    }

    private String compositionRoleForGoal(
            List<Map<String, Object>> nodes, Map<String, LearningGoal> goals, String goalId) {
        Map<String, Object> references = new LinkedHashMap<>();
        ReflectionTestUtils.invokeMethod(learnerService, "collectCompositionViewGoalReferences", nodes, references);
        Map<?, ?> assignments = ReflectionTestUtils.invokeMethod(
                learnerService, "resolveCompositionProjectionAssignments", references, goals);
        assertThat(assignments).isNotNull();
        Object assignment = assignments.get(goalId);
        assertThat(assignment).isNotNull();
        Object role = ReflectionTestUtils.invokeMethod(assignment, "role");
        return String.valueOf(role);
    }

    private static java.lang.reflect.Constructor<?> projectionConstructor() throws NoSuchMethodException {
        Class<?> projectionType = java.util.Arrays.stream(LearnerService.class.getDeclaredClasses())
                .filter(type -> "GoalProjection".equals(type.getSimpleName()))
                .findFirst()
                .orElseThrow();
        var constructor = projectionType.getDeclaredConstructor(
                Map.class,
                Set.class,
                Set.class,
                Map.class,
                Set.class,
                List.class,
                boolean.class,
                PersonalCurriculumLearningScope.class,
                Map.class);
        constructor.setAccessible(true);
        return constructor;
    }

    @Test
    void preparationPurposeDoesNotDiscloseAnAssessmentAnywhereInThePath() throws Exception {
        var seed = goal("seed", List.of("step"), List.of());
        seed.setTitle("Kursziel");
        var step = goal("step", List.of("prep"), List.of());
        var prep = goal("prep", List.of(), List.of());
        var goals = Map.of("seed", seed, "step", step, "prep", prep);
        var scope = new PersonalCurriculumLearningScope(Set.of("seed"), goals.keySet(),
                Map.of("prep", List.of("seed", "step", "prep")));
        var projection = projectionConstructor().newInstance(goals, goals.keySet(), Set.of(),
                goals, Set.of(), List.of(), true, scope, goals);
        var row = new FrontierGoal("prep", "Grundlage", "Text", "atomic", "tutor", "Prerequisites met",
                List.of(), List.of(), null, null, null, null);
        FrontierGoal visible = ReflectionTestUtils.invokeMethod(learnerService, "withPreparationTarget", row, projection);
        assertThat(visible.preparationTarget().title()).isEqualTo("Kursziel");
        for (var link : List.of(seed, step)) {
            link.setSemanticKind("practiceAssessment");
            FrontierGoal guarded = ReflectionTestUtils.invokeMethod(learnerService, "withPreparationTarget", row, projection);
            assertThat(guarded.preparationTarget()).isNull();
            link.setSemanticKind(null);
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void initialScopeKeepsWritableTargetFallbackWhenCompositionHasNoViewId() throws Exception {
        LearningGoal spanishRoot = landscapeService.getById(CANONICAL_SPANISH_LANDSCAPE_ID)
                .getGoals()
                .stream()
                .filter(goal -> CANONICAL_SPANISH_ROOT_SCOPE_ID.equals(goal.getId()))
                .findFirst()
                .orElseThrow();
        Map<String, LearningGoal> visibleGoals =
                Map.of(CANONICAL_SPANISH_ROOT_SCOPE_ID, spanishRoot);
        var constructor = projectionConstructor();
        // Seed-stage presentation fixture, before the acquisition closure is compiled.
        Object projection = constructor.newInstance(
                visibleGoals,
                Set.of(CANONICAL_SPANISH_ROOT_SCOPE_ID),
                Set.of(),
                visibleGoals,
                Set.of(),
                List.of(),
                true,
                null,
                Map.of());

        List<FrontierGoal> options = (List<FrontierGoal>) ReflectionTestUtils.invokeMethod(
                learnerService,
                "getInitialScopeOptions",
                CANONICAL_GYMNASIUM_ROOT_ID,
                projection);

        assertThat(options)
                .singleElement()
                .satisfies(option -> {
                    assertThat(option.id()).isEqualTo(CANONICAL_SPANISH_ROOT_SCOPE_ID);
                    assertThat(option.title()).isEqualTo("Spanisch");
                });
    }

    @Test
    @Transactional
    @SuppressWarnings("unchecked")
    void getFilteredGoals_appliesCanonicalDeCrossStageCompositionView() {
        String personalCurriculum = """
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "ALL",
                    "stage": "CrossStage"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """;
        Map<String, LearningGoal> filteredGoals = (Map<String, LearningGoal>) ReflectionTestUtils.invokeMethod(
                learnerService,
                "getFilteredGoals",
                CANONICAL_GYMNASIUM_ROOT_ID,
                personalCurriculum);

        assertThat(filteredGoals).isNotNull();
        assertThat(filteredGoals).containsKeys(VISIBLE_POLYNOMIAL_FUNCTIONS_ID, SEK1_EXERCISES_SCOPE_ID);
        // Lookup retains canonical prerequisite context; its presence is not an
        // acquisition-role assertion. A structural corridor is never an atom.
        String taylorPolynomial = "3773bd34-3631-5fd2-b9b7-dfa01adf5abd";
        assertThat(filteredGoals).containsKeys(HIDDEN_TRIGONOMETRIC_EXPONENTIAL_CORRIDOR_ID, POLYNOMIAL_END_BEHAVIOR_ID)
                .doesNotContainKey(taylorPolynomial);
        Object projection = ReflectionTestUtils.invokeMethod(
                learnerService, "getGoalProjection", CANONICAL_GYMNASIUM_ROOT_ID, personalCurriculum);
        PersonalCurriculumLearningScope learningScope = ReflectionTestUtils.invokeMethod(projection, "learningScope");
        assertThat(filteredGoals.get(HIDDEN_TRIGONOMETRIC_EXPONENTIAL_CORRIDOR_ID).getContains()).isNotEmpty();
        assertThat(learningScope.learningAtomicGoalIds()).contains(POLYNOMIAL_END_BEHAVIOR_ID)
                .doesNotContain(HIDDEN_TRIGONOMETRIC_EXPONENTIAL_CORRIDOR_ID, taylorPolynomial);
        assertThat(learningScope.seedAtomicGoalIds()).contains(POLYNOMIAL_END_BEHAVIOR_ID).doesNotContain(taylorPolynomial);
        Map<String, LearningGoal> canonicalGoals = landscapeService.getById(CANONICAL_MATH_LANDSCAPE_ID)
                .getGoals().stream().collect(java.util.stream.Collectors.toMap(LearningGoal::getId, goal -> goal));
        assertThat(canonicalGoals.get("2f626446-4b32-5674-a687-9cd754bdfede").getRequires())
                .contains(POLYNOMIAL_END_BEHAVIOR_ID);
        assertThat(canonicalGoals.get("1b664036-3c29-5d94-9f42-97069aaa2c53").getRequires()).contains(taylorPolynomial);
    }

    @Test
    @Transactional
    void getLearnerState_offersNearestCompositionAncestorWhenCurrentYearScopeIsComplete() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "DE-HE"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"}
                }
                """));
        learnerRepository.save(learner);
        masterMathematicsPrerequisitesOutsideScope(COMPOSITION_J8_SCOPE_ID);
        learnerService.setPlannedGoals(learnerId, Set.of(COMPOSITION_J8_SCOPE_ID));

        completeCurrentScope();

        var state = learnerService.getLearnerState(learnerId);

        assertThat(state.goals().scope_completed()).isTrue();
        assertThat(state.stateMachine().requiredAction()).isEqualTo("setScope");
        assertThat(state.stateMachine().goalOptions())
                .extracting(goal -> goal.id())
                .containsExactly(
                        COMPOSITION_SEK_ONE_G9_SCOPE_ID,
                        CANONICAL_MATH_ROOT_SCOPE_ID)
                .doesNotContain(COMPOSITION_J9_SCOPE_ID);
        Set<String> currentAtoms = assertMathFocusAtomicTargets(learner, List.of(COMPOSITION_J8_SCOPE_ID));
        Map<String, LearningGoal> canonicalGoals = landscapeService.getById(CANONICAL_MATH_LANDSCAPE_ID)
                .getGoals().stream().collect(java.util.stream.Collectors.toMap(LearningGoal::getId, goal -> goal));
        Set<String> authoredJ8Atoms = new LinkedHashSet<>();
        compositionViewService.resolveStructureReference(COMPOSITION_J8_SCOPE_ID).referencedGoalIds()
                .forEach(id -> collectAtomicGoalIds(id, canonicalGoals, authoredJ8Atoms));
        Set<String> supportOnlyAssessments = Set.of(
                J8_EXAM_TASK_1_ID, J8_EXAM_TASK_4_ID, "a70d4194-1f95-5dc4-884d-8ca856663601",
                "c34c6132-f85d-59be-8b95-032ddfc0d0de", "0dded9c1-043e-57cb-82fc-792b391e9cb0");
        JsonNode reviewedView = objectMapper.valueToTree(
                compositionViewService.findViewById("de-he-gym-math-gk-g9"));
        for (String id : supportOnlyAssessments) {
            assertThat(reviewedView.findParents("goalId").stream()
                    .filter(node -> id.equals(node.path("goalId").asText())).toList())
                    .singleElement().satisfies(node -> assertThat(node.path("projectionRole").asText())
                            .isEqualTo("prerequisiteOnly"));
        }
        PersonalCurriculumLearningScope learningScope = personalLearningScope(learner);
        assertThat(learningScope.seedAtomicGoalIds()).doesNotContainAnyElementsOf(supportOnlyAssessments);
        assertThat(learningScope.learningAtomicGoalIds()).doesNotContainAnyElementsOf(supportOnlyAssessments);
        // Since the course rule of 5 December 2026 the support goal "Formale Schreibweisen
        // situationsgerecht nutzen" (647ec09d, an acquisition placement in Year 8) is outside L as
        // well: the Grundkurs basis took it in only through the Q4 task 4c319dfd, which requires
        // Leistungskurs goals and is no goal of a Grundkurs learner.
        String formalNotation = "647ec09d-68ae-57db-9ca4-aeb2da4218f1";
        // The current course no longer needs "Notation und Symbole deuten" for precise
        // terms. Its own exam is support-only. A saved selection can still restore it.
        String symbols = "9278bc5e-a77f-5f72-8636-0d0d3e3d32ae";
        assertThat(canonicalGoals.get("4a53a441-3c2a-53aa-8a1a-e08a6898e826").getRequires())
                .containsExactly("50b9426f-ebec-526d-8b9d-e61d9707a46e");
        assertThat(canonicalGoals.get(J8_EXAM_TASK_8_ID).getRequires()).containsExactly(symbols);
        assertThat(compositionViewService.formerSectionGoals(COMPOSITION_J8_SCOPE_ID, CANONICAL_MATH_LANDSCAPE_ID))
                .containsExactly(symbols);
        Set<String> outsideLearning = new LinkedHashSet<>(supportOnlyAssessments);
        outsideLearning.add(formalNotation);
        outsideLearning.add(symbols);
        Set<String> excludedAuthoredAtoms = new LinkedHashSet<>(authoredJ8Atoms);
        excludedAuthoredAtoms.removeAll(learningScope.learningAtomicGoalIds());
        assertThat(excludedAuthoredAtoms).containsExactlyInAnyOrderElementsOf(outsideLearning);
        authoredJ8Atoms.removeAll(outsideLearning);
        // Of 67 authored atoms, five support-only exams and two preparations are outside L.
        // Tasks 3 and 6 examine Year 7 goals. A Year 9 task on quadratic equations joins J8.
        assertThat(authoredJ8Atoms).hasSize(60);
        Set<String> placedJ8Atoms = new LinkedHashSet<>(authoredJ8Atoms);
        placedJ8Atoms.removeAll(Set.of(J8_EXAM_TASK_3_ID, "fbf10244-9e55-597a-98d4-006d972a5c41"));
        placedJ8Atoms.add("6224d04c-bc07-4b60-b4c2-a1c7223adc9f");
        assertThat(currentAtoms).containsExactlyInAnyOrderElementsOf(placedJ8Atoms).hasSize(59);
        Set<String> precedingAtoms = currentAtoms;
        for (FrontierGoal option : state.stateMachine().goalOptions()) {
            Set<String> optionAtoms = assertMathFocusAtomicTargets(learner, option.selectionGoalIds());
            assertThat(optionAtoms).containsAll(precedingAtoms).hasSizeGreaterThan(precedingAtoms.size());
            Set<String> addedAtoms = new LinkedHashSet<>(optionAtoms);
            addedAtoms.removeAll(currentAtoms);
            Map<String, Double> mastery = learnerService.getMastery(learnerId);
            assertThat(addedAtoms).anyMatch(id -> mastery.getOrDefault(id, 0.0) < Mastery.LEGACY_MASTERED_THRESHOLD);
            precedingAtoms = optionAtoms;
        }
        assertThat(state.stateMachine().goalOptions())
                .filteredOn(goal -> COMPOSITION_SEK_ONE_G9_SCOPE_ID.equals(goal.id()))
                .singleElement()
                .satisfies(goal -> {
                    assertThat(goal.title()).isEqualTo("Sekundarstufe I");
                    assertThat(goal.type()).isEqualTo("cluster");
                });
    }

    @Test
    @Transactional
    void getLearnerState_requiresMemoryModeChoiceForActiveFlashcardGoal() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"}
                }
                """));
        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.save(learner);
        learnerService.setPlannedGoals(learnerId, Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);

        var state = learnerService.getLearnerState(learnerId);

        assertThat(state.stateMachine().requiredAction()).isEqualTo("chooseMemoryMode");
        assertThat(state.stateMachine().activeGoal()).isNotNull();
        assertThat(state.stateMachine().activeGoal().nodeKind()).isEqualTo("memory");
        assertThat(state.stateMachine().modeOptions())
                .extracting(option -> option.id())
                .containsExactly("practice", "verify");
        assertThat(state.stateMachine().modeOptions())
                .filteredOn(option -> "practice".equals(option.id()))
                .singleElement()
                .satisfies(option -> {
                    assertThat(option.action()).isEqualTo("openCockpitPractice");
                    assertThat(option.target()).isEqualTo("cockpit");
                    assertThat(option.description()).contains("Karteikartenlernen im Cockpit");
                    assertThat(option.goalId()).isEqualTo(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
                });
        assertThat(state.stateMachine().modeOptions())
                .filteredOn(option -> "verify".equals(option.id()))
                .singleElement()
                .satisfies(option -> {
                    assertThat(option.action()).isEqualTo("startVerifiedRecall");
                    assertThat(option.target()).isEqualTo("gpt");
                    assertThat(option.goalId()).isEqualTo(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
                });
        assertThat(state.nextAllowedActions()).contains("chooseMemoryMode", "startVerifiedRecall");
        assertThat(state.nextAllowedActions()).doesNotContain("setMastery");
    }

    @Test
    @Transactional
    void memoryPracticeReviewsDueCardsWithoutCompletingTheMemoryGoal() {
        activateSekOneCoreFormulaFlashcards();
        long stateVersionBeforePractice = learnerRepository.findById(learnerId)
                .orElseThrow()
                .getCoachStateRevision();

        var practice = learnerService.startMemoryPractice(
                learnerId,
                "de",
                new MemoryPracticeStartRequest(null));

        assertThat(practice.status()).isEqualTo("ready");
        assertThat(practice.goalId()).isEqualTo(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        assertThat(practice.goalTitle()).isEqualTo("Lernkarten - Sek I Kernformeln");
        assertThat(practice.cards()).isNotEmpty().hasSizeLessThanOrEqualTo(20);
        assertThat(practice.cards()).allSatisfy(card -> {
            assertThat(card.front()).isNotBlank();
            assertThat(card.back()).isNotBlank();
        });
        assertThat(practice.cards()).hasSize(Math.min(20, practice.progress().dueCards()));
        assertThat(practice.progress().dueCards()).isEqualTo(practice.progress().totalCards());
        assertThat(learnerCardStateRepository.findAll()).isEmpty();
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(stateVersionBeforePractice);

        var unchangedPractice = learnerService.startMemoryPractice(
                learnerId,
                "de",
                new MemoryPracticeStartRequest(null));
        assertThat(unchangedPractice.cards())
                .extracting(card -> card.cardId())
                .containsExactlyElementsOf(practice.cards().stream()
                        .map(card -> card.cardId())
                        .toList());
        assertThat(learnerCardStateRepository.findAll()).isEmpty();
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(stateVersionBeforePractice);

        int reviewedCards = 0;
        while ("ready".equals(practice.status())) {
            practice = learnerService.reviewMemoryPracticeCard(
                    learnerId,
                    "de",
                    new MemoryPracticeReviewRequest(
                            SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                            practice.cards().getFirst().cardId(),
                            "known"));
            reviewedCards++;
            assertThat(reviewedCards).isLessThanOrEqualTo(practice.progress().totalCards());
        }

        assertThat(practice.status()).isEqualTo("complete");
        assertThat(practice.cards()).isEmpty();
        assertThat(practice.progress().dueCards()).isZero();
        assertThat(practice.progress().scheduledCards()).isEqualTo(practice.progress().totalCards());
        assertThat(reviewedCards).isEqualTo(practice.progress().totalCards());
        assertThat(learnerService.getMastery(learnerId)
                        .getOrDefault(SEK1_CORE_FORMULAS_FLASHCARDS_ID, 0.0))
                .isZero();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(learner.getActiveGoalId()).isEqualTo(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        assertThat(learner.getLearningState()).isEqualTo(LearningState.TEACHING);
    }

    @Test
    void memoryPracticeReviewAdvancesStateWhileRepeatedBatchReadsDoNot() {
        activateSekOneCoreFormulaFlashcards();
        long initialVersion = learnerRepository.findById(learnerId)
                .orElseThrow()
                .getCoachStateRevision();

        var firstBatch = learnerService.startMemoryPractice(
                learnerId,
                "de",
                new MemoryPracticeStartRequest(null));
        var repeatedBatch = learnerService.startMemoryPractice(
                learnerId,
                "de",
                new MemoryPracticeStartRequest(null));

        assertThat(repeatedBatch.cards())
                .extracting(card -> card.cardId())
                .containsExactlyElementsOf(firstBatch.cards().stream()
                        .map(card -> card.cardId())
                        .toList());
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(initialVersion);

        learnerService.reviewMemoryPracticeCard(
                learnerId,
                "de",
                new MemoryPracticeReviewRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        firstBatch.cards().getFirst().cardId(),
                        "known"));

        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(initialVersion + 1);
    }

    @Test
    @Transactional
    void memoryPracticeMapsKnownAndNotKnownToSm2AndPreservesVerifiedRecallAndOtherCards() {
        activateSekOneCoreFormulaFlashcards();
        var initial = learnerService.startMemoryPractice(
                learnerId,
                "de",
                new MemoryPracticeStartRequest(null));
        String firstCardId = initial.cards().getFirst().cardId();
        Map<String, Object> verifiedRecall = Map.of(
                "status", "passed",
                "attempts", 1,
                "failures", 0,
                "lastTestedAt", "2026-08-01T10:00:00Z",
                "passedAt", "2026-08-01T10:00:00Z");
        Map<String, Object> untouched = Map.of(
                "id", "unrelated-card",
                "interval", 9,
                "repetition", 3,
                "ef", 2.2,
                "nextReview", 0);
        seedTrustedSrsFixture(
                learnerId,
                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                new ClientStateRequest(
                        Instant.now(),
                        Map.of(
                                firstCardId,
                                Map.of(
                                        "id", firstCardId,
                                        "interval", 0,
                                        "repetition", 0,
                                        "ef", 2.5,
                                        "nextReview", 0,
                                        "verifiedRecall", verifiedRecall),
                                "unrelated-card", untouched)));

        List<String> ratings = List.of("not_known", "known");
        List<Integer> expectedRepetitions = List.of(0, 1);
        List<Double> expectedEaseFactors = List.of(2.5, 2.5);
        var practice = learnerService.startMemoryPractice(
                learnerId,
                "de",
                new MemoryPracticeStartRequest(null));
        List<String> reviewedCardIds = new ArrayList<>();
        for (int index = 0; index < ratings.size(); index++) {
            String reviewedCardId = practice.cards().getFirst().cardId();
            reviewedCardIds.add(reviewedCardId);
            practice = learnerService.reviewMemoryPracticeCard(
                    learnerId,
                    "de",
                    new MemoryPracticeReviewRequest(
                            SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                            reviewedCardId,
                            ratings.get(index)));

            Map<String, Object> state = learnerService
                    .getClientState(learnerId, SEK1_CORE_FORMULAS_FLASHCARDS_ID)
                    .srsState();
            assertThat(state.get("unrelated-card")).isEqualTo(untouched);
            @SuppressWarnings("unchecked")
            Map<String, Object> reviewed = (Map<String, Object>) state.get(reviewedCardId);
            assertThat(((Number) reviewed.get("interval")).intValue()).isEqualTo(1);
            assertThat(((Number) reviewed.get("repetition")).intValue())
                    .isEqualTo(expectedRepetitions.get(index));
            assertThat(((Number) reviewed.get("ef")).doubleValue())
                    .isCloseTo(expectedEaseFactors.get(index), org.assertj.core.data.Offset.offset(0.000001));
            assertThat(((Number) reviewed.get("nextReview")).longValue()).isGreaterThan(Instant.now().toEpochMilli());
        }

        Map<String, Object> state = learnerService
                .getClientState(learnerId, SEK1_CORE_FORMULAS_FLASHCARDS_ID)
                .srsState();
        @SuppressWarnings("unchecked")
        Map<String, Object> firstCardState = (Map<String, Object>) state.get(firstCardId);
        assertThat(firstCardState.get("verifiedRecall")).isEqualTo(verifiedRecall);
        assertThat(reviewedCardIds).doesNotHaveDuplicates();

        assertThatThrownBy(() -> learnerService.reviewMemoryPracticeCard(
                        learnerId,
                        "de",
                        new MemoryPracticeReviewRequest(
                                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                firstCardId,
                                "known")))
                .isInstanceOfSatisfying(ResponseStatusException.class, failure ->
                        assertThat(failure.getReason()).isEqualTo(LearnerService.MEMORY_PRACTICE_CARD_NOT_DUE_REASON));
    }

    @Test
    @Transactional
    void unitPracticeUsesOnlyTheNineMotionCardsAndKeepsTheActiveGoalAndMastery() {
        String unit = "physics-e1-motion";
        String opening = "a4d4efe1-7d30-526b-ac9c-806113da4363";
        String deck = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
        String active = "89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2";
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e":{"selected":true,"filterId":"DE-HE","stage":"SekII","durationModel":"G9"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a":{"selected":true,"filterId":"GK"}
                }
                """));
        learner.setFollowLearningPlans(false);
        learner.setActiveGoalId(null);
        learnerRepository.saveAndFlush(learner);
        var start = new MemoryPracticeStartRequest(deck, unit);
        assertThatThrownBy(() -> learnerService.startMemoryPractice(learnerId, "de", start))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("No flashcard practice");
        learnerService.setPlannedGoals(learnerId, Set.of("composition:de-he-gym-sekii-physics-gk:structure:" + unit));
        assertThat(learner.getActiveGoalId()).isNull();
        assertThatThrownBy(() -> learnerService.startMemoryPractice(learnerId, "de", start))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("No flashcard practice");
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId)).isEmpty();
        learnerService.setActiveGoal(learnerId, opening);
        learnerService.setMastery(learnerId, new MasteryUpdateRequest(Map.of(opening, 1.0), opening));
        assertThat(learner.getActiveGoalId()).isNull();
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId)).singleElement()
                .satisfies(result -> {
                    assertThat(result.getGoalKey()).isEqualTo(opening);
                    assertThat(result.getValue()).isEqualTo(1.0);
                });
        // Issue #85: a card enters the box only once its understanding goal is passed.
        var locked = learnerService.startMemoryPractice(learnerId, "de", start);
        assertThat(locked.status()).isEqualTo("complete");
        assertThat(locked.cards()).isEmpty();
        assertThat(locked.progress().totalCards()).isZero();
        assertThat(locked.progress().dueCards()).isZero();
        // Card 007 belongs to accelerated motion. Signed area and triangular profiles have their own cards.
        for (String understanding : List.of("8aff7aac-321b-5172-ac55-877876bfd2cd", "e4b38061-1f28-43ad-8371-a3e7c0e81856",
                PHYSICS_TV_AREA_ID, PHYSICS_MOTION_LAWS_ID,
                "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd", "09029573-864f-40ca-bf8a-cee7bf6dcb73",
                "d6dc0e02-831d-4894-a61a-852bcc74f147", "4a2bf015-052b-4af0-aed7-324259fa1a8a",
                "68c90ba6-c438-463c-9a53-cf61062d416a")) {
            masteryRepository.saveAndFlush(new Mastery(learner, understanding, 1.0));
        }
        var partial = learnerService.startMemoryPractice(learnerId, "de", start);
        // Card 036 belongs to the still open active goal "Waagerechter Wurf analysieren".
        // Since the E.1 cut (23 Nov 2026) road traffic (card 012) and reference frames (card 035)
        // are no longer E.1 goals: their released cards stay outside this unit's practice.
        assertThat(partial.cards()).extracting(card -> card.cardId()).containsExactly(
                "physics_e_cov_001", "physics_e_cov_007", "physics_e_cov_008", "physics_e_cov_009",
                "physics_e_cov_010", "physics_e_cov_011", "physics_motion_signed_area", "physics_motion_velocity_triangle");
        assertThat(partial.progress().totalCards()).isEqualTo(8);
        masteryRepository.saveAndFlush(new Mastery(learner, active, 1.0));
        var practice = learnerService.startMemoryPractice(learnerId, "de", start);
        assertThat(practice.cards()).extracting(card -> card.cardId()).containsExactly(
                "physics_e_cov_001", "physics_e_cov_007", "physics_e_cov_008", "physics_e_cov_009",
                "physics_e_cov_010", "physics_e_cov_011", "physics_e_cov_036",
                "physics_motion_signed_area", "physics_motion_velocity_triangle");
        assertThat(practice.progress().totalCards()).isEqualTo(9);
        assertThat(practice.goalTitle()).contains("E.1");
        // Issue #85: following learning plans no longer blocks unit practice without an active goal.
        learner.setFollowLearningPlans(true);
        learnerRepository.saveAndFlush(learner);
        assertThat(learnerService.startMemoryPractice(learnerId, "de", start).cards()).hasSize(9);
        learner.setActiveGoalId(active);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);
        var english = learnerService.startMemoryPractice(learnerId, "en", start);
        assertThat(english.cards()).extracting(card -> card.cardId())
                .containsExactlyElementsOf(practice.cards().stream().map(card -> card.cardId()).toList());
        assertThat(english.cards().getFirst().front()).isNotEqualTo(practice.cards().getFirst().front());
        assertThatThrownBy(() -> learnerService.startMemoryPractice(learnerId, "de", new MemoryPracticeStartRequest(deck)))
                .isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(() -> learnerService.startMemoryPractice(learnerId, "de", new MemoryPracticeStartRequest(deck, "physics-e4")))
                .isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(() -> learnerService.reviewMemoryPracticeCard(learnerId, "de",
                new MemoryPracticeReviewRequest(deck, "physics_e_cov_002", "known", unit)))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("not part");
        var mastery = learnerService.getMastery(learnerId);
        for (var card : english.cards()) {
            practice = learnerService.reviewMemoryPracticeCard(learnerId, "de",
                    new MemoryPracticeReviewRequest(deck, card.cardId(), "known", unit));
        }
        assertThat(practice.status()).isEqualTo("complete");
        assertThat(practice.progress().dueCards()).isZero();
        assertThat(learner.getActiveGoalId()).isEqualTo(active);
        assertThat(learnerService.getMastery(learnerId)).isEqualTo(mastery);
        assertThat(learnerService.getClientState(learnerId, deck).srsState()).hasSize(9);
        // An active exam (of the cross-topic section) owns the learner's work: no unit practice starts
        // while an exam is active (Product Owner, 1 December 2026, issue #230).
        learner.setActiveGoalId("5773ccbe-cd20-5ba0-99a5-7ccd5f42be51");
        learnerRepository.saveAndFlush(learner);
        assertThatThrownBy(() -> learnerService.startMemoryPractice(learnerId, "de", start))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("exam or a deck goal is active");
        // A stored active goal that has left the learner's scope (the mixed E.1 exam, retired on
        // 25 Nov 2026) does not block the practice of the focused unit.
        learner.setActiveGoalId("a9562b05-c54d-5635-9244-3f7dd24a8642");
        learnerRepository.saveAndFlush(learner);
        assertThat(learnerService.startMemoryPractice(learnerId, "de", start).progress().totalCards()).isEqualTo(9);
    }

    private static final String PHYSICS_E_PHASE_DECK_ID = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
    private static final String PHYSICS_GK_VIEW_PREFIX = "composition:de-he-gym-sekii-physics-gk:structure:";
    private static final String PHYSICS_ACCELERATED_MOTION_ID = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
    private static final String PHYSICS_TV_AREA_ID = "1e459a1b-4159-5049-84eb-9928129c1610";
    private static final String PHYSICS_MOTION_LAWS_ID = "262f807a-30d0-503e-986f-856cbd048e8e";
    private static final String PHYSICS_FREE_FALL_EXPERIMENT_ID = "09029573-864f-40ca-bf8a-cee7bf6dcb73";

    private Learner selectHessenPhysicsGk() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e":{"selected":true,"filterId":"DE-HE","stage":"SekII","durationModel":"G9"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a":{"selected":true,"filterId":"GK"}
                }
                """));
        learner.setFollowLearningPlans(false);
        learner.setActiveGoalId(null);
        return learnerRepository.saveAndFlush(learner);
    }

    @Test
    @Transactional
    void unitCardsComeFromTheHierarchyWithoutFlashcardGoalAndWithAMasteredActiveGoal() {
        // The nested unit has its own material file without flashcardGoalId.
        String unit = "physics-e1-accelerated-and-free-fall";
        Learner learner = selectHessenPhysicsGk();
        learnerService.setPlannedGoals(learnerId, Set.of(PHYSICS_GK_VIEW_PREFIX + unit));
        var start = new MemoryPracticeStartRequest(PHYSICS_E_PHASE_DECK_ID, unit);
        for (String goal : List.of("a4d4efe1-7d30-526b-ac9c-806113da4363", "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e",
                PHYSICS_ACCELERATED_MOTION_ID, PHYSICS_FREE_FALL_EXPERIMENT_ID,
                PHYSICS_TV_AREA_ID, PHYSICS_MOTION_LAWS_ID)) {
            masteryRepository.saveAndFlush(new Mastery(learner, goal, 1.0));
        }
        com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome(jdbc, learnerId);
        // The active goal is already mastered: unit practice no longer needs an open ordinary goal.
        learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(PHYSICS_ACCELERATED_MOTION_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);

        var practice = learnerService.startMemoryPractice(learnerId, "de", start);
        assertThat(practice.cards()).extracting(card -> card.cardId())
                .containsExactly("physics_e_cov_007", "physics_e_cov_009", "physics_e_cov_010",
                        "physics_motion_signed_area", "physics_motion_velocity_triangle");
        assertThat(practice.progress()).isEqualTo(new com.skillpilot.backend.api.MemoryPracticeProgress(5, 5, 0));
        assertCardStep(learnerService.getCardStepFacts(learnerId, "de"), unit, 5, 5, false);
        assertThat(learnerService.getCardStepFacts(learnerId, "de").practiceGoalId()).isEqualTo(PHYSICS_E_PHASE_DECK_ID);
        long version = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
        var coachContext = learnerService.getCoachActiveGoalContext(
                learnerId, PHYSICS_ACCELERATED_MOTION_ID, version, "de", Set.of(), true);
        assertThat(coachContext.activities()).filteredOn(activity -> PHYSICS_E_PHASE_DECK_ID.equals(activity.goalId()))
                .singleElement().satisfies(activity -> {
                    assertThat(activity.route()).isEqualTo("unitPractice");
                    assertThat(activity.practiceScopeId()).isEqualTo(unit);
                });

        // A rating writes exactly the rated card's row.
        learnerService.reviewMemoryPracticeCard(learnerId, "de",
                new MemoryPracticeReviewRequest(PHYSICS_E_PHASE_DECK_ID, "physics_e_cov_007", "known", unit));
        Map<String, String> before = cardRows(PHYSICS_E_PHASE_DECK_ID);
        learnerService.reviewMemoryPracticeCard(learnerId, "de",
                new MemoryPracticeReviewRequest(PHYSICS_E_PHASE_DECK_ID, "physics_e_cov_009", "not_known", unit));
        Map<String, String> after = cardRows(PHYSICS_E_PHASE_DECK_ID);
        assertThat(after.keySet()).containsExactlyInAnyOrder("physics_e_cov_007", "physics_e_cov_009");
        assertThat(after.get("physics_e_cov_007")).isEqualTo(before.get("physics_e_cov_007"));

        for (String id : List.of("physics_motion_signed_area", "physics_motion_velocity_triangle")) {
            learnerService.reviewMemoryPracticeCard(learnerId, "de",
                    new MemoryPracticeReviewRequest(PHYSICS_E_PHASE_DECK_ID, id, "known", unit));
        }
        // A card passed in Verified Recall leaves the box for good.
        cardStateStore.updateCards(learnerId, PHYSICS_E_PHASE_DECK_ID, List.of("physics_e_cov_010"), (id, state) -> {
            state.put("id", id);
            state.put("interval", 0);
            state.put("nextReview", 0);
            state.put("verifiedRecall", Map.of("status", "passed", "passedAt", "2026-11-20T10:00:00Z",
                    "lastTestedAt", "2026-11-20T10:00:00Z", "attempts", 1, "failures", 0));
            return state;
        }, Instant.now());
        var afterRemoval = learnerService.startMemoryPractice(learnerId, "de", start);
        // All four remaining cards are scheduled for tomorrow; the removed card no longer counts.
        assertThat(afterRemoval.status()).isEqualTo("complete");
        assertThat(afterRemoval.cards()).isEmpty();
        assertThat(afterRemoval.progress()).isEqualTo(new com.skillpilot.backend.api.MemoryPracticeProgress(4, 0, 4));
        assertThatThrownBy(() -> learnerService.reviewMemoryPracticeCard(learnerId, "de",
                new MemoryPracticeReviewRequest(PHYSICS_E_PHASE_DECK_ID, "physics_e_cov_010", "known", unit)))
                .isInstanceOfSatisfying(ResponseStatusException.class, failure ->
                        assertThat(failure.getReason()).isEqualTo(LearnerService.MEMORY_PRACTICE_CARD_NOT_DUE_REASON));
        assertThat(learnerService.getMastery(learnerId).getOrDefault(PHYSICS_E_PHASE_DECK_ID, 0.0)).isZero();

        // The check is proposed only once every open card of the context was known twice.
        for (String cardId : List.of("physics_e_cov_007", "physics_e_cov_009",
                "physics_motion_signed_area", "physics_motion_velocity_triangle")) {
            cardStateStore.updateCards(learnerId, PHYSICS_E_PHASE_DECK_ID, List.of(cardId), (id, state) -> {
                state.put("repetition", 2);
                state.put("interval", 6);
                state.put("nextReview", Instant.now().plusSeconds(86_400).toEpochMilli());
                return state;
            }, Instant.now());
        }
        var ready = learnerService.getCardStepFacts(learnerId, "de");
        assertCardStep(ready, unit, 0, 4, true);
        assertThat(ready.practiceGoalId()).as("nothing is due").isNull();
        assertThat(ready.checkGoalId()).isEqualTo(PHYSICS_E_PHASE_DECK_ID);
        assertThat(ready.offerKey()).as("the proposal of the check is a step of its own").isNotBlank();
    }

    private static void assertCardStep(com.skillpilot.backend.service.srs.SrsCardStepFacts facts, String unit,
            int dueCards, int boxCards, boolean recallProposalReady) {
        assertThat(facts.practiceScopeId()).isEqualTo(unit);
        assertThat(facts.deckGoalIds()).containsExactly(PHYSICS_E_PHASE_DECK_ID);
        assertThat(facts.dueCards()).isEqualTo(dueCards);
        assertThat(facts.boxCards()).isEqualTo(boxCards);
        assertThat(facts.recallProposalReady()).isEqualTo(recallProposalReady);
        assertThat(facts.backendChooses()).as("the fixture learner has Autopilot off").isFalse();
    }

    private Map<String, String> cardRows(String nodeId) {
        Map<String, String> rows = new java.util.TreeMap<>();
        learnerCardStateRepository.findNode(learnerId, nodeId).stream().filter(row -> !row.isNodeRecord())
                .forEach(row -> rows.put(row.getId().getCardId(), row.getUpdatedAt() + "|" + row.getCardState()));
        return rows;
    }

    private static final String PHYSICS_E1_MOTION_UNIT = "physics-e1-motion";
    private static final String PHYSICS_E1_OPENING_ID = "a4d4efe1-7d30-526b-ac9c-806113da4363";
    private static final String PHYSICS_HORIZONTAL_THROW_ID = "89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2";

    /** E.1 is planned and opened, two understanding goals are passed and an open ordinary goal is active. */
    private Learner activeOrdinaryGoalInEOne() {
        Learner learner = selectHessenPhysicsGk();
        learnerService.setPlannedGoals(learnerId, Set.of(PHYSICS_GK_VIEW_PREFIX + PHYSICS_E1_MOTION_UNIT));
        for (String goal : List.of(PHYSICS_E1_OPENING_ID, PHYSICS_ACCELERATED_MOTION_ID, PHYSICS_FREE_FALL_EXPERIMENT_ID)) {
            masteryRepository.saveAndFlush(new Mastery(learner, goal, 1.0));
        }
        com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome(jdbc, learnerId);
        learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(PHYSICS_HORIZONTAL_THROW_ID);
        learner.setLearningState(LearningState.TEACHING);
        return learnerRepository.saveAndFlush(learner);
    }

    private Map<String, Double> storedMastery() {
        Map<String, Double> stored = new java.util.TreeMap<>();
        masteryRepository.findByLearner_SkillpilotId(learnerId).forEach(row -> stored.put(row.getGoalKey(), row.getValue()));
        return stored;
    }

    @Test
    void unitCheckStartsFromAnOrdinaryActiveGoalAndAnIssuedBatchOutlivesAContextChange() {
        activeOrdinaryGoalInEOne();
        String unitStart = PHYSICS_GK_VIEW_PREFIX + PHYSICS_E1_MOTION_UNIT;
        var practice = learnerService.startMemoryPractice(learnerId, "de",
                new MemoryPracticeStartRequest(PHYSICS_E_PHASE_DECK_ID, PHYSICS_E1_MOTION_UNIT));
        List<String> boxIds = practice.cards().stream().map(card -> card.cardId()).toList();
        assertThat(boxIds).isNotEmpty().doesNotContain("physics_e_cov_036");
        var facts = learnerService.getCardStepFacts(learnerId, "de");
        assertThat(facts.practiceScopeId()).isEqualTo(PHYSICS_E1_MOTION_UNIT);
        assertThat(facts.checkGoalId()).isEqualTo(PHYSICS_E_PHASE_DECK_ID);
        Map<String, Double> masteryBefore = storedMastery();
        long revisionBefore = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();

        // The deck goal is not active: its own check is refused, the unit check is not.
        assertThatThrownBy(() -> learnerService.startVerifiedRecallBatch(learnerId, "de", PHYSICS_E_PHASE_DECK_ID))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("active learner-facing");
        var start = learnerService.startVerifiedRecallUnitCheck(learnerId, "de", PHYSICS_E1_MOTION_UNIT);
        assertThat(start.goalId()).isEqualTo(PHYSICS_E_PHASE_DECK_ID);
        assertThat(start.practiceScopeId()).isEqualTo(PHYSICS_E1_MOTION_UNIT);
        var unitBatch = start.prompt();
        List<String> unitIds = unitBatch.cards().stream().map(VerifiedRecallPromptCard::cardId).toList();
        // The check covers exactly the unit's released, not yet passed cards, in deck order.
        assertThat(unitIds).containsExactlyElementsOf(boxIds.subList(0, Math.min(boxIds.size(), 10)));
        assertThat(unitBatch.status()).isEqualTo("ready");
        int deckCards = unitBatch.totalCards();
        assertThat(deckCards).isGreaterThan(boxIds.size());
        assertThat(unitBatch.pendingCards()).isEqualTo(deckCards);
        assertThat(unitBatch.eligibleCards()).isEqualTo(boxIds.size());
        Learner afterStart = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(afterStart.getActiveGoalId()).isEqualTo(PHYSICS_HORIZONTAL_THROW_ID);
        assertThat(afterStart.getCoachStateRevision()).isEqualTo(revisionBefore);

        // The learner's unit context changes between issue and grading.
        learnerService.setPlannedGoals(learnerId, Set.of(PHYSICS_GK_VIEW_PREFIX + "physics-sekii-gk"));
        assertThat(learnerService.getCardStepFacts(learnerId, "de").practiceScopeId()).isNotEqualTo(PHYSICS_E1_MOTION_UNIT);
        var request = new VerifiedRecallBatchAnswerRequest(PHYSICS_E_PHASE_DECK_ID, unitBatch.configuredBatchSize(),
                unitIds, unitBatch.issuedAt());
        var answers = learnerService.getVerifiedRecallAnswersBatch(learnerId, "de", request, PHYSICS_E1_MOTION_UNIT);
        assertThat(answers.cards()).extracting(card -> card.cardId()).containsExactlyElementsOf(unitIds);
        // Without its unit, or for another unit, the issued batch is not answerable.
        assertThatThrownBy(() -> learnerService.getVerifiedRecallAnswersBatch(learnerId, "de", request))
                .isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(() -> learnerService.getVerifiedRecallAnswersBatch(learnerId, "de", request, "physics-e4"))
                .isInstanceOf(ResponseStatusException.class);
        if (unitIds.size() > 1) {
            assertThatThrownBy(() -> learnerService.getVerifiedRecallAnswersBatch(learnerId, "de",
                    new VerifiedRecallBatchAnswerRequest(PHYSICS_E_PHASE_DECK_ID, unitBatch.configuredBatchSize(),
                            unitIds.subList(0, unitIds.size() - 1), unitBatch.issuedAt()), PHYSICS_E1_MOTION_UNIT))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("incomplete, reordered, or no longer current");
        }
        long revisionBeforeWrite = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
        var results = unitIds.stream().map(id -> new VerifiedRecallBatchCardResult(id, true)).toList();
        var graded = learnerService.recordVerifiedRecallResultsBatch(learnerId, "de", new VerifiedRecallBatchResultRequest(
                PHYSICS_E_PHASE_DECK_ID, unitBatch.configuredBatchSize(), unitIds, unitBatch.issuedAt(), results),
                PHYSICS_E1_MOTION_UNIT);
        assertThat(graded.savedResults()).extracting(saved -> saved.cardId()).containsExactlyElementsOf(unitIds);
        assertThat(graded.verifiedCards()).isEqualTo(unitIds.size());
        assertThat(graded.pendingCards()).isEqualTo(deckCards - unitIds.size());
        assertThat(graded.masterySaved()).isFalse();
        assertThat(cardRows(PHYSICS_E_PHASE_DECK_ID).keySet()).containsExactlyInAnyOrderElementsOf(unitIds);
        // The active ordinary goal is unchanged, no mastery is written, the write occupies one revision.
        Learner afterWrite = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(afterWrite.getActiveGoalId()).isEqualTo(PHYSICS_HORIZONTAL_THROW_ID);
        assertThat(afterWrite.getCoachStateRevision()).isEqualTo(revisionBeforeWrite + 1);
        assertThat(graded.successor().activeGoal()).isNotNull();
        assertThat(graded.successor().activeGoal().id()).isEqualTo(PHYSICS_HORIZONTAL_THROW_ID);
        assertThat(storedMastery()).isEqualTo(masteryBefore);
        if (boxIds.size() <= 10) {
            // Every released unit card is verified; the deck goal stays open, so this is never "complete".
            assertThat(graded.next().status()).isEqualTo("waiting");
            assertThat(graded.next().eligibleCards()).isZero();
            assertThat(graded.next().nextEligibleAt()).isNull();
            assertThat(graded.next().instruction()).contains("Einheit").contains("nicht als abgeschlossen");
        }
        // A replay of the graded batch is refused and writes nothing.
        assertThatThrownBy(() -> learnerService.recordVerifiedRecallResultsBatch(learnerId, "de",
                new VerifiedRecallBatchResultRequest(PHYSICS_E_PHASE_DECK_ID, unitBatch.configuredBatchSize(), unitIds,
                        unitBatch.issuedAt(), results), PHYSICS_E1_MOTION_UNIT))
                .isInstanceOf(ResponseStatusException.class);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(revisionBeforeWrite + 1);
        // A passed card is removed: practice of the unit never offers it again.
        learnerService.setPlannedGoals(learnerId, Set.of(unitStart));
        var practiceAfterCheck = learnerService.startMemoryPractice(learnerId, "de",
                new MemoryPracticeStartRequest(PHYSICS_E_PHASE_DECK_ID, PHYSICS_E1_MOTION_UNIT));
        assertThat(practiceAfterCheck.cards()).extracting(card -> card.cardId()).doesNotContainAnyElementsOf(unitIds);
    }

    @Test
    void unitCheckOfTheLastOpenCardsMastersTheDeckGoalAndReturnsToTheActiveGoal() {
        Learner learner = activeOrdinaryGoalInEOne();
        var practice = learnerService.startMemoryPractice(learnerId, "de",
                new MemoryPracticeStartRequest(PHYSICS_E_PHASE_DECK_ID, PHYSICS_E1_MOTION_UNIT));
        List<String> boxIds = practice.cards().stream().map(card -> card.cardId()).toList();
        assertThat(boxIds).isNotEmpty().hasSizeLessThanOrEqualTo(10);
        // Every other card of the deck already passed its own check.
        List<String> others = new ArrayList<>(com.skillpilot.backend.service.srs.CardReleaseFixtures.deckCardIds(
                landscapeService, deckResourceService, PHYSICS_E_PHASE_DECK_ID));
        others.removeAll(boxIds);
        cardStateStore.updateCards(learnerId, PHYSICS_E_PHASE_DECK_ID, others, (id, state) -> {
            state.put("id", id);
            state.put("verifiedRecall", Map.of("status", "passed", "passedAt", "2026-11-01T10:00:00Z",
                    "lastTestedAt", "2026-11-01T10:00:00Z", "attempts", 1, "failures", 0));
            return state;
        }, Instant.parse("2026-11-01T10:00:00Z"));
        Map<String, Double> masteryBefore = storedMastery();

        var start = learnerService.startVerifiedRecallUnitCheck(learnerId, "de", PHYSICS_E1_MOTION_UNIT);
        List<String> unitIds = start.prompt().cards().stream().map(VerifiedRecallPromptCard::cardId).toList();
        assertThat(unitIds).containsExactlyElementsOf(boxIds);
        var graded = learnerService.recordVerifiedRecallResultsBatch(learnerId, "de", new VerifiedRecallBatchResultRequest(
                PHYSICS_E_PHASE_DECK_ID, start.prompt().configuredBatchSize(), unitIds, start.prompt().issuedAt(),
                unitIds.stream().map(id -> new VerifiedRecallBatchCardResult(id, true)).toList()), PHYSICS_E1_MOTION_UNIT);

        // The deck goal's mastery stays derived: its last card completes it.
        assertThat(graded.masterySaved()).isTrue();
        assertThat(graded.masteryGoalId()).isEqualTo(PHYSICS_E_PHASE_DECK_ID);
        assertThat(graded.pendingCards()).isZero();
        assertThat(graded.next().status()).isEqualTo("complete");
        assertThat(learnerService.getMastery(learnerId).get(PHYSICS_E_PHASE_DECK_ID)).isEqualTo(1.0);
        Map<String, Double> expected = new java.util.TreeMap<>(masteryBefore);
        expected.put(PHYSICS_E_PHASE_DECK_ID, 1.0);
        assertThat(storedMastery()).as("no mastery is written to any other goal").isEqualTo(expected);
        // The learner returns to the active ordinary goal instead of a hand-off.
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(PHYSICS_HORIZONTAL_THROW_ID);
        assertThat(graded.successor().activeGoal().id()).isEqualTo(PHYSICS_HORIZONTAL_THROW_ID);
        assertThat(learner.getSkillpilotId()).isEqualTo(learnerId);
    }

    @Test
    void unitCheckIsRefusedWithoutReleasedCardsOrBeforeTheUnitIsOpened() {
        Learner learner = selectHessenPhysicsGk();
        learnerService.setPlannedGoals(learnerId, Set.of(PHYSICS_GK_VIEW_PREFIX + PHYSICS_E1_MOTION_UNIT));
        learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(PHYSICS_HORIZONTAL_THROW_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);
        masteryRepository.saveAndFlush(new Mastery(learner, PHYSICS_ACCELERATED_MOTION_ID, 1.0));
        // The unit orientation is not confirmed yet: no guided card work and no unit check.
        assertThat(learnerService.getCardStepFacts(learnerId, "de"))
                .isEqualTo(com.skillpilot.backend.service.srs.SrsCardStepFacts.none());
        assertThatThrownBy(() -> learnerService.startVerifiedRecallUnitCheck(learnerId, "de", null))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("No unit card check");
        // Opened, but no understanding goal of a unit card is passed: nothing is released.
        masteryRepository.deleteAll(masteryRepository.findByLearner_SkillpilotId(learnerId));
        masteryRepository.saveAndFlush(new Mastery(learner, PHYSICS_E1_OPENING_ID, 1.0));
        var facts = learnerService.getCardStepFacts(learnerId, "de");
        assertThat(facts.boxCards()).isZero();
        assertThat(facts.checkGoalId()).isNull();
        assertThat(facts.offerKey()).isNull();
        assertThatThrownBy(() -> learnerService.startVerifiedRecallUnitCheck(learnerId, "de", null))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("No unit card check");
        assertThat(learnerCardStateRepository.findAll()).isEmpty();
    }

    /** Released E.1 exam of the Hessian view: the own task with two free-fall series. */
    private static final String PHYSICS_E1_FREE_FALL_EXAM_ID = "f41e4e30-794e-5ce4-ba5e-cc72712cd691";

    /**
     * Product Owner, 1 December 2026 (issue #230): no unit card practice and no unit card check starts
     * while an exam or a deck goal is active, and a check starts only for the published unit. A batch
     * issued before keeps its unit: its answers and results are still accepted.
     */
    @Test
    void noUnitCardWorkStartsWhileAnExamOrADeckGoalIsActiveAndAnIssuedCheckKeepsItsUnit() {
        activeOrdinaryGoalInEOne();
        var unitPractice = new MemoryPracticeStartRequest(PHYSICS_E_PHASE_DECK_ID, PHYSICS_E1_MOTION_UNIT);
        assertThat(learnerService.startMemoryPractice(learnerId, "de", unitPractice).cards()).isNotEmpty();
        assertThatThrownBy(() -> learnerService.startVerifiedRecallUnitCheck(learnerId, "de", "physics-e4"))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("no longer the check");
        var issued = learnerService.startVerifiedRecallUnitCheck(learnerId, "de", PHYSICS_E1_MOTION_UNIT);
        assertThat(issued.practiceScopeId()).isEqualTo(PHYSICS_E1_MOTION_UNIT);
        var batch = issued.prompt();
        List<String> cardIds = batch.cards().stream().map(VerifiedRecallPromptCard::cardId).toList();
        assertThat(cardIds).isNotEmpty();

        for (String owner : List.of(PHYSICS_E_PHASE_DECK_ID, PHYSICS_E1_FREE_FALL_EXAM_ID)) {
            Learner learner = learnerRepository.findById(learnerId).orElseThrow();
            learner.setActiveGoalId(owner);
            learnerRepository.saveAndFlush(learner);
            long revision = learner.getCoachStateRevision();
            assertThat(learnerService.getCardStepFacts(learnerId, "de"))
                    .isEqualTo(com.skillpilot.backend.service.srs.SrsCardStepFacts.none());
            for (String scope : java.util.Arrays.asList(PHYSICS_E1_MOTION_UNIT, null)) {
                assertThatThrownBy(() -> learnerService.startVerifiedRecallUnitCheck(learnerId, "de", scope))
                        .as("%s active", owner).isInstanceOf(ResponseStatusException.class)
                        .hasMessageContaining("exam or a deck goal is active");
            }
            assertThatThrownBy(() -> learnerService.startMemoryPractice(learnerId, "de", unitPractice))
                    .as("%s active", owner).isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("exam or a deck goal is active");
            assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision()).isEqualTo(revision);
        }
        // During the exam (the last owner above) the batch issued before is answered and graded within its unit.
        var answers = learnerService.getVerifiedRecallAnswersBatch(learnerId, "de", new VerifiedRecallBatchAnswerRequest(
                PHYSICS_E_PHASE_DECK_ID, batch.configuredBatchSize(), cardIds, batch.issuedAt()), PHYSICS_E1_MOTION_UNIT);
        assertThat(answers.cards()).extracting(card -> card.cardId()).containsExactlyElementsOf(cardIds);
        var graded = learnerService.recordVerifiedRecallResultsBatch(learnerId, "de", new VerifiedRecallBatchResultRequest(
                PHYSICS_E_PHASE_DECK_ID, batch.configuredBatchSize(), cardIds, batch.issuedAt(),
                cardIds.stream().map(id -> new VerifiedRecallBatchCardResult(id, true)).toList()), PHYSICS_E1_MOTION_UNIT);
        assertThat(graded.savedResults()).extracting(saved -> saved.cardId()).containsExactlyElementsOf(cardIds);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId())
                .isEqualTo(PHYSICS_E1_FREE_FALL_EXAM_ID);
    }

    @Test
    void theCardStepIsAnchoredAtTheJustCompletedGoalAndPracticeAcceptsExactlyThatContext() {
        Learner learner = selectHessenPhysicsGk();
        // Two planned atomic goals: no single explicit unit focus.
        learnerService.setPlannedGoals(learnerId, Set.of(PHYSICS_ACCELERATED_MOTION_ID, PHYSICS_HORIZONTAL_THROW_ID));
        for (String goal : List.of(PHYSICS_E1_OPENING_ID, "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e",
                PHYSICS_FREE_FALL_EXPERIMENT_ID, PHYSICS_TV_AREA_ID, PHYSICS_MOTION_LAWS_ID)) {
            masteryRepository.saveAndFlush(new Mastery(learner, goal, 1.0));
        }
        learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(PHYSICS_ACCELERATED_MOTION_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);
        var before = learnerService.getCardStepFacts(learnerId, "de");
        assertThat(before.boxCards()).as("Motion laws, free fall and both area cards are ready. Acceleration card 007 is locked.")
                .isEqualTo(4);

        // Completing the goal releases its cards and clears the active goal (Autopilot off).
        learnerService.setMastery(learnerId, new MasteryUpdateRequest(
                Map.of(PHYSICS_ACCELERATED_MOTION_ID, 1.0), PHYSICS_ACCELERATED_MOTION_ID));
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        var boundary = learnerService.getCardStepFacts(learnerId, "de");
        assertThat(boundary.practiceScopeId()).isEqualTo("physics-e1-accelerated-and-free-fall");
        assertThat(boundary.practiceGoalId()).isEqualTo(PHYSICS_E_PHASE_DECK_ID);
        assertThat(boundary.dueCards()).isEqualTo(5);
        assertThat(boundary.boxCards()).isEqualTo(5);
        assertThat(boundary.backendChooses()).isFalse();
        assertThat(boundary.offerKey()).isNotBlank().isNotEqualTo(before.offerKey());
        // A repeated read of the same boundary keeps the key: the coach offers the step once.
        assertThat(learnerService.getCardStepFacts(learnerId, "de").offerKey()).isEqualTo(boundary.offerKey());

        // Practice accepts exactly the published context.
        var practice = learnerService.startMemoryPractice(learnerId, "de",
                new MemoryPracticeStartRequest(boundary.practiceGoalId(), boundary.practiceScopeId()));
        assertThat(practice.cards()).extracting(card -> card.cardId())
                .containsExactly("physics_e_cov_007", "physics_e_cov_009", "physics_e_cov_010",
                        "physics_motion_signed_area", "physics_motion_velocity_triangle");
        assertThatThrownBy(() -> learnerService.startMemoryPractice(learnerId, "de",
                new MemoryPracticeStartRequest(PHYSICS_E_PHASE_DECK_ID, PHYSICS_E1_MOTION_UNIT)))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("No flashcard practice");
        learnerService.reviewMemoryPracticeCard(learnerId, "de", new MemoryPracticeReviewRequest(
                PHYSICS_E_PHASE_DECK_ID, "physics_e_cov_007", "known", boundary.practiceScopeId()));
        var afterRating = learnerService.getCardStepFacts(learnerId, "de");
        assertThat(afterRating.dueCards()).isEqualTo(4);
        assertThat(afterRating.offerKey()).as("a rating is no goal boundary").isEqualTo(boundary.offerKey());

        // The deck goal or an exam as active goal owns its own card workflow: no card step.
        learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(PHYSICS_E_PHASE_DECK_ID);
        learnerRepository.saveAndFlush(learner);
        assertThat(learnerService.getCardStepFacts(learnerId, "de"))
                .isEqualTo(com.skillpilot.backend.service.srs.SrsCardStepFacts.none());
        // Autopilot decides who chooses.
        learner.setActiveGoalId(null);
        learner.setAutoPilot(true);
        learnerRepository.saveAndFlush(learner);
        assertThat(learnerService.getCardStepFacts(learnerId, "de").backendChooses()).isTrue();
    }

    @Test
    void theCockpitReceivesLockedCardsAndItsSyncCannotCreateStateForThem() {
        Learner learner = activeOrdinaryGoalInEOne();
        // A stored acceleration result still counts for 007. It cannot unlock either new area card.
        assertThat(learnerService.getClientState(learnerId, PHYSICS_E_PHASE_DECK_ID).lockedCardIds())
                .contains("physics_e_cov_009", "physics_e_cov_036",
                        "physics_motion_signed_area", "physics_motion_velocity_triangle")
                .doesNotContain("physics_e_cov_007", "physics_e_cov_010");
        masteryRepository.saveAndFlush(new Mastery(learner, PHYSICS_TV_AREA_ID, 1.0));
        assertThat(learnerService.getClientState(learnerId, PHYSICS_E_PHASE_DECK_ID).lockedCardIds())
                .contains("physics_e_cov_009", "physics_e_cov_036")
                .doesNotContain("physics_e_cov_007", "physics_e_cov_010",
                        "physics_motion_signed_area", "physics_motion_velocity_triangle");
        masteryRepository.saveAndFlush(new Mastery(learner, PHYSICS_MOTION_LAWS_ID, 1.0));
        var snapshot = learnerService.getClientState(learnerId, PHYSICS_E_PHASE_DECK_ID);
        // Card 036 belongs to the still open active goal; cards 007, 009 and 010 are released.
        assertThat(snapshot.lockedCardIds()).contains("physics_e_cov_036")
                .doesNotContain("physics_e_cov_007", "physics_e_cov_009", "physics_e_cov_010").doesNotHaveDuplicates();
        assertThat(learnerService.getClientState(learnerId, "not-a-deck-goal").lockedCardIds()).isEmpty();

        Map<String, Object> practice = Map.of("interval", 1, "repetition", 1, "ef", 2.5, "nextReview", 10);
        var synced = learnerService.upsertClientState(learnerId, PHYSICS_E_PHASE_DECK_ID, new ClientStateRequest(null,
                Map.of("physics_e_cov_007", practice, "physics_e_cov_036", practice)));
        assertThat(synced.storedKeys()).isEqualTo(1);
        assertThat(learnerService.getClientState(learnerId, PHYSICS_E_PHASE_DECK_ID).srsState())
                .containsOnlyKeys("physics_e_cov_007");
        // A locked card that already has stored state keeps the unchanged merge rules.
        cardStateStore.updateCards(learnerId, PHYSICS_E_PHASE_DECK_ID, List.of("physics_e_cov_036"), (id, state) -> {
            state.put("id", id);
            state.put("interval", 1);
            state.put("nextReview", 5);
            return state;
        }, Instant.now());
        var current = learnerService.getClientState(learnerId, PHYSICS_E_PHASE_DECK_ID);
        learnerService.upsertClientState(learnerId, PHYSICS_E_PHASE_DECK_ID, new ClientStateRequest(null,
                Map.of("physics_e_cov_007", practice, "physics_e_cov_036", Map.of("interval", 6, "nextReview", 20)),
                current.updatedAt()));
        @SuppressWarnings("unchecked")
        Map<String, Object> lockedState = (Map<String, Object>) learnerService
                .getClientState(learnerId, PHYSICS_E_PHASE_DECK_ID).srsState().get("physics_e_cov_036");
        assertThat(lockedState).containsEntry("interval", 6).containsEntry("nextReview", 20);
    }

    @Test
    void aSignedExportTakenBeforeTheCardRowsImportsUnchanged() throws Exception {
        // The signed archive format of the former per-goal JSON blocks (schemaVersion 1).
        String formerBlock = """
                {"card-b":{"id":"card-b","interval":6,"repetition":2,"ef":2.36,"nextReview":1700000000000},
                 "card-a":{"id":"card-a","interval":1,"repetition":1,"ef":2.5,"nextReview":5,"lastReviewed":4,
                   "verifiedRecall":{"status":"passed","attempts":1,"failures":0,"lastTestedAt":"2026-10-01T10:00:00Z",
                     "passedAt":"2026-10-01T10:00:00Z"}}}""";
        Map<String, Object> cards = objectMapper.readValue(formerBlock,
                new com.fasterxml.jackson.core.type.TypeReference<java.util.LinkedHashMap<String, Object>>() { });
        @SuppressWarnings("unchecked")
        Map<String, Map<String, Object>> states = Map.of("former-node", (Map<String, Object>) (Map<?, ?>) cards);
        var data = new com.skillpilot.backend.api.LearnerDataDTO(null, Map.of(), List.of(), Set.of(), null,
                new com.skillpilot.backend.api.PortableSrsData(1, states));
        String secret = (String) ReflectionTestUtils.getField(learnerService, "signingSecret");
        javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
        mac.init(new javax.crypto.spec.SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256"));
        String payload = objectMapper.writeValueAsString(data);
        String signature = java.util.HexFormat.of().formatHex(mac.doFinal(payload.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        var archived = objectMapper.readValue(payload, com.skillpilot.backend.api.LearnerDataDTO.class);

        learnerService.importLearner(learnerId, new com.skillpilot.backend.api.SignedLearnerDataDTO(archived, signature));
        assertThat(learnerService.getClientState(learnerId, "former-node").srsState()).isEqualTo(cards);
        assertThat(learnerCardStateRepository.findNode(learnerId, "former-node")).hasSize(3);

        // The new export keeps the signed format and imports again.
        var exported = learnerService.exportLearner(learnerId);
        assertThat(exported.data().srsData().schemaVersion()).isEqualTo(1);
        assertThat(exported.data().srsData().states()).containsEntry("former-node", cards);
        Learner target = learnerService.createLearner();
        String json = objectMapper.writeValueAsString(exported);
        learnerService.importLearner(target.getSkillpilotId(),
                objectMapper.readValue(json, com.skillpilot.backend.api.SignedLearnerDataDTO.class));
        assertThat(learnerService.getClientState(target.getSkillpilotId(), "former-node").srsState()).isEqualTo(cards);
    }

    @Test
    void cockpitSyncKeepsItsTokenForRemovedAndEmptyStatesAndWritesOnlyChangedCards() {
        var first = learnerService.upsertClientState(learnerId, "sync-node", new ClientStateRequest(null, Map.of(
                "card-1", Map.of("interval", 1, "repetition", 1, "ef", 2.5, "nextReview", 10),
                "card-2", Map.of("interval", 1, "repetition", 1, "ef", 2.5, "nextReview", 20))));
        assertThat(learnerService.getClientState(learnerId, "sync-node").updatedAt()).isEqualTo(first.savedAt());
        String unchangedRow = cardRows("sync-node").get("card-1");

        // Omitting a practice-only card removes it; the token still changes.
        var second = learnerService.upsertClientState(learnerId, "sync-node", new ClientStateRequest(null, Map.of(
                "card-1", Map.of("interval", 1, "repetition", 1, "ef", 2.5, "nextReview", 10)), first.savedAt()));
        assertThat(second.savedAt()).isAfter(first.savedAt());
        assertThat(learnerService.getClientState(learnerId, "sync-node").updatedAt()).isEqualTo(second.savedAt());
        assertThat(cardRows("sync-node")).containsOnlyKeys("card-1").containsEntry("card-1", unchangedRow);
        assertThatThrownBy(() -> learnerService.upsertClientState(learnerId, "sync-node",
                new ClientStateRequest(null, Map.of(), first.savedAt())))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("409");

        // An empty state keeps a token, so the Cockpit's next sync is not a conflict.
        var emptied = learnerService.upsertClientState(learnerId, "sync-node",
                new ClientStateRequest(null, Map.of(), second.savedAt()));
        var emptyState = learnerService.getClientState(learnerId, "sync-node");
        assertThat(emptyState.srsState()).isEmpty();
        assertThat(emptyState.updatedAt()).isEqualTo(emptied.savedAt());
        learnerService.upsertClientState(learnerId, "sync-node", new ClientStateRequest(null,
                Map.of("card-3", Map.of("interval", 1, "nextReview", 30)), emptied.savedAt()));
        assertThat(learnerService.getClientState(learnerId, "sync-node").srsState()).containsOnlyKeys("card-3");
    }

    @Test
    @Transactional
    void memoryPracticeRejectsAnotherGoalAndInvalidRatingWithoutWritingState() {
        activateSekOneCoreFormulaFlashcards();
        Set<String> releasedBy = com.skillpilot.backend.service.srs.CardReleaseFixtures.understandingGoalIds(
                landscapeService, deckResourceService, SEK1_CORE_FORMULAS_FLASHCARDS_ID);

        assertThatThrownBy(() -> learnerService.startMemoryPractice(
                        learnerId,
                        "de",
                        new MemoryPracticeStartRequest(FUNCTIONS_FLASHCARDS_ID)))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("current active learner-facing atomic memorization/SRS goal");

        var practice = learnerService.startMemoryPractice(
                learnerId,
                "de",
                new MemoryPracticeStartRequest(null));
        for (String rejectedRating : List.of("again", "hard", "good", "easy", "almost")) {
            assertThatThrownBy(() -> learnerService.reviewMemoryPracticeCard(
                            learnerId,
                            "de",
                            new MemoryPracticeReviewRequest(
                                    SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                    practice.cards().getFirst().cardId(),
                                    rejectedRating)))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("not_known or known");
        }

        assertThat(learnerCardStateRepository.findAll()).isEmpty();
        // Only the fixture's passed understanding goals exist: nothing was written.
        assertThat(masteryRepository.findAll()).extracting(Mastery::getGoalKey)
                .containsExactlyInAnyOrderElementsOf(releasedBy);
    }

    @Test
    void concurrentMemoryPracticeReviewsPreserveBothCardUpdates() throws Exception {
        activateSekOneCoreFormulaFlashcards();
        var cards = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(null, false, 2)).cards();
        assertThat(cards).hasSize(2);

        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            var results = cards.stream()
                    .map(card -> executor.submit(() -> {
                        ready.countDown();
                        assertThat(start.await(10, TimeUnit.SECONDS)).isTrue();
                        return learnerService.reviewMemoryPracticeCard(
                                learnerId,
                                "de",
                                new MemoryPracticeReviewRequest(
                                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                        card.cardId(),
                                        "known"));
                    }))
                    .toList();
            assertThat(ready.await(10, TimeUnit.SECONDS)).isTrue();
            start.countDown();
            for (Future<?> result : results) {
                assertThat(result.get(20, TimeUnit.SECONDS)).isNotNull();
            }
        } finally {
            executor.shutdownNow();
        }

        Map<String, Object> state = learnerService
                .getClientState(learnerId, SEK1_CORE_FORMULAS_FLASHCARDS_ID)
                .srsState();
        assertThat(state).containsKeys(cards.get(0).cardId(), cards.get(1).cardId());
        assertThat(state.values())
                .allSatisfy(value -> assertThat(value).asInstanceOf(org.assertj.core.api.InstanceOfAssertFactories.MAP)
                        .containsEntry("interval", 1));
    }

    @Test
    @Transactional
    void verifiedRecallForSekOneFlashcardsStartsAndControlsSrsMastery() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.save(learner);
        learnerService.setPlannedGoals(learnerId, Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);

        assertThat(learnerService.getMastery(learnerId).getOrDefault(SEK1_CORE_FORMULAS_FLASHCARDS_ID, 0.0))
                .isZero();

        var prompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(null, false));

        assertThat(prompt.status()).isEqualTo("ready");
        assertThat(prompt.goalId()).isEqualTo(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        assertThat(prompt.goalTitle()).isEqualTo("Lernkarten - Sek I Kernformeln");
        assertThat(prompt.totalCards()).isPositive();
        assertThat(prompt.verifiedCards()).isZero();
        assertThat(prompt.pendingCards()).isEqualTo(prompt.totalCards());
        assertThat(prompt.batchSize()).isEqualTo(1);
        assertThat(prompt.cards()).hasSize(1);
        assertThat(prompt.cardId()).isNotBlank();
        assertThat(prompt.prompt()).isNotBlank();

        com.skillpilot.backend.api.VerifiedRecallResultResponse finalResult = null;
        for (int i = 0; i < prompt.totalCards(); i++) {
            assertThat(prompt.cardId()).isNotBlank();
            var result = learnerService.recordVerifiedRecallResult(
                    learnerId,
                    "de",
                    new VerifiedRecallResultRequest(SEK1_CORE_FORMULAS_FLASHCARDS_ID, prompt.cardId(), true));
            assertThat(result.passed()).isTrue();
            finalResult = result;
            prompt = result.next();
        }

        assertThat(finalResult).isNotNull();
        assertThat(finalResult.masterySaved()).isTrue();
        assertThat(finalResult.masteryGoalId()).isEqualTo(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        assertThat(finalResult.instruction()).contains("Backend").contains("Mastery").contains("setMastery");
        assertThat(prompt.status()).isEqualTo("complete");
        assertThat(prompt.pendingCards()).isZero();
        assertThat(learnerService.getMastery(learnerId).get(SEK1_CORE_FORMULAS_FLASHCARDS_ID)).isEqualTo(1.0);
        assertThat(masteryRepository.findById(new MasteryId(learnerId, SEK1_CORE_FORMULAS_FLASHCARDS_ID)))
                .hasValueSatisfying(mastery -> assertThat(mastery.getValue()).isEqualTo(1.0));
        Learner updatedLearner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(updatedLearner.getActiveGoalId()).isNull();
        assertThat(updatedLearner.getLearningState()).isEqualTo(LearningState.FRONTIER);
    }

    @Test
    @Transactional
    void verifiedRecallRejectsCardOutsideTheActiveMemoryGoalBeforeAnswerOrStateWrite() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learner.setActiveGoalId(FUNCTIONS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.save(learner);
        learnerService.setPlannedGoals(
                learnerId,
                Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID, FUNCTIONS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        releaseDeckCards(FUNCTIONS_FLASHCARDS_ID);

        var foreignPrompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(FUNCTIONS_FLASHCARDS_ID, false));
        assertThat(foreignPrompt.goalId()).isEqualTo(FUNCTIONS_FLASHCARDS_ID);
        assertThat(foreignPrompt.cardId()).isNotBlank();

        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learnerRepository.saveAndFlush(learner);

        assertThatThrownBy(() -> learnerService.getVerifiedRecallAnswer(
                        learnerId,
                        "de",
                        new VerifiedRecallAnswerRequest(
                                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                foreignPrompt.cardId())))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Card is not part of this memorization goal");
        assertThatThrownBy(() -> learnerService.recordVerifiedRecallResult(
                        learnerId,
                        "de",
                        new VerifiedRecallResultRequest(
                                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                foreignPrompt.cardId(),
                                true)))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Card is not part of this memorization goal");

        assertThat(learnerCardStateRepository.findAll()).isEmpty();
        assertThat(learnerService.getMastery(learnerId)
                        .getOrDefault(SEK1_CORE_FORMULAS_FLASHCARDS_ID, 0.0))
                .isZero();
    }

    @Test
    @Transactional
    void verifiedRecallOperationsFailClosedWhenTheLockedActiveGoalHasChanged() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.save(learner);
        learnerService.setPlannedGoals(
                learnerId,
                Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID, FUNCTIONS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        releaseDeckCards(FUNCTIONS_FLASHCARDS_ID);
        var originalPrompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(SEK1_CORE_FORMULAS_FLASHCARDS_ID, false));

        learner.setActiveGoalId(FUNCTIONS_FLASHCARDS_ID);
        learnerRepository.saveAndFlush(learner);

        assertThatThrownBy(() -> learnerService.startVerifiedRecall(
                        learnerId,
                        "de",
                        new VerifiedRecallStartRequest(SEK1_CORE_FORMULAS_FLASHCARDS_ID, false)))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(error -> assertThat(
                                ((ResponseStatusException) error).getStatusCode())
                        .isEqualTo(org.springframework.http.HttpStatus.CONFLICT));
        assertThatThrownBy(() -> learnerService.getVerifiedRecallAnswer(
                        learnerId,
                        "de",
                        new VerifiedRecallAnswerRequest(
                                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                originalPrompt.cardId())))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(error -> assertThat(
                                ((ResponseStatusException) error).getStatusCode())
                        .isEqualTo(org.springframework.http.HttpStatus.CONFLICT));
        assertThatThrownBy(() -> learnerService.recordVerifiedRecallResult(
                        learnerId,
                        "de",
                        new VerifiedRecallResultRequest(
                                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                originalPrompt.cardId(),
                                true)))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(error -> assertThat(
                                ((ResponseStatusException) error).getStatusCode())
                        .isEqualTo(org.springframework.http.HttpStatus.CONFLICT));

        assertThat(learnerCardStateRepository.findAll()).isEmpty();
        assertThat(learnerService.getMastery(learnerId)
                        .getOrDefault(SEK1_CORE_FORMULAS_FLASHCARDS_ID, 0.0))
                .isZero();
    }

    @Test
    @Transactional
    void verifiedRecallStartCanReturnOptInBatchForNewClients() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.save(learner);
        learnerService.setPlannedGoals(learnerId, Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);

        var prompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(null, false, 10));

        assertThat(prompt.status()).isEqualTo("ready");
        assertThat(prompt.batchSize()).isEqualTo(Math.min(10, prompt.totalCards()));
        assertThat(prompt.cards()).hasSize(prompt.batchSize());
        assertThat(prompt.cardId()).isEqualTo(prompt.cards().get(0).cardId());
        assertThat(prompt.prompt()).isEqualTo(prompt.cards().get(0).prompt());
        assertThat(prompt.cards())
                .extracting(VerifiedRecallPromptCard::cardId)
                .doesNotHaveDuplicates();
    }

    @Test
    void verifiedRecallBatchAnswersRequireTheCompleteBackendOwnedOrder() {
        activateSekOneCoreFormulaFlashcards();

        var prompt = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        List<String> cardIds = prompt.cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .toList();

        var answers = learnerService.getVerifiedRecallAnswersBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchAnswerRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds,
                        prompt.issuedAt()));

        assertThat(answers.cards()).hasSize(prompt.batchSize());
        assertThat(answers.cards())
                .extracting(card -> card.cardId())
                .containsExactlyElementsOf(cardIds);
        assertThat(answers.cards())
                .allSatisfy(card -> assertThat(card.expectedAnswer()).isNotBlank());

        assertThatThrownBy(() -> learnerService.getVerifiedRecallAnswersBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchAnswerRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds.subList(0, cardIds.size() - 1),
                        prompt.issuedAt())))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("incomplete, reordered, or no longer current");

        List<String> duplicateIds = new ArrayList<>(cardIds);
        duplicateIds.set(duplicateIds.size() - 1, duplicateIds.getFirst());
        assertThatThrownBy(() -> learnerService.getVerifiedRecallAnswersBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchAnswerRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        duplicateIds,
                        prompt.issuedAt())))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("must not contain duplicates");
    }

    @Test
    void verifiedRecallBatchResultPersistsEveryCardAtomicallyWithOneRevision() {
        activateSekOneCoreFormulaFlashcards();

        var prompt = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        List<String> cardIds = prompt.cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .toList();
        long beforeRevision = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
        List<VerifiedRecallBatchCardResult> results = cardIds.stream()
                .map(cardId -> new VerifiedRecallBatchCardResult(cardId, true))
                .toList();

        var response = learnerService.recordVerifiedRecallResultsBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchResultRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds,
                        prompt.issuedAt(),
                        results));

        assertThat(response.savedResults())
                .extracting(saved -> saved.cardId())
                .containsExactlyElementsOf(cardIds);
        assertThat(response.savedResults()).allMatch(saved -> saved.passed());
        assertThat(response.successor()).isNotNull();
        assertThat(response.successor().skillpilotId()).isEqualTo(learnerId);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(beforeRevision + 1);

        var stored = learnerService.getClientState(
                learnerId,
                SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        assertThat(stored.srsState()).containsKeys(cardIds.toArray(String[]::new));
        assertThat(cardIds).allSatisfy(cardId -> assertThat(stored.srsState().get(cardId))
                .isInstanceOfSatisfying(Map.class, cardState -> assertThat(cardState.get("verifiedRecall"))
                        .isInstanceOfSatisfying(Map.class, verified -> assertThat(verified)
                                .containsEntry("status", "passed")
                                .doesNotContainKey("lastFeedback"))));
        assertThat(learnerCardStateRepository.findNode(learnerId, SEK1_CORE_FORMULAS_FLASHCARDS_ID))
                .hasSize(cardIds.size())
                .allSatisfy(row -> assertThat(row.getCardState())
                        .doesNotContain("lastFeedback", "feedback"));
    }

    @Test
    void verifiedRecallCompletionHandsOffToTheNextGoalInTheSameValidPlanWithOneRevision() {
        prepareMemoryThenRepresentationLearningPlan();
        // The handoff after a passed goal runs only with AutoPilot on (Product Owner, 1 December 2026).
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);

        var prompt = lastSekOneCoreFormulaBatch();
        List<String> cardIds = prompt.cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .toList();
        long beforeRevision = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();

        var response = learnerService.recordVerifiedRecallResultsBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchResultRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds,
                        prompt.issuedAt(),
                        cardIds.stream()
                                .map(cardId -> new VerifiedRecallBatchCardResult(cardId, true))
                                .toList()));

        assertThat(response.masterySaved()).isTrue();
        assertThat(response.successor().activeGoal()).isNotNull();
        assertThat(response.successor().activeGoal().id())
                .isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(beforeRevision + 1);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(COMPOSITION_DE_MATH_GK_REPRESENTATIONS_SCOPE_ID);
        assertVerifiedRecallDailyCredit(LocalDate.parse("2026-09-01"), 2, 1);
    }

    @Test
    void legacyVerifiedRecallCompletionAlsoHandsOffWithOneRevision() {
        prepareMemoryThenRepresentationLearningPlan();
        // The handoff after a passed goal runs only with AutoPilot on (Product Owner, 1 December 2026).
        learnerService.setPreferences(learnerId, "SEQUENTIAL", true, null, null, true);

        var prompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(SEK1_CORE_FORMULAS_FLASHCARDS_ID, false));
        long beforeFinalRevision = -1L;
        com.skillpilot.backend.api.VerifiedRecallResultResponse finalResult = null;
        while ("ready".equals(prompt.status())) {
            if (prompt.pendingCards() == 1) {
                beforeFinalRevision = learnerRepository.findById(learnerId)
                        .orElseThrow()
                        .getCoachStateRevision();
            }
            finalResult = learnerService.recordVerifiedRecallResult(
                    learnerId,
                    "de",
                    new VerifiedRecallResultRequest(
                            SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                            prompt.cardId(),
                            true));
            prompt = finalResult.next();
        }

        assertThat(finalResult).isNotNull();
        assertThat(finalResult.masterySaved()).isTrue();
        assertThat(beforeFinalRevision).isNotNegative();
        Learner successor = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(successor.getActiveGoalId()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(successor.getCoachStateRevision()).isEqualTo(beforeFinalRevision + 1);
        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(PlannedGoal::getGoalId)
                .containsExactly(COMPOSITION_DE_MATH_GK_REPRESENTATIONS_SCOPE_ID);
        assertVerifiedRecallDailyCredit(LocalDate.parse("2026-09-01"), 2, 1);
    }

    @Test
    void verifiedRecallCompletionFulfillsDailyQuotaWithoutAutomaticallyStartingRemainingPlanWork() {
        prepareMemoryThenRepresentationLearningPlan();
        LocalDate today = LocalDate.parse("2026-09-01");
        LearnerLearningPlan stored = learnerLearningPlanRepository.findByLearner_SkillpilotIdAndLandscapeId(
                learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        learnerLearningPlanService.upsert(
                learnerId,
                CANONICAL_MATH_LANDSCAPE_ID,
                new com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest(
                        stored.getRevision(), "Memory und Darstellungen", List.of(
                                new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                                        "memory", "learning", SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                        "Lernkarten", today.minusDays(1), today.minusDays(1), null,
                                        List.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID)),
                                new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                                        "representations", "learning", COMPOSITION_DE_MATH_GK_REPRESENTATIONS_SCOPE_ID,
                                        "Darstellungen", today, today, null,
                                        List.of(CANONICAL_CHOOSE_REPRESENTATION_ID)))),
                today);
        var prompt = lastSekOneCoreFormulaBatch();
        List<String> cardIds = prompt.cards().stream().map(VerifiedRecallPromptCard::cardId).toList();

        var completion = learnerService.recordVerifiedRecallResultsBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchResultRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID, prompt.configuredBatchSize(),
                        cardIds, prompt.issuedAt(), cardIds.stream()
                                .map(cardId -> new VerifiedRecallBatchCardResult(cardId, true))
                                .toList()));

        assertThat(completion.masterySaved()).isTrue();
        assertThat(completion.successor().activeGoal()).isNull();
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        assertVerifiedRecallDailyCredit(today, 1, 0);
        assertThat(subjectBalance(today, CANONICAL_MATH_LANDSCAPE_ID).rueckstand()).isEqualTo(1);
        assertThat(learnerService.getUncompactedRichFrontierForFocus(
                learnerId, List.of(COMPOSITION_DE_MATH_GK_REPRESENTATIONS_SCOPE_ID)))
                .extracting(FrontierGoal::id).contains(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(CANONICAL_CHOOSE_REPRESENTATION_ID, 0.0))
                .isZero();
    }

    /**
     * Product decision of 27 December 2026: the cards of goals passed today are checked from tomorrow, also on the
     * learner's request. The planned deck then holds up no plan: the next planned goal starts today.
     */
    @Test
    void aPlannedDeckWaitingForTomorrowLeavesTheNextPlannedGoalToStartToday() {
        prepareMemoryThenRepresentationLearningPlan();
        LocalDate today = LocalDate.parse("2026-09-01");
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        jdbc.update("update mastery set updated_at = ? where skillpilot_id = ?",
                java.sql.Timestamp.from(today.atStartOfDay(berlin).toInstant()), learnerId);

        var requested = learnerService.startVerifiedRecallBatch(learnerId, "de", SEK1_CORE_FORMULAS_FLASHCARDS_ID, 20);
        assertThat(requested.status()).isEqualTo("waiting");
        assertThat(requested.cards()).isEmpty();
        assertThat(java.time.OffsetDateTime.parse(requested.nextEligibleAt()).toInstant())
                .isEqualTo(today.plusDays(1).atStartOfDay(berlin).toInstant());

        // Every coach turn and the Cockpit read the state first: a deck goal without a checkable card is let go.
        learnerService.getLearnerState(learnerId);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
        LearnerLearningPlan plan = learnerLearningPlanRepository.findByLearner_SkillpilotIdAndLandscapeId(
                learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock",
                Clock.fixed(today.atStartOfDay(berlin).toInstant(), berlin));
        var continuation = learnerLearningPlanService.continuePlan(learnerId, plan.getId(),
                new LearnerLearningPlanApi.ContinueRequest(plan.getRevision(), today));
        assertThat(continuation.activeGoalId()).isEqualTo(CANONICAL_CHOOSE_REPRESENTATION_ID);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(SEK1_CORE_FORMULAS_FLASHCARDS_ID, 0.0)).isZero();
    }

    @Test
    void verifiedRecallTrustedCustomSizeCarriesIntoTheNextCompleteBatch() {
        activateSekOneCoreFormulaFlashcards();

        var first = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                3);
        assertThat(first.cards()).hasSize(3);
        assertThat(first.configuredBatchSize()).isEqualTo(3);
        List<String> firstCardIds = first.cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .toList();
        List<VerifiedRecallBatchCardResult> firstResults = firstCardIds.stream()
                .map(cardId -> new VerifiedRecallBatchCardResult(cardId, true))
                .toList();

        var recorded = learnerService.recordVerifiedRecallResultsBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchResultRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        first.configuredBatchSize(),
                        firstCardIds,
                        first.issuedAt(),
                        firstResults));

        assertThat(recorded.next()).isNotNull();
        assertThat(recorded.next().status()).isEqualTo("ready");
        assertThat(recorded.next().cards()).hasSize(3);
        assertThat(recorded.next().configuredBatchSize()).isEqualTo(3);
        assertThat(recorded.next().issuedAt()).isNotNull();
        List<String> nextCardIds = recorded.next().cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .toList();
        assertThat(nextCardIds).doesNotContainAnyElementsOf(firstCardIds);

        var nextAnswers = learnerService.getVerifiedRecallAnswersBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchAnswerRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        recorded.next().configuredBatchSize(),
                        nextCardIds,
                        recorded.next().issuedAt()));
        assertThat(nextAnswers.cards()).hasSize(3);
        assertThat(nextAnswers.cards())
                .extracting(VerifiedRecallBatchAnswerCard::cardId)
                .containsExactlyElementsOf(nextCardIds);
    }

    @Test
    void verifiedRecallKeepsConfiguredSizeWhenOnlyTwoCardsAreIssued() {
        activateSekOneCoreFormulaFlashcards();
        Instant issuedAt = Instant.parse("2026-08-12T12:00:00Z");
        ReflectionTestUtils.setField(
                learnerService,
                "verifiedRecallClock",
                Clock.fixed(issuedAt, ZoneOffset.UTC));

        var firstBatch = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                20);
        assertThat(firstBatch.cards()).hasSizeGreaterThan(2);
        List<String> openCardIds = firstBatch.cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .limit(2)
                .toList();
        List<String> blockedCardIds = com.skillpilot.backend.service.srs.CardReleaseFixtures
                .deckCardIds(landscapeService, deckResourceService, SEK1_CORE_FORMULAS_FLASHCARDS_ID).stream()
                .filter(cardId -> !openCardIds.contains(cardId))
                .toList();
        Map<String, Object> state = new LinkedHashMap<>();
        blockedCardIds.forEach(cardId -> state.put(
                cardId,
                Map.of(
                        "id", cardId,
                        "verifiedRecall", Map.of(
                                "status", "failed",
                                "lastTestedAt", issuedAt.minusSeconds(60).toString()))));
        seedTrustedSrsFixture(
                learnerId,
                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                new ClientStateRequest(issuedAt.minusSeconds(30), state));

        var prompt = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                5);
        assertThat(prompt.batchSize()).isEqualTo(2);
        assertThat(prompt.cards()).hasSize(2);
        assertThat(prompt.configuredBatchSize()).isEqualTo(5);
        assertThat(prompt.issuedAt()).isEqualTo(issuedAt);
        List<String> cardIds = prompt.cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .toList();

        var answers = learnerService.getVerifiedRecallAnswersBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchAnswerRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds,
                        prompt.issuedAt()));
        assertThat(answers.cards())
                .extracting(VerifiedRecallBatchAnswerCard::cardId)
                .containsExactlyElementsOf(cardIds);

        var saved = learnerService.recordVerifiedRecallResultsBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchResultRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds,
                        prompt.issuedAt(),
                        cardIds.stream()
                                .map(cardId -> new VerifiedRecallBatchCardResult(cardId, false))
                                .toList()));
        assertThat(saved.next().status()).isEqualTo("waiting");
        assertThat(saved.next().batchSize()).isZero();
        assertThat(saved.next().configuredBatchSize()).isEqualTo(5);
        assertThat(saved.next().issuedAt()).isEqualTo(issuedAt);
    }

    @Test
    void verifiedRecallUsesTheIssuedSelectionInstantAcrossBerlinMidnight() {
        activateSekOneCoreFormulaFlashcards();
        Instant beforeMidnight = Instant.parse("2026-08-12T21:59:30Z");
        Instant afterMidnight = Instant.parse("2026-08-12T22:00:30Z");
        ReflectionTestUtils.setField(
                learnerService,
                "verifiedRecallClock",
                Clock.fixed(beforeMidnight, ZoneOffset.UTC));

        var completeDeck = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                20);
        String cardBlockedBeforeMidnight = completeDeck.cards().getFirst().cardId();
        seedTrustedSrsFixture(
                learnerId,
                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                new ClientStateRequest(
                        beforeMidnight.minusSeconds(15),
                        Map.of(
                                cardBlockedBeforeMidnight,
                                Map.of(
                                        "id", cardBlockedBeforeMidnight,
                                        "verifiedRecall", Map.of(
                                                "status", "failed",
                                                "lastTestedAt", beforeMidnight.minusSeconds(30).toString())))));

        var prompt = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                5);
        assertThat(prompt.issuedAt()).isEqualTo(beforeMidnight);
        assertThat(prompt.configuredBatchSize()).isEqualTo(5);
        assertThat(prompt.cards())
                .extracting(VerifiedRecallPromptCard::cardId)
                .doesNotContain(cardBlockedBeforeMidnight);
        List<String> cardIds = prompt.cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .toList();

        ReflectionTestUtils.setField(
                learnerService,
                "verifiedRecallClock",
                Clock.fixed(afterMidnight, ZoneOffset.UTC));
        var answers = learnerService.getVerifiedRecallAnswersBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchAnswerRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds,
                        prompt.issuedAt()));
        assertThat(answers.cards())
                .extracting(VerifiedRecallBatchAnswerCard::cardId)
                .containsExactlyElementsOf(cardIds);

        var saved = learnerService.recordVerifiedRecallResultsBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchResultRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds,
                        prompt.issuedAt(),
                        cardIds.stream()
                                .map(cardId -> new VerifiedRecallBatchCardResult(cardId, true))
                                .toList()));
        assertThat(saved.next().issuedAt()).isEqualTo(afterMidnight);
        assertThat(saved.next().configuredBatchSize()).isEqualTo(5);
        assertThat(saved.next().cards())
                .extracting(VerifiedRecallPromptCard::cardId)
                .contains(cardBlockedBeforeMidnight);
    }

    @Test
    void invalidVerifiedRecallBatchResultWritesNothing() {
        activateSekOneCoreFormulaFlashcards();

        var prompt = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        List<String> cardIds = prompt.cards().stream()
                .map(VerifiedRecallPromptCard::cardId)
                .toList();
        long beforeRevision = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
        List<VerifiedRecallBatchCardResult> incompleteResults = cardIds.subList(0, cardIds.size() - 1).stream()
                .map(cardId -> new VerifiedRecallBatchCardResult(cardId, true))
                .toList();

        assertThatThrownBy(() -> learnerService.recordVerifiedRecallResultsBatch(
                learnerId,
                "de",
                new VerifiedRecallBatchResultRequest(
                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        prompt.configuredBatchSize(),
                        cardIds,
                        prompt.issuedAt(),
                        incompleteResults)))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("cover the complete batch");

        assertThat(learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision())
                .isEqualTo(beforeRevision);
        var restarted = learnerService.startVerifiedRecallBatch(
                learnerId,
                "de",
                SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        assertThat(restarted.verifiedCards()).isZero();
        assertThat(restarted.cards())
                .extracting(VerifiedRecallPromptCard::cardId)
                .containsExactlyElementsOf(cardIds);
    }

    @Test
    void concurrentVerifiedRecallResultsPreserveBothCardUpdates() throws Exception {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);
        learnerService.setPlannedGoals(learnerId, Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        var prompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(null, false, 2));
        assertThat(prompt.cards()).hasSize(2);

        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            var results = prompt.cards().stream()
                    .map(card -> executor.submit(() -> {
                        ready.countDown();
                        assertThat(start.await(10, TimeUnit.SECONDS)).isTrue();
                        return learnerService.recordVerifiedRecallResult(
                                learnerId,
                                "de",
                                new VerifiedRecallResultRequest(
                                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                        card.cardId(),
                                        true));
                    }))
                    .toList();
            assertThat(ready.await(10, TimeUnit.SECONDS)).isTrue();
            start.countDown();
            for (Future<?> result : results) {
                assertThat(result.get(20, TimeUnit.SECONDS)).isNotNull();
            }
        } finally {
            executor.shutdownNow();
        }

        var restarted = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(null, false, 2));
        assertThat(restarted.verifiedCards()).isEqualTo(2);
    }

    @Test
    void concurrentScopeReplacementNeverMergesTwoExclusiveSelections() throws Exception {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "DE-HE"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"}
                }
                """));
        learnerRepository.saveAndFlush(learner);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            Future<?> first = executor.submit(() -> {
                ready.countDown();
                assertThat(start.await(10, TimeUnit.SECONDS)).isTrue();
                learnerService.setScope(learnerId, List.of(COMPOSITION_J8_SCOPE_ID));
                return null;
            });
            Future<?> second = executor.submit(() -> {
                ready.countDown();
                assertThat(start.await(10, TimeUnit.SECONDS)).isTrue();
                learnerService.setScope(learnerId, List.of(COMPOSITION_J9_SCOPE_ID));
                return null;
            });
            assertThat(ready.await(10, TimeUnit.SECONDS)).isTrue();
            start.countDown();
            first.get(CONCURRENT_COMPLETION_TIMEOUT_SECONDS, TimeUnit.SECONDS);
            second.get(CONCURRENT_COMPLETION_TIMEOUT_SECONDS, TimeUnit.SECONDS);
        } finally {
            executor.shutdownNow();
        }

        assertThat(plannedGoalRepository.findByLearner_SkillpilotId(learnerId))
                .extracting(planned -> planned.getGoalId())
                .singleElement()
                .isIn(COMPOSITION_J8_SCOPE_ID, COMPOSITION_J9_SCOPE_ID);
    }

    @Test
    @Transactional
    void verifiedRecallFailureLocksCardForRestOfDay() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.save(learner);
        learnerService.setPlannedGoals(learnerId, Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);

        var firstPrompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(null, false));
        String failedCardId = firstPrompt.cardId();

        var failedResult = learnerService.recordVerifiedRecallResult(
                learnerId,
                "de",
                new VerifiedRecallResultRequest(SEK1_CORE_FORMULAS_FLASHCARDS_ID, failedCardId, false));

        assertThat(failedResult.passed()).isFalse();
        assertThat(failedResult.next().status()).isEqualTo("ready");
        assertThat(failedResult.next().cardId()).isNotEqualTo(failedCardId);
        assertThat(failedResult.next().blockedCards()).isEqualTo(1);
        assertThat(failedResult.next().nextEligibleAt()).isNotBlank();
        assertThat(Instant.parse(failedResult.next().nextEligibleAt())).isAfter(Instant.now());
        assertThat(learnerService.getMastery(learnerId).getOrDefault(SEK1_CORE_FORMULAS_FLASHCARDS_ID, 0.0))
                .isZero();

        assertThatThrownBy(() -> learnerService.recordVerifiedRecallResult(
                learnerId,
                "de",
                new VerifiedRecallResultRequest(SEK1_CORE_FORMULAS_FLASHCARDS_ID, failedCardId, true)))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("already been tested today");

        var restartedPrompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(null, false));

        assertThat(restartedPrompt.status()).isEqualTo("ready");
        assertThat(restartedPrompt.cardId()).isNotEqualTo(failedCardId);
        assertThat(restartedPrompt.blockedCards()).isEqualTo(1);
        assertThat(restartedPrompt.pendingCards()).isEqualTo(restartedPrompt.totalCards());
    }

    @Test
    @Transactional
    void getLearnerStateDoesNotOfferFlashcardGoalWhenNoCardsAreEligibleToday() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.save(learner);
        learnerService.setPlannedGoals(
                learnerId,
                Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);

        var prompt = learnerService.startVerifiedRecall(
                learnerId,
                "de",
                new VerifiedRecallStartRequest(null, false));
        boolean failedOneCard = false;
        while ("ready".equals(prompt.status())) {
            boolean passed = failedOneCard;
            var result = learnerService.recordVerifiedRecallResult(
                    learnerId,
                    "de",
                    new VerifiedRecallResultRequest(
                            SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                            prompt.cardId(),
                            passed));
            failedOneCard = true;
            prompt = result.next();
        }

        assertThat(failedOneCard).isTrue();
        assertThat(prompt.status()).isEqualTo("waiting");
        assertThat(prompt.eligibleCards()).isZero();
        assertThat(prompt.blockedCards()).isPositive();

        var state = learnerService.getLearnerState(learnerId);

        assertThat(state.activeGoal()).isNull();
        assertThat(state.stateMachine().activeGoal()).isNull();
        assertThat(state.stateMachine().requiredAction()).isNotEqualTo("chooseMemoryMode");
        assertThat(state.nextAllowedActions()).doesNotContain("chooseMemoryMode", "startVerifiedRecall");
        assertThat(state.frontier())
                .extracting(goal -> goal.id())
                .doesNotContain(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        assertThat(state.stateMachine().goalOptions())
                .extracting(goal -> goal.id())
                .doesNotContain(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        assertThatThrownBy(() -> learnerService.setActiveGoal(learnerId, SEK1_CORE_FORMULAS_FLASHCARDS_ID))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("goalId must be an atomic goal from the current frontier");
    }

    @Test
    @Transactional
    void getLearnerState_doesNotOfferSeparateSekOneCapstoneAfterFinalCompositionYearScopeIsComplete() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "DE-HE"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"}
                }
                """));
        learnerRepository.save(learner);
        masterMathematicsPrerequisitesOutsideScope(COMPOSITION_J10_SCOPE_ID);
        learnerService.setPlannedGoals(learnerId, Set.of(COMPOSITION_J10_SCOPE_ID));

        completeCurrentScope(200);

        var state = learnerService.getLearnerState(learnerId);

        assertThat(state.goals().scope_completed()).isTrue();
        assertThat(state.stateMachine().requiredAction()).isEqualTo("setScope");
        assertThat(state.stateMachine().goalOptions())
                .extracting(goal -> goal.id())
                .doesNotContain(REMOVED_SEK1_CAPSTONE_ID);
        assertThat(state.stateMachine().goalOptions())
                .extracting(goal -> goal.title())
                .doesNotContain("Sek-I-Abschlussaufgaben Mathematik");
    }

    @Test
    void sequentialAutopilot_prefersNextLocalExamSiblingOverGlobalFrontierOrder() {
        Map<String, LearningGoal> goals = new HashMap<>();
        goals.put("ROOT", goal("ROOT", List.of(), List.of("J5_EXAMS", "SEK2")));
        goals.put("J5_EXAMS", goal("J5_EXAMS", List.of(), List.of("J5_TASK_1", "J5_TASK_2", "J5_TASK_3")));
        goals.put("J5_TASK_1", goal("J5_TASK_1", List.of(), List.of()));
        goals.put("J5_TASK_2", goal("J5_TASK_2", List.of(), List.of()));
        goals.put("J5_TASK_3", goal("J5_TASK_3", List.of(), List.of()));
        goals.put("SEK2", goal("SEK2", List.of(), List.of("SEK2_TASK")));
        goals.put("SEK2_TASK", goal("SEK2_TASK", List.of(), List.of()));

        List<FrontierGoal> globalFrontierOrder = List.of(
                frontierGoal("SEK2_TASK"),
                frontierGoal("J5_TASK_2"),
                frontierGoal("J5_TASK_3"));

        FrontierGoal selected = ReflectionTestUtils.invokeMethod(
                learnerService,
                "findSequentialLocalFrontierGoal",
                "J5_TASK_1",
                globalFrontierOrder,
                goals);

        assertThat(selected).isNotNull();
        assertThat(selected.id()).isEqualTo("J5_TASK_2");
    }

    @Test
    void sequentialAutopilotReturnsEarlierOpenExamSiblingBeforeLaterProgramUnit() {
        Map<String, LearningGoal> goals = new HashMap<>();
        goals.put("ROOT", goal("ROOT", List.of(), List.of("J7_EXAMS", "J8")));
        goals.put("J7_EXAMS", goal("J7_EXAMS", List.of(), List.of("J7_TASK_4", "J7_TASK_6", "J7_TASK_7")));
        goals.put("J7_TASK_4", goal("J7_TASK_4", List.of(), List.of()));
        goals.put("J7_TASK_6", goal("J7_TASK_6", List.of(), List.of()));
        goals.put("J7_TASK_7", goal("J7_TASK_7", List.of(), List.of()));
        goals.put("J8", goal("J8", List.of(), List.of("J8_TASK")));
        goals.put("J8_TASK", goal("J8_TASK", List.of(), List.of()));

        FrontierGoal selected = ReflectionTestUtils.invokeMethod(
                learnerService,
                "findSequentialLocalFrontierGoal",
                "J7_TASK_7",
                List.of(
                        frontierGoal("J8_TASK"),
                        frontierGoal("J7_TASK_4"),
                        frontierGoal("J7_TASK_6")),
                goals);

        assertThat(selected).isNotNull();
        assertThat(selected.id()).isEqualTo("J7_TASK_4");
    }

    @Test
    @SuppressWarnings("unchecked")
    void frontierOrderFollowsAuthoredTargetOrderInsteadOfCanonicalMapOrder() {
        List<FrontierGoal> ordered = ReflectionTestUtils.invokeMethod(
                learnerService,
                "orderFrontierByTargetOrder",
                List.of(frontierGoal("J8_TASK"), frontierGoal("J7_TASK")),
                new LinkedHashSet<>(List.of("J7_TASK", "J8_TASK")));

        assertThat(ordered)
                .extracting(FrontierGoal::id)
                .containsExactly("J7_TASK", "J8_TASK");
    }

    @Test
    void sequentialAutopilot_continuesInsideFocusWhenLocalSegmentIsExhausted() {
        Learner learner = new Learner();
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, LearningGoal> goals = sequentialAutopilotFocusGoals();

        FrontierGoal selected = ReflectionTestUtils.invokeMethod(
                learnerService,
                "chooseAutopilotFrontierGoal",
                learner,
                List.of(frontierGoal("SEK2_TASK")),
                List.of(frontierGoal("SEK2_TASK")),
                "J5_TASK_1",
                goals,
                null);

        assertThat(selected).isNotNull();
        assertThat(selected.id()).isEqualTo("SEK2_TASK");
    }

    @Test
    void sequentialAutopilot_prefersOpenLocalSiblingOverEarlierFrontierEntry() {
        Learner learner = new Learner();
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, LearningGoal> goals = sequentialAutopilotFocusGoals();
        List<FrontierGoal> frontier = List.of(frontierGoal("SEK2_TASK"), frontierGoal("J5_TASK_2"));

        FrontierGoal selected = ReflectionTestUtils.invokeMethod(
                learnerService,
                "chooseAutopilotFrontierGoal",
                learner,
                frontier,
                frontier,
                "J5_TASK_1",
                goals,
                null);

        assertThat(selected).isNotNull();
        assertThat(selected.id()).isEqualTo("J5_TASK_2");
    }

    private Map<String, LearningGoal> sequentialAutopilotFocusGoals() {
        Map<String, LearningGoal> goals = new HashMap<>();
        goals.put("ROOT", goal("ROOT", List.of(), List.of("J5_EXAMS", "SEK2")));
        goals.put("J5_EXAMS", goal("J5_EXAMS", List.of(), List.of("J5_TASK_1", "J5_TASK_2")));
        goals.put("J5_TASK_1", goal("J5_TASK_1", List.of(), List.of()));
        goals.put("J5_TASK_2", goal("J5_TASK_2", List.of(), List.of()));
        goals.put("SEK2", goal("SEK2", List.of(), List.of("SEK2_TASK")));
        goals.put("SEK2_TASK", goal("SEK2_TASK", List.of(), List.of()));
        return goals;
    }

    private void completeCurrentScope() {
        var initialState = learnerService.getLearnerState(learnerId);
        if (initialState.goals().scope() == null) {
            throw new AssertionError("Expected a selected scope before completing it.");
        }
        int remainingAtomicGoals = Math.toIntExact(Math.max(
                0L,
                initialState.goals().scope().total_atomic()
                        - initialState.goals().scope().mastered_atomic()));
        completeCurrentScope(remainingAtomicGoals + SCOPE_COMPLETION_SAFETY_MARGIN);
    }

    private void completeCurrentScope(int maxIterations) {
        Set<String> attemptedGoalIds = new LinkedHashSet<>();
        for (int iteration = 0; iteration < maxIterations; iteration += 1) {
            var state = learnerService.getLearnerState(learnerId);
            if (Boolean.TRUE.equals(state.goals().scope_completed())) {
                return;
            }
            if (state.frontier().stream().noneMatch(goal -> "atomic".equals(goal.type()))) {
                // Only cards of goals passed today can be left: their check opens with the next day.
                com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome(jdbc, learnerId);
                state = learnerService.getLearnerState(learnerId);
            }
            var nextGoal = state.frontier().stream()
                    .filter(goal -> "atomic".equals(goal.type()))
                    .findFirst()
                    .orElseThrow(() -> new AssertionError("Expected an atomic frontier goal before scope completion."));
            if (!attemptedGoalIds.add(nextGoal.id())) {
                throw new AssertionError(
                        "Scope completion stalled on the already attempted frontier goal " + nextGoal.id() + ".");
            }
            if ("memory".equals(nextGoal.nodeKind())) {
                // Memory mastery must come from verified recall, even in this
                // navigation fixture; direct setMastery deliberately cannot grant it.
                // Issue #85: the deck's cards are released only by their understanding goals.
                releaseDeckCards(nextGoal.id());
                learnerService.setActiveGoal(learnerId, nextGoal.id());
                boolean saved = false;
                for (int batch = 0; batch < 100 && !saved; batch += 1) {
                    var prompt = learnerService.startVerifiedRecallBatch(learnerId, "de", nextGoal.id(), 20);
                    assertThat(prompt.cards()).isNotEmpty();
                    List<String> cards = prompt.cards().stream().map(VerifiedRecallPromptCard::cardId).toList();
                    saved = learnerService.recordVerifiedRecallResultsBatch(learnerId, "de",
                            new VerifiedRecallBatchResultRequest(nextGoal.id(), prompt.configuredBatchSize(),
                                    cards, prompt.issuedAt(), cards.stream()
                                            .map(id -> new VerifiedRecallBatchCardResult(id, true)).toList()))
                            .masterySaved();
                }
                assertThat(saved).as("Verified recall completed %s", nextGoal.id()).isTrue();
            } else {
                learnerService.setMastery(learnerId,
                        new MasteryUpdateRequest(Map.of(nextGoal.id(), 1.0), nextGoal.id()));
            }
        }
        var finalState = learnerService.getLearnerState(learnerId);
        if (Boolean.TRUE.equals(finalState.goals().scope_completed())) {
            return;
        }
        throw new AssertionError("Scope did not complete within " + maxIterations + " mastery updates.");
    }

    private void activateSekOneCoreFormulaFlashcards() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {"selected": true, "filterId": "ALL"},
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {"selected": true, "filterId": "GK"},
                  "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a": {"selected": true, "filterId": "ALL"}
                }
                """));
        learner.setActiveGoalId(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);
        learnerService.setPlannedGoals(learnerId, Set.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID));
        releaseDeckCards(SEK1_CORE_FORMULAS_FLASHCARDS_ID);
    }

    /**
     * Issue #85: a card enters the box only once its understanding goals are
     * passed. Passes them for every card of the deck goal, nothing else.
     */
    private Set<String> releaseDeckCards(String deckGoalId) {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        return com.skillpilot.backend.service.srs.CardReleaseFixtures.passUnderstandingGoals(
                masteryRepository, jdbc, learner, landscapeService, deckResourceService, deckGoalId);
    }

    /** The deck holds more cards than one batch: passes every batch before the last, which then completes the deck. */
    private com.skillpilot.backend.api.VerifiedRecallPromptResponse lastSekOneCoreFormulaBatch() {
        var prompt = learnerService.startVerifiedRecallBatch(learnerId, "de", SEK1_CORE_FORMULAS_FLASHCARDS_ID, 20);
        while (prompt.pendingCards() > prompt.cards().size()) {
            List<String> cardIds = prompt.cards().stream().map(VerifiedRecallPromptCard::cardId).toList();
            var recorded = learnerService.recordVerifiedRecallResultsBatch(learnerId, "de",
                    new VerifiedRecallBatchResultRequest(SEK1_CORE_FORMULAS_FLASHCARDS_ID, prompt.configuredBatchSize(),
                            cardIds, prompt.issuedAt(), cardIds.stream()
                                    .map(cardId -> new VerifiedRecallBatchCardResult(cardId, true)).toList()));
            assertThat(recorded.masterySaved()).isFalse();
            prompt = learnerService.startVerifiedRecallBatch(learnerId, "de", SEK1_CORE_FORMULAS_FLASHCARDS_ID, 20);
        }
        assertThat(prompt.cards()).isNotEmpty().hasSize(prompt.pendingCards());
        return prompt;
    }

    private void prepareMemoryThenRepresentationLearningPlan() {
        activateSekOneCoreFormulaFlashcards();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        // The national GK now introduces representations alongside charts in lower secondary.
        masteryRepository.saveAndFlush(new Mastery(learner, CANONICAL_MATH_SEK_ONE_ORIENTATION_ID, 1.0));

        LocalDate planDate = LocalDate.parse("2026-09-01");
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        ReflectionTestUtils.setField(
                learnerService,
                "learningPlanClock",
                Clock.fixed(planDate.atStartOfDay(berlin).toInstant(), berlin));
        ReflectionTestUtils.setField(
                learnerService,
                "verifiedRecallClock",
                Clock.fixed(planDate.atStartOfDay(berlin).toInstant(), berlin));
        learnerLearningPlanService.upsert(
                learnerId,
                CANONICAL_MATH_LANDSCAPE_ID,
                new com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest(
                        0L,
                        "Memory und Darstellungen",
                        List.of(
                                new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                                        "memory",
                                        "learning",
                                        SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                                        "Lernkarten",
                                        planDate,
                                        planDate,
                                        null,
                                        List.of(SEK1_CORE_FORMULAS_FLASHCARDS_ID)),
                                new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                                        "representations",
                                        "learning",
                                        COMPOSITION_DE_MATH_GK_REPRESENTATIONS_SCOPE_ID,
                                        "Darstellungen",
                                        planDate,
                                        planDate,
                                        null,
                                        List.of(CANONICAL_CHOOSE_REPRESENTATION_ID)))),
                planDate);
        learnerService.setPreferences(learnerId, "SEQUENTIAL", false, null, null, true);
    }

    private void assertVerifiedRecallDailyCredit(LocalDate day, int expectedQuota, int expectedOpen) {
        assertThat(learnerService.getGoalCompletionsOnDate(learnerId, day))
                .containsExactly(Map.entry(SEK1_CORE_FORMULAS_FLASHCARDS_ID,
                        day.atStartOfDay(ZoneId.of("Europe/Berlin")).toInstant()));
        var balance = subjectBalance(day, CANONICAL_MATH_LANDSCAPE_ID);
        assertThat(balance.erfuelltesPeriodenziel() + balance.offenesPeriodenpensum())
                .isEqualTo(expectedQuota);
        assertThat(balance.erfuelltesPeriodenziel()).isEqualTo(1);
        assertThat(balance.offenesPeriodenpensum()).isEqualTo(expectedOpen);
    }

    private PlanBalanceResult subjectBalance(LocalDate day, String landscapeId) {
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock",
                Clock.fixed(day.atStartOfDay(berlin).toInstant(), berlin));
        return learnerLearningPlanService.getTodayStatus(learnerId, "de").subjects().stream()
                .filter(subject -> subject.landscapeIds().contains(landscapeId))
                .findFirst().orElseThrow().balance();
    }

    private void selectCompletedCanonicalMathCurriculum() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "DE-HE",
                    "stage": "CrossStage",
                    "durationModel": "G9"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {
                    "selected": true,
                    "filterId": "GK"
                  }
                }
                """));
        learnerRepository.save(learner);
    }

    private LearnerLearningPlanApi.ActivateResponse activateRepresentationPlan(LocalDate asOf, LocalDate planDate) {
        ZoneId berlin = ZoneId.of("Europe/Berlin");
        Clock clock = Clock.fixed(asOf.atStartOfDay(berlin).toInstant(), berlin);
        // Mutation-date validation and learner-state transitions must see the same Berlin day.
        ReflectionTestUtils.setField(learnerLearningPlanService, "clock", clock);
        ReflectionTestUtils.setField(learnerService, "learningPlanClock", clock);
        selectCompletedCanonicalMathCurriculum();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, CANONICAL_MATH_ORIENTATION_ID, 1.0));
        var block = new LearnerLearningPlanApi.Block(
                "representations", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID, "Darstellungen",
                planDate, planDate, null, List.of(CANONICAL_CHOOSE_REPRESENTATION_ID));
        return learnerLearningPlanService.activatePlans(
                learnerId,
                new LearnerLearningPlanApi.ActivateRequest(
                        asOf,
                        List.of(new LearnerLearningPlanApi.ActivationPlan(
                                CANONICAL_MATH_LANDSCAPE_ID, 0L, "Mathematik", List.of(block)))));
    }

    private void prepareRepresentationLearningPlan() {
        selectCompletedCanonicalMathCurriculum();
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, CANONICAL_MATH_ORIENTATION_ID, 1.0));
        learnerService.setPlannedGoals(learnerId, Set.of(CANONICAL_REPRESENTATION_CLUSTER_ID));
        assertThat(learnerService.getUncompactedRichFrontierForFocus(
                        learnerId,
                        List.of(CANONICAL_REPRESENTATION_CLUSTER_ID)))
                .extracting(FrontierGoal::id)
                .contains(CANONICAL_CHOOSE_REPRESENTATION_ID);
        ReflectionTestUtils.setField(
                learnerService,
                "learningPlanClock",
                Clock.fixed(
                        LocalDate.parse("2026-09-02")
                                .atStartOfDay(ZoneId.of("Europe/Berlin"))
                                .toInstant(),
                        ZoneId.of("Europe/Berlin")));
        var block = new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                "representations",
                "learning",
                CANONICAL_REPRESENTATION_CLUSTER_ID,
                "Darstellungen",
                LocalDate.parse("2026-09-01"),
                LocalDate.parse("2026-09-02"),
                null,
                List.of(
                        CANONICAL_CHOOSE_REPRESENTATION_ID,
                        CANONICAL_CREATE_REPRESENTATION_ID));
        learnerLearningPlanService.upsert(
                learnerId,
                CANONICAL_MATH_LANDSCAPE_ID,
                new com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest(
                        0L,
                        "Darstellungen",
                        List.of(block)),
                LocalDate.parse("2026-09-02"));
    }

    private void replaceRepresentationLearningPlanSchedule(
            LocalDate startDate, LocalDate endDate, List<String> goalIds) {
        LearnerLearningPlan stored = learnerLearningPlanRepository.findByLearner_SkillpilotIdAndLandscapeId(
                learnerId, CANONICAL_MATH_LANDSCAPE_ID).orElseThrow();
        learnerLearningPlanService.upsert(
                learnerId,
                CANONICAL_MATH_LANDSCAPE_ID,
                new com.skillpilot.backend.api.LearnerLearningPlanApi.UpsertRequest(
                        stored.getRevision(), "Darstellungen", List.of(
                                new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                                        "representations", "learning", CANONICAL_REPRESENTATION_CLUSTER_ID,
                                        "Darstellungen", startDate, endDate, null, goalIds))),
                endDate);
    }

    private void selectCompletedHessenSekTwoLkCurriculum() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "DE-HE",
                    "stage": "SekII",
                    "durationModel": "G9"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {
                    "selected": true,
                    "filterId": "LK"
                  }
                }
                """));
        learnerRepository.saveAndFlush(learner);
    }

    private void selectCompletedCanonicalMathCrossStageCurriculum() {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setSelectedCurriculum(CANONICAL_GYMNASIUM_ROOT_ID);
        learner.setPersonalCurriculum(completedPersonalizationConfig("""
                {
                  "a0e13c56-c25f-4742-9272-3a1a603ee52e": {
                    "selected": true,
                    "filterId": "ALL",
                    "stage": "CrossStage",
                    "durationModel": "G9"
                  },
                  "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced": {
                    "selected": true,
                    "filterId": "ALL"
                  }
                }
                """));
        learnerRepository.save(learner);
    }

    /** Set up prior learning for navigation tests without completing any focus target. */
    private void masterMathematicsPrerequisitesOutsideScope(String scopeId) {
        Map<String, LearningGoal> goals = landscapeService.getById(CANONICAL_MATH_LANDSCAPE_ID)
                .getGoals().stream()
                .collect(java.util.stream.Collectors.toMap(LearningGoal::getId, goal -> goal));
        Set<String> focusAtoms = new LinkedHashSet<>();
        if (scopeId.startsWith("composition:")) {
            compositionViewService.resolveStructureReference(scopeId).referencedGoalIds()
                    .forEach(id -> collectAtomicGoalIds(id, goals, focusAtoms));
        } else {
            collectAtomicGoalIds(scopeId, goals, focusAtoms);
        }
        assertThat(focusAtoms).isNotEmpty();
        List<String> priorGoalIds = CanonicalPrerequisiteTestContext.withStoredPrerequisites(
                landscapeService, List.copyOf(focusAtoms), List.of(), Set.of());
        // Deliberately broad prior learning keeps this navigation fixture independent
        // of which direct prerequisites a projected scope exposes.
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(priorGoalIds.stream()
                .filter(id -> goals.get(id).getContains() == null || goals.get(id).getContains().isEmpty())
                .map(id -> new Mastery(learner, id, 1.0))
                .toList());
    }

    private PersonalCurriculumLearningScope personalLearningScope(Learner learner) {
        Object projection = ReflectionTestUtils.invokeMethod(
                learnerService, "getGoalProjection", learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
        return ReflectionTestUtils.invokeMethod(projection, "learningScope");
    }

    /**
     * Assert F = canonical contains descendants of roots intersected with L, with an expectation independent of the
     * production tree: the authored view gives it, and only tasks may differ from it, each as the rule of 3 December
     * 2026 says (a task belongs to the unit of what it examines). A task the focus gains examines only goals of the
     * authored focus; a task it loses examines a goal outside the authored section that held it.
     */
    private Set<String> assertMathFocusAtomicTargets(Learner learner, List<String> focusIds) {
        Map<String, LearningGoal> canonicalGoals = landscapeService.getById(CANONICAL_MATH_LANDSCAPE_ID)
                .getGoals().stream().collect(java.util.stream.Collectors.toMap(LearningGoal::getId, goal -> goal));
        Set<String> scope = personalLearningScope(learner).learningAtomicGoalIds();
        Map<String, Set<String>> authored = new LinkedHashMap<>();
        Set<String> expected = new LinkedHashSet<>();
        for (String focusId : focusIds) {
            Set<String> atoms = new LinkedHashSet<>();
            if (focusId.startsWith("composition:")) {
                compositionViewService.resolveStructureReference(focusId).referencedGoalIds()
                        .forEach(id -> collectAtomicGoalIds(id, canonicalGoals, atoms));
            } else {
                collectAtomicGoalIds(focusId, canonicalGoals, atoms);
            }
            atoms.retainAll(scope);
            authored.put(focusId, atoms);
            expected.addAll(atoms);
        }
        Object projection = ReflectionTestUtils.invokeMethod(
                learnerService, "getGoalProjection", learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
        Set<String> actual = ReflectionTestUtils.invokeMethod(
                learnerService, "projectedAtomicTargetIds", focusIds, projection);
        Map<String, List<String>> parents = new HashMap<>();
        canonicalGoals.values().forEach(goal -> {
            if (goal.getContains() != null) goal.getContains().forEach(child ->
                    parents.computeIfAbsent(child, ignored -> new ArrayList<>()).add(goal.getId()));
        });
        Set<String> gained = new LinkedHashSet<>(actual);
        gained.removeAll(expected);
        for (String task : gained) {
            assertThat(canonicalGoals.get(task)).as("goal %s joins the focus", task).isNotNull()
                    .matches(CompletionProfileCompiler::isAssessment, "is a task");
            assertThat(examinedGoals(task, canonicalGoals, parents, scope)).as("what the task %s joining examines", task)
                    .isNotEmpty().isSubsetOf(expected);
        }
        Set<String> lost = new LinkedHashSet<>(expected);
        lost.removeAll(actual);
        for (String task : lost) {
            assertThat(canonicalGoals.get(task)).as("goal %s leaves the focus", task)
                    .matches(CompletionProfileCompiler::isAssessment, "is a task");
            Set<String> examined = examinedGoals(task, canonicalGoals, parents, scope);
            authored.forEach((focusId, atoms) -> {
                if (atoms.contains(task)) assertThat(examined).as("what the task %s leaving %s examines", task, focusId)
                        .isNotEmpty().anyMatch(goal -> !atoms.contains(goal));
            });
        }
        return actual;
    }

    /** The understanding goals a task examines: its own and inherited requires, expanded to atoms, in the scope. */
    private static Set<String> examinedGoals(String task, Map<String, LearningGoal> canonicalGoals,
            Map<String, List<String>> parents, Set<String> scope) {
        Set<String> sources = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(task));
        while (!pending.isEmpty()) {
            String current = pending.removeFirst();
            if (sources.add(current)) pending.addAll(parents.getOrDefault(current, List.of()));
        }
        Set<String> examined = new LinkedHashSet<>();
        for (String source : sources) {
            LearningGoal goal = canonicalGoals.get(source);
            if (goal == null || goal.getRequires() == null) continue;
            for (String required : goal.getRequires()) {
                String id = required.contains(":") ? required.substring(required.lastIndexOf(':') + 1) : required;
                if (canonicalGoals.containsKey(id)) atomsOf(id, canonicalGoals, examined);
            }
        }
        examined.removeIf(id -> !scope.contains(id) || CompletionProfileCompiler.isAssessment(canonicalGoals.get(id))
                || CompletionProfileCompiler.isMemory(canonicalGoals.get(id)));
        return examined;
    }

    private static void atomsOf(String id, Map<String, LearningGoal> canonicalGoals, Set<String> atoms) {
        LearningGoal goal = canonicalGoals.get(id);
        if (goal == null) return;
        if (goal.getContains() == null || goal.getContains().isEmpty()) atoms.add(id);
        else goal.getContains().forEach(child -> atomsOf(child, canonicalGoals, atoms));
    }

    private void assertCanonicalMathRootAndStructureIncludeCircumference(Learner learner) {
        String cylinderMantleId = "f65ab452-1884-57b0-9be3-c7d9e4944891";
        String circleCircumferenceId = "4dbb8e8e-c0b5-5d51-8897-0024d77e8602";
        Map<String, LearningGoal> canonicalGoals = landscapeService.getById(CANONICAL_MATH_LANDSCAPE_ID)
                .getGoals().stream().collect(java.util.stream.Collectors.toMap(LearningGoal::getId, goal -> goal));
        assertThat(canonicalGoals.get(cylinderMantleId).getRequires()).contains(circleCircumferenceId);
        PersonalCurriculumLearningScope learningScope = personalLearningScope(learner);
        assertThat(learningScope.seedAtomicGoalIds()).contains(cylinderMantleId, circleCircumferenceId);
        assertThat(learningScope.requiredByPaths()).doesNotContainKey(circleCircumferenceId);
        Set<String> structureAtoms = assertMathFocusAtomicTargets(learner, List.of(COMPOSITION_DE_MATH_LK_ROOT_SCOPE_ID));
        Set<String> canonicalAtoms = assertMathFocusAtomicTargets(learner, List.of(CANONICAL_MATH_ROOT_SCOPE_ID));
        assertThat(structureAtoms).contains(cylinderMantleId, circleCircumferenceId);
        assertThat(canonicalAtoms).containsExactlyInAnyOrderElementsOf(structureAtoms);
    }

    private void assertCanonicalRequirementPath(List<String> path, Map<String, LearningGoal> canonicalGoals) {
        assertThat(path).isNotNull().hasSizeGreaterThan(1);
        for (int index = 1; index < path.size(); index++) {
            assertThat(canonicalGoals.get(path.get(index - 1)).getRequires()).contains(path.get(index));
        }
    }

    private void collectAtomicGoalIds(
            String goalId,
            Map<String, LearningGoal> canonicalGoals,
            Set<String> atomicGoalIds) {
        LearningGoal goal = canonicalGoals.get(goalId);
        assertThat(goal).as("Canonical definition for focus reference %s", goalId).isNotNull();
        if (goal.getContains() == null || goal.getContains().isEmpty()) {
            atomicGoalIds.add(goalId);
            return;
        }
        goal.getContains().forEach(childId -> collectAtomicGoalIds(childId, canonicalGoals, atomicGoalIds));
    }

    @SuppressWarnings("unchecked")
    private String completedPersonalizationConfig(String json) {
        try {
            Map<String, Object> config = objectMapper.readValue(json, Map.class);
            Map<String, Object> rootConfig = config.get(CANONICAL_GYMNASIUM_ROOT_ID) instanceof Map<?, ?> rawRoot
                    ? new LinkedHashMap<>((Map<String, Object>) rawRoot)
                    : new LinkedHashMap<>();
            rootConfig.putIfAbsent("selected", true);
            rootConfig.putIfAbsent("stage", "CrossStage");
            rootConfig.putIfAbsent("durationModel", "G9");
            config.put(CANONICAL_GYMNASIUM_ROOT_ID, rootConfig);
            Map<String, Object> flowState = new LinkedHashMap<>();
            flowState.put(
                    CurriculumPersonalizationPlanner.ROOT_LANDSCAPE_ID_KEY,
                    CANONICAL_GYMNASIUM_ROOT_ID);
            flowState.put(
                    CurriculumPersonalizationPlanner.COMPLETED_OPTION_IDS_KEY,
                    List.of());
            flowState.put(
                    CurriculumPersonalizationPlanner.MIGRATION_COMPLETED_KEY,
                    true);
            config.put(
                    CurriculumPersonalizationPlanner.FLOW_STATE_CONFIG_KEY,
                    flowState);
            return objectMapper.writeValueAsString(config);
        } catch (Exception exception) {
            throw new AssertionError("Invalid test personalization fixture", exception);
        }
    }

    private static com.skillpilot.backend.api.LearnerLearningPlanApi.Block learningPlanBlock(
            String id,
            String startDate,
            String endDate,
            List<String> atomicGoalIds) {
        return new com.skillpilot.backend.api.LearnerLearningPlanApi.Block(
                id,
                "learning",
                null,
                id,
                LocalDate.parse(startDate),
                LocalDate.parse(endDate),
                null,
                atomicGoalIds);
    }

    private static LearningGoal goal(String id, List<String> requires, List<String> contains) {
        LearningGoal g = new LearningGoal();
        g.setId(id);
        g.setRequires(requires == null ? List.of() : new ArrayList<>(requires));
        g.setContains(contains == null ? List.of() : new ArrayList<>(contains));
        return g;
    }

    private static FrontierGoal frontierGoal(String id) {
        return new FrontierGoal(id, id, "", "atomic", "exam", "Prerequisites met",
                List.of(), List.of(), null, null, null, null);
    }
    private void seedTrustedSrsFixture(String learnerId, String nodeId, ClientStateRequest request) {
        // Trusted whole-node write, as a signed restore performs it.
        cardStateStore.replaceNode(learnerId, nodeId, request.srsState(), request.updatedAt());
    }

}
