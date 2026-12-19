package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.util.ReflectionTestUtils.invokeMethod;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.service.srs.SrsCard;
import com.skillpilot.backend.service.srs.SrsCardRelease;
import com.skillpilot.backend.service.srs.SrsCardScope;
import com.skillpilot.backend.service.srs.SrsCardSelection;
import com.skillpilot.backend.service.srs.SrsCardStateSummary;
import com.skillpilot.backend.service.srs.SrsDeck;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;

class CoveredByCardsTest {
    private static final String ORIGIN = "regular-understanding";
    private static final String OLD = "fixture-deck";
    private static final String REGULAR = "srs-deck-rule:regular:";
    private static final String COVERED = "srs-deck-rule:covered:";
    // The existing fixture includes this second goal in LK only.
    private static final String OTHER = "other-understanding";
    private final Map<String, String> files = new HashMap<>();
    private final ObjectMapper mapper = new ObjectMapper();
    private LearningGoal first;
    private LearningGoal second;
    private LearnerService service;

    @BeforeEach
    void prepare() throws Exception {
        var path = Path.of(getClass().getResource("/srs-regression-curriculum").toURI());
        var properties = new LandscapeProperties();
        properties.setDirectory(path.toString());
        var mappings = new GoalMappingService(properties, mapper);
        var landscape = new LandscapeService(properties, mapper, mappings);
        var views = new CompositionViewService(properties, mapper);
        var resources = new DeckResourceService(properties) {
            @Override
            public Resource resolveDeckResource(String goalId, String source) {
                String text = files.get(source);
                return text == null ? null : new ByteArrayResource(text.getBytes(StandardCharsets.UTF_8));
            }
        };
        service = new LearnerService(null, null, null, null, landscape, mappings, resources, views, mapper, null, null);
        first = landscape.getGoalDefinition(OLD);
        second = landscape.getGoalDefinition(OTHER);
        second.setNodeKind("memory");
        for (var deck : List.of(first, second)) {
            String id = deck.getId();
            String key = deck == first ? "original" : "replacement";
            deck.setExtendedData(new HashMap<>(Map.of("vocabularySource", id + ".de", "vocabularySourceEn", id + ".en")));
            deck.setTags(List.of(REGULAR + key));
            for (String lang : List.of("de", "en")) {
                files.put(id + "." + lang, """
                        {"cards":[
                         {"id":"%s","front":"Question %s","back":"A","originGoalIds":["regular-understanding"]},
                         {"id":"keep","front":"Keep","back":"K","originGoalIds":["regular-understanding"]}]}
                        """.formatted(key, lang));
            }
        }
        cover(Map.of("original", List.of("replacement")));
    }

    private void cover(Map<String, List<String>> pairs) {
        var tags = new ArrayList<String>();
        pairs.forEach((card, targets) -> tags.add(COVERED + card + ":" + OTHER + ":" + String.join(",", targets)));
        pairs.keySet().forEach(card -> tags.add(REGULAR + card));
        first.setTags(tags);
    }

    private Object projection(String course) {
        String config = """
                {"memory-regression-fixture":{"selected":true,"stage":"SekII","filterId":"%s"}}
                """.formatted(course);
        return invokeMethod(service, "getGoalProjection", "memory-regression-fixture", config);
    }

    private List<SrsCard> counted(Object course, LearningGoal deck, String language, boolean learned) {
        var cards = SrsDeck.parse(files.get(deck.getId() + "." + language).getBytes(StandardCharsets.UTF_8), mapper).cards(true);
        var passed = learned ? Set.of(ORIGIN) : Set.<String>of();
        SrsCardRelease release = invokeMethod(service, "deckCardRelease", course, deck, new SrsCardRelease(Set.of(ORIGIN), passed));
        SrsCardScope unit = invokeMethod(service, "reviewedCardScope", course, deck.getId());
        var selected = release.countedCards(cards);
        assertThat(SrsCardRelease.all().within(unit).countedCards(cards)).isEqualTo(selected);
        assertThat(cards.stream().filter(release::isReleased).toList()).isEqualTo(learned ? selected : List.of());
        return selected;
    }

