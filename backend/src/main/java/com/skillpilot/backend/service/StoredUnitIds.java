package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * The frozen translation of stored unit IDs (Product Owner, 1 December 2026;
 * docs/dev/course-units-on-clusters-concept-2026-12-01.md, section 4). From 27 November to 1 December 2026 the
 * backend gave each of the 21 learning units of the Linear Algebra course two computed IDs, one for the focus
 * and one for the card scope. Since then the unit's catalog cluster is its only ID. Stored foci, plan blocks,
 * the parked unit entry, issued card checks and learner backups can still hold a computed ID, so every reader of
 * a stored unit ID translates it through this table, and only cluster IDs are written. The table
 * ({@code declared-course-units/computed-unit-ids-2026-12-01.json}, 42 rows) has no expiry date and never changes.
 */
public final class StoredUnitIds {
    static final String RESOURCE = "/declared-course-units/computed-unit-ids-2026-12-01.json";
    private static final Map<String, String> CLUSTER_BY_COMPUTED_ID = load();

    private StoredUnitIds() {
    }

    /** The cluster ID for a computed unit ID of the table, every other ID unchanged; null stays null. */
    public static String translate(String id) {
        return id == null ? null : CLUSTER_BY_COMPUTED_ID.getOrDefault(id, id);
    }

    /** The table: computed focus or card-scope ID to cluster ID. */
    static Map<String, String> table() {
        return CLUSTER_BY_COMPUTED_ID;
    }

    private static Map<String, String> load() {
        try (InputStream stream = StoredUnitIds.class.getResourceAsStream(RESOURCE)) {
            if (stream == null) throw new IllegalStateException("Missing " + RESOURCE);
            JsonNode rows = new ObjectMapper().readTree(stream).path("rows");
            var result = new LinkedHashMap<String, String>();
            for (JsonNode row : rows) {
                String computed = row.path("computedId").asText(null), cluster = row.path("clusterId").asText(null);
                if (computed == null || cluster == null || result.putIfAbsent(computed, cluster) != null) {
                    throw new IllegalStateException("Malformed row in " + RESOURCE + ": " + row);
                }
            }
            return Map.copyOf(result);
        } catch (IOException invalid) {
            throw new UncheckedIOException("Cannot read " + RESOURCE, invalid);
        }
    }
}
