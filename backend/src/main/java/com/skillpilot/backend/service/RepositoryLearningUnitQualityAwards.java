package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Pattern;

/** Repository-mode reader of the separate central publication. A missing or malformed proof leaves the award open. */
final class RepositoryLearningUnitQualityAwards {
    private static final String FILE = "learning-unit-quality-status.json";
    private static final Path LOCATION = Path.of("docs", "qa-ci", "status", FILE);
    private static final List<String> COURSE_EVIDENCE = List.of("reviews/course-map/review.json",
            "reviews/units/runs.json", "reviews/understanding/review-index.json", "reviews/recall/decisions.json",
            "goal-visualization-qa.json");
    private static final Pattern SHA = Pattern.compile("sha256:[0-9a-f]{64}");
    private final ObjectMapper mapper;
    private final List<Path> statusPaths;
    private CheckedPublication checked;

    // Mutable development files and a fixed checkout can both be served in repository mode. A Unix
    // change timestamp detects same-size writes even if the previous modification time was restored.
    // On filesystems without such a timestamp, fall back to reading and hashing the actual bytes.
    private record Stamp(Path target, Object device, Object inode, FileTime changed) {
        static Stamp of(Path path) throws IOException {
            try {
                var target = path.toRealPath();
                var attributes = Files.readAttributes(target, "unix:dev,ino,ctime");
                return new Stamp(target, attributes.get("dev"), attributes.get("ino"), (FileTime) attributes.get("ctime"));
            } catch (UnsupportedOperationException | IllegalArgumentException unsupported) {
                return null;
            }
        }
    }

    private record CheckedPublication(Path publication, Map<Path, Stamp> inputs, Map<String, LearningUnitQualityAward> awards) {
        boolean isCurrent(Path selected) throws IOException {
            if (!publication.equals(selected)) return false;
            for (var entry : inputs.entrySet()) {
                if (!entry.getValue().equals(Stamp.of(entry.getKey()))) return false;
            }
            return true;
        }
    }

    RepositoryLearningUnitQualityAwards(ObjectMapper mapper, List<Path> statusPaths) {
        this.mapper = mapper;
        this.statusPaths = statusPaths;
    }

    String revision() {
        var revisions = new TreeMap<String, String>();
        load().forEach((id, row) -> revisions.put(id, row.evidenceSha256()));
        return LearningUnitQualityAward.digest(mapper.valueToTree(revisions), mapper);
    }

    synchronized Map<String, LearningUnitQualityAward> load() {
        var status = statusPaths.stream().map(p -> p.toAbsolutePath().normalize().resolveSibling(FILE))
                .filter(p -> p.endsWith(LOCATION) && Files.isDirectory(p.getParent())).findFirst().orElse(null);
        if (status == null || !Files.isRegularFile(status)) return Map.of();
        try {
            if (checked != null && checked.isCurrent(status)) return checked.awards();
            checked = null;
            var stamps = new HashMap<Path, Stamp>();
            stamps.put(status, Stamp.of(status));
            var root = status.getParent().getParent().getParent().getParent().toRealPath();
            var doc = mapper.reader().with(DeserializationFeature.FAIL_ON_READING_DUP_TREE_KEY,
                    DeserializationFeature.FAIL_ON_TRAILING_TOKENS).readTree(Files.readAllBytes(status));
            if (!doc.path("schemaVersion").isInt() || doc.path("schemaVersion").intValue() != 1
                    || !LearningUnitQualityAward.RULES.equals(doc.path("rulesVersion").textValue())
                    || !doc.path("courses").isArray()) return Map.of();
            var result = new HashMap<String, LearningUnitQualityAward>();
            var seen = new HashSet<String>();
            boolean completeRead = true;
            for (var entry : doc.path("courses")) {
                var id = entry.path("offeringId").textValue();
                if (id == null) continue;
                if (!seen.add(id)) {
                    result.remove(id);
                    continue;
                }
                if (!entry.path("awardedM8").asBoolean()) continue;
                var courseStamps = new HashMap<Path, Stamp>();
                try {
                    var award = read(root, id, entry, courseStamps);
                    if (award != null) {
                        result.put(id, award);
                        stamps.putAll(courseStamps);
                    } else {
                        completeRead = false;
                    }
                } catch (IOException | RuntimeException unreadableCourse) {
                    // Its missing input may reappear without the publication itself changing.
                    completeRead = false;
                }
            }
            var awards = Map.copyOf(result);
            if (completeRead && !stamps.containsValue(null)) {
                var fresh = new CheckedPublication(status, Map.copyOf(stamps), awards);
                if (!fresh.isCurrent(status)) return Map.of();
                checked = fresh;
            }
            return awards;
        } catch (IOException | RuntimeException exception) {
            return Map.of();
        }
    }

