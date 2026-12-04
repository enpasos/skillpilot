package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.completion.CompiledCompletionProfile;
import com.skillpilot.backend.completion.CompletionApplicationService;
import com.skillpilot.backend.completion.CompletionEvaluation;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.CompletionProfileDefinition;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Measurement only, not part of the ordinary run: it runs when {@code SKILLPILOT_HE_PREP_OUT} names an output folder.
 * Hessian Mathematics, lower stage, G8 and G9, a learner with nothing passed: the regular targets (covered by an exam or
 * deck, or uncovered), the preparations of the closed learning basis that the demand of the automatic completion
 * reaches under the rule of 3 December 2026 (an uncovered regular target is an obligation of its own) and under the
 * base rule (only exams, decks and the other unchanged obligations demand), and among them the "upper-stage
 * preparations": goals a Hessian upper-stage view (Sek II GK or LK) holds as regular targets while the lower-stage view
 * of that duration does not. It writes one TSV per duration, with every upper-stage preparation, and a summary.
 *
 * <p>Run from {@code backend/}: {@code SKILLPILOT_HE_PREP_OUT=/absolute/folder ./gradlew --no-daemon test --tests
 * com.skillpilot.backend.service.HessianLowerStagePreparationsHarnessTest}.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:he-lower-stage-preparations;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
