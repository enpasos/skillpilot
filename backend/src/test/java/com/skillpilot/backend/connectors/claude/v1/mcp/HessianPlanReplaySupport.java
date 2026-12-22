package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import java.util.List;
import java.util.Map;

/**
 * Replays a plan block that a learner stored before a cut of the Hessian views and reads it as the backend reads it
 * today: the block stays valid, a backup restores it as held, and the plan goes on with the goal the replay leaves
 * open. One class per subject and stage extends it, so that the replays run in several test JVMs.
 */
abstract class HessianPlanReplaySupport extends ClaudeV1CompletionRouteTestSupport {
    LearnerLearningPlanApi.Block replayHistoricalHessianBlock(
            String physics, com.fasterxml.jackson.databind.JsonNode capture) throws Exception {
        return replayHistoricalHessianBlock(physics, capture, "98e42cda-9e5d-5910-b2c0-3e631fd20c78");
    }

    LearnerLearningPlanApi.Block replayHistoricalHessianBlock(
            String subject, com.fasterxml.jackson.databind.JsonNode capture, String rowSeed, String... archivedTaskIds) throws Exception {
        var block = mapper.treeToValue(capture.required("block"), LearnerLearningPlanApi.Block.class);
        var captured = List.of(block);
        var day = block.startDate();
        // Create the row through the public service. Replay the original block and its capture fingerprint.
        var seed = new LearnerLearningPlanApi.Block("seed", "learning", rowSeed, "Startziel", day, day,
                null, List.of(rowSeed), List.of(rowSeed), true);
        learningPlans.upsert(learnerId, subject, new LearnerLearningPlanApi.UpsertRequest(0L, "Lernplan", List.of(seed)), day);
        var stored = storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learnerId, subject).orElseThrow();
        stored.setBlocksJson(mapper.writeValueAsString(captured));
        stored.setScopeFingerprint(capture.required("scopeFingerprint").asText());
        // Replay the pre-migration row. A plan created today instead carries an empty list.
        stored.setNationalCourseHistory(null);
        storedPlans.saveAndFlush(stored);
        // Replay the general focus saved with the original section.
        focus.deleteAll(focus.findByLearner_SkillpilotId(learnerId));
        focus.flush();
        focus.saveAndFlush(new PlannedGoal(learnerRepository.findById(learnerId).orElseThrow(),
                block.focusGoalIds().getFirst()));
        // The course rule for tasks (Product Owner, 5 December 2026): the plan reads without what the replay's one
        // course takes out (the tasks it does not offer and the goals that were in the learning basis only through
        // them) and stays valid while the rest carries; when nothing is left it is outdated and the learner saves it
        // anew. The backup restores the block as it held it, and nothing stored changes. A block the rule does not
        // touch, and every block of both courses, reads as captured.
        // Since 7 December 2026 the same holds for every goal that has left the learner's learning scope within the
        // widest scope of the Land and stage (both courses, every extension); a goal outside it, which a catalog
        // correction took out of every course, keeps the plan outdated as before.
        replayCourseExcluded = courseExcludedGoalIds(subject);
        var readAway = new java.util.HashSet<>(goalsOutsideLearningScope(subject));
        // Explicit expectations from the fixture's test, independent of the runtime retirement check.
        replayArchivedTasks = java.util.Set.of(archivedTaskIds);
        readAway.addAll(replayArchivedTasks);
        var planningScope = java.util.Set.copyOf(learners.getPlanningScope(learnerId, subject).scopeAtomicGoalIds());
        assertThat(java.util.Collections.disjoint(planningScope, replayArchivedTasks)).isTrue();
        var expected = withoutTasks(block, id -> replayCourseExcluded.contains(id) || readAway.contains(id));
        boolean nothingLeft = expected.stream().allMatch(entry -> entry.atomicGoalIds().isEmpty());
        boolean outdated = nothingLeft || expected.stream()
                .anyMatch(entry -> !planningScope.containsAll(entry.atomicGoalIds()));
        var original = learningPlans.getPlan(learnerId, subject, day);
        assertThat(original.stale()).isEqualTo(outdated);
        if (!outdated) assertThat(original.blocks()).isEqualTo(expected);
        // A correction can remove the section a block captured together with all its goals (course-boundary case 6,
        // decision D4 of 7 December 2026). Then the backup import replaces the stored focus by the subject's default
        // focus, as it does for every focus the projection no longer knows; every other replay keeps its focus.
        String storedFocus = block.focusGoalIds().getFirst();
        boolean focusResolves = learningPlanFocusResolves(subject, storedFocus);

