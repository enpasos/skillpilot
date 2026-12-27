package com.skillpilot.backend.service.srs;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.ClientStateSnapshot;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

/** Deck parsing, release, removal, due-ness and Verified Recall selection of issue #85. */
class SrsCardRulesTest {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");
    private static final Instant NOW = Instant.parse("2026-11-23T10:00:00Z");

    private static SrsDeck deck(String json) {
        return SrsDeck.parse(json.getBytes(StandardCharsets.UTF_8), MAPPER);
    }

    private static SrsCard card(String id, String... goals) {
        return new SrsCard(id, "front " + id, "back " + id, null, null, List.of(goals));
    }

    @Test
    void nationalDeckRequiresACountedOriginWithoutRelaxingStricterRules() {
        var regular = Set.of("regular");
        var basis = Set.of("regular", "preparation");
        var special = Set.of("regular-only");
        var scope = new SrsCardScope(false, special, special, regular, Set.of());
        var cards = List.of(card("ordinary", "regular"), card("prep", "preparation"),
                card("regular-only", "preparation"), card("missing", "outside"), card("empty"));
        var national = scope.forCourse("deck", true, () -> basis, Set.of("preparation"));
        var release = new SrsCardRelease(basis, regular).within(national);
        assertThat(release.countedCards(cards)).containsExactly(cards.get(0), cards.get(1));
        assertThat(cards.stream().filter(release::isReleased)).containsExactly(cards.getFirst());
        assertThat(new SrsCardRelease(basis, basis).within(national).isReleased(cards.get(1))).isTrue();
        assertThat(scope.forCourse("deck", false, Set::of, Set.of())).isSameAs(scope);
        assertThat(SrsCardRelease.all().within(scope).countedCards(cards)).hasSize(4);
    }

    @Test
    void aCardWhoseGoalsAreAllOutsideTheCurriculumIsNeitherAskedNorCounted() {
        var cards = List.of(card("ordinary", "regular"), card("prep", "preparation"), card("missing", "outside"),
                card("shared", "outside", "regular"), card("empty"));
        var scope = SrsCardScope.UNCHANGED.withinCurriculum(Set.of("regular", "preparation"));
        var release = new SrsCardRelease(Set.of("regular"), Set.of()).within(scope);
        assertThat(release.countedCards(cards)).containsExactly(cards.get(0), cards.get(1), cards.get(3), cards.get(4));
        assertThat(cards.stream().filter(release::isReleased)).containsExactly(cards.get(1), cards.get(4));
        assertThat(SrsCardRelease.all().countedCards(cards)).hasSize(5);
    }

    @Test
    void conditionalProbabilityUsesTheEquivalentRegularGoalOnlyWhenTheOriginalIsAbsent() throws Exception {
        String deckId = "ffbdd7a9-45c6-54f1-988c-58256ca05eeb";
        String primary = "c3b9c561-dd83-5903-9ec6-49c7f51bafd5";
        String other = "508292f2-671b-4fd3-acbf-53d705e44693";
        var both = Set.of(primary, other);
        var alternate = Set.of(other);
        for (String language : List.of("de", "en")) {
            String name = "de_gymnasium_math_flashcards_stochastics_core." + language + ".json";
            var deck = SrsDeck.parse(Files.readAllBytes(Path.of("../curricula/DE/Gymnasium/memory-decks", name)), MAPPER);
            var card = deck.cards(true).getFirst();
            assertThat(card.id()).isEqualTo("math_stoch_c01");
            var scope = SrsCardScope.UNCHANGED.forCourse(deckId, false, () -> alternate, Set.of());
            var locked = new SrsCardRelease(alternate, Set.of()).within(scope);
            assertThat(locked.isReleased(card)).isFalse();
            var unit = deck.cardsForUnderstandingGoals(alternate, scope);
            assertThat(unit).contains(card);
            assertThat(locked.countedCards(unit).getFirst().understandingGoalIds()).containsExactly(other);
            assertThat(new SrsCardRelease(alternate, alternate).within(scope).isReleased(card)).isTrue();
            assertThat(deck.cardsForUnderstandingGoals(Set.of(primary), scope)).doesNotContain(card);
            assertThat(deck.cards(true).getFirst().understandingGoalIds()).containsExactly(primary);
            var ordinary = SrsCardScope.UNCHANGED.forCourse(deckId, false, () -> both, Set.of(primary));
            assertThat(new SrsCardRelease(both, alternate).within(ordinary).isReleased(card)).isFalse();
            assertThat(new SrsCardRelease(both, Set.of(primary)).within(ordinary).isReleased(card)).isTrue();
            for (var counted : List.of(Set.<String>of(), alternate)) {
                var national = SrsCardScope.UNCHANGED.forCourse(deckId, true, () -> counted, alternate);
                assertThat(SrsCardRelease.all().within(national).countsCard(card)).isFalse();
            }
        }
    }

