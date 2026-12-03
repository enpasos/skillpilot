package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.composition.CompositionViewExtensions;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;

/**
 * The backend's unit access reads the units declared on the nodes of the learner's filtered view through the same
 * path as course units (DeclaredCourseUnits): focus ID of the section, node ID as scope, the opening, the atoms of
 * each unit's total scope with its preparation places, and the path of every atom. Since 3 December 2026 every
 * section is a unit of the view's course; the runtime's guided entry, unit progress and card scope stay with the
 * declared ones (the others reach the learner through the section path), so their totals hold the atoms of the
 * undeclared sections below them. Asserts the shared fixture.
 */
class DeclaredViewUnitsTest {
    private static final Path FIXTURE = Path.of("../contracts/composition-view/v1.4/examples/units");
    private final ObjectMapper json = new ObjectMapper();

    @Test
    @SuppressWarnings("unchecked")
    void viewUnitsFollowTheSharedFixtureForEachViewAndStoredChoice() throws Exception {
        Map<String, Object> expected = json.readValue(FIXTURE.resolve("expected-units.json").toFile(), new TypeReference<>() {});
        String preparation = ((Map<String, String>) expected.get("goals")).get("P");
        int checked = 0;
        for (Map<String, Object> fixture : (List<Map<String, Object>>) expected.get("cases")) {
            List<String> files = (List<String>) fixture.get("views");
            if (files.size() != 1) continue;
            // A case with its own catalog names it (3 December 2026: the unwrapped roots).
            SkillLandscape subject = json.readValue(FIXTURE.resolve((String) fixture.getOrDefault("subject", expected.get("subject"))).toFile(),
                    SkillLandscape.class);
            Map<String, LearningGoal> visible = subject.getGoals().stream()
                    .collect(Collectors.toMap(LearningGoal::getId, goal -> goal, (left, right) -> left, LinkedHashMap::new));
            for (String key : (List<String>) fixture.get("selections")) {
                Object choice = "absent".equals(key) ? null : "basis".equals(key) ? List.of() : "maximum";
                Map<String, Object> source = json.readValue(FIXTURE.resolve(files.getFirst()).toFile(), new TypeReference<>() {});
                Map<String, Object> view = CompositionViewExtensions.select(source, choice).view();
                List<Map<String, Object>> units = (List<Map<String, Object>>) fixture.get("units");
                // The learner's targets: the view's targets and the preparation the prerequisite closure takes in.
                Set<String> targets = new LinkedHashSet<>();
                units.forEach(unit -> targets.addAll((List<String>) unit.get("ownGoalIds")));
                targets.addAll((List<String>) fixture.get("targetsOutsideUnits"));
                targets.add(preparation);
                var declared = DeclaredCourseUnits.build(List.of(), visible, targets, id -> true,
                        id -> targets.contains(id) ? Set.of(id) : Set.of(), List.of(view));
                Set<String> declaredIds = new LinkedHashSet<>();
                units.stream().filter(unit -> Boolean.TRUE.equals(unit.get("declared"))).forEach(unit -> declaredIds.add((String) unit.get("id")));
                assertThat(declared.units()).extracting(DeclaredCourseUnits.Unit::scopeId).containsExactlyElementsOf(declaredIds);
                Map<String, Set<String>> totals = new LinkedHashMap<>();
                for (Map<String, Object> unit : units.reversed()) {
                    Set<String> atoms = new LinkedHashSet<>((List<String>) unit.get("ownGoalIds"));
                    atoms.addAll((List<String>) unit.get("preparationGoalIds"));
                    units.stream().filter(child -> unit.get("id").equals(child.get("parentUnitId")))
                            .forEach(child -> atoms.addAll(totals.get((String) child.get("id"))));
                    totals.put((String) unit.get("id"), atoms);
                }
                Map<String, String> parentOf = new LinkedHashMap<>();
                units.forEach(entry -> parentOf.put((String) entry.get("id"), (String) entry.get("parentUnitId")));
                for (Map<String, Object> want : units) {
                    String id = (String) want.get("id");
                    // Every own goal leads up through the declared units above it, its own section included where declared.
                    List<String> chain = new java.util.ArrayList<>();
                    for (String node = id; node != null; node = parentOf.get(node)) if (declaredIds.contains(node)) chain.add(node);
                    for (String atom : (List<String>) want.get("ownGoalIds")) {
                        assertThat(declared.path(atom)).extracting(DeclaredCourseUnits.Unit::scopeId).as(fixture.get("id") + " " + key + " " + atom)
                                .containsExactlyElementsOf(chain);
                    }
                    if (!declaredIds.contains(id)) {
                        assertThat(declared.focus("composition:" + view.get("viewId") + ":structure:" + id)).isNull();
                        continue;
                    }
                    String focus = "composition:" + view.get("viewId") + ":structure:" + id;
                    var unit = declared.focus(focus);
                    String at = fixture.get("id") + " " + key + " " + id;
                    assertThat(unit).as(at).isNotNull();
                    assertThat(unit.landscapeId()).isEqualTo(subject.getLandscapeId());
                    assertThat(unit.scopeId()).as(at).isEqualTo(id);
                    assertThat(unit.label()).as(at).isEqualTo(want.get("label"));
                    assertThat(unit.labelEn()).as(at).isEqualTo(want.get("labelEn"));
                    assertThat(unit.openingId()).as(at).isEqualTo(want.get("openingGoalId"));
                    assertThat(unit.atoms()).as(at).containsExactlyInAnyOrderElementsOf(totals.get(id));
                }
                assertThat(declared.rejectedOpenings()).isEmpty();
                if (declaredIds.isEmpty()) assertThat(declared).isSameAs(DeclaredCourseUnits.EMPTY);
                checked++;
            }
        }
        assertThat(checked).isEqualTo(15);
    }

