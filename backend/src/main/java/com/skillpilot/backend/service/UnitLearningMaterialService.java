package com.skillpilot.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.ActiveGoalContext.PracticeExercise;
import com.skillpilot.backend.completion.UnitAssessmentContract;
import com.skillpilot.backend.completion.CompletionReviewBindings;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Optional;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Unit introductions, activity references, exercise prompts and lessons shared by the map and the coach. */
public final class UnitLearningMaterialService {
    private record Key(String landscape, String view, String node) {}
    public record AssessmentBinding(String landscapeId, String viewId, String compositionNodeId,
            UnitAssessmentContract contract) {}
    public record OrientationBinding(String landscapeId, String viewId, String compositionNodeId,
            String orientationGoalId, List<String> guidedStudyOrder, List<StudyRecommendation> studyRecommendations) {
        public OrientationBinding(String landscapeId, String viewId, String compositionNodeId,
                String orientationGoalId, List<String> guidedStudyOrder) {
            this(landscapeId, viewId, compositionNodeId, orientationGoalId, guidedStudyOrder, List.of());
        }
        public String sectionGoalId() { return "composition:" + viewId + ":structure:" + compositionNodeId; }
    }
    public record StudyRecommendation(String beforeGoalId, String afterGoalId) {}
    public record Intro(String question, String promise, String scene, String imageUrl, String imageAlt,
            List<String> topics) {
        public Intro { topics = topics == null ? List.of() : List.copyOf(topics); }
    }
    public record SectionAssessmentPolicy(String unitContractRevision, String requiredPartsFingerprint,
            List<String> voluntaryAssessmentGoalIds, Map<String, List<String>> additionalVoluntaryAssessmentGoalIdsByView) {
        public SectionAssessmentPolicy {
            voluntaryAssessmentGoalIds = List.copyOf(voluntaryAssessmentGoalIds);
            var bound = new HashMap<String, List<String>>();
            if (additionalVoluntaryAssessmentGoalIdsByView != null) {
                additionalVoluntaryAssessmentGoalIdsByView.forEach((view, ids) -> bound.put(view, List.copyOf(ids)));
            }
            additionalVoluntaryAssessmentGoalIdsByView = Map.copyOf(bound);
        }

        public List<String> voluntaryAssessmentsFor(String view) {
            // A merged view contains the selected goals of each of its participating views.
            var ids = new LinkedHashSet<>(voluntaryAssessmentGoalIds);
            for (String component : viewComponents(view)) {
                ids.addAll(additionalVoluntaryAssessmentGoalIdsByView.getOrDefault(component, List.of()));
            }
            return List.copyOf(ids);
        }
    }
    public record IndividualAssessmentOffer(String targetGoalId, String assessmentGoalId) { }
    public record Exercise(PracticeExercise german, PracticeExercise english, boolean requiredForRegularLearning,
            SharedExercise complete) { }
    /** One exercise with its hint and solution. Only the Cockpit reads it, never the coach context. */
    public record CompleteExercise(String title, String prompt, String hint, String solution, List<String> evidenceCriteria) { }
    /** Both languages of one complete exercise. */
    public record SharedExercise(CompleteExercise de, CompleteExercise en) { }