    @Test
    void originGoalIdsReplaceGoalTagsAndTagsRemainTheFallback() {
        SrsDeck deck = deck("""
                {"cards":[
                  {"id":"field","front":"F","back":"B","originGoalIds":["g1","g2"],"tags":["goal:ignored"]},
                  {"id":"tagged","front":"F","back":"B","tags":["GK","goal:g3"]},
                  {"id":"plain","front":"F","back":"B"}
                ]}""");
        assertThat(deck.cards(true)).extracting(SrsCard::understandingGoalIds)
                .containsExactly(List.of("g1", "g2"), List.of("g3"), List.of());
        assertThat(deck.cardsForUnderstandingGoals(Set.of("g2", "g3"))).extracting(SrsCard::id)
                .containsExactly("field", "tagged");
        assertThat(deck.position("plain")).isEqualTo(2);
    }

    @Test
    void strictReadersKeepTheirFormerFailuresWhileTolerantReadersKeepTheirFormerList() {
        SrsDeck duplicated = deck("""
                {"cards":[{"id":"a","front":"F","back":"B"},{"id":"a","front":"F","back":"B"},{"id":"b","front":"F"}]}""");
        assertThatThrownBy(() -> duplicated.cards(true)).isInstanceOf(SrsStateUnavailableException.class)
                .hasMessage("Required memorization deck is invalid")
                .hasRootCauseMessage("Required memorization card identifier is duplicated");
        // Tolerant: duplicates kept, missing content kept, as the former reader did.
        assertThat(duplicated.cards(false)).extracting(SrsCard::id).containsExactly("a", "a", "b");

        assertThatThrownBy(() -> deck("not json").cards(true)).hasMessage("Required memorization deck is invalid");
        assertThat(deck("not json").cards(false)).isEmpty();
        assertThatThrownBy(() -> deck("{\"cards\":{}}").cards(true))
                .hasRootCauseMessage("Required memorization deck has no card list");
        assertThatThrownBy(() -> SrsDeck.missing().cards(true)).hasMessage("Required memorization deck is missing");
        assertThat(SrsDeck.missing().cards(false)).isEmpty();

        SrsDeck malformedOrigin = deck("""
                {"cards":[{"id":"a","front":"F","back":"B","originGoalIds":"g1","tags":["goal:g2"]}]}""");
        assertThatThrownBy(() -> malformedOrigin.cards(true))
                .hasRootCauseMessage("Required memorization card origin goals are invalid");
        assertThat(malformedOrigin.cards(false)).singleElement()
                .extracting(SrsCard::understandingGoalIds).isEqualTo(List.of("g2"));
    }

    @Test
    void selectionTagsFilterAsBefore() {
        SrsDeck deck = deck("""
                {"cards":[{"id":"a","front":"F","back":"B","tags":["select:x"]},
                          {"id":"b","front":"F","back":"B"},
                          {"id":"c","front":"F","back":"B","tags":["select:y","select:x"]}]}""");
        assertThat(deck.select(List.of("select:x"))).extracting(SrsCard::id).containsExactly("a", "c");
        assertThat(deck.select(List.of())).hasSize(3);
    }

    @Test
    void releaseNeedsEveryCountedUnderstandingGoalAndCountsCredits() {
        // g1, g2 are learner-facing target goals; g3 lies outside the Personal Curriculum.
        Set<String> counted = Set.of("g1", "g2");
        SrsCardRelease nothingPassed = new SrsCardRelease(counted, Set.of());
        SrsCardRelease g1Passed = new SrsCardRelease(counted, Set.of("g1"));
        SrsCardRelease g1PassedG2Credited = new SrsCardRelease(counted, Set.of("g1", "g2"));

        assertThat(nothingPassed.isReleased(card("single", "g1"))).isFalse();
        assertThat(g1Passed.isReleased(card("single", "g1"))).isTrue();
        assertThat(g1Passed.isReleased(card("several", "g1", "g2"))).isFalse();
        assertThat(g1PassedG2Credited.isReleased(card("several", "g1", "g2"))).isTrue();
        // A goal outside the Personal Curriculum does not count.
        assertThat(g1Passed.isReleased(card("outside", "g1", "g3"))).isTrue();
        assertThat(nothingPassed.isReleased(card("onlyOutside", "g3"))).isTrue();
        // Without an understanding goal the card stays released (language and legacy decks).
        assertThat(nothingPassed.isReleased(card("none"))).isTrue();
        assertThat(SrsCardRelease.all().isReleased(card("any", "g1"))).isTrue();
    }

