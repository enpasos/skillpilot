package com.skillpilot.backend.service;

import com.skillpilot.backend.composition.CompositionViewUnits;
import com.skillpilot.backend.landscape.GoalPlacement;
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

record DeclaredCourseUnits(List<Unit> units, Map<String, Unit> byFocus, Map<String, Unit> byScope,
        Map<String, List<Unit>> byAtom, Set<String> rejectedOpenings) {
    static final DeclaredCourseUnits EMPTY = new DeclaredCourseUnits(List.of(), Map.of(), Map.of(), Map.of(), Set.of());

    /**
     * One declared unit. {@code legacyScopeId} is the card scope the unit had before 1 December 2026 (a computed ID
     * for a course unit, else its scope); only the card step's offer key reads it, so an offer stays the same offer.
     */
    record Unit(String landscapeId, String focusId, String scopeId, String label, String labelEn,
            Set<String> atoms, String openingId, String legacyScopeId) {}

    /** The unit a stored or requested focus names; a computed ID of the frozen table reads as its cluster. */
    Unit focus(String id) {
        return id == null ? null : byFocus.get(StoredUnitIds.translate(id));
    }

    /** The unit a card scope names (an issued card check, a published card step); computed IDs translate. */
    Unit scope(String id) {
        return id == null ? null : byScope.get(StoredUnitIds.translate(id));
    }

    List<Unit> path(String atomId) {
        return atomId == null ? List.of() : byAtom.getOrDefault(atomId, List.of());
    }

    static DeclaredCourseUnits build(List<SkillLandscape> courses, Map<String, LearningGoal> visible,
            Set<String> targets, Predicate<String> hasViews, Function<String, Set<String>> projectedAtoms) {
        return build(courses, visible, targets, hasViews, projectedAtoms, List.of());
    }

    /**
     * The declared units of the learner's runtime: the units of a course, declared on its catalog clusters
     * ({@code learningUnit}, 1 December 2026) or in its old placement layer ({@code programUnits} and
     * {@code goalPlacements}, kept for the Linear Algebra course until its conversion and for test fixtures), and
     * the units declared on structure nodes of the learner's filtered views (composition view 1.4). A view
     * unit's focus is its section's focus ID and its scope is its node ID, so a stored focus, plan section
     * or card state keeps its meaning. A course unit with a catalog cluster has the cluster's ID as its only
     * ID, for focus and card scope; a unit of the old form without a cluster keeps its computed IDs.
     */
    static DeclaredCourseUnits build(List<SkillLandscape> courses, Map<String, LearningGoal> visible,
            Set<String> targets, Predicate<String> hasViews, Function<String, Set<String>> projectedAtoms,
            Collection<Map<String, Object>> views) {
        return build(courses, visible, targets, hasViews, projectedAtoms, views, null);
    }

    /** The orientation goal a learning material binds to a view section, or null ({@code curricula/unit-learning-materials.json}). */
    @FunctionalInterface
    interface MaterialOpenings {
        String opening(String landscapeId, String viewId, String nodeId);
    }

    /**
     * As above; a unit declared on a view node without its own opening as first child opens through the orientation
     * goal a learning material binds to its section, when that goal is one of its own atomic orientation goals
     * (3 December 2026). A unit without either opening is a valid unit: nothing waits for an opening.
     */
    static DeclaredCourseUnits build(List<SkillLandscape> courses, Map<String, LearningGoal> visible,
            Set<String> targets, Predicate<String> hasViews, Function<String, Set<String>> projectedAtoms,
            Collection<Map<String, Object>> views, MaterialOpenings materialOpenings) {
        return build(courses, visible, targets, hasViews, projectedAtoms, views, materialOpenings, List.of());
    }

    /** As below, an atomic entry of a view by rule being one of its unit's atoms when it is a target. */
    static DeclaredCourseUnits build(List<SkillLandscape> courses, Map<String, LearningGoal> visible,
            Set<String> targets, Predicate<String> hasViews, Function<String, Set<String>> projectedAtoms,
            Collection<Map<String, Object>> views, MaterialOpenings materialOpenings,
            Collection<Map<String, Object>> catalogViews) {
        return build(courses, visible, targets, hasViews, projectedAtoms, views, materialOpenings, catalogViews, targets::contains);
    }

    /**
     * As above, with the views by rule of the Gymnasium subjects the learner gets without a view
     * ({@link CatalogUnitsByRule}, 3 December 2026): every section of such a view is a unit, read by the section rule.
     * Its focus and card scope are its cluster's goal ID, so a stored focus, plan section or card state on the cluster
     * keeps its meaning. It opens through its own orientation goal when that is its one own orientation goal and its
     * first child, as the app reads it; a unit without one is valid, and no orientation goal of it is set aside. An
     * atomic entry of such a view is an atom of its unit exactly when {@code catalogTargets} names it (the learner's
     * regular targets that are no preparation), read directly; only another entry goes through {@code projectedAtoms}.
     */
    static DeclaredCourseUnits build(List<SkillLandscape> courses, Map<String, LearningGoal> visible,
            Set<String> targets, Predicate<String> hasViews, Function<String, Set<String>> projectedAtoms,
            Collection<Map<String, Object>> views, MaterialOpenings materialOpenings,
            Collection<Map<String, Object>> catalogViews, Predicate<String> catalogTargets) {
        var units = new LinkedHashMap<String, Unit>();
        var focuses = new LinkedHashMap<String, Unit>();
        var scopes = new LinkedHashMap<String, Unit>();
        var paths = new LinkedHashMap<String, List<Unit>>();
        var rejectedOpenings = new HashSet<String>();
        List<SkillLandscape> eligible = courses.stream()
                .filter(course -> course.getLandscapeId() != null && course.getGoals() != null
                        && (CatalogLearningUnits.declares(course) || (course.getGoalPlacements() != null
                                && course.getProgramUnits() != null && course.getProgramUnits().stream()
                                        .filter(Objects::nonNull).anyMatch(ProgramUnit::isLearningUnit)))
                        && !hasViews.test(course.getLandscapeId()))
                .toList();
        for (Map<String, Object> view : views == null ? List.<Map<String, Object>>of() : views) {
            addViewUnits(view, false, visible, targets, projectedAtoms, units, focuses, paths, rejectedOpenings, materialOpenings);
        }
        for (Map<String, Object> view : catalogViews == null ? List.<Map<String, Object>>of() : catalogViews) {
            // An atomic entry is its own projection when it is a target: no scan of the target set per atom.
            Function<String, Set<String>> catalogAtoms = reference -> LearnerService.isAtomicGoal(visible.get(reference))
                    ? (catalogTargets.test(reference) ? Set.of(reference) : Set.of()) : projectedAtoms.apply(reference);
            addViewUnits(view, true, visible, targets, catalogAtoms, units, focuses, paths, rejectedOpenings, null);
        }
        units.values().forEach(unit -> scopes.putIfAbsent(unit.scopeId(), unit));
        if (eligible.isEmpty()) return result(units, focuses, scopes, paths, rejectedOpenings);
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
            // A course declares its units on its catalog clusters or, until its conversion, in the old form; a
            // course with both is read in the new form only (the unit validator refuses it).
            boolean catalogForm = CatalogLearningUnits.declares(course);
            CatalogLearningUnits.Projection catalog = catalogForm ? CatalogLearningUnits.project(course) : null;
            List<ProgramUnit> programUnits = catalogForm ? catalog.programUnits() : course.getProgramUnits();
            List<GoalPlacement> goalPlacements = catalogForm ? catalog.placements() : course.getGoalPlacements();
            Map<String, String> catalogOpenings = new HashMap<>();
            if (catalogForm) catalog.units().forEach(unit -> {
                if (unit.openingGoalId() != null) catalogOpenings.put(unit.id(), unit.openingGoalId());
            });
            var declarations = new LinkedHashMap<String, ProgramUnit>();
            for (ProgramUnit unit : programUnits) {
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
            for (var placement : goalPlacements) {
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
                // The new form's unit is its cluster; the old form's unit gets computed IDs, replaced below by its cluster.
                String scopeId = catalogForm ? id : stableId("scope", landscape, id);
                String focusId = catalogForm ? id : stableId("focus", landscape, id);
                if ((!catalogForm && visible.containsKey(focusId)) || focuses.containsKey(focusId)) return;
                List<String> openings = atoms.stream().filter(goal -> id.equals(owners.get(goal)))
                        .filter(goal -> LearnerService.isOrientationGoal(visible.get(goal))).toList();
                // A cluster's opening is its first child (view format 1.4); any other own orientation goal opens nothing.
                String opening = openings.size() == 1 && (!catalogForm || openings.getFirst().equals(catalogOpenings.get(id)))
                        ? openings.getFirst() : null;
                if (opening == null) rejectedOpenings.addAll(openings);
                Unit unit = new Unit(landscape, focusId, scopeId, declaration.getLabel(), declaration.getLabelEn(),
                        Collections.unmodifiableSet(new LinkedHashSet<>(atoms)), opening,
                        catalogForm ? StoredUnitIds.legacyScopeId(id) : scopeId);
                byLocalId.put(id, unit);
            });
            if (catalogForm) {
                byLocalId.values().forEach(unit -> {
                    units.put(unit.focusId(), unit);
                    focuses.put(unit.focusId(), unit);
                    scopes.putIfAbsent(unit.scopeId(), unit);
                });
                atomPaths.forEach((goal, ids) -> {
                    if (ids.stream().allMatch(byLocalId::containsKey)) paths.put(goal, ids.stream().map(byLocalId::get).toList());
                });
                continue;
            }

            // A unit of the old form has one identity too: the catalog cluster with exactly its atoms, so the
            // Cockpit tree, the coach, the stored focus and the card scope name the same goal. The first such
            // cluster in catalog order is the unit's focus and card scope; further ones still select it. A catalog
            // cluster with equal membership in multiple units identifies none, and a unit without a cluster keeps
            // its computed IDs.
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
                Unit unit = aliases.isEmpty() ? computed : new Unit(landscape, aliases.getFirst(), aliases.getFirst(),
                        computed.label(), computed.labelEn(), computed.atoms(), computed.openingId(), computed.scopeId());
                units.put(unit.focusId(), unit);
                focuses.put(unit.focusId(), unit);
                scopes.putIfAbsent(unit.scopeId(), unit);
                aliases.forEach(alias -> focuses.putIfAbsent(alias, unit));
                // A focus or card scope stored under a computed ID (27 November to 1 December 2026) still selects the
                // unit; for the Linear Algebra course the frozen table (StoredUnitIds) translates it as well.
                focuses.putIfAbsent(computed.focusId(), unit);
                scopes.putIfAbsent(computed.scopeId(), unit);
                return unit;
            });
            atomPaths.forEach((goal, ids) -> {
                if (ids.stream().allMatch(byLocalId::containsKey)) {
                    paths.put(goal, ids.stream().map(byLocalId::get).toList());
                }
            });
        }
        return result(units, focuses, scopes, paths, rejectedOpenings);
    }

    private static DeclaredCourseUnits result(Map<String, Unit> units, Map<String, Unit> focuses, Map<String, Unit> scopes,
            Map<String, List<Unit>> paths, Set<String> rejectedOpenings) {
        return units.isEmpty() && rejectedOpenings.isEmpty() ? EMPTY
                : new DeclaredCourseUnits(List.copyOf(units.values()), Map.copyOf(focuses), Map.copyOf(scopes),
                        Map.copyOf(paths), Set.copyOf(rejectedOpenings));
    }

    /**
     * The units declared on the structure nodes of one learner view. A unit holds the atomic targets of the
     * goal entries under it (its own goals and its preparation places, a goal in its first place) and those
     * of its child units. Its opening is its first child when that is its one own orientation goal, else the own
     * orientation goal a learning material binds to its section; any other own orientation goal opens nothing.
     * Only declared nodes are read here (since 3 December 2026 every section is a unit of the view's course; an
     * undeclared section reaches the learner through the section path, unchanged). A view by rule of a catalog
     * ({@code byRule}) has no other path: every section is read, focus and scope are the node ID (its cluster's goal ID),
     * it opens through its first child when that is its one own orientation goal (no learning material binds a catalog
     * cluster), and none of its orientation goals is set aside.
     */
    private static void addViewUnits(Map<String, Object> view, boolean byRule, Map<String, LearningGoal> visible, Set<String> targets,
            Function<String, Set<String>> projectedAtoms, Map<String, Unit> units, Map<String, Unit> focuses,
            Map<String, List<Unit>> paths, Set<String> rejectedOpenings, MaterialOpenings materialOpenings) {
        // A view by rule of a catalog (CatalogUnitsByRule) has every section as a unit, named by its cluster's goal ID.
        List<CompositionViewUnits.Unit> declared = byRule ? CompositionViewUnits.units(view) : CompositionViewUnits.declaredUnits(view);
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
            String focusId = byRule ? unit.nodeId() : unit.focusId();
            if (atoms.isEmpty() || focuses.containsKey(focusId)) continue;
            List<String> orientations = ownAtoms.get(unit.nodeId()).stream()
                    .filter(goal -> LearnerService.isOrientationGoal(visible.get(goal))).toList();
            String opening = orientations.size() == 1 && orientations.getFirst().equals(unit.firstChildGoalId())
                    ? orientations.getFirst() : null;
            if (!byRule) {
                if (opening == null) opening = materialOpening(view, landscape, unit.nodeId(), ownAtoms.get(unit.nodeId()), visible, materialOpenings);
                for (String orientation : orientations) if (!orientation.equals(opening)) rejectedOpenings.add(orientation);
            }
            Unit projected = new Unit(landscape, focusId, unit.nodeId(), unit.label(), unit.labelEn(),
                    Collections.unmodifiableSet(new LinkedHashSet<>(atoms)), opening, unit.nodeId());
            units.put(focusId, projected);
            focuses.put(focusId, projected);
            byNode.put(unit.nodeId(), projected);
        }
        var parentOf = new HashMap<String, String>();
        declared.forEach(unit -> { if (unit.parentNodeId() != null) parentOf.put(unit.nodeId(), unit.parentNodeId()); });
        for (var unit : declared) {
            var path = new ArrayList<Unit>();
            var seen = new HashSet<String>();
            // The walk up stops at a section it has already seen, so a cyclic parent map cannot loop.
            for (String node = unit.nodeId(); node != null && byNode.containsKey(node) && seen.add(node); node = parentOf.get(node)) {
                path.add(byNode.get(node));
            }
            if (path.isEmpty()) continue;
            for (String atom : direct.get(unit.nodeId())) paths.putIfAbsent(atom, List.copyOf(path));
        }
    }

    /** The own atomic orientation goal a learning material binds to the section (a merged view binds it in all its sources). */
    private static String materialOpening(Map<String, Object> view, String landscape, String nodeId, Set<String> own,
            Map<String, LearningGoal> visible, MaterialOpenings materialOpenings) {
        if (materialOpenings == null || !(view.get("viewId") instanceof String viewId)) return null;
        String bound = materialOpenings.opening(landscape, viewId, nodeId);
        return bound != null && own.contains(bound) && LearnerService.isOrientationGoal(visible.get(bound)) ? bound : null;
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

    /** The focus ID the backend computed for a unit of the old form from 27 November to 1 December 2026. */
    static String computedFocusId(String landscape, String unit) {
        return stableId("focus", landscape, unit);
    }

    /** The card-scope ID the backend computed for a unit of the old form from 27 November to 1 December 2026. */
    static String computedScopeId(String landscape, String unit) {
        return stableId("scope", landscape, unit);
    }

    private static String stableId(String kind, String landscape, String unit) {
        return UUID.nameUUIDFromBytes(("skillpilot:declared-course-unit:" + kind + ":" + landscape + ":" + unit)
                .getBytes(StandardCharsets.UTF_8)).toString();
    }
}
