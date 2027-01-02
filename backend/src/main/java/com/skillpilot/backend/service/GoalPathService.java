package com.skillpilot.backend.service;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.text.Normalizer;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

/**
 * The whole path to a learning goal: every goal that leads to it, across all subjects, with the place the course
 * without a Land gives it. The learning map draws the path from this answer, and a sent link opens it without loading
 * the catalogs. It is public curriculum data and knows nothing about a learner.
 */
@Service
public class GoalPathService {

    static final String GERMAN_PREFIX = "/weg/";
    static final String ENGLISH_PREFIX = "/path/";
    /** The subjects whose courses „Lernkarte erkunden“ opens by address (app/src/utils/publicLearningMap.ts). */
    private static final List<String> SCHOOL_SUBJECTS = List.of(
            "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a",
            "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0", "08a43a1b-d97e-522c-9dfa-c950a493364e",
            "605bdaf6-32d5-56fd-8d92-5a80c2fd2901", "51b60137-46e8-5498-973e-ea38bb32f327");
    /** The end of a section ID in a national view says which year or semester it is, in this order. */
    private static final Pattern STAGE_ID = Pattern.compile("(?:^|-)(j\\d+|[eq]\\d|extensions)$");
    private static final List<String> STAGES = List.of("j5", "j6", "j7", "j8", "j9", "j10", "e1", "e2", "q1", "q2", "q3", "q4", "extensions");
    private static final int LAST_LOWER_STAGE = STAGES.indexOf("j10");
    /**
     * An address ends in the first eight characters of the goal ID; the words before it are only for people. A card deck
     * whose ID is a name instead of a UUID keeps its whole ID.
     */
    private static final Pattern NAME = Pattern.compile("(?:[a-z0-9-]*-)?([0-9a-f]{8})");

    private final LandscapeService landscapes;
    private final CompositionViewService views;
    private volatile Index index;