    public record Material(String flashcardGoalId, String assessmentGoalId, String orientationGoalId, Map<String, Intro> intro,
            Map<String, Exercise> exercises, UnitAssessmentContract assessmentContract,
            SectionAssessmentPolicy sectionAssessmentPolicy, List<String> guidedStudyOrder,
            List<IndividualAssessmentOffer> individualAssessmentOffers, List<StudyRecommendation> studyRecommendations) {
        public Material(String flashcardGoalId, String assessmentGoalId, String orientationGoalId, Map<String, Intro> intro,
                Map<String, Exercise> exercises, UnitAssessmentContract assessmentContract,
                SectionAssessmentPolicy sectionAssessmentPolicy, List<String> guidedStudyOrder) {
            this(flashcardGoalId, assessmentGoalId, orientationGoalId, intro, exercises, assessmentContract,
                    sectionAssessmentPolicy, guidedStudyOrder, List.of(), List.of());
        }
        public Material {
            individualAssessmentOffers = List.copyOf(individualAssessmentOffers);
            studyRecommendations = List.copyOf(studyRecommendations);
            intro = Map.copyOf(intro);
            exercises = Map.copyOf(exercises);
            guidedStudyOrder = List.copyOf(guidedStudyOrder);
        }

        public String question(String language) { return localized(language).question(); }
        public String promise(String language) { return localized(language).promise(); }
        public Intro introduction(String language) { return localized(language); }

        public Optional<PracticeExercise> exercise(String goalId, String language) {
            if (goalId == null) return Optional.empty();
            return Optional.ofNullable(exercises.get(goalId))
                    .map(exercise -> "en".equalsIgnoreCase(language) ? exercise.english() : exercise.german());
        }

        private Intro localized(String language) {
            return "en".equalsIgnoreCase(language) ? intro.get("en") : intro.get("de");
        }
    }

    private record GoalKey(String landscape, String goal) {}
    private record UnitExercises(String landscape, Map<String, Exercise> exercises) {}
    private final Map<GoalKey, Exercise> goalExercises;
    private final Map<String, Lesson> goalLessons;
    private final Map<Key, Material> materials;
    private final Map<String, String> reviewedPlanningReleases;

    // Explicit locations never participate in the implicit same-node fallback of older materials.
    private final Map<Key, Material> placed;

    private UnitLearningMaterialService(Map<Key, Material> materials, Map<Key, Material> placed,
            Map<String, String> reviewedPlanningReleases, Map<GoalKey, Exercise> goalExercises,
            Map<String, Lesson> goalLessons) {
        this.goalLessons = Map.copyOf(goalLessons);
        this.goalExercises = Map.copyOf(goalExercises);
        this.materials = Map.copyOf(materials);
        this.placed = Map.copyOf(placed);
        this.reviewedPlanningReleases = Map.copyOf(reviewedPlanningReleases);
    }

    public static UnitLearningMaterialService empty() {
        return new UnitLearningMaterialService(Map.of(), Map.of(), Map.of(), Map.of(), Map.of());
    }

