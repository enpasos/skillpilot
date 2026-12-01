package com.skillpilot.backend.composition;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;

/** Learning units declared on view nodes (composition view 1.4): the source reading and the load checks, on the shared fixture. */
class CompositionViewUnitsTest {
    static final Path FIXTURE = Path.of("../contracts/composition-view/v1.4/examples/units");
    private static final ObjectMapper JSON = new ObjectMapper();

    static Map<String, Object> read(String file) throws Exception {
        return JSON.readValue(FIXTURE.resolve(file).toFile(), new TypeReference<>() {});
    }

    @SuppressWarnings("unchecked")
    static Map<String, Object> expected() throws Exception {
        return read("expected-units.json");
    }

    static Object selection(String key) {
        return switch (key) {
            case "absent" -> null;
            case "basis" -> List.of();
            case "maximum" -> "maximum";
            default -> throw new IllegalArgumentException(key);
        };
    }

    @Test
    @SuppressWarnings("unchecked")
    void eachViewAndStoredChoiceReadsTheUnitsOfTheSharedFixture() throws Exception {
        int checked = 0;
        for (Map<String, Object> fixture : (List<Map<String, Object>>) expected().get("cases")) {
            List<String> files = (List<String>) fixture.get("views");
            if (files.size() != 1) continue;
            for (String key : (List<String>) fixture.get("selections")) {
                Map<String, Object> view = CompositionViewExtensions.select(read(files.getFirst()), selection(key)).view();
                var units = CompositionViewUnits.units(view);
                List<Map<String, Object>> expectedUnits = (List<Map<String, Object>>) fixture.get("units");
                assertThat(units).extracting(CompositionViewUnits.Unit::nodeId)
                        .containsExactlyElementsOf(expectedUnits.stream().map(unit -> (String) unit.get("id")).toList());
                for (int index = 0; index < units.size(); index++) {
                    var unit = units.get(index);
                    var want = expectedUnits.get(index);
                    String at = fixture.get("id") + " " + key + " " + unit.nodeId();
                    assertThat(unit.label()).as(at).isEqualTo(want.get("label"));
                    assertThat(unit.labelEn()).as(at).isEqualTo(want.get("labelEn"));
                    assertThat(unit.parentNodeId()).as(at).isEqualTo(want.get("parentUnitId"));
                    assertThat(unit.after()).as(at).containsExactlyInAnyOrderElementsOf((List<String>) want.get("after"));
                    assertThat(unit.firstChildGoalId()).as(at).isEqualTo(want.get("openingGoalId"));
                    assertThat(unit.preparationGoalIds()).as(at).containsExactlyInAnyOrderElementsOf((List<String>) want.get("preparationGoalIds"));
                    // The fixture's subject is atomic throughout: the named targets are the own goals.
                    assertThat(unit.targetGoalIds()).as(at).containsExactlyInAnyOrderElementsOf((List<String>) want.get("ownGoalIds"));
                    assertThat(unit.focusId()).isEqualTo("composition:" + view.get("viewId") + ":structure:" + unit.nodeId());
                }
                CompositionViewUnits.validateSource(view, at(fixture, key));
                checked++;
            }
        }
        assertThat(checked).isEqualTo(6);
        CompositionViewUnits.validateFamily(List.of(read("units-gk.view.json"), read("units-lk.view.json")), "fixture");
    }

    private static String at(Map<String, Object> fixture, String key) {
        return fixture.get("id") + " " + key;
    }