    @Test
    @SuppressWarnings("unchecked")
    void theUnitPathOfASectionIdPlacedInsideItsOwnChildEnds() throws Exception {
        // Every walk over units is safe against cycles (3 December 2026): a view that places Mechanik again inside its
        // child Bewegung gives the parent map Bewegung -> Mechanik -> Bewegung; the path of each atom still ends.
        SkillLandscape subject = json.readValue(FIXTURE.resolve("subject.json").toFile(), SkillLandscape.class);
        Map<String, LearningGoal> visible = subject.getGoals().stream().collect(Collectors.toMap(LearningGoal::getId, goal -> goal));
        Map<String, Object> view = json.readValue(FIXTURE.resolve("units-gk.view.json").toFile(), new TypeReference<>() {});
        var bewegung = com.skillpilot.backend.composition.CompositionViewUnitsTestAccess.node(view, "bewegung");
        var groessen = com.skillpilot.backend.composition.CompositionViewUnitsTestAccess.node(view, "bewegung-groessen");
        var children = (List<Map<String, Object>>) bewegung.get("children");
        children.set(children.indexOf(groessen), new LinkedHashMap<>(Map.of("kind", "structure", "id", "mechanik", "label", "Mechanik",
                "learningUnit", Map.of(), "children", groessen.get("children"))));
        var declared = org.junit.jupiter.api.Assertions.assertTimeoutPreemptively(java.time.Duration.ofSeconds(20), () ->
                DeclaredCourseUnits.build(List.of(), visible, visible.keySet(), id -> true, id -> Set.of(id), List.of(view)));
        String atom = (String) ((List<Map<String, Object>>) groessen.get("children")).getFirst().get("goalId");
        assertThat(declared.path(atom)).extracting(DeclaredCourseUnits.Unit::scopeId).doesNotHaveDuplicates().isNotEmpty();
    }

