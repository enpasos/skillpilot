package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.service.CurriculumQualitySnapshotProvider.CurriculumQualityEntry;
import com.skillpilot.backend.service.CurriculumQualitySnapshotProvider.CurriculumQualitySnapshot;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Loads the authoring-repository QA status for repository-backed curriculum runtime mode. */
@Component
@ConditionalOnProperty(
        prefix = "skillpilot.curriculum",
        name = "source",
        havingValue = "repository",
        matchIfMissing = true)
public final class RepositoryCurriculumQualitySnapshotProvider implements CurriculumQualitySnapshotProvider {

    private static final Logger log = LoggerFactory.getLogger(RepositoryCurriculumQualitySnapshotProvider.class);
    private static final String CANONICAL_GYMNASIUM_OVERVIEW_FRAMEWORK_ID = "canonical-gymnasium-overview";
    private static final String CANONICAL_GYMNASIUM_FRAMEWORK_PREFIX = "canonical-gymnasium";
    /**
     * The rules version written by {@code app/scripts/generateCurriculumQualityStatus.ts}. A status of
     * any other version is not read as current: its M7 entries and trial findings are dropped.
     */
    static final String CURRENT_RULES_VERSION = "curriculum-quality-v6";
    private static final List<Path> DEFAULT_STATUS_PATHS = List.of(
            Path.of("docs", "qa-ci", "status", "curriculum-quality-status.json"),
            Path.of("..", "docs", "qa-ci", "status", "curriculum-quality-status.json"));

    private static final Set<String> SCHOOL_COURSES = Set.of("seki", "gk", "lk");
    private static final Set<String> COURSE_LEVELS = Set.of("M8", "M9");

    private final ObjectMapper objectMapper;
    private final List<Path> statusPaths;
    private final RepositoryLearningUnitQualityAwards courseAwards;
    private final RepositoryBuildingBlockProgress buildingBlocks;

    @Autowired
    public RepositoryCurriculumQualitySnapshotProvider(ObjectMapper objectMapper) {
        this(objectMapper, DEFAULT_STATUS_PATHS);
    }

    RepositoryCurriculumQualitySnapshotProvider(ObjectMapper objectMapper, List<Path> statusPaths) {
        this.objectMapper = objectMapper;
        this.statusPaths = List.copyOf(statusPaths);
        this.courseAwards = new RepositoryLearningUnitQualityAwards(objectMapper, this.statusPaths);
        this.buildingBlocks = new RepositoryBuildingBlockProgress(objectMapper, this.statusPaths);
    }

    @Override
    public String revision() {
        try {
            Path path = statusPaths.stream().filter(Files::isRegularFile).findFirst().orElse(null);
            String schoolRevision = path == null ? "missing" : path.toAbsolutePath() + ":"
                    + Files.getLastModifiedTime(path).toMillis() + ":" + Files.size(path);
            return schoolRevision + ":" + courseAwards.revision() + ":" + buildingBlocks.revision();
        } catch (Exception exception) {
            return "unavailable";
        }
    }

    @Override
    public CurriculumQualitySnapshot load() {
        var schools = loadSchools();
        return new CurriculumQualitySnapshot(schools.byLandscapeId(), schools.canonicalSubjects(), courseAwards.load(),
                buildingBlocks.load());
    }

