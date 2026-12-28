package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.BuildingBlockProgress;
import com.skillpilot.backend.service.CurriculumQualitySnapshotProvider.BuildingBlockQuality;
import com.skillpilot.backend.service.RepositoryLearningUnitQualityAwards.Stamp;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/**
 * Reads the two central M9 reports: the building blocks of the courses with a quality profile of their own and those
 * of the school subjects. CI refuses an outdated report, so its counts are shown as published. M9 of a whole course
 * additionally names the proof of its own M8 it was computed from; with any other one the course keeps M8.
 */
final class RepositoryBuildingBlockProgress {
    static final String RULES = "building-block-quality-v2";
    static final String EVIDENCE_URL =
            "https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/building-block-quality-status.json";
    private static final String COURSES = "building-block-quality-status.json";
    private static final String SCHOOL = "school-building-block-quality-status.json";
    private static final String COURSE_MAPS = "learning-unit-quality-status.json";

    private final ObjectMapper mapper;
    private final List<Path> statusPaths;
    private Map<String, Stamp> readFrom;
    private Map<String, BuildingBlockQuality> read = Map.of();

    RepositoryBuildingBlockProgress(ObjectMapper mapper, List<Path> statusPaths) {
        this.mapper = mapper;
        this.statusPaths = statusPaths;
    }

    String revision() {
        return ChampionPracticeFingerprint.digest(new TreeMap<>(load()).toString());
    }

    synchronized Map<String, BuildingBlockQuality> load() {
        var current = stamps();
        if (current == null || !current.equals(readFrom)) {
            var result = new HashMap<String, BuildingBlockQuality>();
            readReport(SCHOOL, result);
            readReport(COURSES, result);
            read = Map.copyOf(result);
            readFrom = current;
        }
        return read;
    }

    private void readReport(String name, Map<String, BuildingBlockQuality> result) {
        Path file = file(name);
        if (file == null) return;
        try {
            JsonNode report = mapper.readTree(Files.readAllBytes(file));
            if (report.path("schemaVersion").asInt() != 1 || !RULES.equals(report.path("rulesVersion").textValue())) return;
            for (JsonNode row : report.path("courses")) {
                String id = row.path("landscapeId").textValue();
                JsonNode blocks = row.path("buildingBlocks");
                int awarded = 0;
                for (JsonNode block : blocks) if (block.path("awardedM9").asBoolean()) awarded++;
                if (id == null || blocks.isEmpty() || row.path("blocks").asInt() != blocks.size()
                        || row.path("awardedBlocks").asInt(-1) != awarded) continue;
                boolean whole = row.path("awardedM9").asBoolean() && awarded == blocks.size()
                        && row.path("walk").path("met").asBoolean() && computedFromCurrentMap(row);
                result.put(id, new BuildingBlockQuality(new BuildingBlockProgress(blocks.size(), awarded), whole, courses(row)));
            }
        } catch (IOException | RuntimeException unreadable) {
            // A missing or malformed report leaves the count open, as a missing award leaves M8 open.
        }
    }

    private static Map<String, BuildingBlockProgress> courses(JsonNode row) {
        var result = new LinkedHashMap<String, BuildingBlockProgress>();
        for (JsonNode course : row.path("wholeCourses")) {
            int blocks = course.path("blocks").asInt(), awarded = course.path("awardedBlocks").asInt(-1);
            if (blocks > 0 && awarded >= 0 && awarded <= blocks) {
                result.put(course.path("course").asText(), new BuildingBlockProgress(blocks, awarded));
            }
        }
        return Collections.unmodifiableMap(result);
    }

    /** Only the row of this course counts: that publication also carries other courses and school subjects. */
    private boolean computedFromCurrentMap(JsonNode row) throws IOException {
        Path maps = file(COURSE_MAPS);
        String proof = row.path("mapEvidenceSha256").textValue();
        if (maps == null || proof == null) return false;
        for (JsonNode map : mapper.readTree(Files.readAllBytes(maps)).path("courses")) {
            if (row.path("landscapeId").equals(map.path("landscapeId"))) return proof.equals(map.path("evidenceSha256").textValue());
        }
        return false;
    }

    private Path file(String name) {
        return statusPaths.stream().map(path -> path.toAbsolutePath().normalize().resolveSibling(name))
                .filter(Files::isRegularFile).findFirst().orElse(null);
    }

    /** Null where the file system knows no change time: then every call reads again. */
    private Map<String, Stamp> stamps() {
        var result = new HashMap<String, Stamp>();
        for (String name : List.of(COURSES, SCHOOL, COURSE_MAPS)) {
            Path file = file(name);
            if (file == null) continue;
            try {
                var stamp = Stamp.of(file);
                if (stamp == null) return null;
                result.put(name, stamp);
            } catch (IOException gone) {
                return null;
            }
        }
        return result;
    }
}
