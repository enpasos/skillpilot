package com.skillpilot.backend.completion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.skillpilot.backend.landscape.LearningGoal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import org.junit.jupiter.api.Test;

class AutomaticCompletionTest {
    private final CompletionProfileCompiler compiler = new CompletionProfileCompiler();
    private final CompletionEvaluator evaluator = new CompletionEvaluator();

    @Test void onlyPendingCardsOfAnOpenDeckKeepTheirUnmetOriginsInDemand() {
        var deck = atom("deck");
        deck.setNodeKind("memory");
        var graph = graph(atom("base"), atom("origin", "base"), atom("other"), deck, exam("exam", "origin", "other"));
        var compiled = compile(graph);
        var cards = Map.of("deck", Set.of("origin", "outside"));
        var open = evaluator.evaluateAutomaticGraph(compiled, Set.of("exam"), cards);
        assertThat(open.pendingTargetGoalIds()).containsExactlyInAnyOrder("base", "origin", "deck");
        assertThat(open.blockedByGoalIds()).containsEntry("origin", "deck").containsEntry("base", "deck");
        assertThat(open.waivedGoalIds()).containsExactly("other");
        assertThat(open.masteredGoalIds()).containsExactly("exam");
        // The same compiled graph serves different learners and different recall states.
        assertThat(evaluator.evaluateAutomaticGraph(compiled, Set.of("exam"), Map.of()).pendingTargetGoalIds())
                .containsExactly("deck");
        assertThat(evaluator.evaluateAutomaticGraph(compiled, Set.of("exam", "origin"), cards).pendingTargetGoalIds())
                .containsExactly("deck");
        assertThat(evaluator.evaluateAutomaticGraph(compiled, Set.of("exam", "deck"), cards).complete()).isTrue();
        var inputs = new CompletionInputs(Map.of("exam", 1.0), cards);
        var credited = evaluator.evaluateAutomaticGraph(compiled, Set.of("exam"), inputs.cardDemand(Set.of("origin")));
        assertThat(credited.pendingTargetGoalIds()).containsExactly("deck");
        assertThat(credited.masteredGoalIds()).containsExactly("exam");
        var plan = new LearningPlanCompletionProjection();
        var context = LearningPlanCompletionContext.automatic("base", "generation", graph, graph.keySet());
        var obligations = Set.of("base", "origin", "other");
        assertThat(plan.waivedGoalsWithCards(context, obligations, ids -> inputs, Map.of())).containsExactly("other");
        assertThat(plan.waivedGoals(context, obligations, ids -> inputs.mastery())).containsExactlyInAnyOrderElementsOf(obligations);
    }

    @Test void aPendingCardDoesNotReopenCoveredPrerequisitesOfAnAlreadyRequiredRegularGoal() {
        var deck = atom("deck");
        deck.setNodeKind("memory");
        var graph = graph(atom("polar"), atom("roots", "polar"), atom("application", "roots"),
                exam("exam", "polar"), deck);
        for (String root : List.of("roots", "application")) {
            var own = OwnDemand.coverage(Set.of("polar")).withRoots(Set.of(root));
            var compiled = compiler.compileAutomatic(graph, graph.keySet(), graph.keySet(), "generation", Set.of(), own);
            var before = evaluator.evaluateAutomatic(compiled, Set.of("exam"));
            assertThat(before.ownDemandGoalIds()).contains("roots");
            assertThat(before.waivedGoalIds()).contains("polar");
            assertThat(evaluator.evaluateAutomaticGraph(compiled, Set.of("exam"), Map.of("deck", Set.of("roots"))))
                    .isEqualTo(before);
        }
    }

    @Test void masteredIntermediateRetainsTransitiveDemandFromAnOpenAssessment() {
        var graph = graph(atom("a"), atom("b", "a"), exam("c", "b"));
        var compiled = compile(graph);
        assertThat(compiled.directPrerequisites("c")).containsExactly("b");
        var result = evaluator.evaluateAutomatic(compiled, Set.of("b"));
        assertThat(result.waivedGoalIds()).isEmpty();
        assertThat(result.pendingTargetGoalIds()).containsExactly("a", "c");
        assertThat(result.masteredGoalIds()).containsExactly("b");
        assertThat(result.complete()).isFalse();
    }