    @Test
    @SuppressWarnings("unchecked")
    void anOpeningThatIsNotTheFirstChildOpensNothing() throws Exception {
        SkillLandscape subject = json.readValue(FIXTURE.resolve("subject.json").toFile(), SkillLandscape.class);
        Map<String, LearningGoal> visible = subject.getGoals().stream().collect(Collectors.toMap(LearningGoal::getId, goal -> goal));
        Map<String, Object> view = json.readValue(FIXTURE.resolve("units-gk.view.json").toFile(), new TypeReference<>() {});
        var bewegung = com.skillpilot.backend.composition.CompositionViewUnitsTestAccess.node(view, "bewegung");
        var children = (List<Map<String, Object>>) bewegung.get("children");
        children.add(1, children.removeFirst());
        Set<String> targets = visible.keySet();
        var declared = DeclaredCourseUnits.build(List.of(), visible, targets, id -> true, id -> Set.of(id), List.of(view));
        var unit = declared.focus("composition:units-gk:structure:bewegung");
        assertThat(unit.openingId()).isNull();
        assertThat(declared.rejectedOpenings()).containsExactly((String) children.get(1).get("goalId"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void aDeclaredUnitWithoutItsOwnOpeningOpensThroughTheMaterialOfItsSection() throws Exception {
        SkillLandscape subject = json.readValue(FIXTURE.resolve("subject.json").toFile(), SkillLandscape.class);
        Map<String, LearningGoal> visible = subject.getGoals().stream().collect(Collectors.toMap(LearningGoal::getId, goal -> goal));
        Map<String, Object> expected = json.readValue(FIXTURE.resolve("expected-units.json").toFile(), new TypeReference<>() {});
        Map<String, String> goals = (Map<String, String>) expected.get("goals");
        Map<String, Object> view = json.readValue(FIXTURE.resolve("units-gk.view.json").toFile(), new TypeReference<>() {});
        var bewegung = com.skillpilot.backend.composition.CompositionViewUnitsTestAccess.node(view, "bewegung");
        var children = (List<Map<String, Object>>) bewegung.get("children");
        children.add(1, children.removeFirst());
        Set<String> targets = visible.keySet();
        // The material binds O2 to Bewegung: the unit opens through it and no own orientation goal is rejected.
        DeclaredCourseUnits.MaterialOpenings materials = (landscape, viewId, node) ->
                "units-gk".equals(viewId) && "bewegung".equals(node) ? goals.get("O2") : null;
        var declared = DeclaredCourseUnits.build(List.of(), visible, targets, id -> true, id -> Set.of(id), List.of(view), materials);
        assertThat(declared.focus("composition:units-gk:structure:bewegung").openingId()).isEqualTo(goals.get("O2"));
        assertThat(declared.rejectedOpenings()).isEmpty();
        // A material that binds a goal outside the unit, or no orientation goal, opens nothing.
        DeclaredCourseUnits.MaterialOpenings foreign = (landscape, viewId, node) -> "bewegung".equals(node) ? goals.get("O3") : null;
        var unopened = DeclaredCourseUnits.build(List.of(), visible, targets, id -> true, id -> Set.of(id), List.of(view), foreign);
        assertThat(unopened.focus("composition:units-gk:structure:bewegung").openingId()).isNull();
        DeclaredCourseUnits.MaterialOpenings plain = (landscape, viewId, node) -> "bewegung".equals(node) ? goals.get("T1") : null;
        assertThat(DeclaredCourseUnits.build(List.of(), visible, targets, id -> true, id -> Set.of(id), List.of(view), plain)
                .focus("composition:units-gk:structure:bewegung").openingId()).isNull();
        // A declared unit without any opening is a unit all the same: its atoms, focus and path are there.
        var noOpening = json.readValue(FIXTURE.resolve("units-gk.view.json").toFile(), new TypeReference<Map<String, Object>>() {});
        ((List<Map<String, Object>>) com.skillpilot.backend.composition.CompositionViewUnitsTestAccess.node(noOpening, "kraft").get("children"))
                .removeFirst();
        var kraft = DeclaredCourseUnits.build(List.of(), visible, targets, id -> true, id -> Set.of(id), List.of(noOpening), materials)
                .focus("composition:units-gk:structure:kraft");
        assertThat(kraft.openingId()).isNull();
        assertThat(kraft.atoms()).containsExactlyInAnyOrder(goals.get("G3"), goals.get("T3"));
    }
}
