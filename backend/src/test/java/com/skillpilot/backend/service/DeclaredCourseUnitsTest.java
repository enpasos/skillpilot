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
    private static final String NESTED = "e72074bb-cec2-5ed8-9db9-db676079d797";
    private static final String LINEAR_ALGEBRA = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    private static final String LINEAR_ALGEBRA_FILE = "US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json";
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
        // One identity (1 December 2026): a unit with its cluster has the cluster's ID as its card scope too,
        // and a card scope stored under the computed ID still selects the unit.
        assertThat(reloadedChild.scopeId()).isEqualTo(CHILD_ALIAS);
        assertThat(after.scope(child.scopeId())).isEqualTo(reloadedChild);
        // The card step's offer key keeps the scope of before, so a declined offer stays declined.
        assertThat(reloadedChild.legacyScopeId()).isEqualTo(child.scopeId());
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
            // One identity for focus and card scope (1 December 2026).
            assertThat(unit.scopeId()).isEqualTo(unit.focusId());
            assertThat(units.scope(unit.scopeId())).isEqualTo(unit);
        });
    }

    /**
     * The frozen table (1 December 2026) holds the computed focus and card-scope IDs of the 21 units, 42 rows, each
     * computed as the backend computed it and naming the unit's cluster; a stored computed ID selects the unit.
     */
    @Test
    void theFrozenTableTranslatesEveryComputedIdOfTheLinearAlgebraCourse() throws Exception {
        SkillLandscape course = linearAlgebra(linearAlgebraDirectory());
        var units = build(course);
        JsonNode table;
        try (var stream = StoredUnitIds.class.getResourceAsStream(StoredUnitIds.RESOURCE)) {
            table = mapper.readTree(stream);
        }
        assertThat(table.path("landscapeId").asText()).isEqualTo(LINEAR_ALGEBRA);
        assertThat(table.path("rows")).hasSize(42);
        assertThat(StoredUnitIds.table()).hasSize(42);
        var unitIds = course.getProgramUnits().stream().map(unit -> unit.getId()).toList();
        assertThat(unitIds).hasSize(21);
        // The expected cluster of each unit comes from the catalog alone: the one cluster whose atoms are the unit's.
        Map<String, String> clusterOf = clustersByEqualAtoms(course);
        assertThat(clusterOf).hasSize(21).containsEntry("u1", "7306eed2-7efa-5f27-a91f-af2443aa26ca")
                .containsEntry("u2", "d0e61447-a6e7-5baa-b0a4-9265bbaee0e1")
                .containsEntry("course", "a8a56fa9-3f55-57fc-ab16-963750ebce0e");
        var rowsByUnit = new java.util.HashMap<String, List<String>>();
        for (JsonNode row : table.path("rows")) {
            String unitId = row.path("unitId").asText(), kind = row.path("kind").asText();
            String computed = row.path("computedId").asText(), cluster = row.path("clusterId").asText();
            rowsByUnit.computeIfAbsent(unitId, ignored -> new java.util.ArrayList<>()).add(kind);
            assertThat(unitIds).contains(unitId);
            assertThat(computed).isEqualTo("focus".equals(kind) ? DeclaredCourseUnits.computedFocusId(LINEAR_ALGEBRA, unitId)
                    : DeclaredCourseUnits.computedScopeId(LINEAR_ALGEBRA, unitId));
            assertThat(cluster).as("%s %s", unitId, kind).isEqualTo(clusterOf.get(unitId));
            var unit = units.focus(cluster);
            assertThat(unit).as(unitId).isNotNull();
            assertThat(unit.focusId()).isEqualTo(cluster);
            assertThat(StoredUnitIds.translate(computed)).isEqualTo(cluster);
            assertThat("focus".equals(kind) ? units.focus(computed) : units.scope(computed)).isEqualTo(unit);
            // The card step's offer key keeps the card scope of before the change.
            assertThat(StoredUnitIds.legacyScopeId(cluster)).isEqualTo(DeclaredCourseUnits.computedScopeId(LINEAR_ALGEBRA, unitId));
            assertThat(unit.legacyScopeId()).isEqualTo(DeclaredCourseUnits.computedScopeId(LINEAR_ALGEBRA, unitId));
        }
        assertThat(rowsByUnit).hasSize(21).allSatisfy((unitId, kinds) -> assertThat(kinds).containsExactlyInAnyOrder("focus", "scope"));
        assertThat(StoredUnitIds.translate("an-unknown-id")).isEqualTo("an-unknown-id");
        assertThat(StoredUnitIds.legacyScopeId("an-unknown-id")).isEqualTo("an-unknown-id");
        assertThat(StoredUnitIds.translate(null)).isNull();
    }

    /** Each unit of the old form and the one cluster of the catalog whose atoms are the unit's total scope. */
    private static Map<String, String> clustersByEqualAtoms(SkillLandscape course) {
        Map<String, LearningGoal> goals = course.getGoals().stream()
                .collect(Collectors.toMap(LearningGoal::getId, Function.identity()));
        var own = new java.util.HashMap<String, Set<String>>();
        course.getGoalPlacements().stream().filter(placement -> placement.isOwnership())
                .forEach(placement -> own.computeIfAbsent(placement.getUnitId(), ignored -> new LinkedHashSet<>()).add(placement.getGoalId()));
        var result = new java.util.LinkedHashMap<String, String>();
        for (var unit : course.getProgramUnits()) {
            Set<String> scope = scope(unit.getId(), course, own);
            List<String> matches = goals.values().stream().filter(goal -> !LearnerService.isAtomicGoal(goal))
                    .filter(goal -> atoms(goal.getId(), goals).equals(scope)).map(LearningGoal::getId).toList();
            assertThat(matches).as(unit.getId()).hasSize(1);
            result.put(unit.getId(), matches.getFirst());
        }
        return result;
    }

    private static Set<String> scope(String unitId, SkillLandscape course, Map<String, Set<String>> own) {
        var result = new LinkedHashSet<>(own.getOrDefault(unitId, Set.of()));
        course.getProgramUnits().stream().filter(unit -> unitId.equals(unit.getParentUnitId()))
                .forEach(child -> result.addAll(scope(child.getId(), course, own)));
        return result;
    }

    /**
     * The Linear Algebra course written on its clusters (in memory; the course itself is converted in step S2) resolves
     * to the same units with the same cluster IDs, and a stored computed focus or card scope still selects its unit
     * through the frozen table alone.
     */
    @Test
    void theLinearAlgebraCourseOnItsClustersResolvesTheSameUnits() throws Exception {
        Path source = linearAlgebraDirectory();
        var before = build(linearAlgebra(source));
        ObjectNode authored = (ObjectNode) mapper.readTree(source.resolve(LINEAR_ALGEBRA_FILE).toFile());
        // The clusters come from the catalog's atom sets, not from the table, so a swapped row would show below.
        Map<String, String> clusterOf = clustersByEqualAtoms(linearAlgebra(source));
        for (JsonNode unit : authored.withArray("programUnits")) {
            ObjectNode declaration = objectById(authored, "goals", clusterOf.get(unit.path("id").asText())).putObject("learningUnit")
                    .put("promise", unit.path("promise").asText()).put("promiseEn", unit.path("promiseEn").asText())
                    .put("revision", unit.path("revision").asText());
            if (unit.has("after")) unit.path("after").forEach(id -> declaration.withArray("after").add(clusterOf.get(id.asText())));
        }
        authored.remove("programUnits");
        authored.remove("goalPlacements");
        mapper.writeValue(directory.resolve(LINEAR_ALGEBRA_FILE).toFile(), authored);
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        SkillLandscape converted = new LandscapeService(properties, mapper).getById(LINEAR_ALGEBRA);
        assertThat(converted.getProgramUnits()).isNull();
        var after = build(converted);
        assertThat(after.units()).hasSize(21);
        assertThat(after.units()).extracting(DeclaredCourseUnits.Unit::focusId)
                .containsExactlyInAnyOrderElementsOf(before.units().stream().map(DeclaredCourseUnits.Unit::focusId).toList());
        for (var unit : after.units()) {
            var old = before.focus(unit.focusId());
            assertThat(unit.scopeId()).isEqualTo(unit.focusId());
            assertThat(unit.atoms()).isEqualTo(old.atoms());
            assertThat(unit.openingId()).isEqualTo(old.openingId());
            assertThat(unit.label()).isEqualTo(objectById(authored, "goals", unit.focusId()).path("title").asText());
        }
        for (var atom : before.byAtom().keySet()) {
            assertThat(after.path(atom)).extracting(DeclaredCourseUnits.Unit::focusId)
                    .containsExactlyElementsOf(before.path(atom).stream().map(DeclaredCourseUnits.Unit::focusId).toList());
        }
        for (var entry : clusterOf.entrySet()) {
            // Without the old form only the table leads a stored computed ID to its unit, and to the right one.
            var unit = after.focus(entry.getValue());
            assertThat(after.focus(DeclaredCourseUnits.computedFocusId(LINEAR_ALGEBRA, entry.getKey()))).as(entry.getKey()).isEqualTo(unit);
            assertThat(after.scope(DeclaredCourseUnits.computedScopeId(LINEAR_ALGEBRA, entry.getKey()))).as(entry.getKey()).isEqualTo(unit);
            assertThat(unit.legacyScopeId()).isEqualTo(DeclaredCourseUnits.computedScopeId(LINEAR_ALGEBRA, entry.getKey()));
        }
        assertThat(after.rejectedOpenings()).isEmpty();
    }

    /**
     * A course declared on its clusters: the nested fixture in the new form gives the units of its old form, each with
     * its cluster's ID as focus and card scope, its opening, its parent and its title.
     */
    @Test
    void aCourseDeclaredOnItsClustersResolvesLikeItsOldForm() throws Exception {
        var old = build(stageResource("/nested-unit-course/json/course.en.json").getById(NESTED));
        var units = build(stageResource("/nested-unit-course-clusters/json/course.en.json").getById(NESTED));
        assertThat(units.units()).extracting(DeclaredCourseUnits.Unit::label)
                .containsExactly("Refresher", "Part", "Child A", "Child B");
        assertThat(units.units()).allSatisfy(unit -> {
            assertThat(unit.scopeId()).isEqualTo(unit.focusId());
            assertThat(unit.legacyScopeId()).as("a unit without a row of the table keeps its cluster").isEqualTo(unit.focusId());
            var before = old.focus(unit.focusId());
            assertThat(before).as(unit.label()).isNotNull();
            assertThat(unit.atoms()).isEqualTo(before.atoms());
            assertThat(unit.openingId()).isEqualTo(before.openingId());
            assertThat(units.scope(unit.focusId())).isEqualTo(unit);
        });
        String childAGoal = "62ccf89f-9d92-5c3d-82fe-b01c2de878d0";
        assertThat(units.path(childAGoal)).extracting(DeclaredCourseUnits.Unit::focusId)
                .containsExactly("a30fb7fe-39e7-5ff6-9968-7bde001d46ac", "5db289b1-b17f-5720-b7a6-b41760901c7f");
        assertThat(units.rejectedOpenings()).isEmpty();
    }

    /** The runtime stays safe on data the unit validator refuses: no unit on a cluster with two parents, no owner twice. */
    @Test
    void refusedClusterDeclarationsDeclareNoUnitAndNoOwnerTwice() throws Exception {
        ObjectNode authored;
        try (var stream = DeclaredCourseUnitsTest.class.getResourceAsStream("/nested-unit-course-clusters/json/course.en.json")) {
            authored = (ObjectNode) mapper.readTree(stream);
        }
        String childA = "a30fb7fe-39e7-5ff6-9968-7bde001d46ac", childB = "b133058e-c593-53cf-8197-cd1bfc39724b";
        String childBGoal = "259c61a5-3854-5f5e-99e0-14c1a9c3ed89", childBOpening = "02208b54-22f7-5ad3-850c-55b4f23b52f4";
        // Child A also stands in the root's contains: two parents, so it is no unit.
        objectById(authored, "goals", "5c05f9e3-b6ce-5779-8537-e48aa3d937ef").withArray("contains").add(childA);
        // Child B's goal also stands in Child A, which is no unit now and belongs to the part: the part and Child B own it.
        objectById(authored, "goals", childA).withArray("contains").add(childBGoal);
        // Child B's opening is not its first child any more.
        var contains = objectById(authored, "goals", childB).withArray("contains");
        contains.removeAll();
        contains.add(childBGoal).add(childBOpening);
        var units = build(stage(authored).getById(NESTED));
        assertThat(units.focus(childA)).isNull();
        assertThat(units.path(childBGoal)).isEmpty();
        assertThat(units.focus(childB).openingId()).isNull();
        assertThat(units.rejectedOpenings()).contains(childBOpening);
    }

    /** The computed ID under which a focus on a declared unit was stored from 27 November to 1 December 2026. */
    public static String computedFocusId(String unitId) {
        return DeclaredCourseUnits.computedFocusId(COURSE, unitId);
    }

    /** The computed card scope of a declared unit, issued with card checks from 27 November to 1 December 2026. */
    public static String computedScopeId(String unitId) {
        return DeclaredCourseUnits.computedScopeId(COURSE, unitId);
    }

    private static Path linearAlgebraDirectory() {
        Path catalog = Path.of("..", "curricula", "US", "MIT_OCW", "18.06-aligned", "json");
        return Files.isDirectory(catalog) ? catalog : Path.of("curricula", "US", "MIT_OCW", "18.06-aligned", "json");
    }

    private SkillLandscape linearAlgebra(Path directory) {
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        return new LandscapeService(properties, mapper).getById(LINEAR_ALGEBRA);
    }

    private LandscapeService stageResource(String resource) throws IOException {
        try (var stream = DeclaredCourseUnitsTest.class.getResourceAsStream(resource)) {
            return stage((ObjectNode) mapper.readTree(stream));
        }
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
