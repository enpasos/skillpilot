package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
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
 * A backend without it is broken: every lookup then fails with a message that names the missing resource.
 */
public final class StoredUnitIds {
    static final String RESOURCE = "/declared-course-units/computed-unit-ids-2026-12-01.json";
    private static volatile Table table;

    private record Table(Map<String, String> clusterByComputedId, Map<String, String> computedScopeByCluster) {
    }

    private StoredUnitIds() {
    }

    /** The cluster ID for a computed unit ID of the table, every other ID unchanged; null stays null. */
    public static String translate(String id) {
        return id == null ? null : loaded().clusterByComputedId().getOrDefault(id, id);
    }

    /**
     * The card scope a unit had before 1 December 2026: the computed card-scope ID of the table for a cluster of the
     * Linear Algebra course, every other ID unchanged. Only the card step's offer key reads it, so that an offer the
     * learner declined before the change is not repeated at the same goal boundary.
     */
    public static String legacyScopeId(String clusterId) {
        return clusterId == null ? null : loaded().computedScopeByCluster().getOrDefault(clusterId, clusterId);
    }

    /** The table: computed focus or card-scope ID to cluster ID. */
    static Map<String, String> table() {
        return loaded().clusterByComputedId();
    }

    private static Table loaded() {
        Table loaded = table;
        if (loaded == null) {
            synchronized (StoredUnitIds.class) {
                loaded = table;
                if (loaded == null) {
                    loaded = load();
                    table = loaded;
                }
            }
        }
        return loaded;
    }

    private static Table load() {
        try (InputStream stream = StoredUnitIds.class.getResourceAsStream(RESOURCE)) {
            if (stream == null) {
                throw new IllegalStateException("The frozen unit ID table " + RESOURCE + " is missing from the backend "
                        + "classpath; it must ship with every backend build (docs/dev/course-units-on-clusters-concept-"
                        + "2026-12-01.md, section 4)");
            }
            JsonNode rows = new ObjectMapper().readTree(stream).path("rows");
            var clusters = new LinkedHashMap<String, String>();
            var scopes = new LinkedHashMap<String, String>();
            for (JsonNode row : rows) {
                String computed = row.path("computedId").asText(null), cluster = row.path("clusterId").asText(null);
                String kind = row.path("kind").asText(null);
                if (computed == null || cluster == null || !("focus".equals(kind) || "scope".equals(kind))
                        || clusters.putIfAbsent(computed, cluster) != null
                        || ("scope".equals(kind) && scopes.putIfAbsent(cluster, computed) != null)) {
                    throw new IllegalStateException("Malformed row in the frozen unit ID table " + RESOURCE + ": " + row);
                }
            }
            if (clusters.size() != 42 || scopes.size() != 21) {
                throw new IllegalStateException("The frozen unit ID table " + RESOURCE + " must hold 42 rows for 21 units");
            }
            return new Table(Map.copyOf(clusters), Map.copyOf(scopes));
        } catch (IOException invalid) {
            throw new IllegalStateException("Cannot read the frozen unit ID table " + RESOURCE, invalid);
        }
    }
}
