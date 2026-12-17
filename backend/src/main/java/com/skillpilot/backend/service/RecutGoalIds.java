package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/**
 * The frozen record of the cut of the Linear Algebra course into building blocks (17 December 2026). The cut removed
 * 35 atomic goals from the catalog: the openings of the former units, their card decks and two closing tasks. Stored
 * plans, foci, backups and card states can still name them. A removed goal reads as retired
 * ({@link LearnerService#catalogRetiredGoalIds}), and the cards of a removed deck, which kept their IDs, are read under
 * the deck of their course part ({@link #deckSuccessor}); Liquibase change 050 moved the stored card states once. The
 * record ({@code declared-course-units/recut-linear-algebra-2026-12-17.json}) has no expiry date and never changes.
 * A backend without it is broken: every lookup then fails with a message that names the missing resource.
 */
public final class RecutGoalIds {
    static final String RESOURCE = "/declared-course-units/recut-linear-algebra-2026-12-17.json";
    private static volatile Record record;

    private record Record(String landscapeId, Set<String> removed, Map<String, String> deckSuccessors) {
    }

    private RecutGoalIds() {
    }

    /** The goals the cut removed from the catalog of the landscape; empty for every other landscape. */
    public static Set<String> removedGoalIds(String landscapeId) {
        Record loaded = loaded();
        return loaded.landscapeId().equals(landscapeId) ? loaded.removed() : Set.of();
    }

    /** The deck goal that holds the cards of a removed deck since the cut; every other ID unchanged, null stays null. */
    public static String deckSuccessor(String goalId) {
        return goalId == null ? null : loaded().deckSuccessors().getOrDefault(goalId, goalId);
    }

    /** Removed deck to its successor. */
    static Map<String, String> deckSuccessors() {
        return loaded().deckSuccessors();
    }

    private static Record loaded() {
        Record loaded = record;
        if (loaded == null) {
            synchronized (RecutGoalIds.class) {
                loaded = record;
                if (loaded == null) {
                    loaded = load();
                    record = loaded;
                }
            }
        }
        return loaded;
    }

    private static Record load() {
        try (InputStream stream = RecutGoalIds.class.getResourceAsStream(RESOURCE)) {
            if (stream == null) {
                throw new IllegalStateException("The frozen recut record " + RESOURCE + " is missing from the backend "
                        + "classpath; it must ship with every backend build");
            }
            JsonNode root = new ObjectMapper().readTree(stream);
            String landscapeId = root.path("landscapeId").asText(null);
            var removed = new LinkedHashSet<String>();
            root.path("removedGoalIds").forEach(id -> removed.add(id.asText(null)));
            var successors = new LinkedHashMap<String, String>();
            root.path("deckSuccessors").fields().forEachRemaining(entry -> successors.put(entry.getKey(), entry.getValue().asText(null)));
            if (landscapeId == null || removed.size() != 35 || removed.contains(null) || successors.size() != 16
                    || !removed.containsAll(successors.keySet())
                    || successors.values().stream().anyMatch(next -> next == null || removed.contains(next))) {
                throw new IllegalStateException("The frozen recut record " + RESOURCE
                        + " must name 35 removed goals and a kept successor for each of its 16 removed decks");
            }
            return new Record(landscapeId, Set.copyOf(removed), Map.copyOf(successors));
        } catch (IOException invalid) {
            throw new IllegalStateException("Cannot read the frozen recut record " + RESOURCE, invalid);
        }
    }
}
