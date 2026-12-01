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
 * each unit's total scope with its preparation places, and the path of every atom. Asserts the shared fixture.
 */
class DeclaredViewUnitsTest {
    private static final Path FIXTURE = Path.of("../contracts/composition-view/v1.4/examples/units");
    private final ObjectMapper json = new ObjectMapper();

    @Test
    @SuppressWarnings("unchecked")
    void viewUnitsFollowTheSharedFixtureForEachViewAndStoredChoice() throws Exception {
        SkillLandscape subject = json.readValue(FIXTURE.resolve("subject.json").toFile(), SkillLandscape.class);
        Map<String, LearningGoal> visible = subject.getGoals().stream()
                .collect(Collectors.toMap(LearningGoal::getId, goal -> goal, (left, right) -> left, LinkedHashMap::new));
        Map<String, Object> expected = json.readValue(FIXTURE.resolve("expected-units.json").toFile(), new TypeReference<>() {});
        String preparation = ((Map<String, String>) expected.get("goals")).get("P");
        int checked = 0;
        for (Map<String, Object> fixture : (List<Map<String, Object>>) expected.get("cases")) {
            List<String> files = (List<String>) fixture.get("views");
            if (files.size() != 1) continue;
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
                assertThat(declared.units()).extracting(DeclaredCourseUnits.Unit::scopeId)
                        .containsExactlyElementsOf(units.stream().map(unit -> (String) unit.get("id")).toList());
                Map<String, Set<String>> totals = new LinkedHashMap<>();
                for (Map<String, Object> unit : units.reversed()) {
                    Set<String> atoms = new LinkedHashSet<>((List<String>) unit.get("ownGoalIds"));
                    atoms.addAll((List<String>) unit.get("preparationGoalIds"));
                    units.stream().filter(child -> unit.get("id").equals(child.get("parentUnitId")))
                            .forEach(child -> atoms.addAll(totals.get((String) child.get("id"))));
                    totals.put((String) unit.get("id"), atoms);
                }
                for (Map<String, Object> want : units) {
                    String id = (String) want.get("id");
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
                    // Every own goal and preparation of the unit leads up through its parents.
                    Map<String, String> parentOf = new LinkedHashMap<>();
                    units.forEach(entry -> parentOf.put((String) entry.get("id"), (String) entry.get("parentUnitId")));
                    List<String> chain = new java.util.ArrayList<>();
                    for (String node = id; node != null; node = parentOf.get(node)) chain.add(node);
                    for (String atom : (List<String>) want.get("ownGoalIds")) {
                        assertThat(declared.path(atom)).extracting(DeclaredCourseUnits.Unit::scopeId).as(at + " " + atom).containsExactlyElementsOf(chain);
                    }
                }
                assertThat(declared.rejectedOpenings()).isEmpty();
                checked++;
            }
        }
        assertThat(checked).isEqualTo(6);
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
}
