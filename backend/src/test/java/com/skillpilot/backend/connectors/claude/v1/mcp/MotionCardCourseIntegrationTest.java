package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.skillpilot.backend.api.ClientStateRequest;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.MemoryPracticeStartRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchCardResult;
import com.skillpilot.backend.api.VerifiedRecallBatchResultRequest;
import com.skillpilot.backend.api.VerifiedRecallPromptCard;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.server.ResponseStatusException;

/** Real view, unit, deck, issued batch and stored rows under a change of subject course. */
class MotionCardCourseIntegrationTest extends ClaudeV1CompletionRouteTestSupport {
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String DECK = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
    private static final String CART = "physics-motion-cart";
    private static final String INTRO = "d848a3f7-b4a8-51f4-8488-709ed645a82e";
    private static final String MEASURE = "ce431132-dfc4-42c2-aff6-bd72035190f8";
    private static final String UNIFORM = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
    private static final String AREA = "1e459a1b-4159-5049-84eb-9928129c1610";
    private static final String TANGENT = "bf8517a9-142b-5789-826a-767f3b277998";
    private static final String SLOPE = "physics_e1_secant_tangent";
    private static final List<String> CARDS = List.of("physics_e1_ts_diagram_reading", "physics_e_cov_008",
            "physics_motion_signed_area", "physics_motion_velocity_triangle");
    @Autowired SrsCardStateStore cardStore;
    @Autowired org.springframework.jdbc.core.JdbcTemplate jdbc;

    @Override @BeforeEach
    void launchSupportedProfileSession() {
        var learner = new Learner();
        learnerId = "cart-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learnerRepository.saveAndFlush(learner);
    }

    private void learned(String goal) {
        masteryRepository.saveAndFlush(new Mastery(learnerRepository.findById(learnerId).orElseThrow(), goal, 1.));
        letTheNextDayCome(jdbc, learnerId);
    }

    private void checkPractice(int count) {
        var practice = learners.startMemoryPractice(learnerId, "de", new MemoryPracticeStartRequest(DECK, CART));
        assertThat(practice.progress().totalCards()).isEqualTo(count);
        assertThat(practice.progress().dueCards()).isEqualTo(count);
        assertThat(practice.cards()).extracting(c -> c.cardId()).containsExactlyInAnyOrderElementsOf(CARDS.subList(0, count));
    }