    @Test void anAdditionalDirectEdgeKeepsThePrerequisiteNecessary() {
        var result = evaluate(graph(atom("a"), atom("b", "a"), exam("c", "a", "b")), Set.of("b"));
        assertThat(result.waivedGoalIds()).isEmpty();
        assertThat(result.pendingTargetGoalIds()).containsExactly("a", "c");
        assertThat(result.blockedByGoalIds()).containsEntry("a", "c");
    }

    @Test void removingAGoalEffectiveRedundantEdgePreservesAutomaticRequiredWork() {
        var withShortcut = graph(atom("A"), atom("B", "A"), exam("Q", "B", "A"));
        var withoutShortcut = graph(atom("A"), atom("B", "A"), exam("Q", "B"));

        var before = evaluate(withShortcut, Set.of("B"));
        var after = evaluate(withoutShortcut, Set.of("B"));

        assertThat(before.waivedGoalIds()).isEmpty();
        assertThat(before.pendingTargetGoalIds()).containsExactly("A", "Q");
        assertThat(after.waivedGoalIds()).isEqualTo(before.waivedGoalIds());
        assertThat(after.pendingTargetGoalIds()).isEqualTo(before.pendingTargetGoalIds());
        assertThat(after.blockedByGoalIds()).isEqualTo(before.blockedByGoalIds());
        assertThat(after.masteredGoalIds()).containsExactly("B");
    }

    @Test void requiredClusterKeepsItsAtomsTransitivePreparationAfterThoseAtomsAreMastered() {
        var cluster = atom("K");
        cluster.setContains(List.of("B"));
        var graph = graph(atom("A"), atom("B", "A"), cluster, exam("Q", "K"));
        var compiled = compiler.compileAutomatic(graph, Set.of("A", "B", "Q"), Set.of("A", "B", "Q"), "generation");
        assertThat(compiled.directPrerequisites("Q")).containsExactly("B");
        assertThat(compiled.directPrerequisites("B")).containsExactly("A");

        var result = evaluator.evaluateAutomatic(compiled, Set.of("B"));

        assertThat(result.waivedGoalIds()).isEmpty();
        assertThat(result.pendingTargetGoalIds()).containsExactly("A", "Q");
        assertThat(result.masteredGoalIds()).containsExactly("B");
    }

    @Test void ordinaryTerminalsAndOrientationMayBeWaivedButMemoryRemainsExplicit() {
        var orientation = atom("orientation", "a");
        orientation.setSemanticKind("orientation");
        var cards = atom("cards", "a");
        cards.setNodeKind("memory");
        var compiled = compile(graph(atom("a"), atom("ordinary", "a"), orientation, cards, exam("exam")));
        var result = evaluator.evaluateAutomatic(compiled, Set.of());
        assertThat(compiled.protectedGoalIds()).containsExactly("cards", "exam");
        assertThat(compiled.assessmentGoalIds()).containsExactly("exam");
        assertThat(result.waivedGoalIds()).containsExactly("ordinary", "orientation");
        assertThat(result.pendingTargetGoalIds()).containsExactly("a", "cards", "exam");
        assertThat(result.requiredAssessmentCount()).isEqualTo(1);
        assertThat(result.blockedByGoalIds()).containsEntry("a", "cards").doesNotContainKey("cards");
    }

    @Test void materialBoundUnitOpeningRequiresItsOwnCompletionAndCannotBecomeAScopeWaiver() {
        var opening = atom("opening");
        opening.setSemanticKind("orientation");
        opening.setExtendedData(Map.of("skillpilotRequiredUnitEntry", true));
        var compiled = compile(graph(opening, atom("ordinary"), exam("exam")));
        var open = evaluator.evaluateAutomatic(compiled, Set.of("exam"));
        assertThat(compiled.protectedGoalIds()).containsExactly("exam", "opening");
        assertThat(open.waivedGoalIds()).containsExactly("ordinary");
        assertThat(open.pendingTargetGoalIds()).containsExactly("opening");
        assertThat(open.complete()).isFalse();
        assertThat(evaluator.evaluateAutomatic(compiled, Set.of("exam", "opening")).complete()).isTrue();
    }

    @Test void openMemoryRetainsTransitivePreparationThroughAMasteredIntermediate() {
        var cards = atom("cards", "b");
        cards.setSemanticKind("memory");
        var graph = graph(atom("a"), atom("b", "a"), cards);
        var open = evaluate(graph, Set.of("b"));
        assertThat(open.waivedGoalIds()).isEmpty();
        assertThat(open.pendingTargetGoalIds()).containsExactly("a", "cards");
        assertThat(open.blockedByGoalIds()).containsEntry("a", "cards").doesNotContainKey("cards");
        assertThat(open.requiredAssessmentCount()).isZero();
        assertThat(open.complete()).isFalse();
        var done = evaluate(graph, Set.of("cards"));
        assertThat(done.masteredGoalIds()).containsExactly("cards");
        assertThat(done.waivedGoalIds()).containsExactly("a", "b");
        assertThat(done.complete()).isTrue();
    }

