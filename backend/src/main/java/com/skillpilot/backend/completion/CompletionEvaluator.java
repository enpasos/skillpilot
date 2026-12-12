package com.skillpilot.backend.completion;

import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/** Linear work-discharge evaluation over one immutable compiled context and binary mastery. */
public final class CompletionEvaluator {
    /**
     * Open assessments and memory goals retain full transitive prerequisite demand, including
     * paths through explicitly mastered intermediate goals.
     * Every unmastered ordinary node outside that demand is implicitly complete in this
     * context, even when no mastery or assessment exists in the context.
     * An open uncovered regular target (Product Owner, 3 December 2026) carries the same demand,
     * but only into goals outside the coverage: a covered goal is demanded exactly as without the rule.
     */
    public CompletionEvaluation evaluateAutomatic(CompiledAutomaticCompletion graph, Set<String> mastery) {
        return evaluateAutomaticGraph(graph, mastery, Map.of());
    }

    CompletionEvaluation evaluateAutomaticGraph(CompiledCompletionGraph graph, Set<String> mastery,
            Map<String, Set<String>> pendingCardOrigins) {
        Objects.requireNonNull(graph, "graph");
        Objects.requireNonNull(mastery, "mastery");
        boolean[] mastered = new boolean[graph.size()];
        boolean[] needed = new boolean[graph.size()];
        int[] blockingObligation = new int[graph.size()];
        java.util.Arrays.fill(blockingObligation, -1);
        java.util.ArrayDeque<Integer> pending = new java.util.ArrayDeque<>();
        Set<String> ownDemandRoots = graph.ownDemand().rootGoalIds();
        for (int i = 0; i < graph.size(); i++) {
            String id = graph.goalIds().get(i);
            mastered[i] = mastery.contains(id);
            if (!mastered[i] && graph.protectedGoalIds().contains(id) && !ownDemandRoots.contains(id)) {
                needed[i] = true;
                blockingObligation[i] = i;
                pending.addLast(i);
            }
        }
        propagate(graph, pending, needed, blockingObligation, null, null);
        // Second pass: the demand of an open uncovered regular target never enters a covered goal.
        boolean[] ownDemand = new boolean[graph.size()];
        for (int i = 0; i < graph.size(); i++) {
            if (!mastered[i] && !needed[i] && ownDemandRoots.contains(graph.goalIds().get(i))) {
                needed[i] = true;
                ownDemand[i] = true;
                blockingObligation[i] = i;
                pending.addLast(i);
            }
        }
        propagate(graph, pending, needed, blockingObligation, graph.ownDemand().coveredGoalIds(), ownDemand);

        // A card can still be locked when a passed assessment discharged its origin.
        // Leave the two preceding passes intact, including a regular target's entitlement
        // to use waived prerequisites. The open deck remains the reason for this demand.
        if (!pendingCardOrigins.isEmpty()) {
            for (int consumer = 0; consumer < graph.size(); consumer++) {
                String deck = graph.goalIds().get(consumer);
                var origins = pendingCardOrigins.get(deck);
                if (origins == null || mastered[consumer] || !graph.protectedGoalIds().contains(deck)) continue;
                for (String id : origins) {
                    int origin = graph.index(id);
                    if (origin < 0 || mastered[origin] || needed[origin]) continue;
                    needed[origin] = true;
                    blockingObligation[origin] = consumer;
                    pending.addLast(origin);
                }
            }
            propagate(graph, pending, needed, blockingObligation, null, null);
        }

        Set<String> masteredIds = new LinkedHashSet<>();
        Set<String> waivedIds = new LinkedHashSet<>();
        Set<String> pendingTargets = new LinkedHashSet<>();
        Set<String> passedAssessments = new LinkedHashSet<>();
        Set<String> ownDemandIds = new LinkedHashSet<>();
        Map<String, CompletionEvaluation.WaiverReason> reasons = new LinkedHashMap<>();
        Map<String, String> blockers = new LinkedHashMap<>();
        var reason = new CompletionEvaluation.WaiverReason("no_remaining_demand", java.util.List.of());
        int masteredTargetCount = 0;
        int waivedTargetCount = 0;
        for (int i = 0; i < graph.size(); i++) {
            String id = graph.goalIds().get(i);
            if (mastered[i]) masteredIds.add(id);
            else if (!needed[i]) {
                waivedIds.add(id);
                reasons.put(id, reason);
            } else if (!graph.protectedGoalIds().contains(id)) {
                blockers.put(id, graph.goalIds().get(blockingObligation[i]));
            }
            if (ownDemand[i] && !mastered[i]) ownDemandIds.add(id);
            if (graph.targetGoalIds().contains(id)) {
                if (mastered[i]) masteredTargetCount++;
                else if (!needed[i]) waivedTargetCount++;
                else pendingTargets.add(id);
            }
            if (mastered[i] && graph.requiredAssessmentGoalIds().contains(id)) passedAssessments.add(id);
        }
        return new CompletionEvaluation(masteredIds, waivedIds, pendingTargets, passedAssessments, reasons, blockers,
                pendingTargets.isEmpty() && graph.protectedGoalIds().stream().allMatch(mastery::contains),
                graph.targetGoalIds().size(), masteredTargetCount, waivedTargetCount, graph.requiredAssessmentGoalIds().size(),
                ownDemandIds);
    }