    public static UnitLearningMaterialService fromRepository(Path directory, ObjectMapper mapper) throws IOException {
        Map<Key, Material> materials = new HashMap<>();
        Map<Key, Material> placed = new HashMap<>();
        Map<Path, UnitExercises> loaded = new HashMap<>();
        try (Stream<Path> files = materialFiles(directory, mapper)) {
            for (Path file : files.toList()) {
                JsonNode data = mapper.readTree(file.toFile());
                JsonNode version = data.get("schemaVersion");
                if (version != null && (!version.isNumber() || !(version.decimalValue().compareTo(BigDecimal.ONE) == 0
                        || version.decimalValue().compareTo(BigDecimal.valueOf(2)) == 0
                        || version.decimalValue().compareTo(BigDecimal.valueOf(3)) == 0
                        || version.decimalValue().compareTo(BigDecimal.valueOf(4)) == 0))) {
                    throw new IOException("Unsupported unit learning material version in " + file);
                }
                JsonNode unit = data.required("unit");
                int materialVersion = version == null ? 1 : version.asInt();
                boolean guidedEntry = materialVersion >= 2;
                if (guidedEntry) requiredText(unit, "orientationGoalId", file);
                for (JsonNode credit : unit.path("assessmentContract").path("planningCredits")) {
                    if (credit.has("orientation") && !guidedEntry) {
                        throw new IOException("An orientation credit requires version 2 unit learning material in " + file);
                    }
                }
                Map<String, Intro> intros = new HashMap<>();
                for (String language : new String[] {"de", "en"}) {
                    JsonNode intro = data.required("intro").required(language);
                    if (guidedEntry) {
                        for (String field : List.of("question", "promise", "scene", "imageUrl", "imageAlt")) {
                            requiredText(intro, field, file);
                        }
                        if (!intro.path("topics").isArray() || intro.path("topics").isEmpty()) {
                            throw new IOException("Missing unit introduction topics in " + file);
                        }
                    }
                    List<String> topics = mapper.readerForListOf(String.class).readValue(
                            intro.has("topics") ? intro.required("topics") : mapper.createArrayNode());
                    intros.put(language, new Intro(intro.required("question").asText(), intro.required("promise").asText(),
                            intro.path("scene").textValue(), intro.path("imageUrl").textValue(),
                            intro.path("imageAlt").textValue(), topics));
                }
                var exercises = readExercises(data.path("exercises"), materialVersion, file);
                Material material = new Material(unit.path("flashcardGoalId").textValue(),
                        unit.path("assessmentGoalId").textValue(), unit.path("orientationGoalId").textValue(),
                        intros, exercises,
                        unit.has("assessmentContract")
                                ? mapper.treeToValue(unit.required("assessmentContract"), UnitAssessmentContract.class)
                                : null, boundSectionPolicy(unit, mapper), readGuidedStudyOrder(data, materialVersion, file),
                        readIndividualOffers(data, materialVersion, exercises, file),
                        readStudyRecommendations(data, materialVersion, file));
                String landscape = unit.required("landscapeId").asText();
                loaded.put(file, new UnitExercises(landscape, material.exercises()));
                var index = unit.has("additionalPlacements") ? placed : materials;
                for (var entry : placements(unit, version == null ? 0 : materialVersion, file).entrySet()) {
                    Key key = new Key(landscape, entry.getKey(), entry.getValue());
                    if (materials.containsKey(key) || placed.containsKey(key)) {
                        throw new IllegalArgumentException("Duplicate unit material for " + key + " in " + file);
                    }
                    index.put(key, material);
                }
            }
        }
        Map<GoalKey, Exercise> shared = new HashMap<>();
        Map<String, Lesson> lessons = new HashMap<>();
        Map<String, String> reviewed = new HashMap<>();
        Path catalog = directory.resolve("unit-learning-materials.json");
        if (Files.isRegularFile(catalog)) {
            JsonNode inventory = mapper.readTree(catalog.toFile());
            if (inventory.has("sharedUnitExercises")) {
                shareUnitExercises(directory, catalog, inventory, loaded, shared);
            }
            if (inventory.has("goalExercises")) {
                for (Path file : materialPaths(directory, inventory.required("goalExercises"), catalog)) {
                    JsonNode data = mapper.readTree(file.toFile());
                    if (data.size() != 3 || !data.path("schemaVersion").isIntegralNumber()
                            || data.path("schemaVersion").intValue() != 1) {
                        throw new IOException("Invalid goal exercise file " + file);
                    }
                    String landscape = requiredText(data, "landscapeId", file);
                    var exercises = readExercises(data.required("exercises"), 1, file);
                    if (exercises.isEmpty()) throw new IOException("Missing goal exercises in " + file);
                    for (var entry : exercises.entrySet()) {
                        GoalKey key = new GoalKey(landscape, entry.getKey());
                        if (shared.putIfAbsent(key, entry.getValue()) != null) {
                            throw new IOException("Duplicate goal exercise for " + key);
                        }
                    }
                }
            }
            if (inventory.has("goalLessons")) {
                for (Path file : materialPaths(directory, inventory.required("goalLessons"), catalog)) {
                    readLessons(mapper.readTree(file.toFile()), file, lessons);
                }
            }
            var releases = inventory.path("reviewedPlanningReleases");
            if (releases.isObject()) releases.fields().forEachRemaining(entry -> {
                if (entry.getValue().isTextual()) reviewed.put(entry.getKey(), entry.getValue().asText());
            });
        }
        // An explicit merged location must not shadow a contract already provided by both source views.
        for (Key key : placed.keySet()) {
            if (key.view().startsWith("merged:") && Stream.of(viewComponents(key.view()))
                    .allMatch(view -> materials.containsKey(new Key(key.landscape(), view, key.node())))) {
                throw new IOException("Overlapping merged material at " + key);
            }
        }
        return new UnitLearningMaterialService(materials, placed, reviewed, shared, lessons);
    }

