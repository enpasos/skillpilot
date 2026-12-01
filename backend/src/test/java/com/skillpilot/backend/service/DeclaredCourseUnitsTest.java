package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.SkillpilotApplication;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

public class DeclaredCourseUnitsTest {
    private static final String COURSE = "01be24fc-71de-4a7d-b184-b3ed25dcb0c1";
    private static final String PARENT_ALIAS = "339413f5-bab8-45ff-9d7a-a0f139f2ce53";
    private static final String CHILD_OPENING = "516d638b-d7b3-4706-8b5f-71001a304ba2";
    private static final String CHILD_GOAL = "105efecc-09f5-419f-a6d3-b5f493c1921e";
    private static final String CHILD_ALIAS = "f6816392-245d-425e-9db2-a8566378488a";
    private static final String ADDED_GOAL = "d8500e89-b8c0-41cb-9b16-d9f1f0def602";
    private final ObjectMapper mapper = new SkillpilotApplication().objectMapper();

    @TempDir Path directory;

    /**
     * A unit's focus is its catalog cluster, so the Cockpit tree, the coach and the stored focus name the
     * same goal. A unit without a cluster keeps its computed ID, and a focus stored under that ID still
     * selects the unit once a catalog cluster names it.
     */
    @Test
    void aSavedUnitReferenceSurvivesReloadWithANewGoalAndMatchingCluster() throws Exception {
        ObjectNode authored = loadFixture();
        LandscapeService landscapes = stage(authored);
        var before = build(landscapes.getById(COURSE));
        var child = before.path(CHILD_GOAL).getFirst();
        var parent = before.path(CHILD_GOAL).getLast();
        assertThat(before.focus(PARENT_ALIAS)).isEqualTo(parent);
        assertThat(parent.focusId()).isEqualTo(PARENT_ALIAS);
        assertThat(before.focus(computedFocusId("parent"))).isEqualTo(parent);
        assertThat(before.focus(CHILD_ALIAS)).isNull();
        assertThat(child.focusId()).isEqualTo(computedFocusId("child"));

        addChildCluster(authored, ADDED_GOAL);
        authored.withArray("goals").addObject().put("id", ADDED_GOAL).put("type", "atomic").put("title", "Added goal");
        authored.withArray("goalPlacements").addObject().put("goalId", ADDED_GOAL).put("unitId", "child").put("relation", "own");
        mapper.writeValue(directory.resolve("course.en.json").toFile(), authored);
        landscapes.pinRuntimeGeneration();

        var after = build(landscapes.getById(COURSE));
        var reloadedChild = after.focus(child.focusId());
        assertThat(reloadedChild).isNotNull();
        assertThat(reloadedChild.focusId()).isEqualTo(CHILD_ALIAS);
        assertThat(reloadedChild.scopeId()).isEqualTo(child.scopeId());
        assertThat(reloadedChild.atoms()).containsExactlyInAnyOrder(CHILD_OPENING, CHILD_GOAL, ADDED_GOAL);
        assertThat(after.focus(CHILD_ALIAS)).isEqualTo(reloadedChild);
        assertThat(after.focus(PARENT_ALIAS).focusId()).isEqualTo(parent.focusId());
    }

    @Test
    void equalAtomSetsKeepDistinctReferencesAndDoNotInventAnOpeningOrAnAlias() throws Exception {
        ObjectNode authored = loadFixture();
        authored.withArray("programUnits").addObject()
                .put("id", "wrapper").put("kind", "learningUnit").put("label", "Child wrapper").put("parentUnitId", "parent");
        objectById(authored, "programUnits", "child").put("parentUnitId", "wrapper");
        addChildCluster(authored);

        var units = build(stage(authored).getById(COURSE));
        var path = units.path(CHILD_GOAL);
        assertThat(path).extracting(DeclaredCourseUnits.Unit::label)
                .containsExactly("Child unit", "Child wrapper", "Parent unit");
        var child = path.get(0);
        var wrapper = path.get(1);
        assertThat(wrapper.atoms()).isEqualTo(child.atoms());
        assertThat(wrapper.focusId()).isNotEqualTo(child.focusId());
        assertThat(wrapper.scopeId()).isNotEqualTo(child.scopeId());
        assertThat(wrapper.openingId()).isNull();
        assertThat(child.openingId()).isEqualTo(CHILD_OPENING);
        assertThat(units.focus(wrapper.focusId())).isEqualTo(wrapper);
        assertThat(units.focus(child.focusId())).isEqualTo(child);
        assertThat(units.focus(CHILD_ALIAS)).isNull();
    }

