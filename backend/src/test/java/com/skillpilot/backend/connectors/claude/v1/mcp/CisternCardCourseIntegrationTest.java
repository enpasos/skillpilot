package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.skillpilot.backend.api.MemoryPracticeStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;

/** The learner resumes an existing Analysis deck. Test both the client and the practice feed. */
class CisternCardCourseIntegrationTest extends ClaudeV1CompletionRouteTestSupport {
    private static final String DECK = "ca708087-71f8-5fae-91c5-b80721a4208f";
    private static final String POWER = "a9ed219d-d497-55e5-a4e0-4d45d2554f6b";
    private static final String ANTIDERIVATIVE = "dc3c6e19-8ac2-532c-8d64-ca6e3d3f5cd9";
    private static final String MEAN = "c1c80b80-733f-599d-a2fc-f4dc50eabde2";
    private static final String STOCK = "ece68088-71a8-466b-874c-09e6baac19fc";
    private static final String BALANCE = "23c8b5f9-ab35-4071-a3d4-b76a669a0995";
    private static final String POWER_CARD = "math_analysis_c13";
    private static final String MEAN_CARD = "math_analysis_c16";
    private static final String STOCK_CARD = "math_analysis_c20";
    private static final String BALANCE_CARD = "math_analysis_c21";
    private static final Path DECK_FILE = Path.of(
            "../curricula/DE/Gymnasium/memory-decks/de_gymnasium_math_flashcards_analysis_core.de.json");

    @Autowired SrsCardStateStore cardStore;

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