    /** The explanation of one learning goal with its worked example, in both languages. */
    public record Lesson(String de, String en) {
        public String in(String language) {
            return "en".equalsIgnoreCase(language) ? en : de;
        }
    }

    /** A lesson belongs to its goal wherever the goal is taught. It never changes the goal or its assessment. */
    private static void readLessons(JsonNode data, Path file, Map<String, Lesson> lessons) throws IOException {
        JsonNode entries = data.path("lessons");
        if (data.size() != 3 || !data.path("schemaVersion").isIntegralNumber() || data.path("schemaVersion").intValue() != 1
                || !entries.isArray() || entries.isEmpty()) {
            throw new IOException("Invalid goal lesson file " + file);
        }
        requiredText(data, "landscapeId", file);
        for (JsonNode entry : entries) {
            String goal = requiredText(entry, "goalId", file);
            if (lessons.putIfAbsent(goal, new Lesson(requiredText(entry, "de", file), requiredText(entry, "en", file))) != null) {
                throw new IOException("Duplicate goal lesson for " + goal);
            }
        }
    }

    public Optional<Lesson> goalLesson(String goalId) {
        return goalId == null ? Optional.empty() : Optional.ofNullable(goalLessons.get(goalId));
    }

    /** References select exercises from already loaded units, never additional files or unit policies. */
    private static void shareUnitExercises(Path directory, Path catalog, JsonNode inventory,
            Map<Path, UnitExercises> loaded, Map<GoalKey, Exercise> shared) throws IOException {
        JsonNode entries = inventory.required("sharedUnitExercises");
        if (!entries.isArray()) throw new IOException("Expected an array of shared unit exercises");
        JsonNode names = inventory.required("materials");
        var paths = materialPaths(directory, names, catalog);
        Map<String, UnitExercises> sources = new HashMap<>();
        for (int i = 0; i < paths.size(); i++) {
            String name = names.get(i).textValue();
            UnitExercises source = loaded.get(paths.get(i));
            if (source == null || sources.putIfAbsent(name, source) != null) {
                throw new IOException("Missing or repeated unit material " + name);
            }
        }
        for (JsonNode entry : entries) {
            String name = entry.path("material").textValue();
            JsonNode ids = entry.path("goalIds");
            if (!entry.isObject() || entry.size() != 2 || name == null || name.isBlank()
                    || !ids.isArray() || ids.isEmpty()) {
                throw new IOException("Invalid shared unit exercise selection");
            }
            UnitExercises source = sources.remove(name);
            if (source == null || source.landscape().isBlank()) {
                throw new IOException("Unknown or repeated unit exercise source " + name);
            }
            for (JsonNode id : ids) {
                String goal = id.textValue();
                Exercise exercise = goal == null ? null : source.exercises().get(goal);
                if (exercise == null || exercise.requiredForRegularLearning()) {
                    throw new IOException("Expected an optional exercise for " + id + " in " + name);
                }
                GoalKey key = new GoalKey(source.landscape(), goal);
                if (shared.putIfAbsent(key, exercise) != null) {
                    throw new IOException("Duplicate goal exercise for " + key);
                }
            }
        }
    }

    /** Optional practice follows the active goal. It never adds a target or grants credit. */
    public Optional<PracticeExercise> goalExercise(String landscapeId, String goalId, String language) {
        return Optional.ofNullable(goalExercises.get(new GoalKey(landscapeId, goalId)))
                .map(exercise -> "en".equalsIgnoreCase(language) ? exercise.english() : exercise.german());
    }