    @Test
    void changedCurriculumRechecksOnlyCountedUnderstandingGoalsForTheBoxAndRecall() {
        SrsCard mixed = card("mixed", "regular", "second-subject");
        SrsCard outside = card("outside", "other-subject");
        List<SrsCard> deck = List.of(mixed, outside);
        SrsCardRelease firstSubject = new SrsCardRelease(Set.of("regular"), Set.of("regular"));
        SrsCardRelease bothSubjects = new SrsCardRelease(Set.of("regular", "second-subject"), Set.of("regular"));

        assertThat(SrsCardSelection.nextRecallBatch(deck, Map.of(), firstSubject, NOW, BERLIN, 10))
                .containsExactly(mixed, outside);
        assertThat(SrsCardSelection.nextRecallBatch(deck, Map.of(), bothSubjects, NOW, BERLIN, 10))
                .containsExactly(outside);
        assertThat(SrsCardSelection.tally(deck, Map.of(), bothSubjects, NOW))
                .isEqualTo(new SrsCardSelection.BoxTally(1, 1, false));
        var passed = SrsCardStateSummary.of(Map.of("verifiedRecall",
                Map.of("status", "passed", "passedAt", "2026-11-20T08:00:00Z")));
        assertThat(SrsCardSelection.recallStatus(deck, deck, Map.of("mixed", passed), bothSubjects, NOW, BERLIN))
                .isEqualTo(new SrsCardSelection.RecallStatus(2, 1, 1, 1, 0, 0));
    }

    @Test
    void stateProjectionFollowsTheFormerJsonRules() {
        assertThat(SrsCardStateSummary.of(null).due(NOW)).isTrue();
        assertThat(SrsCardStateSummary.of(Map.of("interval", 1, "nextReview", NOW.plusSeconds(60).toEpochMilli())).due(NOW))
                .isFalse();
        assertThat(SrsCardStateSummary.of(Map.of("interval", 1, "nextReview", NOW.minusSeconds(60).toEpochMilli())).due(NOW))
                .isTrue();
        // Without a usable schedule a card is due.
        assertThat(SrsCardStateSummary.of(Map.of("nextReview", NOW.plusSeconds(60).toEpochMilli())).due(NOW)).isTrue();
        assertThat(SrsCardStateSummary.of(Map.of("interval", 1, "nextReview", "not a time")).due(NOW)).isTrue();
        assertThat(SrsCardStateSummary.of(Map.of("interval", 1, "nextReview", NOW.plusSeconds(60).toString())).due(NOW))
                .isFalse();
        assertThat(SrsCardStateSummary.of(Map.of("repetitions", 3)).practiceRepetition()).isEqualTo(3);
        assertThat(SrsCardStateSummary.of(Map.of("verifiedRecall", Map.of("status", "passed"))).recallPassed())
                .as("a pass needs passedAt").isFalse();
        SrsCardStateSummary tested = SrsCardStateSummary.of(Map.of("verifiedRecall",
                Map.of("status", "failed", "lastTestedAt", "2026-11-23T08:00:00Z")));
        assertThat(tested.testedOn(NOW, BERLIN)).isTrue();
        assertThat(tested.testedAfter(NOW)).isFalse();
    }

    @Test
    void clientStateOnlyPublishesExcludedCardsWhenThereAreExclusions() {
        var legacy = MAPPER.valueToTree(new ClientStateSnapshot(null, Map.of(), List.of("locked")));
        assertThat(legacy.has("excludedCardIds")).isFalse();
        assertThat(legacy.path("lockedCardIds").toString()).isEqualTo("[\"locked\"]");
        var scoped = MAPPER.valueToTree(new ClientStateSnapshot(null, Map.of(), List.of("locked"), List.of("outside")));
        assertThat(scoped.path("excludedCardIds").toString()).isEqualTo("[\"outside\"]");
        assertThat(scoped.has("learnedTodayCardIds")).isFalse();
        var learnedToday = MAPPER.valueToTree(new ClientStateSnapshot(null, Map.of(), List.of(), List.of(), List.of("new")));
        assertThat(learnedToday.path("learnedTodayCardIds").toString()).isEqualTo("[\"new\"]");
    }

