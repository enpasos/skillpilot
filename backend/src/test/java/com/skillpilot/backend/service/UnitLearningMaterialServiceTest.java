package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.api.ActiveGoalContext.PracticeExercise;
import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Files;
import com.skillpilot.backend.landscape.LandscapeProperties;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class UnitLearningMaterialServiceTest {
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String MOTION = "physics-e1-motion";

    @Test
    void catalogSupportsLegacyAndVersionedMaterialWithOptionalCardsAndRejectsUnknownVersions(@TempDir Path repository) throws IOException {
        var folder = Files.createDirectories(repository.resolve("university/computing/units"));
        String source = """
                {"unit":{"landscapeId":"computing","compositionNodeId":"algorithms","viewIds":["%s"]%s},
                 "intro":{"de":{"question":"Wie sucht man?","promise":"Suchverfahren vergleichen"},
                         "en":{"question":"How do we search?","promise":"Compare search methods"}}}
                """;
        Files.writeString(folder.resolve("intro.json"), source.formatted("lecture", ""));
        Files.writeString(folder.resolve("recall.json"), source.formatted("seminar", ",\"flashcardGoalId\":\"algorithms-deck\""));
        Files.writeString(repository.resolve("unit-learning-materials.json"), """
                {"schemaVersion":1,"materials":["university/computing/units/intro.json","university/computing/units/recall.json"]}
                """);
        var materials = UnitLearningMaterialService.fromRepository(repository, new ObjectMapper());
        var lecture = materials.find("computing", "lecture", "algorithms").orElseThrow();
        assertThat(lecture.flashcardGoalId()).isNull();
        assertThat(lecture.assessmentContract()).isNull();
        assertThat(materials.find("computing", "seminar", "algorithms").orElseThrow().flashcardGoalId()).isEqualTo("algorithms-deck");
        assertThat(materials.find("computing", "merged:lecture+seminar", "algorithms")).isEmpty();
        assertThat(materials.find("physics", "seminar", "algorithms")).isEmpty();
        var introFile = folder.resolve("intro.json");
        var mapper = new ObjectMapper();
        var versioned = (ObjectNode) mapper.readTree(introFile.toFile());
        versioned.put("schemaVersion", 1);
        mapper.writeValue(introFile.toFile(), versioned);
        assertThat(UnitLearningMaterialService.fromRepository(repository, mapper).find("computing", "lecture", "algorithms"))
                .contains(lecture);
        versioned.put("schemaVersion", 5);
        mapper.writeValue(introFile.toFile(), versioned);
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                .isInstanceOf(IOException.class).hasMessageContaining("Unsupported unit learning material version");
    }

    private static ObjectNode cart(ObjectMapper mapper) throws IOException {
        return (ObjectNode) mapper.readTree(Path.of("../curricula/DE/Gymnasium/materials/physics/motion-cart.json").toFile());
    }

    @Test
    void onlySelectedOptionalExercisesFollowTheGoalAcrossViews(@TempDir Path repository) throws IOException {
        var mapper = new ObjectMapper();
        var source = cart(mapper);
        String goal = source.at("/exercises/0/goalId").asText();
        String other = source.at("/exercises/1/goalId").asText();
        mapper.writeValue(repository.resolve("cart.json").toFile(), source);
        mapper.writeValue(repository.resolve("unit-learning-materials.json").toFile(), Map.of(
                "schemaVersion", 1, "materials", List.of("cart.json"),
                "sharedUnitExercises", List.of(Map.of("material", "cart.json", "goalIds", List.of(goal)))));

        var service = UnitLearningMaterialService.fromRepository(repository, mapper);
        String node = source.at("/unit/compositionNodeId").asText();
        var local = service.find(PHYSICS, source.at("/unit/viewIds/0").asText(), node).orElseThrow();
        for (String language : List.of("de", "en")) {
            assertThat(service.goalExercise(PHYSICS, goal, language).orElseThrow())
                    .isSameAs(local.exercise(goal, language).orElseThrow());
        }
        assertThat(local.exercise(other, "de")).isPresent();
        assertThat(service.goalExercise(PHYSICS, other, "de")).isEmpty();
        assertThat(service.goalExercise("other-landscape", goal, "de")).isEmpty();
        var complete = service.sharedExercise(PHYSICS, goal).orElseThrow();
        assertThat(complete.de().prompt()).isEqualTo(source.at("/exercises/0/de/prompt").asText());
        assertThat(complete.de().hint()).isNotBlank().isEqualTo(source.at("/exercises/0/de/hint").asText());
        assertThat(complete.en().solution()).isNotBlank().isEqualTo(source.at("/exercises/0/en/solution").asText());
        assertThat(service.sharedExercise(PHYSICS, other)).isEmpty();
        assertThat(service.sharedExercise("other-landscape", goal)).isEmpty();
        assertThat(service.find(PHYSICS, "other-view", node)).isEmpty();
    }

    @Test
    void sharedExerciseSelectionsRejectUnknownRequiredOrAmbiguousGoals(@TempDir Path repository) throws IOException {
        var mapper = new ObjectMapper();
        var source = cart(mapper);
        String goal = source.at("/exercises/0/goalId").asText();
        String other = source.at("/exercises/1/goalId").asText();
        ((ObjectNode) source.at("/exercises/1")).put("requiredForRegularLearning", true);
        mapper.writeValue(repository.resolve("cart.json").toFile(), source);
        var catalog = repository.resolve("unit-learning-materials.json").toFile();
        var valid = Map.of("material", "cart.json", "goalIds", List.of(goal));
        for (Object selection : List.of(valid, List.of(valid, valid),
                List.of(Map.of("material", "./cart.json", "goalIds", List.of(goal))),
                List.of(Map.of("material", "cart.json", "goalIds", List.of())),
                List.of(Map.of("material", "cart.json", "goalIds", List.of("unknown"))),
                List.of(Map.of("material", "cart.json", "goalIds", List.of(other))),
                List.of(Map.of("material", "cart.json", "goalIds", List.of(goal, goal))),
                List.of(Map.of("material", "cart.json", "goalIds", List.of(goal), "credit", true)))) {
            mapper.writeValue(catalog, Map.of("schemaVersion", 1, "materials", List.of("cart.json"),
                    "sharedUnitExercises", selection));
            assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                    .as("selection %s", selection).isInstanceOf(IOException.class);
        }
        mapper.writeValue(repository.resolve("shared.json").toFile(), Map.of("schemaVersion", 1,
                "landscapeId", PHYSICS, "exercises", List.of(source.at("/exercises/0"))));
        mapper.writeValue(catalog, Map.of("schemaVersion", 1, "materials", List.of("cart.json"),
                "sharedUnitExercises", List.of(valid), "goalExercises", List.of("shared.json")));
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                .isInstanceOf(IOException.class).hasMessageContaining("Duplicate goal exercise");
    }

    @Test
    void aLessonBelongsToItsGoalInBothLanguagesAndIsNamedOnce(@TempDir Path repository) throws IOException {
        var mapper = new ObjectMapper();
        var catalog = repository.resolve("unit-learning-materials.json").toFile();
        mapper.writeValue(repository.resolve("lessons.json").toFile(), Map.of("schemaVersion", 1, "landscapeId", PHYSICS,
                "lessons", List.of(Map.of("goalId", "goal", "de", "Erklärung", "en", "Explanation"))));
        mapper.writeValue(catalog, Map.of("schemaVersion", 1, "materials", List.of(), "goalLessons", List.of("lessons.json")));
        var service = UnitLearningMaterialService.fromRepository(repository, mapper);
        assertThat(service.goalLesson("goal").orElseThrow().in("de")).isEqualTo("Erklärung");
        assertThat(service.goalLesson("goal").orElseThrow().in("en")).isEqualTo("Explanation");
        assertThat(service.goalLesson("other")).isEmpty();
        assertThat(service.goalLesson(null)).isEmpty();
        assertThat(service.goalExercise(PHYSICS, "goal", "de")).isEmpty();

        Files.copy(repository.resolve("lessons.json"), repository.resolve("again.json"));
        mapper.writeValue(catalog, Map.of("schemaVersion", 1, "materials", List.of(),
                "goalLessons", List.of("lessons.json", "again.json")));
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                .isInstanceOf(IOException.class).hasMessageContaining("Duplicate goal lesson");
    }

    @Test
    void explicitMergedLocationIsExactAndCannotHideAnExistingUnit(@TempDir Path repository) throws IOException {
        var mapper = new ObjectMapper();
        String gk = "de-he-gym-sekii-physics-gk";
        String lk = "de-he-gym-sekii-physics-lk";
        String merged = "merged:" + gk + "+" + lk;
        var catalog = repository.resolve("unit-learning-materials.json").toFile();
        mapper.writeValue(catalog, Map.of("schemaVersion", 1, "materials", List.of("shared.json")));
        mapper.writeValue(repository.resolve("shared.json").toFile(), Map.of(
                "schemaVersion", 1,
                "unit", Map.of("landscapeId", PHYSICS, "compositionNodeId", MOTION, "viewIds", List.of(merged),
                        "additionalPlacements", Map.of(gk, "single", lk, "single")),
                "intro", Map.of("de", Map.of("question", "Wie weit?", "promise", "Strecken bestimmen."),
                        "en", Map.of("question", "How far?", "promise", "Find distances."))));
        var service = UnitLearningMaterialService.fromRepository(repository, mapper);
        var material = service.find(PHYSICS, merged, MOTION).orElseThrow();
        assertThat(service.find(PHYSICS, "merged:" + lk + "+" + gk, MOTION)).contains(material);
        assertThat(service.find(PHYSICS, gk, "single")).contains(material);
        assertThat(service.find(PHYSICS, lk, "single")).contains(material);
        assertThat(service.find(PHYSICS, merged, "single")).isEmpty();
        assertThat(service.find(PHYSICS, gk, MOTION)).isEmpty();

        // Both existing source views implicitly bind the opening, deck and assessment at MOTION.
        Files.copy(Path.of("../curricula/DE/Gymnasium/materials/physics/he-e1-motion-practice.json"),
                repository.resolve("motion.json"));
        var files = List.of("motion.json", "shared.json");
        for (var order : List.of(files, files.reversed())) {
            mapper.writeValue(catalog, Map.of("schemaVersion", 1, "materials", order));
            assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                    .isInstanceOf(IOException.class).hasMessageContaining("Overlapping merged material").hasMessageContaining(MOTION);
        }
    }

    @Test
    void versionTwoBindsTheExactOpeningAndSharedSceneForActualViews(@TempDir Path repository) throws IOException {
        Files.writeString(repository.resolve("unit-learning-materials.json"), """
                {"schemaVersion":1,"materials":["unit.json"]}
                """);
        Files.writeString(repository.resolve("unit.json"), """
                {"schemaVersion":2,"unit":{"landscapeId":"physics","compositionNodeId":"motion",
                  "viewIds":["gk","lk"],"orientationGoalId":"opening"},
                 "intro":{"de":{"question":"Wo landet der Ball?","promise":"Bewegungen beschreiben",
                  "scene":"Ein blauer Ball rollt zum Tischrand.","imageUrl":"/assets/ball.png","imageAlt":"Ball am Tisch",
                  "topics":["Bewegungen"]},"en":{"question":"Where does it land?","promise":"Describe motion",
                  "scene":"A blue ball rolls towards the edge.","imageUrl":"/assets/ball.png","imageAlt":"Ball on table",
                  "topics":["Motion"]}}}
                """);
        var service = UnitLearningMaterialService.fromRepository(repository, new ObjectMapper());
        var material = service.find("physics", "merged:gk+lk", "motion").orElseThrow();
        assertThat(material.orientationGoalId()).isEqualTo("opening");
        assertThat(material.introduction("de").scene()).contains("blauer Ball");
        assertThat(material.introduction("en").imageUrl()).isEqualTo("/assets/ball.png");
        assertThat(service.orientationBindings(List.of("merged:gk+lk"))).singleElement()
                .satisfies(binding -> assertThat(binding.sectionGoalId()).isEqualTo("composition:merged:gk+lk:structure:motion"));
        assertThat(service.orientationBindings(List.of("merged:gk+missing"))).isEmpty();
        assertThat(service.isUnitOrientationGoal("opening")).isTrue();
        var mapper = new ObjectMapper();
        var file = repository.resolve("unit.json").toFile();
        var data = (ObjectNode) mapper.readTree(file);
        var exercise = data.putArray("exercises").addObject();
        exercise.put("goalId", "experiment");
        exercise.putObject("de").put("title", "Messen").put("prompt", "Lies den Messwert ab.");
        exercise.putObject("en").put("title", "Measure").put("prompt", "Read the measurement.");
        exercise.put("requiredForRegularLearning", true);
        mapper.writeValue(file, data);
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("version 3 boolean");
        data.put("schemaVersion", 3);
        mapper.writeValue(file, data);
        assertThat(UnitLearningMaterialService.fromRepository(repository, mapper)
                .find("physics", "merged:gk+lk", "motion").orElseThrow().exercises().get("experiment")
                .requiredForRegularLearning()).isTrue();
        exercise.put("requiredForRegularLearning", "yes");
        mapper.writeValue(file, data);
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("version 3 boolean");
        assertThat(service.orientationBindings(List.of("unrelated-view"))).isEmpty();
        assertThat(service.isUnitOrientationGoal("unrelated-goal")).isFalse();
        assertThat(service.isUnitOrientationGoal(null)).isFalse();
        assertThat(UnitLearningMaterialService.empty().isUnitOrientationGoal("opening")).isFalse();
        var invalid = new ObjectMapper().readTree(repository.resolve("unit.json").toFile());
        ((ObjectNode) invalid.required("unit")).remove("orientationGoalId");
        new ObjectMapper().writeValue(repository.resolve("unit.json").toFile(), invalid);
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, new ObjectMapper()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("orientationGoalId");
    }

    @Test
    void guidedStudyOrderBelongsToTheSelectedViewsAndEndsAtTheirOwnAssessment(@TempDir Path repository) throws IOException {
        var mapper = new ObjectMapper();
        var source = mapper.createObjectNode();
        source.put("schemaVersion", 3);
        var unit = source.putObject("unit");
        unit.put("landscapeId", "computing").put("compositionNodeId", "search")
                .put("orientationGoalId", "opening").put("assessmentGoalId", "test")
                .putArray("viewIds").add("lecture").add("lab");
        var intro = source.putObject("intro");
        for (var language : List.of("de", "en")) {
            intro.putObject(language).put("question", "Search?").put("promise", "Search.")
                    .put("scene", "Books.").put("imageUrl", "/assets/books.png")
                    .put("imageAlt", "Books").putArray("topics").add("Search");
        }
        var file = repository.resolve("unit.json");
        Files.writeString(repository.resolve("unit-learning-materials.json"), "{\"schemaVersion\":1,\"materials\":[\"unit.json\"]}");
        source.putArray("guidedStudyOrder").add("inspect").add("compare").add("test");
        mapper.writeValue(file.toFile(), source);
        var service = UnitLearningMaterialService.fromRepository(repository, mapper);
        assertThat(service.orientationBindings(List.of("merged:lecture+lab"))).singleElement().satisfies(binding ->
                assertThat(binding.guidedStudyOrder()).containsExactly("inspect", "compare", "test"));
        assertThat(service.orientationBindings(List.of("merged:lecture+tutorial"))).isEmpty();
        source.put("schemaVersion", 2);
        mapper.writeValue(file.toFile(), source);
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                .hasMessageContaining("version 3 guidedStudyOrder");
        source.put("schemaVersion", 3);
        for (var invalid : List.of(List.of("test"), List.of("opening", "test"), List.of("inspect", "inspect", "test"),
                List.of("inspect", "other"))) {
            source.set("guidedStudyOrder", mapper.valueToTree(invalid));
            mapper.writeValue(file.toFile(), source);
            assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper)).hasMessageContaining("guidedStudyOrder");
        }
    }

    @Test
    void studyRecommendationsBindTwoIndependentChoicesInTheSelectedViews(@TempDir Path repository) throws IOException {
        var mapper = new ObjectMapper();
        var example = Path.of("../curricula/DE/Gymnasium/materials/physics/he-e1-motion-practice.json");
        var source = (ObjectNode) mapper.readTree(example.toFile());
        // Since the E.1 cut (23 Nov 2026) both throw assessments require the throw goal, so the shipped
        // material no longer carries these two recommendations. The format is checked on a copy.
        assertThat(source.has("studyRecommendations")).isFalse();
        var injected = source.putArray("studyRecommendations");
        for (String after : List.of("39f52dcb-ff1d-5cad-9ccb-30da803cfa85", "bcc56921-7107-5f5f-b721-3d5e0d7e1cd9")) {
            injected.addObject().put("beforeGoalId", "89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2").put("afterGoalId", after);
        }
        Files.writeString(repository.resolve("unit-learning-materials.json"),
                "{\"schemaVersion\":1,\"materials\":[\"unit.json\"]}");
        var material = repository.resolve("unit.json");
        mapper.writeValue(material.toFile(), source);
        var service = UnitLearningMaterialService.fromRepository(repository, mapper);
        var pairs = service.orientationBindings(List.of("merged:de-he-gym-physics-gk-g8+de-he-gym-physics-lk-g8"))
                .getFirst().studyRecommendations();
        assertThat(pairs).hasSize(2);
        assertThat(pairs).extracting(UnitLearningMaterialService.StudyRecommendation::beforeGoalId)
                .containsOnly("89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2");
        assertThat(pairs).extracting(UnitLearningMaterialService.StudyRecommendation::afterGoalId).containsExactlyInAnyOrder(
                "39f52dcb-ff1d-5cad-9ccb-30da803cfa85", "bcc56921-7107-5f5f-b721-3d5e0d7e1cd9");
        assertThat(service.orientationBindings(List.of("merged:de-he-gym-physics-gk-g8+unrelated"))).isEmpty();

        source.put("schemaVersion", 3);
        mapper.writeValue(material.toFile(), source);
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                .hasMessageContaining("version 4 studyRecommendations");
        source.put("schemaVersion", 4);
        ((ObjectNode) source.required("studyRecommendations").get(0))
                .put("afterGoalId", pairs.getFirst().beforeGoalId());
        mapper.writeValue(material.toFile(), source);
        assertThatThrownBy(() -> UnitLearningMaterialService.fromRepository(repository, mapper))
                .hasMessageContaining("Invalid or repeated studyRecommendations pair");
    }

    @Test
    void resolvesTheSameIntroductionAndGoalReferencesOnlyForMatchingPersonalViews() throws IOException {
        var service = UnitLearningMaterialService.fromRepository(Path.of("../curricula"), new ObjectMapper());
        var g8 = service.find(PHYSICS, "de-he-gym-physics-gk-g8", MOTION).orElseThrow();
        assertThat(service.find(PHYSICS, "de-he-gym-physics-gk-g9", MOTION)).contains(g8);
        assertThat(service.find(PHYSICS, "merged:de-he-gym-sekii-physics-lk+de-he-gym-sekii-physics-gk", MOTION)).contains(g8);
        assertThat(g8.question("de")).isEqualTo("Ein Ball rollt vom Tisch. Wo landet er?");
        assertThat(g8.promise("en")).contains("measurements", "part B");
        assertThat(g8.flashcardGoalId()).isEqualTo("9f2f5ab8-0ae4-5792-b831-82a05af5895c");
        // The parent unit is checked by its four contract parts. The mixed exam it once named as
        // closing exam is retired for all Länder (25 Nov 2026).
        assertThat(g8.assessmentGoalId()).isNull();
        // Both common E.1 extras remain voluntary in every assignment view.
        String common = "bcc56921-7107-5f5f-b721-3d5e0d7e1cd9";
        String freeFallSeries = "f41e4e30-794e-5ce4-ba5e-cc72712cd691";
        assertThat(g8.sectionAssessmentPolicy().voluntaryAssessmentGoalIds()).containsExactly(common, freeFallSeries);

        for (String view : g8.assessmentContract().viewIds()) {
            var expected = List.of(common, freeFallSeries);
            assertThat(g8.sectionAssessmentPolicy().voluntaryAssessmentsFor(view)).as(view)
                    .containsExactlyElementsOf(expected);
        }
        for (String neutral : List.of("de-he-gym-physics-gk", "de-he-gym-physics-lk")) {
            assertThat(g8.sectionAssessmentPolicy().voluntaryAssessmentsFor(neutral)).as(neutral)
                    .containsExactly(common, freeFallSeries);
        }
        for (String merged : List.of("merged:de-he-gym-sekii-physics-lk+de-he-gym-sekii-physics-gk",
                "merged:de-he-gym-sekii-physics-gk+de-he-gym-sekii-physics-lk")) {
            assertThat(g8.sectionAssessmentPolicy().voluntaryAssessmentsFor(merged))
                    .containsExactly(common, freeFallSeries);
        }
        assertThat(service.find(PHYSICS, "merged:de-he-gym-physics-lk-g8+another-view", MOTION)).isEmpty();
        assertThat(service.find(PHYSICS, "de-he-gym-physics-gk-g9", "physics-q1")).isEmpty();
        assertThat(service.find("mathematics", "de-he-gym-physics-gk-g9", MOTION)).isEmpty();
    }

    @Test
    void durationNeutralCrossStageOffersLearningMaterialsWhileTheFourPartAwardUsesItsOwnViews() throws IOException {
        var directory = Path.of("../curricula");
        var mapper = new ObjectMapper();
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        var views = new CompositionViewService(properties, mapper);
        var materials = UnitLearningMaterialService.fromRepository(directory, mapper);
        var g8Exercises = materials.find(PHYSICS, "de-he-gym-physics-gk-g8", MOTION).orElseThrow().exercises();
        for (String course : List.of("GK", "LK", "GK+LK")) {
            var scope = new LinkedHashMap<>(Map.of("schoolForm", "Gymnasium", "jurisdiction", "DE-HE",
                    "stage", "CrossStage", "courseProfile", course));
            String neutral = (String) views.findLearnerScopeView(PHYSICS, scope).get("viewId");
            assertThat(neutral).isEqualTo("GK+LK".equals(course)
                    ? "merged:de-he-gym-physics-lk+de-he-gym-physics-gk"
                    : "de-he-gym-physics-" + course.toLowerCase(Locale.ROOT));
            var material = materials.find(PHYSICS, neutral, MOTION).orElseThrow();
            assertThat(material.question("de")).isEqualTo("Ein Ball rollt vom Tisch. Wo landet er?");
            assertThat(material.exercises()).isEqualTo(g8Exercises);
            assertThat(material.flashcardGoalId()).isEqualTo("9f2f5ab8-0ae4-5792-b831-82a05af5895c");
            assertThat(materials.assessmentBindings(List.of(neutral))).isEmpty();
            assertThat(materials.assessmentBindingForReference("composition:" + neutral + ":structure:" + MOTION)).isEmpty();
            for (String duration : List.of("G8", "G9")) {
                scope.put("durationModel", duration);
                for (String stage : List.of("CrossStage", "SekII")) {
                    scope.put("stage", stage);
                    String selected = (String) views.findLearnerScopeView(PHYSICS, scope).get("viewId");
                    assertThat(selected).isNotEqualTo(neutral);
                    assertThat(materials.assessmentBindings(List.of(selected))).singleElement().satisfies(binding ->
                            assertThat(binding.contract().parts()).hasSize(4));
                }
            }
        }
    }

    @Test
    void changingOrRemovingARequiredPartDisablesTheVoluntarySectionException(@TempDir Path repository) throws IOException {
        var mapper = new ObjectMapper();
        var source = mapper.readTree(Path.of("../curricula/DE/Gymnasium/materials/physics/he-e1-motion-practice.json").toFile());
        var local = Files.createDirectories(repository.resolve("DE/Gymnasium/materials")).resolve("sample-practice.json");
        for (boolean removePart : List.of(false, true)) {
            var changed = source.deepCopy();
            var parts = (com.fasterxml.jackson.databind.node.ArrayNode) changed.at("/unit/assessmentContract/parts");
            if (removePart) parts.remove(0);
            else ((com.fasterxml.jackson.databind.node.ObjectNode) parts.get(0).get("material"))
                    .put("rubricRevision", "sha256:" + "b".repeat(64));
            mapper.writeValue(local.toFile(), changed);
            var material = UnitLearningMaterialService.fromRepository(repository, mapper)
                    .find(PHYSICS, "de-he-gym-physics-gk-g9", MOTION).orElseThrow();
            assertThat(material.assessmentContract()).isNotNull();
            assertThat(material.sectionAssessmentPolicy()).isNull();
        }
    }

    @Test
    void anUnknownViewOrRepeatedOrRequiredAdditionalGoalInvalidatesTheSectionPolicy(@TempDir Path repository) throws IOException {
        var mapper = new ObjectMapper();
        var source = mapper.readTree(Path.of("../curricula/DE/Gymnasium/materials/physics/he-e1-motion-practice.json").toFile());
        var local = Files.createDirectories(repository.resolve("DE/Gymnasium/materials")).resolve("sample-practice.json");
        String view = "de-he-gym-sekii-physics-lk";
        String common = source.at("/unit/sectionAssessmentPolicy/voluntaryAssessmentGoalIds/0").asText();
        String required = source.at("/unit/assessmentContract/parts/0/goalId").asText();
        for (var refs : List.of(Map.of("unknown-view", List.of(common)),
                Map.of(view, List.of(common)), Map.of(view, List.of(required)), Map.of(view, List.of("repeat", "repeat")))) {
            var changed = source.deepCopy();
            var policy = (com.fasterxml.jackson.databind.node.ObjectNode) changed.at("/unit/sectionAssessmentPolicy");
            policy.set("additionalVoluntaryAssessmentGoalIdsByView", mapper.valueToTree(refs));
            mapper.writeValue(local.toFile(), changed);
            assertThat(UnitLearningMaterialService.fromRepository(repository, mapper)
                    .find(PHYSICS, view, MOTION).orElseThrow().sectionAssessmentPolicy()).isNull();
        }
    }

    @Test
    void loadsOnlyTheLocalizedTitlePromptAndAnyAuthoredEvidenceCriteria() throws IOException {
        var mapper = new ObjectMapper();
        var curricula = Path.of("../curricula");
        var service = UnitLearningMaterialService.fromRepository(curricula, mapper);
        String cart = "DE/Gymnasium/materials/physics/motion-cart.json";
        var selected = new java.util.ArrayList<String>();
        var manifest = mapper.readTree(curricula.resolve("unit-learning-materials.json").toFile());
        for (JsonNode selection : manifest.required("sharedUnitExercises")) {
            if (cart.equals(selection.required("material").asText())) {
                selection.required("goalIds").forEach(id -> selected.add(id.asText()));
            }
        }
        assertThat(selected).containsExactlyInAnyOrder(
                "ce431132-dfc4-42c2-aff6-bd72035190f8",
                "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd",
                "1e459a1b-4159-5049-84eb-9928129c1610");
        for (String file : List.of(cart, "DE/Gymnasium/materials/physics/motion-tangent.json")) {
            var source = mapper.readTree(curricula.resolve(file).toFile());
            for (JsonNode exercise : source.required("exercises")) {
                String goalId = exercise.required("goalId").asText();
                if (cart.equals(file) && !selected.remove(goalId)) continue;
                for (String language : List.of("de", "en")) {
                    var projected = service.goalExercise(PHYSICS, goalId, language).orElseThrow();
                    assertCoachExercise(mapper, exercise.required(language), projected);
                }
            }
        }
        assertThat(selected).isEmpty();
        var firstDiagram = new java.util.LinkedHashSet<String>();
        for (String file : List.of("mathematik/motion-coordinates", "physics/motion-reading")) {
            var source = mapper.readTree(curricula.resolve("DE/Gymnasium/materials/" + file + ".json").toFile());
            String subject = source.required("landscapeId").asText();
            for (JsonNode exercise : source.required("exercises")) {
                String goal = exercise.required("goalId").asText();
                assertThat(firstDiagram.add(goal)).isTrue();
                for (String language : List.of("de", "en")) {
                    var value = service.goalExercise(subject, goal, language).orElseThrow();
                    assertCoachExercise(mapper, exercise.required(language), value);
                    assertThat(service.goalExercise("other", goal, language)).isEmpty();
                }
            }
        }
        assertThat(firstDiagram).containsExactlyInAnyOrder("80c232f1-8f72-5829-9dbe-5a610ccab3be",
                "25593605-5e13-55cc-9a05-8f3d737e15e9", "ae67bcf1-f3ee-50d6-9a12-25a159dff659",
                "13b338eb-f761-5817-9058-11043b9cb253", "af3d6bff-c5fb-4ec6-a9f0-c0be09fc9186");
        var actualSource = mapper.readTree(curricula.resolve("DE/Gymnasium/materials/physics/he-e1-motion-practice.json").toFile());
        for (String view : new String[] {"de-he-gym-physics-gk-g8", "de-he-gym-physics-gk-g9"}) {
            var material = service.find(PHYSICS, view, MOTION).orElseThrow();
            for (JsonNode exercise : actualSource.required("exercises")) {
                String goalId = exercise.required("goalId").asText();
                for (String language : new String[] {"de", "en"}) {
                    var localized = exercise.required(language);
                    var projected = material.exercise(goalId, language).orElseThrow();
                    assertCoachExercise(mapper, localized, projected);
                }
            }
            assertThat(material.exercise(material.assessmentGoalId(), "de")).isEmpty();
            assertThat(material.exercise(null, "de")).isEmpty();
        }
    }

    @Test
    void accelerationPracticeKeepsHintsAndSolutionsOutOfTheCoachContext() throws IOException {
        var mapper = new ObjectMapper();
        var curricula = Path.of("../curricula");
        var service = UnitLearningMaterialService.fromRepository(curricula, mapper);
        var physics = curricula.resolve("DE/Gymnasium/materials/physics");
        String acceleration = "e4b38061-1f28-43ad-8371-a3e7c0e81856";
        var goals = Map.of(
                "mean-acceleration", "19872eeb-cfb0-5251-9a54-faaccb780fe1",
                "acceleration", acceleration,
                "laws", "262f807a-30d0-503e-986f-856cbd048e8e",
                "windows", "677a192d-8bbe-57fc-bb7a-1c1ed5fba32b",
                "stopping", "4a2bf015-052b-4af0-aed7-324259fa1a8a",
                "throw", "fbecbd60-5db3-51e8-94be-d66b066ffa06");
        for (var entry : goals.entrySet()) {
            var source = mapper.readTree(physics.resolve("motion-" + entry.getKey() + ".json").toFile());
            assertThat(source.required("exercises").size()).isOne();
            var exercise = source.required("exercises").required(0);
            String goal = entry.getValue();
            assertThat(exercise.required("goalId").asText()).isEqualTo(goal);
            for (String language : List.of("de", "en")) {
                var projected = service.goalExercise(PHYSICS, goal, language).orElseThrow();
                assertAccelerationPrompt(mapper, exercise.required(language), projected, entry.getKey());
                assertThat(service.goalExercise("other", goal, language)).isEmpty();
            }
        }

        // The Hessian unit has its own optional exercise on the same goal as the ramp.
        var source = mapper.readTree(physics.resolve("he-e1-accelerated-and-free-fall.json").toFile());
        var fall = source.required("exercises").findParents("goalId").stream()
                .filter(row -> acceleration.equals(row.required("goalId").asText())).toList();
        assertThat(fall).hasSize(1);
        var views = source.required("unit").required("viewIds");
        assertThat(views.size()).isPositive();
        for (var view : views) {
            var material = service.find(PHYSICS, view.asText(), "physics-e1-accelerated-and-free-fall").orElseThrow();
            assertThat(material.exercises().get(acceleration).requiredForRegularLearning()).isFalse();
            for (String language : List.of("de", "en")) {
                var projected = material.exercise(acceleration, language).orElseThrow();
                assertAccelerationPrompt(mapper, fall.getFirst().required(language), projected, "acceleration");
                var ramp = service.goalExercise(PHYSICS, acceleration, language).orElseThrow();
                assertThat(projected.prompt()).isNotEqualTo(ramp.prompt());
                assertThat(material.exercise(goals.get("laws"), language)).isEmpty();
                assertThat(material.exercise(material.assessmentGoalId(), language)).isEmpty();
            }
        }
    }

    private static void assertAccelerationPrompt(ObjectMapper mapper, JsonNode localized, PracticeExercise projected,
            String topic) {
        assertCoachExercise(mapper, localized, projected);
        assertThat(projected.evidenceCriteria()).isNotEmpty();
        String criteria = String.join(" ", projected.evidenceCriteria());
        assertThat(projected.title() + " " + projected.prompt() + " " + criteria)
                .doesNotContain(localized.required("hint").asText(), localized.required("solution").asText());
        // Criteria may refer to a given reading, but must not supply a calculated value.
        var readings = java.util.regex.Pattern.compile("[+−-]?\\d+(?:[.,]\\d+)?(?: (?:m/s²|m/s|cm|ms|m|s))?");
        var given = readings.matcher(projected.prompt()).results().map(match -> match.group()).toList();
        readings.matcher(criteria).results().forEach(match -> assertThat(given).contains(match.group()));
        if ("acceleration".equals(topic)) {
            // Earlier criteria revealed the time, the vanishing velocity or the acceleration direction.
            assertThat(criteria).doesNotContainPattern("(?iu)\\b(null|zero|bergab|downhill|positiv|positive)\\b");
        } else if ("mean-acceleration".equals(topic)) {
            assertThat(criteria).doesNotContainPattern("(?iu)\\b(Umkehr|reversal|reverses)\\b");
        }
    }

    private static void assertCoachExercise(ObjectMapper mapper, JsonNode localized, Object projected) {
        var expected = mapper.createObjectNode();
        expected.set("title", localized.required("title"));
        expected.set("prompt", localized.required("prompt"));
        if (localized.has("evidenceCriteria")) expected.set("evidenceCriteria", localized.get("evidenceCriteria"));
        assertThat(mapper.<JsonNode>valueToTree(projected)).isEqualTo(expected);
    }
}
