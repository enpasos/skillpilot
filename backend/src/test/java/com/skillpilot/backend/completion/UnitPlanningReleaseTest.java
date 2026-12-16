package com.skillpilot.backend.completion;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.landscape.CatalogLearningUnit;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class UnitPlanningReleaseTest {
    @Test void planningCreditRequiresItsReviewedOwnWitnessAndCurrentCoverage() throws Exception {
        var mapper = new ObjectMapper();
        var curricula = Path.of("../curricula");
        var materials = com.skillpilot.backend.service.UnitLearningMaterialService.fromRepository(curricula, mapper);
        var contract = materials.assessmentBindingForReference("composition:de-he-gym-sekii-physics-gk:structure:physics-e1-motion")
                .orElseThrow().contract();
        var rule = contract.planningCredits().getFirst();
        var release = rule.release();
        var landscape = mapper.readValue(curricula.resolve("DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json").toFile(), SkillLandscape.class);
        var unit = landscape.getProgramUnits().stream().filter(u -> release.ownerUnitId().equals(u.getId())).findFirst().orElseThrow();
        assertThat(rule.goalIds()).containsExactly("e4b38061-1f28-43ad-8371-a3e7c0e81856");
        assertThat(rule.requiredPartIds()).containsExactly("f13ca187-b680-5f47-b4ad-76bd474bd8a2");
        var witness = rule.requiredPartIds().getFirst();
        var placement = landscape.getGoalPlacements().stream().filter(p -> p.isOwnership() && witness.equals(p.getGoalId())).findFirst().orElseThrow();
        var coverage = unit.getCoverageReviews().stream().filter(r -> witness.equals(r.getAssessmentGoalId())).findFirst().orElseThrow();

        assertThat(release.hasReviewedOwnership(landscape, contract, rule)).isTrue();
        placement.setUnitId("another-unit");
        assertThat(release.hasReviewedOwnership(landscape, contract, rule)).isFalse();
        placement.setUnitId(unit.getId());
        String reviewedRubric = coverage.getRubricRevision();
        coverage.setRubricRevision("earlier-rubric");
        assertThat(release.hasReviewedOwnership(landscape, contract, rule)).isFalse();
        coverage.setRubricRevision(reviewedRubric);
        coverage.setGoalIds(List.of());
        assertThat(release.hasReviewedOwnership(landscape, contract, rule)).isFalse();
    }

    /**
     * A planning release binds a unit of the old form; for a unit declared on its catalog cluster (1 December 2026)
     * reviewed coverage and planning releases are not regulated yet, so the release grants nothing.
     */
    @Test void aUnitDeclaredOnItsCatalogClusterHasNoPlanningReleaseYet() throws Exception {
        var mapper = new ObjectMapper();
        var curricula = Path.of("../curricula");
        var materials = com.skillpilot.backend.service.UnitLearningMaterialService.fromRepository(curricula, mapper);
        var contract = materials.assessmentBindingForReference("composition:de-he-gym-sekii-physics-gk:structure:physics-e1-motion")
                .orElseThrow().contract();
        var rule = contract.planningCredits().getFirst();
        var release = rule.release();
        var landscape = mapper.readValue(curricula.resolve("DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json").toFile(), SkillLandscape.class);
        assertThat(release.hasReviewedOwnership(landscape, contract, rule)).isTrue();
        var cluster = new LearningGoal();
        cluster.setId(release.ownerUnitId());
        cluster.setType("cluster");
        cluster.setLearningUnit(new CatalogLearningUnit("Ich kann es.", "I can do it.", release.ownerRevision(), null));
        landscape.getGoals().add(cluster);
        assertThat(release.hasReviewedOwnership(landscape, contract, rule)).isFalse();
    }

    @Test void absentReviewDigestDisablesTheReleaseWithoutRejectingTheUnitMaterial() throws Exception {
        var mapper = new ObjectMapper();
        var materials = com.skillpilot.backend.service.UnitLearningMaterialService.fromRepository(Path.of("../curricula"), mapper);
        var valid = materials.assessmentBindingForReference("composition:de-he-gym-sekii-physics-gk:structure:physics-e1-motion")
                .orElseThrow().contract().planningCredits().getFirst().release();
        var incomplete = new UnitPlanningRelease(valid.schemaVersion(), valid.revision(), valid.ownerUnitId(),
                valid.ownerRevision(), valid.viewIds(), new UnitPlanningRelease.Review(valid.review().path(), null),
                valid.goalDefinitions(), valid.fingerprint());
        assertThat(materials.isReviewedPlanningRelease(valid)).isTrue();
        assertThat(materials.isReviewedPlanningRelease(incomplete)).isFalse();
        assertThat(materials.assessmentBindingForReference("composition:de-he-gym-sekii-physics-gk:structure:physics-q4"))
                .isEmpty();
    }
    @Test void matchesTheIndependentAuthoringDigestAndRejectsChangedMeaningsAndViews() throws Exception {
        var mapper = new ObjectMapper();
        var curricula = Path.of("../curricula");
        var unit = mapper.readTree(curricula.resolve("DE/Gymnasium/materials/physics/he-e1-motion-practice.json").toFile()).required("unit");
        var contract = mapper.treeToValue(unit.required("assessmentContract"), UnitAssessmentContract.class);
        var rule = contract.planningCredits().getFirst();
        var release = rule.release();
        assertThat(release.calculateFingerprint(unit.required("landscapeId").asText(),
                unit.required("compositionNodeId").asText(), contract, rule))
                .isEqualTo("sha256:efb05e6c680bd40abe5a947fcce45e638f41c35909762c7f429b0016b75bb94d");
        var catalog = mapper.readTree(curricula.resolve("DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json").toFile());
        var id = rule.goalIds().getFirst();
        var witnessId = rule.requiredPartIds().getFirst();
        var lawsId = "262f807a-30d0-503e-986f-856cbd048e8e";
        Map<String, LearningGoal> goals = new LinkedHashMap<>();
        for (var source : catalog.required("goals")) {
            if (List.of(id, witnessId, lawsId).contains(source.required("id").asText())) {
                var goal = mapper.treeToValue(source, LearningGoal.class);
                goals.put(goal.getId(), goal);
            }
        }
        var current = goals.get(id);
        var original = mapper.convertValue(current, LearningGoal.class);
        try (var stream = getClass().getResourceAsStream("/planning-reviews/he-e1-prerequisites-20261216.json")) {
            var fields = mapper.readTree(stream).required("previousFields");
            mapper.readerForUpdating(original).readValue(fields);
        }
        assertThat(UnitPlanningRelease.definitionFingerprint(original))
                .isEqualTo(release.goalDefinitions().get(id).definition());
        assertThat(UnitPlanningRelease.definitionFingerprint(current)).isEqualTo("sha256:1435461f449077e2affbd70ad76655da061f63778a2505f8d7759aaa20bcb6f1");

        java.util.function.Predicate<String> valid = view -> release.valid(unit.required("landscapeId").asText(),
                unit.required("compositionNodeId").asText(), contract, rule, view, goals);
        var hesse = "de-he-gym-sekii-physics-gk";
        assertThat(release.viewIds()).hasSize(6).allMatch(valid);
        assertThat(valid.test(hesse)).isTrue();
        assertThat(valid.test("de-by-gym-physics-gk-g9")).isFalse();
        assertThat(valid.test("de-he-gym-physics-gk")).isFalse();
        assertThat(valid.test("merged:" + hesse + "+de-by-gym-physics-gk-g9")).isFalse();

        var laws = goals.get(lawsId);
        var required = laws.getRequires();
        laws.setRequires(required.stream().filter(other -> !other.equals(id)).toList());
        assertThat(valid.test(hesse)).isFalse();
        laws.setRequires(required);
        var witness = goals.get(witnessId);
        witness.setRequires(List.of(id));
        assertThat(valid.test(hesse)).isFalse();
        witness.setRequires(List.of(lawsId));
        witness.getExamData().setCoveredGoalIds(List.of(id, lawsId));
        assertThat(valid.test(hesse)).isFalse();
        witness.getExamData().setCoveredGoalIds(List.of(id));
        assertThat(valid.test(hesse)).isTrue();
        var prerequisites = current.getRequires();
        current.setRequires(prerequisites.subList(1, prerequisites.size()));
        assertThat(valid.test(hesse)).isFalse();
        current.setRequires(original.getRequires());
        assertThat(valid.test(hesse)).isFalse();
        current.setRequires(prerequisites);
        var english = current.getDescriptionEn();
        current.setDescriptionEn(original.getDescriptionEn());
        assertThat(valid.test(hesse)).isFalse();
        current.setDescriptionEn("An additional claim");
        assertThat(valid.test(hesse)).isFalse();
        current.setDescriptionEn(english);
        assertThat(valid.test(hesse)).isTrue();
        current.setDescription("Ein zusätzlicher fachlicher Anspruch");
        assertThat(valid.test(hesse)).isFalse();
    }
}