    @Test
    void explicitSubjectChoiceExcludesOnlyCardsWhoseOriginsWereAllRemoved() {
        SrsCard mixed = card("mixed", "regular", "extension");
        SrsCard extension = card("extension-only", "extension", "other-extension");
        SrsCard crossSubject = card("cross-subject", "outside", "another-subject");
        SrsCard outside = card("outside", "extension", "outside");
        SrsCard noOrigin = card("no-origin");
        List<SrsCard> deck = List.of(extension, mixed, crossSubject, outside, noOrigin);
        SrsCardRelease withoutChoice = new SrsCardRelease(Set.of("regular", "another-subject"), Set.of("regular"));
        SrsCardRelease baseChoice = withoutChoice.excludingRemovedOrigins(Set.of("extension", "other-extension"));

        assertThat(withoutChoice.countedCards(deck)).containsExactlyElementsOf(deck);
        assertThat(baseChoice.countedCards(deck)).containsExactly(mixed, crossSubject, outside, noOrigin);
        assertThat(baseChoice.isReleased(extension)).isFalse();
        assertThat(baseChoice.isReleased(crossSubject)).isFalse();
        assertThat(SrsCardSelection.nextRecallBatch(deck, Map.of(), baseChoice, NOW, BERLIN, 10))
                .containsExactly(mixed, outside, noOrigin);
    }

    @Test
    void verifiedHistoryAndDerivedDeckMasteryFollowTheCurrentCountedCards() {
        SrsCard base = card("base", "regular");
        SrsCard extension = card("extension-only", "extension");
        var passed = SrsCardStateSummary.of(Map.of("verifiedRecall",
                Map.of("status", "passed", "passedAt", "2026-11-20T08:00:00Z")));
        SrsCardRelease baseChoice = new SrsCardRelease(Set.of("regular"), Set.of("regular"))
                .excludingRemovedOrigins(Set.of("extension"));
        SrsCardRelease maximumChoice = new SrsCardRelease(Set.of("regular", "extension"), Set.of("regular", "extension"));

        List<SrsCard> deck = List.of(base, extension);
        assertThat(SrsCardSelection.deckMastered(baseChoice.countedCards(deck), Map.of("base", passed))).isTrue();
        assertThat(SrsCardSelection.deckMastered(maximumChoice.countedCards(deck), Map.of("base", passed))).isFalse();

        Map<String, SrsCardStateSummary> existing = Map.of("extension-only", passed);
        List<SrsCard> extensionOnlyDeck = List.of(extension);
        List<SrsCard> counted = baseChoice.countedCards(extensionOnlyDeck);
        assertThat(counted).isEmpty();
        assertThat(SrsCardSelection.deckMastered(counted, existing)).isFalse();
        assertThat(SrsCardSelection.recallStatus(counted, counted, existing, baseChoice, NOW, BERLIN))
                .isEqualTo(new SrsCardSelection.RecallStatus(0, 0, 0, 0, 0, 0));
        assertThat(SrsCardSelection.nextRecallBatch(extensionOnlyDeck, existing, baseChoice, NOW, BERLIN, 10)).isEmpty();
        assertThat(SrsCardSelection.deckMastered(maximumChoice.countedCards(extensionOnlyDeck), existing)).isTrue();
        assertThat(existing).containsEntry("extension-only", passed);
    }

    /** Product decision of 27 December 2026: practice at once, the check from the next calendar day in Berlin. */
    @Test
    void aCardIsPractisedAtOnceAndCheckedFromTheCalendarDayAfterItsGoalWasPassed() {
        Instant lateEvening = Instant.parse("2026-11-23T22:50:00Z"); // 23:50 in Berlin
        Instant justAfterMidnight = Instant.parse("2026-11-23T23:05:00Z"); // 00:05 on 24 November in Berlin
        SrsCardRelease release = new SrsCardRelease(Set.of("g1", "g2"), Set.of("g1", "g2"))
                .passedAt(Map.of("g1", lateEvening));
        SrsCard today = card("today", "g1");
        SrsCard both = card("both", "g2", "g1");
        SrsCard earlier = card("earlier", "g2");
        SrsCard free = card("free");
        List<SrsCard> deck = List.of(today, both, earlier, free);

        assertThat(deck.stream().filter(release::isReleased)).containsExactlyElementsOf(deck);
        assertThat(deck.stream().filter(card -> SrsCardSelection.due(card, null, release, lateEvening))).hasSize(4);
        assertThat(SrsCardSelection.nextRecallBatch(deck, Map.of(), release, lateEvening, BERLIN, 10))
                .containsExactly(earlier, free);
        assertThat(SrsCardSelection.recallEligibleTomorrow(today, null, release, lateEvening, BERLIN)).isTrue();
        assertThat(SrsCardSelection.recallEligibleTomorrow(earlier, null, release, lateEvening, BERLIN)).isFalse();
        // Two cards of the deck wait for tomorrow, and the status says so.
        assertThat(SrsCardSelection.recallStatus(deck, deck, Map.of(), release, lateEvening, BERLIN))
                .isEqualTo(new SrsCardSelection.RecallStatus(4, 0, 4, 2, 2, 2));
        assertThat(SrsCardSelection.nextRecallBatch(deck, Map.of(), release, justAfterMidnight, BERLIN, 10))
                .containsExactlyElementsOf(deck);
    }

