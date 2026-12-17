package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.SkillpilotApplication;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.util.List;
import java.util.function.Consumer;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class RepositoryLearningUnitQualityAwardsTest {
    @TempDir Path repo;
    private final ObjectMapper mapper = new SkillpilotApplication().objectMapper();
    private RepositoryCurriculumQualitySnapshotProvider provider;
    private ObjectNode row;
    private SkillLandscape landscape;
    private CourseQualityProfileService service;
    private Path publication;
    private Path input;

    @BeforeEach
    void preparePublication() throws Exception {
        var dir = Files.createDirectories(repo.resolve("docs/qa-ci/status"));
        publication = dir.resolve("learning-unit-quality-status.json");
        provider = new RepositoryCurriculumQualitySnapshotProvider(mapper, List.of(dir.resolve("curriculum-quality-status.json")));
        service = new CourseQualityProfileService(mapper, mock(ChampionPracticeFingerprint.class), mock(DeckResourceService.class),
                mock(LandscapeService.class));
        String raw = """
                {"landscapeId":"course","learningUnitCoverage":"complete","goals":[
                  {"id":"unit","type":"cluster","contains":["goal","exam"],"learningUnit":{"kind":"study"}},
                  {"id":"goal","type":"atomic","semanticKind":"curricularAtomic"},
                  {"id":"exam","type":"atomic","semanticKind":"assessment"}]}
                """;
        landscape = mapper.readValue(raw, SkillLandscape.class);
        ObjectNode profile = mapper.createObjectNode().put("schemaVersion", 1).put("profileId", "unit-course-v1")
                .put("scope", "full").put("contentSha256", service.contentSha256(landscape));
        var levels = profile.putArray("levels");
        for (int i = 1; i <= 8; i++) levels.addObject().put("level", "M" + i).put("status", i < 8 ? "verified" : "planned")
                .putArray("evidence").add("https://example.test/course-review");
        landscape.setCourseQualityProfile(profile);
        row = mapper.createObjectNode().put("landscapeId", "course").put("offeringId", "course")
                .put("mode", "standaloneCatalog").put("awardedM8", true)
                .put("contentSha256", profile.path("contentSha256").textValue())
                .put("baselineSha256", LearningUnitQualityAward.baselineDigest(profile, mapper))
                .put("projectionSha256", LearningUnitQualityAward.projectionDigest(landscape, mapper))
                .put("mapSha256", "sha256:" + "1".repeat(64));
        for (String key : List.of("expectedUnits", "acceptedUnits", "expectedGoals", "verifiedGoals", "assessments",
                "hardCheckReadyAssessments")) row.put(key, 1);
        row.putArray("unitIds").add("unit");
        row.putArray("assessmentIds").add("exam");
        row.putArray("understandingGoalIds").add("goal");
        row.putArray("openUnitIds");
        row.putArray("openConditions");
        ObjectNode catalog = (ObjectNode) mapper.readTree(raw);
        catalog.set("courseQualityProfile", profile.deepCopy());
        var inputs = row.putObject("inputs");
        for (String name : List.of("json/course.json", "json/deck.json", "reviews/course-map/review.json", "reviews/units/runs.json",
                "reviews/understanding/review-index.json", "reviews/recall/decisions.json",
                "goal-visualization-qa.json")) {
            String key = "curricula/test/" + name;
            Path file = repo.resolve(key);
            Files.createDirectories(file.getParent());
            String content = switch (name) {
                case "json/course.json" -> mapper.writeValueAsString(catalog);
                case "json/deck.json" -> "{\"landscapeId\":\"course\",\"cards\":[]}";
                default -> "{\"review\":\"A\"}";
            };
            Files.writeString(file, content);
            inputs.put(key, "sha256:" + ChampionPracticeFingerprint.digest(content));
        }
        input = repo.resolve("curricula/test/reviews/units/runs.json");
    }

    private ObjectNode document(ObjectNode entry) {
        var doc = mapper.createObjectNode().put("schemaVersion", 1).put("rulesVersion", LearningUnitQualityAward.RULES);
        doc.putArray("courses").add(entry);
        return doc;
    }

    private void publish(ObjectNode entry) throws Exception {
        entry.remove("evidenceSha256");
        var signed = mapper.createObjectNode().put("rulesVersion", LearningUnitQualityAward.RULES);
        signed.set("course", entry.deepCopy());
        entry.put("evidenceSha256", LearningUnitQualityAward.digest(signed, mapper));
        mapper.writeValue(publication.toFile(), document(entry));
    }

    private String publicStage() {
        return service.project(landscape, provider.load().standaloneOfferings().get("course")).highestVerifiedLevel();
    }

    @Test
    void authenticBytesOfferAndAuthorBaselineAreRequiredEvenAtSameSizeAndTimestamp() throws Exception {
        assertThat(publicStage()).isEqualTo("M7");
        publish(row);
        var projected = service.project(landscape, provider.load().standaloneOfferings().get("course"));
        assertThat(projected.highestVerifiedLevel()).isEqualTo("M8");
        assertThat(projected.levels().getLast().evidence()).containsExactly(LearningUnitQualityAward.EVIDENCE_URL);
        assertThat(projected.centralAward().offeringId()).isEqualTo("course");
        String revision = provider.revision();
        assertThat(new PackageCurriculumQualitySnapshotProvider().load().standaloneOfferings()).isEmpty();
        FileTime time = Files.getLastModifiedTime(input);
        Files.writeString(input, "{\"review\":\"B\"}");
        Files.setLastModifiedTime(input, time);
        assertThat(provider.revision()).isNotEqualTo(revision);
        assertThat(publicStage()).isEqualTo("M7");
        Files.writeString(input, "{\"review\":\"A\"}");
        Files.setLastModifiedTime(input, time);
        assertThat(publicStage()).isEqualTo("M8");
        ((ObjectNode) landscape.getCourseQualityProfile().path("levels").get(5)).putArray("evidence")
                .add("https://example.test/replacement");
        assertThat(publicStage()).isEqualTo("M7");
        ((ObjectNode) landscape.getCourseQualityProfile().path("levels").get(6)).put("status", "partial");
        assertThat(publicStage()).isEqualTo("M6");
        ((ObjectNode) landscape.getCourseQualityProfile().path("levels").get(7)).put("status", "verified");
        assertThat(service.project(landscape, provider.load().standaloneOfferings().get("course"))).isNull();
    }

    @Test
    void repackingIncompleteOrForeignClaimsCannotChangeThePublicStage() throws Exception {
        var mutations = List.<Consumer<ObjectNode>>of(
                r -> r.put("offeringId", "course:BE:GK"),
                r -> r.put("mode", "repositorySchoolOffering"),
                r -> r.put("awardedM8", "true"),
                r -> r.put("acceptedUnits", 0), r -> r.put("verifiedGoals", 0), r -> r.put("hardCheckReadyAssessments", 0),
                r -> r.putArray("openUnitIds").add("unit"), r -> r.putArray("openConditions").add("whole"),
                r -> r.remove("openConditions"), r -> r.put("mapSha256", "unbound"), r -> r.putArray("unitIds").add("unit").add("unit"),
                r -> r.putArray("assessmentIds").add("other"), r -> r.putArray("understandingGoalIds").add("other"),
                r -> r.put("projectionSha256", r.path("contentSha256").asText()),
                r -> r.put("contentSha256", r.path("projectionSha256").asText()),
                r -> r.put("baselineSha256", r.path("projectionSha256").asText()),
                r -> r.putObject("inputs"),
                r -> ((ObjectNode) r.get("inputs")).remove("curricula/test/reviews/course-map/review.json"),
                r -> ((ObjectNode) r.get("inputs")).put("../outside", r.path("contentSha256").asText()));
        for (var mutation : mutations) {
            var modified = row.deepCopy();
            mutation.accept(modified);
            publish(modified);
            assertThat(publicStage()).as("Modified result: %s", modified).isEqualTo("M7");
        }
        publish(row);
        var independent = document(row);
        independent.withArray("courses").add(row.deepCopy().put("offeringId", "another").put("landscapeId", "another"));
        mapper.writeValue(publication.toFile(), independent);
        assertThat(publicStage()).isEqualTo("M8");
        assertThat(provider.load().standaloneOfferings()).doesNotContainKey("another");
        var repeated = document(row);
        repeated.withArray("courses").add(row);
        mapper.writeValue(publication.toFile(), repeated);
        assertThat(publicStage()).isEqualTo("M7");
        mapper.writeValue(publication.toFile(), document(row).put("rulesVersion", "other"));
        assertThat(publicStage()).isEqualTo("M7");
        row.put("evidenceSha256", row.path("contentSha256").textValue());
        mapper.writeValue(publication.toFile(), document(row));
        assertThat(publicStage()).isEqualTo("M7");
    }
}
