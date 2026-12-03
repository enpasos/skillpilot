package com.skillpilot.backend.composition;

import static org.assertj.core.api.Assertions.assertThat;

import com.skillpilot.backend.composition.TaskUnitPlacement.Outcome;
import com.skillpilot.backend.landscape.LearningGoal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

/**
 * The pure rule of 3 December 2026 on small trees: the cases the shared fixture does not hold (inherited requires, a
 * canonical subtree split by a moving task, ties by title, the reviewed cut, the fallback of an emptied section,
 * membership in the learner's tree, an unchanged tree and idempotence). The fixture itself is asserted on the learner's
 * compiled tree by {@code TaskUnitPlacementFixtureTest}.
 */
class TaskUnitPlacementTest {
    private final Map<String, LearningGoal> goals = new LinkedHashMap<>();

    private LearningGoal goal(String id, String title, String kind, List<String> requires, List<String> contains) {
        LearningGoal goal = new LearningGoal();
        goal.setId(id);
        goal.setTitle(title);
        goal.setRequires(requires);
        goal.setContains(contains);
        if ("exam".equals(kind) || "memory".equals(kind)) goal.setNodeKind(kind);
        if ("orientation".equals(kind)) goal.setSemanticKind(kind);
        goals.put(id, goal);
        return goal;
    }

    private static Map<String, Object> entry(String goal) {
        return Map.of("kind", "goalEntry", "goalId", goal, "projectionRole", "target");
    }

    private static Map<String, Object> preparation(String goal) {
        return Map.of("kind", "goalEntry", "goalId", goal, "projectionRole", "prerequisiteOnly");
    }

    private static Map<String, Object> subtree(String goal) {
        return Map.of("kind", "canonicalSubtree", "goalId", goal, "projectionRole", "target");
    }

    private static Map<String, Object> section(String id, Object... children) {
        return sectionWith(id, Map.of(), children);
    }

    private static Map<String, Object> sectionWith(String id, Map<String, Object> extra, Object... children) {
        Map<String, Object> node = new LinkedHashMap<>(extra);
        node.put("kind", "structure");
        node.put("id", id);
        node.put("children", List.of(children));
        return node;
    }

    private static Map<String, Object> view(Object... roots) {
        return Map.of("viewId", "v", "landscapeId", "s", "rootNodes", List.of(roots));
    }

    private TaskUnitPlacement.Result apply(Map<String, Object> view) {
        return TaskUnitPlacement.apply(view, TaskUnitPlacement.Catalog.of(goals), null, null);
    }

    /** A stage with topic A (opening, two goals) and topic B (two goals), used by most cases. */
    private void topics() {
        goal("OA", "Einstieg A", "orientation", List.of(), List.of());
        goal("A1", "A bestimmen", null, List.of(), List.of());
        goal("A2", "A deuten", null, List.of("A1"), List.of());
        goal("B1", "B bestimmen", null, List.of(), List.of());
        goal("B2", "B deuten", null, List.of("B1"), List.of());
    }

    @Test
    void aTaskInheritsTheRequiresOfItsCatalogClusterAndMovesWithThem() {
        topics();
        goal("KT", "Aufgaben zu B", null, List.of("B1"), List.of("T"));
        goal("T", "Aufgabe zu B", "exam", List.of(), List.of());
        var result = apply(view(section("stufe",
                section("a", entry("OA"), entry("A1"), entry("A2")),
                section("b", entry("B1"), entry("B2")),
                section("uebungen", entry("T")))));
        assertThat(result.placements()).containsExactly(new TaskUnitPlacement.Placement("T", "uebungen", Outcome.MOVES, "b"));
        assertThat(childIds(result.view(), "b")).containsExactly("B1", "B2", "T");
        assertThat(result.removedSections()).containsExactly("uebungen");
        assertThat(result.emptiedSections()).containsExactly(Map.entry("uebungen", "stufe"));
    }

    @Test
    void aCanonicalSubtreeKeepsItsStayingPartsInPlaceAndItsMovingTasksLeaveOrderedByTitle() {
        topics();
        goal("KX", "Übungen", null, List.of(), List.of("TZ", "TY", "TAB"));
        goal("TZ", "Zuletzt: A anwenden", "exam", List.of("A2"), List.of());
        goal("TY", "Anfangs: A rechnen", "exam", List.of("A1"), List.of());
        goal("TAB", "A und B verbinden", "exam", List.of("A2", "B2"), List.of());
        var result = apply(view(section("stufe",
                section("a", entry("OA"), entry("A1"), entry("A2")),
                section("b", entry("B1"), entry("B2")),
                section("uebungen", subtree("KX")))));
        assertThat(result.moves()).extracting(TaskUnitPlacement.Placement::taskId).containsExactlyInAnyOrder("TZ", "TY");
        assertThat(result.placements()).filteredOn(placement -> placement.taskId().equals("TAB")).singleElement()
                .extracting(TaskUnitPlacement.Placement::outcome).isEqualTo(Outcome.CLOSES_UNIT_ABOVE);
        // Both leave one entry at one position: the title decides their order at the end of the unit.
        assertThat(childIds(result.view(), "a")).containsExactly("OA", "A1", "A2", "TY", "TZ");
        assertThat(children(result.view(), "a").subList(3, 5)).allSatisfy(node -> {
            assertThat(node.get("kind")).isEqualTo("canonicalSubtree");
            assertThat(node.get("projectionRole")).isEqualTo("target");
        });
        // The section keeps the part of the cluster that stays, as a canonical subtree in the cluster's place.
        assertThat(children(result.view(), "uebungen")).containsExactly(
                Map.of("kind", "canonicalSubtree", "goalId", "TAB", "projectionRole", "target"));
        assertThat(result.removedSections()).isEmpty();
        assertThat(result.emptiedSections()).isEmpty();
    }

