package com.skillpilot.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi.Block;
import com.skillpilot.backend.api.LearnerLearningPlanApi.EarlierSelection;
import com.skillpilot.backend.domain.LearnerLearningPlan;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Null belongs to rows and signed backups from before this subject changed. An empty list
 * identifies a new plan. An edit may retain earlier selections but cannot add to them.
 * Use the plan's focus sets so that splitting or renaming a block preserves its selection.
 */
final class NationalPlanHistory {
    private static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";

    private NationalPlanHistory() { }

    static boolean tracks(String landscapeId, java.util.function.BooleanSupplier sharedCourse) {
        return "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced".equals(landscapeId)
                || "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a".equals(landscapeId)
                || "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0".equals(landscapeId)
                || "08a43a1b-d97e-522c-9dfa-c950a493364e".equals(landscapeId)
                || ECONOMICS.equals(landscapeId)
                || LearnerService.CANONICAL_POLITICS_ECONOMICS_ID.equals(landscapeId) && sharedCourse.getAsBoolean();
    }

    /** A view can mention inactive prerequisites. Keep only the previously plannable goals lost in this profile. */
    private static final class FormerOffers {
        private static final Map<String, Set<String>> LOST = readGoalIds("former-national-plan-targets-20261217");
    }

    /**
     * The goals a view without a Land no longer plans although its earlier course did, and in Economics the same for the
     * views of every Land, which took over the common course on 28 December 2026.
     */
    static Set<String> formerTargets(String view) {
        return FormerOffers.LOST.getOrDefault(view, Set.of());
    }

    static boolean formerlyPlannable(Set<String> views, String id) {
        return views.stream().anyMatch(view -> formerTargets(view).contains(id));
    }

    /**
     * The older tasks of grades 5 to 13 that have left the course without a Land since 25 December 2026, by subject, and
     * the collections that held nothing else, by their address in each view of that course. So are dissolved folders:
     * a course that holds their sections still reads them ({@link CompositionViewService#sectionsOfDissolvedFolder}).
     * Economics had no view for the upper stage before 28 December 2026: a plan named the clusters of the catalog there,
     * so those that hold nothing any more in some view stand here by their goal ID, for the Länder as well.
     */
    private static final class WithdrawnTasks {
        private static final Map<String, Set<String>> BY_SUBJECT = readGoalIds("withdrawn-national-tasks-20261225");
    }

    /**
     * What a stored plan of the course without a Land reads as absent, because every block of that course has a closing
     * task of its own. The tasks remain in the catalog, as passed results and in the Länder. Only the Länder of Economics
     * have the blocks of the common course and read them as absent, too.
     */
    static Set<String> withdrawnTasks(String landscapeId) {
        return landscapeId == null ? Set.of() : WithdrawnTasks.BY_SUBJECT.getOrDefault(landscapeId, Set.of());
    }

    /** Every learner reads the same sets, so nobody can change them. */
    private static Map<String, Set<String>> readGoalIds(String name) {
        String path = "/curriculum-compatibility/" + name + ".json";
        try (var stream = NationalPlanHistory.class.getResourceAsStream(path)) {
            if (stream == null) throw new IllegalStateException("Missing " + path);
            Map<String, Set<String>> ids = new ObjectMapper().readValue(stream, new TypeReference<>() {});
            ids.replaceAll((owner, goals) -> Set.copyOf(goals));
            return Collections.unmodifiableMap(ids);
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read " + path, e);
        }
    }

    /** Check provenance at the stored addresses, before the server translates sections to the current view. */
    static List<Block> earlierBlocks(List<Block> blocks, List<EarlierSelection> history) {
        if (history == null) return blocks;
        if (history.isEmpty()) return List.of();
        Map<Set<String>, Set<String>> allowed = new LinkedHashMap<>();
        for (var entry : history) allowed.put(Set.copyOf(entry.focusIds()), Set.copyOf(entry.goalIds()));
        var earlier = new ArrayList<Block>();
        for (var block : blocks) {
            var atoms = block.atomicGoalIds();
            var roots = block.goalIds();
            if (block.isAtomicLearning() && atoms != null) {
                var old = allowed.getOrDefault(Set.copyOf(block.focusGoalIds()), Set.of());
                atoms = atoms.stream().filter(old::contains).toList();
                if (atoms.isEmpty()) continue;
            } else if ("milestone".equals(block.kind()) && roots != null) {
                roots = roots.stream().filter(id -> allowed.containsKey(LearnerService.milestoneSelection(id))).toList();
                if (roots.isEmpty()) continue;
            } else continue;
            earlier.add(new Block(block.id(), block.kind(), block.goalId(), block.title(), block.startDate(),
                    block.endDate(), block.date(), atoms, roots, block.active(), block.unitAssignment()));
        }
        return earlier;
    }

    static void update(LearnerLearningPlan plan, List<Block> previous, List<Block> edited,
            LearnerService learners, ObjectMapper json) {
        var held = earlierBlocks(previous, read(plan, json));
        // In Economics an edit starts from the plan as it reads today, without the sections and tasks that have left the
        // course. The other subjects still compare the stored foci, so there an edit gives up the earlier goals of a
        // block that has lost one of its topics.
        var current = ECONOMICS.equals(plan.getLandscapeId())
                ? LearnerLearningPlanService.runtimePlanBlocks(learners, plan.getLearner(), plan.getLandscapeId(), held)
                : learners.withCurrentSectionFoci(plan.getLearner(), plan.getLandscapeId(), held);
        var earlier = LearnerService.learningPlanCapturedSelections(current);
        var retained = new ArrayList<EarlierSelection>();
        LearnerService.learningPlanCapturedSelections(edited).forEach((focus, goals) -> {
            var allowed = earlier.get(focus);
            if (allowed == null) return;
            var keep = goals.stream().filter(allowed::contains).toList();
            if (!keep.isEmpty()) retained.add(new EarlierSelection(focus.stream().sorted().toList(), keep));
        });
        store(plan, retained, json);
    }

    static List<EarlierSelection> read(LearnerLearningPlan plan, ObjectMapper json) {
        if (plan.getNationalCourseHistory() == null) return null;
        try {
            List<EarlierSelection> history = json.readValue(plan.getNationalCourseHistory(), new TypeReference<>() {});
            if (history == null) throw new IllegalStateException("Missing learning-plan history");
            return List.copyOf(history);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Cannot read learning-plan history", e);
        }
    }

    static void store(LearnerLearningPlan plan, List<EarlierSelection> history, ObjectMapper json) {
        try {
            plan.setNationalCourseHistory(history == null ? null : json.writeValueAsString(history));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Cannot write learning-plan history", e);
        }
    }
}
