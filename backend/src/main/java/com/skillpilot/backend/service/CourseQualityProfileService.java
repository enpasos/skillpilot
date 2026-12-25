package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.api.CourseQualityProfile;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.service.CurriculumQualitySnapshotProvider.BuildingBlockQuality;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.WeakHashMap;
import org.springframework.stereotype.Service;

/** Projects the served author profile and, separately, any centrally verified standalone offering. */
@Service
public class CourseQualityProfileService {
    private final ObjectMapper mapper;
    private final ChampionPracticeFingerprint fingerprints;
    private final DeckResourceService decks;
    private final LandscapeService landscapes;
    private final Map<SkillLandscape, CourseQualityProfile> fixedProfiles =
            Collections.synchronizedMap(new WeakHashMap<>());

    public CourseQualityProfileService(ObjectMapper mapper, ChampionPracticeFingerprint fingerprints,
            DeckResourceService decks, LandscapeService landscapes) {
        this.mapper = mapper;
        this.fingerprints = fingerprints;
        this.decks = decks;
        this.landscapes = landscapes;
    }

    public CourseQualityProfile project(SkillLandscape landscape) {
        if (landscape == null || landscape.getCourseQualityProfile() == null) return null;
        boolean fixed = landscapes.runtimeGenerationFixed() && decks.runtimeGenerationFixed();
        if (fixed && fixedProfiles.containsKey(landscape)) return fixedProfiles.get(landscape);
        CourseQualityProfile result = read(landscape);
        if (fixed && result != null) fixedProfiles.put(landscape, result);
        return result;
    }

    /** Adds the centrally awarded M8 and, on top of it, what the building blocks of the course have reached of M9. */
    public CourseQualityProfile project(SkillLandscape landscape, LearningUnitQualityAward award,
            BuildingBlockQuality blocks) {
        var authored = project(landscape);
        if (award == null || authored == null || !"M7".equals(authored.highestVerifiedLevel())
                || !"full".equals(authored.scope()) || !"current".equals(authored.bindingStatus())
                || !award.matches(landscape, mapper)) return authored;
        var levels = new ArrayList<>(authored.levels());
        levels.set(7, new CourseQualityProfile.Level("M8", "verified", List.of(LearningUnitQualityAward.EVIDENCE_URL)));
        boolean whole = blocks != null && blocks.wholeCourse();
        if (blocks != null && blocks.progress().awardedBlocks() > 0) {
            levels.set(8, new CourseQualityProfile.Level("M9", whole ? "verified" : "partial",
                    List.of(RepositoryBuildingBlockProgress.EVIDENCE_URL)));
        }
        return new CourseQualityProfile(authored.profileId(), authored.scope(), authored.bindingStatus(),
                whole ? "M9" : "M8", List.copyOf(levels), award.publicEvidence(), blocks == null ? null : blocks.progress());
    }

    private CourseQualityProfile read(SkillLandscape landscape) {
        JsonNode profile = landscape.getCourseQualityProfile();
        if (!profile.path("schemaVersion").isIntegralNumber() || profile.path("schemaVersion").intValue() != 1
                || !"unit-course-v1".equals(profile.path("profileId").asText())
                || !Set.of("full", "partial").contains(profile.path("scope").asText())
                || !profile.path("levels").isArray() || profile.path("levels").size() != 8) return null;
        String expected = profile.path("contentSha256").asText();
        String actual = expected.matches("sha256:[a-f0-9]{64}") ? contentSha256(landscape) : null;
        String binding = actual == null ? "unavailable" : expected.equals(actual) ? "current" : "stale";
        boolean full = "full".equals(profile.path("scope").asText())
                && "complete".equals(landscape.getLearningUnitCoverage());
        List<CourseQualityProfile.Level> levels = new ArrayList<>();
        String highest = null;
        boolean contiguous = full && "current".equals(binding);
        for (int i = 1; i <= 8; i++) {
            JsonNode level = profile.path("levels").get(i - 1);
            String status = level.path("status").asText();
            if (!("M" + i).equals(level.path("level").asText())
                    || !Set.of("verified", "partial", "not_evidenced", "planned").contains(status)
                    || !level.path("evidence").isArray()
                    || (i == 8 && !"planned".equals(status))) return null;
            List<String> evidence = new ArrayList<>();
            for (JsonNode reference : level.path("evidence")) {
                if (!reference.isTextual() || !reference.asText().matches("https://[^\\s]+")) return null;
                evidence.add(reference.asText());
            }
            if (!"current".equals(binding) && !"planned".equals(status)) status = "not_evidenced";
            if ("verified".equals(status) && evidence.isEmpty()) status = "not_evidenced";
            if ("verified".equals(status) && !full) status = "partial";
            contiguous &= "verified".equals(status);
            if (contiguous) highest = "M" + i;
            levels.add(new CourseQualityProfile.Level("M" + i, status, List.copyOf(evidence)));
        }
        // M9 is never claimed by the course itself; it comes from the central report of its building blocks.
        levels.add(new CourseQualityProfile.Level("M9", "planned", List.of()));
        return new CourseQualityProfile("unit-course-v1", full ? "full" : "partial", binding, highest,
                List.copyOf(levels));
    }

    /**
     * Binds the typed edition actually served, its full unit structure, both card editions and local
     * illustration bytes. Uses the existing runtime resource services in either source mode. Missing
     * resources never yield a binding. Only fixed generations are cached; development reads stay live.
     */
    public String contentSha256(SkillLandscape landscape) {
        try {
            ObjectNode definition = mapper.valueToTree(landscape);
            definition.remove(List.of("$schema", "schema", "landscapeFormatVersion", "personalCurriculumProjection",
                    "courseQualityProfile"));
            Map<String, Object> content = new TreeMap<>();
            content.put("definition", definition);
            Map<String, String> materials = new TreeMap<>();
            for (var goal : landscape.getGoals()) {
                if (goal.getResourceLinks() != null) for (var link : goal.getResourceLinks()) {
                    for (String field : List.of("url", "urlEn")) {
                        if (link.get(field) instanceof String url && url.startsWith("/assets/")) {
                            if (url.contains("..") || url.contains("\\")) return null;
                            materials.put(url, fingerprints.assetDigest(url));
                        }
                    }
                }
                if (goal.getExtendedData() != null) for (String field : List.of("vocabularySource", "vocabularySourceEn")) {
                    if (goal.getExtendedData().get(field) instanceof String source && !source.isBlank()) {
                        var resource = decks.resolveDeckResource(goal.getId(), source);
                        if (resource == null || !resource.exists()) return null;
                        try (var input = resource.getInputStream()) {
                            materials.put(goal.getId() + ":" + field,
                                    HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(input.readAllBytes())));
                        }
                    }
                }
            }
            content.put("materials", materials);
            return "sha256:" + ChampionPracticeFingerprint.digest(mapper.writeValueAsString(sorted(mapper.valueToTree(content))));
        } catch (Exception exception) {
            return null;
        }
    }

    private Object sorted(JsonNode node) {
        if (node.isObject()) {
            Map<String, Object> result = new TreeMap<>();
            node.fields().forEachRemaining(field -> result.put(field.getKey(), sorted(field.getValue())));
            return result;
        }
        if (node.isArray()) {
            List<Object> result = new ArrayList<>();
            node.forEach(value -> result.add(sorted(value)));
            return result;
        }
        return mapper.convertValue(node, Object.class);
    }
}
