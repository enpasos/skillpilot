package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.SkillpilotApplication;
import com.skillpilot.backend.api.BuildingBlockProgress;
import com.skillpilot.backend.api.CourseQualityProfile;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.util.List;
import java.util.Map;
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

    private CourseQualityProfile publicProfile() {
        var snapshot = provider.load();
        return service.project(landscape, snapshot.standaloneOfferings().get("course"), snapshot.buildingBlocks().get("course"));
    }

    private String publicStage() {
        return publicProfile().highestVerifiedLevel();
    }

    /** The central M9 report of a course with {@code blocks} building blocks, computed from its own published M8. */
    private ObjectNode learningReport(String landscapeId, int blocks, int awarded) throws Exception {
        var report = mapper.createObjectNode().put("landscapeId", landscapeId).put("awardedM8", true)
                .put("awardedM9", awarded == blocks).put("blocks", blocks).put("awardedBlocks", awarded);
        report.putObject("walk").put("met", true);
        var rows = report.putArray("buildingBlocks");
        for (int i = 0; i < blocks; i++) rows.addObject().put("unitId", "unit-" + i).put("awardedM9", i < awarded);
        report.put("mapEvidenceSha256", row.path("evidenceSha256").textValue());
        return report;
    }

    private void publishLearning(String name, ObjectNode... reports) throws Exception {
        var document = mapper.createObjectNode().put("schemaVersion", 1).put("rulesVersion", RepositoryBuildingBlockProgress.RULES);
        var courses = document.putArray("courses");
        for (var report : reports) courses.add(report);
        mapper.writeValue(publication.resolveSibling(name).toFile(), document);
    }

    @Test
    void authenticBytesOfferAndAuthorBaselineAreRequiredEvenAtSameSizeAndTimestamp() throws Exception {
        assertThat(publicStage()).isEqualTo("M7");
        publish(row);
        var projected = publicProfile();
        assertThat(projected.highestVerifiedLevel()).isEqualTo("M8");
        assertThat(projected.levels().get(7).evidence()).containsExactly(LearningUnitQualityAward.EVIDENCE_URL);
        assertThat(projected.levels().getLast().status()).isEqualTo("planned");
        assertThat(projected.buildingBlocks()).isNull();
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
        assertThat(publicProfile()).isNull();
    }

    @Test
    void m9NeedsAllBuildingBlocksTheWholeWalkAndTheMapItWasComputedFrom() throws Exception {
        String courses = "building-block-quality-status.json";
        publish(row);
        String withoutReport = provider.revision();
        publishLearning(courses, learningReport("course", 3, 3));
        assertThat(publicStage()).isEqualTo("M9");
        assertThat(publicProfile().levels().getLast().status()).isEqualTo("verified");
        assertThat(publicProfile().levels().getLast().evidence()).containsExactly(RepositoryBuildingBlockProgress.EVIDENCE_URL);
        assertThat(publicProfile().buildingBlocks()).isEqualTo(new BuildingBlockProgress(3, 3));
        assertThat(provider.revision()).isNotEqualTo(withoutReport);

        // On the way there the course keeps M8 and says how many building blocks have M9.
        publishLearning(courses, learningReport("course", 3, 2));
        assertThat(publicStage()).isEqualTo("M8");
        assertThat(publicProfile().levels().getLast().status()).isEqualTo("partial");
        assertThat(publicProfile().buildingBlocks()).isEqualTo(new BuildingBlockProgress(3, 2));

        for (var mutation : List.<Consumer<ObjectNode>>of(
                r -> r.put("awardedM9", false), r -> r.putObject("walk").put("met", false), r -> r.remove("walk"),
                r -> r.remove("mapEvidenceSha256"), r -> r.put("mapEvidenceSha256", "sha256:" + "3".repeat(64)),
                r -> r.put("awardedBlocks", 2), r -> r.put("blocks", 4),
                r -> ((ObjectNode) r.path("buildingBlocks").get(0)).put("awardedM9", false),
                r -> r.putArray("buildingBlocks"), r -> r.put("landscapeId", "another"))) {
            var changed = learningReport("course", 3, 3);
            mutation.accept(changed);
            publishLearning(courses, changed);
            assertThat(publicStage()).as("Modified report: %s", changed).isEqualTo("M8");
        }

        // What the publication says about other courses and school subjects does not concern this course.
        publishLearning(courses, learningReport("course", 3, 3));
        var shared = document(row);
        shared.putArray("schoolControls").addObject().put("landscapeId", "subject");
        ((ArrayNode) shared.path("courses")).insert(0, row.deepCopy().put("landscapeId", "another").put("offeringId", "another"));
        mapper.writeValue(publication.toFile(), shared);
        assertThat(publicStage()).isEqualTo("M9");

        // A report computed from another M8 of the course, and M9 without M8, stay without effect.
        row.put("mapSha256", "sha256:" + "2".repeat(64));
        publish(row);
        assertThat(publicStage()).isEqualTo("M8");
        publishLearning(courses, learningReport("course", 3, 3));
        assertThat(publicStage()).isEqualTo("M9");
        Files.writeString(input, "{\"review\":\"B\"}");
        assertThat(publicStage()).isEqualTo("M7");
        assertThat(publicProfile().buildingBlocks()).isNull();
    }

    @Test
    void schoolSubjectsCountTheirBuildingBlocksWithoutAnAwardOfTheWholeCourse() throws Exception {
        publish(row);
        var school = learningReport("subject", 5, 5);
        school.remove(List.of("awardedM8", "awardedM9", "walk", "inputs"));
        publishLearning("school-building-block-quality-status.json", school);
        var subject = provider.load().buildingBlocks().get("subject");
        assertThat(subject.progress()).isEqualTo(new BuildingBlockProgress(5, 5));
        assertThat(subject.wholeCourse()).isFalse();
        assertThat(subject.courses()).isEmpty();
        assertThat(new PackageCurriculumQualitySnapshotProvider().load().buildingBlocks()).isEmpty();
    }

    @Test
    void eachCourseOfASchoolSubjectCountsItsOwnBuildingBlocks() throws Exception {
        publish(row);
        var school = learningReport("subject", 5, 4);
        var courses = school.putArray("wholeCourses");
        courses.addObject().put("course", "seki").put("blocks", 2).put("awardedBlocks", 2);
        courses.addObject().put("course", "gk").put("blocks", 2).put("awardedBlocks", 1);
        courses.addObject().put("course", "lk").put("blocks", 3).put("awardedBlocks", 4);
        publishLearning("school-building-block-quality-status.json", school);
        assertThat(provider.load().buildingBlocks().get("subject").courses()).as("a count that contradicts itself is left out")
                .containsExactly(Map.entry("seki", new BuildingBlockProgress(2, 2)), Map.entry("gk", new BuildingBlockProgress(2, 1)));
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