    @Test
    void onlyACountedGoalMakesACardWaitAndALockedCardDoesNotWaitForTomorrow() {
        Map<String, Instant> passedToday = Map.of("outside", NOW, "g1", NOW);
        SrsCardRelease release = new SrsCardRelease(Set.of("g1", "g2", "credited"), Set.of("g1", "credited"))
                .passedAt(passedToday);
        // A goal that does not count and a credited goal without a result of its own make no card wait.
        assertThat(SrsCardSelection.recallEligible(card("a", "outside"), null, release, NOW, BERLIN)).isTrue();
        assertThat(SrsCardSelection.recallEligible(card("b", "credited"), null, release, NOW, BERLIN)).isTrue();
        SrsCard locked = card("c", "g1", "g2");
        assertThat(SrsCardSelection.recallEligible(locked, null, release, NOW, BERLIN)).isFalse();
        assertThat(SrsCardSelection.recallEligibleTomorrow(locked, null, release, NOW, BERLIN)).isFalse();
        // The narrowed releases of a course keep the times.
        assertThat(release.within(SrsCardScope.UNCHANGED).waitsForNextDay(card("d", "g1"), NOW, BERLIN)).isTrue();
        assertThat(release.excludingRemovedOrigins(Set.of("x")).waitsForNextDay(card("d", "g1"), NOW, BERLIN)).isTrue();
        assertThat(release.excludingCourseLeftOrigins(Set.of("x"), Set.of()).waitsForNextDay(card("d", "g1"), NOW, BERLIN))
                .isTrue();
    }

    @Test
    void aPassedCardLeavesTheBoxForGoodAndALockedCardIsNeverDue() {
        SrsCardRelease release = new SrsCardRelease(Set.of("g1"), Set.of());
        SrsCardStateSummary passed = SrsCardStateSummary.of(Map.of("interval", 1, "nextReview", 0,
                "verifiedRecall", Map.of("status", "passed", "passedAt", "2026-11-01T10:00:00Z")));
        SrsCard free = card("free");
        assertThat(SrsCardSelection.inBox(free, passed, release)).isFalse();
        assertThat(SrsCardSelection.due(free, passed, release, NOW)).isFalse();
        assertThat(SrsCardSelection.recallEligible(free, passed, release, NOW, BERLIN)).isFalse();

        SrsCard locked = card("locked", "g1");
        assertThat(SrsCardSelection.due(locked, null, release, NOW)).isFalse();
        assertThat(SrsCardSelection.recallEligible(locked, null, release, NOW, BERLIN)).isFalse();
        assertThat(SrsCardSelection.due(free, null, release, NOW)).isTrue();
    }

    @Test
    void aBatchIssuedForOneScopeStaysValidWhenTheCurrentScopeChanges() {
        List<SrsCard> deck = List.of(card("a", "u1"), card("b", "other"), card("c", "u1"), card("d", "u1"));
        List<SrsCard> unit = List.of(deck.get(0), deck.get(2), deck.get(3));
        Map<String, SrsCardStateSummary> states = Map.of();
        SrsCardRelease release = SrsCardRelease.all();

        List<SrsCard> issuedForUnit = SrsCardSelection.nextRecallBatch(unit, states, release, NOW, BERLIN, 2);
        assertThat(issuedForUnit).extracting(SrsCard::id).containsExactly("a", "c");
        List<String> ids = issuedForUnit.stream().map(SrsCard::id).toList();
        // The current context is now the whole deck; the unit stays a candidate scope.
        assertThat(SrsCardSelection.matchIssuedBatch(List.of(deck), ids, states, release, NOW, BERLIN, 2)).isEmpty();
        assertThat(SrsCardSelection.matchIssuedBatch(List.of(deck, unit), ids, states, release, NOW, BERLIN, 2))
                .hasValueSatisfying(batch -> assertThat(batch).extracting(SrsCard::id).containsExactly("a", "c"));
        // Shortened, reordered and stale batches match no scope.
        assertThat(SrsCardSelection.matchIssuedBatch(List.of(deck, unit), List.of("a"), states, release, NOW, BERLIN, 2))
                .isEmpty();
        assertThat(SrsCardSelection.matchIssuedBatch(List.of(deck, unit), List.of("c", "a"), states, release, NOW, BERLIN, 2))
                .isEmpty();
        Map<String, SrsCardStateSummary> gradedToday = Map.of("a", SrsCardStateSummary.of(Map.of("verifiedRecall",
                Map.of("status", "failed", "lastTestedAt", NOW.plusSeconds(5).toString()))));
        assertThat(SrsCardSelection.matchIssuedBatch(List.of(deck, unit), ids, gradedToday, release, NOW, BERLIN, 2))
                .isEmpty();
    }