    /** The same exercise for the Cockpit, which loads it when the goal is opened. */
    public Optional<SharedExercise> sharedExercise(String landscapeId, String goalId) {
        return Optional.ofNullable(goalExercises.get(new GoalKey(landscapeId, goalId)))
                .map(Exercise::complete);
    }

    public boolean isReviewedPlanningRelease(com.skillpilot.backend.completion.UnitPlanningRelease release) {
        return release != null && release.review() != null && release.review().sha256() != null
                && release.review().sha256().equals(reviewedPlanningReleases.get(release.fingerprint()));
    }

    private static Stream<Path> materialFiles(Path directory, ObjectMapper mapper) throws IOException {
        Path catalog = directory.resolve("unit-learning-materials.json");
        if (!Files.exists(catalog)) {
            // Older repository releases shipped the initial materials in this folder.
            Path previous = directory.resolve("DE/Gymnasium/materials");
            return Files.isDirectory(previous) ? Files.walk(previous).filter(Files::isRegularFile)
                    .filter(path -> path.getFileName().toString().endsWith("-practice.json")) : Stream.empty();
        }
        JsonNode data = mapper.readTree(catalog.toFile());
        if (data.path("schemaVersion").asInt() != 1 || !data.path("materials").isArray()) {
            throw new IOException("Invalid unit material catalog " + catalog);
        }
        return materialPaths(directory, data.required("materials"), catalog).stream();
    }

    private static List<Path> materialPaths(Path directory, JsonNode paths, Path catalog) throws IOException {
        if (!paths.isArray()) throw new IOException("Expected an array of material paths in " + catalog);
        Path root = directory.toRealPath();
        var files = new ArrayList<Path>();
        for (JsonNode entry : paths) {
            if (!entry.isTextual() || entry.asText().isBlank() || Path.of(entry.asText()).isAbsolute()) {
                throw new IOException("Expected a repository-relative unit material path in " + catalog);
            }
            Path file = root.resolve(entry.asText()).normalize();
            if (!file.startsWith(root) || !Files.isRegularFile(file) || !file.toRealPath().startsWith(root)) {
                throw new IOException("Missing or out-of-scope unit material " + entry.asText());
            }
            files.add(file);
        }
        return files;
    }

    private static List<IndividualAssessmentOffer> readIndividualOffers(JsonNode data, int version,
            Map<String, Exercise> exercises, Path file) {
        var offers = data.path("individualAssessmentOffers");
        if (offers.isMissingNode()) return List.of();
        if (version < 3 || !offers.isArray() || offers.isEmpty()) {
            throw new IllegalArgumentException("Expected a version 3 individualAssessmentOffers list in " + file);
        }
        var result = new ArrayList<IndividualAssessmentOffer>();
        var assessments = new LinkedHashSet<String>();
        for (JsonNode entry : offers) {
            var target = requiredText(entry, "targetGoalId", file);
            var assessment = requiredText(entry, "assessmentGoalId", file);
            if (entry.size() != 2 || !exercises.containsKey(target) || target.equals(assessment) || !assessments.add(assessment)
                    || assessment.equals(data.required("unit").path("assessmentGoalId").textValue())) {
                throw new IllegalArgumentException("Invalid individual assessment offer in " + file);
            }
            result.add(new IndividualAssessmentOffer(target, assessment));
        }
        return List.copyOf(result);
    }

    public boolean hasIndividualOfferIn(Collection<String> goalIds) {
        return materials.values().stream().flatMap(material -> material.individualAssessmentOffers().stream())
                .anyMatch(offer -> goalIds.contains(offer.assessmentGoalId()));
    }

