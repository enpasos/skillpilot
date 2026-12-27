package com.skillpilot.backend.composition;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.TreeMap;
import java.util.zip.GZIPInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.junit.jupiter.api.Test;

class CourseProfileCompositionViewMergerTest {

    private static Map<String, Object> orderedStructure(String id, List<Map<String, Object>> children,
            List<Map<String, Object>> after) {
        return Map.of("kind", "structure", "id", id, "label", "Themen", "children", children,
                "childOrder", Map.of("after", after));
    }

    private static Map<String, Object> orderPair(String unit, String after) {
        return Map.of("unit", unit, "after", after);
    }

    private static List<Map<String, Object>> orderChildren() {
        return List.of("a", "b", "c", "d").stream().map(id -> Map.<String, Object>of(
                "kind", "structure", "id", id, "label", id,
                "children", List.of(Map.of("kind", "goalEntry", "goalId", id + "-goal")))).toList();
    }

    @Test
    void explicitChildOrdersMapProfileAliasesAndReduceTheCombinedDag() {
        Map<String, Object> lower = Map.of("kind", "structure", "id", "lower", "label", "Lower",
                "children", List.of(Map.of("kind", "goalEntry", "goalId", "first")));
        Map<String, Object> upperGk = Map.of("kind", "structure", "id", "upper-gk", "label", "Upper GK",
                "children", List.of(Map.of("kind", "goalEntry", "goalId", "gk")));
        Map<String, Object> upperLk = Map.of("kind", "structure", "id", "upper-lk", "label", "Upper LK",
                "children", List.of(Map.of("kind", "goalEntry", "goalId", "lk")));
        var aliases = CourseProfileCompositionViewMerger.merge(List.of(
                orderedStructure("root", List.of(lower, upperGk), List.of(orderPair("upper-gk", "lower"))),
                orderedStructure("root", List.of(lower, upperLk), List.of(orderPair("upper-lk", "lower")))));
        assertThat(aliases.getFirst().get("childOrder"))
                .isEqualTo(Map.of("after", List.of(orderPair("upper-gk-lk", "lower"))));

        var merged = CourseProfileCompositionViewMerger.merge(List.of(
                orderedStructure("topics", orderChildren(), List.of(orderPair("b", "a"), orderPair("c", "b"))),
                orderedStructure("topics", orderChildren(), List.of(orderPair("c", "a"), orderPair("d", "a")))));
        assertThat(merged.getFirst().get("childOrder"))
                .isEqualTo(Map.of("after", List.of(orderPair("b", "a"), orderPair("c", "b"), orderPair("d", "a"))));
    }

