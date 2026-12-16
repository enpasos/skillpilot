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
 * canonical subtree split by a moving task, the order of moved tasks, the reviewed cut and declared units, the reading
 * of an emptied section, membership in the learner's tree, an unchanged tree and idempotence), and the findings of the
 * independent review of the same day. No section leaves the tree (decision R1). The fixture itself is asserted on the
 * learner's compiled tree by {@code TaskUnitPlacementFixtureTest}.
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

    @Test
    void aTaskCannotMoveAheadOfAnExplicitPreparationEvenAcrossStages() {
        goal("force", "Force", "ordinary", List.of(), List.of());
        goal("circle", "Circular motion", "ordinary", List.of(), List.of());
        goal("curve", "Curve", "exam", List.of("force", "circle"), List.of());
        var place = new LinkedHashMap<>(preparation("circle"));
        place.put("acquisitionPlacement", true);
        var order = Map.<String, Object>of("childOrder", Map.of("after", List.of(
                Map.of("unit", "middle", "after", "lower"), Map.of("unit", "upper", "after", "middle"))));
        var lower = section("lower", section("forces", entry("force")));
        var upper = section("upper", section("motion", place), section("tasks", entry("curve")));
        var ordered = view(sectionWith("course", order, lower, section("middle"), upper));
        var result = apply(ordered);
        assertThat(result.view()).isSameAs(ordered);
        assertThat(result.placements()).containsExactly(new TaskUnitPlacement.Placement("curve", "tasks", Outcome.PLACED, null));

        // Neither the display order nor an exclusion without a learning place constrains a move.
        assertThat(apply(view(section("course", lower, upper))).moves()).hasSize(1);
        place.remove("acquisitionPlacement");
        assertThat(apply(ordered).moves()).hasSize(1);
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
        assertThat(childIds(result.view(), "uebungen")).isEmpty();
        assertThat(result.emptiedSections()).containsExactly(Map.entry("uebungen", "stufe"));
    }

    @Test
    void aCanonicalSubtreeKeepsItsStayingPartsInPlaceAndItsMovingTasksLeaveInTheOrderOfContains() {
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
        // Both leave one entry: the order of contains decides their order at the end of the unit (decision R5).
        assertThat(childIds(result.view(), "a")).containsExactly("OA", "A1", "A2", "TZ", "TY");
        assertThat(children(result.view(), "a").subList(3, 5)).allSatisfy(node -> {
            assertThat(node.get("kind")).isEqualTo("canonicalSubtree");
            assertThat(node.get("projectionRole")).isEqualTo("target");
        });
        // The section keeps the part of the cluster that stays, as a canonical subtree in the cluster's place.
        assertThat(children(result.view(), "uebungen")).containsExactly(
                Map.of("kind", "canonicalSubtree", "goalId", "TAB", "projectionRole", "target"));
        assertThat(result.emptiedSections()).isEmpty();
    }

    @Test
    void movedTasksFollowTheOrderInWhichTheTreeListsThem() {
        topics();
        goal("T1", "Z zuerst", "exam", List.of("B2"), List.of());
        goal("T2", "A danach", "exam", List.of("B1"), List.of());
        goal("T3", "M zuletzt", "exam", List.of("B1"), List.of());
        var result = apply(view(section("stufe",
                section("b", entry("B1"), entry("B2")),
                section("uebungen", entry("T1"), entry("T2")),
                section("mehr", entry("T3")))));
        assertThat(childIds(result.view(), "b")).containsExactly("B1", "B2", "T1", "T2", "T3");
        assertThat(result.emptiedSections()).containsOnlyKeys("uebungen", "mehr");
    }

    @Test
    void aUnitThatALearningMaterialBindsOrADeclarationNamesTakesNoMovedTaskAndTheRulePassesOverIt() {
        topics();
        goal("T1", "Aufgabe zu B von außen", "exam", List.of("B1"), List.of());
        goal("T2", "Aufgabe zu A", "exam", List.of("A1"), List.of());
        goal("T3", "Aufgabe zu B aus den Prüfungen", "exam", List.of("B2"), List.of());
        Map<String, Object> declared = Map.of("learningUnit", Map.of("promise", "A", "promiseEn", "A", "revision", 1));
        // As in the Hessian introductory phase: "e1" and its child "fall" are bound by a learning material; "e2" is
        // declared a unit (decision R2: its cut and opening gate are reviewed as well).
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
                new TaskUnitPlacement.Placement("T2", "uebungen", Outcome.MOVES, "phase"));
        assertThat(childIds(result.view(), "fall")).containsExactly("B1", "B2");
        assertThat(childIds(result.view(), "phase")).containsExactly("unit:e1", "unit:e2", "unit:pruefungen", "T1", "T2");
        assertThat(childIds(result.view(), "e2")).containsExactly("OA", "A1", "A2");
        assertThat(childIds(result.view(), "uebungen")).isEmpty();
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
    void aSectionLeftWithGoalsOutsideTheLearnersTreeStaysAndReadsAsEmptied() {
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
        assertThat(childIds(result.view(), "uebungen")).containsExactly("F");
        // "andere" held no goal of the tree before the rule: it was never emptied by the rule.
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

    // Findings of the independent review of 3 December 2026, each first run against the commit under review (0992d97662).

    /** Finding 5, first input (decision R4): the atoms under a goal entry of a cluster belong to the section of the entry. */
    @Test
    void reviewFinding5_theAtomsUnderAGoalEntryOfAClusterBelongToTheSectionThatHoldsTheEntry() {
        goal("C", "Cluster", null, List.of(), List.of("G"));
        goal("G", "G bestimmen", null, List.of(), List.of());
        goal("T", "Aufgabe zu G", "exam", List.of("G"), List.of());
        var result = apply(view(section("stufe", section("u", entry("C")), section("uebungen", entry("T")))));
        assertThat(result.placements()).containsExactly(new TaskUnitPlacement.Placement("T", "uebungen", Outcome.MOVES, "u"));
        assertThat(childIds(result.view(), "u")).containsExactly("C", "T");
    }

    /**
     * Finding 5, second input (decision R4): a task that a selected elective extension shares with the basis is one
     * occurrence of the learner's tree, not a task placed in two sections; it moves, and every reference to it leaves.
     */
    @Test
    void reviewFinding5_aTaskThatASelectedExtensionSharesWithTheBasisCountsOnceAndMoves() {
        topics();
        goal("T", "Aufgabe zu B", "exam", List.of("B1"), List.of());
        Map<String, Object> elective = Map.of("extension", Map.of("id", "vertiefung", "label", "Vertiefung"));
        var result = apply(view(section("stufe",
                section("b", entry("B1"), entry("B2")),
                section("uebungen", entry("T")),
                sectionWith("wahl", elective, entry("T")))));
        assertThat(result.placements()).containsExactly(new TaskUnitPlacement.Placement("T", "uebungen", Outcome.MOVES, "b"));
        assertThat(childIds(result.view(), "b")).containsExactly("B1", "B2", "T");
        assertThat(childIds(result.view(), "uebungen")).isEmpty();
        assertThat(childIds(result.view(), "wahl")).isEmpty();
    }

    /**
     * Finding 8, second input, and decision R1: the backend removes no section. A top-level section the rule empties
     * stays in the learner's tree without a goal; no section above it holds one.
     */
    @Test
    void reviewFinding8_aTopLevelSectionThatTheRuleEmptiesStaysInTheTreeWithNoSectionAbove() {
        topics();
        goal("T", "Aufgabe zu B", "exam", List.of("B1"), List.of());
        var result = apply(view(section("uebungen", entry("T")), section("b", entry("B1"), entry("B2"))));
        assertThat(result.moves()).extracting(TaskUnitPlacement.Placement::unit).containsExactly("b");
        assertThat(childIds(result.view(), "uebungen")).isEmpty();
        assertThat(result.emptiedSections()).containsOnlyKeys("uebungen");
        assertThat(result.emptiedSections().get("uebungen")).isNull();
    }

    /** Finding 11 (decision R5): several tasks moving into one unit keep the order in which the tree lists them. */
    @Test
    void reviewFinding11_movedTasksKeepTheDepthFirstOrderOfTheTreeAcrossNestedSections() {
        topics();
        goal("T1", "Zweite nach Titel", "exam", List.of("B1"), List.of());
        goal("T2", "Erste nach Titel", "exam", List.of("B1"), List.of());
        var result = apply(view(section("stufe",
                section("b", entry("B1"), entry("B2")),
                section("s", section("n", entry("T1")), entry("T2")))));
        assertThat(childIds(result.view(), "b")).containsExactly("B1", "B2", "T1", "T2");
    }

    /** Finding 11 (decision R5): inside one canonical subtree the order of {@code contains} decides, no title. */
    @Test
    void reviewFinding11_tasksOfOneCanonicalSubtreeKeepTheOrderOfContains() {
        topics();
        goal("KX", "Übungen", null, List.of(), List.of("TZ", "TY"));
        goal("TZ", "Zuletzt nach Titel", "exam", List.of("A2"), List.of());
        goal("TY", "Anfangs nach Titel", "exam", List.of("A1"), List.of());
        var result = apply(view(section("stufe",
                section("a", entry("OA"), entry("A1"), entry("A2")),
                section("uebungen", subtree("KX")))));
        assertThat(childIds(result.view(), "a")).containsExactly("OA", "A1", "A2", "TZ", "TY");
    }

    /**
     * Finding 6 (decisions R1 and R2): a unit declared on a section takes no moved task, so the atoms of its opening
     * gate stay as authored, and no section the rule empties is removed, so no orientation goal becomes its first child.
     */
    @Test
    void reviewFinding6_aDeclaredUnitKeepsItsAtomsAndItsOpeningIdentity() {
        topics();
        goal("T1", "Aufgabe zu A von außen", "exam", List.of("A1"), List.of());
        goal("T2", "Aufgabe zu B aus der Einheit", "exam", List.of("B1"), List.of());
        Map<String, Object> declared = Map.of("learningUnit", Map.of("promise", "A", "promiseEn", "A", "revision", "2026-12-03-v1"));
        Map<String, Object> view = new LinkedHashMap<>(view(section("phase",
                sectionWith("a", declared, section("aufgaben-a", entry("T2")), entry("OA"), entry("A1"), entry("A2")),
                section("b", entry("B1"), entry("B2")),
                section("uebungen", entry("T1")))));
        view.put("viewFormatVersion", CompositionViewUnits.VERSION);
        var result = apply(view);
        assertThat(result.placements()).contains(
                new TaskUnitPlacement.Placement("T1", "uebungen", Outcome.CLOSES_UNIT_ABOVE, "phase"));
        var before = CompositionViewUnits.declaredUnits(view).getFirst();
        var after = CompositionViewUnits.declaredUnits(result.view()).getFirst();
        assertThat(after.targetGoalIds()).doesNotContain("T1");
        assertThat(after.firstChildGoalId()).isEqualTo(before.firstChildGoalId()).isNull();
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
