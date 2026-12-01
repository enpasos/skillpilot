package com.skillpilot.backend.service;

import com.skillpilot.backend.landscape.CatalogLearningUnit;
import com.skillpilot.backend.landscape.GoalPlacement;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.ProgramUnit;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Learning units declared on the catalog clusters of a course landscape (Product Owner, 1 December 2026;
 * docs/dev/course-units-on-clusters-concept-2026-12-01.md), read into the course model of the old form, as
 * {@code app/src/utils/catalogLearningUnits.ts} reads them for the Cockpit and the unit validator:
 *
 * <ul>
 * <li>the unit's ID is the cluster's goal ID, its label and English label the cluster's {@code title} and
 * {@code titleEn};</li>
 * <li>its parent is the nearest enclosing cluster with {@code learningUnit}, its order the place among the
 * declared siblings in {@code contains} order;</li>
 * <li>its own goals are the atomic goals under the cluster and under no deeper declared cluster, in
 * {@code contains} order;</li>
 * <li>its opening is its one own orientation goal when that is the cluster's first child.</li>
 * </ul>
 *
 * A declaration on a goal without children, or on a cluster in two {@code contains}, declares no unit. A goal
 * that two declared clusters own keeps both own placements, so the reader leaves it without an owner. The unit
 * validator refuses all of these; the runtime only stays safe.
 */
final class CatalogLearningUnits {
    private CatalogLearningUnits() {
    }

    record Unit(String id, String label, String labelEn, CatalogLearningUnit declaration, String parentUnitId,
            int order, List<String> ownGoalIds, String openingGoalId) {
    }

    record Projection(List<Unit> units, List<GoalPlacement> placements) {
        static final Projection EMPTY = new Projection(List.of(), List.of());

        /** The units as learning-unit entries of the old form's {@code programUnits}. */
        List<ProgramUnit> programUnits() {
            List<ProgramUnit> result = new ArrayList<>();
            for (Unit unit : units) {
                ProgramUnit entry = new ProgramUnit();
                entry.setId(unit.id());
                entry.setKind(ProgramUnit.LEARNING_UNIT_KIND);
                entry.setLabel(unit.label());
                entry.setLabelEn(unit.labelEn());
                entry.setPromise(unit.declaration().promise());
                entry.setPromiseEn(unit.declaration().promiseEn());
                entry.setRevision(unit.declaration().revision());
                entry.setAfter(unit.declaration().after());
                entry.setParentUnitId(unit.parentUnitId());
                entry.setOrder(unit.order());
                result.add(entry);
            }
            return List.copyOf(result);
        }
    }

    /** Whether any goal of the landscape declares {@code learningUnit}. */
    static boolean declares(SkillLandscape landscape) {
        return landscape != null && landscape.getGoals() != null && landscape.getGoals().stream()
                .anyMatch(goal -> goal != null && goal.getLearningUnit() != null);
    }

