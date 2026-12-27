package com.skillpilot.backend.service.learningplan;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import java.io.IOException;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import org.springframework.web.server.ResponseStatusException;

/** Selected learning work, independently of the dated quota schedule. */
public final class LearningPlanScopeResolver {
    private LearningPlanScopeResolver() { }

    public record Scope(String kind, String sourceBlockId, String title,
            List<String> goalIds, LocalDate examDate) {
        public Scope {
            goalIds = List.copyOf(new LinkedHashSet<>(goalIds));
        }
    }

    public static Scope resolve(List<LearnerLearningPlanApi.Block> blocks, LocalDate asOf,
            Function<List<String>, List<String>> expandRoots, List<String> boundGoalIds) {
        List<LearnerLearningPlanApi.Block> candidates = blocks.stream()
                .filter(block -> block.isActive() && "milestone".equals(block.kind()))
                .filter(block -> !block.focusGoalIds().isEmpty())
                .sorted(Comparator.comparing(LearnerLearningPlanApi.Block::date)
                        .thenComparing(LearnerLearningPlanApi.Block::id))
                .toList();
        var expanded = new LinkedHashMap<LearnerLearningPlanApi.Block, List<String>>();
        for (var exam : candidates) {
            List<String> atoms = expandExam(exam, expandRoots);
            if (!atoms.isEmpty()) expanded.put(exam, atoms);
        }
        List<LearnerLearningPlanApi.Block> exams = List.copyOf(expanded.keySet());
        // A saved exact focus binds the ongoing exam, including after its date.
        // Only an explicit start resolves a new upcoming exam with an empty binding.
        Set<String> bound = Set.copyOf(boundGoalIds);
        if (!bound.isEmpty()) {
            List<LearnerLearningPlanApi.Block> matches = new java.util.ArrayList<>();
            for (var exam : exams) {
                List<String> atoms = expanded.get(exam);
                if (Set.copyOf(atoms).equals(bound)) matches.add(exam);
            }
            // Only a previously bound exam can predate the relocation of the decks.
            // Every exact current match takes precedence over a historical one.
            if (matches.isEmpty()) {
                for (var exam : exams) {
                    if (PreviousDeckPlacement.matches(exam.focusGoalIds(), expanded.get(exam), bound, expandRoots)) {
                        matches.add(exam);
                    }
                }
            }
            if (!matches.isEmpty()) {
                var matching = nextMilestone(matches, asOf);
                if (matching == null) matching = matches.getLast();
                return examScope(matching, expanded.get(matching).stream().filter(bound::contains).toList());
            }
        }
        var next = nextMilestone(exams, asOf);
        if (next == null && !exams.isEmpty()) next = exams.getLast();
        if (next != null && !next.focusGoalIds().isEmpty()) {
            List<String> atoms = expanded.get(next);
            if (!atoms.isEmpty()) return examScope(next, atoms);
        }
        LinkedHashSet<String> atoms = new LinkedHashSet<>();
        blocks.stream().filter(block -> block.isActive() && block.isAtomicLearning())
                .filter(block -> block.atomicGoalIds() != null)
                .forEach(block -> atoms.addAll(block.atomicGoalIds()));
        return new Scope("plan", null, "Lernplan", List.copyOf(atoms), null);
    }

    /** In December 2026 seven decks moved from the stage into their own topics.
     * Each key lists precisely the decks newly inside that selection, including
     * the intervening semesters. The key "*" lists decks that are new in the
     * catalog and therefore in every selection that holds them. Never accept an
     * arbitrary subset as a binding. */
    private static final class PreviousDeckPlacement {
        private static final Map<String, Set<String>> ADDED = read();

        private static Map<String, Set<String>> read() {
            String path = "/curriculum-compatibility/national-deck-placements-20261219.json";
            try (var stream = LearningPlanScopeResolver.class.getResourceAsStream(path)) {
                if (stream == null) throw new IllegalStateException("Missing " + path);
                return new ObjectMapper().readValue(stream, new TypeReference<>() {});
            } catch (IOException e) {
                throw new IllegalStateException("Cannot read " + path, e);
            }
        }

        static boolean matches(List<String> roots, List<String> current, Set<String> bound,
                Function<List<String>, List<String>> expandRoots) {
            var former = new LinkedHashSet<>(current);
            former.removeAll(ADDED.getOrDefault("*", Set.of()));
            if (former.equals(bound)) return true;
            var moved = new LinkedHashSet<String>();
            for (String root : roots) moved.addAll(ADDED.getOrDefault(root, Set.of()));
            if (moved.isEmpty()) return false;
            if (!former.containsAll(moved) || !former.containsAll(bound)) return false;
            // Another selected root (the stage or an explicitly selected deck)
            // may already have contributed a moved deck to the original union.
            for (String deck : moved) {
                var otherRoots = roots.stream()
                        .filter(root -> !ADDED.getOrDefault(root, Set.of()).contains(deck)).toList();
                if (otherRoots.isEmpty() || !expandRoots.apply(otherRoots).contains(deck)) former.remove(deck);
            }
            return former.equals(bound);
        }
    }

    public static LearnerLearningPlanApi.Block nextMilestone(
            List<LearnerLearningPlanApi.Block> blocks, LocalDate asOf) {
        return blocks.stream()
                .filter(block -> block.isActive() && "milestone".equals(block.kind()))
                .filter(block -> !block.date().isBefore(asOf))
                .min(Comparator.comparing(LearnerLearningPlanApi.Block::date)
                        .thenComparing(LearnerLearningPlanApi.Block::id))
                .orElse(null);
    }

    private static Scope examScope(LearnerLearningPlanApi.Block exam, List<String> atoms) {
        return new Scope("exam", exam.id(), exam.title(), atoms, exam.date());
    }

    private static List<String> expandExam(LearnerLearningPlanApi.Block exam,
            Function<List<String>, List<String>> expandRoots) {
        try {
            return expandRoots.apply(exam.focusGoalIds());
        } catch (ResponseStatusException exception) {
            // Legacy single goalId was unvalidated descriptive metadata. An explicit list
            // is authoritative: when it is invalid the plan cannot be evaluated, and the
            // callers then apply no exam scope (Product Owner, 26 November 2026).
            if (exam.goalIds() == null && exception.getStatusCode().is4xxClientError()) return List.of();
            throw exception;
        }
    }
}