    @Test
    void aLowerFormatRefusesEitherField() throws Exception {
        var view = read("units-gk.view.json");
        view.put("viewFormatVersion", "1.3");
        view.put("$schema", CompositionViewExtensions.SCHEMA);
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(view, "lower")).hasMessageContaining("require composition view 1.4");
        view.remove(CompositionViewUnits.COVERAGE);
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(view, "lower")).hasMessageContaining("require composition view 1.4");
        var coverageOnly = read("units-gk.view.json");
        coverageOnly.put("viewFormatVersion", "1.2");
        stripDeclarations(coverageOnly.get("rootNodes"));
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(coverageOnly, "lower")).hasMessageContaining("require composition view 1.4");
    }

    @Test
    @SuppressWarnings("unchecked")
    void theLoadChecksRefuseEachBrokenDeclaration() throws Exception {
        assertRefused(view -> node(view, "bewegung").remove("labelEn"), "label and labelEn");
        assertRefused(view -> node(view, "kraft").put("id", "Kraft"), "lowercase slug");
        assertRefused(view -> ((Map<String, Object>) node(view, "mechanik").get("learningUnit")).put("openingGoalId", "x"),
                "exactly promise, promiseEn and revision");
        assertRefused(view -> ((Map<String, Object>) node(view, "mechanik").get("learningUnit")).put("revision", "v1"), "YYYY-MM-DD-vN");
        assertRefused(view -> view.remove(CompositionViewUnits.COVERAGE), "\"partial\" or \"complete\"");
        assertRefused(view -> view.put(CompositionViewUnits.COVERAGE, "complete"), "complete coverage");
        // Rule 1: a declared node under an undeclared node of its unit, and topmost declared nodes that are no siblings.
        assertRefused(view -> {
            var mechanik = node(view, "mechanik");
            var children = children(mechanik);
            var kraft = node(view, "kraft");
            children.set(children.indexOf(kraft), new LinkedHashMap<>(Map.of("kind", "structure", "id", "zwischen", "label", "Zwischen",
                    "children", new ArrayList<>(List.of(kraft)))));
            mechanik.remove("childOrder");
        }, "(connected)");
        assertRefused(view -> {
            var kraft = node(view, "kraft");
            children(node(view, "mechanik")).remove(kraft);
            node(view, "mechanik").remove("childOrder");
            children(node(view, "fach")).add(new LinkedHashMap<>(Map.of("kind", "structure", "id", "anhang", "label", "Anhang",
                    "children", new ArrayList<>(List.of(kraft)))));
        }, "topmost declared nodes are siblings");
        // Rule 3: a goal named as a target under two declared nodes.
        assertRefused(view -> children(node(view, "kraft")).add(new LinkedHashMap<>(Map.of("kind", "goalEntry",
                "goalId", children(node(view, "bewegung-groessen")).getFirst().get("goalId")))), "(one place)");
    }

    @Test
    @SuppressWarnings("unchecked")
    void theFamilyAgreesOnSharedNodesAndCarriesOneFormat() throws Exception {
        assertFamilyRefused(lk -> node(lk, "bewegung").put("label", "Bewegungen"), "differs");
        assertFamilyRefused(lk -> {
            var g0 = children(node(lk, "mechanik")).stream().filter(child -> "goalEntry".equals(child.get("kind"))).toList().get(1);
            children(node(lk, "mechanik")).remove(g0);
            children(node(lk, "bewegung")).add(g0);
        }, "belongs to unit");
        assertFamilyRefused(lk -> node(lk, "kraft").remove("learningUnit"), "merged for one learner");
        // A shared target owned by Mechanik in one view and outside every unit in the other.
        assertFamilyRefused(lk -> {
            var g0 = children(node(lk, "mechanik")).stream().filter(child -> "goalEntry".equals(child.get("kind"))).toList().get(1);
            children(node(lk, "mechanik")).remove(g0);
            children(node(lk, "fach")).add(new LinkedHashMap<>(Map.of("kind", "structure", "id", "anhang", "label", "Anhang",
                    "children", new ArrayList<>(List.of(g0)))));
        }, "and to no unit");
        // Shared declared siblings in another relative order.
        assertFamilyRefused(lk -> {
            node(lk, "mechanik").remove("childOrder");
            var mechanik = children(node(lk, "mechanik"));
            var bewegungNode = node(lk, "bewegung");
            var kraftNode = node(lk, "kraft");
            int b = mechanik.indexOf(bewegungNode), k = mechanik.indexOf(kraftNode);
            mechanik.set(b, kraftNode);
            mechanik.set(k, bewegungNode);
        }, "order (family)");
        assertFamilyRefused(lk -> {
            lk.put("viewFormatVersion", "1.2");
            lk.remove(CompositionViewUnits.COVERAGE);
        }, "carries format 1.4");
        // A view that is not merged with the other may leave shared nodes undeclared (a G8 stand-in).
        var gk = read("units-gk.view.json");
        var other = read("units-lk.view.json");
        ((Map<String, Object>) other.get("scope")).put("durationModel", "G8");
        for (String id : List.of("mechanik", "bewegung", "kraft")) node(other, id).remove("learningUnit");
        CompositionViewUnits.validateFamily(List.of(gk, other), "not merged");
    }

    @Test
    @SuppressWarnings("unchecked")
    void theBackendLoadsTheFamilyAndMergesTheProfilesWithTheirUnits(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        for (String file : List.of("units-gk.view.json", "units-lk.view.json")) java.nio.file.Files.copy(FIXTURE.resolve(file), views.resolve(file));
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
        String landscape = (String) read("units-gk.view.json").get("landscapeId");
        var merged = service.findLearnerScopeView(landscape, Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK+LK"));
        assertThat(merged.get("viewFormatVersion")).isEqualTo(CompositionViewUnits.VERSION);
        assertThat(merged.get(CompositionViewUnits.COVERAGE)).isEqualTo("partial");
        // Kraft is an extension in the Grundkurs and regular in the Leistungskurs: the merged tree holds it once, with its
        // id, under every stored choice, and its units equal the fixture's merged case.
        Map<String, Object> mergedCase = ((List<Map<String, Object>>) expected().get("cases")).stream()
                .filter(item -> "gk+lk:absent+basis+maximum".equals(item.get("id"))).findFirst().orElseThrow();
        for (String key : List.of("absent", "basis", "maximum")) {
            var view = service.selectExtensionsForLearnerScope(merged, selection(key)).view();
            var units = CompositionViewUnits.units(view);
            List<Map<String, Object>> want = (List<Map<String, Object>>) mergedCase.get("units");
            assertThat(units).as(key).extracting(CompositionViewUnits.Unit::nodeId)
                    .containsExactlyElementsOf(want.stream().map(unit -> (String) unit.get("id")).toList());
            for (int index = 0; index < units.size(); index++) {
                assertThat(units.get(index).targetGoalIds()).as(key + " " + units.get(index).nodeId())
                        .containsExactlyInAnyOrderElementsOf((List<String>) want.get(index).get("ownGoalIds"));
                assertThat(units.get(index).after()).as(key).containsExactlyInAnyOrderElementsOf((List<String>) want.get(index).get("after"));
                assertThat(units.get(index).firstChildGoalId()).as(key).isEqualTo(want.get(index).get("openingGoalId"));
            }
            assertThat(String.valueOf(view)).doesNotContain(":placement-");
        }

        // A family whose views disagree on a shared unit does not load.
        var lk = read("units-lk.view.json");
        node(lk, "bewegung").put("labelEn", "Movement");
        JSON.writeValue(views.resolve("units-lk.view.json").toFile(), lk);
        var broken = new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
        assertThatThrownBy(() -> broken.findLearnerScopeView(landscape, Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK")))
                .hasMessageContaining("(family)");
    }

    @Test
    @SuppressWarnings("unchecked")
    void theProfileMergeKeepsOneDeclaredUnitWithItsId() {
        Map<String, Object> declaration = Map.of("promise", "p", "promiseEn", "p", "revision", "2026-12-01-v1");
        java.util.function.BiFunction<String, Boolean, Map<String, Object>> section = (goal, elective) -> {
            var node = new LinkedHashMap<String, Object>(Map.of("kind", "structure", "id", "einheit", "label", "Einheit",
                    "labelEn", "Unit", "learningUnit", declaration, "children", List.of(Map.of("kind", "goalEntry", "goalId", goal))));
            if (elective) node.put("extension", Map.of("id", "einheit", "groupId", "g", "previouslyRegular", true));
            return node;
        };
        var regular = section.apply("a", false);
        regular.put("children", List.of(Map.of("kind", "goalEntry", "goalId", "a"), Map.of("kind", "goalEntry", "goalId", "b")));
        var merged = CourseProfileCompositionViewMerger.mergeExtensionViews(
                List.of(List.of(section.apply("a", true)), List.of(regular)), null);
        assertThat(merged).hasSize(1);
        assertThat(merged.getFirst().get("id")).isEqualTo("einheit");
        assertThat(merged.getFirst()).doesNotContainKey("extension");
        assertThat((List<Map<String, Object>>) merged.getFirst().get("children")).extracting(child -> child.get("goalId"))
                .containsExactlyInAnyOrder("a", "b");
    }

    @Test
    @SuppressWarnings("unchecked")
    void theOpeningIsTheAuthoredFirstChildAndOwnershipCountsExpandedAtoms() throws Exception {
        Map<String, String> goals = (Map<String, String>) expected().get("goals");
        // A canonicalSubtree that names the atomic orientation goal is the opening candidate, as in TypeScript.
        var subtree = read("units-gk.view.json");
        children(node(subtree, "bewegung")).set(0, new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", goals.get("O2"))));
        assertThat(CompositionViewUnits.units(subtree).get(1).firstChildGoalId()).isEqualTo(goals.get("O2"));
        // A preparation before the opening leaves no candidate.
        var preparationFirst = read("units-gk.view.json");
        var bewegung = children(node(preparationFirst, "bewegung"));
        var preparation = bewegung.stream().filter(child -> "prerequisiteOnly".equals(child.get("projectionRole"))).findFirst().orElseThrow();
        bewegung.remove(preparation);
        bewegung.addFirst(preparation);
        assertThat(CompositionViewUnits.units(preparationFirst).get(1).firstChildGoalId()).isNull();
        // A canonical subtree in Kraft whose atoms include G1 of Bewegung: the expanded ownership finds the second place.
        var hidden = read("units-gk.view.json");
        children(node(hidden, "kraft")).add(new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", "cluster-x")));
        Map<String, List<String>> contains = Map.of("cluster-x", List.of(goals.get("G1"), goals.get("G3")));
        CompositionViewUnits.validateSource(hidden, "named only");
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(hidden, "expanded", contains)).hasMessageContaining("(one place)");
        // A node declared twice.
        var twice = read("units-gk.view.json");
        var workshop = node(twice, "werkstatt");
        workshop.put("learningUnit", node(twice, "bewegung").get("learningUnit"));
        workshop.put("id", "kraft");
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(twice, "twice")).hasMessageContaining("declared more than once");
    }

    @Test
    @SuppressWarnings("unchecked")
    void anExtensionWrapperAroundADeclaredUnitIsRefusedForEveryStoredChoice(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        var gk = read("units-gk.view.json");
        var fach = node(gk, "fach");
        var mechanik = node(gk, "mechanik");
        // The review's case: the Grundkurs extension moves from Kraft to a wrapper around Mechanik.
        node(gk, "kraft").remove("extension");
        var wrapper = new LinkedHashMap<String, Object>(Map.of("kind", "structure", "id", "mechanik-wahl", "label", "Mechanik (Wahl)",
                "labelEn", "Mechanics (elective)", "extension", Map.of("id", "mechanik-wahl", "groupId", "wahlthemen", "previouslyRegular", true),
                "children", new ArrayList<>(List.of(mechanik))));
        children(fach).set(children(fach).indexOf(mechanik), wrapper);
        var lk = read("units-lk.view.json");
        assertThatThrownBy(() -> CompositionViewUnits.validateFamily(List.of(gk, lk), "wrapper")).hasMessageContaining("lies under");
        // The backend refuses the family when it loads the views, so no stored choice reaches a merged tree with two Mechanik.
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        JSON.writeValue(views.resolve("units-gk.view.json").toFile(), gk);
        JSON.writeValue(views.resolve("units-lk.view.json").toFile(), lk);
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        String landscape = (String) gk.get("landscapeId");
        for (Object choice : java.util.Arrays.asList(null, List.of(), "maximum")) {
            var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
            assertThatThrownBy(() -> service.selectExtensionsForLearnerScope(service.findLearnerScopeView(landscape,
                    Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK+LK")), choice))
                    .as("choice %s", choice).hasMessageContaining("lies under");
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void anElectivePlacementWithMoreThanTheRegularOneIsRefused() throws Exception {
        var gk = read("units-gk.view.json");
        var werkstatt = node(gk, "werkstatt");
        children(node(gk, "kraft")).addAll(children(werkstatt));
        children(node(gk, "fach")).remove(werkstatt);
        var lk = read("units-lk.view.json");
        assertThatThrownBy(() -> CompositionViewUnits.validateFamily(List.of(gk, lk), "elective")).hasMessageContaining("merged base");
        // The merge itself refuses it as well, instead of letting the Grundkurs-only goal enter the base.
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeExtensionViews(
                List.of((List<Map<String, Object>>) gk.get("rootNodes"), (List<Map<String, Object>>) lk.get("rootNodes")), null))
                .hasMessageContaining("lacks");
    }

    @Test
    @SuppressWarnings("unchecked")
    void ruleTwoHoldsAtLoadWhereTheOrientationGoalsAreKnown(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        Map<String, String> goals = (Map<String, String>) expected().get("goals");
        java.util.function.Predicate<String> orientation = Set.of(goals.get("O1"), goals.get("O2"), goals.get("O3"))::contains;
        CompositionViewUnits.validateSource(read("units-gk.view.json"), "fixture", null, orientation);
        var preparationFirst = read("units-gk.view.json");
        var bewegung = children(node(preparationFirst, "bewegung"));
        var preparation = bewegung.stream().filter(child -> "prerequisiteOnly".equals(child.get("projectionRole"))).findFirst().orElseThrow();
        bewegung.remove(preparation);
        bewegung.addFirst(preparation);
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(preparationFirst, "preparation first", null, orientation))
                .hasMessageContaining("(opening)");
        var noOpening = read("units-gk.view.json");
        children(node(noOpening, "kraft")).removeFirst();
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(noOpening, "no opening", null, orientation))
                .hasMessageContaining("no opening");
        // A service that knows the orientation goals refuses such a view when it loads it.
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        JSON.writeValue(views.resolve("units-gk.view.json").toFile(), preparationFirst);
        java.nio.file.Files.copy(FIXTURE.resolve("units-lk.view.json"), views.resolve("units-lk.view.json"));
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON, null,
                () -> Set.of(goals.get("O1"), goals.get("O2"), goals.get("O3")));
        assertThatThrownBy(() -> service.findLearnerScopeView((String) preparationFirst.get("landscapeId"),
                Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK"))).hasMessageContaining("(opening)");
    }

    @Test
    @SuppressWarnings("unchecked")
    void aNestedPreparationOwnsNothingAsInTypeScript() throws Exception {
        Map<String, String> goals = (Map<String, String>) expected().get("goals");
        // Kraft and Bewegung reach an atom through two target subtrees; a nearer prerequisite-only subtree makes it a preparation.
        Map<String, List<String>> contains = Map.of("cluster-x", List.of(goals.get("G3"), "cluster-y"), "cluster-y", List.of("atom-q"),
                "cluster-z", List.of("cluster-y"));
        var view = read("units-gk.view.json");
        children(node(view, "kraft")).add(new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", "cluster-x")));
        children(node(view, "bewegung")).add(new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", "cluster-z")));
        children(node(view, "werkstatt")).add(new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", "cluster-y",
                "projectionRole", "prerequisiteOnly")));
        CompositionViewUnits.validateSource(view, "nested preparation", contains);
        assertThat(CompositionViewUnits.ownership(view, contains, new ArrayList<>())).doesNotContainKey("atom-q");
        // Without the nearer preparation the atom is a target of both units: one place fails.
        children(node(view, "werkstatt")).removeLast();
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(view, "two places", contains)).hasMessageContaining("(one place)");
    }

    @Test
    @SuppressWarnings("unchecked")
    void aStandInExcusesOnlyTheGoalsUnderItsOwnNode() throws Exception {
        Map<String, String> goals = (Map<String, String>) expected().get("goals");
        java.util.function.Function<Boolean, Map<String, Object>> otherDuration = moveG0 -> {
            try {
                var view = read("units-lk.view.json");
                ((Map<String, Object>) view.get("scope")).put("durationModel", "G8");
                view.put(CompositionViewUnits.COVERAGE, "partial");
                for (String id : List.of("mechanik", "bewegung", "kraft")) node(view, id).remove("learningUnit");
                if (moveG0) {
                    var g0 = children(node(view, "mechanik")).stream().filter(child -> goals.get("G0").equals(child.get("goalId")))
                            .findFirst().orElseThrow();
                    children(node(view, "mechanik")).remove(g0);
                    children(node(view, "fach")).add(new LinkedHashMap<>(Map.of("kind", "structure", "id", "anhang", "label", "Anhang",
                            "children", new ArrayList<>(List.of(g0)))));
                }
                return view;
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
        };
        CompositionViewUnits.validateFamily(List.of(read("units-gk.view.json"), otherDuration.apply(false)), "stand-in");
        assertThatThrownBy(() -> CompositionViewUnits.validateFamily(List.of(read("units-gk.view.json"), otherDuration.apply(true)), "absent"))
                .hasMessageContaining("and to no unit");
    }

    @Test
    @SuppressWarnings("unchecked")
    void aStoredChoiceThatExposesASecondOpeningIsRefusedAtLoad(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        Map<String, String> goals = (Map<String, String>) expected().get("goals");
        // Bewegung reaches a second orientation goal X through a subtree; only the elective Zusatz keeps X a preparation.
        var gk = read("units-gk.view.json");
        children(node(gk, "bewegung")).add(new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", "cluster-x")));
        children(node(gk, "fach")).add(new LinkedHashMap<>(Map.of("kind", "structure", "id", "zusatz", "label", "Zusatz",
                "labelEn", "Addition", "extension", Map.of("id", "zusatz", "groupId", "wahlthemen", "previouslyRegular", true),
                "children", new ArrayList<>(List.of(Map.of("kind", "goalEntry", "goalId", "orientation-x", "projectionRole", "prerequisiteOnly"))))));
        Map<String, List<String>> contains = Map.of("cluster-x", List.of("orientation-x"));
        Set<String> orientationGoals = Set.of(goals.get("O1"), goals.get("O2"), goals.get("O3"), "orientation-x");
        CompositionViewUnits.validateSource(gk, "authored", contains, orientationGoals::contains);
        for (Object choice : java.util.Arrays.asList(null, "maximum")) {
            CompositionViewUnits.validateSource(CompositionViewExtensions.select(gk, choice).view(), "choice " + choice, contains,
                    orientationGoals::contains);
        }
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(CompositionViewExtensions.select(gk, List.of()).view(), "basis",
                contains, orientationGoals::contains)).hasMessageContaining("2 own orientation goals");
        // The backend refuses the view when it loads it, before any learner stores that choice.
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        JSON.writeValue(views.resolve("units-gk.view.json").toFile(), gk);
        java.nio.file.Files.copy(FIXTURE.resolve("units-lk.view.json"), views.resolve("units-lk.view.json"));
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON, () -> contains, () -> orientationGoals);
        assertThatThrownBy(() -> service.findLearnerScopeView((String) gk.get("landscapeId"),
                Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "LK")))
                .hasMessageContaining("with the choice []").hasMessageContaining("(opening)");
    }

    @Test
    @SuppressWarnings("unchecked")
    void theProfileMergeComparesAtomsAndKeepsElectivePreparationsOutOfTheBase() throws Exception {
        Map<String, String> goals = (Map<String, String>) expected().get("goals");
        // The Leistungskurs holds G3 through a canonical subtree; the Grundkurs names it: equal atoms, one regular Kraft.
        Map<String, List<String>> contains = new java.util.HashMap<>();
        goals.values().forEach(goal -> contains.put(goal, List.of()));
        contains.put("cluster-k", List.of(goals.get("G3")));
        java.util.function.Supplier<Map<String, Object>> lkViaSubtree = () -> {
            try {
                var lk = read("units-lk.view.json");
                var kraft = children(node(lk, "kraft"));
                kraft.replaceAll(child -> goals.get("G3").equals(child.get("goalId"))
                        ? new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", "cluster-k")) : child);
                return lk;
            } catch (Exception e) {
                throw new IllegalStateException(e);
            }
        };
        var gk = read("units-gk.view.json");
        var lk = lkViaSubtree.get();
        CompositionViewUnits.validateFamily(List.of(gk, lk), "subtree", contains);
        var merged = CourseProfileCompositionViewMerger.mergeExtensionViews(
                List.of((List<Map<String, Object>>) gk.get("rootNodes"), (List<Map<String, Object>>) lk.get("rootNodes")), contains);
        Map<String, Object> mergedView = Map.of("viewFormatVersion", CompositionViewUnits.VERSION, "rootNodes", merged);
        assertThat(node(mergedView, "kraft")).doesNotContainKey("extension");
        // A preparation placed only in the elective Grundkurs Kraft would enter the merged base: the family and the merge refuse it.
        var withPreparation = read("units-gk.view.json");
        children(node(withPreparation, "kraft")).add(new LinkedHashMap<>(Map.of("kind", "goalEntry", "goalId", goals.get("P"),
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true)));
        assertThatThrownBy(() -> CompositionViewUnits.validateFamily(List.of(withPreparation, lkViaSubtree.get()), "preparation", contains))
                .hasMessageContaining("merged base");
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeExtensionViews(List.of(
                (List<Map<String, Object>>) withPreparation.get("rootNodes"), (List<Map<String, Object>>) lkViaSubtree.get().get("rootNodes")),
                contains)).hasMessageContaining("lacks");
    }

    @Test
    @SuppressWarnings("unchecked")
    void rootIdsCountAsInTypeScript() throws Exception {
        // Two merged views under differently named roots place their units differently.
        var gk = read("units-gk.view.json");
        var lk = read("units-lk.view.json");
        node(gk, "fach").put("id", "fach-gk");
        node(lk, "fach").put("id", "fach-lk");
        assertThatThrownBy(() -> CompositionViewUnits.validateFamily(List.of(gk, lk), "roots")).hasMessageContaining("lies under");
        // A G8 view whose root is the undeclared node Mechanik, under the canonical root's title, stands in for the unit.
        var g8 = read("units-lk.view.json");
        g8.put("viewId", "units-lk-g8");
        ((Map<String, Object>) g8.get("scope")).put("durationModel", "G8");
        g8.put(CompositionViewUnits.COVERAGE, "partial");
        for (String id : List.of("mechanik", "bewegung", "kraft")) node(g8, id).remove("learningUnit");
        var mechanik = new LinkedHashMap<>(node(g8, "mechanik"));
        mechanik.put("label", "Einheitenfach");
        g8.put("rootNodes", new ArrayList<>(List.of(mechanik)));
        CompositionViewUnits.validateFamily(List.of(read("units-gk.view.json"), g8), "G8 root");
    }

    private static void assertRefused(Consumer<Map<String, Object>> mutate, String message) throws Exception {
        var view = read("units-gk.view.json");
        mutate.accept(view);
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(view, "mutated")).hasMessageContaining(message);
    }

    private static void assertFamilyRefused(Consumer<Map<String, Object>> mutate, String message) throws Exception {
        var gk = read("units-gk.view.json");
        var lk = read("units-lk.view.json");
        mutate.accept(lk);
        assertThatThrownBy(() -> CompositionViewUnits.validateFamily(List.of(gk, lk), "family")).hasMessageContaining(message);
    }

    @SuppressWarnings("unchecked")
    static Map<String, Object> node(Map<String, Object> view, String id) {
        List<List<Map<String, Object>>> pending = new ArrayList<>(List.of((List<Map<String, Object>>) view.get("rootNodes")));
        while (!pending.isEmpty()) {
            for (Map<String, Object> node : pending.removeLast()) {
                if (id.equals(node.get("id"))) return node;
                if (node.get("children") instanceof List<?>) pending.add((List<Map<String, Object>>) node.get("children"));
            }
        }
        throw new AssertionError("no node " + id);
    }

    @SuppressWarnings("unchecked")
    static List<Map<String, Object>> children(Map<String, Object> node) {
        return (List<Map<String, Object>>) node.get("children");
    }

    @SuppressWarnings("unchecked")
    private static void stripDeclarations(Object nodes) {
        for (Map<String, Object> node : (List<Map<String, Object>>) nodes) {
            node.remove("learningUnit");
            if (node.get("children") instanceof List<?> list) stripDeclarations(list);
        }
    }
}
