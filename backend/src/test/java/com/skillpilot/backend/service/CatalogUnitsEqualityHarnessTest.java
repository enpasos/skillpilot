package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.function.Supplier;
import java.util.zip.GZIPOutputStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

/**
 * Before/after harness for "catalog clusters are units where a learner gets a Gymnasium subject without a view" (phase
 * 1, package C, step 1, 3 December 2026).
 *
 * <p>For every subject of the Gymnasium catalog, every Land and the stages Sek I, Sek II and both, it builds a learner
 * whose Personal Curriculum names that subject and scope. Shapes whose projection has no composition view are recorded
 * in full; of the shapes with a view the first two per subject are recorded as a sample. Each shape records the learner
 * scope, the declared units, the frontier without focus, the navigation options, the card step, mastery, the plan
 * resolution of every visible cluster of the subject, three progress steps without focus, a focus on the first cluster
 * below the subject root that resolves to goals, and a followed plan on that cluster with today's status (its unit
 * assignments). The unit-assessment pilot stays off: it binds sections of Hessian views only. Each part is written as
 * canonical JSON (gzip) and hashed; the digests of two runs are compared.
 *
 * <p>It runs only when {@code SKILLPILOT_CATALOG_EQUALITY_OUT} names a label: the dumps go to
 * {@code backend/build/catalog-equality/<label>/}. It uses only what main 01e2a8b3d2 has, so the same file runs on the
 * base commit ({@code ...=before}) and on the branch ({@code ...=after}).
 *
 * <p>Step 2 (the task rule on the catalog, 3 December 2026): each shape also records the task placements of the
 * learner's trees, where the build has them (absent on main). {@code SKILLPILOT_CATALOG_EQUALITY_AUTHORED=true} measures
 * the authored trees through package A's test-only flag, so two runs of one build differ by the task rule only;
 * {@code SKILLPILOT_CATALOG_EQUALITY_CLASS} ({@code catalog} or {@code view}, default both) records one class of shapes.
 *
 * <p>Review of package C (3 December 2026): {@code SKILLPILOT_CATALOG_EQUALITY_COURSE} sets the subject's course
 * filter (e.g. {@code LK}), so the upper-stage shapes that a view serves only with a course are recorded, and
 * {@code SKILLPILOT_CATALOG_EQUALITY_WITH} adds a second subject (a landscape ID) without a course: mixed enrolment.
 * The key of a shape names neither, so each setting is a run of its own label.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:catalog-units-equality;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
@EnabledIfEnvironmentVariable(named = "SKILLPILOT_CATALOG_EQUALITY_OUT", matches = "[A-Za-z0-9._-]+")
class CatalogUnitsEqualityHarnessTest {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final List<String> LANDS = List.of("DE-BW", "DE-BY", "DE-BE", "DE-BB", "DE-HB", "DE-HH", "DE-HE", "DE-MV",
            "DE-NI", "DE-NW", "DE-RP", "DE-SL", "DE-SN", "DE-ST", "DE-SH", "DE-TH");
    static final List<String> STAGES = List.of("SekI", "SekII", "CrossStage");
    static final int VIEW_SAMPLE_PER_SUBJECT = 2;
    static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");
    private static final ObjectMapper CANONICAL = new ObjectMapper()
            .configure(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS, true);

    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository learnerRepository;
    @Autowired MasteryRepository masteryRepository;
    @Autowired ObjectMapper json;

    private Path out;
    private final Map<String, Map<String, String>> digests = new TreeMap<>();
    private int sequence;

    record Subject(String landscapeId, String name, List<String> clusters) { }

    @Test
    void recordEveryCatalogShape() throws Exception {
        String label = System.getenv("SKILLPILOT_CATALOG_EQUALITY_OUT");
        out = Path.of("build/catalog-equality", label);
        Files.createDirectories(out.resolve("dumps"));
        List<Subject> subjects = new ArrayList<>();
        try (var files = Files.list(Path.of("../curricula/DE/Gymnasium/canonical"))) {
            for (Path file : files.filter(path -> path.toString().endsWith(".json")).sorted().toList()) {
                Map<String, Object> landscape = json.readValue(file.toFile(), new TypeReference<Map<String, Object>>() {});
                if (ROOT.equals(landscape.get("landscapeId"))) continue;
                subjects.add(new Subject((String) landscape.get("landscapeId"),
                        file.getFileName().toString().replace("DE_DEU_S_GYM_CANONICAL_", "").replace(".de.json", ""),
                        clustersInTreeOrder(landscape)));
            }
        }
        assertThat(subjects).hasSize(20);
        long started = System.nanoTime();
        if (Boolean.parseBoolean(System.getenv("SKILLPILOT_CATALOG_EQUALITY_AUTHORED"))) {
            Object target = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learners);
            ReflectionTestUtils.setField(target, "authoredTreesForTests", true);
        }
        String shapeClass = System.getenv().getOrDefault("SKILLPILOT_CATALOG_EQUALITY_CLASS", ".*");
        String only = System.getenv().getOrDefault("SKILLPILOT_CATALOG_EQUALITY_ONLY", ".*");
        Map<String, Object> coverage = new TreeMap<>();
        for (Subject subject : subjects) {
            int viewSamples = 0;
            for (String land : LANDS) {
                for (String stage : STAGES) {
                    String key = subject.name() + ":" + land + ":" + stage;
                    if (!key.matches(only)) continue;
                    Map<String, Object> scope = new LinkedHashMap<>(Map.of("jurisdiction", land, "stage", stage));
                    String probe = learner(scope, subject.landscapeId());
                    List<String> views = sorted(invoke(projection(probe), "compositionViewIds"));
                    if (!(views.isEmpty() ? "catalog" : "view").matches(shapeClass)) {
                        coverage.put(key, Map.of("views", views, "recorded", false));
                        continue;
                    }
                    if (!views.isEmpty() && viewSamples >= VIEW_SAMPLE_PER_SUBJECT) {
                        coverage.put(key, Map.of("views", views, "recorded", false));
                        continue;
                    }
                    if (!views.isEmpty()) viewSamples++;
                    measureShape((views.isEmpty() ? "catalog:" : "view:") + key, scope, subject);
                    coverage.put(key, Map.of("views", views, "recorded", true));
                }
            }
        }
        write("coverage.json", coverage);
        write("digests.json", digests);
        System.out.println("CatalogUnitsEqualityHarness milliseconds per part: " + partMillis);
        System.out.println("CatalogUnitsEqualityHarness: " + digests.size() + " shapes in "
                + (System.nanoTime() - started) / 1_000_000_000 + " s written to " + out.toAbsolutePath());
    }

    private void measureShape(String key, Map<String, Object> scope, Subject subject) throws Exception {
        Map<String, String> shapeDigests = new TreeMap<>();
        Map<String, Object> dump = new TreeMap<>();
        String learnerId = learner(scope, subject.landscapeId());
        Object projection = projection(learnerId);
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        List<String> clusters = subject.clusters().stream().filter(visible::containsKey).toList();
        part(dump, shapeDigests, "scope", () -> scope(projection));
        part(dump, shapeDigests, "declaredUnits", () -> declaredUnits(projection));
        if (Arrays.stream(projection.getClass().getDeclaredMethods()).anyMatch(method -> "taskPlacements".equals(method.getName()))) {
            part(dump, shapeDigests, "taskPlacements", () -> taskPlacements(projection));
        }
        part(dump, shapeDigests, "frontier", () -> frontier(learners.getUncompactedRichFrontier(learnerId)));
        part(dump, shapeDigests, "richFrontier", () -> frontier(learners.getRichFrontier(learnerId)));
        part(dump, shapeDigests, "navigation", () -> frontier(learners.getScopeNavigationOptions(learnerId)));
        part(dump, shapeDigests, "cardStep", () -> learners.getCardStepFacts(learnerId, "de"));
        part(dump, shapeDigests, "mastery", () -> new TreeMap<>(learners.getMastery(learnerId)));
        Map<String, Object> resolutions = new TreeMap<>();
        long resolveBegin = System.nanoTime();
        String focus = null;
        for (String cluster : clusters) {
            Object resolved = capture(() -> learners.resolveLearningPlanGoalIds(learnerId, subject.landscapeId(), List.of(cluster)));
            resolutions.put(cluster, resolved);
            if (focus == null && subject.clusters().indexOf(cluster) > 0 && resolved instanceof List<?> goals && !goals.isEmpty()) {
                focus = cluster;
            }
        }
        partMillis.merge("planResolution", (System.nanoTime() - resolveBegin) / 1_000_000, Long::sum);
        dump.put("planResolution", resolutions);
        shapeDigests.put("planResolution", sha(canonical(resolutions)));
        for (int step = 1; step <= 3; step++) {
            String at = "progress" + step + ".";
            List<FrontierGoal> frontier = learners.getUncompactedRichFrontier(learnerId);
            String next = frontier.stream().map(FrontierGoal::id).findFirst().orElse(null);
            if (next == null) break;
            part(dump, shapeDigests, at + "activate", () -> {
                learners.setActiveGoal(learnerId, next);
                return learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId();
            });
            part(dump, shapeDigests, at + "coachGoalContext", () -> {
                Learner learner = learnerRepository.findById(learnerId).orElseThrow();
                Set<String> published = new TreeSet<>(frontier.stream().map(FrontierGoal::id).toList());
                return learners.getCoachActiveGoalContext(learnerId, learner.getActiveGoalId(),
                        learner.getCoachStateRevision(), "de", published, true);
            });
            Learner learner = learnerRepository.findById(learnerId).orElseThrow();
            String done = learner.getActiveGoalId() == null ? next : learner.getActiveGoalId();
            masteryRepository.saveAndFlush(new Mastery(learner, done, 1.0));
            part(dump, shapeDigests, at + "frontier", () -> frontier(learners.getUncompactedRichFrontier(learnerId)));
            part(dump, shapeDigests, at + "cardStep", () -> learners.getCardStepFacts(learnerId, "de"));
            part(dump, shapeDigests, at + "mastery", () -> new TreeMap<>(learners.getMastery(learnerId)));
        }
        if (focus != null) {
            String cluster = focus;
            String focused = learner(scope, subject.landscapeId());
            part(dump, shapeDigests, "focus.set", () -> Map.of("cluster", cluster,
                    "planned", learners.setPlannedGoals(focused, Set.of(cluster))));
            part(dump, shapeDigests, "focus.frontier", () -> frontier(learners.getUncompactedRichFrontier(focused)));
            part(dump, shapeDigests, "focus.richFrontier", () -> frontier(learners.getRichFrontier(focused)));
            part(dump, shapeDigests, "focus.cardStep", () -> learners.getCardStepFacts(focused, "de"));
            String planLearner = learner(scope, subject.landscapeId());
            part(dump, shapeDigests, "plan", () -> followedPlan(planLearner, subject.landscapeId(), cluster));
            part(dump, shapeDigests, "plan.frontier", () -> frontier(learners.getUncompactedRichFrontier(planLearner)));
            part(dump, shapeDigests, "plan.todayStatus", () -> plans.getTodayStatus(planLearner, "de"));
        }
        digests.put(key, shapeDigests);
        String file = key.replaceAll("[^A-Za-z0-9._+-]", "_");
        try (var stream = new GZIPOutputStream(Files.newOutputStream(out.resolve("dumps").resolve(file + ".json.gz")))) {
            stream.write(CANONICAL.writerWithDefaultPrettyPrinter().writeValueAsBytes(json.convertValue(dump, Object.class)));
        }
    }

    private Object followedPlan(String learnerId, String subject, String cluster) {
        LocalDate day = LocalDate.now(BERLIN);
        List<String> goals = learners.resolveLearningPlanGoalIds(learnerId, subject, List.of(cluster));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setFollowLearningPlans(true);
        learnerRepository.saveAndFlush(learner);
        var request = new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(new LearnerLearningPlanApi.Block(
                "section", "learning", cluster, "Abschnitt", day, day.plusDays(27), null, goals, null, true)));
        var saved = plans.upsert(learnerId, subject, request, day);
        var read = plans.getPlan(learnerId, subject, day);
        Map<String, Object> result = new TreeMap<>();
        result.put("section", cluster);
        result.put("savedBlocks", json.convertValue(saved.blocks(), Object.class));
        result.put("readBlocks", json.convertValue(read.blocks(), Object.class));
        result.put("stale", read.stale());
        return result;
    }

    /** The subject's clusters (goals with children) in a depth-first walk of `contains` from its roots, first place. */
    @SuppressWarnings("unchecked")
    private static List<String> clustersInTreeOrder(Map<String, Object> landscape) {
        Map<String, Map<String, Object>> goals = new LinkedHashMap<>();
        for (Object raw : (List<Object>) landscape.get("goals")) {
            Map<String, Object> goal = (Map<String, Object>) raw;
            goals.put((String) goal.get("id"), goal);
        }
        List<String> order = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        for (var goal : goals.values()) {
            if (goal.get("tags") instanceof List<?> tags && tags.contains("root")) walk((String) goal.get("id"), goals, seen, order);
        }
        return order;
    }

    @SuppressWarnings("unchecked")
    private static void walk(String id, Map<String, Map<String, Object>> goals, Set<String> seen, List<String> order) {
        Map<String, Object> goal = goals.get(id);
        if (goal == null || !seen.add(id)) return;
        List<String> children = goal.get("contains") instanceof List<?> list ? (List<String>) list : List.of();
        if (children.isEmpty() && !"cluster".equals(goal.get("type"))) return;
        order.add(id);
        for (String child : children) {
            int colon = child.lastIndexOf(':');
            walk(goals.containsKey(child) || colon < 0 ? child : child.substring(colon + 1), goals, seen, order);
        }
    }

    private Map<String, Object> scope(Object projection) {
        Map<String, Object> scope = new TreeMap<>();
        for (String field : List.of("targetGoalIds", "prerequisiteOnlyGoalIds", "compositionViewIds",
                "extensionPreparations", "explicitExtensionLandscapeIds")) {
            scope.put(field, sorted(invoke(projection, field)));
        }
        scope.put("presentationRootGoalIds", invoke(projection, "presentationRootGoalIds"));
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        scope.put("visibleGoalOrder", List.copyOf(visible.keySet()));
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        scope.put("structuralGoals", sorted(structural.keySet()));
        Boolean applied = invoke(projection, "compositionViewApplied");
        scope.put("compositionViewApplied", applied);
        com.skillpilot.backend.completion.PersonalCurriculumLearningScope learning = invoke(projection, "learningScope");
        if (learning != null) {
            scope.put("seedAtomicGoalIds", sorted(learning.seedAtomicGoalIds()));
            scope.put("learningAtomicGoalIds", sorted(learning.learningAtomicGoalIds()));
        }
        return scope;
    }

    private Map<String, Object> declaredUnits(Object projection) {
        DeclaredCourseUnits declared = invoke(projection, "declaredUnits");
        Map<String, Object> result = new TreeMap<>();
        Map<String, Object> units = new TreeMap<>();
        for (var unit : declared.units()) {
            Map<String, Object> entry = new TreeMap<>();
            entry.put("scopeId", unit.scopeId());
            entry.put("label", unit.label());
            entry.put("labelEn", unit.labelEn());
            entry.put("atoms", sorted(unit.atoms()));
            entry.put("openingId", unit.openingId());
            entry.put("legacyScopeId", unit.legacyScopeId());
            units.put(unit.focusId(), entry);
        }
        result.put("units", units);
        Map<String, Object> paths = new TreeMap<>();
        declared.byAtom().forEach((atom, path) -> paths.put(atom, path.stream().map(DeclaredCourseUnits.Unit::focusId).toList()));
        result.put("paths", paths);
        result.put("rejectedOpenings", sorted(declared.rejectedOpenings()));
        return result;
    }

    /** The task placement of each learner tree by view ID: every task with section, outcome and unit, and the emptied sections. */
    private Map<String, Object> taskPlacements(Object projection) {
        Map<String, Object> placements = invoke(projection, "taskPlacements");
        Map<String, Object> result = new TreeMap<>();
        placements.forEach((viewId, placement) -> {
            Map<String, Object> entry = new TreeMap<>();
            entry.put("placements", json.convertValue(ReflectionTestUtils.invokeMethod(placement, "placements"), Object.class));
            entry.put("emptiedSections", new TreeMap<>((Map<String, ?>) ReflectionTestUtils.invokeMethod(placement, "emptiedSections")));
            result.put(viewId, entry);
        });
        return result;
    }

    private static List<Map<String, Object>> frontier(List<FrontierGoal> goals) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (FrontierGoal goal : goals) {
            Map<String, Object> entry = new TreeMap<>();
            entry.put("id", goal.id());
            entry.put("title", goal.title());
            entry.put("titleEn", goal.titleEn());
            entry.put("type", goal.type());
            entry.put("nodeKind", goal.nodeKind());
            entry.put("semanticKind", goal.semanticKind());
            entry.put("reason", goal.reason());
            entry.put("tags", goal.tags());
            entry.put("examReadyForSelection", goal.examReadyForSelection());
            entry.put("selectionGoalIds", goal.selectionGoalIds());
            entry.put("studyGuidance", goal.studyGuidance());
            result.add(entry);
        }
        return result;
    }

    private String learner(Map<String, Object> scope, String subject) throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("catalog-units-" + (++sequence));
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(false);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("selected", true);
        root.put("filterId", scope.get("jurisdiction"));
        root.put("stage", scope.get("stage"));
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, root);
        if ("CrossStage".equals(scope.get("stage"))) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        String course = System.getenv("SKILLPILOT_CATALOG_EQUALITY_COURSE");
        if (course != null && !course.isBlank()) entry.put("filterId", course);
        config.put(subject, entry);
        String with = System.getenv("SKILLPILOT_CATALOG_EQUALITY_WITH");
        if (with != null && !with.isBlank() && !with.equals(subject)) {
            config.put(with, new LinkedHashMap<>(Map.of("selected", true)));
        }
        config.put("__skillpilotPersonalizationFlow",
                Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(json.writeValueAsString(config));
        learnerRepository.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }

    private Object projection(String learnerId) {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        return ReflectionTestUtils.invokeMethod(learners, "getGoalProjection",
                learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
    }

    private final Map<String, Long> partMillis = new TreeMap<>();

    private void part(Map<String, Object> dump, Map<String, String> shapeDigests, String name, Supplier<Object> value) {
        long begin = System.nanoTime();
        Object captured = capture(value);
        partMillis.merge(name.replaceAll("[0-9]", ""), (System.nanoTime() - begin) / 1_000_000, Long::sum);
        dump.put(name, captured);
        shapeDigests.put(name, sha(canonical(captured)));
    }

    private static Object capture(Supplier<Object> value) {
        try {
            return value.get();
        } catch (ResponseStatusException refused) {
            return "refused " + refused.getStatusCode().value() + " " + refused.getReason();
        } catch (RuntimeException failure) {
            return "error " + failure.getClass().getSimpleName() + ": " + failure.getMessage();
        }
    }

    private String canonical(Object value) {
        try {
            return CANONICAL.writeValueAsString(json.convertValue(value, Object.class));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private void write(String name, Object value) throws Exception {
        Files.write(out.resolve(name), CANONICAL.writerWithDefaultPrettyPrinter().writeValueAsBytes(
                json.convertValue(value, Object.class)));
    }

    private static String sha(String text) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(text.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static List<String> sorted(Collection<String> ids) {
        return ids == null ? List.of() : ids.stream().sorted().toList();
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }
}
