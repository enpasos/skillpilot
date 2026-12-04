package com.skillpilot.backend.service;

import com.skillpilot.backend.util.BundeslandCodeNormalizer;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * The view scope that a learner's stored Personal Curriculum requests for one subject: one rule for both backend readers,
 * the learner's projection ({@code LearnerService}) and the champion counts ({@code CurriculaService}). The Cockpit derives
 * the same scope from the same stored data ({@code deriveLearnerCompositionScope} in
 * {@code app/src/utils/compositionViewRuntime.ts}); both assert
 * {@code contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json}.
 *
 * <p>Decision of 4 December 2026, under the Product Owner's standing approval: in the upper stage and across both stages
 * a subject without a stored course profile is read as both courses ({@code GK+LK}), exactly like a stored {@code ALL}.
 * The lower stage has no course dimension, and without a stage no view matches, so neither gets the default. The stored
 * Personal Curriculum is read, never rewritten.
 */
final class PersonalCurriculumScope {
    static final String CANONICAL_GYMNASIUM_ROOT_ID = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String STAGE_SCOPE_SEK1_ID = "__skillpilot_stage_scope_sek1__";
    static final String STAGE_SCOPE_SEK2_ID = "__skillpilot_stage_scope_sek2__";
    static final String COMBINED_COURSE_PROFILE = "GK+LK";
    private static final Set<String> COURSE_PROFILES = Set.of("GK", "LK", COMBINED_COURSE_PROFILE);

    private PersonalCurriculumScope() {
    }

    /** The scope for one subject; empty when nothing stored narrows it (such a scope finds no view). */
    static Map<String, String> of(String landscapeId, Map<String, Map<String, Object>> config) {
        Map<String, Map<String, Object>> stored = config == null ? Map.of() : config;
        String rootFilterId = filterId(stored, CANONICAL_GYMNASIUM_ROOT_ID);
        String landscapeFilterId = filterId(stored, landscapeId);
        String jurisdiction = jurisdiction(rootFilterId, landscapeFilterId);
        String stage = stage(stored, landscapeId);
        String courseProfile = courseProfile(landscapeFilterId, stage);
        String durationModel = durationModel(
                value(stored, landscapeId, "durationModel"),
                value(stored, CANONICAL_GYMNASIUM_ROOT_ID, "durationModel"),
                rootFilterId,
                landscapeFilterId);
        if (jurisdiction == null && stage == null && courseProfile == null && durationModel == null) {
            return Collections.emptyMap();
        }
        Map<String, String> scope = new LinkedHashMap<>();
        scope.put("schoolForm", "Gymnasium");
        if (jurisdiction != null) scope.put("jurisdiction", jurisdiction);
        if (stage != null) scope.put("stage", stage);
        if (courseProfile != null) scope.put("courseProfile", courseProfile);
        if (durationModel != null) scope.put("durationModel", durationModel);
        return scope;
    }

    /**
     * The course profile of the scope: none in the lower stage; else the stored one ({@code ALL} reads as both); else
     * both in the upper stage and across both stages (4 December 2026); else, without a stage, none.
     */
    static String courseProfile(String landscapeFilterId, String stage) {
        if ("SekI".equals(stage)) return null;
        String normalized = normalizeFilterId(landscapeFilterId);
        if ("ALL".equals(normalized)) return COMBINED_COURSE_PROFILE;
        if (normalized != null && COURSE_PROFILES.contains(normalized)) return normalized;
        return "SekII".equals(stage) || "CrossStage".equals(stage) ? COMBINED_COURSE_PROFILE : null;
    }

    /** The stage: the root's, else the subject's, else the legacy stage flags. */
    static String stage(Map<String, Map<String, Object>> config, String landscapeId) {
        String explicitStage = stage(value(config, CANONICAL_GYMNASIUM_ROOT_ID, "stage"), value(config, landscapeId, "stage"));
        if (explicitStage != null) return explicitStage;
        Boolean sek1Selected = selectedFlag(config, STAGE_SCOPE_SEK1_ID);
        Boolean sek2Selected = selectedFlag(config, STAGE_SCOPE_SEK2_ID);
        if (Boolean.TRUE.equals(sek1Selected) && Boolean.TRUE.equals(sek2Selected)) return "CrossStage";
        if (Boolean.TRUE.equals(sek1Selected)) return "SekI";
        if (Boolean.TRUE.equals(sek2Selected)) return "SekII";
        return null;
    }

    /** The first candidate that names a stage, as {@code SekI}, {@code SekII} or {@code CrossStage}. */
    static String stage(String... candidates) {
        for (String candidate : candidates) {
            String normalized = normalizeFilterId(candidate);
            if ("SEKI".equals(normalized)) return "SekI";
            if ("SEKII".equals(normalized)) return "SekII";
            if ("CROSSSTAGE".equals(normalized)) return "CrossStage";
        }
        return null;
    }

    /** A stored {@code selected} flag, or null when the entry or the flag is absent. */
    static Boolean selectedFlag(Map<String, Map<String, Object>> config, String configId) {
        Map<String, Object> entry = config == null ? null : config.get(configId);
        if (entry == null || !entry.containsKey("selected")) return null;
        return entry.get("selected") instanceof Boolean selected ? selected : null;
    }

    /** A filter ID upper-cased, a Land as its {@code DE-XX} code, a duration alias as {@code G8} or {@code G9}. */
    static String normalizeFilterId(String filterId) {
        if (filterId == null || filterId.isBlank()) return null;
        String normalized = filterId.trim().toUpperCase(Locale.ROOT);
        String bundesland = BundeslandCodeNormalizer.normalize(normalized);
        if (bundesland != null) return bundesland;
        if ("DURATIONMODEL:G8".equals(normalized) || "DURATION-MODEL:G8".equals(normalized)) return "G8";
        if ("DURATIONMODEL:G9".equals(normalized) || "DURATION-MODEL:G9".equals(normalized)) return "G9";
        return normalized;
    }

    /** A duration model {@code G8} or {@code G9}, or null. */
    static String normalizeDurationModel(String value) {
        String normalized = normalizeFilterId(value);
        return "G8".equals(normalized) || "G9".equals(normalized) ? normalized : null;
    }

    private static String jurisdiction(String... candidates) {
        for (String candidate : candidates) {
            String jurisdiction = BundeslandCodeNormalizer.normalize(candidate);
            if (jurisdiction != null && !jurisdiction.isBlank()) return jurisdiction;
        }
        return null;
    }

    private static String durationModel(String... candidates) {
        for (String candidate : candidates) {
            String durationModel = normalizeDurationModel(candidate);
            if (durationModel != null) return durationModel;
        }
        return null;
    }

    private static String filterId(Map<String, Map<String, Object>> config, String landscapeId) {
        return value(config, landscapeId, "filterId");
    }

    private static String value(Map<String, Map<String, Object>> config, String landscapeId, String key) {
        Map<String, Object> entry = config == null || landscapeId == null ? null : config.get(landscapeId);
        return entry != null && entry.get(key) instanceof String text ? normalizeFilterId(text) : null;
    }
}