    @Test void supportingMemoryOutsideTargetsStillNeedsItsOwnResultInBothAutomaticAdapters() {
        var cards = atom("cards", "a");
        cards.setNodeKind("memory");
        var outside = atom("outside-cards");
        outside.setNodeKind("memory");
        var graph = graph(atom("a"), cards, atom("target", "cards"), outside);
        var compiled = compiler.compileAutomatic(graph, Set.of("target"), Set.of("target"), "generation");
        assertThat(compiled.contextGoalIds()).containsExactly("a", "cards", "target");
        assertThat(compiled.protectedGoalIds()).containsExactly("cards");
        assertThat(compiled.assessmentGoalIds()).isEmpty();
        var result = evaluator.evaluateAutomatic(compiled, Set.of());
        assertThat(result.pendingTargetGoalIds()).isEmpty();
        assertThat(result.waivedGoalIds()).containsExactly("target");
        assertThat(result.complete()).isFalse();
        assertThat(result.requiredAssessmentCount()).isZero();
        assertThat(result.masteredAssessmentGoalIds()).isEmpty();

        var definition = new CompletionProfileDefinition(1, "automatic:scope", "v1",
                Map.of("de", "Bereich", "en", "Scope"), "scope", Map.of(), List.of(), null, List.of());
        var runtimeProfile = compiler.compileAutomaticProfile(definition, graph, Set.of("target"),
                Set.of("target"), "generation");
        assertThat(evaluator.evaluate(runtimeProfile, Set.of())).isEqualTo(result);
        assertThat(evaluator.evaluate(runtimeProfile, Set.of("cards")).complete()).isTrue();
    }

    @Test void sharedPreparationRemainsOpenUntilBothAssessmentAndMemoryAreDone() {
        var cards = atom("cards", "a");
        cards.setNodeKind("memory");
        var graph = graph(atom("a"), cards, exam("q", "a"));
        assertThat(evaluate(graph, Set.of("q")).pendingTargetGoalIds()).containsExactly("a", "cards");
        assertThat(evaluate(graph, Set.of("cards")).pendingTargetGoalIds()).containsExactly("a", "q");
        var done = evaluate(graph, Set.of("cards", "q"));
        assertThat(done.waivedGoalIds()).containsExactly("a");
        assertThat(done.masteredAssessmentGoalIds()).containsExactly("q");
        assertThat(done.requiredAssessmentCount()).isEqualTo(1);
        assertThat(done.complete()).isTrue();
    }

    @Test void anAssessmentFreeScopeCompletesWithoutAnyStoredMastery() {
        var result = evaluate(graph(atom("a"), atom("b", "a"), atom("c", "b")), Set.of());
        assertThat(result.complete()).isTrue();
        assertThat(result.masteredGoalIds()).isEmpty();
        assertThat(result.masteredTargetCount()).isZero();
        assertThat(result.waivedTargetCount()).isEqualTo(3);
        assertThat(result.requiredAssessmentCount()).isZero();
    }

    @Test void sharedPreparationRemainsNecessaryUntilEveryActiveConsumerIsDone() {
        var graph = graph(atom("a"), exam("q", "a"), exam("r", "a"));
        assertThat(evaluate(graph, Set.of("q")).waivedGoalIds()).isEmpty();
        assertThat(evaluate(graph, Set.of("q", "r")).waivedGoalIds()).containsExactly("a");
        // Withdrawal is recalculated from the current binary snapshot.
        assertThat(evaluate(graph, Set.of("r")).pendingTargetGoalIds()).containsExactly("a", "q");
    }

    @Test void aContextAssessmentRemainsRequiredWithoutBeingATargetOrHavingAConsumer() {
        var graph = graph(atom("a"), exam("hidden", "a"), atom("target", "hidden"), exam("outside"));
        var compiled = compiler.compileAutomatic(graph, Set.of("target"), Set.of("target"), "generation");
        assertThat(compiled.contextGoalIds()).containsExactly("a", "hidden", "target");
        assertThat(compiled.assessmentGoalIds()).containsExactly("hidden");
        var result = evaluator.evaluateAutomatic(compiled, Set.of());
        assertThat(result.waivedGoalIds()).containsExactly("target");
        assertThat(result.pendingTargetGoalIds()).isEmpty();
        assertThat(result.complete()).isFalse();
        assertThat(result.requiredAssessmentCount()).isEqualTo(1);
    }