    @Test
    void oneQuestionInTheCombinedCourseAndSeparateResultsOnReturn() {
        var now = Instant.parse("2026-12-18T10:00:00Z");
        var done = new SrsCardStateSummary("passed", now, null, 2);
        var later = new SrsCardStateSummary("failed", now, now.plusSeconds(600).toEpochMilli(), 1);
        var stored = Map.of("original", later, "keep", done);
        for (String language : List.of("de", "en")) {
            var combined = projection("LK");
            var single = projection("GK");
            assertThat(counted(single, first, language, true)).extracting(SrsCard::id).containsExactly("original", "keep");
            assertThat(counted(combined, first, language, false)).extracting(SrsCard::id).containsExactly("keep");
            assertThat(counted(combined, second, language, false)).extracting(SrsCard::id).containsExactly("replacement", "keep");
            assertThat(SrsCardSelection.deckMastered(counted(combined, first, language, true), stored)).isTrue();
            assertThat(SrsCardSelection.deckMastered(counted(combined, second, language, true), stored)).isFalse();
            var returning = counted(projection("GK"), first, language, true);
            assertThat(SrsCardSelection.deckMastered(returning, stored)).isFalse();
            assertThat(SrsCardSelection.tally(returning, stored, SrsCardRelease.all(), now).dueCards()).isZero();
            assertThat(SrsCardSelection.tally(returning, stored, SrsCardRelease.all(), now.plusSeconds(601)).dueCards()).isOne();
        }
    }

    private void assertOriginalRemains() {
        assertThat(counted(projection("LK"), first, "de", true)).extracting(SrsCard::id).contains("original");
    }

    @Test
    void missingOrInvalidTranslationCannotReplaceTheOriginal() {
        String english = files.remove(OTHER + ".en");
        assertOriginalRemains();
        files.put(OTHER + ".en", english.replace("replacement", "unrelated"));
        assertOriginalRemains();
        files.put(OTHER + ".en", english.replace("Question en", ""));
        assertOriginalRemains();
        files.put(OTHER + ".en", english);
        second.getExtendedData().remove("vocabularySourceEn");
        assertOriginalRemains();
    }

    @Test
    void filteredOrDifferentOriginsAndReciprocalReferencesCannotHideTheOriginal() {
        second.setTags(List.of(REGULAR + "replacement", "select:missing"));
        assertOriginalRemains();
        second.setTags(List.of());
        assertOriginalRemains();
        second.setTags(List.of(REGULAR + "replacement"));
        files.replaceAll((key, value) -> key.startsWith(OTHER) ? value.replace(ORIGIN, "advanced-target") : value);
        assertOriginalRemains();
        files.replaceAll((key, value) -> key.startsWith(OTHER) ? value.replace("advanced-target", ORIGIN) : value);
        second.setTags(List.of(REGULAR + "replacement", COVERED + "replacement:third:third-card"));
        assertOriginalRemains();
        second.setTags(List.of(REGULAR + "replacement", COVERED + "replacement:" + OLD + ":original"));
        assertOriginalRemains();
        assertThat(counted(projection("LK"), second, "de", true)).extracting(SrsCard::id).contains("replacement");
    }

    @Test
    void evenCompleteCoverageCannotEmptyTheRequiredDeck() {
        second.setTags(List.of(REGULAR + "replacement", REGULAR + "keep"));
        cover(Map.of("original", List.of("replacement"), "keep", List.of("keep")));
        assertThat(counted(projection("LK"), first, "de", true)).extracting(SrsCard::id).containsExactly("original", "keep");
    }