    /**
     * Issue #234: a part unit with its own opening, integrating goal, deck and exam holds two child
     * units. The paths run from the innermost unit outwards, the part holds all atoms of its children,
     * each unit opens at its own opening, and only the outermost units start a path (the initial
     * scope options).
     */
    @Test
    void nestedUnitsResolvePathsOpeningsAliasesAndTopLevelUnits() throws Exception {
        ObjectNode authored;
        try (var stream = DeclaredCourseUnitsTest.class.getResourceAsStream("/nested-unit-course/json/course.en.json")) {
            authored = (ObjectNode) mapper.readTree(stream);
        }
        mapper.writeValue(directory.resolve("course.en.json").toFile(), authored);
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        var units = build(new LandscapeService(properties, mapper).getById("e72074bb-cec2-5ed8-9db9-db676079d797"));

        String partOpening = "f571ff7b-149d-57a2-a15f-541f8efa0c66";
        String childAOpening = "e51b8543-4ffd-5466-abdb-eccba01c1f43";
        String childAGoal = "62ccf89f-9d92-5c3d-82fe-b01c2de878d0";
        String integratingGoal = "d2cd9f0a-37d1-5feb-965a-5c9c5c4fd0f4";
        assertThat(units.units()).extracting(DeclaredCourseUnits.Unit::label)
                .containsExactly("Refresher", "Part", "Child A", "Child B");
        assertThat(units.path(childAGoal)).extracting(DeclaredCourseUnits.Unit::label).containsExactly("Child A", "Part");
        assertThat(units.path(integratingGoal)).extracting(DeclaredCourseUnits.Unit::label).containsExactly("Part");
        var part = units.path(integratingGoal).getFirst();
        assertThat(part.atoms()).hasSize(8).contains(childAOpening, childAGoal, integratingGoal, partOpening);
        assertThat(part.openingId()).isEqualTo(partOpening);
        assertThat(units.path(childAGoal).getFirst().openingId()).isEqualTo(childAOpening);
        assertThat(units.focus("5db289b1-b17f-5720-b7a6-b41760901c7f")).isEqualTo(part);
        assertThat(part.focusId()).isEqualTo("5db289b1-b17f-5720-b7a6-b41760901c7f");
        assertThat(units.focus("a30fb7fe-39e7-5ff6-9968-7bde001d46ac")).isEqualTo(units.path(childAGoal).getFirst());
        assertThat(units.path(childAGoal).getFirst().focusId()).isEqualTo("a30fb7fe-39e7-5ff6-9968-7bde001d46ac");
        assertThat(units.units().stream().filter(unit -> unit.atoms().stream().map(units::path)
                .anyMatch(path -> unit.equals(path.getLast()))))
                .extracting(DeclaredCourseUnits.Unit::label).containsExactly("Refresher", "Part");
        assertThat(units.rejectedOpenings()).isEmpty();
    }

    /**
     * Every unit of the linear algebra course is the catalog cluster the Cockpit tree shows, so a focus on a
     * unit stays marked in the tree (production fault of 1 December 2026).
     */
    @Test
    void everyUnitOfTheLinearAlgebraCourseIsItsCatalogCluster() {
        Path catalog = Path.of("..", "curricula", "US", "MIT_OCW", "18.06-aligned", "json");
        if (!Files.isDirectory(catalog)) catalog = Path.of("curricula", "US", "MIT_OCW", "18.06-aligned", "json");
        var properties = new LandscapeProperties();
        properties.setDirectory(catalog.toString());
        SkillLandscape course = new LandscapeService(properties, mapper).getById("3bdc6a37-9468-50ab-aee4-0a6180db477b");
        Map<String, LearningGoal> goals = course.getGoals().stream()
                .collect(Collectors.toMap(LearningGoal::getId, Function.identity()));
        var units = build(course);
        assertThat(units.units()).hasSize(21).allSatisfy(unit -> {
            assertThat(goals.get(unit.focusId())).isNotNull();
            assertThat(LearnerService.isAtomicGoal(goals.get(unit.focusId()))).isFalse();
            assertThat(atoms(unit.focusId(), goals)).isEqualTo(unit.atoms());
            assertThat(units.focus(unit.focusId())).isEqualTo(unit);
        });
    }

    /** The computed ID under which a focus on a declared unit was stored from 27 November to 1 December 2026. */
    public static String computedFocusId(String unitId) {
        return DeclaredCourseUnits.computedFocusId(COURSE, unitId);
    }

    private static void addChildCluster(ObjectNode landscape, String... newAtoms) {
        var parent = objectById(landscape, "goals", PARENT_ALIAS).withArray("contains");
        for (int i = parent.size() - 1; i >= 0; i--) {
            if (List.of(CHILD_OPENING, CHILD_GOAL).contains(parent.get(i).asText())) parent.remove(i);
        }
        parent.add(CHILD_ALIAS);
        var children = landscape.withArray("goals").addObject().put("id", CHILD_ALIAS).put("type", "cluster")
                .put("title", "Child cluster").putArray("contains").add(CHILD_OPENING).add(CHILD_GOAL);
        for (String atom : newAtoms) children.add(atom);
    }

    private static ObjectNode objectById(ObjectNode landscape, String key, String id) {
        for (JsonNode item : landscape.withArray(key)) {
            if (id.equals(item.path("id").asText())) return (ObjectNode) item;
        }
        throw new AssertionError("Missing " + id);
    }

    private ObjectNode loadFixture() throws IOException {
        return loadFixture(mapper);
    }

    private static ObjectNode loadFixture(ObjectMapper mapper) throws IOException {
        try (var stream = DeclaredCourseUnitsTest.class.getResourceAsStream("/declared-unit-course/json/course.en.json")) {
            return (ObjectNode) mapper.readTree(stream);
        }
    }

    private LandscapeService stage(ObjectNode landscape) throws IOException {
        return stage(landscape, directory, mapper);
    }

    private static LandscapeService stage(ObjectNode landscape, Path directory, ObjectMapper mapper) throws IOException {
        mapper.writeValue(directory.resolve("course.en.json").toFile(), landscape);
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        return new LandscapeService(properties, mapper);
    }

    private static DeclaredCourseUnits build(SkillLandscape landscape) {
        Map<String, LearningGoal> goals = landscape.getGoals().stream()
                .collect(Collectors.toMap(LearningGoal::getId, Function.identity()));
        return DeclaredCourseUnits.build(List.of(landscape), goals, goals.keySet(), ignored -> false,
                id -> atoms(id, goals));
    }

    private static Set<String> atoms(String id, Map<String, LearningGoal> goals) {
        LearningGoal goal = goals.get(id);
        if (LearnerService.isAtomicGoal(goal)) return Set.of(id);
        var result = new LinkedHashSet<String>();
        goal.getContains().forEach(child -> result.addAll(atoms(child, goals)));
        return result;
    }
}