    static Projection project(SkillLandscape landscape) {
        if (!declares(landscape)) return Projection.EMPTY;
        var goals = new LinkedHashMap<String, LearningGoal>();
        for (LearningGoal goal : landscape.getGoals()) {
            if (goal != null && goal.getId() != null) goals.putIfAbsent(goal.getId(), goal);
        }
        var children = new HashMap<String, List<String>>();
        var parents = new HashMap<String, List<String>>();
        goals.forEach((id, goal) -> {
            List<String> resolved = new ArrayList<>();
            for (String reference : goal.getContains() == null ? List.<String>of() : goal.getContains()) {
                String child = resolve(reference, goals);
                if (child != null) resolved.add(child);
            }
            children.put(id, resolved);
            resolved.forEach(child -> parents.computeIfAbsent(child, ignored -> new ArrayList<>()).add(id));
        });
        var declared = new HashSet<String>();
        goals.forEach((id, goal) -> {
            if (goal.getLearningUnit() != null && !children.get(id).isEmpty()
                    && parents.getOrDefault(id, List.of()).size() <= 1) declared.add(id);
        });

        var walk = new Walk(goals, children, declared);
        for (String id : goals.keySet()) {
            if (parents.getOrDefault(id, List.of()).isEmpty()) walk.visit(id, null);
        }
        var units = new ArrayList<Unit>();
        var own = walk.own;
        var parentOf = walk.parentOf;
        var order = walk.order;
        var placements = walk.placements;
        for (var entry : own.entrySet()) {
            String id = entry.getKey();
            LearningGoal cluster = goals.get(id);
            List<String> openings = entry.getValue().stream()
                    .filter(goal -> LearnerService.isOrientationGoal(goals.get(goal))).toList();
            List<String> first = children.get(id);
            String opening = openings.size() == 1 && !first.isEmpty() && first.getFirst().equals(openings.getFirst())
                    ? openings.getFirst() : null;
            String parent = parentOf.get(id);
            units.add(new Unit(id, cluster.getTitle(), cluster.getTitleEn(), cluster.getLearningUnit(), parent,
                    order.get(parent).indexOf(id), List.copyOf(entry.getValue()), opening));
        }
        return new Projection(List.copyOf(units), List.copyOf(placements));
    }

    /** Own orientation goals of the units that open nothing: every one besides a unit's opening. */
    static Set<String> rejectedOpenings(Projection projection, Map<String, LearningGoal> goals) {
        var rejected = new LinkedHashSet<String>();
        for (Unit unit : projection.units()) {
            for (String goal : unit.ownGoalIds()) {
                if (LearnerService.isOrientationGoal(goals.get(goal)) && !goal.equals(unit.openingGoalId())) rejected.add(goal);
            }
        }
        return rejected;
    }

    /** Depth first in {@code contains} order from the landscape's roots, with the nearest declared cluster as the unit. */
    private static final class Walk {
        private final Map<String, LearningGoal> goals;
        private final Map<String, List<String>> children;
        private final Set<String> declared;
        private final Map<String, List<String>> own = new LinkedHashMap<>();
        private final Map<String, String> parentOf = new HashMap<>();
        private final Map<String, List<String>> order = new HashMap<>();
        private final List<GoalPlacement> placements = new ArrayList<>();
        private final Set<String> placed = new HashSet<>();
        private final Set<String> visited = new HashSet<>();
        private final Set<String> onPath = new HashSet<>();

        private Walk(Map<String, LearningGoal> goals, Map<String, List<String>> children, Set<String> declared) {
            this.goals = goals;
            this.children = children;
            this.declared = declared;
        }

        private void visit(String id, String unit) {
            if (!goals.containsKey(id) || onPath.contains(id) || !visited.add(id + "\u0000" + unit)) return;
            onPath.add(id);
            try {
                if (declared.contains(id)) {
                    if (own.containsKey(id)) return;
                    own.put(id, new ArrayList<>());
                    if (unit != null) parentOf.put(id, unit);
                    order.computeIfAbsent(unit, ignored -> new ArrayList<>()).add(id);
                    for (String child : children.get(id)) visit(child, id);
                    return;
                }
                if (!children.get(id).isEmpty()) {
                    for (String child : children.get(id)) visit(child, unit);
                    return;
                }
                if (unit == null || !placed.add(id + "\u0000" + unit)) return;
                own.get(unit).add(id);
                GoalPlacement placement = new GoalPlacement();
                placement.setGoalId(id);
                placement.setUnitId(unit);
                placement.setRelation(GoalPlacement.OWN_RELATION);
                placements.add(placement);
            } finally {
                onPath.remove(id);
            }
        }
    }

    private static String resolve(String reference, Map<String, LearningGoal> goals) {
        if (reference == null) return null;
        if (goals.containsKey(reference)) return reference;
        int colon = reference.indexOf(':');
        String local = colon < 0 ? null : reference.substring(colon + 1);
        return local != null && goals.containsKey(local) ? local : null;
    }
}