    /** Breadth-first demand from the queued obligations; with {@code covered} it stops before a covered goal. */
    private static void propagate(CompiledCompletionGraph graph, java.util.ArrayDeque<Integer> pending, boolean[] needed,
            int[] blockingObligation, Set<String> covered, boolean[] marked) {
        while (!pending.isEmpty()) {
            int consumer = pending.removeFirst();
            for (int prerequisite : graph.prerequisiteIndices(consumer)) {
                if (needed[prerequisite]) continue;
                if (covered != null && covered.contains(graph.goalIds().get(prerequisite))) continue;
                needed[prerequisite] = true;
                if (marked != null) marked[prerequisite] = true;
                blockingObligation[prerequisite] = blockingObligation[consumer];
                pending.addLast(prerequisite);
            }
        }
    }

    public CompletionEvaluation evaluate(CompiledCompletionProfile profile, Set<String> mastery) {
        return evaluate(profile, mastery, Map.of());
    }

    CompletionEvaluation evaluate(CompiledCompletionProfile profile, Set<String> mastery,
            Map<String, Set<String>> pendingCardOrigins) {
        Objects.requireNonNull(profile, "profile");
        return profile.automatic() ? evaluateAutomaticGraph(profile, mastery, pendingCardOrigins) : evaluateGraph(profile, mastery);
    }

    CompletionEvaluation evaluateGraph(CompiledCompletionGraph profile, Set<String> mastery) {
        Objects.requireNonNull(profile, "profile");
        Objects.requireNonNull(mastery, "mastery");
        int n = profile.size();
        boolean[] mastered = new boolean[n];
        boolean[] done = new boolean[n];
        boolean[] eligible = new boolean[n];
        int[] blocker = new int[n];
        java.util.Arrays.fill(blocker, -1);
        CompletionEvaluation.WaiverReason[] reason = new CompletionEvaluation.WaiverReason[n];
        for (int i = 0; i < n; i++) mastered[i] = mastery.contains(profile.goalIds().get(i));

        // Compiler sorts rules by ID: the first enabled reason is stable across input ordering.
        for (var rule : profile.rules()) {
            boolean enabled = true;
            for (int index : rule.assessmentIndices()) enabled &= mastered[index];
            if (!enabled) continue;
            var why = new CompletionEvaluation.WaiverReason(rule.ruleId(), rule.assessmentGoalIds());
            for (int index : rule.waivableIndices()) {
                eligible[index] = true;
                if (reason[index] == null) reason[index] = why;
            }
        }

        for (int v : profile.order()) {
            done[v] = mastered[v] || eligible[v] && blocker[v] == -1;
            int unresolved = blocker[v];
            if (!done[v] && profile.carriesDemand(profile.goalIds().get(v))) unresolved = minimum(unresolved, v);
            if (unresolved == -1) continue;
            for (int prerequisite : profile.prerequisiteIndices(v)) {
                // Carry open transitive consumers through mastered intermediate goals as well.
                blocker[prerequisite] = minimum(blocker[prerequisite], unresolved);
            }
        }

        Set<String> masteredIds = new LinkedHashSet<>();
        Set<String> waivedIds = new LinkedHashSet<>();
        Set<String> pending = new LinkedHashSet<>();
        Set<String> passedAssessments = new LinkedHashSet<>();
        Map<String, CompletionEvaluation.WaiverReason> reasons = new LinkedHashMap<>();
        Map<String, String> blockers = new LinkedHashMap<>();
        int masteredTargetCount = 0;
        int waivedTargetCount = 0;
        for (int i = 0; i < n; i++) {
            String id = profile.goalIds().get(i);
            if (mastered[i]) masteredIds.add(id);
            if (done[i] && !mastered[i]) {
                waivedIds.add(id);
                reasons.put(id, reason[i]);
            } else if (!mastered[i] && eligible[i] && blocker[i] >= 0) {
                blockers.put(id, profile.goalIds().get(blocker[i]));
            }
            if (profile.targetGoalIds().contains(id)) {
                if (mastered[i]) masteredTargetCount++;
                else if (done[i]) waivedTargetCount++;
                else pending.add(id);
            }
            if (profile.assessmentGoalIds().contains(id) && mastered[i]) passedAssessments.add(id);
        }
        boolean complete = pending.isEmpty() && passedAssessments.size() == profile.assessmentGoalIds().size();
        return new CompletionEvaluation(masteredIds, waivedIds, pending, passedAssessments, reasons, blockers,
                complete, profile.targetGoalIds().size(), masteredTargetCount, waivedTargetCount,
                profile.assessmentGoalIds().size());
    }

    private static int minimum(int a, int b) {
        if (a == -1) return b;
        if (b == -1) return a;
        return Math.min(a, b); // Indices follow canonical-ID order.
    }
}