    @Test
    void recallStatusKeepsDeckTotalsAndNeverReportsAUnitAsComplete() {
        SrsCardStateSummary passed = SrsCardStateSummary.of(Map.of("verifiedRecall",
                Map.of("status", "passed", "passedAt", "2026-11-01T10:00:00Z")));
        SrsCardStateSummary failedToday = SrsCardStateSummary.of(Map.of("verifiedRecall",
                Map.of("status", "failed", "lastTestedAt", "2026-11-23T08:00:00Z")));
        List<SrsCard> deck = List.of(card("a", "u1"), card("b", "u1"), card("c", "g2"), card("d"));
        List<SrsCard> unit = deck.subList(0, 2);
        SrsCardRelease release = new SrsCardRelease(Set.of("u1", "g2"), Set.of("u1"));

        var unitDone = SrsCardSelection.recallStatus(deck, unit, Map.of("a", passed, "b", passed), release, NOW, BERLIN);
        assertThat(unitDone).isEqualTo(new SrsCardSelection.RecallStatus(4, 2, 2, 0, 2, 0));

        var deckScope = SrsCardSelection.recallStatus(deck, deck, Map.of("a", passed, "b", failedToday), release, NOW, BERLIN);
        // c is locked, d is released; b was tested today.
        assertThat(deckScope).isEqualTo(new SrsCardSelection.RecallStatus(4, 1, 3, 1, 2, 1));
    }

    @Test
    void theCheckIsProposedOnlyWhenEveryOpenCardWasKnownTwice() {
        List<SrsCard> cards = List.of(card("a"), card("b"));
        SrsCardStateSummary twice = SrsCardStateSummary.of(Map.of("interval", 6, "repetition", 2,
                "nextReview", NOW.plusSeconds(3600).toEpochMilli()));
        SrsCardStateSummary once = SrsCardStateSummary.of(Map.of("interval", 1, "repetition", 1,
                "nextReview", NOW.minusSeconds(60).toEpochMilli()));
        SrsCardRelease release = SrsCardRelease.all();
        assertThat(SrsCardSelection.tally(cards, Map.of("a", twice, "b", once), release, NOW))
                .isEqualTo(new SrsCardSelection.BoxTally(2, 1, false));
        assertThat(SrsCardSelection.tally(cards, Map.of("a", twice, "b", twice), release, NOW))
                .isEqualTo(new SrsCardSelection.BoxTally(2, 0, true));
        assertThat(SrsCardSelection.tally(List.of(), Map.of(), release, NOW))
                .isEqualTo(new SrsCardSelection.BoxTally(0, 0, false));
    }

