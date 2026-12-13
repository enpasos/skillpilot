package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.skillpilot.backend.api.MemoryPracticeStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** The learner resumes an existing Analysis deck. Test both the client and the practice feed. */
class CisternCardCourseIntegrationTest extends ClaudeV1CompletionRouteTestSupport {
    private static final String DECK = "ca708087-71f8-5fae-91c5-b80721a4208f";
    private static final String POWER = "a9ed219d-d497-55e5-a4e0-4d45d2554f6b";
    private static final String ANTIDERIVATIVE = "dc3c6e19-8ac2-532c-8d64-ca6e3d3f5cd9";
    private static final String STOCK = "ece68088-71a8-466b-874c-09e6baac19fc";
    private static final String BALANCE = "23c8b5f9-ab35-4071-a3d4-b76a669a0995";
    private static final String POWER_CARD = "math_analysis_c13";
    private static final String STOCK_CARD = "math_analysis_c20";
    private static final String BALANCE_CARD = "math_analysis_c21";

    @Override @BeforeEach
    void launchSupportedProfileSession() {
        var learner = new Learner();
        learnerId = "cistern-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learner.setActiveGoalId(DECK);
        learnerRepository.saveAndFlush(learner);
    }

    private void learned(String id) {
        masteryRepository.saveAndFlush(new Mastery(learnerRepository.findById(learnerId).orElseThrow(), id, 1.));
    }

    private void due(String... expected) {
        for (String language : new String[] {"de", "en"}) {
            var practice = learners.startMemoryPractice(learnerId, language, new MemoryPracticeStartRequest(DECK));
            assertThat(practice.progress().totalCards()).isEqualTo(expected.length);
            assertThat(practice.cards()).extracting(c -> c.cardId()).containsExactlyInAnyOrder(expected);
        }
    }

    @ParameterizedTest
    @ValueSource(booleans = {true, false})
    void bavarianBasicCourseKeepsThePowerRulePreparationAndReleasesEachStockCardAtItsOwnOrigin(
            boolean stockFirst) throws Exception {
        configureSubjectTestCurriculum(null, "SekII", "GK", "DE-BY", MATH);
        var scope = learners.getLearningPlanCompletionContext(learnerId);
        assertThat(scope.level2TargetGoalIds()).contains(DECK, ANTIDERIVATIVE, STOCK, BALANCE);
        assertThat(scope.canonicalGoals().get(ANTIDERIVATIVE).getRequires()).contains(POWER);
        var initial = learners.getClientState(learnerId, DECK);
        assertThat(initial.excludedCardIds()).containsExactlyInAnyOrder(
                "math_analysis_c05", "math_analysis_c14", "math_analysis_c16");
        assertThat(initial.lockedCardIds()).contains(POWER_CARD, STOCK_CARD, BALANCE_CARD);
        due();

        learned(POWER);
        due(POWER_CARD);
        learned(stockFirst ? STOCK : BALANCE);
        due(POWER_CARD, stockFirst ? STOCK_CARD : BALANCE_CARD);
        assertThat(learners.getClientState(learnerId, DECK).lockedCardIds())
                .contains(stockFirst ? BALANCE_CARD : STOCK_CARD)
                .doesNotContain(POWER_CARD, stockFirst ? STOCK_CARD : BALANCE_CARD);
        learned(stockFirst ? BALANCE : STOCK);
        due(POWER_CARD, STOCK_CARD, BALANCE_CARD);
    }

    @Test
    void lowerStageInBadenWuerttembergExcludesOnlyTheTwoNewCardsEvenWithEarlierMastery() throws Exception {
        configureSubjectTestCurriculum(null, "SekI", "GK", "DE-BW", MATH);
        var targets = learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds();
        assertThat(targets).contains(DECK).doesNotContain(STOCK, BALANCE);
        var initial = learners.getClientState(learnerId, DECK);
        assertThat(initial.excludedCardIds()).containsExactlyInAnyOrder(STOCK_CARD, BALANCE_CARD);
        assertThat(initial.lockedCardIds()).contains(STOCK_CARD, BALANCE_CARD);

        learned(STOCK);
        learned(BALANCE);
        assertThat(learners.getClientState(learnerId, DECK).excludedCardIds())
                .containsExactlyInAnyOrder(STOCK_CARD, BALANCE_CARD);
        var practice = learners.startMemoryPractice(learnerId, "de", new MemoryPracticeStartRequest(DECK));
        assertThat(practice.progress().totalCards()).isEqualTo(10);
        assertThat(practice.cards()).extracting(c -> c.cardId()).doesNotContain(STOCK_CARD, BALANCE_CARD);
    }
}
