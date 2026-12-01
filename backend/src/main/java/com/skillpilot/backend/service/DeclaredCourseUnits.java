package com.skillpilot.backend.service;

import com.skillpilot.backend.composition.CompositionViewUnits;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.ProgramUnit;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.function.Predicate;

record DeclaredCourseUnits(List<Unit> units, Map<String, Unit> byFocus, Map<String, List<Unit>> byAtom,
        Set<String> rejectedOpenings) {
    static final DeclaredCourseUnits EMPTY = new DeclaredCourseUnits(List.of(), Map.of(), Map.of(), Set.of());

    record Unit(String landscapeId, String focusId, String scopeId, String label, String labelEn,
            Set<String> atoms, String openingId) {}

    Unit focus(String id) {
        return id == null ? null : byFocus.get(id);
    }

    List<Unit> path(String atomId) {
        return atomId == null ? List.of() : byAtom.getOrDefault(atomId, List.of());
    }

    static DeclaredCourseUnits build(List<SkillLandscape> courses, Map<String, LearningGoal> visible,
            Set<String> targets, Predicate<String> hasViews, Function<String, Set<String>> projectedAtoms) {
        return build(courses, visible, targets, hasViews, projectedAtoms, List.of());
    }

    /**
     * The declared units of the learner's runtime: the units of a course's own placement layer, and the
     * units declared on structure nodes of the learner's filtered views (composition view 1.4). A view
     * unit's focus is its section's focus ID and its scope is its node ID, so a stored focus, plan section
     * or card state keeps its meaning.
     */
    static DeclaredCourseUnits build(List<SkillLandscape> courses, Map<String, LearningGoal> visible,
            Set<String> targets, Predicate<String> hasViews, Function<String, Set<String>> projectedAtoms,
            Collection<Map<String, Object>> views) {
        var units = new LinkedHashMap<String, Unit>();
        var focuses = new LinkedHashMap<String, Unit>();
        var paths = new LinkedHashMap<String, List<Unit>>();
        var rejectedOpenings = new HashSet<String>();
        List<SkillLandscape> eligible = courses.stream()
                .filter(course -> course.getLandscapeId() != null
                        && course.getGoals() != null && course.getGoalPlacements() != null
                        && course.getProgramUnits() != null && course.getProgramUnits().stream()
                                .filter(Objects::nonNull).anyMatch(ProgramUnit::isLearningUnit)
                        && !hasViews.test(course.getLandscapeId()))
                .toList();
        for (Map<String, Object> view : views == null ? List.<Map<String, Object>>of() : views) {
            addViewUnits(view, visible, targets, projectedAtoms, units, focuses, paths, rejectedOpenings);
        }
        if (eligible.isEmpty()) {
            return units.isEmpty() && rejectedOpenings.isEmpty() ? EMPTY
                    : new DeclaredCourseUnits(List.copyOf(units.values()), Map.copyOf(focuses), Map.copyOf(paths),
                            Set.copyOf(rejectedOpenings));
        }
        var landscapesByGoal = new HashMap<String, String>();
        var sharedIds = new HashSet<String>();
        for (SkillLandscape course : courses) {
            if (course.getGoals() == null || course.getLandscapeId() == null) continue;
            for (LearningGoal goal : course.getGoals()) {
                if (goal == null || goal.getId() == null) continue;
                String previous = landscapesByGoal.putIfAbsent(goal.getId(), course.getLandscapeId());
                if (previous != null && !previous.equals(course.getLandscapeId())) sharedIds.add(goal.getId());
            }
        }
        for (SkillLandscape course : eligible) {
            String landscape = course.getLandscapeId();
            var declarations = new LinkedHashMap<String, ProgramUnit>();
            for (ProgramUnit unit : course.getProgramUnits()) {
                if (unit == null || unit.getId() == null || declarations.putIfAbsent(unit.getId(), unit) != null) {
                    declarations.clear();
                    break;
                }
            }
            if (declarations.isEmpty()) continue;
            var courseIds = new LinkedHashSet<String>();
            for (LearningGoal goal : course.getGoals()) {
                if (goal != null && goal.getId() != null && !sharedIds.contains(goal.getId())) {
                    courseIds.add(goal.getId());
                }
            }
            var owners = new LinkedHashMap<String, String>();
            var ambiguousOwners = new HashSet<String>();
            for (var placement : course.getGoalPlacements()) {
                if (placement == null || placement.getUnitId() == null
                        || (placement.getContext() != null && !placement.getContext().isEmpty())) continue;
                String goal = placement.getGoalId();
                if (!placement.isOwnership() || !courseIds.contains(goal) || !targets.contains(goal)
                        || !LearnerService.isAtomicGoal(visible.get(goal))) continue;
                String prior = owners.putIfAbsent(goal, placement.getUnitId());
                if (prior != null && !prior.equals(placement.getUnitId())) ambiguousOwners.add(goal);
            }
            ambiguousOwners.forEach(owners::remove);
            ambiguousOwners.stream().filter(goal -> LearnerService.isOrientationGoal(visible.get(goal)))
                    .forEach(rejectedOpenings::add);

            var atomPaths = new LinkedHashMap<String, List<String>>();
            var unitAtoms = new LinkedHashMap<String, Set<String>>();
            owners.forEach((goal, id) -> {
                ProgramUnit owner = declarations.get(id);
                List<String> ids = owner == null || !owner.isLearningUnit() ? List.of() : ancestors(id, declarations);
                if (ids.isEmpty()) {
                    if (LearnerService.isOrientationGoal(visible.get(goal))) rejectedOpenings.add(goal);
                    return;
                }
                atomPaths.put(goal, ids);
                ids.forEach(unit -> unitAtoms.computeIfAbsent(unit, ignored -> new LinkedHashSet<>()).add(goal));
            });
            if (unitAtoms.isEmpty()) continue;

            var byLocalId = new LinkedHashMap<String, Unit>();
            declarations.forEach((id, declaration) -> {
                Set<String> atoms = unitAtoms.get(id);
                if (atoms == null) return;
                String scopeId = stableId("scope", landscape, id);
                String focusId = stableId("focus", landscape, id);
                if (visible.containsKey(focusId) || focuses.containsKey(focusId)) return;
                List<String> openings = atoms.stream().filter(goal -> id.equals(owners.get(goal)))
                        .filter(goal -> LearnerService.isOrientationGoal(visible.get(goal))).toList();
                if (openings.size() > 1) rejectedOpenings.addAll(openings);
                Unit unit = new Unit(landscape, focusId, scopeId, declaration.getLabel(), declaration.getLabelEn(),
                        Collections.unmodifiableSet(new LinkedHashSet<>(atoms)),
                        openings.size() == 1 ? openings.getFirst() : null);
                byLocalId.put(id, unit);
            });

            // A unit has one identity: the catalog cluster with exactly its atoms, so the Cockpit tree,
            // the coach and the stored focus name the same goal. The first such cluster in catalog order
            // is the unit's focus; further ones still select it. A catalog cluster with equal membership
            // in multiple units identifies none, and a unit without a cluster keeps its computed ID.
            var unitByAtoms = new HashMap<Set<String>, String>();
            var ambiguousScopes = new HashSet<Set<String>>();
            byLocalId.forEach((id, unit) -> {
                if (unitByAtoms.putIfAbsent(unit.atoms(), id) != null) ambiguousScopes.add(unit.atoms());
            });
            ambiguousScopes.forEach(unitByAtoms::remove);
            var aliasesByUnit = new LinkedHashMap<String, List<String>>();
            for (String goalId : courseIds) {
                LearningGoal candidate = visible.get(goalId);
                if (candidate == null || LearnerService.isAtomicGoal(candidate) || focuses.containsKey(goalId)) continue;
                String unit = unitByAtoms.get(projectedAtoms.apply(goalId));
                if (unit != null) aliasesByUnit.computeIfAbsent(unit, ignored -> new ArrayList<>()).add(goalId);
            }
            byLocalId.replaceAll((id, computed) -> {
                List<String> aliases = aliasesByUnit.getOrDefault(id, List.of());
                Unit unit = aliases.isEmpty() ? computed : new Unit(landscape, aliases.getFirst(), computed.scopeId(),
                        computed.label(), computed.labelEn(), computed.atoms(), computed.openingId());
                units.put(unit.focusId(), unit);
                focuses.put(unit.focusId(), unit);
                aliases.forEach(alias -> focuses.putIfAbsent(alias, unit));
                // A focus stored under the computed ID (27 November to 1 December 2026) still selects the unit.
                focuses.putIfAbsent(computed.focusId(), unit);
                return unit;
            });
            atomPaths.forEach((goal, ids) -> {
                if (ids.stream().allMatch(byLocalId::containsKey)) {
                    paths.put(goal, ids.stream().map(byLocalId::get).toList());
                }
            });
        }
        return units.isEmpty() && rejectedOpenings.isEmpty() ? EMPTY
                : new DeclaredCourseUnits(List.copyOf(units.values()), Map.copyOf(focuses), Map.copyOf(paths),
                        Set.copyOf(rejectedOpenings));
    }

    /**
     * The units declared on the structure nodes of one learner view. A unit holds the atomic targets of the
     * goal entries under it (its own goals and its preparation places, a goal in its first place) and those
     * of its child units. Its opening is its first child when that is its one own orientation goal; any other
     * own orientation goal opens nothing.
     */
    private static void addViewUnits(Map<String, Object> view, Map<String, LearningGoal> visible, Set<String> targets,
            Function<String, Set<String>> projectedAtoms, Map<String, Unit> units, Map<String, Unit> focuses,
            Map<String, List<Unit>> paths, Set<String> rejectedOpenings) {
        List<CompositionViewUnits.Unit> declared = CompositionViewUnits.units(view);
        if (declared.isEmpty() || !(view.get("landscapeId") instanceof String landscape)) return;
        var placed = new HashSet<String>();
        var direct = new LinkedHashMap<String, Set<String>>();
        var ownAtoms = new LinkedHashMap<String, Set<String>>();
        for (var unit : declared) {
            var own = new LinkedHashSet<String>();
            for (String reference : unit.targetGoalIds()) {
                for (String atom : projectedAtoms.apply(reference)) if (placed.add(atom)) own.add(atom);
            }
            var atoms = new LinkedHashSet<>(own);
            for (String preparation : unit.preparationGoalIds()) {
                if (targets.contains(preparation) && LearnerService.isAtomicGoal(visible.get(preparation)) && placed.add(preparation)) {
                    atoms.add(preparation);
                }
            }
            ownAtoms.put(unit.nodeId(), own);
            direct.put(unit.nodeId(), atoms);
        }
        // Total scope: a parent holds its children's atoms; parents precede their children in tree order.
        var total = new LinkedHashMap<String, Set<String>>();
        for (var unit : declared) total.put(unit.nodeId(), new LinkedHashSet<>(direct.get(unit.nodeId())));
        for (var unit : declared.reversed()) {
            if (unit.parentNodeId() != null && total.containsKey(unit.parentNodeId())) {
                total.get(unit.parentNodeId()).addAll(total.get(unit.nodeId()));
            }
        }
        var byNode = new LinkedHashMap<String, Unit>();
        for (var unit : declared) {
            Set<String> atoms = total.get(unit.nodeId());
            String focusId = unit.focusId();
            if (atoms.isEmpty() || focuses.containsKey(focusId)) continue;
            List<String> orientations = ownAtoms.get(unit.nodeId()).stream()
                    .filter(goal -> LearnerService.isOrientationGoal(visible.get(goal))).toList();
            String opening = orientations.size() == 1 && orientations.getFirst().equals(unit.firstChildGoalId())
                    ? orientations.getFirst() : null;
            if (opening == null) rejectedOpenings.addAll(orientations);
            Unit projected = new Unit(landscape, focusId, unit.nodeId(), unit.label(), unit.labelEn(),
                    Collections.unmodifiableSet(new LinkedHashSet<>(atoms)), opening);
            units.put(focusId, projected);
            focuses.put(focusId, projected);
            byNode.put(unit.nodeId(), projected);
        }
        var parentOf = new HashMap<String, String>();
        declared.forEach(unit -> { if (unit.parentNodeId() != null) parentOf.put(unit.nodeId(), unit.parentNodeId()); });
        for (var unit : declared) {
            var path = new ArrayList<Unit>();
            for (String node = unit.nodeId(); node != null && byNode.containsKey(node); node = parentOf.get(node)) {
                path.add(byNode.get(node));
            }
            if (path.isEmpty()) continue;
            for (String atom : direct.get(unit.nodeId())) paths.putIfAbsent(atom, List.copyOf(path));
        }
    }

    private static List<String> ancestors(String id, Map<String, ProgramUnit> declarations) {
        var result = new ArrayList<String>();
        var visited = new HashSet<String>();
        while (id != null) {
            ProgramUnit unit = declarations.get(id);
            if (unit == null || !visited.add(id)) return List.of();
            if (unit.isLearningUnit()) result.add(id);
            id = unit.getParentUnitId();
        }
        return result;
    }

    static String computedFocusId(String landscape, String unit) {
        return stableId("focus", landscape, unit);
    }

    private static String stableId(String kind, String landscape, String unit) {
        return UUID.nameUUIDFromBytes(("skillpilot:declared-course-unit:" + kind + ":" + landscape + ":" + unit)
                .getBytes(StandardCharsets.UTF_8)).toString();
    }
}
