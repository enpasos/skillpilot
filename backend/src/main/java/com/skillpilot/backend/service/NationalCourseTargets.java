package com.skillpilot.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.landscape.LearningGoal;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.core.io.ClassPathResource;

/**
 * Direct teaching targets reviewed for a national course on 17 December 2026 despite an older course tag.
 * The same block and goal must be present in the learner's selected view, including in an installed package.
 * The table grants no membership to a subtree, a preparation, a task or a deck.
 */
record NationalCourseTargets(String landscapeId, String courseProfile, Map<String, String> views,
        Map<String, String> blockByGoal) {
    private static final List<NationalCourseTargets> REVIEWED = read();

    private static List<NationalCourseTargets> read() {
        var resource = new ClassPathResource("curriculum-compatibility/national-course-targets.json");
        try (var stream = resource.getInputStream()) {
            return new ObjectMapper().readValue(stream, new TypeReference<>() {});
        } catch (IOException error) {
            throw new IllegalStateException("Cannot read " + resource, error);
        }
    }

    static NationalCourseTargets forCourse(String landscapeId, String course) {
        return REVIEWED.stream().filter(row -> row.landscapeId.equals(landscapeId)
                && row.courseProfile.equals(course)).findFirst().orElse(null);
    }

    boolean reviews(LearningGoal goal) {
        return blockByGoal.containsKey(goal.getId()) && LearnerService.isAtomicGoal(goal)
                && !CompletionProfileCompiler.isAssessment(goal) && !CompletionProfileCompiler.isMemory(goal)
                && !CompletionProfileCompiler.isOrientation(goal)
                && (goal.getRelease() == null || goal.getRelease().getCourseLevel() == null);
    }

    void admit(Map<String, String> requested, Map<String, Object> view, Set<String> candidates,
            Map<String, LearningGoal> structural, Map<String, LearningGoal> kept) {
        String stage = requested.get("stage");
        if (requested.containsKey("jurisdiction") || !courseProfile.equals(requested.get("courseProfile"))
                || !landscapeId.equals(view.get("landscapeId")) || !views.containsKey(stage)
                || !views.get(stage).equals(view.get("viewId"))
                || !(view.get("scope") instanceof Map<?, ?> scope) || scope.containsKey("jurisdiction")
                || !stage.equals(scope.get("stage")) || !courseProfile.equals(scope.get("courseProfile"))
                || !"Gymnasium".equals(scope.get("schoolForm"))) return;
        admitEntries(view.get("rootNodes"), null, candidates, structural, kept);
    }

    private void admitEntries(Object nodes, Object parent, Set<String> candidates,
            Map<String, LearningGoal> structural, Map<String, LearningGoal> kept) {
        if (!(nodes instanceof List<?> list)) return;
        for (Object raw : list) {
            if (!(raw instanceof Map<?, ?> node)) continue;
            if ("structure".equals(node.get("kind"))) {
                admitEntries(node.get("children"), node.get("id"), candidates, structural, kept);
            } else if ("goalEntry".equals(node.get("kind")) && node.get("goalId") instanceof String id
                    && candidates.contains(id) && parent != null && parent.equals(blockByGoal.get(id))
                    && (!node.containsKey("projectionRole") || "target".equals(node.get("projectionRole")))) {
                kept.putIfAbsent(id, structural.get(id));
            }
        }
    }
}
