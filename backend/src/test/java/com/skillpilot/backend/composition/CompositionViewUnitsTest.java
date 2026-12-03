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

/**
 * Learning units of composition views: since 3 December 2026 every section with a regular target below it is a unit, in
 * every format, and a declaration (1.4) only adds authored facts. The source reading, the load checks (level 1 refuses,
 * rules 2 and 4 are findings) and the family rule, on the shared fixture.
 */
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

    /** The orientation goals of the fixture's subject. */
    static Set<String> orientationGoals() throws Exception {
        return orientationGoals("subject.json");
    }

    /** The orientation goals of one catalog of the fixture (a case names its own in {@code subject}). */
    @SuppressWarnings("unchecked")
    static Set<String> orientationGoals(String subject) throws Exception {
        Set<String> result = new java.util.HashSet<>();
        for (Map<String, Object> goal : (List<Map<String, Object>>) read(subject).get("goals")) {
            if ("orientation".equals(goal.get("semanticKind"))) result.add((String) goal.get("id"));
        }
        return result;
    }

    @Test
    @SuppressWarnings("unchecked")
    void eachViewAndStoredChoiceReadsTheUnitsOfTheSharedFixture() throws Exception {
        int checked = 0;
        for (Map<String, Object> fixture : (List<Map<String, Object>>) expected().get("cases")) {
            List<String> files = (List<String>) fixture.get("views");
            if (files.size() != 1) continue;
            Set<String> orientation = orientationGoals((String) fixture.getOrDefault("subject", expected().get("subject")));
            for (String key : (List<String>) fixture.get("selections")) {
                Map<String, Object> view = CompositionViewExtensions.select(read(files.getFirst()), selection(key)).view();
                var units = CompositionViewUnits.units(view);
                List<Map<String, Object>> expectedUnits = (List<Map<String, Object>>) fixture.get("units");
                assertUnits(fixture.get("id") + " " + key, view, units, expectedUnits, orientation);
                assertThat(view.get(CompositionViewUnits.COVERAGE)).as(at(fixture, key)).isEqualTo(fixture.get("statedCoverage"));
                assertThat(CompositionViewUnits.derivedCoverage(view, null)).as(at(fixture, key)).isEqualTo(fixture.get("learningUnitCoverage"));
                // Rule 2 is measured: the backend's opening findings are the validators' opening findings.
                var findings = CompositionViewUnits.validateSource(view, at(fixture, key), null, orientation::contains);
                assertThat(findings).as(at(fixture, key)).allMatch(finding -> finding.level() == 3
                        && CompositionViewUnits.RULE_OPENING.equals(finding.rule()));
                assertThat(findings).extracting(CompositionViewUnits.Finding::unit).as(at(fixture, key)).containsExactlyInAnyOrderElementsOf(
                        ((List<Map<String, Object>>) fixture.get("findings")).stream().filter(finding -> "opening".equals(finding.get("rule")))
                                .map(finding -> (String) finding.get("unitId")).toList());
                // The runtime keeps reading the declared nodes only, each one also a unit of the rule.
                assertThat(CompositionViewUnits.declaredUnits(view)).extracting(CompositionViewUnits.Unit::nodeId)
                        .containsExactlyElementsOf(expectedUnits.stream().filter(unit -> Boolean.TRUE.equals(unit.get("declared")))
                                .map(unit -> (String) unit.get("id")).toList());
                checked++;
            }
        }
        // Three single views of the first family, the Sek I view, and the two unwrapped roots (3 December 2026).
        assertThat(checked).isEqualTo(15);
        assertThat(CompositionViewUnits.validateFamily(List.of(read("units-gk.view.json"), read("units-lk.view.json")), "fixture"))
                .isEqualTo(expected().get("familyFindings"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void theSwappedPairIsServedInTheBackendsMergeOrderAsTheFixtureExpects(@org.junit.jupiter.api.io.TempDir Path directory)
            throws Exception {
        Map<String, Object> fixture = ((List<Map<String, Object>>) expected().get("cases")).stream()
                .filter(item -> "swap-gk+swap-lk:absent+basis+maximum".equals(item.get("id"))).findFirst().orElseThrow();
        List<String> files = (List<String>) fixture.get("views");
        Set<String> orientation = orientationGoals((String) fixture.getOrDefault("subject", expected().get("subject")));
        List<Map<String, Object>> sources = new ArrayList<>();
        for (String file : files) sources.add(read(file));
        // The fixture lists its views in the backend's merge order, the Leistungskurs first (builder A, 3 December 2026).
        assertThat(sources).extracting(source -> ((Map<String, Object>) source.get("scope")).get("courseProfile"))
                .containsExactly("LK", "GK");
        // A learner's combined request, as the service serves it (CompositionViewService.matchCourseProfileScope ranks
        // the Leistungskurs first): both views load, the merged view is served, and its units are the fixture's,
        // ganzes > b > a, for every stored choice.
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        for (String file : files) java.nio.file.Files.copy(FIXTURE.resolve(file), views.resolve(file));
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
        var served = service.findLearnerScopeView((String) sources.getFirst().get("landscapeId"),
                Map.of("schoolForm", "Gymnasium", "jurisdiction", "DE-HB", "stage", "SekII", "courseProfile", "GK+LK"));
        assertThat(served.get("viewId")).isEqualTo("merged:units-swap-lk+units-swap-gk");
        List<Map<String, Object>> expectedUnits = (List<Map<String, Object>>) fixture.get("units");
        assertThat(expectedUnits).extracting(unit -> unit.get("id")).containsExactly("ganzes", "b", "a");
        for (String key : (List<String>) fixture.get("selections")) {
            var selected = service.selectExtensionsForLearnerScope(served, selection(key)).view();
            assertUnits(at(fixture, key), selected, CompositionViewUnits.units(selected), expectedUnits, orientation);
            assertThat(CompositionViewUnits.derivedCoverage(selected, null)).as(at(fixture, key)).isEqualTo(fixture.get("learningUnitCoverage"));
            // A reader that merges in the fixture's list order builds the same tree.
            List<List<Map<String, Object>>> roots = sources.stream().map(source -> (List<Map<String, Object>>)
                    CompositionViewExtensions.select(source, selection(key)).view().get("rootNodes")).toList();
            Map<String, Object> listOrder = Map.of("viewId", served.get("viewId"), "rootNodes", CourseProfileCompositionViewMerger.mergeSources(roots));
            assertUnits(at(fixture, key) + " list order", listOrder, CompositionViewUnits.units(listOrder), expectedUnits, orientation);
        }
        // Each swapped unit is a level 2 finding of the family, merged, measured at load and by the merge-order check.
        // (The validators also report the two single views' disagreement; the backend's rule 4 for single views compares
        // the declared units of a 1.4 family only.)
        List<String> mergedFindings = ((List<Map<String, Object>>) fixture.get("familyFindings")).stream()
                .filter(finding -> Boolean.TRUE.equals(finding.get("merged"))).map(finding -> (String) finding.get("unitId")).toList();
        assertThat(CompositionViewUnits.validateMergedParents(sources, "swap")).allMatch(finding -> finding.level() == 2
                        && CompositionViewUnits.RULE_FAMILY.equals(finding.rule()))
                .extracting(CompositionViewUnits.Finding::unit).containsExactlyInAnyOrderElementsOf(mergedFindings);
        assertThat(service.unitFindings().values()).flatMap(list -> list)
                .filteredOn(finding -> finding.location().contains("merged"))
                .allMatch(finding -> finding.level() == 2 && finding.detail().contains("(merged: the parent of the first view applies)"))
                .extracting(CompositionViewUnits.Finding::unit).containsExactlyInAnyOrderElementsOf(mergedFindings);
    }

    @SuppressWarnings("unchecked")
    static void assertUnits(String at, Map<String, Object> view, List<CompositionViewUnits.Unit> units,
            List<Map<String, Object>> expectedUnits, Set<String> orientation) {
        assertThat(units).as(at).extracting(CompositionViewUnits.Unit::nodeId)
                .containsExactlyElementsOf(expectedUnits.stream().map(unit -> (String) unit.get("id")).toList());
        for (int index = 0; index < units.size(); index++) {
            var unit = units.get(index);
            var want = expectedUnits.get(index);
            String here = at + " " + unit.nodeId();
            assertThat(unit.label()).as(here).isEqualTo(want.get("label"));
            assertThat(unit.labelEn()).as(here).isEqualTo(want.get("labelEn"));
            assertThat(unit.declared()).as(here).isEqualTo(want.get("declared"));
            assertThat(unit.parentNodeId()).as(here).isEqualTo(want.get("parentUnitId"));
            assertThat(unit.order()).as(here).isEqualTo(want.get("order"));
            assertThat(unit.after()).as(here).containsExactlyInAnyOrderElementsOf((List<String>) want.get("after"));
            assertThat(unit.openingGoalId(orientation::contains)).as(here).isEqualTo(want.get("openingGoalId"));
            assertThat(unit.preparationGoalIds()).as(here).containsExactlyInAnyOrderElementsOf((List<String>) want.get("preparationGoalIds"));
            // The fixture's subject is atomic throughout: the named targets are the own goals.
            assertThat(unit.targetGoalIds()).as(here).containsExactlyInAnyOrderElementsOf((List<String>) want.get("ownGoalIds"));
            assertThat(unit.childUnitIds()).as(here).containsExactlyElementsOf(expectedUnits.stream()
                    .filter(child -> unit.nodeId().equals(child.get("parentUnitId"))).map(child -> (String) child.get("id")).toList());
            // The backend's focus of every unit, the unwrapped root included, stays the structure reference; the
            // fixture's focusGoalId is the goal the Cockpit's runtime presents the unwrapped root under.
            assertThat(unit.focusId()).isEqualTo("composition:" + view.get("viewId") + ":structure:" + unit.nodeId());
        }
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
        assertRefused(view -> view.put(CompositionViewUnits.COVERAGE, "some"), "\"partial\" or \"complete\"");
        // The coverage is derived: a missing statement is computed, a stated "complete" is checked against it.
        var unstated = read("units-gk.view.json");
        unstated.remove(CompositionViewUnits.COVERAGE);
        assertThat(CompositionViewUnits.validateSource(unstated, "unstated")).isEmpty();
        assertThat(CompositionViewUnits.derivedCoverage(unstated, null)).isEqualTo("complete");
        assertRefused(view -> {
            view.put(CompositionViewUnits.COVERAGE, "complete");
            ((List<Map<String, Object>>) view.get("rootNodes")).add(new LinkedHashMap<>(Map.of("kind", "goalEntry", "goalId", "x-outside")));
        }, "complete coverage");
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
        // Rule 3: a goal named as a target under two units, here an undeclared section and a declared node.
        assertRefused(view -> children(node(view, "kraft")).add(new LinkedHashMap<>(Map.of("kind", "goalEntry",
                "goalId", children(node(view, "bewegung-groessen")).getFirst().get("goalId")))), "(one place)");
        // A lower format refuses it as well: every section is a unit.
        var sek1 = read("units-sek1.view.json");
        children(node(sek1, "rechnen")).add(new LinkedHashMap<>(Map.of("kind", "goalEntry", "goalId",
                children(node(sek1, "messen")).getFirst().get("goalId"))));
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(sek1, "1.2")).hasMessageContaining("(one place)");
        // A target under a unit and outside every unit is measured, not refused (level 2).
        var outside = read("units-sek1.view.json");
        ((List<Map<String, Object>>) outside.get("rootNodes")).add(new LinkedHashMap<>(Map.of("kind", "goalEntry", "goalId",
                children(node(outside, "messen")).getFirst().get("goalId"))));
        assertThat(CompositionViewUnits.validateSource(outside, "outside")).singleElement()
                .satisfies(finding -> assertThat(finding.level()).isEqualTo(2))
                .satisfies(finding -> assertThat(finding.rule()).isEqualTo(CompositionViewUnits.RULE_ONE_PLACE));
        assertThat(CompositionViewUnits.derivedCoverage(outside, null)).isEqualTo("complete");
    }

    @Test
    @SuppressWarnings("unchecked")
    void theFamilyMeasuresDisagreementOnSharedNodesAndFormats() throws Exception {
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
        }, "stand in a different order " + KEEPS_FIRST);
        assertFamilyRefused(lk -> {
            lk.put("viewFormatVersion", "1.2");
            lk.remove(CompositionViewUnits.COVERAGE);
        }, "carries format 1.4");
        // A view that is not merged with the other may leave shared nodes undeclared (a G8 stand-in).
        var gk = read("units-gk.view.json");
        var other = read("units-lk.view.json");
        ((Map<String, Object>) other.get("scope")).put("durationModel", "G8");
        for (String id : List.of("mechanik", "bewegung", "kraft")) node(other, id).remove("learningUnit");
        assertThat(CompositionViewUnits.validateFamily(List.of(gk, other), "not merged")).isEmpty();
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
            assertUnits("merged " + key, view, CompositionViewUnits.units(view), (List<Map<String, Object>>) mergedCase.get("units"),
                    orientationGoals());
            assertThat(CompositionViewUnits.derivedCoverage(view, null)).isEqualTo(mergedCase.get("learningUnitCoverage"));
            assertThat(String.valueOf(view)).doesNotContain(":placement-");
        }

        assertThat(service.unitFindings()).isEmpty();

        // A family whose views disagree on a shared unit loads (3 December 2026): the disagreement is a finding of rule 4.
        var lk = read("units-lk.view.json");
        node(lk, "bewegung").put("labelEn", "Movement");
        JSON.writeValue(views.resolve("units-lk.view.json").toFile(), lk);
        var measured = new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
        assertThat(measured.findLearnerScopeView(landscape, Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK")))
                .isNotNull();
        assertThat(measured.unitFindings().values()).flatMap(list -> list).singleElement().satisfies(finding -> {
            assertThat(finding.rule()).isEqualTo(CompositionViewUnits.RULE_FAMILY);
            assertThat(finding.detail()).contains("unit bewegung differs");
        });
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
        assertThat(unit(subtree, "bewegung").firstChildGoalId()).isEqualTo(goals.get("O2"));
        // A preparation before the opening leaves no candidate.
        var preparationFirst = read("units-gk.view.json");
        var bewegung = children(node(preparationFirst, "bewegung"));
        var preparation = bewegung.stream().filter(child -> "prerequisiteOnly".equals(child.get("projectionRole"))).findFirst().orElseThrow();
        bewegung.remove(preparation);
        bewegung.addFirst(preparation);
        assertThat(unit(preparationFirst, "bewegung").firstChildGoalId()).isNull();
        // A canonical subtree in Kraft whose atoms include G1 of Bewegung: the expanded ownership finds the second place.
        var hidden = read("units-gk.view.json");
        children(node(hidden, "kraft")).add(new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", "cluster-x")));
        Map<String, List<String>> contains = Map.of("cluster-x", List.of(goals.get("G1"), goals.get("G3")));
        // (G1 lies in the undeclared section Größen der Bewegung, itself a unit.)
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
    void aGoalAnElectiveExtensionSharesIsNoSecondPlace() throws Exception {
        // Composition view 1.3: the shared goal lies in the base section core and in the extension section-A.
        Map<String, Object> neutral = JSON.readValue(Path.of("../contracts/composition-view/v1.3/examples/extensions/neutral.view.json")
                .toFile(), new com.fasterxml.jackson.core.type.TypeReference<>() {});
        assertThat(CompositionViewUnits.validateSource(neutral, "1.3 example")).isEmpty();
        List<String> duplicates = new ArrayList<>();
        CompositionViewUnits.sectionOwnership(neutral, null, duplicates);
        assertThat(duplicates).isEmpty();
        // Without the extension marker the two sections hold it twice: one place fails.
        ((List<Map<String, Object>>) neutral.get("electionGroups")).clear();
        node(neutral, "section-A").remove("extension");
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(neutral, "no extension")).hasMessageContaining("(one place)");
    }

    @Test
    void aMergedViewDerivesItsCoverageWhereASourceStatesNone(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        for (String file : List.of("units-gk.view.json", "units-lk.view.json")) {
            var view = read(file);
            view.remove(CompositionViewUnits.COVERAGE);
            JSON.writeValue(views.resolve(file).toFile(), view);
        }
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
        var merged = service.findLearnerScopeView((String) read("units-gk.view.json").get("landscapeId"),
                Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK+LK"));
        assertThat(merged.get(CompositionViewUnits.COVERAGE)).isEqualTo(CompositionViewUnits.derivedCoverage(merged, null))
                .isEqualTo("complete");
    }

    /** A 1.2 view of the review's crossed case: {@code whole > outer(goal) > inner(goal)}. */
    private static Map<String, Object> crossedView(String viewId, String profile, String outer, String inner) {
        Map<String, String> goals = Map.of("a", "53f7bc6b-e72e-50dd-8a7d-b71d41914b9d", "b", "b5ece0a4-403d-51b7-bcc3-40d5cde767b4");
        Map<String, Object> innerNode = Map.of("kind", "structure", "id", inner, "label", inner,
                "children", List.of(Map.of("kind", "goalEntry", "goalId", goals.get(inner))));
        Map<String, Object> outerNode = Map.of("kind", "structure", "id", outer, "label", outer,
                "children", List.of(Map.of("kind", "goalEntry", "goalId", goals.get(outer)), innerNode));
        Map<String, Object> view = new LinkedHashMap<>();
        view.put("$schema", "https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json");
        view.put("viewFormatVersion", "1.2");
        view.put("viewId", viewId);
        view.put("landscapeId", "2d02f197-c55d-5e1c-8dd3-f0b471d5883c");
        view.put("language", "de");
        view.put("title", "Kreuzprobe");
        view.put("scope", Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", profile));
        view.put("rootNodes", List.of(Map.of("kind", "structure", "id", "whole", "label", "whole", "children", List.of(outerNode))));
        return view;
    }

    @Test
    @SuppressWarnings("unchecked")
    void crossedSectionsOfTwoCourseProfilesKeepTheParentOfTheFirstViewAndAreAFinding(
            @org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        // The review's case (3 December 2026): the Grundkurs places b under a, the Leistungskurs a under b.
        var gk = crossedView("probe-gk", "GK", "a", "b");
        var lk = crossedView("probe-lk", "LK", "b", "a");
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/kreuzprobe"));
        JSON.writeValue(views.resolve("probe-gk.view.json").toFile(), gk);
        JSON.writeValue(views.resolve("probe-lk.view.json").toFile(), lk);
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
        String landscape = (String) gk.get("landscapeId");
        // No load error and no refused view: both profiles and their merge are served.
        assertThat(service.findLearnerScopeView(landscape, Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK")))
                .isNotNull();
        var merged = service.findLearnerScopeView(landscape,
                Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK+LK"));
        // One parent per unit, that of the first view in the merge order (the Leistungskurs): whole > b > a, a forest.
        var units = CompositionViewUnits.units(merged);
        assertThat(units).extracting(CompositionViewUnits.Unit::nodeId).containsExactly("whole", "b", "a");
        assertThat(units).extracting(CompositionViewUnits.Unit::parentNodeId).containsExactly(null, "whole", "b");
        assertThat(unit(merged, "b").targetGoalIds()).containsExactly("b5ece0a4-403d-51b7-bcc3-40d5cde767b4");
        assertThat(unit(merged, "a").targetGoalIds()).containsExactly("53f7bc6b-e72e-50dd-8a7d-b71d41914b9d");
        for (Object choice : java.util.Arrays.asList(null, List.of(), "maximum")) {
            assertThat(CompositionViewUnits.units(service.selectExtensionsForLearnerScope(merged, choice).view()))
                    .as("choice %s", choice).extracting(CompositionViewUnits.Unit::parentNodeId).containsExactly(null, "whole", "b");
        }
        // Each unit whose parent differs is a level 2 finding (family, merged), measured at load.
        assertThat(service.unitFindings().values()).flatMap(list -> list)
                .filteredOn(finding -> finding.location().contains("merged"))
                .allSatisfy(finding -> {
                    assertThat(finding.level()).isEqualTo(2);
                    assertThat(finding.rule()).isEqualTo(CompositionViewUnits.RULE_FAMILY);
                    assertThat(finding.detail()).contains("(merged: the parent of the first view applies)");
                })
                .extracting(CompositionViewUnits.Finding::unit).containsExactlyInAnyOrder("a", "b");
        // The merge order decides: with the Grundkurs first its parents apply.
        var gkFirst = CourseProfileCompositionViewMerger.mergeSources(List.of(
                (List<Map<String, Object>>) gk.get("rootNodes"), (List<Map<String, Object>>) lk.get("rootNodes")));
        assertThat(CompositionViewUnits.units(Map.of("viewId", "gk-first", "rootNodes", gkFirst)))
                .extracting(CompositionViewUnits.Unit::parentNodeId).containsExactly(null, "whole", "a");
        assertThat(CompositionViewUnits.validateMergedParents(List.of(gk, lk), "gk first"))
                .extracting(CompositionViewUnits.Finding::detail)
                .containsExactlyInAnyOrder("unit a lies under whole in probe-gk and under b in probe-lk (merged: the parent of the first view applies)",
                        "unit b lies under a in probe-gk and under whole in probe-lk (merged: the parent of the first view applies)");
    }

    private static final String PROBE_LANDSCAPE = "2d02f197-c55d-5e1c-8dd3-f0b471d5883c";
    private static final String PROBE_A = "53f7bc6b-e72e-50dd-8a7d-b71d41914b9d", PROBE_B = "b5ece0a4-403d-51b7-bcc3-40d5cde767b4";

    /** A probe view of the review's cases (3 December 2026), built here: format 1.2, or 1.4 when it declares a unit. */
    private static Map<String, Object> probeView(String profile, boolean declared, Map<String, Object> root) {
        Map<String, Object> view = new LinkedHashMap<>();
        view.put("$schema", declared ? CompositionViewUnits.SCHEMA
                : "https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json");
        view.put("viewFormatVersion", declared ? CompositionViewUnits.VERSION : "1.2");
        view.put("viewId", "probe-" + profile.toLowerCase(java.util.Locale.ROOT));
        view.put("landscapeId", PROBE_LANDSCAPE);
        view.put("language", "de");
        view.put("title", "Probe");
        view.put("scope", Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", profile));
        if (declared) view.put("electionGroups", List.of());
        view.put("rootNodes", List.of(root));
        return view;
    }

    /** A section with the given children; with {@code declared} the review's declaration, then {@code changes} (null removes). */
    @SafeVarargs
    private static Map<String, Object> probeSection(String id, boolean declared, Map<String, Object> changes, Map<String, Object>... children) {
        Map<String, Object> node = new LinkedHashMap<>(Map.of("kind", "structure", "id", id, "label", id, "children", List.of(children)));
        if (declared) {
            node.put("labelEn", "Same label");
            node.put("learningUnit", Map.of("promise", "gleich", "promiseEn", "same", "revision", "2026-12-01-v1"));
        }
        changes.forEach((key, value) -> { if (value == null) node.remove(key); else node.put(key, value); });
        return node;
    }

    private static Map<String, Object> probeGoal(String goalId) {
        return Map.of("kind", "goalEntry", "goalId", goalId);
    }

    private static com.skillpilot.backend.service.CompositionViewService probeService(Path directory, Map<String, Object>... views)
            throws Exception {
        Path folder = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/witness"));
        for (Map<String, Object> view : views) JSON.writeValue(folder.resolve(view.get("viewId") + ".view.json").toFile(), view);
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        return new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
    }

    private static Map<String, String> probeScope(String profile) {
        return Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", profile);
    }

    @Test
    @SuppressWarnings("unchecked")
    void aStructureIdUsedTwiceInOneViewIsALoadError(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        // The review's cases (3 December 2026): a section nested in itself, and one section ID at two places of one view.
        // Level 1, like a target under two units: the single-view reader refuses the view, as the merger refuses a merged tree.
        Map<String, Map<String, Object>> cases = new LinkedHashMap<>();
        cases.put("a", probeSection("whole", false, Map.of(), probeSection("a", false, Map.of(), probeGoal(PROBE_A),
                probeSection("a", false, Map.of(), probeGoal(PROBE_B)))));
        cases.put("unit", probeSection("whole", false, Map.of(), probeSection("p", false, Map.of(), probeSection("unit", false, Map.of(),
                probeGoal(PROBE_A))), probeSection("q", false, Map.of(), probeSection("unit", false, Map.of(), probeGoal(PROBE_B)))));
        for (var entry : cases.entrySet()) {
            var view = probeView("GK", false, entry.getValue());
            assertThatThrownBy(() -> CompositionViewUnits.validateSource(view, "probe"))
                    .hasMessageContaining("duplicate composition structure ID in one view: " + entry.getKey());
            var service = probeService(directory.resolve(entry.getKey()), view);
            assertThatThrownBy(() -> service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK")))
                    .isInstanceOf(IllegalStateException.class)
                    .hasMessageContaining("duplicate composition structure ID in one view: " + entry.getKey()
                            + " (a section nested in itself or placed twice)")
                    .hasMessageContaining("probe-gk.view.json");
        }
        // The same ID in two views is no repetition: each view loads, and their merge keeps one section.
        var service = probeService(directory.resolve("two-views"), probeView("GK", false, probeSection("whole", false, Map.of(),
                probeSection("a", false, Map.of(), probeGoal(PROBE_A)))), probeView("LK", false, probeSection("whole", false, Map.of(),
                probeSection("a", false, Map.of(), probeGoal(PROBE_B)))));
        assertThat(CompositionViewUnits.units(service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK+LK"))))
                .extracting(CompositionViewUnits.Unit::nodeId).containsExactly("whole", "a");
    }

    @Test
    void twoMergedProfilesThatStateADeclaredUnitDifferentlyLoadWithTheValuesOfTheFirst(@org.junit.jupiter.api.io.TempDir Path directory)
            throws Exception {
        // The review's cases (3 December 2026): the Leistungskurs states a text or fact of the shared unit differently. A
        // level 2 difference leaves the merged view loadable; the profile merged first (the Leistungskurs) keeps its values.
        Map<String, Map<String, Object>> differences = new LinkedHashMap<>();
        differences.put("promiseEn", Map.of("learningUnit", Map.of("promise", "gleich", "promiseEn", "different", "revision", "2026-12-01-v1")));
        differences.put("labelEn", Map.of("labelEn", "Different label"));
        differences.put("label", Map.of("label", "Andere Einheit"));
        differences.put("revision", Map.of("learningUnit", Map.of("promise", "anders", "promiseEn", "same", "revision", "2026-12-02-v2")));
        for (var difference : differences.entrySet()) {
            var gk = probeView("GK", true, probeSection("unit", true, Map.of(), probeGoal(PROBE_B), probeGoal(PROBE_A)));
            var lk = probeView("LK", true, probeSection("unit", true, difference.getValue(), probeGoal(PROBE_B), probeGoal(PROBE_A)));
            var service = probeService(directory.resolve(difference.getKey()), gk, lk);
            var merged = service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK+LK"));
            assertThat(merged.get("viewId")).isEqualTo("merged:probe-lk+probe-gk");
            var expected = unit(lk, "unit");
            for (Object choice : java.util.Arrays.asList(null, List.of(), "maximum")) {
                var served = unit(service.selectExtensionsForLearnerScope(merged, choice).view(), "unit");
                assertThat(List.of(served.label(), served.labelEn(), served.declaration())).as("%s, choice %s", difference.getKey(), choice)
                        .isEqualTo(List.of(expected.label(), expected.labelEn(), expected.declaration()));
                assertThat(served.targetGoalIds()).containsExactly(PROBE_B, PROBE_A);
            }
            // The difference stays visible as one level 2 finding (family, merged).
            assertThat(service.unitFindings().values()).as(difference.getKey()).flatMap(list -> list).singleElement().satisfies(finding -> {
                assertThat(finding.level()).isEqualTo(2);
                assertThat(finding.rule()).isEqualTo(CompositionViewUnits.RULE_FAMILY);
                assertThat(finding.unit()).isEqualTo("unit");
                assertThat(finding.detail()).isEqualTo("unit unit differs in its declaration, labels, parent, opening or order "
                        + KEEPS_FIRST);
            });
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void aUnitThatOnlyOneMergedProfileDeclaresIsDeclaredInTheMergedTree(@org.junit.jupiter.api.io.TempDir Path directory)
            throws Exception {
        for (String declaring : List.of("GK", "LK")) {
            Map<String, Object> undeclared = new LinkedHashMap<>();
            undeclared.put("labelEn", null);
            undeclared.put("learningUnit", null);
            var gk = probeView("GK", true, probeSection("unit", true, "GK".equals(declaring) ? Map.of() : undeclared, probeGoal(PROBE_A)));
            var lk = probeView("LK", true, probeSection("unit", true, "LK".equals(declaring) ? Map.of() : undeclared, probeGoal(PROBE_A),
                    probeGoal(PROBE_B)));
            var service = probeService(directory.resolve(declaring), gk, lk);
            var merged = service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK+LK"));
            // One section, declared with the declaration of the view that states it, holding the targets of both.
            assertThat((List<Map<String, Object>>) merged.get("rootNodes")).singleElement().satisfies(root -> {
                assertThat(root.get("id")).isEqualTo("unit");
                assertThat(root.get("learningUnit")).as(declaring)
                        .isEqualTo(Map.of("promise", "gleich", "promiseEn", "same", "revision", "2026-12-01-v1"));
                assertThat(root.get("labelEn")).isEqualTo("Same label");
            });
            assertThat(CompositionViewUnits.declaredUnits(merged)).extracting(CompositionViewUnits.Unit::nodeId).containsExactly("unit");
            assertThat(unit(merged, "unit").targetGoalIds()).containsExactly(PROBE_A, PROBE_B);
            // Both level 2 findings (family, merged): the declaration, and the shared goal that only one view gives a unit.
            assertThat(service.unitFindings().values()).flatMap(list -> list).allSatisfy(finding -> assertThat(finding.level()).isEqualTo(2))
                    .extracting(CompositionViewUnits.Finding::detail).containsExactlyInAnyOrder(
                            "node unit is declared in one of two views merged for one learner (family, merged: the merged tree declares it)",
                            "goal " + PROBE_A + " belongs to " + ("GK".equals(declaring) ? "unit unit and to no unit" : "no unit and to unit unit")
                                    + " (family, merged)");
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void theOrderOfTwoDeclaredUnitsInTwoMergedProfilesIsThatOfTheFirst(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        // The Leistungskurs orders b after a, the Grundkurs a after b: a proven unit conflict, measured as a level 2
        // finding for both units, and the merged tree keeps the order of the Leistungskurs instead of refusing a cycle.
        var a = probeSection("a", true, Map.of(), probeGoal(PROBE_A));
        var b = probeSection("b", true, Map.of(), probeGoal(PROBE_B));
        var lk = probeView("LK", true, probeSection("whole", false, order(pair("b", "a")), a, b));
        var gk = probeView("GK", true, probeSection("whole", false, order(pair("a", "b")), a, b));
        var service = probeService(directory.resolve("declared"), gk, lk);
        var merged = service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK+LK"));
        assertThat(node(merged, "whole").get("childOrder")).isEqualTo(order(pair("b", "a")).get("childOrder"));
        assertThat(CompositionViewUnits.declaredUnits(merged)).extracting(CompositionViewUnits.Unit::nodeId).containsExactly("a", "b");
        assertThat(unit(merged, "b").after()).containsExactly("a");
        assertThat(service.unitFindings().values()).flatMap(list -> list)
                .allSatisfy(finding -> assertThat(finding.level()).isEqualTo(2))
                .extracting(CompositionViewUnits.Finding::unit, CompositionViewUnits.Finding::detail)
                .containsExactlyInAnyOrder(
                        org.assertj.core.groups.Tuple.tuple("a", "unit a differs in its declaration, labels, parent, opening or order " + KEEPS_FIRST),
                        org.assertj.core.groups.Tuple.tuple("b", "unit b differs in its declaration, labels, parent, opening or order " + KEEPS_FIRST));
    }

    @Test
    void anOrderConflictThatTheFamilyRuleDoesNotProveStillRefusesTheMergedView(@org.junit.jupiter.api.io.TempDir Path directory)
            throws Exception {
        // The review's cases (3 December 2026): the profiles order only the undeclared sections x and y against each other.
        // That is no finding, so the merged view is refused as before, whatever a third sibling declares; a tolerated
        // difference and a measured finding are one set.
        var x = probeSection("x", false, Map.of(), probeGoal(PROBE_A));
        var y = probeSection("y", false, Map.of(), probeGoal(PROBE_B));
        var z = probeSection("z", true, Map.of(), probeGoal("c082072b-eff9-555b-8e82-f8ae49b64669"));
        Map<String, List<Map<String, Object>>> siblings = new LinkedHashMap<>();
        siblings.put("undeclared", List.of(x, y));
        siblings.put("declared-third", List.of(x, y, z));
        for (var entry : siblings.entrySet()) {
            boolean declared = entry.getValue().contains(z);
            var lk = probeView("LK", declared, probeSection("whole", false, order(pair("y", "x")), entry.getValue().toArray(Map[]::new)));
            var gk = probeView("GK", declared, probeSection("whole", false, order(pair("x", "y")), entry.getValue().toArray(Map[]::new)));
            var service = probeService(directory.resolve(entry.getKey()), gk, lk);
            assertThat(service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK"))).as(entry.getKey()).isNotNull();
            assertThat(service.unitFindings()).as(entry.getKey()).isEmpty();
            assertThatThrownBy(() -> service.selectExtensionsForLearnerScope(
                    service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK+LK")), null))
                    .as(entry.getKey()).hasMessageContaining("Conflicting cyclic composition childOrder");
        }
        // An order conflict between a declared unit and an undeclared section is a finding for the unit, but no proven
        // conflict of two units: it refuses the merged view as well, and an implicit sibling order beside an explicit one too.
        var a = probeSection("a", true, Map.of(), probeGoal(PROBE_A));
        var u = probeSection("u", false, Map.of(), probeGoal(PROBE_B));
        Map<String, Map<String, Object>> gkOrders = new LinkedHashMap<>();
        gkOrders.put("mixed", order(pair("a", "u")));
        gkOrders.put("implicit", Map.of());
        for (var gkOrder : gkOrders.entrySet()) {
            var lk = probeView("LK", true, probeSection("whole", false, order(pair("u", "a")), a, u));
            var gk = probeView("GK", true, probeSection("whole", false, gkOrder.getValue(), "implicit".equals(gkOrder.getKey()) ? u : a,
                    "implicit".equals(gkOrder.getKey()) ? a : u));
            var service = probeService(directory.resolve(gkOrder.getKey()), gk, lk);
            assertThat(service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("LK"))).isNotNull();
            assertThatThrownBy(() -> service.selectExtensionsForLearnerScope(
                    service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK+LK")), null))
                    .as(gkOrder.getKey()).hasMessageContaining("composition childOrder");
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    void aDeclaredUnitKeepsTheTitleOfTheFirstProfileWhileOrdinarySectionsCombineTheirTitles(
            @org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        // The review's cases (3 December 2026): titles with course-profile tokens, and two ordinary titles on an ID with a
        // profile token. A declared unit keeps the Leistungskurs title, as its finding says; an undeclared section keeps the
        // combined title it has always had.
        Map<String, List<String>> cases = new LinkedHashMap<>();
        // id, Grundkurs title, Leistungskurs title, combined title of an undeclared section
        cases.put("tokens", List.of("mechanik", "Mechanik GK", "Mechanik LK", "Mechanik GK + LK"));
        cases.put("divergent", List.of("unit-lk", "Erstes", "Zweites", "GK + LK: Erstes / Zweites"));
        for (var entry : cases.entrySet()) {
            List<String> values = entry.getValue();
            for (boolean declared : List.of(true, false)) {
                var gk = probeView("GK", declared, probeSection(values.get(0), declared, Map.of("label", values.get(1)),
                        probeGoal(PROBE_B), probeGoal(PROBE_A)));
                var lk = probeView("LK", declared, probeSection(values.get(0), declared, Map.of("label", values.get(2)),
                        probeGoal(PROBE_B), probeGoal(PROBE_A)));
                var service = probeService(directory.resolve(entry.getKey() + "-" + declared), gk, lk);
                var merged = service.selectExtensionsForLearnerScope(service.findLearnerScopeView(PROBE_LANDSCAPE, probeScope("GK+LK")),
                        null).view();
                assertThat(((List<Map<String, Object>>) merged.get("rootNodes")).getFirst().get("label")).as("%s, declared %s",
                        entry.getKey(), declared).isEqualTo(declared ? values.get(2) : values.get(3));
                if (declared) {
                    assertThat(service.unitFindings().values()).flatMap(list -> list).singleElement().satisfies(finding ->
                            assertThat(finding.detail()).isEqualTo("unit " + values.get(0)
                                    + " differs in its declaration, labels, parent, opening or order " + KEEPS_FIRST));
                } else {
                    assertThat(service.unitFindings()).isEmpty();
                }
            }
        }
    }

    private static final String KEEPS_FIRST = "(family, merged: the merged tree keeps those of the view merged first; an order"
            + " conflict with an undeclared section or an implicit sibling order refuses it)";

    private static Map<String, Object> pair(String unit, String after) {
        return Map.of("unit", unit, "after", after);
    }

    @SafeVarargs
    private static Map<String, Object> order(Map<String, Object>... pairs) {
        return Map.of("childOrder", Map.of("after", List.of(pairs)));
    }

    @Test
    @SuppressWarnings("unchecked")
    void theRootStructureIsAUnitOfItsOwnAndItsOpeningIsItsFirstAuthoredChild() throws Exception {
        // Coordinator decision of 3 December 2026: the single root structure is a unit when it holds a regular target,
        // found from the structure itself; its opening follows the rule of every unit.
        Set<String> orientation = orientationGoals();
        var sample = read("units-sek1.view.json");
        // The goals of the review's reproduction: the sample's first child (an orientation goal) and the first goal of its
        // second child.
        var sampleRoot = ((List<Map<String, Object>>) sample.get("rootNodes")).getFirst();
        String opening = (String) children(sampleRoot).getFirst().get("goalId");
        String other = (String) children(children(sampleRoot).get(1)).getFirst().get("goalId");
        assertThat(orientation).contains(opening).doesNotContain(other);
        Map<String, Object> preparation = new LinkedHashMap<>(Map.of("kind", "goalEntry", "goalId", other,
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true));
        Map<String, Object> target = Map.of("kind", "goalEntry", "goalId", opening);
        java.util.function.Function<List<Map<String, Object>>, Map<String, Object>> rooted = children -> Map.of(
                "viewFormatVersion", "1.2", "viewId", "root-probe",
                "rootNodes", List.of(Map.of("kind", "structure", "id", "r", "label", "root", "children", children)));
        // Root [orientation goal]: one unit, opened by it.
        var plain = CompositionViewUnits.units(rooted.apply(List.of(target)));
        assertThat(plain).extracting(CompositionViewUnits.Unit::nodeId).containsExactly("r");
        assertThat(plain.getFirst().openingGoalId(orientation::contains)).isEqualTo(opening);
        // Root [section holding only a preparation, orientation goal]: exactly one unit, the root, owning the goal; the
        // preparation section is no unit, and the root's first authored child is that section, not a goal.
        var withSection = rooted.apply(List.of(
                Map.of("kind", "structure", "id", "empty", "label", "empty", "children", List.of(preparation)), target));
        var sectionFirst = CompositionViewUnits.units(withSection);
        assertThat(sectionFirst).extracting(CompositionViewUnits.Unit::nodeId).containsExactly("r");
        assertThat(sectionFirst.getFirst().targetGoalIds()).containsExactly(opening);
        assertThat(sectionFirst.getFirst().firstChildGoalId()).isNull();
        var owners = new java.util.HashMap<String, String>();
        CompositionViewUnits.sectionOwnership(withSection, null, new ArrayList<>()).forEach((goal, owner) -> owners.put(goal, owner.owner()));
        assertThat(owners).containsEntry(opening, "r");
        // Root [preparation entry, orientation goal]: a unit without an opening (a level 3 finding where orientation is known).
        var preparationFirst = CompositionViewUnits.units(rooted.apply(List.of(preparation, target)));
        assertThat(preparationFirst).extracting(CompositionViewUnits.Unit::nodeId).containsExactly("r");
        assertThat(preparationFirst.getFirst().openingGoalId(orientation::contains)).isNull();
    }

    @Test
    @SuppressWarnings("unchecked")
    void anExtensionWrapperAroundADeclaredUnitIsMeasuredAtLoadAndRefusedInTheMergedTree(@org.junit.jupiter.api.io.TempDir Path directory)
            throws Exception {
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
        assertThat(CompositionViewUnits.validateFamily(List.of(gk, lk), "wrapper"))
                .anySatisfy(finding -> assertThat(finding.detail()).contains("lies under"));
        // The views load since 3 December 2026 and rule 4 is a finding; the merge itself still refuses a tree with two
        // Mechanik (one structure ID twice) for every stored choice, so no learner receives one.
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        JSON.writeValue(views.resolve("units-gk.view.json").toFile(), gk);
        JSON.writeValue(views.resolve("units-lk.view.json").toFile(), lk);
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        String landscape = (String) gk.get("landscapeId");
        for (Object choice : java.util.Arrays.asList(null, List.of(), "maximum")) {
            var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON);
            assertThat(service.findLearnerScopeView(landscape, Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK")))
                    .isNotNull();
            assertThat(service.unitFindings().values()).flatMap(list -> list)
                    .anySatisfy(finding -> assertThat(finding.detail()).contains("lies under"));
            assertThatThrownBy(() -> service.selectExtensionsForLearnerScope(service.findLearnerScopeView(landscape,
                    Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK+LK")), choice))
                    .as("choice %s", choice).hasMessageContaining("Duplicate global composition structure ID after merge: mechanik");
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
        assertThat(CompositionViewUnits.validateFamily(List.of(gk, lk), "elective"))
                .anySatisfy(finding -> assertThat(finding.detail()).contains("merged base"));
        // The merge itself refuses it as well, instead of letting the Grundkurs-only goal enter the base.
        assertThatThrownBy(() -> CourseProfileCompositionViewMerger.mergeExtensionViews(
                List.of((List<Map<String, Object>>) gk.get("rootNodes"), (List<Map<String, Object>>) lk.get("rootNodes")), null))
                .hasMessageContaining("lacks");
    }

    @Test
    @SuppressWarnings("unchecked")
    void ruleTwoIsMeasuredAtLoadWhereTheOrientationGoalsAreKnown(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        Map<String, String> goals = (Map<String, String>) expected().get("goals");
        java.util.function.Predicate<String> orientation = Set.of(goals.get("O1"), goals.get("O2"), goals.get("O3"))::contains;
        assertThat(CompositionViewUnits.validateSource(read("units-gk.view.json"), "fixture", null, orientation))
                .extracting(CompositionViewUnits.Finding::unit).containsExactlyInAnyOrder("bewegung-groessen", "werkstatt");
        var preparationFirst = read("units-gk.view.json");
        var bewegung = children(node(preparationFirst, "bewegung"));
        var preparation = bewegung.stream().filter(child -> "prerequisiteOnly".equals(child.get("projectionRole"))).findFirst().orElseThrow();
        bewegung.remove(preparation);
        bewegung.addFirst(preparation);
        assertThat(CompositionViewUnits.validateSource(preparationFirst, "preparation first", null, orientation))
                .anySatisfy(finding -> {
                    assertThat(finding.unit()).isEqualTo("bewegung");
                    assertThat(finding.detail()).contains("is not its authored first child");
                });
        var noOpening = read("units-gk.view.json");
        children(node(noOpening, "kraft")).removeFirst();
        assertThat(CompositionViewUnits.validateSource(noOpening, "no opening", null, orientation))
                .anySatisfy(finding -> {
                    assertThat(finding.unit()).isEqualTo("kraft");
                    assertThat(finding.detail()).contains("no opening");
                });
        // A service that knows the orientation goals loads such a view and keeps the finding for the report.
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        JSON.writeValue(views.resolve("units-gk.view.json").toFile(), preparationFirst);
        java.nio.file.Files.copy(FIXTURE.resolve("units-lk.view.json"), views.resolve("units-lk.view.json"));
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON, null,
                () -> Set.of(goals.get("O1"), goals.get("O2"), goals.get("O3")));
        assertThat(service.findLearnerScopeView((String) preparationFirst.get("landscapeId"),
                Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK"))).isNotNull();
        assertThat(service.unitFindings().get("units-gk")).anySatisfy(finding -> {
            assertThat(finding.rule()).isEqualTo(CompositionViewUnits.RULE_OPENING);
            assertThat(finding.unit()).isEqualTo("bewegung");
        });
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
        assertThat(CompositionViewUnits.validateFamily(List.of(read("units-gk.view.json"), otherDuration.apply(false)), "stand-in")).isEmpty();
        assertThat(CompositionViewUnits.validateFamily(List.of(read("units-gk.view.json"), otherDuration.apply(true)), "absent"))
                .anySatisfy(finding -> assertThat(finding.detail()).contains("and to no unit"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void aStoredChoiceThatExposesASecondOpeningIsMeasuredAtLoad(@org.junit.jupiter.api.io.TempDir Path directory) throws Exception {
        Map<String, String> goals = (Map<String, String>) expected().get("goals");
        // Bewegung reaches a second orientation goal X through a subtree; only the elective Zusatz keeps X a preparation.
        var gk = read("units-gk.view.json");
        children(node(gk, "bewegung")).add(new LinkedHashMap<>(Map.of("kind", "canonicalSubtree", "goalId", "cluster-x")));
        children(node(gk, "fach")).add(new LinkedHashMap<>(Map.of("kind", "structure", "id", "zusatz", "label", "Zusatz",
                "labelEn", "Addition", "extension", Map.of("id", "zusatz", "groupId", "wahlthemen", "previouslyRegular", true),
                "children", new ArrayList<>(List.of(Map.of("kind", "goalEntry", "goalId", "orientation-x", "projectionRole", "prerequisiteOnly"))))));
        Map<String, List<String>> contains = Map.of("cluster-x", List.of("orientation-x"));
        Set<String> orientationGoals = Set.of(goals.get("O1"), goals.get("O2"), goals.get("O3"), "orientation-x");
        java.util.function.Predicate<List<CompositionViewUnits.Finding>> second = findings -> findings.stream()
                .anyMatch(finding -> "bewegung".equals(finding.unit()) && finding.detail().contains("2 own orientation goals"));
        assertThat(second.test(CompositionViewUnits.validateSource(gk, "authored", contains, orientationGoals::contains))).isFalse();
        for (Object choice : java.util.Arrays.asList(null, "maximum")) {
            assertThat(second.test(CompositionViewUnits.validateSource(CompositionViewExtensions.select(gk, choice).view(), "choice " + choice,
                    contains, orientationGoals::contains))).isFalse();
        }
        assertThat(second.test(CompositionViewUnits.validateSource(CompositionViewExtensions.select(gk, List.of()).view(), "basis",
                contains, orientationGoals::contains))).isTrue();
        // The backend loads the view and keeps the finding of the stored choice that exposes the second opening.
        Path views = java.nio.file.Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views/einheitenfach"));
        JSON.writeValue(views.resolve("units-gk.view.json").toFile(), gk);
        java.nio.file.Files.copy(FIXTURE.resolve("units-lk.view.json"), views.resolve("units-lk.view.json"));
        var properties = new com.skillpilot.backend.landscape.LandscapeProperties();
        properties.setDirectory(directory.toString());
        var service = new com.skillpilot.backend.service.CompositionViewService(properties, JSON, () -> contains, () -> orientationGoals);
        assertThat(service.findLearnerScopeView((String) gk.get("landscapeId"),
                Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "LK"))).isNotNull();
        assertThat(second.test(service.unitFindings().get("units-gk"))).isTrue();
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
        assertThat(CompositionViewUnits.validateFamily(List.of(gk, lk), "subtree", contains)).isEmpty();
        var merged = CourseProfileCompositionViewMerger.mergeExtensionViews(
                List.of((List<Map<String, Object>>) gk.get("rootNodes"), (List<Map<String, Object>>) lk.get("rootNodes")), contains);
        Map<String, Object> mergedView = Map.of("viewFormatVersion", CompositionViewUnits.VERSION, "rootNodes", merged);
        assertThat(node(mergedView, "kraft")).doesNotContainKey("extension");
        // A preparation placed only in the elective Grundkurs Kraft would enter the merged base: the family and the merge refuse it.
        var withPreparation = read("units-gk.view.json");
        children(node(withPreparation, "kraft")).add(new LinkedHashMap<>(Map.of("kind", "goalEntry", "goalId", goals.get("P"),
                "projectionRole", "prerequisiteOnly", "acquisitionPlacement", true)));
        assertThat(CompositionViewUnits.validateFamily(List.of(withPreparation, lkViaSubtree.get()), "preparation", contains))
                .anySatisfy(finding -> assertThat(finding.detail()).contains("merged base"));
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
        assertThat(CompositionViewUnits.validateFamily(List.of(gk, lk), "roots"))
                .anySatisfy(finding -> assertThat(finding.detail()).contains("lies under"));
        // A G8 view whose root is the undeclared node Mechanik, under the canonical root's title, stands in for the unit.
        var g8 = read("units-lk.view.json");
        g8.put("viewId", "units-lk-g8");
        ((Map<String, Object>) g8.get("scope")).put("durationModel", "G8");
        g8.put(CompositionViewUnits.COVERAGE, "partial");
        for (String id : List.of("mechanik", "bewegung", "kraft")) node(g8, id).remove("learningUnit");
        var mechanik = new LinkedHashMap<>(node(g8, "mechanik"));
        mechanik.put("label", "Einheitenfach");
        g8.put("rootNodes", new ArrayList<>(List.of(mechanik)));
        assertThat(CompositionViewUnits.validateFamily(List.of(read("units-gk.view.json"), g8), "G8 root")).isEmpty();
    }

    private static void assertRefused(Consumer<Map<String, Object>> mutate, String message) throws Exception {
        var view = read("units-gk.view.json");
        mutate.accept(view);
        assertThatThrownBy(() -> CompositionViewUnits.validateSource(view, "mutated")).hasMessageContaining(message);
    }

    /** Rule 4 is measured: the family yields a level 2 finding with the message, and nothing is refused. */
    private static void assertFamilyRefused(Consumer<Map<String, Object>> mutate, String message) throws Exception {
        var gk = read("units-gk.view.json");
        var lk = read("units-lk.view.json");
        mutate.accept(lk);
        assertThat(CompositionViewUnits.validateFamily(List.of(gk, lk), "family")).anySatisfy(finding -> {
            assertThat(finding.level()).isEqualTo(2);
            assertThat(finding.rule()).isEqualTo(CompositionViewUnits.RULE_FAMILY);
            assertThat(finding.detail()).contains(message);
        });
    }

    private static CompositionViewUnits.Unit unit(Map<String, Object> view, String id) {
        return CompositionViewUnits.units(view).stream().filter(unit -> id.equals(unit.nodeId())).findFirst().orElseThrow();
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
