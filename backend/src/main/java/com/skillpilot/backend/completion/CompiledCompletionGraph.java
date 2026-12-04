package com.skillpilot.backend.completion;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Shared immutable graph used by reviewed sections and complete plan obligations. */
class CompiledCompletionGraph {
    private final List<String> goalIds;
    private final Map<String, Integer> indices;
    private final int[][] prerequisites;
    private final int[] topologicalOrder;
    private final Set<String> targetGoalIds;
    private final Set<String> assessmentGoalIds;
    private final Set<String> protectedGoalIds;
    private final List<CompiledRule> rules;
    private final Set<String> demandGoalIds;
    private final OwnDemand ownDemand;

    CompiledCompletionGraph(
            List<String> goalIds,
            int[][] prerequisites,
            int[] topologicalOrder,
            Set<String> targetGoalIds,
            Set<String> assessmentGoalIds,
            Set<String> protectedGoalIds,
            List<CompiledRule> rules) {
        this(goalIds, prerequisites, topologicalOrder, targetGoalIds, assessmentGoalIds, protectedGoalIds, rules, null);
    }

    CompiledCompletionGraph(List<String> goalIds, int[][] prerequisites, int[] topologicalOrder,
            Set<String> targetGoalIds, Set<String> assessmentGoalIds, Set<String> protectedGoalIds,
            List<CompiledRule> rules, Set<String> obligations) {
        this(goalIds, prerequisites, topologicalOrder, targetGoalIds, assessmentGoalIds, protectedGoalIds, rules,
                obligations, OwnDemand.NONE);
    }

    CompiledCompletionGraph(List<String> goalIds, int[][] prerequisites, int[] topologicalOrder,
            Set<String> targetGoalIds, Set<String> assessmentGoalIds, Set<String> protectedGoalIds,
            List<CompiledRule> rules, Set<String> obligations, OwnDemand ownDemand) {
        this.goalIds = List.copyOf(goalIds);
        Map<String, Integer> index = new LinkedHashMap<>();
        for (int i = 0; i < goalIds.size(); i++) index.put(goalIds.get(i), i);
        this.indices = Collections.unmodifiableMap(index);
        this.prerequisites = new int[prerequisites.length][];
        for (int i = 0; i < prerequisites.length; i++) this.prerequisites[i] = prerequisites[i].clone();
        this.topologicalOrder = topologicalOrder.clone();
        this.targetGoalIds = immutableSet(targetGoalIds);
        this.assessmentGoalIds = immutableSet(assessmentGoalIds);
        this.protectedGoalIds = immutableSet(protectedGoalIds);
        this.rules = List.copyOf(rules);
        Set<String> demand = new LinkedHashSet<>();
        java.util.ArrayDeque<String> pending = new java.util.ArrayDeque<>(
                obligations == null ? this.indices.keySet() : obligations);
        while (!pending.isEmpty()) {
            String id = pending.removeFirst();
            if (demand.add(id)) pending.addAll(directPrerequisites(id));
        }
        this.demandGoalIds = immutableSet(demand);
        // Only the coverage inside this context matters; the roots are protected goals of this context.
        Set<String> covered = new LinkedHashSet<>(ownDemand.coveredGoalIds());
        covered.retainAll(this.indices.keySet());
        this.ownDemand = ownDemand.rootGoalIds().isEmpty() ? OwnDemand.NONE
                : new OwnDemand(ownDemand.rootGoalIds(), covered, ownDemand.coverageIdentity());
    }

    static <T> Set<T> immutableSet(Set<T> values) {
        return Collections.unmodifiableSet(new LinkedHashSet<>(values));
    }

    public List<String> goalIds() { return goalIds; }
    public Set<String> contextGoalIds() { return indices.keySet(); }
    public Set<String> targetGoalIds() { return targetGoalIds; }
    public Set<String> assessmentGoalIds() { return assessmentGoalIds; }
    public Set<String> requiredAssessmentGoalIds() { return assessmentGoalIds; }
    public Set<String> protectedGoalIds() { return protectedGoalIds; }
    /** Uncovered regular targets whose demand stops at the coverage (Product Owner, 3 December 2026). */
    public OwnDemand ownDemand() { return ownDemand; }
    public long expandedEdgeCount() {
        long count = 0;
        for (int[] row : prerequisites) count += row.length;
        return count;
    }

    /** Direct expanded edges; reachability is derived, not stored quadratically. */
    public List<String> directPrerequisites(String goalId) {
        Integer index = indices.get(goalId);
        if (index == null) return List.of();
        return java.util.Arrays.stream(prerequisites[index]).mapToObj(goalIds::get).toList();
    }

    boolean carriesDemand(String id) { return demandGoalIds.contains(id); }

    int size() { return goalIds.size(); }
    int index(String id) { return indices.getOrDefault(id, -1); }
    int[] prerequisiteIndices(int index) { return prerequisites[index]; }
    int[] order() { return topologicalOrder; }
    List<CompiledRule> rules() { return rules; }

    record CompiledRule(String ruleId, List<Integer> assessmentIndices, List<Integer> waivableIndices,
                        List<String> assessmentGoalIds) {
        CompiledRule {
            assessmentIndices = List.copyOf(assessmentIndices);
            waivableIndices = List.copyOf(waivableIndices);
            assessmentGoalIds = List.copyOf(assessmentGoalIds);
        }
    }
}
