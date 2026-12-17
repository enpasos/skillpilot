package com.skillpilot.backend.service;

import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.landscape.LearningGoal;

import java.util.ArrayDeque;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;

/** A closing task may replace separate obligations in one assignment. It never transfers evidence. */
record BlockAssessment(String closing, Map<String, String> targetByExam) {
    private static final String FIELD = "individualAssessmentGoalIds";

    static boolean declared(LearningGoal goal) {
        return goal != null && goal.getExtendedData() != null && goal.getExtendedData().containsKey(FIELD);
    }

    static boolean referencesAny(LearningGoal closing, Set<String> candidates) {
        return candidates.contains(closing.getId()) || closing.getExtendedData().get(FIELD) instanceof List<?> ids
                && ids.stream().anyMatch(id -> id instanceof String && candidates.contains(id));
    }

    static Optional<BlockAssessment> read(LearningGoal goal, Map<String, LearningGoal> graph,
            Set<String> regular, Set<String> preparations, Set<String> contractParts,
            Function<String, String> subject, Predicate<LearningGoal> released) {
        if (!declared(goal) || !(goal.getExtendedData().get(FIELD) instanceof List<?> ids) || ids.size() < 2
                || !assessment(goal, released) || !regular.contains(goal.getId())
                || preparations.contains(goal.getId()) || contractParts.contains(goal.getId())) return Optional.empty();
        var landscape = subject.apply(goal.getId());
        var coverage = goal.getExamData().getCoveredGoalIds();
        if (landscape == null || landscape.isBlank() || coverage == null || coverage.size() != ids.size()
                || goal.getRequires() == null || goal.getRequires().isEmpty()) return Optional.empty();
        Map<String, String> pairs = new HashMap<>();
        Set<String> contents = new HashSet<>();
        for (var entry : ids) {
            if (!(entry instanceof String id) || id.isBlank() || pairs.containsKey(id)
                    || contractParts.contains(id) || !regular.contains(id) || preparations.contains(id)
                    || !landscape.equals(subject.apply(id))) return Optional.empty();
            var single = graph.get(id);
            if (!assessment(single, released) || declared(single)) return Optional.empty();
            var covered = single.getExamData().getCoveredGoalIds();
            if (covered == null || covered.size() != 1 || !covered.equals(single.getRequires())) return Optional.empty();
            String target = covered.get(0);
            if (target == null || target.isBlank() || !contents.add(target) || !regular.contains(target)
                    || preparations.contains(target) || !landscape.equals(subject.apply(target))) return Optional.empty();
            pairs.put(id, target);
            var content = graph.get(target);
            if (!LearnerService.isAtomicGoal(content) || CompletionProfileCompiler.isAssessment(content)
                    || CompletionProfileCompiler.isMemory(content) || CompletionProfileCompiler.isOrientation(content))
                return Optional.empty();
        }
        if (!coverage.containsAll(contents) || !prepares(goal, graph, contents)) return Optional.empty();
        return Optional.of(new BlockAssessment(goal.getId(), Map.copyOf(pairs)));
    }

    /** A transitively reduced graph typically names only the last preparation steps directly. */
    private static boolean prepares(LearningGoal closing, Map<String, LearningGoal> graph, Set<String> contents) {
        var seen = new HashSet<String>();
        var pending = new ArrayDeque<LearningGoal>();
        pending.add(closing);
        while (!pending.isEmpty()) {
            var next = pending.remove();
            if (next.getRequires() == null) continue;
            for (String id : next.getRequires()) {
                if (id == null || id.isBlank()) return false;
                if (!seen.add(id)) continue;
                var goal = graph.get(id);
                if (goal == null || CompletionProfileCompiler.isAssessment(goal)) return false;
                pending.add(goal);
            }
            if (seen.containsAll(contents)) return true;
        }
        return false;
    }

    private static boolean assessment(LearningGoal goal, Predicate<LearningGoal> released) {
        return LearnerService.isAtomicGoal(goal) && goal.getExamData() != null
                && CompletionProfileCompiler.isAssessment(goal) && released.test(goal);
    }

    Set<String> individuals() {
        return targetByExam.keySet();
    }

    /** Only whole goal/exam pairs form a block or a genuine part of it.
     * A partial unit keeps its individual exams. An exam ordered alone always counts. */
    Set<String> voluntary(Set<String> targets, Collection<String> captured) {
        if (!captured.contains(closing) || !targets.contains(closing)) return Set.of();
        int selected = 0;
        for (var pair : targetByExam.entrySet()) {
            boolean included = targets.contains(pair.getKey());
            if (included != targets.contains(pair.getValue())) return Set.of();
            if (included) selected++;
        }
        if (selected == targetByExam.size()) return individuals();
        return selected > 0 ? Set.of(closing) : Set.of();
    }

    /** Reopen the actual request and its preparation, even after the whole course has been passed. */
    static Set<String> focusWaivers(List<BlockAssessment> blocks, Set<String> waived, List<Set<String>> roots,
            Set<String> planned, Supplier<CompletionProfileCompiler.PrerequisiteTopology> topology) {
        Set<String> requested = new HashSet<>();
        Set<String> optional = new HashSet<>();
        for (var block : blocks) {
            // A second root or an active plan can explicitly require an otherwise optional exam.
            for (var root : roots) {
                var choices = block.voluntary(root, root);
                if (choices.contains(block.closing())) optional.add(block.closing());
                else if (root.contains(block.closing())) requested.add(block.closing());
                for (String id : block.individuals()) {
                    if (waived.contains(id) && root.contains(id) && !choices.contains(id)) requested.add(id);
                }
            }
            if (planned.contains(block.closing())) requested.add(block.closing());
            for (String id : block.individuals()) {
                if (waived.contains(id) && planned.contains(id)) requested.add(id);
            }
        }
        optional.removeAll(requested);
        requested.retainAll(waived);
        if (requested.isEmpty() && optional.isEmpty()) return waived;
        var result = new HashSet<>(waived);
        result.addAll(optional);
        result.removeAll(requested);
        if (!requested.isEmpty()) result.removeAll(topology.get().matchingTransitivePrerequisites(requested, waived));
        return result;
    }
}
