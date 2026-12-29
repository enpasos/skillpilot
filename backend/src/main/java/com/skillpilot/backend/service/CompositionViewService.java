package com.skillpilot.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.composition.CourseProfileCompositionViewMerger;
import com.skillpilot.backend.composition.CompositionViewExtensions;
import com.skillpilot.backend.composition.CompositionViewFormatMetadata;
import com.skillpilot.backend.composition.CompositionViewUnits;
import com.skillpilot.backend.composition.StagePlanRuntimeIndex;
import com.skillpilot.backend.curriculumpackage.PackageCompositionViewState;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LearningGoal;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import java.util.zip.GZIPInputStream;
import org.springframework.util.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class CompositionViewService {
    private static final Logger LOG = LoggerFactory.getLogger(CompositionViewService.class);

    private static final Path COMPOSITION_VIEW_ROOT = Path.of("DE", "Gymnasium", "composition-views");
    private static final TypeReference<Map<String, Object>> MAP_TYPE = new TypeReference<>() {
    };
    private static final String COMPOSITION_SYNTHETIC_PREFIX = "composition:";
    private static final String COMPOSITION_STRUCTURE_SEPARATOR = ":structure:";
    private static final String COURSE_PROFILE_KEY = "courseProfile";
    private static final String STAGE_KEY = "stage";
    private static final String STAGE_CROSS = "CROSSSTAGE";
    private static final String COURSE_PROFILE_ALL = "ALL";
    private static final String COURSE_PROFILE_COMBINED = "GK+LK";
    private static final String COURSE_PROFILE_GK = "GK";
    private static final String COURSE_PROFILE_LK = "LK";
    static final int MAX_MERGED_VIEW_CACHE_ENTRIES = 64;
    private static final Set<String> LEARNER_SCOPE_DIMENSIONS = Set.of(
            "schoolForm",
            "jurisdiction",
            STAGE_KEY,
            "durationModel",
            COURSE_PROFILE_KEY);

    private enum ProjectionRole {
        TARGET,
        PREREQUISITE_ONLY
    }

    private final LandscapeProperties properties;
    private final ObjectMapper objectMapper;
    private final PackageCompositionViewState packageState;
    private final Supplier<Map<String, List<String>>> canonicalGraphSupplier;
    /** The orientation goals of the catalog, for rule 2 of view-declared units at load; null where unknown. */
    private final Supplier<Set<String>> orientationGoalSupplier;
    private volatile RepositoryViewIndex repositoryViewIndex;
    private volatile StagePlanRuntimeIndex stagePlanRuntimeIndex;
    private final Map<String, Map<String, Map<String, Object>>> previousCourses = new ConcurrentHashMap<>();
    private final Object mergedViewCacheLock = new Object();
    private final Map<List<Map<String, Object>>, List<Map<String, Object>>> mergedViewRoots =
            new LinkedHashMap<>(16, 0.75f, true);
    private Map<String, List<String>> mergedViewGraph;
    private final Map<String, Map<String, List<String>>> formerLandSections = new HashMap<>();

    public CompositionViewService(LandscapeProperties properties, ObjectMapper objectMapper) {
        this(properties, objectMapper, null);
    }

    public CompositionViewService(
            LandscapeProperties properties,
            ObjectMapper objectMapper,
            Supplier<Map<String, List<String>>> canonicalGraphSupplier) {
        this(properties, objectMapper, canonicalGraphSupplier, null);
    }

    public CompositionViewService(
            LandscapeProperties properties,
            ObjectMapper objectMapper,
            Supplier<Map<String, List<String>>> canonicalGraphSupplier,
            Supplier<Set<String>> orientationGoalSupplier) {
        this.properties = Objects.requireNonNull(properties, "properties");
        this.objectMapper = Objects.requireNonNull(objectMapper, "objectMapper");
        this.packageState = null;
        this.canonicalGraphSupplier = canonicalGraphSupplier;
        this.orientationGoalSupplier = orientationGoalSupplier;
    }

    public CompositionViewService(PackageCompositionViewState packageState) {
        this.properties = null;
        this.objectMapper = null;
        this.packageState = Objects.requireNonNull(packageState, "packageState");
        this.canonicalGraphSupplier = null;
        this.orientationGoalSupplier = null;
    }

    /** A learner-facing structure of a view; {@code labelEn} is its authored English label, if any. */
    public record CompositionStructureResolution(
            String syntheticGoalId,
            String viewId,
            String nodeId,
            String label,
            List<String> referencedGoalIds,
            String labelEn) {

        public CompositionStructureResolution(String syntheticGoalId, String viewId, String nodeId, String label,
                List<String> referencedGoalIds) {
            this(syntheticGoalId, viewId, nodeId, label, referencedGoalIds, null);
        }
    }

    public CompositionStructureResolution resolveStructureReference(String syntheticGoalId) {
        return resolveStructureReference(syntheticGoalId, Map.of());
    }

    public CompositionStructureResolution resolveStructureReference(
            String syntheticGoalId, Map<String, Map<String, Object>> learnerViews) {
        CompositionStructureReference reference = parseStructureReference(
                sectionOfSplitCourse(syntheticGoalId, learnerViews.keySet()));
        if (reference == null) {
            return null;
        }

        Map<String, Object> view = learnerView(reference.viewId(), learnerViews);
        if (view == null) {
            return null;
        }

        Map<String, Object> node = findStructureNode(view.get("rootNodes"), reference.nodeId());
        if (node == null && hasCourseHistory(reference.viewId())) {
            // A filtered section (extension choice, task placement) must stay filtered. Only an address
            // that disappeared from the authored course itself can name a pre-cut section.
            var authored = learnerViews.containsKey(reference.viewId()) ? findViewById(reference.viewId()) : view;
            if (authored != null && reference.viewId().equals(authored.get("viewId"))
                    && (authored == view || findStructureNode(authored.get("rootNodes"), reference.nodeId()) == null)) {
                node = dissolvedFolder(view, reference.nodeId());
                if (node == null) node = findStructureNode(previousCourseRoots(authored), reference.nodeId());
            }
        }
        if (node == null) {
            return null;
        }

        LinkedHashSet<String> referencedGoalIds = new LinkedHashSet<>();
        collectReferencedGoalIds(node, referencedGoalIds);
        if (referencedGoalIds.isEmpty()) {
            return null;
        }

        return new CompositionStructureResolution(
                COMPOSITION_SYNTHETIC_PREFIX + reference.viewId() + COMPOSITION_STRUCTURE_SEPARATOR + reference.nodeId(),
                reference.viewId(),
                reference.nodeId(),
                asString(node.get("label")),
                List.copyOf(referencedGoalIds),
                asString(node.get("labelEn")));
    }

    /** A folder that left the courses without a Land, by its node ID, with the sections it held. */
    private record DissolvedFolder(String label, String labelEn, List<String> sections) { }

    private static final class DissolvedFolders {
        private static final Map<String, DissolvedFolder> BY_ID = readDissolvedFolders();
    }

    private static Map<String, DissolvedFolder> readDissolvedFolders() {
        String resource = "/curriculum-compatibility/dissolved-national-folders.json";
        try (var stream = CompositionViewService.class.getResourceAsStream(resource)) {
            if (stream == null) throw new IllegalStateException("Missing " + resource);
            return new ObjectMapper().readValue(stream, new TypeReference<>() {});
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read " + resource, e);
        }
    }

    /**
     * A folder needs a larger question and a connecting block at its end (Product Owner, 17 December 2026). One without
     * them was dissolved, and its sections stand on their own. A stored plan, focus, date or backup that names the
     * folder reads it as these sections, as the learner's view shows them today. Null where the view still has the
     * folder, and where it holds none of the sections: the address is then read away like a withdrawn task
     * ({@link NationalPlanHistory#withdrawnTasks}).
     */
    private static Map<String, Object> dissolvedFolder(Map<String, Object> view, String nodeId) {
        DissolvedFolder folder = DissolvedFolders.BY_ID.get(nodeId);
        if (folder == null || findStructureNode(view.get("rootNodes"), nodeId) != null) return null;
        List<Map<String, Object>> sections = folder.sections().stream()
                .map(id -> findStructureNode(view.get("rootNodes"), id)).filter(Objects::nonNull).toList();
        if (sections.isEmpty()) return null;
        Map<String, Object> node = new LinkedHashMap<>();
        node.put("id", nodeId);
        node.put("label", folder.label());
        node.put("labelEn", folder.labelEn());
        node.put("children", sections);
        return node;
    }

    /** The addresses of the sections a dissolved folder held, for the learner's tree; empty for any other address. */
    List<String> sectionsOfDissolvedFolder(String syntheticGoalId, Map<String, Map<String, Object>> learnerViews) {
        CompositionStructureReference reference = parseStructureReference(syntheticGoalId);
        Map<String, Object> view = reference == null || !hasNationalCourseHistory(reference.viewId()) ? null
                : learnerView(reference.viewId(), learnerViews);
        Map<String, Object> folder = view == null ? null : dissolvedFolder(view, reference.nodeId());
        return folder == null ? List.of() : asNodeList(folder.get("children")).stream()
                .map(section -> COMPOSITION_SYNTHETIC_PREFIX + reference.viewId() + COMPOSITION_STRUCTURE_SEPARATOR
                        + section.get("id")).toList();
    }

    private static final Set<String> PREVIOUS_NATIONAL_COURSES = Set.of(
            "de-de-gym-seki-math",
            "de-de-gym-math-gk",
            "de-de-gym-math-lk",
            "merged:de-de-gym-math-lk+de-de-gym-math-gk",
            "de-de-gym-sekii-math-gk",
            "de-de-gym-sekii-math-lk",
            "merged:de-de-gym-sekii-math-lk+de-de-gym-sekii-math-gk",
            "de-de-gym-seki-physics",
            "de-de-gym-physics-gk",
            "de-de-gym-physics-lk",
            "merged:de-de-gym-physics-lk+de-de-gym-physics-gk",
            "de-de-gym-sekii-physics-gk",
            "de-de-gym-sekii-physics-lk",
            "merged:de-de-gym-sekii-physics-lk+de-de-gym-sekii-physics-gk",
            "de-de-gym-seki-chemistry",
            "de-de-gym-chemistry-gk",
            "de-de-gym-chemistry-lk",
            "merged:de-de-gym-chemistry-lk+de-de-gym-chemistry-gk",
            "de-de-gym-sekii-chemistry-gk",
            "de-de-gym-sekii-chemistry-lk",
            "merged:de-de-gym-sekii-chemistry-lk+de-de-gym-sekii-chemistry-gk",
            "de-de-gym-seki-biology",
            "de-de-gym-biology-gk",
            "de-de-gym-biology-lk",
            "merged:de-de-gym-biology-lk+de-de-gym-biology-gk",
            "de-de-gym-sekii-biology-gk",
            "de-de-gym-sekii-biology-lk",
            "merged:de-de-gym-sekii-biology-lk+de-de-gym-sekii-biology-gk",
            "de-de-gym-seki-economics",
            "de-de-gym-economics-gk",
            "de-de-gym-economics-lk",
            "merged:de-de-gym-economics-lk+de-de-gym-economics-gk",
            "de-de-gym-sekii-economics-gk",
            "de-de-gym-sekii-economics-lk",
            "merged:de-de-gym-sekii-economics-lk+de-de-gym-sekii-economics-gk",
            // Before 29 December 2026 learners without a Land chose from the filtered catalog.
            "de-de-gym-seki-politics-economics",
            "de-de-gym-politics-economics-gk",
            "de-de-gym-politics-economics-lk",
            "merged:de-de-gym-politics-economics-lk+de-de-gym-politics-economics-gk",
            "de-de-gym-sekii-politics-economics-gk",
            "de-de-gym-sekii-politics-economics-lk",
            "merged:de-de-gym-sekii-politics-economics-lk+de-de-gym-sekii-politics-economics-gk");

    private static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    private static final String POLITICS_ECONOMICS = LearnerService.CANONICAL_POLITICS_ECONOMICS_ID;

    /** Only these subjects also replaced their Land views with the common course. */
    private static final Set<String> PREVIOUS_LAND_COURSES =
            landCourses("economics", ".view-current678-20261010-author-v1");
    private static final Set<String> POLITICS_LAND_COURSES = landCourses("politics-economics", "");

    private static Set<String> landCourses(String subject, String suffix) {
        return Stream.of("bb", "be", "bw", "by", "hb", "he", "hh", "mv", "ni", "nw", "rp", "sh", "sl", "sn", "st", "th")
                .map(land -> "de-" + land + "-gym-").flatMap(land -> {
                    String gk = land + subject + "-gk" + suffix;
                    String lk = land + subject + "-lk" + suffix;
                    String upperGk = land + "sekii-" + subject + "-gk";
                    String upperLk = land + "sekii-" + subject + "-lk";
                    return Stream.of(land + "seki-" + subject, gk, lk, "merged:" + lk + "+" + gk,
                            upperGk, upperLk, "merged:" + upperLk + "+" + upperGk);
                }).collect(Collectors.toUnmodifiableSet());
    }

    /**
     * Two courses of Economics without a Land carried a date and a version in their view IDs from 10 October 2026 until
     * the common course of 28 December 2026. Stored plans, foci and backups name their sections by these IDs. Only the
     * name of the view is read as today's: what a section held then stands in {@link #previousCourseRoots}.
     */
    private static final Map<String, String> RENAMED_VIEWS = Map.of(
            "de-gym-economics-de-de-gym-economics-gk.view-company-finance-consumer-labour48-current597-20261010-author-v1",
            "de-de-gym-economics-gk",
            "de-gym-economics-de-de-gym-economics-lk.view-company-finance-consumer-labour48-current597-20261010-author-v1",
            "de-de-gym-economics-lk");

    /** The ID a view has today, alone or in a merged course. A service that still holds the renamed view keeps its ID. */
    private String currentViewId(String viewId) {
        if (viewId.startsWith("merged:")) {
            return Arrays.stream(viewId.substring("merged:".length()).split("\\+", -1)).map(this::currentViewId)
                    .collect(Collectors.joining("+", "merged:", ""));
        }
        String current = RENAMED_VIEWS.get(viewId);
        if (viewId.endsWith("-gym-politics-economics-seki")) {
            String lower = viewId.replace("-gym-politics-economics-seki", "-gym-seki-politics-economics");
            if (hasLandCourseHistory(lower) && formerCourseRoots(lower, POLITICS_ECONOMICS) instanceof List<?> roots
                    && !roots.isEmpty()) current = lower;
        }
        return current == null || findViewById(viewId) != null ? viewId : current;
    }

    static boolean isSplitCourseSection(String address) {
        return address != null && address.contains("-gym-politics-economics-crossstage:structure:");
    }

    /** Until 29 December 2026 both profiles of a Land shared one CrossStage address. Keep the node ID
     * verbatim, even when it contains the old view ID. A change of stage or Land is not a rename. */
    String sectionOfSplitCourse(String address, Set<String> activeViews) {
        if (packageState != null || !isSplitCourseSection(address)) return address;
        var reference = parseStructureReference(address);
        if (reference == null || !reference.viewId().endsWith("-gym-politics-economics-crossstage")
                || activeViews.contains(reference.viewId())) return address;
        String base = reference.viewId().substring(0, reference.viewId().length() - "-crossstage".length());
        String gk = base + "-gk";
        String lk = base + "-lk";
        for (String view : List.of(gk, lk, "merged:" + lk + "+" + gk)) {
            if (activeViews.contains(view) && POLITICS_LAND_COURSES.contains(view)) {
                return COMPOSITION_SYNTHETIC_PREFIX + view + COMPOSITION_STRUCTURE_SEPARATOR + reference.nodeId();
            }
        }
        return address;
    }

    /**
     * The course without a Land leaves out what single Länder require. A learner of a Land without a view of its own for
     * one of these stages and courses keeps the catalog as the structure (Biology on 25 December 2026).
     */
    private static final Set<String> COURSES_ONLY_WITHOUT_A_LAND = Set.of(
            "de-de-gym-biology-lk", "de-de-gym-sekii-biology-gk", "de-de-gym-sekii-biology-lk");

    private static boolean servesRequestedLand(List<String> viewIds, Map<String, String> normalizedRequestedScope) {
        return !StringUtils.hasText(normalizedRequestedScope.get("jurisdiction"))
                || viewIds.stream().noneMatch(COURSES_ONLY_WITHOUT_A_LAND::contains);
    }

    /** The active national course of this subject, including a course supplied by a package. */
    boolean isNationalCourse(String viewId, Supplier<String> landscapeId) {
        if (viewId == null || !PREVIOUS_NATIONAL_COURSES.contains(viewId)) return false;
        // A repository merge would validate the entire tree again for each deck. Check its sources directly.
        if (packageState == null && viewId.startsWith("merged:")) {
            return Arrays.stream(viewId.substring(7).split("\\+")).allMatch(id -> isNationalCourse(id, landscapeId));
        }
        var view = findViewById(viewId);
        return view != null && view.get("scope") instanceof Map<?, ?> scope && !scope.containsKey("jurisdiction")
                && view.get("landscapeId") instanceof String subject && subject.equals(landscapeId.get());
    }

    boolean hasNationalCourseHistory(String viewId) {
        return packageState == null && viewId != null && PREVIOUS_NATIONAL_COURSES.contains(viewId);
    }

    /** As {@link #hasNationalCourseHistory} for the view of a Land that took over the common course. */
    boolean hasLandCourseHistory(String viewId) {
        return packageState == null && viewId != null
                && (PREVIOUS_LAND_COURSES.contains(viewId) || POLITICS_LAND_COURSES.contains(viewId));
    }

    boolean hasLandCourseHistory(String viewId, String landscapeId) {
        return hasLandCourseHistory(viewId) && (ECONOMICS.equals(landscapeId) && PREVIOUS_LAND_COURSES.contains(viewId)
                || POLITICS_ECONOMICS.equals(landscapeId) && POLITICS_LAND_COURSES.contains(viewId));
    }

    private boolean hasCourseHistory(String viewId) {
        return hasNationalCourseHistory(viewId) || hasLandCourseHistory(viewId);
    }

    /**
     * Whether the older tasks have left this view ({@link NationalPlanHistory#withdrawnTasks}): the course without a Land,
     * which a package may supply, and every view of a Land that took over the common course. A package has no history of
     * a Land, so the plan there keeps the tasks as long as its earlier sections cannot be read.
     */
    boolean leftOlderTasks(String viewId, String landscapeId) {
        return isNationalCourse(viewId, () -> landscapeId)
                || hasLandCourseHistory(viewId, landscapeId);
    }

    /** A goal the view of a Land planned before the common course and plans no more. */
    boolean wasTargetInLand(String viewId, String goalId) {
        return hasLandCourseHistory(viewId) && NationalPlanHistory.formerTargets(viewId).contains(goalId);
    }

    /**
     * The sections a Land's view had before the common course and has no more, by their address, with the goals they
     * named. Every other view has none here: the emptied sections of the course without a Land are listed one by one.
     * A combined course merges both of its trees against the catalog, so a change of the catalog clears this cache
     * together with the merged trees.
     */
    Map<String, List<String>> formerLandSections(String viewId) {
        if (!hasLandCourseHistory(viewId)) return Map.of();
        synchronized (mergedViewCacheLock) {
            var known = formerLandSections.get(viewId);
            if (known != null) return known;
            var current = findViewById(viewId);
            var sections = new LinkedHashMap<String, List<String>>();
            if (current != null) collectFormerSections(previousCourseRoots(current), current, sections);
            known = Collections.unmodifiableMap(sections);
            formerLandSections.put(viewId, known);
            return known;
        }
    }

    private static void collectFormerSections(Object former, Map<String, Object> current, Map<String, List<String>> sections) {
        for (var node : asNodeList(former)) {
            if (!"structure".equals(node.get("kind"))) continue;
            String id = asString(node.get("id"));
            if (findStructureNode(current.get("rootNodes"), id) == null) {
                var goals = new LinkedHashSet<String>();
                collectReferencedGoalIds(node, goals);
                // A combined course can leave a section of one course empty. Such a section never had an address.
                if (!goals.isEmpty()) sections.put(COMPOSITION_SYNTHETIC_PREFIX + current.get("viewId")
                        + COMPOSITION_STRUCTURE_SEPARATOR + id, List.copyOf(goals));
            }
            collectFormerSections(node.get("children"), current, sections);
        }
    }

    /** Preparations that belonged to this exact offering before its prerequisite graph changed. */
    private static final class FormerPreparations {
        private static final Map<String, Set<String>> BY_VIEW = readFormerPreparations();
    }

    private static Map<String, Set<String>> readFormerPreparations() {
        String resource = "/curriculum-compatibility/former-preparations-20261217.json";
        try (var stream = CompositionViewService.class.getResourceAsStream(resource)) {
            if (stream == null) throw new IllegalStateException("Missing " + resource);
            return new ObjectMapper().readValue(stream, new TypeReference<>() {});
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read " + resource, e);
        }
    }

    boolean hasPreparationHistory(String viewId) {
        return packageState == null && viewId != null && FormerPreparations.BY_VIEW.containsKey(viewId);
    }

    /** Whether a stored plan can keep goals this view of a Land lost: preparations, or targets of its earlier course. */
    boolean hasLandHistory(String viewId) {
        return hasPreparationHistory(viewId) || hasLandCourseHistory(viewId);
    }

    boolean wasPreparation(String viewId, String goalId) {
        return hasPreparationHistory(viewId) && FormerPreparations.BY_VIEW.get(viewId).contains(goalId);
    }

    private Set<String> formerPreparations(String viewId, String landscapeId) {
        if (!hasPreparationHistory(viewId)) return Set.of();
        var current = findViewById(viewId);
        return current != null && viewId.equals(current.get("viewId")) && landscapeId.equals(current.get("landscapeId"))
                && asMap(current.get("scope")).containsKey("jurisdiction") ? FormerPreparations.BY_VIEW.get(viewId) : Set.of();
    }

    private Object formerCourseRoots(String viewId, String landscapeId) {
        if (!hasCourseHistory(viewId)) return null;
        var current = findViewById(viewId);
        if (current == null || !viewId.equals(current.get("viewId"))
                || !landscapeId.equals(current.get("landscapeId"))) return null;
        return previousCourseRoots(current);
    }

    /**
     * Direct and unfocused selections carry no section. Check the old course of the active subject and profile: what its
     * tree named. Where the common course also replaced the Land views, a goal could be planned as a requirement
     * without a place in the tree. The other subjects read their earlier plans by the tree alone.
     */
    List<String> formerCourseGoals(Set<String> viewIds, String landscapeId) {
        var ids = new LinkedHashSet<String>();
        for (String viewId : viewIds) {
            ids.addAll(formerPreparations(viewId, landscapeId));
            var roots = formerCourseRoots(viewId, landscapeId);
            if (roots == null) continue;
            for (var node : asNodeList(roots)) collectReferencedGoalIds(node, ids);
            if (NationalPlanHistory.replacedLandCourses(landscapeId)) ids.addAll(NationalPlanHistory.formerTargets(viewId));
        }
        return List.copyOf(ids);
    }

    /** Verify a stored section even when a current section continues its ID with a changed selection. */
    List<String> formerSectionGoals(String section, String landscapeId) {
        var reference = parseStructureReference(section);
        if (reference == null) return null;
        var preparations = formerPreparations(reference.viewId(), landscapeId);
        if (!preparations.isEmpty()) {
            var resolved = resolveStructureReference(section);
            return resolved == null ? null : resolved.referencedGoalIds().stream().filter(preparations::contains).toList();
        }
        var node = findStructureNode(formerCourseRoots(reference.viewId(), landscapeId), reference.nodeId());
        if (node == null) return null;
        var ids = new LinkedHashSet<String>();
        collectReferencedGoalIds(node, ids);
        return List.copyOf(ids);
    }

    /**
     * A stored plan can name a section before the national course was regrouped on 17 December 2026
     * (Chemistry on 23 December, Biology on 25 December, Economics on 28 December and Politics and Economics
     * on 29 December 2026, the last two also in every Land).
     * Resolve its address only in the same repository course. The old tree contributes no offerings,
     * learning places or new targets. LearnerService intersects the references with the current targets
     * and the plan keeps the atoms it actually captured. A combined course uses its original merge.
     */
    private Object previousCourseRoots(Map<String, Object> view) {
        String history = switch (asString(view.get("landscapeId"))) {
            case "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced" -> "mathematik-20261217";
            case "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a" -> "physik-20261217";
            case "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0" -> "chemie-20261223";
            case "08a43a1b-d97e-522c-9dfa-c950a493364e" -> "biologie-20261225";
            case ECONOMICS -> "wirtschaft-20261228";
            case POLITICS_ECONOMICS -> "politik-und-wirtschaft-20261229";
            default -> null;
        };
        if (history == null) return null;
        var previous = previousCourses.computeIfAbsent(history, this::readPreviousCourse);
        if (view.get("mergedFromViewIds") instanceof List<?> ids) {
            if (ids.size() != 2 || !view.get("viewId").equals("merged:" + ids.get(0) + "+" + ids.get(1))) return null;
            List<Map<String, Object>> sources = new ArrayList<>();
            for (Object id : ids) {
                var old = previous.get(id);
                var current = findSingleViewById(asString(id));
                if (!sameCourse(current, old)) return null;
                sources.add(old);
            }
            // The old CrossStage tree served both profiles. Merging it with itself would rewrite its addresses.
            if (POLITICS_ECONOMICS.equals(view.get("landscapeId"))) return sources.getFirst().get("rootNodes");
            return mergedRoots(sources);
        }
        var old = previous.get(view.get("viewId"));
        return sameCourse(view, old) ? old.get("rootNodes") : null;
    }

    private static boolean sameCourse(Map<String, Object> current, Map<String, Object> previous) {
        return current != null && previous != null && previous.get("landscapeId").equals(current.get("landscapeId"))
                && previous.get("viewId").equals(current.get("viewId")) && previous.get("scope").equals(current.get("scope"));
    }

    private Map<String, Map<String, Object>> readPreviousCourse(String history) {
        String path = "/curriculum-compatibility/" + history + ".json.gz";
        try (var resource = CompositionViewService.class.getResourceAsStream(path)) {
            if (resource == null) throw new IllegalStateException("Missing course history " + path);
            try (var zipped = new GZIPInputStream(resource)) {
                Map<String, String> files = objectMapper.readValue(zipped, new TypeReference<>() {});
                Map<String, Map<String, Object>> courses = new LinkedHashMap<>();
                for (var file : files.entrySet()) {
                    courses.put(file.getKey(), objectMapper.readValue(file.getValue(), MAP_TYPE));
                }
                Map<String, Map<String, Object>> views = new LinkedHashMap<>();
                for (var course : courses.values()) {
                    // An offering that had no view of its own names the file with the tree its learners read then.
                    if (course.remove("rootNodesOf") instanceof String file) {
                        course.put("rootNodes", courses.get(file).get("rootNodes"));
                    }
                    String id = asString(course.get("viewId"));
                    id = RENAMED_VIEWS.getOrDefault(id, id);
                    course.put("viewId", id);
                    if (!hasCourseHistory(id) || views.putIfAbsent(id, course) != null) {
                        throw new IllegalStateException("Invalid course history " + path);
                    }
                }
                return Map.copyOf(views);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read course history " + path, e);
        }
    }

    /** The view a section reference names, by its current ID, or null when the ID is no section reference. */
    public String structureReferenceViewId(String syntheticGoalId) {
        CompositionStructureReference reference = parseStructureReference(syntheticGoalId);
        return reference == null ? null : reference.viewId();
    }

    /**
     * The same section in another view: the reference to the structure with this reference's node ID in
     * {@code viewId}. Null when the ID is no section reference or that view holds no such structure.
     */
    public String structureReferenceInView(String syntheticGoalId, String viewId,
            Map<String, Map<String, Object>> learnerViews) {
        CompositionStructureReference reference = parseStructureReference(syntheticGoalId);
        if (reference == null || !StringUtils.hasText(viewId)) {
            return null;
        }
        String candidate = COMPOSITION_SYNTHETIC_PREFIX + viewId.trim() + COMPOSITION_STRUCTURE_SEPARATOR
                + reference.nodeId();
        return resolveStructureReference(candidate, learnerViews == null ? Map.of() : learnerViews) == null
                ? null : candidate;
    }

    public List<CompositionStructureResolution> findRootScopeOptions(String viewId) {
        return findRootScopeOptions(viewId, Map.of());
    }

    public List<CompositionStructureResolution> findRootScopeOptions(
            String viewId, Map<String, Map<String, Object>> learnerViews) {
        Map<String, Object> view = learnerView(viewId, learnerViews);
        if (view == null) {
            return Collections.emptyList();
        }
        String resolvedViewId = asString(view.get("viewId"));
        if (!StringUtils.hasText(resolvedViewId)) {
            return Collections.emptyList();
        }
        return asNodeList(view.get("rootNodes")).stream()
                .filter(node -> projectionRole(node, null, "root scope option") == ProjectionRole.TARGET)
                .map(node -> resolveScopeSibling(node, resolvedViewId))
                .filter(Objects::nonNull)
                .toList();
    }

    /**
     * The direct children of a section in the learner's tree, in the tree's order, resolved like the root options: a
     * section by its reference, a catalog subtree or goal entry by its goal. Children that are no target are left out.
     */
    public List<CompositionStructureResolution> findChildScopeOptions(
            String sectionGoalId, Map<String, Map<String, Object>> learnerViews) {
        CompositionStructureReference reference = parseStructureReference(sectionGoalId);
        Map<String, Object> view = reference == null ? null : learnerView(reference.viewId(), learnerViews);
        Map<String, Object> section = view == null ? null : findStructureNode(view.get("rootNodes"), reference.nodeId());
        if (section == null) {
            return Collections.emptyList();
        }
        return asNodeList(section.get("children")).stream()
                .filter(node -> projectionRole(node, null, "child scope option") == ProjectionRole.TARGET)
                .map(node -> resolveScopeSibling(node, reference.viewId()))
                .filter(Objects::nonNull)
                .toList();
    }

    /**
     * Returns the learner-facing ancestors of one current focus in a matched
     * composition view.
     *
     * <p>The current focus itself is excluded. A canonical descendant follows
     * the first authored {@code contains} path to its matching
     * {@code canonicalSubtree} root, followed by the enclosing composition
     * structure nodes. A direct {@code goalEntry} deliberately skips unrelated
     * canonical parents and follows only its authored composition structure
     * path. A synthetic structure focus follows its enclosing structure path.
     * Results are nearest-first and de-duplicated. {@code requires} edges are
     * not part of this lookup.</p>
     */
    public List<CompositionStructureResolution> findLearnerFacingFocusAncestors(
            String viewId,
            String focusGoalId,
            Map<String, LearningGoal> structuralGoals) {
        return findLearnerFacingFocusAncestors(viewId, focusGoalId, structuralGoals, Map.of());
    }

    public List<CompositionStructureResolution> findLearnerFacingFocusAncestors(
            String viewId, String focusGoalId, Map<String, LearningGoal> structuralGoals,
            Map<String, Map<String, Object>> learnerViews) {
        return findLearnerFacingFocusAncestorPaths(viewId, focusGoalId, structuralGoals, learnerViews, false, false)
                .stream().findFirst().orElseGet(List::of);
    }

    /** Visible placement paths in this view, each ordered from the nearest section outward. */
    public List<List<CompositionStructureResolution>> findLearnerFacingFocusAncestorPaths(
            String viewId, String focusGoalId, Map<String, LearningGoal> structuralGoals) {
        return findLearnerFacingFocusAncestorPaths(viewId, focusGoalId, structuralGoals, Map.of());
    }

    public List<List<CompositionStructureResolution>> findLearnerFacingFocusAncestorPaths(
            String viewId, String focusGoalId, Map<String, LearningGoal> structuralGoals,
            Map<String, Map<String, Object>> learnerViews) {
        return findLearnerFacingFocusAncestorPaths(viewId, focusGoalId, structuralGoals, learnerViews, true, false);
    }

    /** Teaching context only. A support reference alone carries no place of learning. */
    List<List<CompositionStructureResolution>> findCoachPreparationPaths(
            String viewId, String goalId, Map<String, LearningGoal> structuralGoals,
            Map<String, Map<String, Object>> learnerViews) {
        return findLearnerFacingFocusAncestorPaths(viewId, goalId, structuralGoals, learnerViews, true, true);
    }

    private List<List<CompositionStructureResolution>> findLearnerFacingFocusAncestorPaths(
            String viewId, String focusGoalId, Map<String, LearningGoal> structuralGoals,
            Map<String, Map<String, Object>> learnerViews, boolean includeAlternatives, boolean preparation) {
        if (!StringUtils.hasText(viewId) || !StringUtils.hasText(focusGoalId)) {
            return Collections.emptyList();
        }

        Map<String, Object> view = learnerView(viewId, learnerViews);
        if (view == null) {
            return Collections.emptyList();
        }
        String resolvedViewId = asString(view.get("viewId"));
        if (!StringUtils.hasText(resolvedViewId)) {
            return Collections.emptyList();
        }

        CompositionStructureReference structureReference = parseStructureReference(focusGoalId);
        if (structureReference != null) {
            if (preparation || !resolvedViewId.equals(structureReference.viewId())) {
                return Collections.emptyList();
            }
            List<Map<String, Object>> structurePath = findStructurePath(
                    view.get("rootNodes"),
                    structureReference.nodeId(),
                    List.of());
            if (structurePath == null) {
                return Collections.emptyList();
            }
            List<CompositionStructureResolution> ancestors = resolveEnclosingStructures(
                    structurePath.subList(0, structurePath.size() - 1),
                    resolvedViewId,
                    new LinkedHashMap<>());
            return ancestors.isEmpty() ? List.of() : List.of(ancestors);
        }

        if (structuralGoals == null || structuralGoals.isEmpty()) {
            return Collections.emptyList();
        }
        String resolvedFocusGoalId = resolveCanonicalGoalReference(focusGoalId, structuralGoals);
        if (resolvedFocusGoalId == null) {
            return Collections.emptyList();
        }

        List<FocusPathCandidate> candidates = new ArrayList<>();
        collectFocusPathCandidates(
                view.get("rootNodes"),
                List.of(),
                resolvedFocusGoalId,
                structuralGoals,
                candidates,
                new int[]{0});
        if (preparation) {
            return candidates.stream().filter(candidate -> candidate.directGoalEntry()
                            && candidate.role() == ProjectionRole.PREREQUISITE_ONLY
                            && !candidate.structurePath().isEmpty()
                            && Boolean.TRUE.equals(candidate.referenceNode().get("acquisitionPlacement")))
                    .map(candidate -> resolveFocusPath(candidate, resolvedViewId, structuralGoals))
                    .filter(path -> !path.isEmpty()).distinct().toList();
        }
        candidates.sort(Comparator
                .comparingInt((FocusPathCandidate candidate) -> candidate.directGoalEntry() ? 0 : 1)
                .thenComparingInt(candidate -> candidate.canonicalPath().size())
                .thenComparingInt(candidate -> candidate.role() == ProjectionRole.TARGET ? 0 : 1)
                .thenComparingInt(FocusPathCandidate::authoredOrder));
        if (candidates.isEmpty() || candidates.getFirst().role() != ProjectionRole.TARGET) {
            return Collections.emptyList();
        }
        var considered = includeAlternatives ? candidates.stream() : candidates.stream().limit(1);
        return considered.filter(candidate -> candidate.role() == ProjectionRole.TARGET)
                .map(candidate -> resolveFocusPath(candidate, resolvedViewId, structuralGoals))
                .filter(path -> !path.isEmpty()).distinct().toList();
    }

    private static List<CompositionStructureResolution> resolveFocusPath(
            FocusPathCandidate selectedPath, String resolvedViewId, Map<String, LearningGoal> structuralGoals) {
        LinkedHashMap<String, CompositionStructureResolution> ancestors = new LinkedHashMap<>();
        if (!selectedPath.directGoalEntry()) {
            List<String> canonicalPath = selectedPath.canonicalPath();
            for (int index = canonicalPath.size() - 2; index >= 0; index -= 1) {
                String ancestorGoalId = canonicalPath.get(index);
                LearningGoal ancestor = structuralGoals.get(ancestorGoalId);
                String label = ancestor == null ? "" : ancestor.getTitle();
                String labelEn = ancestor == null ? null : ancestor.getTitleEn();
                if (index == 0) {
                    String displayLabel = asString(selectedPath.referenceNode().get("displayLabel"));
                    if (StringUtils.hasText(displayLabel)) {
                        label = displayLabel;
                        labelEn = asString(selectedPath.referenceNode().get("displayLabelEn"));
                    }
                }
                ancestors.putIfAbsent(
                        ancestorGoalId,
                        new CompositionStructureResolution(
                                ancestorGoalId,
                                resolvedViewId,
                                ancestorGoalId,
                                label,
                                List.of(ancestorGoalId),
                                labelEn));
            }
        }
        return resolveEnclosingStructures(
                selectedPath.structurePath(),
                resolvedViewId,
                ancestors);
    }

    private record CompositionStructureReference(String viewId, String nodeId) {
    }

    private record FocusPathCandidate(
            ProjectionRole role,
            boolean directGoalEntry,
            List<String> canonicalPath,
            List<Map<String, Object>> structurePath,
            Map<String, Object> referenceNode,
            int authoredOrder) {

        private FocusPathCandidate {
            canonicalPath = List.copyOf(canonicalPath);
            structurePath = List.copyOf(structurePath);
            referenceNode = Collections.unmodifiableMap(new LinkedHashMap<>(referenceNode));
        }
    }

    private CompositionStructureReference parseStructureReference(String syntheticGoalId) {
        if (!StringUtils.hasText(syntheticGoalId)
                || !syntheticGoalId.startsWith(COMPOSITION_SYNTHETIC_PREFIX)) {
            return null;
        }
        int structureSeparatorIndex = syntheticGoalId.lastIndexOf(COMPOSITION_STRUCTURE_SEPARATOR);
        if (structureSeparatorIndex <= COMPOSITION_SYNTHETIC_PREFIX.length()) {
            return null;
        }

        String viewId = syntheticGoalId.substring(
                COMPOSITION_SYNTHETIC_PREFIX.length(),
                structureSeparatorIndex);
        String nodeId = syntheticGoalId.substring(
                structureSeparatorIndex + COMPOSITION_STRUCTURE_SEPARATOR.length());
        if (!StringUtils.hasText(viewId) || !StringUtils.hasText(nodeId)) {
            return null;
        }
        return new CompositionStructureReference(currentViewId(viewId), nodeId);
    }

    private static List<Map<String, Object>> findStructurePath(
            Object rawNodes,
            String nodeId,
            List<Map<String, Object>> structurePath) {
        for (Map<String, Object> node : asNodeList(rawNodes)) {
            if (!"structure".equals(asString(node.get("kind")))) {
                continue;
            }
            List<Map<String, Object>> nextPath = new ArrayList<>(structurePath);
            nextPath.add(node);
            if (nodeId.equals(asString(node.get("id")))) {
                return List.copyOf(nextPath);
            }
            List<Map<String, Object>> childPath = findStructurePath(
                    node.get("children"),
                    nodeId,
                    nextPath);
            if (childPath != null) {
                return childPath;
            }
        }
        return null;
    }

    private static void collectFocusPathCandidates(
            Object rawNodes,
            List<Map<String, Object>> structurePath,
            String focusGoalId,
            Map<String, LearningGoal> structuralGoals,
            List<FocusPathCandidate> candidates,
            int[] authoredOrder) {
        for (Map<String, Object> node : asNodeList(rawNodes)) {
            String kind = asString(node.get("kind"));
            if ("structure".equals(kind)) {
                List<Map<String, Object>> childStructurePath = new ArrayList<>(structurePath);
                childStructurePath.add(node);
                collectFocusPathCandidates(
                        node.get("children"),
                        childStructurePath,
                        focusGoalId,
                        structuralGoals,
                        candidates,
                        authoredOrder);
                continue;
            }
            if (!supportsProjectionRole(kind)) {
                continue;
            }

            int candidateOrder = authoredOrder[0];
            authoredOrder[0] += 1;
            String referencedGoalId = resolveCanonicalGoalReference(
                    asString(node.get("goalId")),
                    structuralGoals);
            if (referencedGoalId == null) {
                continue;
            }

            boolean directGoalEntry = "goalEntry".equals(kind);
            List<String> canonicalPath;
            if (directGoalEntry) {
                if (!referencedGoalId.equals(focusGoalId)) {
                    continue;
                }
                canonicalPath = List.of(focusGoalId);
            } else {
                canonicalPath = findCanonicalContainsPath(
                        referencedGoalId,
                        focusGoalId,
                        structuralGoals,
                        new LinkedHashSet<>());
                if (canonicalPath == null) {
                    continue;
                }
            }
            candidates.add(new FocusPathCandidate(
                    projectionRole(node, null, "focus ancestor path"),
                    directGoalEntry,
                    canonicalPath,
                    structurePath,
                    node,
                    candidateOrder));
        }
    }

    private static List<String> findCanonicalContainsPath(
            String currentGoalId,
            String targetGoalId,
            Map<String, LearningGoal> structuralGoals,
            Set<String> visiting) {
        if (currentGoalId.equals(targetGoalId)) {
            return List.of(currentGoalId);
        }
        if (!visiting.add(currentGoalId)) {
            return null;
        }

        LearningGoal currentGoal = structuralGoals.get(currentGoalId);
        if (currentGoal != null && currentGoal.getContains() != null) {
            for (String childReference : currentGoal.getContains()) {
                String childGoalId = resolveCanonicalGoalReference(childReference, structuralGoals);
                if (childGoalId == null) {
                    continue;
                }
                List<String> childPath = findCanonicalContainsPath(
                        childGoalId,
                        targetGoalId,
                        structuralGoals,
                        visiting);
                if (childPath != null) {
                    List<String> path = new ArrayList<>(childPath.size() + 1);
                    path.add(currentGoalId);
                    path.addAll(childPath);
                    visiting.remove(currentGoalId);
                    return List.copyOf(path);
                }
            }
        }
        visiting.remove(currentGoalId);
        return null;
    }

    private static String resolveCanonicalGoalReference(
            String goalReference,
            Map<String, LearningGoal> structuralGoals) {
        if (!StringUtils.hasText(goalReference)
                || structuralGoals == null
                || structuralGoals.isEmpty()) {
            return null;
        }
        String normalizedReference = goalReference.trim();
        if (structuralGoals.containsKey(normalizedReference)) {
            return normalizedReference;
        }
        int separatorIndex = normalizedReference.indexOf(':');
        if (separatorIndex >= 0 && separatorIndex + 1 < normalizedReference.length()) {
            String unqualifiedReference = normalizedReference.substring(separatorIndex + 1);
            if (structuralGoals.containsKey(unqualifiedReference)) {
                return unqualifiedReference;
            }
        }
        String qualifiedSuffix = ":" + normalizedReference;
        return structuralGoals.keySet().stream()
                .filter(goalId -> goalId.endsWith(qualifiedSuffix))
                .sorted()
                .findFirst()
                .orElse(null);
    }

    private static List<CompositionStructureResolution> resolveEnclosingStructures(
            List<Map<String, Object>> structurePath,
            String viewId,
            LinkedHashMap<String, CompositionStructureResolution> ancestors) {
        for (int index = structurePath.size() - 1; index >= 0; index -= 1) {
            CompositionStructureResolution resolution = resolveScopeSibling(
                    structurePath.get(index),
                    viewId);
            if (resolution != null) {
                ancestors.putIfAbsent(resolution.syntheticGoalId(), resolution);
            }
        }
        return List.copyOf(ancestors.values());
    }

    private static CompositionStructureResolution resolveScopeSibling(Map<String, Object> node, String viewId) {
        if (node == null) {
            return null;
        }

        String kind = asString(node.get("kind"));
        if ("structure".equals(kind)) {
            String siblingNodeId = asString(node.get("id"));
            if (!StringUtils.hasText(siblingNodeId)) {
                return null;
            }
            LinkedHashSet<String> referencedGoalIds = new LinkedHashSet<>();
            collectReferencedGoalIds(node, referencedGoalIds);
            if (referencedGoalIds.isEmpty()) {
                return null;
            }
            return new CompositionStructureResolution(
                    COMPOSITION_SYNTHETIC_PREFIX + viewId + COMPOSITION_STRUCTURE_SEPARATOR + siblingNodeId,
                    viewId,
                    siblingNodeId,
                    asString(node.get("label")),
                    List.copyOf(referencedGoalIds),
                    asString(node.get("labelEn")));
        }

        if ("canonicalSubtree".equals(kind) || "goalEntry".equals(kind)) {
            String goalId = asString(node.get("goalId"));
            if (!StringUtils.hasText(goalId)) {
                return null;
            }
            return new CompositionStructureResolution(
                    goalId,
                    viewId,
                    goalId,
                    asString(node.get("label")),
                    List.of(goalId),
                    asString(node.get("labelEn")));
        }

        return null;
    }

    public Map<String, Object> findMatchingView(String landscapeId, Map<String, String> requestedScope) {
        if (!StringUtils.hasText(landscapeId)) {
            return null;
        }
        if (packageState != null) {
            return packageState.resolveDocument(landscapeId.trim(), requestedScope);
        }
        return findRepositoryMatchingView(landscapeId, requestedScope, false);
    }

    private Map<String, Object> findRepositoryMatchingView(
            String landscapeId,
            Map<String, String> requestedScope,
            boolean requireExactStage) {
        Map<String, String> normalizedRequestedScope = normalizeScope(requestedScope);
        List<ViewMatch> matches = repositoryViewIndex()
                .byLandscapeId()
                .getOrDefault(normalizeValue(landscapeId), List.of())
                .stream()
                .filter(view -> servesRequestedLand(List.of(asString(view.get("viewId"))), normalizedRequestedScope))
                .map(view -> new ViewMatch(
                        view,
                        scoreScopeMatch(normalizeScope(asMap(view.get("scope"))), normalizedRequestedScope)))
                .filter(match -> match.score() != null)
                .filter(match -> !requireExactStage
                        || hasExactLearnerAnchorScope(
                                asMap(match.view().get("scope")),
                                normalizedRequestedScope))
                .sorted(Comparator
                        .<ViewMatch>comparingInt(match -> match.score().scopeSize())
                        .reversed()
                        .thenComparingInt(match -> match.score().stageFallbackCount())
                        .thenComparingInt(match -> match.score().courseFallbackCount())
                        .thenComparingInt(match -> match.score().coursePreferenceRank())
                        .thenComparing(match -> asString(match.view().get("viewId"))))
                .toList();
        if (matches.isEmpty()) {
            return null;
        }
        // An activated plan is the placement authority for its explicit scope.
        // Its generated projection supersedes compatibility views of that scope;
        // mixing both trees would duplicate placements in a combined course.
        if (matches.stream().anyMatch(match -> stagePlanRuntimeIndex().owns(asString(match.view().get("viewId"))))) {
            matches = matches.stream().filter(match -> stagePlanRuntimeIndex().owns(asString(match.view().get("viewId")))).toList();
        }

        if (isCombinedCourseProfileRequest(normalizedRequestedScope)) {
            MatchScore bestScore = matches.get(0).score();
            List<Map<String, Object>> mergeCandidates = matches.stream()
                    .filter(match -> match.score().scopeSize() == bestScore.scopeSize())
                    .filter(match -> match.score().stageFallbackCount() == bestScore.stageFallbackCount())
                    .filter(match -> match.score().courseFallbackCount() == bestScore.courseFallbackCount())
                    .map(ViewMatch::view)
                    .toList();
            if (mergeCandidates.size() > 1 && bestScore.courseFallbackCount() > 0) {
                return stagePlanRuntimeIndex().bind(mergeViews(landscapeId, requestedScope, mergeCandidates), normalizedRequestedScope);
            }
        }

        return deepFreezeMap(stagePlanRuntimeIndex().bind(matches.get(0).view(), normalizedRequestedScope));
    }

    private static boolean hasExactLearnerAnchorScope(
            Map<String, ?> authoredScope,
            Map<String, String> normalizedRequestedScope) {
        String requestedSchoolForm = normalizeValue(normalizedRequestedScope.get("schoolForm"));
        String authoredSchoolForm = normalizeValue(asString(authoredScope.get("schoolForm")));
        String requestedStage = normalizeValue(normalizedRequestedScope.get(STAGE_KEY));
        String authoredStage = normalizeValue(asString(authoredScope.get(STAGE_KEY)));
        return StringUtils.hasText(requestedSchoolForm)
                && requestedSchoolForm.equals(authoredSchoolForm)
                && StringUtils.hasText(requestedStage)
                && requestedStage.equals(authoredStage);
    }

    /**
     * Resolves a committed learner scope without weakening its authored stage
     * semantics.
     *
     * <p>Repository composition views may deliberately omit Level-2
     * dimensions that do not narrow their applicability, for example a
     * DE-wide Sek-I view or a duration-neutral Sek-II view. Such a reviewed
     * scope is a compatible authored subset, not a heuristic fallback. School
     * form and stage must still match exactly, and unknown dimensions remain
     * fail-closed. Package offering identity remains exact in
     * {@link PackageCompositionViewState}; only this learner adapter selects
     * the most specific compatible authored offering.</p>
     */
    public Map<String, Object> findLearnerScopeView(
            String landscapeId,
            Map<String, String> requestedScope) {
        Map<String, String> normalizedRequestedScope =
                normalizeScope(requestedScope == null ? Map.of() : requestedScope);
        if (!isConstrainedLearnerScope(normalizedRequestedScope)) {
            return null;
        }
        if (packageState == null) {
            // The former CrossStage view also served learners who never chose a profile.
            if (POLITICS_ECONOMICS.equals(landscapeId)
                    && Set.of(STAGE_CROSS, "SEKII").contains(normalizeValue(normalizedRequestedScope.get(STAGE_KEY)))
                    && normalizedRequestedScope.putIfAbsent(COURSE_PROFILE_KEY, COURSE_PROFILE_COMBINED) == null) {
                // A joint course repeats the scope it was asked for. No course of this subject depends on the duration,
                // so the answer must not read as if G8 and G9 were on offer.
                normalizedRequestedScope.remove("durationModel");
            }
            return findRepositoryMatchingView(
                    landscapeId,
                    normalizedRequestedScope,
                    true);
        }

        if (!StringUtils.hasText(landscapeId)) {
            return null;
        }
        List<PackageOfferingMatch> matches = packageState.offeringsByLandscapeId()
                .getOrDefault(landscapeId.trim(), List.of())
                .stream()
                .filter(offering -> servesRequestedLand(offering.viewIds(), normalizedRequestedScope))
                .map(offering -> new PackageOfferingMatch(
                        offering,
                        scoreScopeMatch(offering.scope(), normalizedRequestedScope)))
                .filter(match -> match.score() != null)
                .filter(match -> hasExactLearnerAnchorScope(
                        match.offering().scope(),
                        normalizedRequestedScope))
                .sorted(Comparator
                        .<PackageOfferingMatch>comparingInt(match -> match.score().scopeSize())
                        .reversed()
                        .thenComparingInt(match -> match.score().courseFallbackCount())
                        .thenComparingInt(match -> match.score().coursePreferenceRank())
                        .thenComparing(match -> match.offering().offeringId()))
                .toList();
        if (matches.isEmpty()) {
            return null;
        }
        return packageState.resolveOfferingDocument(
                matches.get(0).offering().offeringId());
    }

    /**
     * The one condition "no matching view" (3 December 2026): {@link #findLearnerScopeView} found no view for the
     * learner's scope. The view lookup answers 204 to the Cockpit for it ({@code CompositionViewUiController}), and the
     * learner runtime delivers the subject's filtered catalog for it, whose catalog clusters are the units of a
     * Gymnasium subject ({@code CatalogUnitsByRule}). A scope without school form and stage finds no view either.
     */
    public static boolean noMatchingView(Map<String, Object> learnerScopeView) {
        return learnerScopeView == null || learnerScopeView.isEmpty();
    }

    boolean hasRepositoryExtensionViews(String landscapeId) {
        return packageState == null && repositoryViewIndex().byLandscapeId()
                .getOrDefault(normalizeValue(landscapeId), List.of()).stream()
                .anyMatch(CompositionViewExtensions::supports);
    }

    public List<CompositionViewExtensions.Group> electionGroupsForLearnerScope(
            String landscapeId, Map<String, String> requestedScope) {
        return CompositionViewExtensions.groups(findLearnerScopeView(landscapeId, requestedScope));
    }

    public CompositionViewExtensions.Selection selectExtensionsForLearnerScope(
            Map<String, Object> view, Object selection) {
        var result = selectExtensions(view, selection);
        // The units a learner receives are those of the tree actually built for the stored choice.
        CompositionViewUnits.validateTree(result.view(), "learner view " + view.get("viewId") + " with choice " + selection,
                unitContainsGraph(result.view()));
        return result;
    }

    private CompositionViewExtensions.Selection selectExtensions(Map<String, Object> view, Object selection) {
        var selected = CompositionViewExtensions.select(view, selection);
        if (selected.excludedNodes().isEmpty() || !(view.get("mergedFromViewIds") instanceof List<?> sourceIds)) {
            return selected;
        }
        // Resolve roles anew after selecting each source. A support placement
        // in one profile may have been redundant only while another profile's
        // now deselected target was still included.
        var sourceViews = sourceIds.stream().map(id -> findSingleViewById(asString(id))).toList();
        if (sourceViews.stream().anyMatch(Objects::isNull)) return selected;
        var sourceSelections = sourceViews.stream().map(source -> CompositionViewExtensions.select(source, selection)).toList();
        var projected = new LinkedHashMap<>(selected.view());
        projected.put("rootNodes", mergedRoots(sourceSelections.stream().map(CompositionViewExtensions.Selection::view).toList()));
        var excluded = sourceSelections.stream().flatMap(source -> source.excludedNodes().stream()).toList();
        return new CompositionViewExtensions.Selection(Collections.unmodifiableMap(projected), excluded);
    }

    private static boolean isConstrainedLearnerScope(
            Map<String, String> normalizedRequestedScope) {
        return LEARNER_SCOPE_DIMENSIONS.containsAll(normalizedRequestedScope.keySet())
                && StringUtils.hasText(normalizedRequestedScope.get("schoolForm"))
                && StringUtils.hasText(normalizedRequestedScope.get(STAGE_KEY))
                && !"ALL".equals(normalizeValue(
                        normalizedRequestedScope.get("jurisdiction")));
    }

    private Map<String, Object> learnerView(String viewId, Map<String, Map<String, Object>> learnerViews) {
        Map<String, Object> selected = viewId == null ? null : learnerViews.get(viewId);
        return selected == null ? findViewById(viewId) : selected;
    }

    public Map<String, Object> findViewById(String viewId) {
        if (!StringUtils.hasText(viewId)) {
            return null;
        }
        String normalizedViewId = viewId.trim();
        if (packageState != null) {
            return packageState.findViewDocumentById(normalizedViewId);
        }
        Map<String, Object> authoredView = findSingleViewById(normalizedViewId);
        if (authoredView != null) {
            return authoredView;
        }
        if (normalizedViewId.startsWith("merged:")) {
            List<Map<String, Object>> sourceViews = Arrays.stream(normalizedViewId.substring("merged:".length()).split("\\+"))
                    .map(String::trim)
                    .filter(StringUtils::hasText)
                    .map(this::findSingleViewById)
                    .filter(Objects::nonNull)
                    .toList();
            if (sourceViews.isEmpty()) {
                return null;
            }
            if (sourceViews.size() == 1) {
                return Collections.unmodifiableMap(new LinkedHashMap<>(sourceViews.get(0)));
            }
            return mergeViews(
                    asString(sourceViews.get(0).get("landscapeId")),
                    asStringMap(sourceViews.get(0).get("scope")),
                    sourceViews);
        }
        return null;
    }

    public Map<String, Object> findOfferingById(String offeringId) {
        if (packageState == null || !StringUtils.hasText(offeringId)) {
            return null;
        }
        return packageState.resolveOfferingDocument(offeringId.trim());
    }

    public Map<String, Object> findDefaultView(String landscapeId) {
        if (packageState == null || !StringUtils.hasText(landscapeId)) {
            return null;
        }
        return packageState.resolveDefaultDocument(landscapeId.trim());
    }

    boolean hasRepositoryViews(String landscapeId) {
        return repositoryViewIndex().byLandscapeId().containsKey(normalizeValue(landscapeId));
    }

    public boolean isAuthoritativeForLandscape(String landscapeId) {
        return packageState != null
                && StringUtils.hasText(landscapeId)
                && packageState.isManagedLandscape(landscapeId.trim());
    }

    private Map<String, Object> findSingleViewById(String viewId) {
        Map<String, Object> view =
                repositoryViewIndex().byViewId().get(normalizeValue(viewId));
        return view == null
                ? null
                : Collections.unmodifiableMap(new LinkedHashMap<>(view));
    }

    private record MatchScore(int scopeSize, int stageFallbackCount, int courseFallbackCount, int coursePreferenceRank) {
    }

    private record ViewMatch(Map<String, Object> view, MatchScore score) {
    }

    private record PackageOfferingMatch(
            PackageCompositionViewState.Offering offering,
            MatchScore score) {
    }

    private record RepositoryViewIndex(
            Map<String, List<Map<String, Object>>> byLandscapeId,
            Map<String, Map<String, Object>> byViewId,
            Map<String, List<CompositionViewUnits.Finding>> unitFindings) {
    }

    /**
     * The measured findings of the learning-unit rules (3 December 2026) for the repository's authored views, by view
     * ID and, for rule 4, by subject and Land: rule 2 (opening), rule 4 (family) and a target both under a unit and
     * outside every unit. They never refuse a view; loading logs their count once per view. Empty for a package.
     */
    public Map<String, List<CompositionViewUnits.Finding>> unitFindings() {
        return packageState == null ? repositoryViewIndex().unitFindings() : Map.of();
    }

    /**
     * One service instance represents one repository directory snapshot. Load
     * and validate its authored views once, then reuse immutable indexes for
     * every offering probe and learner-facing resolution. Changed authored view
     * files require a new service instance; neither this index nor its merged
     * trees hot-reload independently of that source snapshot.
     */
    private RepositoryViewIndex repositoryViewIndex() {
        RepositoryViewIndex current = repositoryViewIndex;
        if (current != null) {
            return current;
        }
        synchronized (this) {
            current = repositoryViewIndex;
            if (current == null) {
                current = loadRepositoryViewIndex();
                repositoryViewIndex = current;
            }
            return current;
        }
    }

    private StagePlanRuntimeIndex stagePlanRuntimeIndex() {
        StagePlanRuntimeIndex current = stagePlanRuntimeIndex;
        if (current != null) return current;
        synchronized (this) {
            current = stagePlanRuntimeIndex;
            if (current == null) {
                try {
                    current = new StagePlanRuntimeIndex(Path.of(properties.getDirectory()), objectMapper);
                } catch (IllegalStateException error) {
                    // Plan metadata is optional presentation, never permission to
                    // make state/results unreadable (owner decision 11 November).
                    // The strict reader and materialization checks still reject it.
                    LOG.warn("STAGE_PLAN_INDEX_UNAVAILABLE: {}; compatibility views remain readable without declared plan metadata", error.getMessage());
                    current = StagePlanRuntimeIndex.unavailable(Path.of(properties.getDirectory()), objectMapper);
                }
                stagePlanRuntimeIndex = current;
            }
            return current;
        }
    }

    private RepositoryViewIndex loadRepositoryViewIndex() {
        Path baseDir = Path.of(properties.getDirectory()).resolve(COMPOSITION_VIEW_ROOT);
        if (!Files.isDirectory(baseDir)) {
            return new RepositoryViewIndex(Map.of(), Map.of(), Map.of());
        }

        Map<String, List<CompositionViewUnits.Finding>> unitFindings = new LinkedHashMap<>();
        // The canonical graph and the orientation goals are read once for the whole load.
        Map<String, List<String>> contains = canonicalGraphSupplier == null ? null : canonicalGraphSupplier.get();
        java.util.function.Predicate<String> orientation = orientationGoals();
        try (Stream<Path> stream = Files.walk(baseDir)) {
            List<Map<String, Object>> views = stream
                    .filter(Files::isRegularFile)
                    .filter(path -> path.getFileName().toString().endsWith(".view.json"))
                    .sorted()
                    .map(path -> readViewFile(path, contains, orientation, unitFindings))
                    .filter(Objects::nonNull)
                    .map(CompositionViewService::deepFreezeMap)
                    .toList();
            Map<String, List<Map<String, Object>>> mutableByLandscapeId =
                    new LinkedHashMap<>();
            Map<String, Map<String, Object>> mutableByViewId =
                    new LinkedHashMap<>();
            for (Map<String, Object> view : views) {
                mutableByLandscapeId
                        .computeIfAbsent(
                                normalizeValue(asString(view.get("landscapeId"))),
                                ignored -> new ArrayList<>())
                        .add(view);
                mutableByViewId.putIfAbsent(normalizeValue(asString(view.get("viewId"))), view);
            }
            Map<String, List<Map<String, Object>>> byLandscapeId =
                    new LinkedHashMap<>();
            mutableByLandscapeId.forEach((landscapeId, landscapeViews) -> {
                // Rule 4 of learning units declared in views: one format per subject and Land once a view is 1.4,
                // and agreement on the shared nodes.
                Map<String, List<Map<String, Object>>> family = new LinkedHashMap<>();
                landscapeViews.forEach(view -> family.computeIfAbsent(
                        normalizeValue(asString(asMap(view.get("scope")).get("jurisdiction"))), ignored -> new ArrayList<>()).add(view));
                // Measured since 3 December 2026: a disagreement is a finding, not a refusal.
                family.forEach((jurisdiction, members) -> {
                    String familyId = landscapeId + " / " + jurisdiction;
                    var findings = CompositionViewUnits.validateFamily(members, familyId,
                            members.stream().anyMatch(CompositionViewUnits::isUnitsFormat) ? contains : null);
                    if (!findings.isEmpty()) {
                        unitFindings.put(familyId, List.copyOf(findings));
                        LOG.info("Composition view family {}: {} learning-unit findings (family)", familyId, findings.size());
                    }
                });
                // The Grundkurs and Leistungskurs of one scope merge for a learner who takes both: a unit placed under
                // different parents is a finding (family, merged); the merged tree keeps the first view's parent.
                Map<String, List<Map<String, Object>>> mergedProfiles = new LinkedHashMap<>();
                landscapeViews.forEach(view -> {
                    Map<String, Object> scope = new java.util.TreeMap<>(asMap(view.get("scope")));
                    Object course = scope.remove("courseProfile");
                    if ("GK".equals(course) || "LK".equals(course)) {
                        mergedProfiles.computeIfAbsent(scope.toString(), ignored -> new ArrayList<>()).add(view);
                    }
                });
                mergedProfiles.forEach((scope, members) -> {
                    if (members.size() < 2) return;
                    // The merge order of a combined request: the Leistungskurs first (see matchCourseProfileScope).
                    List<Map<String, Object>> ordered = members.stream().sorted(Comparator
                            .<Map<String, Object>>comparingInt(view -> "LK".equals(asMap(view.get("scope")).get("courseProfile")) ? 0 : 1)
                            .thenComparing(view -> asString(view.get("viewId")))).toList();
                    String mergedId = landscapeId + " / merged " + ordered.stream().map(view -> asString(view.get("viewId"))).toList();
                    var findings = CompositionViewUnits.validateMergedParents(ordered, mergedId);
                    if (!findings.isEmpty()) {
                        unitFindings.put(mergedId, List.copyOf(findings));
                        LOG.info("Composition views {}: {} learning-unit findings (family, merged)", mergedId, findings.size());
                    }
                });
                Map<String, List<Map<String, Object>>> byJurisdiction = new LinkedHashMap<>();
                landscapeViews.stream().filter(CompositionViewExtensions::supports).forEach(view -> {
                    String jurisdiction = normalizeValue(asString(asMap(view.get("scope")).get("jurisdiction")));
                    byJurisdiction.computeIfAbsent(jurisdiction, ignored -> new ArrayList<>()).add(view);
                });
                byJurisdiction.forEach((jurisdiction, jurisdictionViews) -> {
                    try {
                        CompositionViewExtensions.mergeGroups(jurisdictionViews);
                    } catch (IllegalStateException e) {
                        throw new IllegalStateException("Invalid election declarations for " + landscapeId + " / "
                                + jurisdiction + " in " + jurisdictionViews.stream().map(view -> view.get("viewId")).toList()
                                + ": " + e.getMessage(), e);
                    }
                });
                byLandscapeId.put(landscapeId, List.copyOf(landscapeViews));
            });
            return new RepositoryViewIndex(
                    Collections.unmodifiableMap(byLandscapeId),
                    Collections.unmodifiableMap(new LinkedHashMap<>(mutableByViewId)),
                    Collections.unmodifiableMap(unitFindings));
        } catch (IOException e) {
            throw new IllegalStateException("Failed to load composition views from " + baseDir, e);
        }
    }

    private Map<String, Object> readViewFile(Path path, Map<String, List<String>> contains,
            java.util.function.Predicate<String> orientation, Map<String, List<CompositionViewUnits.Finding>> unitFindings) {
        try {
            Map<String, Object> view = objectMapper.readValue(path.toFile(), MAP_TYPE);
            boolean extensionFormat = CompositionViewExtensions.supports(view);
            if (!extensionFormat && (view.containsKey("electionGroups")
                    || view.containsKey(CompositionViewExtensions.HISTORICAL_ASSESSMENT_PLACEMENTS)
                    || CompositionViewExtensions.isExtensionSchema(view.get("$schema")))) {
                throw extensionFormatRequired(path, "root");
            }
            validateProjectionRoles(view.get("rootNodes"), path, "rootNodes", extensionFormat);
            CompositionViewExtensions.sourceGroups(view);
            // Every section with a target below is a unit (3 December 2026): level 1 refuses the view, the rest is measured.
            var findings = new LinkedHashSet<>(CompositionViewUnits.validateSource(view, path.toString(), contains, orientation));
            if (CompositionViewUnits.isUnitsFormat(view)) {
                // Each stored choice builds its own tree: a removed preparation override can expose a second place or opening.
                for (Object choice : java.util.Arrays.asList(null, List.of(), "maximum")) {
                    findings.addAll(CompositionViewUnits.validateSource(CompositionViewExtensions.select(view, choice).view(),
                            path + " with the choice " + (choice == null ? "absent" : choice instanceof List<?> ? "[]" : choice),
                            contains, orientation));
                }
            }
            if (!findings.isEmpty()) {
                String viewId = asString(view.get("viewId"));
                unitFindings.put(viewId, List.copyOf(findings));
                Map<String, Long> byRule = new java.util.TreeMap<>(findings.stream().collect(java.util.stream.Collectors.groupingBy(
                        CompositionViewUnits.Finding::rule, java.util.stream.Collectors.counting())));
                LOG.info("Composition view {}: {} learning-unit findings {}", viewId, findings.size(), byRule);
            }
            return stagePlanRuntimeIndex().instrument(path, view);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to parse composition view " + path, e);
        }
    }

    /** The orientation goals for rule 2 at load, where the service knows them. */
    private java.util.function.Predicate<String> orientationGoals() {
        if (orientationGoalSupplier == null) return null;
        Set<String> orientation = orientationGoalSupplier.get();
        return orientation == null ? null : orientation::contains;
    }

    /** The canonical contains graph for the unit checks of a 1.4 view, where the service has one. */
    private Map<String, List<String>> unitContainsGraph(Map<String, Object> view) {
        return canonicalGraphSupplier != null && CompositionViewUnits.isUnitsFormat(view) ? canonicalGraphSupplier.get() : null;
    }

    private static Map<String, Object> asMap(Object value) {
        if (value instanceof Map<?, ?> map) {
            Map<String, Object> normalized = new LinkedHashMap<>();
            map.forEach((key, entry) -> {
                if (key instanceof String stringKey) {
                    normalized.put(stringKey, entry);
                }
            });
            return normalized;
        }
        return Collections.emptyMap();
    }

    private static Map<String, String> asStringMap(Object value) {
        if (!(value instanceof Map<?, ?> map)) {
            return Collections.emptyMap();
        }
        Map<String, String> normalized = new LinkedHashMap<>();
        map.forEach((key, entry) -> {
            if (key instanceof String stringKey && entry instanceof String text && StringUtils.hasText(text)) {
                normalized.put(stringKey, text.trim());
            }
        });
        return normalized;
    }

    private static String asString(Object value) {
        return value instanceof String text ? text : "";
    }

    private static Map<String, Object> findStructureNode(Object rawNodes, String nodeId) {
        if (!StringUtils.hasText(nodeId)) {
            return null;
        }
        for (Map<String, Object> node : asNodeList(rawNodes)) {
            if ("structure".equals(asString(node.get("kind"))) && nodeId.equals(asString(node.get("id")))) {
                return node;
            }
            Map<String, Object> childMatch = findStructureNode(node.get("children"), nodeId);
            if (childMatch != null) {
                return childMatch;
            }
        }
        return null;
    }

    private static void collectReferencedGoalIds(Map<String, Object> node, LinkedHashSet<String> goalIds) {
        if (node == null) {
            return;
        }

        String kind = asString(node.get("kind"));
        if ("canonicalSubtree".equals(kind) || "goalEntry".equals(kind)) {
            String goalId = asString(node.get("goalId"));
            if (StringUtils.hasText(goalId)) {
                goalIds.add(goalId);
            }
            return;
        }

        if ("landscapeEntry".equals(kind)) {
            // Landscape entries cannot be resolved without the landscape graph; callers can
            // still resolve canonical subtree and goal entry children of the same structure.
            return;
        }

        for (Map<String, Object> child : asNodeList(node.get("children"))) {
            collectReferencedGoalIds(child, goalIds);
        }
    }

    private static String normalizeValue(String value) {
        return StringUtils.hasText(value)
                ? value.trim().toUpperCase(Locale.ROOT)
                : "";
    }

    private static Map<String, String> normalizeScope(Map<String, ?> rawScope) {
        Map<String, String> normalized = new LinkedHashMap<>();
        rawScope.forEach((key, value) -> {
            if (!(value instanceof String text) || !StringUtils.hasText(text)) {
                return;
            }
            normalized.put(key, text.trim());
        });
        return normalized;
    }

    private static MatchScore scoreScopeMatch(Map<String, String> viewScope, Map<String, String> requestedScope) {
        if (viewScope.isEmpty()) {
            return requestedScope.isEmpty() ? new MatchScore(0, 0, 0, 0) : null;
        }

        int stageFallbackCount = 0;
        int courseFallbackCount = 0;
        int coursePreferenceRank = 0;
        for (Map.Entry<String, String> entry : viewScope.entrySet()) {
            String requestedValue = requestedScope.get(entry.getKey());
            if (!StringUtils.hasText(requestedValue)) {
                return null;
            }

            if (STAGE_KEY.equals(entry.getKey())) {
                StageMatch stageMatch = matchStageScope(entry.getValue(), requestedValue);
                if (stageMatch == StageMatch.NONE) {
                    return null;
                }
                if (stageMatch == StageMatch.FALLBACK) {
                    stageFallbackCount += 1;
                }
                continue;
            }

            if (COURSE_PROFILE_KEY.equals(entry.getKey())) {
                CourseProfileMatch courseProfileMatch = matchCourseProfileScope(entry.getValue(), requestedValue);
                if (courseProfileMatch == null) {
                    return null;
                }
                if (courseProfileMatch.fallback()) {
                    courseFallbackCount += 1;
                }
                coursePreferenceRank += courseProfileMatch.preferenceRank();
                continue;
            }

            if (!normalizeValue(requestedValue).equals(normalizeValue(entry.getValue()))) {
                return null;
            }
        }

        if (stageFallbackCount > 0
                && StringUtils.hasText(requestedScope.get(COURSE_PROFILE_KEY))
                && !viewScope.containsKey(COURSE_PROFILE_KEY)) {
            return null;
        }

        return new MatchScore(viewScope.size(), stageFallbackCount, courseFallbackCount, coursePreferenceRank);
    }

    private enum StageMatch {
        EXACT,
        FALLBACK,
        NONE
    }

    private record CourseProfileMatch(boolean fallback, int preferenceRank) {
    }

    /** Reuses authoritative scope-value compatibility without selecting or inferring a view. */
    public static boolean matchesResolvedScopeValue(String dimension, String required, String resolved) {
        if (!StringUtils.hasText(required) || !StringUtils.hasText(resolved)) return false;
        if (STAGE_KEY.equals(dimension)) return matchStageScope(required, resolved) != StageMatch.NONE;
        if (COURSE_PROFILE_KEY.equals(dimension)) return matchCourseProfileScope(required, resolved) != null;
        return normalizeValue(required).equals(normalizeValue(resolved));
    }

    private static StageMatch matchStageScope(String viewStage, String requestedStage) {
        String normalizedViewStage = normalizeValue(viewStage);
        String normalizedRequestedStage = normalizeValue(requestedStage);
        if (!StringUtils.hasText(normalizedViewStage) || !StringUtils.hasText(normalizedRequestedStage)) {
            return StageMatch.NONE;
        }
        if (normalizedViewStage.equals(normalizedRequestedStage)) {
            return StageMatch.EXACT;
        }
        if (STAGE_CROSS.equals(normalizedRequestedStage)
                && ("SEKI".equals(normalizedViewStage) || "SEKII".equals(normalizedViewStage))) {
            return StageMatch.FALLBACK;
        }
        return StageMatch.NONE;
    }

    private static CourseProfileMatch matchCourseProfileScope(String viewCourseProfile, String requestedCourseProfile) {
        String normalizedViewCourseProfile = normalizeValue(viewCourseProfile);
        String normalizedRequestedCourseProfile = normalizeValue(requestedCourseProfile);
        if (!StringUtils.hasText(normalizedViewCourseProfile) || !StringUtils.hasText(normalizedRequestedCourseProfile)) {
            return null;
        }
        if (normalizedViewCourseProfile.equals(normalizedRequestedCourseProfile)) {
            return new CourseProfileMatch(false, 0);
        }
        if (COURSE_PROFILE_ALL.equals(normalizedRequestedCourseProfile)
                || COURSE_PROFILE_COMBINED.equals(normalizedRequestedCourseProfile)) {
            if (COURSE_PROFILE_LK.equals(normalizedViewCourseProfile)) {
                return new CourseProfileMatch(true, 0);
            }
            if (COURSE_PROFILE_GK.equals(normalizedViewCourseProfile)) {
                return new CourseProfileMatch(true, 1);
            }
        }
        return null;
    }

    private static boolean isCombinedCourseProfileRequest(Map<String, String> requestedScope) {
        String requestedCourseProfile = normalizeValue(requestedScope.get(COURSE_PROFILE_KEY));
        return COURSE_PROFILE_ALL.equals(requestedCourseProfile) || COURSE_PROFILE_COMBINED.equals(requestedCourseProfile);
    }

    private Map<String, Object> mergeViews(
            String landscapeId,
            Map<String, String> requestedScope,
            List<Map<String, Object>> views) {
        Map<String, Object> formatMetadata = CompositionViewFormatMetadata.mergeSourceViews(views);
        boolean hasExtensions = views.stream().anyMatch(CompositionViewExtensions::supports);
        var electionGroups = hasExtensions ? CompositionViewExtensions.mergeGroups(views) : List.of();
        List<Map<String, Object>> mergedRootNodes = mergedRoots(views);
        List<String> sourceViewIds = views.stream()
                .map(view -> asString(view.get("viewId")))
                .filter(StringUtils::hasText)
                .distinct()
                .toList();

        Map<String, Object> merged = new LinkedHashMap<>();
        merged.putAll(formatMetadata);
        merged.put("viewId", "merged:" + String.join("+", sourceViewIds));
        merged.put("landscapeId", landscapeId);
        merged.put("scope", Collections.unmodifiableMap(new LinkedHashMap<>(requestedScope)));
        merged.put("rootNodes", mergedRootNodes);
        merged.put("mergedFromViewIds", sourceViewIds);
        if (views.stream().allMatch(CompositionViewUnits::isUnitsFormat)) {
            // A stated coverage carries over; where a source states none, the merged tree's coverage is derived.
            boolean stated = views.stream().allMatch(view -> view.get(CompositionViewUnits.COVERAGE) != null);
            boolean partial = views.stream().anyMatch(view -> "partial".equals(view.get(CompositionViewUnits.COVERAGE)));
            merged.put(CompositionViewUnits.COVERAGE, partial ? "partial"
                    : stated ? "complete" : CompositionViewUnits.derivedCoverage(merged, unitContainsGraph(merged)));
        }
        if (hasExtensions) {
            merged.put("electionGroups", electionGroups);
            String migrationField = CompositionViewExtensions.HISTORICAL_ASSESSMENT_PLACEMENTS;
            List<Object> migrations = views.stream().map(view -> view.get(migrationField)).distinct().toList();
            if (migrations.size() > 1) {
                throw new IllegalStateException("Conflicting historical assessment placements while merging");
            }
            if (migrations.getFirst() != null) merged.put(migrationField, migrations.getFirst());
            CompositionViewExtensions.groups(merged);
        }
        CompositionViewUnits.validateTree(merged, "merged view " + merged.get("viewId"), unitContainsGraph(merged));
        return Collections.unmodifiableMap(merged);
    }


    /**
     * Only the structural merge is shared: scope/landscape envelopes are rebuilt
     * for each lookup. The ordered source documents belong to the immutable view
     * index; full documents prevent equal view IDs from aliasing different sources.
     * Compare the complete current canonical contains graph before any hit,
     * including when a supplier reuses a mutable map/list. A changed graph clears
     * all trees and must pass the ordinary strict merger again. Only an immutable
     * {@link CanonicalContainsGraph} that is still the compared instance is known
     * to be unchanged without that comparison. No learner data, authorization or
     * scope resolution is cached here.
     */
    private List<Map<String, Object>> mergedRoots(List<Map<String, Object>> views) {
        List<Map<String, Object>> key = List.copyOf(views);
        synchronized (mergedViewCacheLock) {
            if (canonicalGraphSupplier != null) {
                Map<String, List<String>> current = canonicalGraphSupplier.get();
                if (current == null) throw new IllegalArgumentException("Canonical contains graph is required");
                boolean immutableCopy = current instanceof CanonicalContainsGraph;
                if (immutableCopy && current == mergedViewGraph) {
                    // The compared instance itself: its content cannot have changed.
                } else if (!current.equals(mergedViewGraph)) {
                    if (immutableCopy) {
                        mergedViewGraph = current;
                    } else {
                        Map<String, List<String>> snapshot = new LinkedHashMap<>();
                        current.forEach((id, children) -> snapshot.put(id, List.copyOf(children)));
                        mergedViewGraph = Collections.unmodifiableMap(snapshot);
                    }
                    mergedViewRoots.clear();
                    formerLandSections.clear();
                } else if (immutableCopy) {
                    // Equal content in a new immutable copy: keep the trees and
                    // recognise this instance from now on.
                    mergedViewGraph = current;
                }
            }
            List<Map<String, Object>> cached = mergedViewRoots.get(key);
            if (cached != null) return cached;
            List<List<Map<String, Object>>> sourceRoots = views.stream()
                    .map(view -> asNodeList(view.get("rootNodes"))).toList();
            List<Map<String, Object>> merged;
            if (views.stream().anyMatch(CompositionViewExtensions::supports)) {
                merged = CourseProfileCompositionViewMerger.mergeExtensionViews(sourceRoots, mergedViewGraph);
            } else {
                merged = canonicalGraphSupplier == null
                        ? CourseProfileCompositionViewMerger.mergeSources(sourceRoots)
                        : CourseProfileCompositionViewMerger.mergeViews(sourceRoots, mergedViewGraph);
            }
            // Also freeze arbitrary nested authored metadata, not only children.
            List<Map<String, Object>> frozen = merged.stream().map(CompositionViewService::deepFreezeMap).toList();
            mergedViewRoots.put(key, frozen);
            while (mergedViewRoots.size() > MAX_MERGED_VIEW_CACHE_ENTRIES) {
                mergedViewRoots.remove(mergedViewRoots.keySet().iterator().next());
            }
            return frozen;
        }
    }

    private static Map<String, Object> deepFreezeMap(Map<String, Object> source) {
        Map<String, Object> frozen = new LinkedHashMap<>();
        source.forEach((key, value) -> frozen.put(key, deepFreezeValue(value)));
        return Collections.unmodifiableMap(frozen);
    }

    private static Object deepFreezeValue(Object value) {
        if (value instanceof Map<?, ?> map) {
            Map<Object, Object> frozen = new LinkedHashMap<>();
            map.forEach((key, child) -> frozen.put(key, deepFreezeValue(child)));
            return Collections.unmodifiableMap(frozen);
        }
        if (value instanceof List<?> list) {
            return list.stream().map(CompositionViewService::deepFreezeValue).toList();
        }
        return value;
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> asNodeList(Object value) {
        if (!(value instanceof List<?> rawList)) {
            return Collections.emptyList();
        }
        List<Map<String, Object>> nodes = new ArrayList<>();
        for (Object entry : rawList) {
            if (entry instanceof Map<?, ?> rawNode) {
                Map<String, Object> node = new LinkedHashMap<>();
                rawNode.forEach((key, childValue) -> {
                    if (key instanceof String stringKey) {
                        node.put(stringKey, childValue);
                    }
                });
                nodes.add(node);
            }
        }
        return nodes;
    }

    private static void validateProjectionRoles(Object rawNodes, Path path, String nodePath, boolean extensionFormat) {
        List<Map<String, Object>> nodes = asNodeList(rawNodes);
        for (int index = 0; index < nodes.size(); index += 1) {
            Map<String, Object> node = nodes.get(index);
            String kind = asString(node.get("kind"));
            String currentPath = nodePath + "[" + index + "]";
            if (!extensionFormat && node.containsKey("extension")) {
                throw extensionFormatRequired(path, currentPath);
            }
            if (supportsProjectionRole(kind)) {
                projectionRole(node, path, currentPath);
            } else if ("landscapeEntry".equals(kind) && node.containsKey("projectionRole")) {
                throw new IllegalStateException(
                        "projectionRole is only supported on canonicalSubtree and goalEntry nodes in composition view "
                                + path + " " + currentPath);
            }
            if ("structure".equals(kind)) {
                validateProjectionRoles(node.get("children"), path, currentPath + ".children", extensionFormat);
            }
        }
    }

    private static IllegalStateException extensionFormatRequired(Path path, String nodePath) {
        return new IllegalStateException("Election declarations require composition view 1.3 in " + path + " " + nodePath);
    }

    private static ProjectionRole projectionRole(Map<String, Object> node, Path path, String nodePath) {
        if (!node.containsKey("projectionRole")) {
            return ProjectionRole.TARGET;
        }
        Object rawRole = node.get("projectionRole");
        if ("target".equals(rawRole)) {
            return ProjectionRole.TARGET;
        }
        if ("prerequisiteOnly".equals(rawRole)) {
            return ProjectionRole.PREREQUISITE_ONLY;
        }
        String location = path == null ? nodePath : path + " " + nodePath;
        throw new IllegalStateException("Unsupported projectionRole in composition view "
                + location + ": " + rawRole);
    }

    private static boolean supportsProjectionRole(String kind) {
        return "canonicalSubtree".equals(kind)
                || "goalEntry".equals(kind);
    }

}