    private CurriculumQualitySnapshot loadSchools() {
        Path statusPath = statusPaths.stream()
                .filter(Files::isRegularFile)
                .findFirst()
                .orElse(null);
        if (statusPath == null) {
            return CurriculumQualitySnapshot.empty();
        }

        try {
            JsonNode root = objectMapper.readTree(statusPath.toFile());
            boolean currentRules = root.path("schemaVersion").isIntegralNumber()
                    && root.path("schemaVersion").intValue() == 1
                    && CURRENT_RULES_VERSION.equals(text(root, "rulesVersion"));
            JsonNode curricula = root.path("curricula");
            if (!curricula.isArray()) {
                return CurriculumQualitySnapshot.empty();
            }

            Map<String, CurriculumQualityEntry> byLandscapeId = new LinkedHashMap<>();
            Map<String, CurriculumQualityEntry> canonicalSubjects = new LinkedHashMap<>();
            for (JsonNode curriculum : curricula) {
                String landscapeId = text(curriculum, "landscapeId");
                String subject = text(curriculum, "subject");
                String maturity = text(curriculum, "maturity");
                if (landscapeId == null || subject == null || maturity == null
                        || !Set.of("M0", "M1", "M2", "M3", "M4", "M5", "M6", "M7").contains(maturity)
                        || ("M7".equals(maturity) && !currentRules)) {
                    continue;
                }

                CurriculumQualityEntry entry = new CurriculumQualityEntry(
                        landscapeId,
                        subject,
                        maturity,
                        curriculum.path("goals").asLong(0),
                        curriculum.path("atomicGoals").asLong(0),
                        countRuleStatus(curriculum, "warn"),
                        countRuleStatus(curriculum, "fail"),
                        curriculum.path("humanTrialBlockingFindings").asInt(0),
                        countTrialBlockingRuleFailures(curriculum),
                        currentRules && curriculum.path("humanTrialBlockingFindings").isIntegralNumber()
                                && curriculum.path("humanTrialBlockingFindings").canConvertToInt()
                                && curriculum.path("humanTrialBlockingFindings").intValue() >= 0,
                        currentRules ? courseLevels(curriculum, maturity) : Map.of());
                byLandscapeId.put(landscapeId, entry);

                String frameworkId = text(curriculum, "frameworkId");
                if (frameworkId != null
                        && frameworkId.startsWith(CANONICAL_GYMNASIUM_FRAMEWORK_PREFIX)
                        && !CANONICAL_GYMNASIUM_OVERVIEW_FRAMEWORK_ID.equals(frameworkId)) {
                    canonicalSubjects.put(normalizeSubject(subject), entry);
                }
            }

            return new CurriculumQualitySnapshot(
                    Collections.unmodifiableMap(byLandscapeId),
                    Collections.unmodifiableMap(canonicalSubjects));
        } catch (Exception e) {
            log.warn("Failed to load curriculum quality status from {}", statusPath, e);
            return CurriculumQualitySnapshot.empty();
        }
    }

    /**
     * The level of each course of a school subject. A course starts from the level of its subject. Only a subject on M7
     * has courses on M8 "The map stands" or M9 "The learning holds".
     */
    private Map<String, String> courseLevels(JsonNode curriculum, String maturity) {
        Map<String, String> result = new LinkedHashMap<>();
        for (JsonNode row : curriculum.path("courses")) {
            String course = text(row, "course");
            String level = text(row, "level");
            if (course == null || !SCHOOL_COURSES.contains(course) || level == null
                    || !(level.equals(maturity) || "M7".equals(maturity) && COURSE_LEVELS.contains(level))) {
                return Map.of();
            }
            result.put(course, level);
        }
        return Collections.unmodifiableMap(result);
    }

    private int countTrialBlockingRuleFailures(JsonNode curriculum) {
        int result = 0;
        java.util.List<JsonNode> ruleSets = new java.util.ArrayList<>();
        ruleSets.add(curriculum.path("rules"));
        curriculum.path("scopes").forEach(scope -> ruleSets.add(scope.path("rules")));
        for (JsonNode rules : ruleSets) {
            for (JsonNode rule : rules) {
                // Incomplete or stale deep-QA reviews do not make M7 a prerequisite for practical trials.
                if ("fail".equals(text(rule, "status")) && !"CQR-303".equals(text(rule, "id"))) result++;
            }
        }
        return result;
    }

    private int countRuleStatus(JsonNode curriculum, String status) {
        int count = countRuleStatusInArray(curriculum.path("rules"), status);
        JsonNode scopes = curriculum.path("scopes");
        if (scopes.isArray()) {
            for (JsonNode scope : scopes) {
                count += countRuleStatusInArray(scope.path("rules"), status);
            }
        }
        return count;
    }

    private int countRuleStatusInArray(JsonNode rules, String status) {
        if (!rules.isArray()) {
            return 0;
        }
        int count = 0;
        for (JsonNode rule : rules) {
            if (status.equals(text(rule, "status"))) {
                count++;
            }
        }
        return count;
    }

    private String text(JsonNode node, String fieldName) {
        JsonNode value = node.path(fieldName);
        if (!value.isTextual()) {
            return null;
        }
        String text = value.asText().trim();
        return text.isEmpty() ? null : text;
    }

    private String normalizeSubject(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }
}