        assertThat(storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learnerId, subject)
                .orElseThrow().getBlocksJson()).as("reading a stored block preserves every original ID")
                .isEqualTo(mapper.writeValueAsString(captured));
        learners.importLearner(learnerId, learners.exportLearner(learnerId));
        var restored = learningPlans.getPlan(learnerId, subject, day);
        assertThat(restored.stale()).isEqualTo(outdated);
        if (!outdated) assertThat(restored.blocks()).isEqualTo(expected);
        assertThat(mapper.readValue(storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learnerId, subject)
                .orElseThrow().getBlocksJson(), new com.fasterxml.jackson.core.type.TypeReference<
                        List<LearnerLearningPlanApi.Block>>() {})).as("only catalog retirements leave a restored row")
                .isEqualTo(withoutTasks(block, replayArchivedTasks::contains));
        if (focusResolves) {
            assertThat(focus.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                    .containsExactly(storedFocus);
        } else {
            assertThat(nothingLeft).as("a gone section leaves nothing of its block").isTrue();
            assertThat(focus.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                    .hasSize(1).doesNotContain(storedFocus);
        }
        if (nothingLeft) return block;
        var edited = learningPlans.upsert(learnerId, subject, new LearnerLearningPlanApi.UpsertRequest(
                restored.revision(), "Weiterlernen", restored.blocks()), day);
        assertThat(edited.stale()).isFalse();
        assertThat(edited.blocks()).isEqualTo(expected);
        return block;
    }

    // A read leaves the stored row intact. Import applies permanent catalog retirements, while
    // course-specific omissions remain reversible. Neither operation inserts a replacement exam.
    private static List<LearnerLearningPlanApi.Block> withoutTasks(LearnerLearningPlanApi.Block entry,
            java.util.function.Predicate<String> omit) {
        return List.of(new LearnerLearningPlanApi.Block(entry.id(), entry.kind(), entry.goalId(), entry.title(),
                entry.startDate(), entry.endDate(), entry.date(), entry.atomicGoalIds().stream()
                        .filter(omit.negate()).toList(), entry.goalIds(), entry.active(), entry.unitAssignment()));
    }

    private java.util.Set<String> replayArchivedTasks = java.util.Set.of();

    /** What the course rule takes out for the replay's learner (empty for both courses and no course). */
    java.util.Set<String> replayCourseExcluded = java.util.Set.of();

    /** The goals a stored plan of the subject reads away besides the course rule (7 December 2026). */
    java.util.Set<String> goalsOutsideLearningScope(String subject) {
        Object service = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learners);
        java.util.Set<String> outside = org.springframework.test.util.ReflectionTestUtils.invokeMethod(service,
                "goalsOutsideLearningScope", learnerRepository.findById(learnerId).orElseThrow(), subject);
        return outside == null ? java.util.Set.of() : java.util.Set.copyOf(outside);
    }

    /** Whether a stored plan focus still resolves for the replay's learner ({@code LearnerService}, 7 December 2026). */
    boolean learningPlanFocusResolves(String subject, String focusGoalId) {
        Object service = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learners);
        Boolean resolves = org.springframework.test.util.ReflectionTestUtils.invokeMethod(service,
                "learningPlanFocusResolves", learnerRepository.findById(learnerId).orElseThrow(), subject, focusGoalId);
        return !Boolean.FALSE.equals(resolves);
    }

    java.util.Set<String> courseExcludedGoalIds(String subject) {
        Object service = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learners);
        java.util.Set<String> excluded = org.springframework.test.util.ReflectionTestUtils.invokeMethod(service,
                "courseExcludedGoalIds", learnerRepository.findById(learnerId).orElseThrow(), subject);
        return excluded == null ? java.util.Set.of() : java.util.Set.copyOf(excluded);
    }

    /**
     * Whether the course omits the replay target or the catalog has archived it. Then no path
     * offers it, neither the frontier, nor the plan's next goal, nor an explicit resume, and its replay ends here.
     */
    boolean historicalTargetLeftTheCourse(String subject, String target, java.time.LocalDate today) {
        if (!replayCourseExcluded.contains(target) && !replayArchivedTasks.contains(target)) return false;
        assertThat(learners.getUncompactedRichFrontier(learnerId)).noneSatisfy(goal -> assertThat(goal.id()).isEqualTo(target));
        var plan = learningPlans.getPlan(learnerId, subject, today);
        if (plan.nextEligibleGoal() != null) assertThat(plan.nextEligibleGoal().goalId()).isNotEqualTo(target);
        assertThat(resumeHistoricalPlan().activeGoalId()).isNotEqualTo(target);
        return true;
    }

    enum HistoricalPlanProgress { ALL_OPEN, ONLY_TARGET_OPEN, TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN }

    String offerHistoricalHessianGoal(String subject, LearnerLearningPlanApi.Block block, String target,
                                       HistoricalPlanProgress progress, java.time.LocalDate today) {
        prepareHistoricalHessianGoal(block, target, progress);
        return historicalHessianOffer(subject, target, today);
    }

    void prepareHistoricalHessianGoal(LearnerLearningPlanApi.Block block, String target,
                                      HistoricalPlanProgress progress) {
        assertThat(block.atomicGoalIds()).contains(target);
        var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var prerequisites = new CompletionProfileCompiler().normalizePrerequisites(graph);
        var completed = new java.util.LinkedHashSet<String>();
        if (progress != HistoricalPlanProgress.ALL_OPEN) {
            completed.addAll(block.atomicGoalIds());
            completed.remove(target);
            if (progress == HistoricalPlanProgress.TARGET_AND_DEPENDENT_ASSESSMENTS_OPEN) {
                // A passed covering assessment can already fulfill the target through no_remaining_demand.
                completed.removeIf(id -> CompletionProfileCompiler.isAssessment(graph.get(id))
                        && prerequisites.transitivePrerequisites(id).contains(target));
            }
        }
        completed.addAll(prerequisites.transitivePrerequisites(target));
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(completed.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        learners.setPreferences(learnerId, null, false, true, null, true);
    }

    String historicalHessianOffer(String subject, String target, java.time.LocalDate today) {
        assertThat(learners.getUncompactedRichFrontierForFocus(learnerId, List.of(target)))
                .anySatisfy(goal -> assertThat(goal.id()).isEqualTo(target));
        var offer = learningPlans.getPlan(learnerId, subject, today);
        assertThat(offer.canContinue()).isTrue();
        assertThat(offer.nextEligibleGoal()).isNotNull();
        return offer.nextEligibleGoal().goalId();
    }

    /**
     * Whether the backend credits the replay's target at the learning state the replay set (no remaining demand), read
     * from the plan's own completion context.
     */
    boolean historicalTargetWaived(String target) {
        var context = learners.getLearningPlanCompletionContext(learnerId);
        var mastery = learners.getMastery(learnerId);
        return new com.skillpilot.backend.completion.LearningPlanCompletionProjection()
                .waivedGoalsWithCards(context, java.util.Set.of(target),
                        ids -> learners.resolveLearningPlanCompletionMastery(learnerId, mastery, ids),
                        learners.getUnitPlanningCredits(learnerId)).contains(target);
    }

    /**
     * Whether the replay's one course took out an assessment that requires the target, while another assessment of the
     * block covers it (course rule for tasks, 5 December 2026): the cause when the backend credits a target that the
     * replay left open. Before the rule the open assessment of the other course kept the target in demand; where nothing
     * the course offers still needs it, the passed covering assessment credits it (rule of 3 December 2026 for covered
     * targets). Then the block is complete and the plan continues beyond it, as for a block whose last goal has no
     * remaining demand. Where another open goal of the course still needs the target, it stays the block's next goal.
     */
    boolean historicalTargetCreditedInTheCourse(LearnerLearningPlanApi.Block block, String target) {
        if (replayCourseExcluded.isEmpty()) return false;
        java.util.function.Predicate<String> coversTarget = id -> {
            var goal = landscapeDefinitions.getGoalDefinition(id);
            if (goal == null || !CompletionProfileCompiler.isAssessment(goal)) return false;
            var pending = new java.util.ArrayDeque<String>(goal.getRequires() == null ? List.of() : goal.getRequires());
            var seen = new java.util.HashSet<String>();
            while (!pending.isEmpty()) {
                String next = pending.removeFirst();
                if (!seen.add(next)) continue;
                if (next.equals(target)) return true;
                var required = landscapeDefinitions.getGoalDefinition(next);
                if (required == null) continue;
                if (required.getRequires() != null) pending.addAll(required.getRequires());
                if (required.getContains() != null) pending.addAll(required.getContains());
            }
            return false;
        };
        return replayCourseExcluded.stream().anyMatch(coversTarget)
                && block.atomicGoalIds().stream().filter(id -> !id.equals(target)).anyMatch(coversTarget);
    }

    /** The plan's continuation beyond a block that is complete at the original learning state. */
    void assertContinuationBeyondTheBlock(LearnerLearningPlanApi.Block block, String target, String offered) {
        assertThat(offered).isNotEqualTo(target);
        assertThat(block.atomicGoalIds()).doesNotContain(offered);
        assertHistoricalHessianResume(offered);
    }

    private LearnerLearningPlanApi.TransitionResponse resumeHistoricalPlan() {
        // A replay can cross midnight in Berlin after reading the offer. Let the server date the mutation.
        return learningPlans.resumeExplicitly(learnerId, new LearnerLearningPlanApi.ReconcileRequest(null));
    }

    void assertHistoricalHessianResume(String offered) {
        var resumed = resumeHistoricalPlan();
        assertThat(resumed.activeGoalId()).isEqualTo(offered);
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(offered);
    }

    static java.util.stream.Stream<org.junit.jupiter.params.provider.Arguments> historicalSectionPlanSelections(
            String fixturePath) throws java.io.IOException {
        try (var input = HessianPlanReplaySupport.class.getResourceAsStream(fixturePath)) {
            assertThat(input).isNotNull();
            var fixture = new ObjectMapper().readTree(input);
            var examples = java.util.stream.Stream.<org.junit.jupiter.params.provider.Arguments>builder();
            for (var scope : fixture.required("scopes")) {
                for (var entry : scope.required("examples").properties()) {
                    var capture = (com.fasterxml.jackson.databind.node.ObjectNode) entry.getValue();
                    var block = (com.fasterxml.jackson.databind.node.ObjectNode) capture.required("block");
                    String selection = block.required("atomicGoalIds").asText();
                    block.set("atomicGoalIds", fixture.required("selections").required(selection));
                    examples.add(org.junit.jupiter.params.provider.Arguments.of(scope.required("stage").asText(),
                            scope.required("duration").asText(null), scope.required("course").asText(),
                            entry.getKey(), capture));
                }
            }
            return examples.build();
        }
    }

    /**
     * What the Grundkurs reading of a Hessian subject leaves out of the learning basis, computed without the course
     * rule's code: the hand-written tasks it does not offer ({@code tasksOutsideGrundkurs}, from
     * {@link com.skillpilot.backend.service.CourseTaskScopeTestData}), a task of the scope that directly requires one of
     * them, and every goal of the basis without the rule that the remaining seeds no longer reach once the closure stops
     * at those tasks. Empty for any other course.
     */
    java.util.Set<String> hiddenByTheHessianGrundkurs(String course, List<String> tasksOutsideGrundkurs) {
        if (!"GK".equals(course)) return java.util.Set.of();
        Object service = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learners);
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        Object withoutRule = LearnerService.withoutCourseRuleOfTasks(() -> org.springframework.test.util.ReflectionTestUtils
                .invokeMethod(service, "getGoalProjection", learner.getSelectedCurriculum(), learner.getPersonalCurriculum()));
        com.skillpilot.backend.completion.PersonalCurriculumLearningScope basis =
                org.springframework.test.util.ReflectionTestUtils.invokeMethod(withoutRule, "learningScope");
        assertThat(basis).isNotNull();
        var seeds = basis.seedAtomicGoalIds();
        var canonical = new com.skillpilot.backend.completion.CompletionCanonicalGraphResolver(landscapeDefinitions, mapper)
                .loadForAtomicSeeds(learner.getSelectedCurriculum(), seeds, Map.of());
        var topology = new CompletionProfileCompiler().normalizePrerequisites(canonical);
        var notOffered = new java.util.HashSet<>(tasksOutsideGrundkurs);
        for (boolean grew = true; grew; ) {
            grew = false;
            for (String seed : seeds) {
                if (!notOffered.contains(seed) && CompletionProfileCompiler.isAssessment(canonical.get(seed))
                        && topology.directPrerequisites(seed).stream().anyMatch(notOffered::contains)) {
                    grew |= notOffered.add(seed);
                }
            }
        }
        var all = reachedFrom(seeds, java.util.Set.of(), topology);
        assertThat(all).as("the independent closure is the basis without the rule")
                .isEqualTo(basis.learningAtomicGoalIds());
        var kept = reachedFrom(seeds.stream().filter(id -> !notOffered.contains(id)).toList(), notOffered, topology);
        var hidden = new java.util.TreeSet<>(all);
        hidden.removeAll(kept);
        return hidden;
    }

    /** The goals and their transitive prerequisites, without passing a goal of {@code cut}. */
    static java.util.Set<String> reachedFrom(java.util.Collection<String> goals, java.util.Set<String> cut,
                                             CompletionProfileCompiler.PrerequisiteTopology topology) {
        var reached = new java.util.LinkedHashSet<String>();
        var pending = new java.util.ArrayDeque<String>();
        for (String goal : goals) if (!cut.contains(goal) && reached.add(goal)) pending.add(goal);
        while (!pending.isEmpty()) {
            for (String prerequisite : topology.directPrerequisites(pending.removeFirst())) {
                if (!cut.contains(prerequisite) && reached.add(prerequisite)) pending.add(prerequisite);
            }
        }
        return reached;
    }

    /**
     * The progress counter of the plan answer counts the block's captured selection after the mastery is set: every
     * selected goal, a moved one included, except those the learner's course hides ({@code hidden}), and as achieved
     * exactly the passed ones; a target the course does not hide stays open.
     */
    void assertHistoricalPlanProgress(String subject, LearnerLearningPlanApi.Block block, String target,
                                      java.util.Set<String> hidden, java.time.LocalDate today) {
        var mastery = learners.getMastery(learnerId);
        var selected = new java.util.LinkedHashSet<>(block.atomicGoalIds()).stream()
                .filter(id -> !hidden.contains(id)).toList();
        var open = selected.stream().filter(id -> mastery.getOrDefault(id, 0.0) < 1.0).toList();
        if (!hidden.contains(target)) assertThat(open).contains(target);
        var scope = learningPlans.getPlan(learnerId, subject, today).learningScope();
        assertThat(scope).isNotNull();
        assertThat(scope.kind()).isEqualTo("plan");
        assertThat(scope.goalIds()).containsExactlyInAnyOrderElementsOf(selected);
        assertThat(scope.targetGoalCount()).isEqualTo(selected.size());
        assertThat(scope.achievedGoalCount()).isEqualTo(selected.size() - open.size());
        assertThat(scope.progressText())
                .startsWith("Lernplan: " + (selected.size() - open.size()) + " von " + selected.size());
    }

    /** A new selection of the block's focus in the reading of the capture (authored trees for an authored capture). */
    List<String> freshLearningPlanSelection(String section, LearnerLearningPlanApi.Block block) {
        Object service = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learners);
        Object previous = org.springframework.test.util.ReflectionTestUtils.getField(service, "authoredTreesForTests");
        org.springframework.test.util.ReflectionTestUtils.setField(service, "authoredTreesForTests", section.startsWith("authored/"));
        try {
            return learners.resolveLearningPlanGoalIds(learnerId, MATH, block.focusGoalIds());
        } finally {
            org.springframework.test.util.ReflectionTestUtils.setField(service, "authoredTreesForTests", previous);
        }
    }
}