    @Test
    void bothReplacementCardsMustCountInBothLanguagesForTheSameOrigin() {
        cover(Map.of("original", List.of("replacement", "keep")));
        assertOriginalRemains(); // The second card exists but has no reviewed regular origin rule.
        second.setTags(List.of(REGULAR + "replacement", REGULAR + "keep"));
        for (String language : List.of("de", "en")) {
            assertThat(counted(projection("LK"), first, language, true)).extracting(SrsCard::id).containsExactly("keep");
        }
        String english = files.get(OTHER + ".en");
        files.put(OTHER + ".en", english.replace("keep", "different-card"));
        assertOriginalRemains();
        files.put(OTHER + ".en", english.replace("Keep", "Another question").replace(ORIGIN, "advanced-target"));
        assertOriginalRemains();
        files.replaceAll((key, value) -> key.startsWith(OTHER) ? value.replace("keep", "different-card") : value);
        assertOriginalRemains();
    }

    @Test
    void oneMissingEnglishCardLeavesTheOtherCompletePairInEffect() {
        for (String key : files.keySet()) {
            String id = key.startsWith(OLD) ? "combined" : "second";
            String additional = """
                    {"id":"%s","front":"B","back":"C","originGoalIds":["regular-understanding"]},""".formatted(id);
            files.put(key, files.get(key).replace("[\n", "[\n" + additional));
        }
        second.setTags(List.of(REGULAR + "replacement", REGULAR + "keep", REGULAR + "second"));
        cover(Map.of("original", List.of("replacement"), "combined", List.of("second", "keep")));
        assertThat(counted(projection("LK"), first, "de", true)).extracting(SrsCard::id).containsExactly("keep");
        files.put(OTHER + ".en", files.get(OTHER + ".en").replace("second", "other-card"));
        for (String language : List.of("de", "en")) {
            assertThat(counted(projection("LK"), first, language, true)).extracting(SrsCard::id)
                    .containsExactly("combined", "keep");
        }
    }

    @Test
    void malformedOrAmbiguousDeclarationsAreRejected() {
        String card = REGULAR + "original";
        String pair = COVERED + "original:" + OTHER + ":replacement";
        for (var invalid : List.of(
                List.of(card, card), List.of(REGULAR), List.of(REGULAR + "a,b"), List.of(REGULAR + "a b"),
                List.of("srs-deck-rule:unknown:x"), List.of(pair), List.of(card, COVERED + "original::replacement"),
                List.of(card, COVERED + "original:" + OLD + ":replacement"), List.of(card, pair + ":extra"),
                List.of(card, pair + ","), List.of(card, pair + ",replacement"),
                List.of(card, pair, pair + "2"), List.of(card, pair, REGULAR + "keep", COVERED + "keep:third:second"),
                List.of(card, pair, REGULAR + "keep", COVERED + "keep:" + OTHER + ":replacement"))) {
            assertThatThrownBy(() -> SrsCardScope.Rules.read(OLD, invalid))
                    .as("invalid tags %s", invalid).isInstanceOf(IllegalStateException.class).hasMessageContaining(OLD);
        }
    }

    @Test
    void taggedAndLegacyScopesCannotBeCombinedOnOneDeck() {
        first.getExtendedData().put("regularOriginCardIds", List.of("original"));
        Object course = projection("LK");
        assertThatThrownBy(() -> invokeMethod(service, "reviewedCardScope", course, OLD))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining(OLD);
    }

    @Test
    void deckMetadataNeverSelectsCardsAndTagOrderIsIrrelevant() {
        String pair = COVERED + "original:" + OTHER + ":replacement";
        first.setTags(List.of("srs-deck:old", "memorization", "GK"));
        List<String> before = invokeMethod(service, "getSrsFilterTags", first);
        first.setTags(List.of("srs-deck:old", "memorization", "GK", pair, REGULAR + "original"));
        List<String> filters = invokeMethod(service, "getSrsFilterTags", first);
        assertThat(filters).isEqualTo(before);
        var rules = SrsCardScope.Rules.read(OLD, first.getTags());
        assertThat(rules).isEqualTo(SrsCardScope.Rules.read(OLD, List.of(REGULAR + "original", pair)));
        assertThat(rules.target()).isEqualTo(OTHER);
        assertThat(rules.pairs()).containsExactlyEntriesOf(Map.of("original", List.of("replacement")));
    }
}
