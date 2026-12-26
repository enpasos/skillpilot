package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class RepositoryCurriculumQualitySnapshotProviderTest {

    @TempDir
    Path tempDir;

    @Test
    void loadsLandscapeAndCanonicalSubjectProjectionFromRepositoryStatus() throws Exception {
        Path status = tempDir.resolve("curriculum-quality-status.json");
        Files.writeString(status, """
                {
                  "curricula": [
                    {
                      "landscapeId": "math-landscape",
                      "frameworkId": "canonical-gymnasium-mathematik",
                      "subject": " Mathematik ",
                      "maturity": "M6",
                      "goals": 42,
                      "atomicGoals": 31,
                      "rules": [
                        {"status": "pass"},
                        {"status": "warn"}
                      ],
                      "scopes": [
                        {"rules": [
                          {"status": "warn"},
                          {"status": "fail"}
                        ]}
                      ]
                    },
                    {
                      "landscapeId": "overview",
                      "frameworkId": "canonical-gymnasium-overview",
                      "subject": "Überblick",
                      "maturity": "M5",
                      "goals": 2,
                      "atomicGoals": 0,
                      "rules": [],
                      "scopes": []
                    },
                    {
                      "landscapeId": "incomplete",
                      "subject": "Physik"
                    }
                  ]
                }
                """);

        CurriculumQualitySnapshotProvider.CurriculumQualitySnapshot snapshot =
                new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).load();

        assertThat(snapshot.byLandscapeId()).containsOnlyKeys("math-landscape", "overview");
        assertThat(snapshot.byLandscapeId().get("math-landscape"))
                .satisfies(entry -> {
                    assertThat(entry.subject()).isEqualTo("Mathematik");
                    assertThat(entry.maturity()).isEqualTo("M6");
                    assertThat(entry.goals()).isEqualTo(42);
                    assertThat(entry.atomicGoals()).isEqualTo(31);
                    assertThat(entry.warnings()).isEqualTo(2);
                    assertThat(entry.failures()).isOne();
                });
        assertThat(snapshot.canonicalSubjects()).containsOnlyKeys("mathematik");
        assertThat(snapshot.canonicalSubjects().get("mathematik").landscapeId())
                .isEqualTo("math-landscape");
    }

    @Test
    void legacyImageM7CannotBeReadAsNewDeepQaM7() throws Exception {
        Path status = tempDir.resolve("legacy.json");
        Files.writeString(status, """
                {"schemaVersion":1,"rulesVersion":"curriculum-quality-v4","curricula":[
                  {"landscapeId":"legacy","subject":"Math","maturity":"M7","humanTrialBlockingFindings":0},
                  {"landscapeId":"core","subject":"Physics","maturity":"M6","humanTrialBlockingFindings":0}
                ]}
                """);
        var result = new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).load();
        assertThat(result.byLandscapeId()).containsOnlyKeys("core");
        assertThat(result.byLandscapeId().get("core").humanTrialFindingsAvailable()).isFalse();
    }

    @Test
    void supersededRulesVersionIsNotReadAsCurrent() throws Exception {
        Path status = tempDir.resolve("superseded.json");
        Files.writeString(status, """
                {"schemaVersion":1,"rulesVersion":"curriculum-quality-v5","curricula":[
                  {"landscapeId":"math","subject":"Math","maturity":"M7","humanTrialBlockingFindings":0},
                  {"landscapeId":"core","subject":"Physics","maturity":"M6","humanTrialBlockingFindings":0}
                ]}
                """);
        var result = new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).load();
        assertThat(result.byLandscapeId()).containsOnlyKeys("core");
        assertThat(result.byLandscapeId().get("core").humanTrialFindingsAvailable()).isFalse();
    }

    @Test
    void checkedInStatusIsReadUnderTheCurrentRules() throws Exception {
        // Generator and reader share one rules version. A bump on the generator side alone
        // silently removes every M7 subject from the public quality status.
        Path status = Path.of("..", "docs", "qa-ci", "status", "curriculum-quality-status.json");
        org.junit.jupiter.api.Assumptions.assumeTrue(Files.isRegularFile(status), "authoring repository status is present");
        var root = new ObjectMapper().readTree(status.toFile());
        assertThat(root.path("rulesVersion").asText())
                .isEqualTo(RepositoryCurriculumQualitySnapshotProvider.CURRENT_RULES_VERSION);
        List<String> rated = new java.util.ArrayList<>();
        for (var curriculum : root.path("curricula")) {
            if (curriculum.path("maturity").asText().matches("M[0-7]") && curriculum.hasNonNull("subject")) {
                rated.add(curriculum.path("landscapeId").asText());
            }
        }
        var result = new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).load();
        assertThat(rated).isNotEmpty();
        assertThat(result.byLandscapeId().keySet()).containsExactlyInAnyOrderElementsOf(rated);
    }

    @Test
    void coursesOfASchoolSubjectCarryTheirOwnLevelOnlyFromM7On() throws Exception {
        Path status = tempDir.resolve("courses.json");
        String courses = "[{\"course\":\"seki\",\"level\":\"M8\"},{\"course\":\"gk\",\"level\":\"%s\"}]";
        for (var expected : List.of(
                new String[] {"M7", courses.formatted("M7"), "{seki=M8, gk=M7}"},
                new String[] {"M7", courses.formatted("M9"), "{seki=M8, gk=M9}"},
                new String[] {"M7", courses.formatted("M10"), "{}"},
                new String[] {"M7", courses.formatted("M6"), "{}"},
                new String[] {"M6", courses.formatted("M6"), "{}"},
                new String[] {"M6", courses.formatted("M6").replace("M8", "M6"), "{seki=M6, gk=M6}"},
                new String[] {"M7", courses.formatted("M7").replace("seki", "sek1"), "{}"},
                new String[] {"M7", "null", "{}"})) {
            Files.writeString(status, """
                    {"schemaVersion":1,"rulesVersion":"curriculum-quality-v6","curricula":[
                      {"landscapeId":"math","subject":"Math","maturity":"%s","courses":%s}
                    ]}
                    """.formatted(expected[0], expected[1]));
            var entry = new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).load()
                    .byLandscapeId().get("math");
            assertThat(entry.courseLevels()).as(expected[1]).hasToString(expected[2]);
            assertThat(entry.maturity()).isEqualTo(expected[0]);
        }
    }

    @Test
    void invalidFindingsNeverBecomeAnAvailableZeroCount() throws Exception {
        Path status = tempDir.resolve("counts.json");
        for (String value : List.of("-1", "1.5", "2147483648", "4294967296", "\"0\"", "null")) {
            Files.writeString(status, """
                    {"schemaVersion":1,"rulesVersion":"curriculum-quality-v6","curricula":[
                      {"landscapeId":"math","subject":"Math","maturity":"M6","humanTrialBlockingFindings":%s}
                    ]}
                    """.formatted(value));
            var result = new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).load();
            assertThat(result.byLandscapeId().get("math").humanTrialFindingsAvailable()).as(value).isFalse();
        }
    }

    @Test
    void currentHumanNokAndCoreFailuresRemainSeparateFromDeepReviewBacklog() throws Exception {
        Path status = tempDir.resolve("current.json");
        Files.writeString(status, """
                {"schemaVersion":1,"rulesVersion":"curriculum-quality-v6","curricula":[
                  {"landscapeId":"math","subject":"Math","maturity":"M6","humanTrialBlockingFindings":2,
                   "rules":[{"id":"CQR-303","status":"fail"},{"id":"CQR-001","status":"fail"}]}
                ]}
                """);
        var result = new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).load();
        var math = result.byLandscapeId().get("math");
        assertThat(math.humanTrialFindingsAvailable()).isTrue();
        assertThat(math.humanTrialBlockingFindings()).isEqualTo(2);
        assertThat(math.failures()).isEqualTo(2);
        assertThat(math.humanTrialBlockingRuleFailures()).isEqualTo(1);
        String revision = new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).revision();
        Files.writeString(status, "{}");
        assertThat(new RepositoryCurriculumQualitySnapshotProvider(new ObjectMapper(), List.of(status)).revision())
                .isNotEqualTo(revision);
    }

    @Test
    void returnsExplicitEmptyProjectionWhenRepositoryStatusIsMissing() {
        CurriculumQualitySnapshotProvider.CurriculumQualitySnapshot snapshot =
                new RepositoryCurriculumQualitySnapshotProvider(
                        new ObjectMapper(), List.of(tempDir.resolve("missing.json")))
                        .load();

        assertThat(snapshot.byLandscapeId()).isEmpty();
        assertThat(snapshot.canonicalSubjects()).isEmpty();
    }
}
