package com.skillpilot.backend.service;

import com.skillpilot.backend.completion.CompletionApplicationService;
import com.skillpilot.backend.completion.CompletionProfileCatalog;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.CompletionProfileDefinition;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.landscape.LearningGoal;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class BlockAssessmentTest {
    private final Map<String, LearningGoal> graph = new HashMap<>();
    private final LearningGoal first = goal("first");
    private final LearningGoal later = goal("later", "first");
    private final LearningGoal one = exam("one", "first");
    private final LearningGoal two = exam("two", "later");
    private final LearningGoal closing = exam("closing", "later");

    BlockAssessmentTest() {
        closing.getExamData().setCoveredGoalIds(List.of("first", "later"));
        closing.setExtendedData(Map.of("individualAssessmentGoalIds", List.of("one", "two")));
    }

    private LearningGoal goal(String id, String... requires) {
        var result = new LearningGoal();
        result.setId(id);
        result.setRequires(List.of(requires));
        graph.put(id, result);
        return result;
    }

    private LearningGoal exam(String id, String target) {
        var goal = goal(id, target);
        var exam = new ExamData();
        exam.setReviewStatus("released");
        exam.setCoveredGoalIds(List.of(target));
        goal.setExamData(exam);
        return goal;
    }

    private Optional<BlockAssessment> read(Set<String> regular, Set<String> preparations, Set<String> parts) {
        return BlockAssessment.read(closing, graph, regular, preparations, parts, id -> "subject",
                goal -> "released".equals(goal.getExamData().getReviewStatus()));
    }

    private Optional<BlockAssessment> read() {
        return read(graph.keySet(), Set.of(), Set.of());
    }

    private Set<String> focusWaivers(Set<String> waived, List<Set<String>> roots, Set<String> planned) {
        return BlockAssessment.focusWaivers(List.of(read().orElseThrow()), waived, roots, planned,
                () -> new CompletionProfileCompiler().normalizePrerequisites(graph));
    }

    @Test
    void earlierResultsDoNotPassTheClosingOrTransferEvidenceInEitherDirection() {
        var service = new CompletionApplicationService(new CompletionProfileCatalog(Map.of(), Map.of(), "test", true));
        var definition = new CompletionProfileDefinition(1, "automatic:unit", "test",
                Map.of("de", "Einheit", "en", "Unit"), "unit", Map.of(), List.of(), null, List.of());
        var all = graph.keySet();
        var profile = service.compileAutomatic(definition, "course", graph, all, all, read().orElseThrow().voluntary(all, all));
        assertEquals(Set.of("closing"), profile.requiredAssessmentGoalIds());
        var former = service.evaluate(profile, Map.of("one", 1.0, "two", 1.0));
        assertFalse(former.complete());
        assertTrue(former.pendingTargetGoalIds().containsAll(Set.of("first", "later", "closing")));
        assertEquals(Set.of("one", "two"), former.masteredGoalIds());
        var passed = service.evaluate(profile, Map.of("closing", 1.0));
        assertTrue(passed.complete());
        assertEquals(Set.of("closing"), passed.masteredGoalIds());
        assertEquals(Set.of("one", "two", "first", "later"), passed.waivedGoalIds());
        assertEquals(Set.of("one"), focusWaivers(passed.waivedGoalIds(), List.of(Set.of("two")), Set.of()));
        assertEquals(Set.of("one", "two", "first", "later"), passed.waivedGoalIds());
    }

    @Test
    void reducedPrerequisitesAllowOnlyTheIndividualTasksToBecomeVoluntary() {
        var block = read().orElseThrow();
        var all = graph.keySet();
        assertEquals(Set.of("one", "two"), block.voluntary(all, all));
        assertEquals(Set.of("one", "two"), block.voluntary(all, List.of("closing", "two")));
        for (String id : all) {
            var partial = new HashSet<>(all);
            partial.remove(id);
            assertTrue(block.voluntary(partial, all).isEmpty(), id);
            assertTrue(read(partial, Set.of(), Set.of()).isEmpty(), id);
            assertTrue(read(all, Set.of(id), Set.of()).isEmpty(), id);
        }
        assertTrue(read(all, Set.of(), Set.of("one")).isEmpty());
        assertTrue(read(all, Set.of(), Set.of("closing")).isEmpty());
    }

    @Test
    void partKeepsItsOwnExamAndASeparateClosingOrderStillCounts() {
        var block = read().orElseThrow();
        var part = Set.of("later", "two", "closing");
        var explicit = Set.of("closing");
        assertEquals(explicit, block.voluntary(part, part));
        assertTrue(block.voluntary(explicit, explicit).isEmpty());
        assertTrue(block.voluntary(Set.of("first", "two", "closing"), graph.keySet()).isEmpty());
        assertTrue(block.voluntary(part, List.of("later", "two")).isEmpty());

        var waived = Set.of("one", "two");
        assertEquals(Set.of("one", "closing"), focusWaivers(waived, List.of(part), Set.of()));
        assertEquals(explicit, focusWaivers(Set.of(), List.of(part), Set.of()));
        assertEquals(Set.of("one"), focusWaivers(waived, List.of(part, explicit), Set.of()));
        assertEquals(Set.of("one"), focusWaivers(waived, List.of(explicit, part), Set.of()));
        assertEquals(Set.of("one"), focusWaivers(waived, List.of(part), explicit));
        assertEquals(Set.of("one"), focusWaivers(waived, List.of(part, graph.keySet()), Set.of()));

        var service = new CompletionApplicationService(new CompletionProfileCatalog(Map.of(), Map.of(), "test", true));
        var definition = new CompletionProfileDefinition(1, "automatic:part", "test",
                Map.of("de", "Teil", "en", "Part"), "unit", Map.of(), List.of(), null, List.of());
        var profile = service.compileAutomatic(definition, "course", graph, part, graph.keySet(), block.voluntary(part, part));
        assertEquals(Set.of("two"), profile.requiredAssessmentGoalIds());
        assertFalse(service.evaluate(profile, Map.of("closing", 1.0)).complete());
        assertTrue(service.evaluate(profile, Map.of("later", 1.0, "two", 1.0)).complete());
    }

    @Test
    void aFormerAssignmentDoesNotAcquireTheCurrentClosingTaskThroughItsSection() {
        var block = read().orElseThrow();
        var old = Set.of("one", "first", "two", "later");
        assertTrue(block.voluntary(graph.keySet(), old).isEmpty());
        assertTrue(block.voluntary(graph.keySet(), Set.of("one")).isEmpty());
        var waived = Set.of("one", "two", "other");
        waived = focusWaivers(waived, List.of(graph.keySet()), old);
        assertEquals(Set.of("other"), waived);
    }

    @Test
    void aFocusedAssignmentOrExplicitSecondRootOverridesCourseLevelWaiversLocally() {
        var waived = Set.of("one", "two", "other");
        waived = focusWaivers(waived, List.of(graph.keySet()), Set.of("closing"));
        assertEquals(Set.of("one", "two", "other"), waived);
        waived = focusWaivers(waived, List.of(graph.keySet(), Set.of("one")), Set.of());
        assertEquals(Set.of("two", "other"), waived);
        waived = focusWaivers(waived, List.of(Set.of("later", "two")), Set.of());
        assertEquals(Set.of("other"), waived);
    }

    @Test
    void coverageAloneDoesNotEstablishReachabilityAndCyclesCannotFillTheGap() {
        later.setRequires(List.of("later"));
        assertTrue(read().isEmpty());
        later.setRequires(List.of("one"));
        assertTrue(read().isEmpty());
        later.setRequires(List.of("unknown"));
        assertTrue(read().isEmpty());
        later.setRequires(List.of("first"));
        closing.getExamData().setCoveredGoalIds(List.of("first", "first"));
        assertTrue(read().isEmpty());
    }

    @Test
    void individualsNeedMatchingUniqueDirectCoverage() {
        two.setRequires(List.of("later", "first"));
        assertTrue(read().isEmpty());
        two.setRequires(List.of("first"));
        assertTrue(read().isEmpty());
        two.getExamData().setCoveredGoalIds(List.of("first"));
        assertTrue(read().isEmpty());
        two.getExamData().setCoveredGoalIds(List.of("later"));
        two.setRequires(List.of("later"));
        first.setNodeKind("memory");
        assertTrue(read().isEmpty());
    }

    @Test
    void unreleasedOrForeignExamsNeverWaiveAnObligation() {
        assertTrue(BlockAssessment.read(closing, graph, graph.keySet(), Set.of(), Set.of(),
                id -> id.equals("one") ? "other" : "subject", goal -> true).isEmpty());
        for (var goal : List.of(one, two, closing)) {
            goal.getExamData().setReviewStatus("draft");
            assertTrue(read().isEmpty());
            goal.getExamData().setReviewStatus("released");
        }
    }

    @Test
    void absentMalformedRepeatedOrNestedDeclarationsFailClosed() {
        closing.setExtendedData(null);
        assertTrue(read().isEmpty());
        for (var value : List.of("one", List.of("one"), List.of("one", "missing"),
                List.of("one", "one"), List.of("one", "closing"), List.of(1, "two"))) {
            closing.setExtendedData(Map.of("individualAssessmentGoalIds", value));
            assertTrue(read().isEmpty());
        }
        closing.setExtendedData(Map.of("individualAssessmentGoalIds", List.of("one", "two")));
        one.setExtendedData(Map.of("individualAssessmentGoalIds", List.of("closing", "two")));
        assertTrue(read().isEmpty());
    }
}