    @Test void inheritedAndClusterRequirementsAreExpandedIntoDirectAtomicEdges() {
        var parentOne = atom("parent-one", "required-cluster");
        parentOne.setContains(List.of("exam"));
        var parentTwo = atom("parent-two", "other");
        parentTwo.setContains(List.of("exam"));
        var required = atom("required-cluster");
        required.setContains(List.of("a", "b"));
        var graph = graph(parentOne, parentTwo, required, atom("a"), atom("b"), atom("other"), exam("exam"));
        var compiled = compiler.compileAutomatic(graph, Set.of("exam"), Set.of("exam"), "generation");
        assertThat(compiled.directPrerequisites("exam")).containsExactly("a", "b", "other");
        assertThat(evaluator.evaluateAutomatic(compiled, Set.of()).waivedGoalIds()).isEmpty();
        assertThat(evaluator.evaluateAutomatic(compiled, Set.of("exam")).waivedGoalIds())
                .containsExactly("a", "b", "other");
    }

    @Test void implicitReasonsNeverInventAssessmentEvidenceForOrdinaryMastery() {
        var result = evaluate(graph(atom("a"), atom("b", "a"), exam("c", "b")), Set.of("b"));
        assertThat(result.waiverReasons()).isEmpty();
        assertThat(result.blockedByGoalIds()).containsEntry("a", "c");
        assertThat(result.masteredAssessmentGoalIds()).isEmpty();
    }

    @Test void existingScopeMetadataDispatchesAutomaticSemanticsWithoutAReview() {
        var definition = new CompletionProfileDefinition(1, "automatic-scope", "generation",
                Map.of("de", "Abschnitt", "en", "Section"), "scope", Map.of(), List.of("a"), null, List.of());
        var graph = graph(atom("a"));
        var compiled = compiler.compileAutomaticProfile(definition, graph, Set.of("a"), Set.of("a"), "generation");
        assertThat(compiled.automatic()).isTrue();
        assertThat(compiled.profile()).isSameAs(definition);
        assertThat(evaluator.evaluate(compiled, Set.of()).waivedGoalIds()).containsExactly("a");
    }

    @Test void invalidGenerationReferencesAndCyclesStillFailClosed() {
        assertFailure("INVALID_GENERATION", () -> compiler.compileAutomatic(graph(atom("a")), Set.of("a"), Set.of("a"), ""));
        assertFailure("MISSING_REFERENCE", () -> compile(graph(atom("a", "missing"))));
        assertFailure("REQUIRES_CYCLE", () -> compile(graph(atom("a", "b"), atom("b", "a"))));
        assertFailure("FOREIGN_TARGET", () -> compiler.compileAutomatic(graph(atom("a")), Set.of("a"), Set.of(), "generation"));
        var cluster = atom("cluster");
        cluster.setContains(List.of("a"));
        assertFailure("ATOMIC_CYCLE", () -> compiler.compileAutomatic(graph(cluster, atom("a", "cluster")),
                Set.of("a"), Set.of("a"), "generation"));
    }

    @Test void compiledContextsAndResultsDoNotRetainMutableAuthoredOrLearnerState() {
        var graph = graph(atom("a"), exam("q", "a"));
        var compiled = compile(graph);
        graph.get("q").setRequires(List.of());
        graph.get("q").setNodeKind(null);
        graph.clear();
        assertThat(evaluator.evaluateAutomatic(compiled, Set.of()).pendingTargetGoalIds()).containsExactly("a", "q");
        var mastery = new HashSet<>(Set.of("q"));
        var result = evaluator.evaluateAutomatic(compiled, mastery);
        mastery.clear();
        assertThat(result.waivedGoalIds()).containsExactly("a");
        assertThatThrownBy(() -> compiled.contextGoalIds().clear()).isInstanceOf(UnsupportedOperationException.class);
        assertThatThrownBy(() -> result.waivedGoalIds().clear()).isInstanceOf(UnsupportedOperationException.class);
    }

