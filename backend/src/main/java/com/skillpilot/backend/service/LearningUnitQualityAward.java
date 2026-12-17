package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.api.CourseQualityProfile;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** One content-bound result of the separately published course rule M8 "The map stands". */
record LearningUnitQualityAward(String offeringId, String contentSha256, String projectionSha256, String baselineSha256,
        String evidenceSha256, List<String> unitIds, List<String> understandingGoalIds, List<String> assessmentIds) {
    static final String RULES = "learning-unit-quality-v2";
    static final String EVIDENCE_URL = "https://github.com/enpasos/skillpilot/blob/main/docs/qa-ci/status/learning-unit-quality-status.json";

    CourseQualityProfile.CentralAward publicEvidence() {
        return new CourseQualityProfile.CentralAward(RULES, offeringId, contentSha256, projectionSha256, evidenceSha256,
                unitIds.size(), understandingGoalIds.size(), assessmentIds.size());
    }

    boolean matches(SkillLandscape landscape, ObjectMapper mapper) {
        if (!offeringId.equals(landscape.getLandscapeId()) || landscape.getPersonalCurriculumProjection() != null
                || (landscape.getFrameworkId() != null && landscape.getFrameworkId().startsWith("canonical-gymnasium"))) return false;
        JsonNode profile = landscape.getCourseQualityProfile();
        if (!"planned".equals(profile.path("levels").path(7).path("status").textValue())
                || !contentSha256.equals(profile.path("contentSha256").textValue())
                || !baselineSha256.equals(baselineDigest(profile, mapper))) return false;
        var goals = landscape.getGoals();
        if (!unitIds.equals(goals.stream().filter(g -> g.getLearningUnit() != null).map(LearningGoal::getId).sorted().toList())
                || !understandingGoalIds.equals(goals.stream().filter(LearningUnitQualityAward::understanding)
                        .map(LearningGoal::getId).sorted().toList())
                || !assessmentIds.equals(goals.stream().filter(CompletionProfileCompiler::isAssessment)
                        .map(LearningGoal::getId).sorted().toList())) return false;
        return projectionSha256.equals(projectionDigest(landscape, mapper));
    }

    static String baselineDigest(JsonNode profile, ObjectMapper mapper) {
        var baseline = mapper.createObjectNode();
        baseline.set("profileId", profile.path("profileId"));
        baseline.set("scope", profile.path("scope"));
        var levels = baseline.putArray("levels");
        for (int i = 0; i < 7; i++) levels.add(profile.path("levels").path(i));
        return digest(baseline, mapper);
    }

    /** Same declaration order as the native award. Parents, ownership and nesting come from the runtime projection. */
    static String projectionDigest(SkillLandscape landscape, ObjectMapper mapper) {
        var projection = mapper.createObjectNode();
        projection.put("offeringId", landscape.getLandscapeId()).put("landscapeId", landscape.getLandscapeId());
        var units = projection.putArray("units");
        var runtimeUnits = new HashMap<String, CatalogLearningUnits.Unit>();
        var goals = new HashMap<String, LearningGoal>();
        for (var unit : CatalogLearningUnits.project(landscape).units()) runtimeUnits.put(unit.id(), unit);
        for (var goal : landscape.getGoals()) goals.put(goal.getId(), goal);
        for (var declaration : landscape.getGoals()) {
            if (declaration.getLearningUnit() == null) continue;
            var unit = runtimeUnits.get(declaration.getId());
            if (unit == null) return null;
            var childIds = declaration.getContains().stream().filter(runtimeUnits::containsKey).toList();
            var own = unit.ownGoalIds().stream().map(goals::get).toList();
            var row = units.addObject();
            row.put("unitId", unit.id()).put("parentUnitId", unit.parentUnitId());
            row.set("childUnitIds", mapper.valueToTree(childIds));
            row.set("ownGoalIds", mapper.valueToTree(unit.ownGoalIds()));
            row.set("understandingGoalIds", mapper.valueToTree(own.stream().filter(LearningUnitQualityAward::understanding)
                    .map(LearningGoal::getId).toList()));
            row.set("assessmentIds", mapper.valueToTree(own.stream().filter(CompletionProfileCompiler::isAssessment)
                    .map(LearningGoal::getId).toList()));
            row.put("structuralGroup", !childIds.isEmpty() && own.stream().allMatch(g -> g.getExamData() == null
                    && ("orientation".equals(g.getSemanticKind()) || "memory".equals(g.getSemanticKind()))));
        }
        return digest(projection, mapper);
    }

    private static boolean understanding(LearningGoal goal) {
        return "curricularAtomic".equals(goal.getSemanticKind());
    }

    /** UTF-8 compact JSON, sorted object keys, unchanged array order. */
    static String digest(JsonNode node, ObjectMapper mapper) {
        try {
            return "sha256:" + ChampionPracticeFingerprint.digest(mapper.writeValueAsString(sorted(node, mapper)));
        } catch (java.io.IOException exception) {
            throw new IllegalStateException(exception);
        }
    }

    private static JsonNode sorted(JsonNode node, ObjectMapper mapper) {
        if (node.isArray()) {
            var result = mapper.createArrayNode();
            node.forEach(child -> result.add(sorted(child, mapper)));
            return result;
        }
        if (!node.isObject()) return node;
        Map<String, JsonNode> fields = new TreeMap<>();
        node.fields().forEachRemaining(field -> fields.put(field.getKey(), sorted(field.getValue(), mapper)));
        ObjectNode result = mapper.createObjectNode();
        result.setAll(fields);
        return result;
    }
}