    /** The cards after the balance card test the extensions of the advanced course, each with its own origin goals. */
    private Map<String, Set<String>> extensionCards() throws Exception {
        Map<String, Set<String>> cards = new HashMap<>();
        for (var card : mapper.readTree(DECK_FILE.toFile()).required("cards")) {
            String id = card.required("id").asText();
            if (id.compareTo(BALANCE_CARD) <= 0) continue;
            Set<String> origins = new HashSet<>();
            card.required("originGoalIds").forEach(goal -> origins.add(goal.asText()));
            cards.put(id, origins);
        }
        assertThat(cards).as("cards of the extensions").isNotEmpty();
        return cards;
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
        var extensions = extensionCards();
        assertThat(initial.excludedCardIds()).filteredOn(id -> !extensions.containsKey(id)).containsExactlyInAnyOrder(
                "math_analysis_c05", "math_analysis_c14", MEAN_CARD);
        // The course leaves out no extension card whose goal it teaches, and leaves out those of goals it does not have.
        extensions.forEach((card, origins) -> {
            if (!Collections.disjoint(origins, scope.level2TargetGoalIds()))
                assertThat(initial.excludedCardIds()).doesNotContain(card);
        });
        assertThat(initial.excludedCardIds()).as("the card of the differential equations").contains("math_analysis_c32");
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

    private void checkMeanPractice(boolean expected) {
        for (String language : new String[] {"de", "en"}) {
            var practice = learners.startMemoryPractice(learnerId, language, new MemoryPracticeStartRequest(DECK));
            assertThat(practice.cards().stream().anyMatch(card -> MEAN_CARD.equals(card.cardId())))
                    .as("mean card available for practice in %s", language).isEqualTo(expected);
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"GK", "LK"})
    void meanCardFollowsItsOwnGoalAndKeepsTheVerifiedResultAcrossCourses(String course) throws Exception {
        for (String land : new String[] {"DE-BE", "DE-BB"}) {
            configureSubjectTestCurriculum(null, "SekII", course, land, MATH);
            assertThat(learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds())
                    .contains(DECK).doesNotContain(MEAN);
            assertThat(learners.getClientState(learnerId, DECK).excludedCardIds()).contains(MEAN_CARD);
            checkMeanPractice(false);
        }

        for (String land : new String[] {"DE-HE", "DE-HH"}) {
            configureSubjectTestCurriculum(land.equals("DE-HE") ? "G9" : null, "SekII", course, land, MATH);
            assertThat(learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds()).contains(DECK, MEAN);
            var initial = learners.getClientState(learnerId, DECK);
            assertThat(initial.excludedCardIds()).doesNotContain(MEAN_CARD);
            assertThat(initial.lockedCardIds()).contains(MEAN_CARD);
            checkMeanPractice(false);
        }

        learned(MEAN);
        for (String land : new String[] {"DE-HH", "DE-HE"}) {
            configureSubjectTestCurriculum(land.equals("DE-HE") ? "G9" : null, "SekII", course, land, MATH);
            assertThat(learners.getClientState(learnerId, DECK).lockedCardIds()).doesNotContain(MEAN_CARD);
            checkMeanPractice(true);
        }

        var at = Instant.parse("2026-10-10T12:00:00Z");
        var old = Map.of("id", MEAN_CARD, "nextReview", at.toEpochMilli(),
                "verifiedRecall", Map.of("status", "passed", "passedAt", at.toString()));
        transactions.executeWithoutResult(ignored -> cardStore.replaceNode(learnerId, DECK, Map.of(MEAN_CARD, old), at));
        var stored = learners.getClientState(learnerId, DECK).srsState();
        assertThat(stored).isEqualTo(Map.of(MEAN_CARD, old));
        String otherCourse = course.equals("GK") ? "LK" : "GK";
        for (String land : new String[] {"DE-BE", "DE-BB", "DE-BW"}) {
            configureSubjectTestCurriculum(null, land.equals("DE-BW") ? "SekI" : "SekII", otherCourse, land, MATH);
            var restricted = learners.getClientState(learnerId, DECK);
            assertThat(restricted.excludedCardIds()).contains(MEAN_CARD);
            assertThat(restricted.srsState()).isEqualTo(stored);
        }

        configureSubjectTestCurriculum("G9", "SekII", course, "DE-HE", MATH);
        var back = learners.getClientState(learnerId, DECK);
        assertThat(back.srsState()).isEqualTo(stored);
        assertThat(back.excludedCardIds()).doesNotContain(MEAN_CARD);
        assertThat(back.lockedCardIds()).doesNotContain(MEAN_CARD);
        checkMeanPractice(false);
    }

    @Test
    void lowerStageInBadenWuerttembergExcludesMeanAndStockCardsEvenWithEarlierMastery() throws Exception {
        configureSubjectTestCurriculum(null, "SekI", "GK", "DE-BW", MATH);
        var targets = learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds();
        assertThat(targets).contains(DECK).doesNotContain(MEAN, STOCK, BALANCE);
        var initial = learners.getClientState(learnerId, DECK);
        // Upper stage goals are no part of this lower stage curriculum, so their cards are neither asked nor counted.
        var outsideTheLowerStage = new HashSet<>(Set.of(MEAN_CARD, STOCK_CARD, BALANCE_CARD,
                "math_analysis_c02", "math_analysis_c03", "math_analysis_c04", "math_analysis_c05", "math_analysis_c08",
                "math_analysis_c10", "math_analysis_c13", "math_analysis_c14", "math_analysis_c15"));
        outsideTheLowerStage.addAll(extensionCards().keySet());
        assertThat(initial.excludedCardIds()).containsExactlyInAnyOrderElementsOf(outsideTheLowerStage);
        assertThat(initial.lockedCardIds()).contains(MEAN_CARD, STOCK_CARD, BALANCE_CARD);

        learned(MEAN);
        learned(STOCK);
        learned(BALANCE);
        learned("d2b8f4e7-2418-412b-881f-917f04d26fca");
        assertThat(learners.getClientState(learnerId, DECK).excludedCardIds())
                .containsExactlyInAnyOrderElementsOf(outsideTheLowerStage);
        var practice = learners.startMemoryPractice(learnerId, "de", new MemoryPracticeStartRequest(DECK));
        assertThat(practice.cards()).extracting(c -> c.cardId())
                .containsExactlyInAnyOrder("math_analysis_c17", "math_analysis_c18", "math_analysis_c19");
        assertThat(practice.progress().totalCards()).isEqualTo(3);
    }
}