    private static List<String> readGuidedStudyOrder(JsonNode data, int version, Path file) {
        JsonNode entries = data.path("guidedStudyOrder");
        if (entries.isMissingNode()) return List.of();
        if (version < 3 || !entries.isArray() || entries.size() < 2) {
            throw new IllegalArgumentException("Expected a version 3 guidedStudyOrder with at least two goals in " + file);
        }
        var ids = new LinkedHashSet<String>();
        String opening = data.required("unit").path("orientationGoalId").textValue();
        for (JsonNode entry : entries) {
            String id = entry.textValue();
            if (id == null || id.isBlank() || !id.equals(id.strip()) || id.equals(opening) || !ids.add(id)) {
                throw new IllegalArgumentException("Invalid or repeated guidedStudyOrder goal in " + file);
            }
        }
        if (!ids.getLast().equals(data.required("unit").path("assessmentGoalId").textValue())) {
            throw new IllegalArgumentException("guidedStudyOrder must end with the unit's assessmentGoalId in " + file);
        }
        return List.copyOf(ids);
    }

    private static List<StudyRecommendation> readStudyRecommendations(JsonNode data, int version, Path file) {
        JsonNode entries = data.path("studyRecommendations");
        if (entries.isMissingNode()) return List.of();
        if (version < 4 || !entries.isArray()) {
            throw new IllegalArgumentException("Expected a version 4 studyRecommendations list in " + file);
        }
        var recommendations = new LinkedHashSet<StudyRecommendation>();
        for (JsonNode entry : entries) {
            String before = readRecommendationGoalId(entry.path("beforeGoalId"));
            String after = readRecommendationGoalId(entry.path("afterGoalId"));
            if (entry.size() != 2 || before == null || after == null || before.equals(after)
                    || !recommendations.add(new StudyRecommendation(before, after))) {
                throw new IllegalArgumentException("Invalid or repeated studyRecommendations pair in " + file);
            }
        }
        var remaining = new ArrayList<>(recommendations);
        while (!remaining.isEmpty()) {
            var successors = remaining.stream().map(StudyRecommendation::afterGoalId).collect(Collectors.toSet());
            if (!remaining.removeIf(pair -> !successors.contains(pair.beforeGoalId()))) {
                throw new IllegalArgumentException("Cycle in studyRecommendations in " + file);
            }
        }
        return List.copyOf(recommendations);
    }

    private static String readRecommendationGoalId(JsonNode field) {
        String value = field.textValue();
        if (value == null || !value.matches("[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}")) return null;
        return value.toLowerCase(Locale.ROOT);
    }

    private static Map<String, Exercise> readExercises(JsonNode entries, int version, Path file) {
        if (entries.isMissingNode()) return Map.of();
        if (!entries.isArray()) throw new IllegalArgumentException("Expected array of unit exercises in " + file);
        Map<String, Exercise> exercises = new HashMap<>();
        for (JsonNode entry : entries) {
            String goal = requiredText(entry, "goalId", file);
            JsonNode required = entry.path("requiredForRegularLearning");
            if (!required.isMissingNode() && (version < 3 || !required.isBoolean())) {
                throw new IllegalArgumentException("Regular learning requirement needs a version 3 boolean in " + file);
            }
            PracticeExercise german = readExercise(entry.required("de"), file);
            PracticeExercise english = readExercise(entry.required("en"), file);
            var exercise = new Exercise(german, english, required.asBoolean(false),
                    new SharedExercise(complete(german, entry.required("de")), complete(english, entry.required("en"))));
            if (exercises.putIfAbsent(goal, exercise) != null) {
                throw new IllegalArgumentException("Duplicate exercise for " + goal + " in " + file);
            }
        }
        return exercises;
    }

    private static CompleteExercise complete(PracticeExercise exercise, JsonNode entry) {
        return new CompleteExercise(exercise.title(), exercise.prompt(), entry.path("hint").asText(""),
                entry.path("solution").asText(""), exercise.evidenceCriteria());
    }