    @Test
    void movedTasksFollowTheOrderOfTheirSourceSectionsThenTheirPlaceThere() {
        topics();
        goal("T1", "Z zuerst", "exam", List.of("B2"), List.of());
        goal("T2", "A danach", "exam", List.of("B1"), List.of());
        goal("T3", "M zuletzt", "exam", List.of("B1"), List.of());
        var result = apply(view(section("stufe",
                section("b", entry("B1"), entry("B2")),
                section("uebungen", entry("T1"), entry("T2")),
                section("mehr", entry("T3")))));
        assertThat(childIds(result.view(), "b")).containsExactly("B1", "B2", "T1", "T2", "T3");
        assertThat(result.removedSections()).containsExactlyInAnyOrder("uebungen", "mehr");
    }

    @Test
    void aUnitThatALearningMaterialBindsTakesNoMovedTaskAndTheRulePassesOverIt() {
        topics();
        goal("T1", "Aufgabe zu B von außen", "exam", List.of("B1"), List.of());
        goal("T2", "Aufgabe zu A", "exam", List.of("A1"), List.of());
        goal("T3", "Aufgabe zu B aus den Prüfungen", "exam", List.of("B2"), List.of());
        Map<String, Object> declared = Map.of("learningUnit", Map.of("promise", "A", "promiseEn", "A", "revision", 1));
        // As in the Hessian introductory phase: "e1" and its child "fall" are bound by a learning material.
        var view = view(
                section("phase",
                        section("e1", section("fall", entry("B1"), entry("B2"))),
                        sectionWith("e2", declared, entry("OA"), entry("A1"), entry("A2")),
                        section("pruefungen", entry("T3"))),
                section("uebungen", entry("T1"), entry("T2")));
        Set<String> bound = Set.of("e1", "fall");
        var result = TaskUnitPlacement.apply(view, TaskUnitPlacement.Catalog.of(goals), null, bound::contains);
        assertThat(result.placements()).containsExactly(
                new TaskUnitPlacement.Placement("T3", "pruefungen", Outcome.CLOSES_UNIT_ABOVE, "phase"),
                new TaskUnitPlacement.Placement("T1", "uebungen", Outcome.MOVES, "phase"),
                new TaskUnitPlacement.Placement("T2", "uebungen", Outcome.MOVES, "e2"));
        assertThat(childIds(result.view(), "fall")).containsExactly("B1", "B2");
        assertThat(childIds(result.view(), "phase")).containsExactly("unit:e1", "unit:e2", "unit:pruefungen", "T1");
        // A learningUnit declaration alone binds nothing.
        assertThat(childIds(result.view(), "e2")).containsExactly("OA", "A1", "A2", "T2");
        assertThat(result.removedSections()).containsExactly("uebungen");
    }

    @Test
    void aTaskThatTheTreePlacesInMoreThanOneSectionStays() {
        topics();
        goal("T1", "Aufgabe zu B an zwei Stellen", "exam", List.of("B1"), List.of());
        goal("T2", "Aufgabe zu B", "exam", List.of("B2"), List.of());
        var result = apply(view(section("stufe",
                section("b", entry("B1"), entry("B2")),
                section("uebungen", entry("T1"), entry("T2")),
                section("mehr", entry("T1")))));
        assertThat(result.placements()).containsExactly(
                new TaskUnitPlacement.Placement("T1", "uebungen", Outcome.PLACED, null),
                new TaskUnitPlacement.Placement("T2", "uebungen", Outcome.MOVES, "b"));
        assertThat(childIds(result.view(), "uebungen")).containsExactly("T1");
        assertThat(childIds(result.view(), "mehr")).containsExactly("T1");
    }