    @Test
    void onlyFourCartCardsAreDueAndLeavingTheCourseNeitherGradesAnIssuedBatchNorLosesAResult() throws Exception {
        configureSubjectTestCurriculum("G9", "SekII", "GK", "DE-HE", PHYSICS);
        learned(TANGENT);
        var at = Instant.parse("2026-10-10T12:00:00Z");
        var old = Map.of("id", SLOPE, "nextReview", 1821474011000L,
                "verifiedRecall", Map.of("status", "passed", "passedAt", at.toString()));
        transactions.executeWithoutResult(ignored -> cardStore.replaceNode(learnerId, DECK, Map.of(SLOPE, old), at));
        var existing = learners.getClientState(learnerId, DECK);
        assertThat(existing.excludedCardIds()).doesNotContain(SLOPE);
        assertThat(existing.lockedCardIds()).doesNotContain(SLOPE);

        String focusId = configurePhysicsTestUnit(null, "CrossStage", "GK", "DE-BY", CART);
        var day = LocalDate.of(2026, 12, 14);
        var block = new LearnerLearningPlanApi.Block("measurement", "learning", MEASURE, "Messung", day, day,
                null, List.of(MEASURE), List.of(MEASURE), true);
        var dated = learningPlans.upsert(learnerId, PHYSICS,
                new LearnerLearningPlanApi.UpsertRequest(0L, "Bewegung", List.of(block)), day);
        assertThat(dated.stale()).isFalse();
        var restricted = learners.getClientState(learnerId, DECK);
        assertThat(restricted.excludedCardIds()).contains(SLOPE, "physics_e_cov_089").doesNotContain("physics_e_cov_020")
                .doesNotContainAnyElementsOf(CARDS);
        assertThat(restricted.lockedCardIds()).contains(SLOPE).containsAll(CARDS);
        learners.upsertClientState(learnerId, DECK, new ClientStateRequest(Instant.now(),
                Map.of(SLOPE, Map.of("id", SLOPE, "nextReview", 1)), restricted.updatedAt()));
        assertThat(learners.getClientState(learnerId, DECK).srsState()).isEqualTo(existing.srsState());

        // The third law prepares a regular application. All three are needed for this card.
        learned("31a2ef52-114b-4d2c-a720-6ef5a390b6dc");
        learned("a94cfe1c-6f87-47ff-b4f3-31a58d4c6c20");
        assertThat(learners.getClientState(learnerId, DECK).lockedCardIds()).contains("physics_e_cov_020");
        learned("ad984bb6-e225-432a-952d-d83cda40b7f8");
        assertThat(learners.getClientState(learnerId, DECK).lockedCardIds()).doesNotContain("physics_e_cov_020");

        learned(INTRO);
        checkPractice(0);
        learned(MEASURE);
        checkPractice(1);
        learned(UNIFORM);
        checkPractice(2);
        learned(AREA);
        checkPractice(4);
        var facts = learners.getCardStepFacts(learnerId, "de");
        assertThat(facts.practiceScopeId()).isEqualTo(CART);
        assertThat(facts.boxCards()).isEqualTo(4);
        assertThat(facts.dueCards()).isEqualTo(4);
        assertThat(facts.practiceGoalId()).isEqualTo(DECK);

        var issued = learners.startVerifiedRecallUnitCheck(learnerId, "de", CART);
        var batch = issued.prompt();
        var ids = batch.cards().stream().map(VerifiedRecallPromptCard::cardId).toList();
        assertThat(ids).containsExactlyInAnyOrderElementsOf(CARDS);
        assertThat(batch.eligibleCards()).isEqualTo(4);
        assertThat(batch.totalCards()).isEqualTo(85);
        var request = new VerifiedRecallBatchAnswerRequest(DECK, batch.configuredBatchSize(), ids, batch.issuedAt());
        var results = new VerifiedRecallBatchResultRequest(DECK, batch.configuredBatchSize(), ids, batch.issuedAt(),
                ids.stream().map(id -> new VerifiedRecallBatchCardResult(id, true)).toList());
        configureSubjectTestCurriculum(null, "SekII", "GK", "DE-BY", PHYSICS);
        // The deck is not offered in this pure upper-stage profile.
        assertThat(learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds()).doesNotContain(DECK);
        assertThatThrownBy(() -> learners.getVerifiedRecallAnswersBatch(learnerId, "de", request, CART))
                .isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(() -> learners.recordVerifiedRecallResultsBatch(learnerId, "de", results, CART))
                .isInstanceOf(ResponseStatusException.class);
        assertThat(learners.getClientState(learnerId, DECK).srsState()).isEqualTo(existing.srsState());

        assertThat(configurePhysicsTestUnit(null, "CrossStage", "GK", "DE-BY", CART)).isEqualTo(focusId);
        var restoredPlan = learningPlans.getPlan(learnerId, PHYSICS, day);
        assertThat(restoredPlan.stale()).isFalse();
        assertThat(restoredPlan.blocks()).containsExactlyElementsOf(dated.blocks());
        var answer = learners.getVerifiedRecallAnswersBatch(learnerId, "de", request, CART);
        assertThat(answer.cards()).extracting(c -> c.cardId()).containsExactlyElementsOf(ids);
        var saved = learners.recordVerifiedRecallResultsBatch(learnerId, "de", results, CART);
        assertThat(saved.savedResults()).extracting(c -> c.cardId()).containsExactlyElementsOf(ids);
        assertThat(saved.verifiedCards()).isEqualTo(4);
        assertThat(saved.masterySaved()).isFalse();
        var snapshot = learners.getClientState(learnerId, DECK).srsState();
        assertThat(snapshot).hasSize(5).containsEntry(SLOPE, existing.srsState().get(SLOPE));
        for (String land : List.of("DE-BY", "DE-BE")) {
            configurePhysicsTestUnit(null, "CrossStage", "GK+LK", land, CART);
            var merged = learners.getClientState(learnerId, DECK);
            assertThat(merged.srsState()).isEqualTo(snapshot);
            assertThat(merged.excludedCardIds()).contains(SLOPE).doesNotContainAnyElementsOf(CARDS);
        }
        configureSubjectTestCurriculum("G9", "SekII", "LK", "DE-HE", PHYSICS);
        var restored = learners.getClientState(learnerId, DECK);
        assertThat(restored.srsState()).isEqualTo(snapshot);
        assertThat(restored.lockedCardIds()).doesNotContain(SLOPE);
        assertThat(restored.excludedCardIds()).doesNotContain(SLOPE);
    }
}
