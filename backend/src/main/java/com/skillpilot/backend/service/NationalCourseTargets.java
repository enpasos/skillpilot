package com.skillpilot.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.landscape.LearningGoal;
import java.io.IOException;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.core.io.ClassPathResource;

/**
 * Direct teaching targets reviewed for a national course on 17 December 2026 despite an older course tag.
 * The same block and goal must be present in the learner's selected view, including in an installed package.
 * The table admits teaching targets only. Once admitted, they can satisfy the direct requirements of
 * the released closing exam of that same block. Other tasks keep their original course restrictions.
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
        return blockByGoal.containsKey(goal.getId()) && teachingTarget(goal)
                && (goal.getRelease() == null || goal.getRelease().getCourseLevel() == null);
    }

    static boolean teachingTarget(LearningGoal goal) {
        return LearnerService.isAtomicGoal(goal) && !CompletionProfileCompiler.isAssessment(goal)
                && !CompletionProfileCompiler.isMemory(goal) && !CompletionProfileCompiler.isOrientation(goal);
    }

    /**
     * Regular teaching entries before a possible closing task, including this block's reviewed targets, and every
     * regular target that the course places anywhere ({@code course}).
     */
    record Block(Set<String> teaching, Set<String> reviewed, Set<String> course) {}

    Map<String, Block> admit(Map<String, String> requested, Map<String, Object> view,
            Map<String, LearningGoal> candidates, List<LearningGoal> kept) {
        String stage = requested.get("stage");
        if (view == null || stage == null || !"Gymnasium".equals(requested.get("schoolForm"))
                || requested.containsKey("jurisdiction")
                || !courseProfile.equals(requested.get("courseProfile"))
                || !landscapeId.equals(view.get("landscapeId")) || !views.containsKey(stage)
                || !views.get(stage).equals(view.get("viewId"))
                || !(view.get("scope") instanceof Map<?, ?> scope) || scope.containsKey("jurisdiction")
                || !stage.equals(scope.get("stage")) || !courseProfile.equals(scope.get("courseProfile"))
                || !"Gymnasium".equals(scope.get("schoolForm"))) return Map.of();
        Set<LearningGoal> admitted = new LinkedHashSet<>();
        Map<String, Block> blocks = new LinkedHashMap<>();
        Set<String> placed = new HashSet<>();
        collectTargets(view.get("rootNodes"), placed);
        admitEntries(view.get("rootNodes"), null, candidates, admitted, blocks, Set.copyOf(placed));
        kept.addAll(admitted);
        return blocks;
    }

    private static boolean isTargetEntry(Map<?, ?> node) {
        return "goalEntry".equals(node.get("kind")) && node.get("goalId") instanceof String
                && (!node.containsKey("projectionRole") || "target".equals(node.get("projectionRole")));
    }

    private static void collectTargets(Object nodes, Set<String> placed) {
        if (!(nodes instanceof List<?> list)) return;
        for (Object raw : list) {
            if (!(raw instanceof Map<?, ?> node)) continue;
            if ("structure".equals(node.get("kind"))) collectTargets(node.get("children"), placed);
            else if (isTargetEntry(node)) placed.add((String) node.get("goalId"));
        }
    }

    private void admitEntries(Object nodes, Object parent, Map<String, LearningGoal> candidates,
            Set<LearningGoal> admitted, Map<String, Block> blocks, Set<String> placed) {
        if (!(nodes instanceof List<?> list)) return;
        Set<String> reviewed = new HashSet<>();
        for (Object raw : list) {
            if (!(raw instanceof Map<?, ?> node)) continue;
            if ("structure".equals(node.get("kind"))) {
                admitEntries(node.get("children"), node.get("id"), candidates, admitted, blocks, placed);
            } else if (isTargetEntry(node) && node.get("goalId") instanceof String id
                    && candidates.containsKey(id) && parent != null && parent.equals(blockByGoal.get(id))) {
                admitted.add(candidates.get(id));
                reviewed.add(id);
            }
        }
        if (!reviewed.isEmpty()) collectBlock(list, reviewed, blocks, placed);
    }

    private static void collectBlock(List<?> entries, Set<String> reviewed, Map<String, Block> blocks,
            Set<String> placed) {
        Set<String> seen = new HashSet<>();
        var targets = new LinkedHashSet<String>();
        for (Object raw : entries) {
            if (!(raw instanceof Map<?, ?> entry) || !"goalEntry".equals(entry.get("kind"))
                    || !(entry.get("goalId") instanceof String key) || !seen.add(key)) return;
            if ("prerequisiteOnly".equals(entry.get("projectionRole"))) continue;
            if (entry.containsKey("projectionRole") && !"target".equals(entry.get("projectionRole"))) return;
            targets.add(key);
        }
        // At least one direct target of this block was just admitted.
        String last = targets.removeLast();
        blocks.put(last, new Block(Set.copyOf(targets), Set.copyOf(reviewed), placed));
    }
}