    private static PracticeExercise readExercise(JsonNode entry, Path file) {
        var criteria = new ArrayList<String>();
        var authored = entry.path("evidenceCriteria");
        if (!authored.isMissingNode()) {
            if (!authored.isArray()) throw new IllegalArgumentException("Expected evidence criteria in " + file);
            for (var criterion : authored) {
                if (!criterion.isTextual() || criterion.textValue().isBlank()) {
                    throw new IllegalArgumentException("Expected a written evidence criterion in " + file);
                }
                criteria.add(criterion.textValue());
            }
        }
        return new PracticeExercise(requiredText(entry, "title", file), requiredText(entry, "prompt", file), criteria);
    }

    private static String requiredText(JsonNode entry, String field, Path file) {
        String value = entry.path(field).textValue();
        if (value == null || value.isBlank()) throw new IllegalArgumentException("Missing " + field + " in " + file);
        return value;
    }

    private static SectionAssessmentPolicy boundSectionPolicy(JsonNode unit, ObjectMapper mapper) {
        if (!unit.has("sectionAssessmentPolicy")) return null;
        try {
            var policy = mapper.treeToValue(unit.required("sectionAssessmentPolicy"), SectionAssessmentPolicy.class);
            var contract = unit.required("assessmentContract");
            String fingerprint = CompletionReviewBindings.canonicalHash(contract.required("parts"), mapper);
            var viewIds = mapper.readerForListOf(String.class).<List<String>>readValue(contract.required("viewIds"));
            var required = new LinkedHashSet<String>();
            contract.required("parts").forEach(part -> required.add(part.required("goalId").asText()));
            var common = policy.voluntaryAssessmentGoalIds();
            if (!viewIds.containsAll(policy.additionalVoluntaryAssessmentGoalIdsByView().keySet())
                    || common.size() != new LinkedHashSet<>(common).size()
                    || Stream.concat(common.stream(),
                            policy.additionalVoluntaryAssessmentGoalIdsByView().values().stream().flatMap(List::stream))
                            .anyMatch(id -> id.isBlank() || required.contains(id))) return null;
            for (var scoped : policy.additionalVoluntaryAssessmentGoalIdsByView().values()) {
                if (scoped.isEmpty() || scoped.size() != new LinkedHashSet<>(scoped).size()
                        || scoped.stream().anyMatch(common::contains)) return null;
            }
            return fingerprint.equals(policy.requiredPartsFingerprint())
                    && contract.required("revision").asText().equals(policy.unitContractRevision()) ? policy : null;
        } catch (Exception invalidBinding) {
            // Ordinary section requirements remain in force for an unreadable or unbound exception.
            return null;
        }
    }

    private static Map<String, String> placements(JsonNode unit, int version, Path file) throws IOException {
        var result = new HashMap<String, String>();
        String node = unit.required("compositionNodeId").asText();
        for (JsonNode view : unit.required("viewIds")) {
            if (result.put(view.asText(), node) != null) {
                throw new IllegalArgumentException("Duplicate unit material for " + view + " in " + file);
            }
        }
        JsonNode extra = unit.get("additionalPlacements");
        if (extra == null) return result;
        // Only a plain v1 introduction and exercises can be shared. No assessment or deck binding.
        if (version != 1 || unit.size() != 4 || result.size() != 1 || !extra.isObject() || extra.isEmpty()) {
            throw new IOException("Additional placements require plain v1 material in " + file);
        }
        var entries = extra.fieldNames();
        while (entries.hasNext()) {
            String id = entries.next();
            if (result.put(id, requiredText(extra, id, file)) != null) {
                throw new IOException("Repeated material placement " + id + " in " + file);
            }
        }
        for (String id : result.keySet()) {
            if (!id.startsWith("merged:")) continue;
            String[] sources = viewComponents(id);
            if (sources.length != 2 || sources[0].compareTo(sources[1]) >= 0
                    || !result.keySet().containsAll(List.of(sources))) {
                throw new IOException("Expected two sorted source placements for " + id + " in " + file);
            }
        }
        return result;
    }