    @Test void everySmallDagAndBinaryAssignmentMatchesIndependentTransitiveReachability() {
        for (int count = 1; count <= 4; count++) {
            List<int[]> possibleEdges = new ArrayList<>();
            for (int from = 0; from < count; from++) for (int to = from + 1; to < count; to++)
                possibleEdges.add(new int[]{from, to});
            for (int edgeMask = 0; edgeMask < 1 << possibleEdges.size(); edgeMask++) {
                Map<String, LearningGoal> graph = new LinkedHashMap<>();
                for (int node = 0; node < count; node++) graph.put("v" + node, atom("v" + node));
                for (int bit = 0; bit < possibleEdges.size(); bit++) if ((edgeMask & 1 << bit) != 0) {
                    int[] edge = possibleEdges.get(bit);
                    var from = graph.get("v" + edge[0]);
                    var refs = new ArrayList<>(from.getRequires());
                    refs.add("v" + edge[1]);
                    from.setRequires(refs);
                }
                for (int assessmentMask = 0; assessmentMask < 1 << count; assessmentMask++) {
                    Set<String> assessments = new TreeSet<>();
                    for (int node = 0; node < count; node++) {
                        boolean isExam = (assessmentMask & 1 << node) != 0;
                        graph.get("v" + node).setNodeKind(isExam ? "exam" : null);
                        if (isExam) assessments.add("v" + node);
                    }
                    var compiled = compile(graph);
                    for (int masteryMask = 0; masteryMask < 1 << count; masteryMask++) {
                        Set<String> mastery = new TreeSet<>();
                        for (int node = 0; node < count; node++) if ((masteryMask & 1 << node) != 0) mastery.add("v" + node);
                        // Independent all-pairs reference: no production queue or
                        // mastery-dependent traversal is reused by this oracle.
                        boolean[][] reachable = new boolean[count][count];
                        for (int from = 0; from < count; from++) for (int to = 0; to < count; to++) {
                            reachable[from][to] = graph.get("v" + from).getRequires().contains("v" + to);
                        }
                        for (int via = 0; via < count; via++) for (int from = 0; from < count; from++)
                            for (int to = 0; to < count; to++)
                                reachable[from][to] |= reachable[from][via] && reachable[via][to];
                        Set<String> expected = new TreeSet<>();
                        for (int node = 0; node < count; node++) {
                            String id = "v" + node;
                            if (mastery.contains(id)) continue;
                            boolean needed = assessments.contains(id);
                            for (int assessment = 0; assessment < count; assessment++) {
                                String q = "v" + assessment;
                                needed |= assessments.contains(q) && !mastery.contains(q) && reachable[assessment][node];
                            }
                            if (!needed) expected.add(id);
                        }
                        Set<String> done = new HashSet<>(mastery);
                        done.addAll(expected);
                        var actual = evaluator.evaluateAutomatic(compiled, mastery);
                        assertThat(actual.waivedGoalIds()).isEqualTo(expected);
                        assertThat(actual.masteredTargetCount() + actual.waivedTargetCount() + actual.pendingTargetCount())
                                .isEqualTo(count);
                        assertThat(actual.complete()).isEqualTo(done.containsAll(graph.keySet()));
                    }
                }
            }
        }
    }

    private CompiledAutomaticCompletion compile(Map<String, LearningGoal> graph) {
        return compiler.compileAutomatic(graph, graph.keySet(), graph.keySet(), "generation");
    }

    private CompletionEvaluation evaluate(Map<String, LearningGoal> graph, Set<String> mastery) {
        return evaluator.evaluateAutomatic(compile(graph), mastery);
    }

    private static void assertFailure(String code, org.assertj.core.api.ThrowableAssert.ThrowingCallable call) {
        assertThatThrownBy(call).isInstanceOfSatisfying(CompletionCompilationException.class,
                failure -> assertThat(failure.code()).isEqualTo(code));
    }

    private static Map<String, LearningGoal> graph(LearningGoal... goals) {
        Map<String, LearningGoal> graph = new LinkedHashMap<>();
        for (var goal : goals) graph.put(goal.getId(), goal);
        return graph;
    }

    private static LearningGoal atom(String id, String... requires) {
        var goal = new LearningGoal();
        goal.setId(id); goal.setTitle(id); goal.setRequires(List.of(requires)); goal.setContains(List.of());
        return goal;
    }

    private static LearningGoal exam(String id, String... requires) {
        var goal = atom(id, requires); goal.setNodeKind("exam"); return goal;
    }
}
