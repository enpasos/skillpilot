package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.controller.DeckDataController;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.service.srs.SrsDeck;
import com.skillpilot.backend.service.srs.SrsDeckCatalog;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

/** Every canonical Gymnasium deck reference must resolve and parse through the runtime reader. */
class CanonicalDeckResourceServiceTest {

    private static final Path CURRICULA = Path.of("../curricula");
    private static final Path CANONICAL = CURRICULA.resolve("DE/Gymnasium/canonical");
    private static final ObjectMapper MAPPER = new ObjectMapper();

    @Test
    void allCanonicalDeckReferencesResolveToReadableCards() throws Exception {
        List<Path> catalogs;
        try (var files = Files.list(CANONICAL)) {
            catalogs = files.filter(path -> path.getFileName().toString().endsWith(".json"))
                    .sorted().toList();
        }
        assertThat(catalogs).isNotEmpty();

        DeckResourceService reader = repositoryReader();
        SrsDeckCatalog decks = new SrsDeckCatalog(MAPPER);
        Map<Resource, SrsDeck> parsed = new HashMap<>();
        Map<String, List<String>> failures = new LinkedHashMap<>();
        int goalCount = 0;
        int sourceCount = 0;
        for (Path path : catalogs) {
            JsonNode goals = MAPPER.readTree(path.toFile()).path("goals");
            assertThat(goals.isArray()).as("goals of %s", path).isTrue();
            for (JsonNode goal : goals) {
                JsonNode data = goal.path("extendedData");
                if (!data.has("vocabularySource") && !data.has("vocabularySourceEn")) {
                    continue;
                }
                goalCount++;
                String id = goal.path("id").asText();
                assertThat(id).as("deck goal ID in %s", path).isNotBlank();
                for (String field : List.of("vocabularySource", "vocabularySourceEn")) {
                    if (!data.has(field)) {
                        continue;
                    }
                    sourceCount++;
                    JsonNode value = data.path(field);
                    String source = value.isTextual() ? value.asText() : null;
                    try {
                        Resource resource = reader.resolveDeckResource(id, source);
                        if (resource == null || !resource.exists()) {
                            throw new IllegalStateException("deck not found");
                        }
                        if (decks.deck(resource, parsed).cards(true).isEmpty()) {
                            throw new IllegalStateException("deck has no cards");
                        }
                    } catch (RuntimeException error) {
                        failures.computeIfAbsent(id, ignored -> new ArrayList<>()).add(
                                path.getFileName() + " " + field + " " + source + ": " + error.getMessage());
                    }
                }
            }
        }
        System.out.printf("Canonical deck guard: %d catalogs, %d goals, %d declared sources, %d unreadable goals.%n",
                catalogs.size(), goalCount, sourceCount, failures.size());
        assertThat(goalCount).as("canonical deck goals read from %s catalogs", catalogs.size()).isPositive();
        assertThat(failures)
                .as("%s unreadable deck goals of %s checked in %s canonical catalogs (de/en)",
                        failures.size(), goalCount, catalogs.size())
                .isEmpty();
    }

    @Test
    void fiveExistingEconomicsRecallDecksAreReadableInBothLocalePaths() throws Exception {
        Set<String> recallGoals = Set.of(
                "0746be0f-e98c-5062-8e22-5571f8439d4b",
                "8dcc6254-214c-5d3c-9d74-821b3e8091bd",
                "be56c504-992d-5d63-b36b-ae94e24ca50e",
                "adb8664a-8185-5ec6-a99f-db779d31aa37",
                "1d50c57f-14f2-50f3-8fe7-d102ffcb1099");
        JsonNode goals = MAPPER.readTree(CANONICAL.resolve(
                "DE_DEU_S_GYM_CANONICAL_WIRTSCHAFT.de.json").toFile()).path("goals");
        DeckResourceService reader = repositoryReader();
        DeckDataController controller = new DeckDataController(reader);
        LearnerService learner = new LearnerService(null, null, null, null, null, null, reader, MAPPER, null);
        Map<Resource, SrsDeck> parsed = new HashMap<>();
        List<String> seen = new ArrayList<>();
        for (JsonNode goal : goals) {
            String id = goal.path("id").asText();
            if (!recallGoals.contains(id)) {
                continue;
            }
            seen.add(id);
            LearningGoal actualGoal = MAPPER.treeToValue(goal, LearningGoal.class);
            for (String language : List.of("de", "en")) {
                String source = ReflectionTestUtils.invokeMethod(learner, "getVocabularySource", actualGoal, language);
                String expectedField = "en".equals(language) && goal.path("extendedData").hasNonNull("vocabularySourceEn")
                        ? "vocabularySourceEn" : "vocabularySource";
                assertThat(source).as("real source of %s (%s)", id, language)
                        .isEqualTo(goal.path("extendedData").path(expectedField).asText());
                Resource resource = reader.resolveDeckResource(id, source);
                assertThat(resource).as("deck resource of %s (%s)", id, language).isNotNull();
                SrsDeck deck = ReflectionTestUtils.invokeMethod(learner, "srsDeck", actualGoal, source, parsed);
                assertThat(deck.cards(true)).as("strictly readable cards of %s (%s)", id, language).isNotEmpty();
                assertThat(controller.getDeck(resource.getFilename()).getStatusCode()).isEqualTo(HttpStatus.OK);
            }
        }
        assertThat(seen).containsExactlyInAnyOrderElementsOf(recallGoals);
    }

    private static DeckResourceService repositoryReader() {
        LandscapeProperties properties = new LandscapeProperties();
        properties.setDirectory(CURRICULA.toString());
        return new DeckResourceService(properties);
    }
}