    @Test
    void reviewedDeckBindingsUseCountedOriginsAndShareNeitherAnOfferNorCreditAcrossCourses() {
        String physics = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
        var mixed = card("physics_e_cov_020", "n1", "n2", "n3");
        var area = card("physics_motion_signed_area", "area");
        var slope = card("physics_e1_secant_tangent", "tangent");
        var other = card("existing", "other");
        var cards = List.of(mixed, area, slope, other);
        var counted = Set.of("n1", "n2", "area");
        var base = new SrsCardRelease(counted, Set.of("n1", "n2"));
        var rotation = card("physics_e_cov_089", "rotation", "torque");
        var onePhysicsGoal = SrsCardScope.forDeck(physics, Set.of("de-by-gym-seki-physics"), () -> Set.of("rotation"));
        assertThat(SrsCardRelease.all().within(onePhysicsGoal).countsCard(rotation)).isFalse();
        var both = SrsCardScope.forDeck(physics, Set.of("de-by-gym-seki-physics"), () -> Set.of("rotation", "torque"));
        assertThat(SrsCardRelease.all().within(both).countsCard(rotation)).isTrue();
        // Mastery survives a course change but a mere preparation is not a new obligation.
        var prep = SrsCardScope.forDeck(physics, Set.of("de-by-gym-sekii-physics-gk"), Set::of);
        assertThat(new SrsCardRelease(Set.of(), counted).within(prep)
                .countedCards(List.of(area, card("physics_motion_velocity_triangle", "area")))).isEmpty();
        var scoped = SrsCardScope.forDeck(physics,
                Set.of("merged:de-by-gym-physics-lk+de-by-gym-physics-gk"), () -> counted);
        var checked = base.within(scoped);
        assertThat(checked.countedCards(cards)).containsExactly(area);
        assertThat(checked.isReleased(area)).isFalse();
        assertThat(new SrsCardRelease(counted, counted).within(scoped).isReleased(area)).isTrue();
        assertThat(SrsCardRelease.all().within(scoped).countedCards(cards)).containsExactly(area);
        assertThat(checked.excludingRemovedOrigins(Set.of("area")).countedCards(cards)).isEmpty();
        assertThat(checked.excludingCourseLeftOrigins(Set.of("area"), Set.of()).countedCards(cards)).isEmpty();
        var later = Set.of("area", "n1", "n2", "n3", "tangent");
        var offer = SrsCardScope.forDeck(physics, Set.of("de-he-gym-physics-gk"), () -> later);
        assertThat(new SrsCardRelease(later, later).within(offer).countedCards(cards)).containsExactlyElementsOf(cards);
        assertThat(base.within(SrsCardScope.forDeck(physics, Set.of("de-be-gym-physics-gk"), () -> counted))
                .countedCards(cards)).containsExactly(mixed, area, other);
        assertThat(base.within(SrsCardScope.forDeck("unrelated", Set.of("de-by-gym-physics-gk"), Set::of))
                .countedCards(cards)).isSameAs(cards);
    }