    public GoalPathService(LandscapeService landscapes, CompositionViewService views) {
        this.landscapes = landscapes;
        this.views = views;
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record GoalPath(String goalId, String address, String mapAddress, boolean timed, List<Named> subjects,
            List<Named> stages, List<PathGoal> goals) {
        public PathGoal goal() {
            return goals.stream().filter(goal -> goal.id().equals(goalId)).findFirst().orElseThrow();
        }
    }

    public record Named(String id, String title) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record PathGoal(String id, String title, String description, String subject, Integer stage, String unit,
            Boolean opening, Picture image, List<String> requires) {
    }

    public record Picture(String url, String alt) {
    }

    private record Text(String de, String en) {
        String in(boolean english) {
            return english && en != null && !en.isBlank() ? en : de;
        }
    }

    private record Place(String stageKey, Text stage, Text unit, boolean target, String course) {
    }

    private record Entry(LearningGoal goal, SkillLandscape landscape) {
    }

    private record Index(List<SkillLandscape> generation, Map<String, Entry> goals, Map<String, List<String>> byKey, Map<String, Place> places) {
    }

    /** The path to a goal, named by its ID or by the last part of its address. */
    public Optional<GoalPath> path(String name, boolean english) {
        Index current = index();
        Entry target = find(current, name);
        if (target == null) return Optional.empty();

        var needed = new LinkedHashSet<String>();
        var open = new ArrayDeque<>(List.of(target.goal().getId()));
        while (!open.isEmpty()) {
            String id = open.poll();
            if (!needed.add(id)) continue;
            open.addAll(requires(current, id));
        }
        var stages = new TreeMap<String, Text>(Comparator.comparingInt(GoalPathService::stageOrder).thenComparing(Comparator.naturalOrder()));
        var subjects = new LinkedHashMap<String, Named>();
        for (String id : needed) {
            Place place = current.places().get(id);
            if (place != null) stages.putIfAbsent(place.stageKey(), place.stage());
            SkillLandscape landscape = current.goals().get(id).landscape();
            subjects.computeIfAbsent(landscape.getLandscapeId(), key -> new Named(key, subjectTitle(landscape, english)));
        }
        List<String> stageKeys = List.copyOf(stages.keySet());
        List<Named> orderedSubjects = subjects.values().stream()
                .sorted(Comparator.comparingInt(subject -> Math.floorMod(SCHOOL_SUBJECTS.indexOf(subject.id()), 100))).toList();
        List<PathGoal> goals = needed.stream().map(id -> {
            Entry entry = current.goals().get(id);
            LearningGoal goal = entry.goal();
            Place place = current.places().get(id);
            return new PathGoal(id, new Text(goal.getTitle(), goal.getTitleEn()).in(english),
                    new Text(goal.getDescription(), goal.getDescriptionEn()).in(english), entry.landscape().getLandscapeId(),
                    place == null ? null : stageKeys.indexOf(place.stageKey()), place == null || place.unit() == null ? null : place.unit().in(english),
                    opening(goal) ? true : null, picture(goal, english), List.copyOf(requires(current, id)));
        }).toList();
        return Optional.of(new GoalPath(target.goal().getId(), address(current, target, english), mapAddress(current, target),
                stageKeys.stream().allMatch(STAGES::contains), orderedSubjects,
                stages.entrySet().stream().map(stage -> new Named(stage.getKey(), stage.getValue().in(english))).toList(), goals));
    }

    private static int stageOrder(String key) {
        int order = STAGES.indexOf(key);
        return order < 0 ? STAGES.size() : order;
    }

    private static Entry find(Index current, String name) {
        if (name == null) return null;
        Entry named = current.goals().get(name);
        if (named != null) return named;
        Matcher matcher = NAME.matcher(name);
        List<String> found = matcher.matches() ? current.byKey().getOrDefault(matcher.group(1), List.of()) : List.of();
        return found.size() == 1 ? current.goals().get(found.getFirst()) : null;
    }

    private static List<String> requires(Index current, String goalId) {
        List<String> requires = current.goals().get(goalId).goal().getRequires();
        return requires == null ? List.of() : requires.stream().distinct().filter(current.goals()::containsKey).toList();
    }

    private static String address(Index current, Entry target, boolean english) {
        String id = target.goal().getId();
        if (!NAME.matcher(key(id)).matches() || current.byKey().get(key(id)).size() > 1) return (english ? ENGLISH_PREFIX : GERMAN_PREFIX) + id;
        String words = slug(new Text(target.goal().getTitle(), target.goal().getTitleEn()).in(english));
        return (english ? ENGLISH_PREFIX : GERMAN_PREFIX) + (words.isEmpty() ? "" : words + "-") + key(id);
    }

    private static String key(String goalId) {
        return goalId.substring(0, Math.min(8, goalId.length()));
    }

    /** At most eight words of the title; formulas stay out of an address. */
    static String slug(String title) {
        String plain = title.replaceAll("\\$[^$]*\\$", " ").toLowerCase(Locale.ROOT)
                .replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss").replaceAll("[’'`´]", "");
        String ascii = Normalizer.normalize(plain, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        String[] words = ascii.replaceAll("[^a-z0-9]+", " ").trim().split(" ");
        return String.join("-", List.of(words).subList(0, Math.min(8, words.length)));
    }

    /** Where the goal lies in the public learning map; absent for a subject whose map opens by no address. */
    private static String mapAddress(Index current, Entry target) {
        String id = target.goal().getId(), landscapeId = target.landscape().getLandscapeId();
        if (CurriculaService.heldByUnitGates(target.landscape())) return "/explorer/" + id + "?l=" + landscapeId + "&map=1";
        Place place = current.places().get(id);
        if (place == null || place.course() == null || !SCHOOL_SUBJECTS.contains(landscapeId)) return null;
        return "/explorer/" + id + "?l=" + landscapeId + "&course=" + place.course() + "&map=1";
    }

    private static String subjectTitle(SkillLandscape landscape, boolean english) {
        String title = new Text(landscape.getTitle(), landscape.getTitleEn()).in(english);
        return title.split(" · ")[0].replaceAll("\\s*\\([^)]*\\)\\s*$", "");
    }

    private static boolean opening(LearningGoal goal) {
        if (goal.getSemanticKind() != null && !goal.getSemanticKind().isBlank()) return "orientation".equalsIgnoreCase(goal.getSemanticKind().trim());
        return goal.getTags() != null && goal.getTags().stream().anyMatch(tag -> "orientation".equalsIgnoreCase(tag) || "motivation".equalsIgnoreCase(tag));
    }

    private static Picture picture(LearningGoal goal, boolean english) {
        if (goal.getResourceLinks() == null) return null;
        return goal.getResourceLinks().stream()
                .filter(link -> "goal-visualization".equals(link.get("type")) && "primary".equals(link.get("role")) && link.get("url") instanceof String)
                .findFirst().map(link -> {
                    boolean own = english && link.get("urlEn") instanceof String && link.get("reviewStatusEn") != null;
                    Object alt = english ? link.getOrDefault("altTextEn", link.get("altText")) : link.get("altText");
                    return new Picture((String) link.get(own ? "urlEn" : "url"), alt instanceof String text ? text : "");
                }).orElse(null);
    }

    /** Built once per generation of the catalogs. */
    private Index index() {
        List<SkillLandscape> generation = landscapes.getAll();
        Index current = index;
        if (current != null && current.generation() == generation) return current;
        synchronized (this) {
            if (index != null && index.generation() == generation) return index;
            return index = build(generation);
        }
    }

    private Index build(List<SkillLandscape> generation) {
        var goals = new HashMap<String, Entry>();
        var byKey = new HashMap<String, List<String>>();
        var places = new HashMap<String, Place>();
        for (SkillLandscape landscape : generation) {
            if (landscape.getGoals() == null || Boolean.TRUE.equals(landscape.getCompatibilityOnly())) continue;
            for (LearningGoal goal : landscape.getGoals()) {
                if (goal.getId() == null || goal.getContains() != null && !goal.getContains().isEmpty()
                        || !landscape.getLandscapeId().equals(landscapes.getLandscapeIdForGoal(goal.getId()))) continue;
                goals.put(goal.getId(), new Entry(goal, landscape));
                byKey.computeIfAbsent(key(goal.getId()), key -> new ArrayList<>()).add(goal.getId());
            }
        }
        // The own subject's course places a goal; another subject's course only where the own one does not.
        var foreign = new HashMap<String, Place>();
        for (String course : List.of("gk", "lk")) for (String landscapeId : SCHOOL_SUBJECTS) {
            Map<String, Object> view = views.findLearnerScopeView(landscapeId,
                    Map.of("schoolForm", "Gymnasium", "stage", "CrossStage", "courseProfile", course.toUpperCase(Locale.ROOT)));
            if (CompositionViewService.noMatchingView(view)) continue;
            var found = new HashMap<String, Place>();
            children(view, "rootNodes").forEach(node -> collect(node, null, null, null, course, found));
            found.forEach((goalId, place) -> {
                Entry entry = goals.get(goalId);
                if (entry == null) return;
                if (!landscapeId.equals(entry.landscape().getLandscapeId())) foreign.putIfAbsent(goalId, place);
                else if (!places.containsKey(goalId) || place.target() && !places.get(goalId).target()) places.put(goalId, place);
            });
        }
        foreign.forEach(places::putIfAbsent);
        generation.stream().filter(CurriculaService::heldByUnitGates).forEach(landscape -> placeCourse(landscape, places));
        return new Index(generation, Map.copyOf(goals), Map.copyOf(byKey), Map.copyOf(places));
    }

    private static void collect(Map<String, Object> node, String stageKey, Text stage, Text unit, String course, Map<String, Place> found) {
        if ("structure".equals(node.get("kind"))) {
            Text label = new Text(String.valueOf(node.get("label")), (String) node.get("labelEn"));
            Matcher matcher = STAGE_ID.matcher(String.valueOf(node.get("id")));
            if (stageKey == null && matcher.find() && STAGES.contains(matcher.group(1))) {
                stageKey = matcher.group(1);
                stage = label;
            } else if (stageKey != null) {
                unit = label;
            }
        } else if (stageKey != null && node.get("goalId") instanceof String goalId) {
            boolean target = !"prerequisiteOnly".equals(node.get("projectionRole"));
            Place before = found.get(goalId);
            if (before == null || target && !before.target()) {
                found.put(goalId, new Place(stageKey, stage, unit, target, STAGES.indexOf(stageKey) <= LAST_LOWER_STAGE ? "seki" : course));
            }
        }
        for (Map<String, Object> child : children(node, "children")) collect(child, stageKey, stage, unit, course, found);
    }

    /** A course with units of its own is ordered by its parts, which are the sections right below the course. */
    private static void placeCourse(SkillLandscape landscape, Map<String, Place> places) {
        var byId = new HashMap<String, LearningGoal>();
        var contained = new LinkedHashSet<String>();
        for (LearningGoal goal : landscape.getGoals()) {
            byId.put(goal.getId(), goal);
            if (goal.getContains() != null) contained.addAll(goal.getContains());
        }
        int part = 0;
        for (LearningGoal root : landscape.getGoals()) {
            if (contained.contains(root.getId()) || root.getContains() == null) continue;
            for (String partId : root.getContains()) {
                LearningGoal section = byId.get(partId);
                if (section == null || section.getContains() == null || section.getContains().isEmpty()) continue;
                String key = "part-%03d".formatted(part++);
                placeSection(section, new Text(section.getTitle(), section.getTitleEn()), key, byId, places, new LinkedHashSet<>());
            }
        }
    }

    private static void placeSection(LearningGoal section, Text stage, String key, Map<String, LearningGoal> byId, Map<String, Place> places, Set<String> above) {
        if (!above.add(section.getId())) return;
        for (String id : section.getContains()) {
            LearningGoal goal = byId.get(id);
            if (goal == null) continue;
            if (goal.getContains() != null && !goal.getContains().isEmpty()) placeSection(goal, stage, key, byId, places, above);
            else places.putIfAbsent(id, new Place(key, stage, new Text(section.getTitle(), section.getTitleEn()), true, null));
        }
        above.remove(section.getId());
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> children(Map<String, Object> node, String key) {
        return node.get(key) instanceof List<?> list ? (List<Map<String, Object>>) (List<?>) list : List.of();
    }
}
