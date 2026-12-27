package com.skillpilot.backend.service.learningplan;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.skillpilot.backend.api.LearnerLearningPlanApi;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class LearningPlanScopeResolverTest {
    private static final LocalDate TODAY = LocalDate.parse("2026-10-22");

    @Test
    void nearestSelectedExamUsesStableIdTieBreakAndDoesNotUnionExamsOrAnUnselectedAppointment() {
        var appointment = exam("appointment", TODAY, List.of(), true);
        var later = exam("later", TODAY.plusDays(5), List.of("c"), true);
        var tieB = exam("b", TODAY.plusDays(2), List.of("b"), true);
        var tieA = exam("a", TODAY.plusDays(2), List.of("a"), true);
        var scope = LearningPlanScopeResolver.resolve(List.of(later, appointment, tieB, tieA), TODAY,
                List::copyOf, List.of());
        assertThat(scope.sourceBlockId()).isEqualTo("a");
        assertThat(scope.goalIds()).containsExactly("a");
    }

    @Test
    void ongoingExactScopeSurvivesDateChangeWithoutMovingToTheNextExam() {
        var first = exam("first", TODAY.minusDays(1), List.of("a", "b"), true);
        var second = exam("second", TODAY.plusDays(2), List.of("c"), true);
        var scope = LearningPlanScopeResolver.resolve(List.of(first, second), TODAY, List::copyOf, List.of("b", "a"));
        assertThat(scope.sourceBlockId()).isEqualTo("first");
        assertThat(scope.goalIds()).containsExactly("a", "b");
        var nextStart = LearningPlanScopeResolver.resolve(List.of(first, second), TODAY, List::copyOf, List.of());
        assertThat(nextStart.sourceBlockId()).isEqualTo("second");
    }

    @Test
    void identicalSelectionsUseTheSameNextExamRuleForReadAndExplicitStart() {
        var old = exam("old", TODAY.minusDays(1), List.of("a"), true);
        var next = exam("next", TODAY.plusDays(1), List.of("a"), true);
        var read = LearningPlanScopeResolver.resolve(List.of(old, next), TODAY, List::copyOf, List.of("a"));
        var start = LearningPlanScopeResolver.resolve(List.of(old, next), TODAY, List::copyOf, List.of());
        assertThat(read).isEqualTo(start);
        assertThat(read.sourceBlockId()).isEqualTo("next");
    }

    @Test
    void inactiveExamCannotBindEvenWhenItsOldFocusStillMatches() {
        var inactive = exam("inactive", TODAY, List.of("a"), false);
        var learning = new LearnerLearningPlanApi.Block("section", "learning", null, "Plan",
                TODAY, TODAY, null, List.of("b"), null, true);
        var scope = LearningPlanScopeResolver.resolve(List.of(inactive, learning), TODAY, List::copyOf, List.of("a"));
        assertThat(scope.kind()).isEqualTo("plan");
        assertThat(scope.goalIds()).containsExactly("b");
    }

    @Test
    void oldUnvalidatedGoalIdDoesNotBreakUsableDatedLearningButExplicitInvalidSelectionIsReported() {
        var legacy = new LearnerLearningPlanApi.Block("old", "milestone", "removed", "Alter Termin",
                null, null, TODAY, null);
        var learning = new LearnerLearningPlanApi.Block("section", "learning", null, "Plan",
                TODAY, TODAY, null, List.of("b"), null, true);
        var scope = LearningPlanScopeResolver.resolve(List.of(legacy, learning), TODAY,
                roots -> { throw new ResponseStatusException(HttpStatus.BAD_REQUEST); }, List.of());
        assertThat(scope.kind()).isEqualTo("plan");
        assertThat(scope.goalIds()).containsExactly("b");
        assertThatThrownBy(() -> LearningPlanScopeResolver.resolve(
                List.of(exam("explicit", TODAY, List.of("removed"), true), learning), TODAY,
                roots -> { throw new ResponseStatusException(HttpStatus.BAD_REQUEST); }, List.of()))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void resumeKeepsTheExactExamFromBeforeTheDeckMoveButNewSelectionsUseTodaysE1() {
        String e1 = "composition:de-de-gym-sekii-physics-gk:structure:physics-e1";
        String speed = "327d1635-b6fe-546d-a779-3c82b57b6f62";
        String prediction = "c1812ded-4ed2-50af-80ae-7f3e52af9b1a";
        var first = exam("first", TODAY.minusDays(1), List.of(e1), true);
        var second = exam("second", TODAY.plusDays(2), List.of("next"), true);
        var blocks = List.of(first, second);
        var former = List.of("a", "b");
        var current = List.of("a", prediction, "b", speed);
        java.util.function.Function<List<String>, List<String>> expand = roots -> roots.stream()
                .flatMap(root -> (e1.equals(root) ? current : List.of(root)).stream()).distinct().toList();

        var resume = LearningPlanScopeResolver.resolve(blocks, TODAY, expand, former);
        assertThat(resume.sourceBlockId()).isEqualTo("first");
        assertThat(resume.goalIds()).containsExactlyElementsOf(former);
        assertThat(LearningPlanScopeResolver.resolve(blocks, TODAY.minusDays(2), expand, List.of()).goalIds())
                .containsExactlyElementsOf(current);
        for (var other : List.of(List.<String>of(), List.of("a"), List.of("a", "b", prediction))) {
            assertThat(LearningPlanScopeResolver.resolve(blocks, TODAY, expand, other).sourceBlockId())
                    .isEqualTo("second");
        }
        var same = exam("exact", TODAY.plusDays(3), former, true);
        assertThat(LearningPlanScopeResolver.resolve(List.of(first, same), TODAY, expand, former).sourceBlockId())
                .isEqualTo("exact");
        var unrelated = exam("unrelated", TODAY.minusDays(1), List.of("other"), true);
        assertThat(LearningPlanScopeResolver.resolve(List.of(unrelated, second), TODAY,
                roots -> roots.contains("other") ? current : roots, former).sourceBlockId()).isEqualTo("second");

        // The combined selection can require an assessment omitted by an individual root.
        var multi = exam("multi", TODAY.minusDays(1), List.of(e1, "other"), true);
        java.util.function.Function<List<String>, List<String>> withTask = roots -> roots.size() > 1
                ? List.of("a", "b", speed, prediction, "other", "task") : expand.apply(roots);
        var pair = List.of(multi, second);
        assertThat(LearningPlanScopeResolver.resolve(pair, TODAY, withTask, List.of("a", "b", "other"))
                .sourceBlockId()).isEqualTo("second");
        assertThat(LearningPlanScopeResolver.resolve(pair, TODAY, withTask, List.of("a", "b", "other", "task"))
                .sourceBlockId()).isEqualTo("multi");

        var withDeck = exam("both", TODAY.minusDays(1), List.of(e1, prediction), true);
        var selected = List.of("a", prediction, "b");
        assertThat(LearningPlanScopeResolver.resolve(List.of(withDeck, second), TODAY, expand, selected).goalIds())
                .containsExactlyElementsOf(selected);
        assertThat(LearningPlanScopeResolver.resolve(List.of(withDeck, second), TODAY, expand, former).sourceBlockId())
                .isEqualTo("second");
    }

    @Test
    void resumeKeepsTheExamWhoseSectionGainedANewDeck() {
        String section = "composition:de-he-gym-math-lk-g9:structure:he-upper-4-q4-2";
        String proofs = "5f002398-7091-5bdd-a6cf-dd5deed64d9c";
        var first = exam("first", TODAY.minusDays(1), List.of(section), true);
        var second = exam("second", TODAY.plusDays(2), List.of("next"), true);
        var current = List.of("a", "b", proofs);
        java.util.function.Function<List<String>, List<String>> expand = roots -> roots.contains(section) ? current : roots;

        var resume = LearningPlanScopeResolver.resolve(List.of(first, second), TODAY, expand, List.of("a", "b"));
        assertThat(resume.sourceBlockId()).isEqualTo("first");
        assertThat(resume.goalIds()).containsExactly("a", "b");
        assertThat(LearningPlanScopeResolver.resolve(List.of(first, second), TODAY, expand, current).goalIds())
                .containsExactlyElementsOf(current);
        for (var other : List.of(List.of("a"), List.of("a", "c"), List.of(proofs))) {
            assertThat(LearningPlanScopeResolver.resolve(List.of(first, second), TODAY, expand, other).sourceBlockId())
                    .isEqualTo("second");
        }
    }

    private LearnerLearningPlanApi.Block exam(String id, LocalDate date, List<String> roots, boolean active) {
        return new LearnerLearningPlanApi.Block(id, "milestone", null, "Klausur " + id,
                null, null, date, null, roots, active);
    }
}