    @Test
    void earlyMotionOffersOnlyTheReviewedCardsInBothLanguages() throws Exception {
        String deck = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
        String measurement = "ce431132-dfc4-42c2-aff6-bd72035190f8";
        String uniform = "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd";
        String area = "1e459a1b-4159-5049-84eb-9928129c1610";
        String graph = "physics_e1_ts_diagram_reading";
        String traffic = "4a2bf015-052b-4af0-aed7-324259fa1a8a";
        var cart = Map.of(graph, measurement, "physics_e_cov_008", uniform,
                "physics_motion_signed_area", area, "physics_motion_velocity_triangle", area);
        for (String language : List.of("de", "en")) {
            String name = "de_gymnasium_physics_flashcards_mechanics_ephase." + language + ".json";
            var cards = SrsDeck.parse(Files.readAllBytes(Path.of("../curricula/DE/Gymnasium/memory-decks", name)), MAPPER)
                    .cards(true);
            assertThat(cards).hasSize(126);
            var all = cards.stream().flatMap(c -> c.understandingGoalIds().stream()).collect(java.util.stream.Collectors.toSet());
            for (String id : List.of("de-sn-gym-seki-physics", "de-st-gym-seki-physics", "de-bw-gym-seki-physics",
                    "de-bw-gym-physics-gk", "de-bw-gym-physics-lk", "merged:de-bw-gym-physics-gk+de-bw-gym-physics-lk",
                    "merged:de-bw-gym-physics-lk+de-bw-gym-physics-gk")) {
                var view = Set.of(id);
                var expected = new java.util.HashMap<>(cart);
                if (id.contains("de-bw-gym-")) expected.put("physics_e_cov_012", traffic);
                var offer = SrsCardScope.forDeck(deck, view, () -> all);
                var locked = new SrsCardRelease(all, Set.of()).within(offer);
                assertThat(cards.stream().filter(locked::isReleased)).isEmpty();
                var first = new SrsCardRelease(all, Set.of(measurement)).within(offer);
                assertThat(first.countedCards(cards)).extracting(SrsCard::id).containsExactlyInAnyOrderElementsOf(expected.keySet());
                for (var card : first.countedCards(cards)) {
                    assertThat(card.understandingGoalIds()).containsExactly(expected.get(card.id()));
                }
                assertThat(cards.stream().filter(first::isReleased)).extracting(SrsCard::id).containsExactly(graph);
                var speed = new SrsCardRelease(all, Set.of(measurement, uniform)).within(offer);
                assertThat(cards.stream().filter(speed::isReleased)).extracting(SrsCard::id)
                        .containsExactlyInAnyOrder(graph, "physics_e_cov_008");
                var measured = new SrsCardRelease(all, Set.of(measurement, uniform, area)).within(offer);
                assertThat(cards.stream().filter(measured::isReleased)).extracting(SrsCard::id)
                        .containsExactlyInAnyOrderElementsOf(cart.keySet());
                var complete = new SrsCardRelease(all, Set.of(measurement, uniform, area, traffic)).within(offer);
                assertThat(cards.stream().filter(complete::isReleased)).extracting(SrsCard::id)
                        .containsExactlyInAnyOrderElementsOf(expected.keySet());
                assertThat(new SrsCardRelease(all, all).within(SrsCardScope.forDeck(deck, view, () -> all, Set.of(area, traffic)))
                        .countedCards(cards)).extracting(SrsCard::id).containsExactlyInAnyOrder(graph, "physics_e_cov_008");
                assertThat(SrsCardRelease.all().within(SrsCardScope.forDeck(deck, view, Set::of)).countedCards(cards)).isEmpty();
            }
            var drop = cards.stream().filter(c -> "physics_e1_drop_log".equals(c.id())).findFirst().orElseThrow();
            String protocol = "e0004439-ed34-5caf-858a-6107918224eb";
            assertThat(drop.understandingGoalIds()).containsExactly(protocol);
            var berlin = SrsCardScope.forDeck(deck, Set.of("de-be-gym-physics-gk"), () -> Set.of(traffic));
            assertThat(SrsCardRelease.all().within(berlin).countsCard(drop)).isFalse();
            var hesse = SrsCardScope.forDeck(deck, Set.of("de-he-gym-physics-gk"), () -> Set.of(protocol));
            assertThat(new SrsCardRelease(Set.of(protocol), Set.of()).within(hesse).isReleased(drop)).isFalse();
            assertThat(new SrsCardRelease(Set.of(protocol), Set.of(protocol)).within(hesse).isReleased(drop)).isTrue();
            assertThat(SrsCardRelease.all().within(SrsCardScope.forDeck(deck, Set.of("de-sl-gym-seki-physics"), () -> all))
                    .countedCards(cards)).extracting(SrsCard::id).containsExactly(graph);
            for (String state : List.of("sl", "sn", "st")) {
                String view = "de-" + state + "-gym-physics-";
                for (String id : List.of(view + "gk", view + "lk", "merged:" + view + "lk+" + view + "gk")) {
                    assertThat(SrsCardRelease.all().within(SrsCardScope.forDeck(deck, Set.of(id), () -> all))
                            .countedCards(cards)).containsExactlyElementsOf(cards);
                }
            }
        }
    }

    @Test
    void meanAccelerationRequiresItsOwnEvidenceInBothLanguages() throws Exception {
        String origin = "19872eeb-cfb0-5251-9a54-faaccb780fe1";
        for (String language : List.of("de", "en")) {
            String name = "de_gymnasium_physics_flashcards_motion_mean_acceleration." + language + ".json";
            var cards = SrsDeck.parse(Files.readAllBytes(Path.of("../curricula/DE/Gymnasium/memory-decks", name)), MAPPER)
                    .cards(true);
            assertThat(cards).extracting(SrsCard::id).containsExactly("physics_motion_mean_acceleration_sign");
            assertThat(cards.getFirst().understandingGoalIds()).containsExactly(origin);
            var counted = Set.of(origin);
            assertThat(new SrsCardRelease(counted, Set.of()).isReleased(cards.getFirst())).isFalse();
            assertThat(new SrsCardRelease(counted, counted).isReleased(cards.getFirst())).isTrue();
        }
    }

    @Test
    void sharedAnalysisRemindersAcceptOneCountedOriginAndOtherDecksRetainTheirSelection() {
        String analysis = "ca708087-71f8-5fae-91c5-b80721a4208f";
        var origins = Set.of("gk");
        var reviewed = SrsCardScope.forDeck(analysis, Set.of("de-by-gym-sekii-math-gk"), () -> origins);
        var cards = List.of(card("math_analysis_c02", "gk", "lk"), card("math_analysis_c20", "outside"),
                card("existing", "outside"));
        assertThat(SrsCardRelease.all().within(reviewed).countedCards(cards)).containsExactly(cards.getFirst());
        var earlier = SrsCardScope.forDeck(analysis, Set.of("de-hh-gym-seki-math"), () -> origins);
        assertThat(SrsCardRelease.all().within(earlier).countedCards(cards)).containsExactly(cards.getFirst(), cards.getLast());
    }
}