    private LearningUnitQualityAward read(Path root, String id, JsonNode row, Map<Path, Stamp> stamps) throws IOException {
        if (!(row instanceof ObjectNode object) || id.isBlank() || !id.equals(row.path("landscapeId").textValue())
                || !"standaloneCatalog".equals(row.path("mode").textValue())
                || !row.path("awardedM8").isBoolean() || !row.path("awardedM8").booleanValue()
                || !row.path("openUnitIds").isArray() || !row.path("openUnitIds").isEmpty()
                || !row.path("openConditions").isArray() || !row.path("openConditions").isEmpty()) return null;
        for (String name : List.of("contentSha256", "projectionSha256", "mapSha256", "baselineSha256", "evidenceSha256")) {
            if (!SHA.matcher(row.path(name).asText("")).matches()) return null;
        }
        var units = matchingIds(row, "unitIds", "expectedUnits", "acceptedUnits");
        var goals = matchingIds(row, "understandingGoalIds", "expectedGoals", "verifiedGoals");
        var exams = matchingIds(row, "assessmentIds", "assessments", "hardCheckReadyAssessments");
        if (units.isEmpty() || goals.isEmpty() || exams.isEmpty()) return null;
        ObjectNode signed = object.deepCopy();
        String evidence = signed.remove("evidenceSha256").textValue();
        var binding = mapper.createObjectNode().put("rulesVersion", LearningUnitQualityAward.RULES);
        binding.set("course", signed);
        if (!evidence.equals(LearningUnitQualityAward.digest(binding, mapper)) || !verifiedInputs(root, row, stamps)) return null;
        return new LearningUnitQualityAward(id, row.path("contentSha256").textValue(), row.path("projectionSha256").textValue(),
                row.path("baselineSha256").textValue(), evidence, units, goals, exams);
    }

    private List<String> matchingIds(JsonNode row, String name, String... counts) {
        var ids = row.path(name);
        if (!ids.isArray() || ids.isEmpty()) return List.of();
        for (String count : counts) {
            if (!row.path(count).isInt() || row.path(count).intValue() != ids.size()) return List.of();
        }
        var result = new ArrayList<String>();
        for (JsonNode node : ids) {
            String id = node.textValue();
            if (id == null || id.isBlank() || !result.isEmpty() && result.getLast().compareTo(id) >= 0) return List.of();
            result.add(id);
        }
        return List.copyOf(result);
    }

    private boolean verifiedInputs(Path root, JsonNode row, Map<Path, Stamp> stamps) throws IOException {
        var inputs = row.path("inputs");
        if (!inputs.isObject() || inputs.isEmpty()) return false;
        boolean catalogAndCourseEvidence = false;
        var entries = inputs.fields();
        while (entries.hasNext()) {
            var input = entries.next();
            String key = input.getKey();
            var relative = Path.of(key);
            if (key.isBlank() || key.contains("\\") || relative.isAbsolute()
                    || !relative.normalize().toString().replace(java.io.File.separatorChar, '/').equals(key)
                    || relative.startsWith("..") || relative.equals(LOCATION)) return false;
            var file = root.resolve(relative);
            stamps.put(file, Stamp.of(file));
            String expected = input.getValue().asText("");
            if (!SHA.matcher(expected).matches() || !Files.isRegularFile(file) || !file.toRealPath().startsWith(root)
                    || Files.size(file) == 0 || !expected.equals(digest(file))) return false;
            Path parent = relative.getParent();
            if (parent != null && relative.startsWith("curricula") && key.endsWith(".json")
                    && parent.endsWith("json") && parent.getParent() != null) {
                String course = parent.getParent().toString().replace(java.io.File.separatorChar, '/') + "/";
                if (COURSE_EVIDENCE.stream().anyMatch(name -> !inputs.has(course + name))) continue;
                JsonNode catalog = mapper.readTree(file.toFile());
                if (catalog.path("goals").isArray() && row.path("landscapeId").equals(catalog.path("landscapeId"))) {
                    var baseline = catalog.path("courseQualityProfile");
                    if (catalogAndCourseEvidence || !row.path("contentSha256").equals(baseline.path("contentSha256"))
                            || !row.path("baselineSha256").textValue().equals(LearningUnitQualityAward.baselineDigest(baseline, mapper))) return false;
                    catalogAndCourseEvidence = true;
                }
            }
        }
        return catalogAndCourseEvidence;
    }

    private static String digest(Path file) throws IOException {
        try {
            var sha = MessageDigest.getInstance("SHA-256");
            try (var in = new DigestInputStream(Files.newInputStream(file), sha)) {
                in.transferTo(java.io.OutputStream.nullOutputStream());
            }
            return "sha256:" + HexFormat.of().formatHex(sha.digest());
        } catch (NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }
}