    @Test
    void aSectionLeftWithAPreparationStaysInTheTreeButReadsAsEmptiedForAStoredFocus() {
        topics();
        goal("T", "Aufgabe zu B", "exam", List.of("B2"), List.of());
        var result = apply(view(section("fach",
                section("stufe",
                        section("b", entry("B1"), entry("B2")),
                        section("uebungen", preparation("A1"), entry("T"))))));
        assertThat(result.removedSections()).isEmpty();
        assertThat(childIds(result.view(), "uebungen")).containsExactly("A1");
        assertThat(result.emptiedSections()).containsExactly(Map.entry("uebungen", "stufe"));
    }

    @Test
    void onlyGoalsOfTheLearnersTreeAreExaminedAndPlaced() {
        topics();
        goal("T1", "Aufgabe zu A", "exam", List.of("A1"), List.of());
        goal("T2", "Gefilterte Aufgabe", "exam", List.of("B1"), List.of());
        var view = view(section("stufe",
                section("a", entry("OA"), entry("A1")),
                section("uebungen", entry("T1"), entry("T2"))));
        Set<String> tree = Set.of("OA", "T1", "T2");
        var result = TaskUnitPlacement.apply(view, TaskUnitPlacement.Catalog.of(goals), tree::contains, null);
        // A1 is not in the learner's tree: T1 examines nothing there; T2's goal B1 has no place in this tree.
        assertThat(result.placements()).extracting(TaskUnitPlacement.Placement::outcome)
                .containsExactly(Outcome.STAYS_NO_EXAMINED_GOAL, Outcome.STAYS_NO_EXAMINED_GOAL);
        assertThat(result.view()).isSameAs(view);
    }

    @Test
    void aSectionLeftWithGoalsOutsideTheLearnersTreeIsRemovedAndOneThatNeverHeldAGoalStays() {
        topics();
        goal("T", "Aufgabe zu B", "exam", List.of("B1"), List.of());
        goal("F", "Gefilterte Aufgabe", "exam", List.of("B1"), List.of());
        goal("G", "Andere gefilterte Aufgabe", "exam", List.of("B2"), List.of());
        var view = view(section("stufe",
                section("b", entry("B1"), entry("B2")),
                section("uebungen", entry("T"), entry("F")),
                section("andere", entry("G"))));
        Set<String> tree = Set.of("B1", "B2", "T");
        var result = TaskUnitPlacement.apply(view, TaskUnitPlacement.Catalog.of(goals), tree::contains, null);
        assertThat(result.moves()).extracting(TaskUnitPlacement.Placement::taskId).containsExactly("T");
        // "uebungen" keeps only a goal the learner's filter leaves out: it holds no goal of the tree any more.
        assertThat(result.removedSections()).containsExactly("uebungen");
        assertThat(childIds(result.view(), "uebungen")).isNull();
        // "andere" held no goal of the tree before the rule: not the rule's to remove.
        assertThat(childIds(result.view(), "andere")).containsExactly("G");
        assertThat(result.emptiedSections()).containsExactly(Map.entry("uebungen", "stufe"));
    }

    @Test
    void aTreeWithoutMovesIsReturnedAsItIsAndThePlacedTreeIsAFixedPoint() {
        topics();
        goal("T1", "Aufgabe zu A", "exam", List.of("A1"), List.of());
        goal("T2", "Aufgabe zu B", "exam", List.of("B1"), List.of());
        goal("D", "Karten zu A", "memory", List.of("A1"), List.of());
        var unchanged = view(section("stufe", section("a", entry("OA"), entry("A1"), entry("D"), entry("T1"))));
        var kept = apply(unchanged);
        assertThat(kept.view()).isSameAs(unchanged);
        assertThat(kept.changed()).isFalse();
        assertThat(kept.placements()).containsExactly(new TaskUnitPlacement.Placement("T1", "a", Outcome.PLACED, null));

        var placed = apply(view(section("stufe",
                section("a", entry("OA"), entry("A1")),
                section("b", entry("B1")),
                section("uebungen", entry("T1"), entry("T2")))));
        assertThat(placed.changed()).isTrue();
        var again = apply(placed.view());
        assertThat(again.changed()).isFalse();
        assertThat(again.view()).isSameAs(placed.view());
        assertThat(again.placements()).extracting(TaskUnitPlacement.Placement::outcome).containsOnly(Outcome.PLACED);
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> children(Map<String, Object> view, String section) {
        List<Object> pending = new ArrayList<>((List<Object>) view.get("rootNodes"));
        while (!pending.isEmpty()) {
            Map<String, Object> node = (Map<String, Object>) pending.removeFirst();
            if (!"structure".equals(node.get("kind"))) continue;
            List<Map<String, Object>> children = (List<Map<String, Object>>) node.get("children");
            if (section.equals(node.get("id"))) return children;
            pending.addAll(children);
        }
        return null;
    }

    private static List<String> childIds(Map<String, Object> view, String section) {
        List<Map<String, Object>> children = children(view, section);
        return children == null ? null : children.stream()
                .map(node -> (String) (node.get("goalId") != null ? node.get("goalId") : "unit:" + node.get("id"))).toList();
    }
}
