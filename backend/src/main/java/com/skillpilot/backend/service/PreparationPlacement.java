package com.skillpilot.backend.service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Merge explicit teaching locations into the existing order of targets for ranking the frontier.
 * This reads the learner's selected trees before support references are collapsed by goal ID.
 * It neither enrolls a preparation nor changes the relative order of any two regular targets. */
final class PreparationPlacement {
    private final Map<String, List<String>> before = new HashMap<>();
    private final Set<String> pending = new LinkedHashSet<>();
    private final Set<String> targets;
    private final Set<String> support;

    private PreparationPlacement(Set<String> targets, Set<String> support) {
        this.targets = targets;
        this.support = support;
    }

    static List<String> order(Collection<Map<String, Object>> views, Set<String> targets, Set<String> support) {
        if (support.isEmpty()) return List.of();
        var placements = new PreparationPlacement(targets, support);
        var tail = new LinkedHashSet<String>();
        for (var view : views) {
            placements.visit(view.get("rootNodes"), false);
            tail.addAll(placements.pending);
            placements.pending.clear();
        }
        if (placements.before.isEmpty() && tail.isEmpty()) return List.of();
        var result = new LinkedHashSet<String>();
        for (String target : targets) {
            result.addAll(placements.before.getOrDefault(target, List.of()));
            result.add(target);
        }
        result.addAll(tail);
        return List.copyOf(result);
    }

    private void visit(Object nodes, boolean inSection) {
        if (!(nodes instanceof List<?> entries)) return;
        for (Object entry : entries) {
            if (!(entry instanceof Map<?, ?> node)) continue;
            Object kind = node.get("kind");
            if ("structure".equals(kind)) {
                visit(node.get("children"), true);
            } else if (node.get("goalId") instanceof String id
                    && ("goalEntry".equals(kind) || "canonicalSubtree".equals(kind))) {
                if ("prerequisiteOnly".equals(node.get("projectionRole"))) {
                    if (inSection && "goalEntry".equals(kind) && Boolean.TRUE.equals(node.get("acquisitionPlacement"))
                            && support.contains(id)) pending.add(id);
                } else if (!pending.isEmpty() && targets.contains(id)) {
                    before.computeIfAbsent(id, ignored -> new ArrayList<>()).addAll(pending);
                    pending.clear();
                }
            }
        }
    }
}
