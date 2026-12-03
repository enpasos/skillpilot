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
import java.util.Collection;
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
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

/**
 * Before/after harness for "every section of a view is a learning unit" (phase 1, 3 December 2026).
 *
 * <p>For every authored view of Mathematics, Physics, Chemistry, Biology and Economics it builds a learner whose
 * Personal Curriculum names exactly that view's scope, and for every Grundkurs/Leistungskurs pair one learner with both
 * courses (the merged view). For each such learner, with the unit-assessment pilot off and on, it records the learner
 * scope, the frontier, the navigation options, the card step, the plan resolution of every section of the learner's
 * views, three progress steps (active goal, coach goal context, a stored result, the frontier and mastery after it) and a
 * stored plan on one section followed by the learner. Each part is written as canonical JSON (gzip) and hashed; the
 * digests of two runs are compared with any JSON diff.
 *
 * <p>It runs only when {@code SKILLPILOT_UNIT_EQUALITY_OUT} names a label: the dumps go to
 * {@code backend/build/unit-equality/<label>/}. Rerun: check out the base commit and the branch, run
 * {@code SKILLPILOT_UNIT_EQUALITY_OUT=before ./gradlew --no-daemon test --tests '*SectionUnitsEqualityHarnessTest'} in the
 * first and {@code ...=after} in the second, and compare {@code digests.json}.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:section-units-equality;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
@EnabledIfEnvironmentVariable(named = "SKILLPILOT_UNIT_EQUALITY_OUT", matches = "[A-Za-z0-9._-]+")
class SectionUnitsEqualityHarnessTest {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final List<String> SUBJECT_FOLDERS = List.of("biologie", "chemie", "mathematik", "physik", "wirtschaft");
    static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");
    private static final ObjectMapper CANONICAL = new ObjectMapper()
            .configure(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS, true);

    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository learnerRepository;
    @Autowired MasteryRepository masteryRepository;
    @Autowired CompositionViewService compositionViews;
    @Autowired ObjectMapper json;

    private Path out;
    private final Map<String, Map<String, String>> digests = new TreeMap<>();
    private int sequence;

    @Test
    void recordEveryViewAndShape() throws Exception {
        String label = System.getenv("SKILLPILOT_UNIT_EQUALITY_OUT");
        out = Path.of("build/unit-equality", label);
        Files.createDirectories(out.resolve("dumps"));
        Path views = Path.of("../curricula/DE/Gymnasium/composition-views");
        List<Map<String, Object>> authored = new ArrayList<>();
        for (String folder : SUBJECT_FOLDERS) {
            try (var files = Files.walk(views.resolve(folder))) {
                for (Path file : files.filter(path -> path.toString().endsWith(".view.json")).sorted().toList()) {
                    authored.add(json.readValue(file.toFile(), new TypeReference<Map<String, Object>>() {}));
                }
            }
        }
        assertThat(authored).hasSize(289);
        long started = System.nanoTime();
        // An optional pattern narrows a run to some shapes (a quick check); a full run leaves it unset.
        String only = System.getenv().getOrDefault("SKILLPILOT_UNIT_EQUALITY_ONLY", ".*");
        Map<String, Object> coverage = new TreeMap<>();
        for (var view : authored) {
            String key = "view:" + view.get("viewId");
            if (!key.matches(only)) continue;
            coverage.put(key, measureShape(key, scopeOf(view), (String) view.get("landscapeId"), courseOf(view)));
        }
        // Grundkurs and Leistungskurs of one subject, Land, stage and duration model, chosen together (the merged view).
        Map<String, List<Map<String, Object>>> pairs = new TreeMap<>();
        for (var view : authored) {
            String course = courseOf(view);
            if (!"GK".equals(course) && !"LK".equals(course)) continue;
            Map<String, Object> scope = new TreeMap<>(scopeOf(view));
            scope.remove("courseProfile");
            pairs.computeIfAbsent(view.get("landscapeId") + " " + scope, ignored -> new ArrayList<>()).add(view);
        }
        for (var entry : pairs.entrySet()) {
            if (entry.getValue().size() != 2) continue;
            var view = entry.getValue().getFirst();
            String key = "merged:" + entry.getValue().stream().map(member -> String.valueOf(member.get("viewId"))).sorted()
                    .reduce((left, right) -> left + "+" + right).orElseThrow();
            if (!key.matches(only)) continue;
            coverage.put(key, measureShape(key, scopeOf(view), (String) view.get("landscapeId"), "GK+LK"));
        }
        write("resolved-views.json", coverage);
        write("digests.json", digests);
        System.out.println("SectionUnitsEqualityHarness: " + digests.size() + " shapes in "
                + (System.nanoTime() - started) / 1_000_000_000 + " s written to " + out.toAbsolutePath());
    }

    /** The views the shape resolved to; every part of the shape is written and hashed. */
    private Object measureShape(String key, Map<String, Object> scope, String subject, String course) throws Exception {
        Map<String, String> shapeDigests = new TreeMap<>();
        Map<String, Object> dump = new TreeMap<>();
        Object resolved = null;
        for (boolean pilot : List.of(false, true)) {
            pilot(pilot);
            String prefix = pilot ? "pilotOn." : "pilotOff.";
            String learnerId = learner(scope, subject, course);
            Object projection = projection(learnerId);
            if (!pilot) {
                resolved = capture(() -> sorted(invoke(projection, "compositionViewIds")));
                part(dump, shapeDigests, "scope", () -> scope(projection));
                part(dump, shapeDigests, "declaredUnits", () -> declaredUnits(projection));
            }
            part(dump, shapeDigests, prefix + "frontier", () -> frontier(learners.getUncompactedRichFrontier(learnerId)));
            part(dump, shapeDigests, prefix + "richFrontier", () -> frontier(learners.getRichFrontier(learnerId)));
            part(dump, shapeDigests, prefix + "navigation", () -> frontier(learners.getScopeNavigationOptions(learnerId)));
            part(dump, shapeDigests, prefix + "cardStep", () -> learners.getCardStepFacts(learnerId, "de"));
            part(dump, shapeDigests, prefix + "mastery", () -> new TreeMap<>(learners.getMastery(learnerId)));
            part(dump, shapeDigests, prefix + "planResolution", () -> planResolution(learnerId, subject, projection));
            for (int step = 1; step <= 3; step++) {
                String at = prefix + "progress" + step + ".";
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
            String planLearner = learner(scope, subject, course);
            part(dump, shapeDigests, prefix + "plan", () -> followedPlan(planLearner, subject, projection(planLearner)));
            part(dump, shapeDigests, prefix + "plan.frontier", () -> frontier(learners.getUncompactedRichFrontier(planLearner)));
            part(dump, shapeDigests, prefix + "plan.todayStatus", () -> plans.getTodayStatus(planLearner, "de"));
        }
        pilot(false);
        digests.put(key, shapeDigests);
        String file = key.replaceAll("[^A-Za-z0-9._+-]", "_");
        if (file.length() > 180) file = file.substring(0, 120) + "-" + sha(key).substring(0, 16);
        try (var stream = new GZIPOutputStream(Files.newOutputStream(out.resolve("dumps").resolve(file + ".json.gz")))) {
            stream.write(CANONICAL.writerWithDefaultPrettyPrinter().writeValueAsBytes(json.convertValue(dump, Object.class)));
        }
        return resolved;
    }

    private Object followedPlan(String learnerId, String subject, Object projection) {
        // The first section below a view root, in tree order, whose complete selection holds goals of the subject.
        LocalDate day = LocalDate.now(BERLIN);
        for (var view : learnerViews(projection).entrySet()) {
            for (String node : structureIds(view.getValue().get("rootNodes"), 1)) {
                String section = "composition:" + view.getKey() + ":structure:" + node;
                List<String> goals;
                try {
                    goals = learners.resolveLearningPlanGoalIds(learnerId, subject, List.of(section));
                } catch (ResponseStatusException refused) {
                    continue;
                }
                if (goals.isEmpty()) continue;
                Learner learner = learnerRepository.findById(learnerId).orElseThrow();
                learner.setFollowLearningPlans(true);
                learnerRepository.saveAndFlush(learner);
                var request = new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(new LearnerLearningPlanApi.Block(
                        "section", "learning", section, "Abschnitt", day, day.plusDays(27), null, goals, null, true)));
                var saved = plans.upsert(learnerId, subject, request, day);
                var read = plans.getPlan(learnerId, subject, day);
                Map<String, Object> result = new TreeMap<>();
                result.put("section", section);
                result.put("savedBlocks", json.convertValue(saved.blocks(), Object.class));
                result.put("readBlocks", json.convertValue(read.blocks(), Object.class));
                result.put("stale", read.stale());
                return result;
            }
        }
        return "no section with goals";
    }

    private Map<String, Object> planResolution(String learnerId, String subject, Object projection) {
        Map<String, Object> result = new TreeMap<>();
        for (var view : learnerViews(projection).entrySet()) {
            for (String node : structureIds(view.getValue().get("rootNodes"), 0)) {
                String section = "composition:" + view.getKey() + ":structure:" + node;
                Object resolved;
                try {
                    resolved = learners.resolveLearningPlanGoalIds(learnerId, subject, List.of(section));
                } catch (ResponseStatusException refused) {
                    resolved = "refused " + refused.getStatusCode().value() + " " + refused.getReason();
                }
                result.put(section, resolved);
            }
        }
        return result;
    }

    /** The learner's filtered views, or for a view without extensions the views of the projection by their ID. */
    private Map<String, Map<String, Object>> learnerViews(Object projection) {
        Map<String, Map<String, Object>> stored = invoke(projection, "learnerViews");
        Map<String, Map<String, Object>> views = new TreeMap<>(stored);
        for (String id : sorted(invoke(projection, "compositionViewIds"))) {
            if (views.containsKey(id)) continue;
            Map<String, Object> view = compositionViews.findViewById(id);
            if (view != null) views.put(id, view);
        }
        return views;
    }

    /** The structure node IDs of a tree in tree order, from the given depth on (0 = the roots). */
    private static List<String> structureIds(Object nodes, int fromDepth) {
        List<String> ids = new ArrayList<>();
        collectStructures(nodes, 0, fromDepth, ids);
        return ids;
    }

    private static void collectStructures(Object nodes, int depth, int fromDepth, List<String> ids) {
        if (!(nodes instanceof List<?> list)) return;
        for (Object raw : list) {
            if (!(raw instanceof Map<?, ?> node) || !"structure".equals(node.get("kind"))) continue;
            if (depth >= fromDepth) ids.add(String.valueOf(node.get("id")));
            collectStructures(node.get("children"), depth + 1, fromDepth, ids);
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
        Map<String, LearningGoal> canonical = invoke(projection, "canonicalPrerequisiteGoals");
        scope.put("canonicalPrerequisiteGoals", sorted(canonical.keySet()));
        Boolean applied = invoke(projection, "compositionViewApplied");
        scope.put("compositionViewApplied", applied);
        com.skillpilot.backend.completion.PersonalCurriculumLearningScope learning = invoke(projection, "learningScope");
        if (learning != null) {
            scope.put("seedAtomicGoalIds", sorted(learning.seedAtomicGoalIds()));
            scope.put("learningAtomicGoalIds", sorted(learning.learningAtomicGoalIds()));
            scope.put("requiredByPaths", new TreeMap<>(learning.requiredByPaths()));
        }
        Map<String, String> viewDigests = new TreeMap<>();
        learnerViews(projection).forEach((id, view) -> viewDigests.put(id, sha(canonical(view))));
        scope.put("learnerViewDigests", viewDigests);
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
        result.put("focusKeys", sorted(declared.byFocus().keySet()));
        result.put("scopeKeys", sorted(declared.byScope().keySet()));
        Map<String, Object> paths = new TreeMap<>();
        declared.byAtom().forEach((atom, path) -> paths.put(atom, path.stream().map(DeclaredCourseUnits.Unit::focusId).toList()));
        result.put("paths", paths);
        result.put("rejectedOpenings", sorted(declared.rejectedOpenings()));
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

    private String learner(Map<String, Object> scope, String subject, String course) throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("section-units-" + (++sequence));
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(false);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("selected", true);
        if (scope.get("jurisdiction") instanceof String jurisdiction) root.put("filterId", jurisdiction);
        root.put("stage", scope.get("stage"));
        if (scope.get("durationModel") instanceof String duration) root.put("durationModel", duration);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, root);
        if ("CrossStage".equals(scope.get("stage"))) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("selected", true);
        if (course != null) entry.put("filterId", course);
        config.put(subject, entry);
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

    private void pilot(boolean enabled) {
        Object target = AopTestUtils.getUltimateTargetObject(learners);
        ReflectionTestUtils.setField(target, "unitAssessmentPilotEnabled", enabled);
    }

    private static Map<String, Object> scopeOf(Map<String, Object> view) {
        @SuppressWarnings("unchecked")
        Map<String, Object> scope = view.get("scope") instanceof Map<?, ?> map ? (Map<String, Object>) map : Map.of();
        return scope;
    }

    private static String courseOf(Map<String, Object> view) {
        return scopeOf(view).get("courseProfile") instanceof String course ? course : null;
    }

    private void part(Map<String, Object> dump, Map<String, String> shapeDigests, String name, Supplier<Object> value) {
        Object captured = capture(value);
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