@EnabledIfEnvironmentVariable(named = "SKILLPILOT_HE_PREP_OUT", matches = ".+")
class HessianLowerStagePreparationsHarnessTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PERSONAL = "automatic:personal-curriculum";

    @Autowired LearnerService learnerService;
    @Autowired LearnerRepository learners;
    @Autowired CompletionApplicationService completion;
    @Autowired ObjectMapper mapper;

    @Test
    void measureTheUpperStagePreparationsOfHessianLowerStageMathematics() throws Exception {
        Path out = Path.of(System.getenv("SKILLPILOT_HE_PREP_OUT"));
        Files.createDirectories(out);
        Set<String> upper = new TreeSet<>();
        Map<String, Object> upperViews = new LinkedHashMap<>();
        for (String course : List.of("GK", "LK")) {
            Object projection = projection(learner("SekII", null, course));
            upper.addAll(viewRegular(projection));
            upperViews.put(course, invoke(projection, "compositionViewIds"));
        }
        StringBuilder summary = new StringBuilder("Hessian Mathematics, lower stage: upper-stage preparations\n\n");
        summary.append("Upper-stage views ").append(upperViews).append(": ").append(upper.size())
                .append(" regular targets (GK or LK).\n\n");
        for (String duration : List.of("G8", "G9")) {
            summary.append(measure(duration, upper, out)).append('\n');
        }
        Files.writeString(out.resolve("summary.txt"), summary.toString());
        System.out.println(summary);
    }

    /** One duration: the counts for the summary, and the TSV of its upper-stage preparations. */
    private String measure(String duration, Set<String> upper, Path out) throws Exception {
        Learner learner = learner("SekI", duration, null);
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        Object projection = projection(learner);
        Map<String, LearningGoal> graph = ReflectionTestUtils.invokeMethod(target, "completionGraph", learner, projection);
        CompiledCompletionProfile rule = ReflectionTestUtils.invokeMethod(target, "compileCompletionScope", learner, PERSONAL,
                projection, graph);
        CompletionProfileDefinition definition = ReflectionTestUtils.invokeMethod(target, "automaticCompletionDefinition",
                PERSONAL, projection);
        Set<String> targets = ReflectionTestUtils.invokeMethod(target, "automaticCompletionTargets", PERSONAL, projection);
        Set<String> voluntary = ReflectionTestUtils.invokeMethod(target, "voluntaryAssessments", PERSONAL, projection, graph, targets);
        Set<String> required = ReflectionTestUtils.invokeMethod(target, "requiredRegularGoals", projection, targets);
        Set<String> level2 = invoke(projection, "targetGoalIds");
        String identity = learner.getSelectedCurriculum() + ":" + ReflectionTestUtils.invokeMethod(target, "completionScopeDigest", learner);
        // The base rule: the scope's assessments, decks, unit entries and earlier required set, without own demand.
        CompiledCompletionProfile base = completion.compileAutomatic(definition, identity, graph, targets, level2, voluntary, required);
        CompletionEvaluation underRule = ReflectionTestUtils.invokeMethod(target, "withUnitPlanningCredits",
                completion.evaluate(rule, Map.of()), rule, learner, projection, graph);
        CompletionEvaluation underBase = ReflectionTestUtils.invokeMethod(target, "withUnitPlanningCredits",
                completion.evaluate(base, Map.of()), base, learner, projection, graph);

        // Regular targets as the rule reads them, and their coverage by an exam or deck (as RegularTargetCreditIntegrationTest).
        Set<String> covered = new HashSet<>();
        ArrayDeque<String> pending = new ArrayDeque<>();
        for (String id : base.protectedGoalIds()) {
            LearningGoal goal = graph.get(id);
            if (CompletionProfileCompiler.isAssessment(goal) || CompletionProfileCompiler.isMemory(goal)) {
                pending.addAll(base.directPrerequisites(id));
            }
        }
        while (!pending.isEmpty()) {
            String id = pending.removeFirst();
            if (covered.add(id)) pending.addAll(base.directPrerequisites(id));
        }
        Object scope = invoke(projection, "learningScope");
        Set<String> seeds = scope == null ? Set.of() : ReflectionTestUtils.invokeMethod(scope, "seedAtomicGoalIds");
        Set<String> basis = scope == null ? Set.of() : ReflectionTestUtils.invokeMethod(scope, "learningAtomicGoalIds");
        Set<String> regular = new TreeSet<>();
        for (String id : seeds) {
            LearningGoal goal = graph.get(id);
            if (goal != null && targets.contains(id) && !CompletionProfileCompiler.isAssessment(goal)
                    && !CompletionProfileCompiler.isMemory(goal) && !CompletionProfileCompiler.isOrientation(goal)) {
                regular.add(id);
            }
        }
        Set<String> uncovered = new TreeSet<>(regular);
        uncovered.removeAll(covered);

        // Preparations: ordinary goals of the closed learning basis that are no regular target of the view.
        Set<String> viewRegular = viewRegular(projection);
        Set<String> preparations = new TreeSet<>();
        Map<String, Integer> otherKinds = new TreeMap<>();
        for (String id : basis) {
            if (viewRegular.contains(id)) continue;
            LearningGoal goal = graph.get(id);
            if (goal == null) {
                otherKinds.merge("outside the completion graph", 1, Integer::sum);
            } else if (CompletionProfileCompiler.isAssessment(goal) || CompletionProfileCompiler.isMemory(goal)
                    || CompletionProfileCompiler.isOrientation(goal)) {
                otherKinds.merge(CompletionProfileCompiler.isAssessment(goal) ? "assessment"
                        : CompletionProfileCompiler.isMemory(goal) ? "deck" : "orientation", 1, Integer::sum);
            } else {
                preparations.add(id);
            }
        }
        Set<String> placed = invoke(projection, "prerequisiteOnlyGoalIds");
        long placedPreparations = preparations.stream().filter(placed::contains).count();
        Set<String> upperStage = new TreeSet<>(preparations);
        upperStage.retainAll(upper);
        upperStage.removeAll(viewRegular);

        // Which regular lower-stage targets reach each goal through their prerequisite chain (the compiled scope's edges).
        Map<String, Set<String>> reachedBy = new HashMap<>();
        for (String t : regular) {
            Set<String> seen = new HashSet<>();
            ArrayDeque<String> queue = new ArrayDeque<>(rule.directPrerequisites(t));
            while (!queue.isEmpty()) {
                String id = queue.removeFirst();
                if (!seen.add(id)) continue;
                reachedBy.computeIfAbsent(id, key -> new TreeSet<>()).add(t);
                queue.addAll(rule.directPrerequisites(id));
            }
        }
        // The longest chain of upper-stage preparations below one uncovered target: along any prerequisite path, counting
        // only the upper-stage preparations on it.
        Map<String, Integer> depth = new HashMap<>();
        Map<String, String> next = new HashMap<>();
        int longest = 0;
        String longestTarget = null;
        for (String t : uncovered) {
            int best = 0;
            String bestNext = null;
            for (String prerequisite : rule.directPrerequisites(t)) {
                int d = chain(prerequisite, upperStage, rule, depth, next);
                if (d > best) {
                    best = d;
                    bestNext = prerequisite;
                }
            }
            if (best > longest) {
                longest = best;
                longestTarget = t;
                next.put(t, bestNext);
            }
        }
        List<String> longestChain = new ArrayList<>();
        for (String at = longestTarget == null ? null : next.get(longestTarget); at != null; at = next.get(at)) {
            if (upperStage.contains(at)) longestChain.add(at + " " + graph.get(at).getTitle());
        }

        int demandedRule = 0, demandedBase = 0, upperRule = 0, upperBase = 0, upperOnlyRule = 0;
        StringBuilder tsv = new StringBuilder("id\ttitle\tdemanded_base\tdemanded_own_demand\tlower_stage_targets_reaching"
                + "\tuncovered_lower_stage_targets_reaching\tlower_stage_target_examples\n");
        for (String id : preparations) {
            boolean byRule = underRule.pendingTargetGoalIds().contains(id);
            boolean byBase = underBase.pendingTargetGoalIds().contains(id);
            if (byRule) demandedRule++;
            if (byBase) demandedBase++;
            if (!upperStage.contains(id)) continue;
            if (byRule) upperRule++;
            if (byBase) upperBase++;
            if (byRule && !byBase) upperOnlyRule++;
            Set<String> reaching = reachedBy.getOrDefault(id, Set.of());
            List<String> examples = new ArrayList<>();
            reaching.stream().filter(uncovered::contains).limit(3).forEach(examples::add);
            reaching.stream().filter(t -> !uncovered.contains(t)).limit(3 - examples.size()).forEach(examples::add);
            List<String> described = examples.stream().map(t -> t + " " + graph.get(t).getTitle()
                    + (uncovered.contains(t) ? " (uncovered)" : " (covered)")).toList();
            tsv.append(id).append('\t').append(clean(graph.get(id).getTitle())).append('\t').append(byBase).append('\t')
                    .append(byRule).append('\t').append(reaching.size()).append('\t')
                    .append(reaching.stream().filter(uncovered::contains).count()).append('\t')
                    .append(clean(String.join(" | ", described))).append('\n');
        }
        Path file = out.resolve("he-math-seki-" + duration.toLowerCase() + "-upper-stage-preparations.tsv");
        Files.writeString(file, tsv.toString());
        assertThat(regular).as("regular targets of the %s view", duration).isNotEmpty();
        return "Sek I " + duration + " (views " + invoke(projection, "compositionViewIds") + "):\n"
                + "- regular targets " + regular.size() + ": covered " + (regular.size() - uncovered.size()) + ", uncovered "
                + uncovered.size() + "\n"
                + "- learning basis " + basis.size() + " goals; preparations (ordinary, no regular target of the view) "
                + preparations.size() + " (" + placedPreparations + " of them placed as preparations in the view), other kinds"
                + " outside the view's regular targets " + otherKinds + "\n"
                + "- goals the demand reaches in all (open, nothing passed): own-demand rule "
                + underRule.pendingTargetGoalIds().size() + ", base rule " + underBase.pendingTargetGoalIds().size() + "\n"
                + "- preparations the demand reaches: own-demand rule " + demandedRule + ", base rule " + demandedBase + "\n"
                + "- upper-stage preparations " + upperStage.size() + ": demanded under the own-demand rule " + upperRule
                + ", under the base rule " + upperBase + ", only under the own-demand rule " + upperOnlyRule + "\n"
                + "- longest chain of upper-stage preparations below one uncovered target: " + longest
                + (longestTarget == null ? "" : " (" + longestTarget + " " + graph.get(longestTarget).getTitle() + ": "
                        + longestChain + ")") + "\n"
                + "- TSV " + file.toAbsolutePath() + "\n";
    }

    /** The number of upper-stage preparations on the longest prerequisite path that starts at a goal (memoized). */
    private static int chain(String id, Set<String> upperStage, CompiledCompletionProfile rule, Map<String, Integer> depth,
            Map<String, String> next) {
        Integer known = depth.get(id);
        if (known != null) return known;
        int best = 0;
        String bestNext = null;
        for (String required : rule.directPrerequisites(id)) {
            int d = chain(required, upperStage, rule, depth, next);
            if (d > best) {
                best = d;
                bestNext = required;
            }
        }
        if (bestNext != null) next.put(id, bestNext);
        int result = best + (upperStage.contains(id) ? 1 : 0);
        depth.put(id, result);
        return result;
    }

    /**
     * The view's regular targets: the atoms its views carry with the target role (the seeds of the learning basis), which
     * the rule reads. The projection's target set also holds the prerequisite closure and is not used here.
     */
    private static Set<String> viewRegular(Object projection) {
        Object scope = invoke(projection, "learningScope");
        Set<String> seeds = scope == null ? Set.of() : ReflectionTestUtils.invokeMethod(scope, "seedAtomicGoalIds");
        return new TreeSet<>(seeds);
    }

    private static String clean(String text) {
        return text == null ? "" : text.replaceAll("[\\t\\r\\n]+", " ");
    }

    private Object projection(Learner learner) {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(),
                learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private Learner learner(String stage, String duration, String course) throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("he-lower-stage-preparations-" + UUID.randomUUID());
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> root = new LinkedHashMap<>(Map.of("selected", true, "filterId", "DE-HE", "stage", stage));
        if (duration != null) root.put("durationModel", duration);
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (course != null) entry.put("filterId", course);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, root);
        config.put(MATHEMATICS, entry);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        return learners.saveAndFlush(learner);
    }
}