    private static String[] viewComponents(String viewId) {
        return viewId.startsWith("merged:") ? viewId.substring(7).split("\\+", -1) : new String[] {viewId};
    }

    public Optional<Material> find(String landscapeId, String viewId, String compositionNodeId) {
        if (viewId == null || viewId.isBlank()) return Optional.empty();
        String[] views = viewComponents(viewId);
        String exact = views.length == 2 && views[0].compareTo(views[1]) > 0
                ? "merged:" + views[1] + "+" + views[0] : viewId;
        Material explicit = placed.get(new Key(landscapeId, exact, compositionNodeId));
        if (explicit != null) return Optional.of(explicit);
        Material selected = materials.get(new Key(landscapeId, views[0], compositionNodeId));
        for (String view : views) {
            if (selected == null || !selected.equals(materials.get(new Key(landscapeId, view, compositionNodeId)))) {
                return Optional.empty();
            }
        }
        return Optional.of(selected);
    }

    /** Recognizes unit markers even when their authored views are not currently selected. */
    public boolean isUnitOrientationGoal(String goalId) {
        return goalId != null && materials.values().stream()
                .anyMatch(material -> goalId.equals(material.orientationGoalId()));
    }

    /** Authored entry markers for the actual projected views, including exact merged-view bindings. */
    public List<OrientationBinding> orientationBindings(Collection<String> viewIds) {
        var result = new ArrayList<OrientationBinding>();
        var scopes = materials.keySet().stream().map(key -> new Key(key.landscape(), "", key.node()))
                .distinct().sorted(java.util.Comparator.comparing(Key::landscape).thenComparing(Key::node)).toList();
        for (String view : viewIds.stream().sorted().toList()) {
            for (var scope : scopes) {
                find(scope.landscape(), view, scope.node())
                        .filter(material -> material.orientationGoalId() != null && !material.orientationGoalId().isBlank())
                        .ifPresent(material -> result.add(new OrientationBinding(scope.landscape(), view, scope.node(),
                                material.orientationGoalId(), material.guidedStudyOrder(), material.studyRecommendations())));
            }
        }
        return List.copyOf(result);
    }

    /** Current view bindings, independent of a learner's temporary focus or chosen route. */
    public List<AssessmentBinding> assessmentBindings(Collection<String> viewIds) {
        var result = new ArrayList<AssessmentBinding>();
        var scopes = materials.keySet().stream().map(key -> new Key(key.landscape(), "", key.node()))
                .distinct().sorted(java.util.Comparator.comparing(Key::landscape).thenComparing(Key::node)).toList();
        for (String view : viewIds.stream().sorted().toList()) {
            for (var scope : scopes) {
                find(scope.landscape(), view, scope.node()).map(Material::assessmentContract)
                        .filter(contract -> contract.appliesTo(view))
                        .ifPresent(contract -> result.add(new AssessmentBinding(scope.landscape(), view, scope.node(), contract)));
            }
        }
        return List.copyOf(result);
    }

    /** Exact catalog lookup; absence needs no traversal of the composition tree. */
    public Optional<AssessmentBinding> assessmentBindingForReference(String reference) {
        if (reference == null || !reference.startsWith("composition:")) return Optional.empty();
        int marker = reference.indexOf(":structure:", "composition:".length());
        if (marker < 0) return Optional.empty();
        String view = reference.substring("composition:".length(), marker);
        String node = reference.substring(marker + ":structure:".length());
        return materials.keySet().stream().filter(key -> node.equals(key.node())).map(Key::landscape).distinct()
                .sorted().map(landscape -> find(landscape, view, node).map(Material::assessmentContract)
                    .filter(contract -> contract.appliesTo(view))
                    .map(contract -> new AssessmentBinding(landscape, view, node, contract)))
                .flatMap(Optional::stream).findFirst();
    }
}