    @Test
    void explicitChildOrderConflictsAndMalformedSourcesFailClosed() {
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.merge(List.of(
                orderedStructure("topics", orderChildren(), List.of(orderPair("b", "a"))),
                orderedStructure("topics", orderChildren(), List.of(orderPair("a", "b"))))))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("cyclic composition childOrder");
        var implicit = new LinkedHashMap<>(orderedStructure("topics", orderChildren(), List.of()));
        implicit.remove("childOrder");
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.merge(List.of(
                orderedStructure("topics", orderChildren(), List.of()), implicit)))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("explicit and implicit");
        for (List<Map<String, Object>> pairs : List.of(
                List.of(orderPair("missing", "a")), List.of(orderPair("topics", "a")),
                List.of(orderPair("a", "a")), List.of(orderPair("b", "a"), orderPair("b", "a")),
                List.of(orderPair("a", "b"), orderPair("b", "a")),
                List.of(orderPair("b", "a"), orderPair("c", "b"), orderPair("c", "a")))) {
            assertThatThrownBy(() -> CourseProfileCompositionViewMerger.merge(List.of(
                    orderedStructure("topics", orderChildren(), pairs))))
                    .isInstanceOf(IllegalStateException.class).hasMessageContaining("composition childOrder");
        }
    }

    @Test
    void explicitChildOrderRetainsReachabilityWhenDeduplicationRemovesAnIntermediate() {
        var children = List.of(
                orderedStructure("a", List.of(Map.of("kind", "goalEntry", "goalId", "a-goal")), List.of()),
                orderedStructure("b", List.of(Map.of("kind", "goalEntry", "goalId", "leaf")), List.of()),
                orderedStructure("c", List.of(Map.of("kind", "goalEntry", "goalId", "c-goal")), List.of()));
        var source = orderedStructure("topics", children, List.of(orderPair("b", "a"), orderPair("c", "b")));
        var broad = orderedStructure("topics", List.of(Map.of("kind", "canonicalSubtree", "goalId", "broad")), List.of());
        var merged = CourseProfileCompositionViewMerger.mergeViews(List.of(List.of(source), List.of(broad)),
                Map.of("a-goal", List.of(), "c-goal", List.of(), "leaf", List.of(), "broad", List.of("leaf")), true);
        assertThat(merged.getFirst().get("childOrder")).isEqualTo(Map.of("after", List.of(orderPair("c", "a"))));
    }

    @Test
    void targetDominanceRemovesAcquisitionFlagsInBothSourceOrders() {
        Map<String, Object> support = Map.of("kind", "goalEntry", "goalId", "leaf",
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true);
        Map<String, Object> target = Map.of("kind", "goalEntry", "goalId", "leaf", "projectionRole", "target");
        for (var sources : List.of(List.of(support, target), List.of(target, support))) {
            assertThat(CourseProfileCompositionViewMerger.merge(sources)).singleElement().satisfies(node ->
                    assertThat(node).containsEntry("projectionRole", "target").doesNotContainKey("acquisitionPlacement"));
        }
    }

    @Test
    void unlabelledAcquisitionTemplatePreservesTargetLabelAndStillRejectsConflictingLabels() {
        Map<String, Object> support = Map.of("kind", "goalEntry", "goalId", "leaf",
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true);
        Map<String, Object> target = Map.of("kind", "canonicalSubtree", "goalId", "leaf",
                "projectionRole", "target", "displayLabel", "Vektorprodukt definieren");
        for (var sources : List.of(List.of(support, target), List.of(target, support))) {
            assertThat(CourseProfileCompositionViewMerger.merge(sources)).singleElement().satisfies(node ->
                    assertThat(node).containsEntry("projectionRole", "target")
                            .containsEntry("displayLabel", "Vektorprodukt definieren")
                            .doesNotContainKey("acquisitionPlacement"));
        }
        var conflictingTarget = Map.<String, Object>of("kind", "goalEntry", "goalId", "leaf",
                "projectionRole", "target", "displayLabel", "Anderer Zieltext");
        var conflictingTemplate = Map.<String, Object>of("kind", "goalEntry", "goalId", "leaf",
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true, "displayLabel", "Anderer Zieltext");
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.merge(List.of(target, conflictingTarget)))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.merge(List.of(conflictingTemplate, target)))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void prerequisiteLeafRetainsExplicitAcquisitionWithoutPromotingItToATargetOrCluster() {
        Map<String, Object> marked = Map.of("kind", "goalEntry", "goalId", "leaf",
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true);
        Map<String, Object> unmarked = Map.of("kind", "goalEntry", "goalId", "leaf", "projectionRole", "prerequisiteOnly");
        for (var sources : List.of(List.of(marked, unmarked), List.of(unmarked, marked))) {
            assertThat(CourseProfileCompositionViewMerger.merge(sources)).singleElement().satisfies(node ->
                    assertThat(node).containsEntry("projectionRole", "prerequisiteOnly").containsEntry("acquisitionPlacement", true));
        }
        Map<String, Object> subtree = Map.of("kind", "canonicalSubtree", "goalId", "leaf", "projectionRole", "prerequisiteOnly");
        assertThat(CourseProfileCompositionViewMerger.merge(List.of(marked, subtree))).singleElement().satisfies(node ->
                assertThat(node).containsEntry("kind", "canonicalSubtree").containsEntry("projectionRole", "prerequisiteOnly")
                        .doesNotContainKey("acquisitionPlacement"));
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.merge(List.of(Map.of(
                "kind", "goalEntry", "goalId", "leaf", "projectionRole", "target", "acquisitionPlacement", true))))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("acquisitionPlacement");
    }

    @Test
    void broadSupportDoesNotEraseAnExplicitPrerequisiteAcquisitionPlace() {
        Map<String, Object> marked = Map.of("kind", "goalEntry", "goalId", "leaf",
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true);
        Map<String, Object> support = Map.of("kind", "canonicalSubtree", "goalId", "broad", "projectionRole", "prerequisiteOnly");
        var sources = List.of(List.of(orderedStructure("topic", List.of(marked), List.of()), support));
        var merged = CourseProfileCompositionViewMerger.mergeViews(sources,
                Map.of("leaf", List.of(), "broad", List.of("leaf")), true);
        assertThat(merged).hasSize(2);
        assertThat(merged.getFirst().get("children")).isEqualTo(List.of(marked));
    }

    @Test
    void acquisitionCapabilityStaysAtItsAuthoredPlaceAcrossGlobalLeafDeduplication() {
        Map<String, Object> unmarked = Map.of("kind", "goalEntry", "goalId", "leaf", "projectionRole", "prerequisiteOnly");
        Map<String, Object> marked = Map.of("kind", "goalEntry", "goalId", "leaf", "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true);
        var early = orderedStructure("j7", List.of(unmarked, Map.of("kind", "goalEntry", "goalId", "early-target")), List.of());
        var later = orderedStructure("q3", List.of(marked), List.of());
        for (var sources : List.of(List.of(early, later), List.of(later, early))) {
            var merged = CourseProfileCompositionViewMerger.mergeViews(List.of(sources, sources),
                    Map.of("leaf", List.of(), "early-target", List.of()), true);
            assertThat(merged).filteredOn(node -> "j7".equals(node.get("id"))).singleElement().satisfies(node ->
                    assertThat(node.get("children")).isEqualTo(List.of(Map.of("kind", "goalEntry", "goalId", "early-target"))));
            assertThat(merged).filteredOn(node -> "q3".equals(node.get("id"))).singleElement().satisfies(node ->
                    assertThat(node.get("children")).isEqualTo(List.of(marked)));
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void oneStructureIdentityUnderDistinctParentsKeepsTheParentOfTheFirstViewWithoutMergingByTitle() {
        // Since 3 December 2026 a section under different parents is no refused merge: it keeps the parent of the first
        // view (one parent per section, a forest), and a parent that held only it goes with it.
        var left = orderedStructure("preserved-18", List.of(orderedStructure("shared-topic",
                List.of(Map.of("kind", "goalEntry", "goalId", "gk-target")), List.of())), List.of());
        var right = orderedStructure("preserved-21", List.of(orderedStructure("shared-topic",
                List.of(Map.of("kind", "goalEntry", "goalId", "lk-target")), List.of())), List.of());
        var merged = CourseProfileCompositionViewMerger.mergeViews(List.of(List.of(left), List.of(right)),
                Map.of("gk-target", List.of(), "lk-target", List.of()));
        assertThat(merged).extracting(node -> node.get("id")).containsExactly("preserved-18");
        var topic = ((List<Map<String, Object>>) merged.getFirst().get("children")).getFirst();
        assertThat(topic.get("id")).isEqualTo("shared-topic");
        assertThat((List<Map<String, Object>>) topic.get("children")).extracting(child -> child.get("goalId"))
                .containsExactly("gk-target", "lk-target");
        var reversed = CourseProfileCompositionViewMerger.mergeViews(List.of(List.of(right), List.of(left)),
                Map.of("gk-target", List.of(), "lk-target", List.of()));
        assertThat(reversed).extracting(node -> node.get("id")).containsExactly("preserved-21");
        // A section placed inside itself still fails closed.
        var nested = orderedStructure("shared-topic", List.of(Map.of("kind", "goalEntry", "goalId", "lk-target"),
                orderedStructure("shared-topic", List.of(Map.of("kind", "goalEntry", "goalId", "gk-target")), List.of())), List.of());
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeViews(List.of(List.of(nested)),
                Map.of("gk-target", List.of(), "lk-target", List.of())))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("Duplicate global composition structure ID");
        var differentIdentity = orderedStructure("preserved-21", List.of(orderedStructure("other-topic",
                List.of(Map.of("kind", "goalEntry", "goalId", "lk-target")), List.of())), List.of());
        assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(List.of(left), List.of(differentIdentity)),
                Map.of("gk-target", List.of(), "lk-target", List.of()))).hasSize(2);
    }

    private static Map<String, Object> declared(String id, Map<String, Object> changes, List<Map<String, Object>> children) {
        Map<String, Object> node = new LinkedHashMap<>(Map.of("kind", "structure", "id", id, "label", "Einheit " + id,
                "labelEn", "Unit " + id, "learningUnit", Map.of("promise", "p", "promiseEn", "p", "revision", "2026-12-01-v1"),
                "children", children));
        changes.forEach((key, value) -> { if (value == null) node.remove(key); else node.put(key, value); });
        return node;
    }

    @Test
    @SuppressWarnings("unchecked")
    void aDeclaredUnitKeepsTheTextsAndOrderOfTheFirstProfileWhileOtherConflictsStillFailClosed() {
        List<Map<String, Object>> goal = List.of(Map.of("kind", "goalEntry", "goalId", "g"));
        // Since 3 December 2026: label, labelEn and the declaration (promise, promiseEn, revision) of the first profile,
        // the title also where an undeclared section would combine the titles (profile tokens, or divergent titles on an
        // ID with a profile token).
        Map<String, Object> second = Map.of("label", "Anders", "labelEn", "Other",
                "learningUnit", Map.of("promise", "q", "promiseEn", "q", "revision", "2026-12-02-v2"));
        for (boolean reversed : List.of(false, true)) {
            var first = declared("u", reversed ? second : Map.of(), goal);
            var later = declared("u", reversed ? Map.of() : second, goal);
            var merged = CourseProfileCompositionViewMerger.mergeSources(List.of(List.of(first), List.of(later)));
            assertThat(merged).singleElement().satisfies(node -> {
                for (String key : List.of("label", "labelEn", "learningUnit")) assertThat(node.get(key)).isEqualTo(first.get(key));
            });
        }
        for (var titles : List.of(List.of("u", "Mechanik LK", "Mechanik GK", "Mechanik GK + LK"),
                List.of("u-lk", "Zweites", "Erstes", "GK + LK: Erstes / Zweites"))) {
            var mergedUnit = CourseProfileCompositionViewMerger.mergeSources(List.of(
                    List.of(declared(titles.get(0), Map.of("label", titles.get(1)), goal)),
                    List.of(declared(titles.get(0), Map.of("label", titles.get(2)), goal))));
            assertThat(mergedUnit.getFirst().get("label")).isEqualTo(titles.get(1));
            Map<String, Object> lk = Map.of("kind", "structure", "id", titles.get(0), "label", titles.get(1), "children", goal);
            Map<String, Object> gk = Map.of("kind", "structure", "id", titles.get(0), "label", titles.get(2), "children", goal);
            assertThat(CourseProfileCompositionViewMerger.mergeSources(List.of(List.of(lk), List.of(gk))).getFirst().get("label"))
                    .isEqualTo(titles.get(3));
        }
        // A declaration that only one profile states is kept, with its English label, whichever profile is merged first.
        var undeclared = declared("u", new java.util.HashMap<>(java.util.Collections.singletonMap("learningUnit", null)), goal);
        undeclared.remove("labelEn");
        for (var order : List.of(List.of(undeclared, declared("u", Map.of(), goal)), List.of(declared("u", Map.of(), goal), undeclared))) {
            var merged = CourseProfileCompositionViewMerger.mergeSources(List.of(List.of(order.get(0)), List.of(order.get(1))));
            assertThat(merged).singleElement().satisfies(node -> {
                assertThat(node.get("learningUnit")).isEqualTo(Map.of("promise", "p", "promiseEn", "p", "revision", "2026-12-01-v1"));
                assertThat(node.get("labelEn")).isEqualTo("Unit u");
            });
        }
        // Two declared sibling units ordered against each other: the later pair yields to the first profile's order.
        List<Map<String, Object>> units = List.of(declared("a", Map.of(), List.of(Map.of("kind", "goalEntry", "goalId", "a-goal"))),
                declared("b", Map.of(), List.of(Map.of("kind", "goalEntry", "goalId", "b-goal"))));
        var forward = orderedStructure("topics", units, List.of(orderPair("b", "a")));
        var backward = orderedStructure("topics", units, List.of(orderPair("a", "b")));
        assertThat(CourseProfileCompositionViewMerger.mergeSources(List.of(List.of(forward), List.of(backward))).getFirst().get("childOrder"))
                .isEqualTo(Map.of("after", List.of(orderPair("b", "a"))));
        assertThat(CourseProfileCompositionViewMerger.mergeSources(List.of(List.of(backward), List.of(forward))).getFirst().get("childOrder"))
                .isEqualTo(Map.of("after", List.of(orderPair("a", "b"))));
        // Every other order conflict fails closed as before: an implicit sibling order beside an explicit one (also among
        // declared units), a pair with an undeclared section at one end, and undeclared sections beside a declared third.
        var implicit = new LinkedHashMap<>(forward);
        implicit.remove("childOrder");
        for (var pair : List.of(List.of(forward, implicit), List.of(implicit, backward))) {
            assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeSources(List.of(List.of(pair.get(0)), List.of(pair.get(1)))))
                    .hasMessageContaining("Conflicting explicit and implicit composition childOrder");
        }
        Map<String, Object> plainSection = Map.of("kind", "structure", "id", "x", "label", "x",
                "children", List.of(Map.of("kind", "goalEntry", "goalId", "x-goal")));
        List<Map<String, Object>> mixed = List.of(units.getFirst(), plainSection);
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeSources(List.of(
                List.of(orderedStructure("topics", mixed, List.of(orderPair("x", "a")))),
                List.of(orderedStructure("topics", mixed, List.of(orderPair("a", "x")))))))
                .hasMessageContaining("Conflicting cyclic composition childOrder");
        List<Map<String, Object>> withThird = new ArrayList<>(orderChildren().subList(0, 2));
        withThird.add(declared("z", Map.of(), List.of(Map.of("kind", "goalEntry", "goalId", "z-goal"))));
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeSources(List.of(
                List.of(orderedStructure("topics", withThird, List.of(orderPair("b", "a")))),
                List.of(orderedStructure("topics", withThird, List.of(orderPair("a", "b")))))))
                .hasMessageContaining("Conflicting cyclic composition childOrder");
        // Still fail closed: other metadata of a declared unit, two different extensions of it, and every conflict of an
        // undeclared section (the family rule compares declared units only), its English label and cyclic order included.
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeSources(List.of(
                List.of(declared("u", Map.of(), goal)), List.of(declared("u", Map.of("canonicalSourceGoalId", "x"), goal)))))
                .hasMessageContaining("Conflicting node metadata while merging composition views: structure:u");
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeExtensionViews(List.of(
                List.of(declared("u", Map.of("extension", Map.of("id", "e1", "groupId", "g")), goal)),
                List.of(declared("u", Map.of("extension", Map.of("id", "e2", "groupId", "g")), goal))), null))
                .hasMessageContaining("Conflicting extensions of declared learning unit u");
        Map<String, Object> plain = Map.of("kind", "structure", "id", "s", "label", "S", "labelEn", "S", "children", goal);
        Map<String, Object> plainOther = Map.of("kind", "structure", "id", "s", "label", "S", "labelEn", "Other", "children", goal);
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeSources(List.of(List.of(plain), List.of(plainOther))))
                .hasMessageContaining("Conflicting node metadata while merging composition views: structure:s");
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeSources(List.of(
                List.of(orderedStructure("topics", orderChildren(), List.of(orderPair("b", "a")))),
                List.of(orderedStructure("topics", orderChildren(), List.of(orderPair("a", "b")))))))
                .hasMessageContaining("Conflicting cyclic composition childOrder");
    }

    private static final Map<String, List<String>> ROLE_GRAPH = Map.of(
            "root", List.of("branch", "shared"),
            "branch", List.of("advanced", "support"),
            "shared", List.of(), "advanced", List.of(), "support", List.of(),
            "unreferenced", List.of());

    private static Map<String, Object> reference(String kind, String id, String role) {
        return Map.of("kind", kind, "goalId", id, "projectionRole", role);
    }

    @Test
    void actualTargetPlacementWinsOverASupportHintInEitherTraversalOrder() {
        var hint = Map.<String, Object>of("kind", "structure", "id", "early-hint", "label", "Hint",
                "children", List.of(reference("goalEntry", "shared", "prerequisiteOnly")));
        var target = Map.<String, Object>of("kind", "structure", "id", "authored-late-target", "label", "Target",
                "children", List.of(reference("goalEntry", "shared", "target")));
        for (var source : List.of(List.of(hint, target), List.of(target, hint))) {
            assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(source), ROLE_GRAPH))
                    .filteredOn(node -> !((List<?>) node.get("children")).isEmpty())
                    .containsExactly(target);
            assertThat(CourseProfileCompositionViewMerger.mergeViews(source.stream().map(List::of).toList(), ROLE_GRAPH))
                    .filteredOn(node -> !((List<?>) node.get("children")).isEmpty())
                    .containsExactly(target);
        }
        assertThat(hint.get("children")).isEqualTo(List.of(reference("goalEntry", "shared", "prerequisiteOnly")));
    }

    @Test
    void unitViewsKeepTheRegularLearningPlaceWhenNoChoiceCanRemoveIt() {
        var preparation = Map.<String, Object>of("kind", "goalEntry", "goalId", "shared",
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true);
        var hint = Map.<String, Object>of("kind", "structure", "id", "hint", "label", "Hint",
                "children", List.of(preparation));
        var target = Map.<String, Object>of("kind", "structure", "id", "regular", "label", "Regular",
                "children", List.of(reference("goalEntry", "shared", "target")));
        for (var sources : List.of(List.of(List.of(hint), List.of(target)), List.of(List.of(target), List.of(hint)))) {
            var merged = CourseProfileCompositionViewMerger.mergeExtensionViews(sources, ROLE_GRAPH);
            assertThat(merged).containsExactlyInAnyOrder(target,
                    Map.of("kind", "structure", "id", "hint", "label", "Hint", "children", List.of()));
            assertThat(CourseProfileCompositionViewMerger.mergeExtensionViews(sources, null)).isEqualTo(merged);
        }
        assertThat(CourseProfileCompositionViewMerger.mergeExtensionViews(List.of(List.of(hint)), ROLE_GRAPH))
                .containsExactly(hint);
        var elective = new LinkedHashMap<>(target);
        elective.put("extension", Map.of("id", "optional"));
        assertThat(CourseProfileCompositionViewMerger.mergeExtensionViews(
                List.of(List.of(hint), List.of(elective)), ROLE_GRAPH)).containsExactly(hint, elective);
    }

    @Test
    void duplicateTrueTargetsKeepTheirExistingAuthoredPrecedence() {
        var early = Map.<String, Object>of("kind", "structure", "id", "true-early", "label", "Early",
                "children", List.of(reference("goalEntry", "shared", "target")));
        var late = Map.<String, Object>of("kind", "structure", "id", "true-late", "label", "Late",
                "children", List.of(reference("goalEntry", "shared", "target")));
        assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(List.of(late, early)), ROLE_GRAPH))
                .filteredOn(node -> !((List<?>) node.get("children")).isEmpty()).containsExactly(late);
        assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(List.of(early, late)), ROLE_GRAPH))
                .filteredOn(node -> !((List<?>) node.get("children")).isEmpty()).containsExactly(early);
        // In particular, an already carried late target is never moved early
        // merely because another goal needs it; that backflow remains visible.
    }

    @Test
    void inheritedTargetInOneProfileSurvivesDirectExclusionInAnother() {
        var broad = reference("canonicalSubtree", "root", "target");
        var exclusion = reference("goalEntry", "advanced", "prerequisiteOnly");
        var gk = List.of(broad, exclusion);
        var lk = List.of(broad);
        var merged = CourseProfileCompositionViewMerger.mergeViews(List.of(lk, gk), ROLE_GRAPH);
        assertThat(merged).containsExactly(broad);
        assertThat(gk).containsExactly(broad, exclusion);
        assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(gk, lk), ROLE_GRAPH))
                .isEqualTo(merged);
    }

    @Test
    void preservesSourceSpecificityAndCommonExclusionsAndDoesNotImportUnreferencedGoals() {
        var broad = reference("canonicalSubtree", "root", "target");
        var exclusion = reference("goalEntry", "support", "prerequisiteOnly");
        var source = List.of(broad, exclusion);
        assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(source, source), ROLE_GRAPH))
                .containsExactly(broad, exclusion);
    }

    @Test
    void preservesNarrowerSubtreeExclusionUnlessAnotherProfileActuallyTargetsIt() {
        var broad = reference("canonicalSubtree", "root", "target");
        var narrow = reference("canonicalSubtree", "branch", "prerequisiteOnly");
        var excluded = List.of(broad, narrow);
        assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(excluded, excluded), ROLE_GRAPH))
                .containsExactly(broad, narrow);
        assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(excluded, List.of(broad)), ROLE_GRAPH))
                .containsExactly(broad);
    }

    @Test
    void targetDominatesOnlyAtEqualSpecificityInsideEachSource() {
        var target = reference("canonicalSubtree", "branch", "target");
        var excluded = reference("canonicalSubtree", "branch", "prerequisiteOnly");
        assertThat(CourseProfileCompositionViewMerger.mergeViews(
                List.of(List.of(target, excluded), List.of(excluded)), ROLE_GRAPH))
                .singleElement().satisfies(node -> assertThat(node).containsEntry("projectionRole", "target"));
    }

    @Test
    void canonicalSpecificityUsesDistanceToSharedDescendantNotUnrelatedRootDepth() {
        Map<String, List<String>> graph = Map.of(
                "outer", List.of("deeper"), "deeper", List.of("far"),
                "far", List.of("middle"), "middle", List.of("shared"),
                "near", List.of("shared"), "shared", List.of());
        var farExcluded = reference("canonicalSubtree", "far", "prerequisiteOnly");
        var nearTarget = reference("canonicalSubtree", "near", "target");
        var directExcluded = reference("goalEntry", "shared", "prerequisiteOnly");
        var source = List.of(farExcluded, nearTarget);
        // The first source really targets shared (one hop from near, two from
        // far). Only the second source explicitly excludes it.
        assertThat(CourseProfileCompositionViewMerger.mergeViews(
                List.of(source, List.of(farExcluded, nearTarget, directExcluded)), graph))
                .containsExactly(farExcluded, nearTarget);
    }

    @Test
    void commonDirectExclusionIsNotLostWhenSameGoalHasASubtreeReference() {
        var inherited = reference("canonicalSubtree", "shared", "target");
        var excluded = reference("goalEntry", "shared", "prerequisiteOnly");
        var source = List.of(inherited, excluded);
        assertThat(CourseProfileCompositionViewMerger.mergeViews(List.of(source, source), ROLE_GRAPH))
                .singleElement().satisfies(node -> assertThat(node)
                        .containsEntry("goalId", "shared")
                        .containsEntry("projectionRole", "prerequisiteOnly"));
    }

    @Test
    void refusesUnknownGraphReferencesAndContainsCycles() {
        var source = List.of(reference("canonicalSubtree", "missing", "target"));
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeViews(List.of(source), ROLE_GRAPH))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("Unknown canonical goal");
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeViews(
                List.of(List.of(reference("canonicalSubtree", "a", "target"))),
                Map.of("a", List.of("b"), "b", List.of("a"))))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("contains cycle");
    }

    @Test
    @SuppressWarnings("unchecked")
    void everyAuthoredExactGkLkPairPreservesItsResolvedUnionAndSourceDocuments() throws Exception {
        Path curricula = Path.of("../curricula/DE/Gymnasium");
        ObjectMapper mapper = new ObjectMapper();
        String mathematicsLandscapeId = mapper.readTree(curricula.resolve(
                "canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json").toFile())
                .path("landscapeId").asText();
        String physicsLandscapeId = mapper.readTree(curricula.resolve(
                "canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json").toFile())
                .path("landscapeId").asText();
        Map<String, List<String>> graph = new LinkedHashMap<>();
        try (var files = Files.list(curricula.resolve("canonical"))) {
            for (Path file : files.filter(path -> path.toString().endsWith(".json")).sorted().toList()) {
                for (var goal : mapper.readTree(file.toFile()).path("goals")) {
                    List<String> children = new ArrayList<>();
                    goal.path("contains").forEach(child -> children.add(child.asText()));
                    graph.put(goal.path("id").asText(), children);
                }
            }
        }
        Map<String, Map<String, List<Map<String, Object>>>> groups = new TreeMap<>();
        int physicsViews = 0;
        try (var files = Files.walk(curricula.resolve("composition-views"))) {
            for (Path file : files.filter(path -> path.toString().endsWith(".view.json")).sorted().toList()) {
                Map<String, Object> view = mapper.readValue(file.toFile(), new TypeReference<>() {});
                if (physicsLandscapeId.equals(view.get("landscapeId"))) physicsViews++;
                Map<String, Object> scope = new TreeMap<>((Map<String, Object>) view.get("scope"));
                Object profile = scope.remove("courseProfile");
                if (!"GK".equals(profile) && !"LK".equals(profile)) continue;
                String key = view.get("landscapeId") + "|" + scope;
                var pair = groups.computeIfAbsent(key, ignored -> new LinkedHashMap<>());
                assertThat(pair.put((String) profile, (List<Map<String, Object>>) view.get("rootNodes")))
                        .as("Unique profile %s in %s", profile, key).isNull();
            }
        }
        assertFormerPhysicsExaminations(mapper, graph);
        int checked = 0;
        int canonicalPhysicsPairs = 0;
        int physicsPairs = 0;
        for (var entry : groups.entrySet()) {
            if (entry.getValue().size() != 2) continue;
            List<List<Map<String, Object>>> sources = List.of(
                    entry.getValue().get("LK"), entry.getValue().get("GK"));
            String before = mapper.writeValueAsString(sources);
            // mergeViews checks exact role-resolved union, both before and
            // after any structural processing. Every current subject/stage/
            // jurisdiction/duration combination participates in this guard.
            assertThat(CourseProfileCompositionViewMerger.mergeViews(sources, graph))
                    .as(entry.getKey()).isNotEmpty();
            if (entry.getKey().startsWith(mathematicsLandscapeId + "|")) {
                assertThat(CourseProfileCompositionViewMerger.mergeViews(sources, graph, true))
                        .as(entry.getKey() + " package subtree deduplication").isNotEmpty();
            }
            if (entry.getKey().startsWith(physicsLandscapeId + "|")) {
                boolean canonical = !entry.getKey().contains("jurisdiction=") || entry.getKey().contains("jurisdiction=DE,");
                if (canonical) {
                    assertFlatCanonicalExaminations(entry.getValue().get("GK"), "physics-q4", GK_Q4);
                    assertFlatCanonicalExaminations(entry.getValue().get("LK"), "physics-q4", LK_Q4);
                    canonicalPhysicsPairs++;
                }
                // The source schema and a single-profile projection cannot
                // catch one stable unit being packed under different parents
                // in GK and LK. Exercise the real merged global-ID/role/order
                // guards in both traversal orders and both consumer modes.
                for (var order : List.of(sources, List.of(sources.get(1), sources.get(0)))) {
                    for (boolean deduplicate : new boolean[] {false, true}) {
                        var physicsMerged = CourseProfileCompositionViewMerger.mergeViews(order, graph, deduplicate);
                        assertThat(physicsMerged)
                                .as(entry.getKey() + " traversal=" + (order == sources ? "LK/GK" : "GK/LK")
                                        + " subtreeDeduplication=" + deduplicate).isNotEmpty();
                        if (entry.getKey().contains("jurisdiction=DE-HE")) {
                            assertNoEmptyContextUnits(physicsMerged);
                        }
                        if (canonical) {
                            // Both papers stand in Q4, so the merged course has one section with both.
                            assertFlatCanonicalExaminations(physicsMerged, "physics-q4", CURRENT_EXAMS);
                        }
                    }
                }
                physicsPairs++;
            }
            assertThat(mapper.writeValueAsString(sources)).as(entry.getKey() + " source immutability")
                    .isEqualTo(before);
            checked++;
        }
        assertThat(checked).as("All currently authored exact GK/LK scope pairs").isGreaterThanOrEqualTo(96);
        assertThat(physicsViews).as("Complete authored Physics stage-view inventory").isEqualTo(90);
        assertThat(physicsPairs).as("Every exact Physics GK/LK scope pair").isEqualTo(36);
        assertThat(canonicalPhysicsPairs).as("National CrossStage and SekII pairs").isEqualTo(2);
    }

    @SuppressWarnings("unchecked")
    private static void assertNoEmptyContextUnits(List<Map<String, Object>> nodes) {
        for (var node : nodes) {
            if (!"structure".equals(node.get("kind"))) continue;
            var children = (List<Map<String, Object>>) node.get("children");
            if (node.get("id").toString().startsWith("physics-context-acquisition-")) {
                assertThat(children).as("No empty filtered-course preparation shell: " + node.get("id")).isNotEmpty();
            }
            assertNoEmptyContextUnits(children);
        }
    }

    // The national Physics course places the four tasks of the GK paper and the four of the LK
    // paper in Q4. The eight former options of each level remain in the saved-plan views.
    private static final List<String> GK_Q4 = List.of(
            "723ad232-79c6-5d28-918a-8bbc9fe6abaa", "b8b52b69-d3a2-538b-85dc-755e020fe383",
            "a956c62c-b519-5b69-902b-b54c49f26cd1", "087ac750-c88f-503c-b9b9-bd7201cbbbf0");
    private static final List<String> LK_Q4 = List.of(
            "2dce6fd3-9808-573e-a48c-51f3cdb4fb01", "2de8bda6-0704-5ea8-98c7-7c018cca3841",
            "03a13d44-101f-5777-8270-fc6dfcbe3b1b", "ccaba718-d35b-5fdb-b33d-35f1e281cad3");
    private static final List<String> FORMER_LK = List.of(
            "86015397-23c4-5ed7-b893-bc619ec961a8", "fa333c2f-3150-5831-a649-28615164b2f2",
            "e73de7c5-5f09-5e84-8a95-8d764b422ec3", "5733c2c5-be2d-5879-89db-4ed4e5f3eff3",
            "cf892388-6cb4-5981-adf2-7168aeb948b1", "99954602-819d-57f3-9c09-737e69f162df",
            "422dcfaa-b082-57f0-a987-eec83a63937e", "5c6d2ec8-d692-5ad2-a72a-8a9e5544a6c7");
    private static final List<String> CURRENT_EXAMS = java.util.stream.Stream.concat(
            GK_Q4.stream(), LK_Q4.stream()).toList();

    private void assertFormerPhysicsExaminations(ObjectMapper mapper, Map<String, List<String>> graph) throws Exception {
        var formerGk = new ArrayList<>(List.of(
                "26c1e946-e858-57ef-a19b-d6bb295c76f4", "58c4b989-5cd0-5bf2-99d1-a0163fc837a1",
                "d8a08f79-befc-5a29-9b74-6481d40c02c3", "706703af-b936-5e64-8fe2-ab1128feaf49",
                "d82ac375-2aa8-578a-893a-025e0a27e60f", "7be8cb95-7174-5beb-94c5-c0e7bb9b1836",
                "66100588-17bb-58c6-91dd-2349c880dd87", "c3c24489-4907-585f-8b56-2cb069aa6bf2"));
        var formerExams = new ArrayList<>(formerGk);
        formerExams.addAll(FORMER_LK);
        assertThat(formerExams).as("All eight GK and eight LK examination atoms").hasSize(16).doesNotHaveDuplicates();
        for (String id : formerExams) assertThat(graph.get(id)).as("Atomic examination %s", id).isEmpty();

        String resource = "/curriculum-compatibility/physik-20261217.json.gz";
        try (var stream = new GZIPInputStream(getClass().getResourceAsStream(resource))) {
            Map<String, String> files = mapper.readValue(stream, new TypeReference<>() {});
            for (String stage : List.of("de-de-gym-physics-", "de-de-gym-sekii-physics-")) {
                TypeReference<List<Map<String, Object>>> roots = new TypeReference<>() {};
                var gk = mapper.convertValue(mapper.readTree(files.get(stage + "gk.view.json")).get("rootNodes"), roots);
                var lk = mapper.convertValue(mapper.readTree(files.get(stage + "lk.view.json")).get("rootNodes"), roots);
                assertFlatCanonicalExaminations(gk, "physics-sekii-gk", formerGk);
                assertFlatCanonicalExaminations(lk, "physics-sekii-lk", FORMER_LK);
                for (var order : List.of(List.of(lk, gk), List.of(gk, lk))) {
                    for (boolean deduplicate : new boolean[] {false, true}) {
                        assertFlatCanonicalExaminations(CourseProfileCompositionViewMerger.mergeViews(order, graph, deduplicate),
                                "physics-sekii-gk-lk", formerExams);
                    }
                }
            }
        }
    }

    @SuppressWarnings("unchecked")
    private static void assertFlatCanonicalExaminations(List<Map<String, Object>> nodes,
            String expectedParent, List<String> expectedIds) {
        var parents = new ArrayList<String>();
        var pending = new ArrayDeque<>(nodes);
        while (!pending.isEmpty()) {
            var parent = pending.removeFirst();
            if (!"structure".equals(parent.get("kind"))) continue;
            var children = (List<Map<String, Object>>) parent.get("children");
            pending.addAll(children);
            for (var child : children) {
                if (!"physics-abitur".equals(child.get("id"))) continue;
                parents.add((String) parent.get("id"));
                var exams = (List<Map<String, Object>>) child.get("children");
                assertThat(exams).as("Flat Physics examination targets under %s", expectedParent)
                        .allSatisfy(exam -> {
                            assertThat(exam.get("kind")).isIn("goalEntry", "canonicalSubtree");
                            assertThat(exam.getOrDefault("projectionRole", "target")).isEqualTo("target");
                        })
                        .extracting(exam -> (String) exam.get("goalId"))
                        .containsExactlyInAnyOrderElementsOf(expectedIds);
            }
        }
        assertThat(parents).as("Exactly one physics-abitur section").containsExactly(expectedParent);
    }

    @Test
    void mergesLongCourseProfileNamesIntoOneNeutralStructure() {
        List<Map<String, Object>> merged = CourseProfileCompositionViewMerger.merge(List.of(
                Map.of(
                        "kind", "structure",
                        "id", "course-grundkurs",
                        "label", "Mathematik Grundkurs",
                        "children", List.of(Map.of("kind", "goalEntry", "goalId", "gk-goal"))),
                Map.of(
                        "kind", "structure",
                        "id", "course-leistungskurs",
                        "label", "Mathematik Leistungskurs",
                        "children", List.of(Map.of("kind", "goalEntry", "goalId", "lk-goal")))));

        assertThat(merged).singleElement().satisfies(root -> {
            assertThat(root)
                    .containsEntry("id", "course-gk-lk")
                    .containsEntry("label", "Mathematik Grund- und Leistungskurs");
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> children = (List<Map<String, Object>>) root.get("children");
            assertThat(children)
                    .extracting(child -> child.get("goalId"))
                    .containsExactly("gk-goal", "lk-goal");
        });
    }

    @Test
    void mergesDivergentProfileLabelsOnlyWhenTheirChildrenAreIdentical() {
        Map<String, Object> sharedChild = Map.of("kind", "goalEntry", "goalId", "shared-goal");

        List<Map<String, Object>> merged = CourseProfileCompositionViewMerger.merge(List.of(
                Map.of(
                        "kind", "structure",
                        "id", "advanced-topics-gk",
                        "label", "Q-Phase (GK): Vertiefende Themen",
                        "children", List.of(sharedChild)),
                Map.of(
                        "kind", "structure",
                        "id", "advanced-topics-lk",
                        "label", "Q-Phase (LK): Vertiefungen und komplexe Zahlen",
                        "children", List.of(sharedChild))));

        assertThat(merged).singleElement().satisfies(root -> assertThat(root)
                .containsEntry("id", "advanced-topics-gk-lk")
                .containsEntry(
                        "label",
                        "Q-Phase (GK + LK): Vertiefende Themen / Vertiefungen und komplexe Zahlen"));
    }

    @Test
    void removesStrictlyContainedSiblingSubtreeAfterProfileWrappersMerge() {
        Map<String, Object> gk = Map.of(
                "kind", "structure",
                "id", "course-gk",
                "label", "Mathematik GK",
                "children", List.of(Map.of(
                        "kind", "structure",
                        "id", "alignment-gk",
                        "label", "Quellenabgleich GK",
                        "children", List.of(Map.of(
                                "kind", "canonicalSubtree",
                                "goalId", "narrow-goal")))));
        Map<String, Object> lk = Map.of(
                "kind", "structure",
                "id", "course-lk",
                "label", "Mathematik LK",
                "children", List.of(Map.of(
                        "kind", "structure",
                        "id", "alignment-lk",
                        "label", "Quellenabgleich LK",
                        "children", List.of(Map.of(
                                "kind", "canonicalSubtree",
                                "goalId", "broad-goal")))));
        List<Map<String, Object>> merged = CourseProfileCompositionViewMerger.merge(
                List.of(gk, lk),
                (kind, goalId) -> switch (goalId) {
                    case "broad-goal" -> Set.of("broad-goal", "middle-goal", "narrow-goal");
                    case "narrow-goal" -> Set.of("narrow-goal");
                    default -> throw new IllegalArgumentException("Unexpected goal " + goalId);
                });

        assertThat(merged).singleElement().satisfies(root -> {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> rootChildren = (List<Map<String, Object>>) root.get("children");
            assertThat(rootChildren).singleElement().satisfies(alignment -> {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> children =
                        (List<Map<String, Object>>) alignment.get("children");
                assertThat(children).singleElement().satisfies(child -> assertThat(child)
                        .containsEntry("kind", "canonicalSubtree")
                        .containsEntry("goalId", "broad-goal"));
            });
        });
    }

    @Test
    void keepsContainedReferencesUnderDifferentAuthoredParents() {
        Map<String, Object> gk = Map.of(
                "kind", "structure",
                "id", "course-gk",
                "label", "Mathematik GK",
                "children", List.of(Map.of(
                        "kind", "structure",
                        "id", "primary-placement",
                        "children", List.of(Map.of(
                                "kind", "canonicalSubtree",
                                "goalId", "narrow-goal")))));
        Map<String, Object> lk = Map.of(
                "kind", "structure",
                "id", "course-lk",
                "label", "Mathematik LK",
                "children", List.of(Map.of(
                        "kind", "structure",
                        "id", "advanced-placement",
                        "children", List.of(Map.of(
                                "kind", "canonicalSubtree",
                                "goalId", "broad-goal")))));
        List<Map<String, Object>> merged = CourseProfileCompositionViewMerger.merge(
                List.of(gk, lk),
                (kind, goalId) -> "broad-goal".equals(goalId)
                        ? Set.of("broad-goal", "narrow-goal")
                        : Set.of(goalId));

        assertThat(merged).singleElement().satisfies(root -> {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> children = (List<Map<String, Object>>) root.get("children");
            assertThat(children)
                    .extracting(child -> child.get("id"))
                    .containsExactly("primary-placement", "advanced-placement");
        });
    }

    @Test
    void rejectsPartiallyOverlappingSiblingSubtrees() {
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.merge(
                        List.of(
                                Map.of(
                                        "kind", "structure",
                                        "id", "course-gk",
                                        "label", "Mathematik GK",
                                        "children", List.of(Map.of(
                                                "kind", "canonicalSubtree",
                                                "goalId", "left-goal"))),
                                Map.of(
                                        "kind", "structure",
                                        "id", "course-lk",
                                        "label", "Mathematik LK",
                                        "children", List.of(Map.of(
                                                "kind", "canonicalSubtree",
                                                "goalId", "right-goal")))),
                        (kind, goalId) -> "left-goal".equals(goalId)
                                ? Set.of("left-goal", "shared-goal")
                                : Set.of("right-goal", "shared-goal")))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Conflicting overlapping goal references")
                .hasMessageContaining("left-goal")
                .hasMessageContaining("right-goal");
    }

    @Test
    void keepsDirectGoalEntrySpecificityFailClosedAgainstAncestorSubtree() {
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.merge(
                        List.of(
                                Map.of(
                                        "kind", "structure",
                                        "id", "course-gk",
                                        "label", "Mathematik GK",
                                        "children", List.of(Map.of(
                                                "kind", "goalEntry",
                                                "goalId", "narrow-goal"))),
                                Map.of(
                                        "kind", "structure",
                                        "id", "course-lk",
                                        "label", "Mathematik LK",
                                        "children", List.of(Map.of(
                                                "kind", "canonicalSubtree",
                                                "goalId", "broad-goal")))),
                        (kind, goalId) -> "broad-goal".equals(goalId)
                                ? Set.of("broad-goal", "narrow-goal")
                                : Set.of(goalId)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Conflicting overlapping goal references")
                .hasMessageContaining("narrow-goal")
                .hasMessageContaining("broad-goal");
    }

    @Test
    void graphVerifiedDeduplicationRetainsBroaderPlacementAndPrunesNewlyEmptyWrappers() {
        List<List<Map<String, Object>>> sources = List.of(
                List.of(Map.of("kind", "structure", "id", "course-gk", "children", List.of(
                        Map.of("kind", "structure", "id", "methods", "children", List.of(
                                Map.of("kind", "goalEntry", "goalId", "leaf")))))),
                List.of(Map.of("kind", "structure", "id", "course-lk", "children", List.of(
                        Map.of("kind", "canonicalSubtree", "goalId", "broad")))));
        Map<String, List<String>> graph = Map.of("broad", List.of("leaf"), "leaf", List.of());

        List<Map<String, Object>> merged = CourseProfileCompositionViewMerger.mergeViews(sources, graph, true);

        assertThat(merged).singleElement().satisfies(root -> {
            assertThat(root).containsEntry("id", "course-gk-lk");
            assertThat(root.get("children"))
                    .isEqualTo(List.of(Map.of("kind", "canonicalSubtree", "goalId", "broad")));
        });
    }

    @Test
    void graphVerifiedDeduplicationKeepsDirectClusterEntriesOpaque() {
        List<List<Map<String, Object>>> sources = List.of(
                List.of(Map.of("kind", "goalEntry", "goalId", "cluster")),
                List.of(Map.of("kind", "canonicalSubtree", "goalId", "broad")));
        Map<String, List<String>> graph = Map.of(
                "broad", List.of("cluster"),
                "cluster", List.of("leaf"),
                "leaf", List.of());

        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeViews(sources, graph, true))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Conflicting overlapping goal references");
    }

    @Test
    void keepsNestedSubtreesWithDifferentProjectionRolesExplicit() {
        List<Map<String, Object>> merged = CourseProfileCompositionViewMerger.merge(
                List.of(
                        Map.of(
                                "kind", "structure",
                                "id", "course-gk",
                                "label", "Mathematik GK",
                                "children", List.of(Map.of(
                                        "kind", "canonicalSubtree",
                                        "goalId", "narrow-goal",
                                        "projectionRole", "target"))),
                        Map.of(
                                "kind", "structure",
                                "id", "course-lk",
                                "label", "Mathematik LK",
                                "children", List.of(Map.of(
                                        "kind", "canonicalSubtree",
                                        "goalId", "broad-goal",
                                        "projectionRole", "prerequisiteOnly")))),
                (kind, goalId) -> "broad-goal".equals(goalId)
                        ? Set.of("broad-goal", "narrow-goal")
                        : Set.of(goalId));

        assertThat(merged).singleElement().satisfies(root -> {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> children = (List<Map<String, Object>>) root.get("children");
            assertThat(children)
                    .extracting(child -> child.get("goalId"))
                    .containsExactly("narrow-goal", "broad-goal");
            assertThat(children)
                    .extracting(child -> child.get("projectionRole"))
                    .containsExactly("target", "prerequisiteOnly");
        });
    }
}
