package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.springframework.test.util.ReflectionTestUtils.invokeMethod;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.srs.SrsCard;
import com.skillpilot.backend.service.srs.SrsCardRelease;
import com.skillpilot.backend.service.srs.SrsCardScope;
import com.skillpilot.backend.service.srs.SrsDeck;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class RegularOriginCardsTest {
    @Test
    void oneDeclarationFiltersDeckAndUnitWithoutGrantingMastery() throws Exception {
        var path = Path.of(getClass().getResource("/srs-regression-curriculum").toURI());
        var properties = new LandscapeProperties();
        properties.setDirectory(path.toString());
        var mapper = new ObjectMapper();
        var mappings = new GoalMappingService(properties, mapper);
        var landscape = new LandscapeService(properties, mapper, mappings);
        var views = new CompositionViewService(properties, mapper);
        var service = new LearnerService(null, null, mock(MasteryRepository.class), null, landscape, mappings, null,
                views, mapper, null, null);
        var deck = landscape.getGoalDefinition("fixture-deck");
        var metadata = new LinkedHashMap<>(deck.getExtendedData());
        metadata.put("regularOriginCardIds", List.of("other-card", "preparation-card", "joint", "missing"));
        deck.setExtendedData(metadata);
        var source = path.resolve("DE/Gymnasium/memory-decks/regression_fixture_deck.json");
        var cards = SrsDeck.parse(Files.readAllBytes(source), mapper).cards(false);
        var joint = new SrsCard("joint", "", "", null, null, List.of("other-understanding", "preparation-understanding"));
        var missing = new SrsCard("missing", "", "", null, null, List.of());

        // Stored decks can still be read after deselecting their course.
        Object removed = invokeMethod(service, "getGoalProjection", "memory-regression-fixture",
                "{\"memory-regression-fixture\":{\"selected\":false}}");
        SrsCardScope absent = invokeMethod(service, "reviewedCardScope", removed, deck.getId());
        assertThat(SrsCardRelease.all().within(absent).countedCards(cards))
                .extracting(SrsCard::id).containsExactly("regular-card");

        for (String course : List.of("GK", "LK")) {
            String config = """
                    {"memory-regression-fixture":{"selected":true,"stage":"SekII","filterId":"%s"}}
                    """.formatted(course);
            Object projection = invokeMethod(service, "getGoalProjection", "memory-regression-fixture", config);
            SrsCardScope scope = invokeMethod(service, "reviewedCardScope", projection, deck.getId());
            var unit = SrsCardRelease.all().within(scope);
            // The preparation is regular in GK. In LK it is needed by advanced-target but never regular.
            String active = course.equals("GK") ? "preparation-card" : "other-card";
            assertThat(unit.countedCards(cards)).extracting(SrsCard::id).containsExactly("regular-card", active);
            assertThat(unit.countsCard(joint)).isFalse();
            assertThat(unit.countsCard(missing)).isFalse();
            for (boolean learned : List.of(false, true)) {
                Map<String, Double> mastery = learned
                        ? Map.of("preparation-understanding", 1.0, "other-understanding", 1.0)
                        : Map.of();
                SrsCardRelease base = invokeMethod(service, "cardRelease", "learner", projection, mastery, Set.of());
                SrsCardRelease release = invokeMethod(service, "deckCardRelease", projection, deck, base);
                assertThat(release.countedCards(cards)).isEqualTo(unit.countedCards(cards));
                assertThat(cards.stream().filter(release::isReleased).map(SrsCard::id).toList())
                        .isEqualTo(learned ? List.of(active) : List.of());
            }
        }
    }
}
