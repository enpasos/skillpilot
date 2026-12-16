package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LearnerPlanningScopeResponse;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearnerLearningPlan;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.service.learningplan.PeriodBasis;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class LearnerLearningPlanServiceTest {

    // Product Owner decision of 24 November 2026: a goal the catalog has retired leaves the entries
    // that captured it, and the rest of the stored plan continues unchanged.
    @Test
    void retiredGoalsLeaveTheirEntriesAndNothingElseChanges() {
        var day = LocalDate.parse("2026-11-23");
        var retired = java.util.Set.of("old-exam");
        var section = new LearnerLearningPlanApi.Block("section", "learning", "unit", "E.1", day, day, null,
                List.of("a", "old-exam", "b"), List.of("unit"), true);
        var ownExam = new LearnerLearningPlanApi.Block("own", "learning", "old-exam", "Meine Prüfung", day, day, null,
                List.of("old-exam"), List.of("old-exam"), true);
        var legacyRoot = new LearnerLearningPlanApi.Block("legacy", "learning", "old-exam", null, day, day, null,
                List.of("old-exam"));
        var mixedRoots = new LearnerLearningPlanApi.Block("mixed", "learning", "old-exam", null, day, day, null,
                List.of("old-exam", "c"), List.of("old-exam", "c"), false);
        var examDay = new LearnerLearningPlanApi.Block("date", "milestone", null, "Klausur", null, null, day, null,
                List.of("old-exam"), true);
        var buffer = new LearnerLearningPlanApi.Block("buffer", "buffer", null, "Puffer", day, day, null, null);
        var assignment = new LearnerLearningPlanApi.Block("unit", "learning", "unit", "E.1", day, day, null,
                List.of("old-exam", "a"), List.of("unit"), true,
                new LearnerLearningPlanApi.UnitAssignment("unit", "v1", "sha256:" + "0".repeat(64)));
        var stored = List.of(section, ownExam, legacyRoot, mixedRoots, examDay, buffer, assignment);

        var current = LearnerLearningPlanService.withoutRetiredGoals(stored, retired);

        assertThat(current).containsExactly(
                new LearnerLearningPlanApi.Block("section", "learning", "unit", "E.1", day, day, null,
                        List.of("a", "b"), List.of("unit"), true),
                new LearnerLearningPlanApi.Block("mixed", "learning", "c", null, day, day, null,
                        List.of("c"), List.of("c"), false),
                buffer, assignment);
        // Nothing retired: the same list. Nothing left: the stored plan, which is then outdated as before.
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(stored, java.util.Set.of())).isSameAs(stored);
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(buffer, assignment), retired))
                .isEqualTo(List.of(buffer, assignment));
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(ownExam, examDay), retired))
                .isEqualTo(List.of(ownExam, examDay));
    }

    @Test
    void aBlockWhoseGoalsAllLeftIsDroppedOnlyWhenNoneOfItsSectionsStillResolves() {
        // Product Owner, 7 December 2026: a correction can take every goal of a block out of the learner's scope and
        // remove the section the block captured. That block names nothing any more and is not read, in either order.
        var day = LocalDate.parse("2026-12-07");
        var left = java.util.Set.of("x", "y");
        var vanished = new LearnerLearningPlanApi.Block("vanished", "learning", "gone", "Notwendige Grundlagen",
                day, day, null, List.of("x", "y"), List.of("gone"), true);
        var stillThere = new LearnerLearningPlanApi.Block("induction", "learning", "induction", "Induktion",
                day, day, null, List.of("x"), List.of("induction"), true);
        var other = new LearnerLearningPlanApi.Block("q2", "learning", "q2", "Q2", day, day, null,
                List.of("t1", "t2"), List.of("q2"), true);
        java.util.function.Predicate<String> resolves = focus -> !"gone".equals(focus);

        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(vanished, other), left, resolves))
                .containsExactly(other);
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(other, vanished), left, resolves))
                .containsExactly(other);
        // A block whose section still resolves stays with its section, without the goals.
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(stillThere, other), left, resolves))
                .containsExactly(new LearnerLearningPlanApi.Block("induction", "learning", "induction", "Induktion",
                        day, day, null, List.of(), List.of("induction"), true), other);
        // A block that still names a goal stays, so its section is checked as before.
        var mixed = new LearnerLearningPlanApi.Block("mixed", "learning", "gone", "Notwendige Grundlagen",
                day, day, null, List.of("x", "z"), List.of("gone"), true);
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(mixed, other), left, resolves))
                .containsExactly(new LearnerLearningPlanApi.Block("mixed", "learning", "gone", "Notwendige Grundlagen",
                        day, day, null, List.of("z"), List.of("gone"), true), other);
        // Nothing left: the stored plan, which is then outdated as before.
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(vanished), left, resolves))
                .isEqualTo(List.of(vanished));
        // A reader without the check keeps every block that names a focus.
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(vanished, other), left)).hasSize(2);
    }

    @Test
    void aBlockWhoseFocusLeftStaysWithTheGoalsItHasLeft() {
        // Review of 7 December 2026: a block is dropped only when none of its goals is left either, also where no
        // focus is left. Here the block's only focus left the scope, one of its two goals did not.
        var day = LocalDate.parse("2026-12-07");
        var left = java.util.Set.of("x");
        var focusLeft = new LearnerLearningPlanApi.Block("own", "learning", "x", "Eigenes Ziel", day, day, null,
                List.of("x", "z"), List.of("x"), true);
        var other = new LearnerLearningPlanApi.Block("q2", "learning", "q2", "Q2", day, day, null,
                List.of("t1"), List.of("q2"), true);

        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(focusLeft, other), left, focus -> true))
                .containsExactly(new LearnerLearningPlanApi.Block("own", "learning", null, "Eigenes Ziel", day, day,
                        null, List.of("z"), List.of(), true), other);
        // With nothing left of it, it is dropped, and a plan of which nothing is left reads as stored.
        var allLeft = new LearnerLearningPlanApi.Block("own", "learning", "x", "Eigenes Ziel", day, day, null,
                List.of("x"), List.of("x"), true);
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(allLeft, other), left, focus -> true))
                .containsExactly(other);
        assertThat(LearnerLearningPlanService.readsAwayEntirely(List.of(allLeft), left, focus -> true)).isTrue();
        assertThat(LearnerLearningPlanService.withoutRetiredGoals(List.of(allLeft), left, focus -> true))
                .containsExactly(allLeft);
        assertThat(LearnerLearningPlanService.readsAwayEntirely(List.of(focusLeft), left, focus -> true)).isFalse();
    }

    @Test
    void milestoneTopicsNormalizeWithoutAddingScheduledWorkAndSurviveJsonRoundTrip() throws Exception {
        var learning = learningBlock("learning", "2026-09-01", "2026-09-04", List.of("atom-a"));
        var milestone = new LearnerLearningPlanApi.Block("exam", "milestone", "old-topic", "Klausur",
                null, null, LocalDate.parse("2026-09-07"), List.of("not-scheduled"),
                List.of(" topic-a ", "topic-b", "topic-a", "mastered-topic"));
        var normalized = LearnerLearningPlanService.normalizeBlocks(
                List.of(learning, milestone), singleGoalScope(), java.util.Set.of(), false);

        assertThat(normalized.get(1).goalIds()).containsExactly("topic-a", "topic-b", "mastered-topic");
        assertThat(normalized.get(1).goalId()).isNull();
        assertThat(normalized.get(1).atomicGoalIds()).isNull();
        assertThat(LearnerLearningPlanService.scheduledAtomicGoalDueDatesForSchedule(normalized))
                .containsOnlyKeys("atom-a");
        ObjectMapper mapper = new ObjectMapper().findAndRegisterModules();
        var portable = new LearnerLearningPlanApi.PortablePlan("math", "Plan", normalized);
        assertThat(mapper.readValue(mapper.writeValueAsString(portable), LearnerLearningPlanApi.PortablePlan.class))
                .isEqualTo(portable);
    }

    @Test
    void explicitEmptyMilestoneSelectionClearsLegacyGoalWhileAbsentListPreservesIt() throws Exception {
        var mapper = new ObjectMapper().findAndRegisterModules();
        var legacy = mapper.readValue("""
                {"id":"exam","kind":"milestone","goalId":"old-topic","title":"Klausur","date":"2026-09-07"}
                """, LearnerLearningPlanApi.Block.class);
        var empty = new LearnerLearningPlanApi.Block("empty", "milestone", "old-topic", "Klausur",
                null, null, legacy.date(), null, List.of());
        var learning = learningBlock("learning", "2026-09-01", "2026-09-04", List.of("atom-a"));
        var normalized = LearnerLearningPlanService.normalizeBlocks(
                List.of(learning, legacy, empty), singleGoalScope(), java.util.Set.of(), false);

        assertThat(normalized.get(1).goalId()).isEqualTo("old-topic");
        assertThat(normalized.get(1).goalIds()).isNull();
        assertThat(normalized.get(2).goalId()).isNull();
        assertThat(normalized.get(2).goalIds()).isEmpty();
        assertThat(mapper.readTree(mapper.writeValueAsString(normalized.get(2))).get("goalIds").isArray()).isTrue();
    }

    @Test
    void milestoneTopicListsRejectBlankOversizedAndUnboundedReferences() {
        var learning = learningBlock("learning", "2026-09-01", "2026-09-04", List.of("atom-a"));
        for (List<String> goalIds : List.of(List.of(" "), List.of("x".repeat(256)),
                java.util.Collections.nCopies(10_001, "topic-a"))) {
            var milestone = new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                    null, null, LocalDate.parse("2026-09-07"), null, goalIds);
            assertThatThrownBy(() -> LearnerLearningPlanService.normalizeBlocks(
                    List.of(learning, milestone), singleGoalScope(), java.util.Set.of(), false))
                    .isInstanceOfSatisfying(ResponseStatusException.class,
                            exception -> assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
        }
    }

    @Test
    void learningSectionsKeepSelectedRootsWhileBuffersDiscardThem() {
        var learning = new LearnerLearningPlanApi.Block("learning", "learning", "focus", "Abschnitt",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-04"), null,
                List.of("atom-a"), List.of("unrelated-topic"));
        var buffer = new LearnerLearningPlanApi.Block("buffer", "buffer", null, "Puffer",
                LocalDate.parse("2026-09-07"), LocalDate.parse("2026-09-08"), null,
                null, List.of("unrelated-topic"));
        var normalized = LearnerLearningPlanService.normalizeBlocks(
                List.of(learning, buffer), singleGoalScope(), java.util.Set.of(), false);
        assertThat(normalized.getFirst().goalIds()).containsExactly("unrelated-topic");
        assertThat(normalized.getFirst().goalId()).isEqualTo("unrelated-topic");
        assertThat(normalized.getLast().goalIds()).isNull();
    }

    @Test
    void inactiveSectionsRetainTheirAtomsWithoutStealingActiveWork() throws Exception {
        var inactive = new LearnerLearningPlanApi.Block("broad", "learning", "all", "All",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2028-12-31"), null,
                List.of("atom-a"), List.of("all"), false);
        var active = learningBlock("exam-prep", "2026-09-04", "2026-09-04", List.of("atom-a"));
        var blocks = LearnerLearningPlanService.normalizeBlocks(
                List.of(inactive, active), singleGoalScope(), java.util.Set.of(), false);

        assertThat(blocks.getFirst().atomicGoalIds()).containsExactly("atom-a");
        assertThat(blocks.getLast().atomicGoalIds()).containsExactly("atom-a");
        assertThat(LearnerLearningPlanService.scheduledAtomicGoalDueDatesForSchedule(blocks))
                .containsExactly(Map.entry("atom-a", LocalDate.parse("2026-09-04")));
        var mapper = new ObjectMapper().findAndRegisterModules();
        String json = mapper.writeValueAsString(blocks.getFirst());
        assertThat(mapper.readTree(json).get("active").asBoolean()).isFalse();
        assertThat(mapper.readValue(json, LearnerLearningPlanApi.Block.class)).isEqualTo(blocks.getFirst());
        assertThat(mapper.readTree(mapper.writeValueAsString(active)).has("active")).isFalse();
        assertThat(active.isActive()).isTrue();
    }

    @Test
    void whollyInactivePlansHaveNoDueWorkButStillRejectForeignAtoms() {
        var inactive = new LearnerLearningPlanApi.Block("broad", "learning", null, "All",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-04"), null,
                List.of("atom-a"), null, false);
        var normalized = LearnerLearningPlanService.normalizeBlocks(
                List.of(inactive), singleGoalScope(), java.util.Set.of(), false);
        assertThat(LearnerLearningPlanService.scheduledAtomicGoalDueDatesForSchedule(normalized)).isEmpty();
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(normalized, LocalDate.parse("2026-09-04"),
                Map.of(), roots -> { throw new AssertionError("Inactive work must not query the frontier"); }))
                .isEmpty();
        var foreign = new LearnerLearningPlanApi.Block("foreign", "learning", null, "Foreign",
                inactive.startDate(), inactive.endDate(), null, List.of("foreign-atom"), null, false);
        assertThatThrownBy(() -> LearnerLearningPlanService.normalizeBlocks(
                List.of(foreign), singleGoalScope(), java.util.Set.of(), false))
                .isInstanceOf(ResponseStatusException.class);
    }

    // A block with several sections stores the goal itself as focus, and the selection judges the
    // goal under that stored focus, not under all sections of the block (issue #197).
    @Test
    void multiRootSectionJudgesTheDueAtomUnderTheFocusThatIsStoredForIt() {
        var block = new LearnerLearningPlanApi.Block("prep", "learning", "topic-a", "Preparation",
                LocalDate.parse("2026-09-04"), LocalDate.parse("2026-09-04"), null,
                List.of("atom-a", "atom-b"), List.of("topic-a", "topic-b"));
        // Under all sections of the block the goal would not be offered; under its own focus it is.
        var due = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(),
                Map.of("atom-a", 1.0), roots -> roots.equals(List.of("atom-b"))
                        ? java.util.Set.of("atom-b") : java.util.Set.of()).orElseThrow();
        assertThat(due.atomicGoalId()).isEqualTo("atom-b");
        assertThat(due.focusGoalId()).isEqualTo("atom-b");
        // And the reverse: offered under all sections only, it is no candidate.
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(),
                Map.of("atom-a", 1.0), roots -> roots.equals(List.of("topic-a", "topic-b"))
                        ? java.util.Set.of("atom-b") : java.util.Set.of())).isEmpty();
        // A block with one section keeps the section as stored focus and is judged under it.
        var single = new LearnerLearningPlanApi.Block("prep", "learning", "topic-a", "Preparation",
                LocalDate.parse("2026-09-04"), LocalDate.parse("2026-09-04"), null,
                List.of("atom-a", "atom-b"), List.of("topic-a"));
        var underSection = LearnerLearningPlanService.firstEligibleDueGoal(List.of(single), single.endDate(),
                Map.of("atom-a", 1.0), roots -> {
                    assertThat(roots).containsExactly("topic-a");
                    return java.util.Set.of("atom-b");
                }).orElseThrow();
        assertThat(underSection.atomicGoalId()).isEqualTo("atom-b");
        assertThat(underSection.focusGoalId()).isEqualTo("topic-a");
    }

    // The study recommendations of a unit are known in the context of the block's sections, not in
    // the frontier of a single goal. A block with several sections still puts the recommended
    // preparation first, and still starts only what its own stored focus offers (issue #197).
    @Test
    void multiRootSectionKeepsTheStudyPreparationOfItsBlockContext() {
        var block = new LearnerLearningPlanApi.Block("prep", "learning", "topic-a", "Preparation",
                LocalDate.parse("2026-09-04"), LocalDate.parse("2026-09-04"), null,
                List.of("atom-a", "atom-b"), List.of("topic-a", "topic-b"));
        Map<String, List<String>> preparation = new java.util.HashMap<>();
        java.util.function.Function<List<String>, java.util.Set<String>> frontier = roots -> {
            if (roots.equals(List.of("topic-a", "topic-b"))) preparation.put("atom-a", List.of("atom-b"));
            return roots.size() == 1 ? java.util.Set.copyOf(roots) : java.util.Set.of("atom-a", "atom-b");
        };
        var due = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), frontier, (goal, focus) -> null, ignored -> true, preparation).orElseThrow();
        assertThat(due.atomicGoalId()).isEqualTo("atom-b");
        assertThat(due.focusGoalId()).isEqualTo("atom-b");
        // A recommended preparation that its own focus does not offer is not put first.
        preparation.clear();
        java.util.function.Function<List<String>, java.util.Set<String>> blocked = roots -> {
            if (roots.equals(List.of("topic-a", "topic-b"))) preparation.put("atom-a", List.of("atom-b"));
            return roots.equals(List.of("atom-a")) ? java.util.Set.of("atom-a")
                    : roots.size() == 1 ? java.util.Set.of() : java.util.Set.of("atom-a", "atom-b");
        };
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), blocked, (goal, focus) -> null, ignored -> true, preparation).orElseThrow()
                .atomicGoalId()).isEqualTo("atom-a");
    }

    // The form check of a restored plan asks neither whether its goals and sections exist today
    // nor whether anything is left to learn. It refuses what no save ever accepted.
    @Test
    void formCheckOfARestoredPlanAcceptsUnknownGoalsAndRefusesMalformedBlocks() {
        var unknownGoals = new LearnerLearningPlanApi.Block("section", "learning", "gone-section", "Abschnitt",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-04"), null,
                List.of("gone-a", "gone-b"), List.of("gone-section"), true);
        var nothingCaptured = new LearnerLearningPlanApi.Block("empty", "learning", "gone-section", "Abschnitt",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-04"), null,
                List.of(), List.of("gone-section"), true);
        var examDay = new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                null, null, LocalDate.parse("2026-09-07"), null, List.of("gone-topic"));
        for (var wellFormed : List.of(List.of(unknownGoals), List.of(nothingCaptured), List.of(examDay),
                List.of(unknownGoals, examDay))) {
            assertThatCode(() -> LearnerLearningPlanService.requireWellFormedBlocks("math", wellFormed))
                    .doesNotThrowAnyException();
        }
        // The same goals fail the check a save makes against today's scope.
        assertThatThrownBy(() -> LearnerLearningPlanService.normalizeBlocks(
                List.of(unknownGoals), singleGoalScope(), java.util.Set.of(), true))
                .hasMessageContaining("Unknown atomicGoalIds");

        var unknownKind = new LearnerLearningPlanApi.Block("weird", "holiday", null, "Ferien",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-04"), null, null, null, true);
        var withoutDates = new LearnerLearningPlanApi.Block("section", "learning", "gone-section", "Abschnitt",
                null, null, null, List.of("gone-a"), List.of("gone-section"), true);
        var blankGoal = new LearnerLearningPlanApi.Block("section", "learning", "gone-section", "Abschnitt",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-04"), null,
                List.of("gone-a", " "), List.of("gone-section"), true);
        var withoutId = new LearnerLearningPlanApi.Block(null, "learning", "gone-section", "Abschnitt",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-04"), null,
                List.of("gone-a"), List.of("gone-section"), true);
        var reversedDates = new LearnerLearningPlanApi.Block("section", "learning", "gone-section", "Abschnitt",
                LocalDate.parse("2026-09-04"), LocalDate.parse("2026-09-01"), null,
                List.of("gone-a"), List.of("gone-section"), true);
        var tooManyGoals = new LearnerLearningPlanApi.Block("section", "learning", "gone-section", "Abschnitt",
                LocalDate.parse("2026-09-01"), LocalDate.parse("2026-09-04"), null,
                java.util.stream.IntStream.rangeClosed(0, 10_000).mapToObj(index -> "gone-" + index).toList(),
                List.of("gone-section"), true);
        var malformed = new java.util.ArrayList<List<LearnerLearningPlanApi.Block>>(List.of(
                List.of(), List.of(unknownKind), List.of(withoutDates), List.of(blankGoal), List.of(withoutId),
                List.of(reversedDates), List.of(tooManyGoals), List.of(unknownGoals, unknownGoals)));
        malformed.add(java.util.Collections.singletonList(null));
        malformed.add(null);
        for (var blocks : malformed) {
            assertThatThrownBy(() -> LearnerLearningPlanService.requireWellFormedBlocks("math", blocks))
                    .isInstanceOfSatisfying(ResponseStatusException.class,
                            exception -> assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
        }
    }

    private static LearnerPlanningScopeResponse singleGoalScope() {
        return new LearnerPlanningScopeResponse("curriculum", "math", List.of("atom-a"), 1, 0,
                List.of("atom-a"), Instant.parse("2026-09-01T00:00:00Z"));
    }

    @Test
    void previewUsesBerlinTodayAndDoesNotMutateState() {
        LearnerLearningPlanRepository plans = mock(LearnerLearningPlanRepository.class);
        LearnerService learners = mock(LearnerService.class);
        ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
        LandscapeService landscapes = mock(LandscapeService.class);
        var math = new com.skillpilot.backend.landscape.SkillLandscape();
        math.setSubject("Mathematik");
        when(landscapes.getById("math")).thenReturn(math);
        LearnerLearningPlanService service = new LearnerLearningPlanService(
                plans, learners, new ObjectMapper().findAndRegisterModules(), events,
                landscapes,
                Clock.fixed(Instant.parse("2026-09-03T23:30:00Z"), ZoneId.of("UTC")));
        Learner learner = new Learner();
        learner.setSkillpilotId("preview-learner");
        learner.setLearningPlanPeriodBasis(PeriodBasis.DAY);
        when(learners.getLearner("preview-learner")).thenReturn(learner);
        when(learners.getPlanningScope("preview-learner", "math"))
                .thenReturn(new LearnerPlanningScopeResponse("curriculum", "math",
                        List.of("atom-a"), 1, 0, List.of("atom-a"), Instant.parse("2026-09-03T23:30:00Z")));
        when(learners.orderLearningPlanBlocksByPrerequisites(eq("preview-learner"), any()))
                .thenAnswer(invocation -> invocation.getArgument(1));
        when(learners.learningPlanFingerprint(eq("preview-learner"), eq("math"), any(), any(), any())).thenReturn("current");
        when(learners.getMastery("preview-learner")).thenReturn(Map.of());
        when(learners.isLearningPlanCompatible(eq("preview-learner"), any(), eq("math"), any()))
                .thenReturn(true);
        var plan = new LearnerLearningPlanApi.ActivationPlan("math", 0L, "Draft",
                List.of(learningBlock("block", "2026-09-04", "2026-09-04", List.of("atom-a"))));

        var preview = service.previewPlans("preview-learner",
                new LearnerLearningPlanApi.ActivateRequest(null, List.of(plan)));

        assertThat(preview.asOf()).isEqualTo(LocalDate.parse("2026-09-04"));
        assertThat(preview.days()).hasSize(7);
        assertThat(preview.days().get(0).status().statusText())
                .isEqualTo("Mathematik: Tagesziel 0 von 1 · im Plan");
        assertThatThrownBy(() -> service.previewPlans("preview-learner",
                new LearnerLearningPlanApi.ActivateRequest(LocalDate.parse("2026-09-03"), List.of(plan))))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        exception -> assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
        verify(plans).findByLearner_SkillpilotIdOrderByLandscapeIdAsc("preview-learner");
        verify(plans).findByLearner_SkillpilotIdAndLandscapeId("preview-learner", "math");
        verifyNoMoreInteractions(plans);
        verify(learners, org.mockito.Mockito.atLeastOnce()).acquireLearningPlanMutationLock("preview-learner");
        verify(learners, org.mockito.Mockito.atLeastOnce()).getMastery("preview-learner");
        verifyNoInteractions(events);
    }

    @Test
    void anEarlierOpenGoalPrecedesACurrentGoalEvenWhenItsBlockEndsLater() {
        var blocks = List.of(
                learningBlock("long", "2026-09-01", "2026-09-14", List.of("old", "later-1", "later-2")),
                learningBlock("short", "2026-09-10", "2026-09-10", List.of("current")));
        var dates = LearnerLearningPlanService.scheduledAtomicGoalDueDatesForSchedule(blocks);
        assertThat(dates.get("old")).isBefore(dates.get("current"));
        var next = LearnerLearningPlanService.firstEligibleDueGoal(blocks, LocalDate.parse("2026-09-10"),
                Map.of(), focus -> java.util.Set.of("old", "current"));
        assertThat(next).get().satisfies(goal -> {
            assertThat(goal.atomicGoalId()).isEqualTo("old");
            assertThat(goal.scheduledDate()).isEqualTo(dates.get("old"));
        });
    }

    @Test
    void ordinaryPlanRecommendsEligiblePreparationOnceItIsDue() {
        var block = learningBlock("shared", "2026-09-03", "2026-09-04", List.of("assessment", "foundation"));
        var blocks = List.of(block);
        var recommendation = Map.of("assessment", List.of("foundation"));
        var available = java.util.Set.of("assessment", "foundation");
        var dueBeforePreparation = LearnerLearningPlanService.firstEligibleDueGoal(blocks, block.startDate(), Map.of(),
                java.util.Set.of(), roots -> available, (goal, roots) -> null, ignored -> true, recommendation);
        var dueWithPreparation = LearnerLearningPlanService.firstEligibleDueGoal(blocks, block.endDate(), Map.of(),
                java.util.Set.of(), roots -> available, (goal, roots) -> null, ignored -> true, recommendation);
        var dueWithUnavailablePreparation = LearnerLearningPlanService.firstEligibleDueGoal(blocks, block.endDate(),
                Map.of(), java.util.Set.of(), roots -> java.util.Set.of("assessment"), (goal, roots) -> null,
                ignored -> true, recommendation);
        var separate = List.of(
                learningBlock("assessment", "2026-09-03", "2026-09-03", List.of("assessment")),
                learningBlock("foundation", "2026-09-04", "2026-09-04", List.of("foundation")));
        var dueFromSeparateBlocks = LearnerLearningPlanService.firstEligibleDueGoal(separate, block.endDate(), Map.of(),
                java.util.Set.of(), roots -> available, (goal, roots) -> null, ignored -> true, recommendation);
        assertThat(dueBeforePreparation).map(LearnerLearningPlanService.DueGoal::atomicGoalId).contains("assessment");
        assertThat(dueWithPreparation).map(LearnerLearningPlanService.DueGoal::atomicGoalId).contains("foundation");
        assertThat(dueWithUnavailablePreparation).map(LearnerLearningPlanService.DueGoal::atomicGoalId).contains("assessment");
        assertThat(dueFromSeparateBlocks).map(LearnerLearningPlanService.DueGoal::atomicGoalId).contains("assessment");
    }

    @Test
    void aGoalMovedOutOfItsSectionKeepsItsPlaceAndRunsUnderItsOwnFocus() {
        var block = new LearnerLearningPlanApi.Block("old", "learning", "section", "Section",
                LocalDate.parse("2026-09-03"), LocalDate.parse("2026-09-04"), null,
                List.of("moved", "stays"));
        var dates = LearnerLearningPlanService.scheduledAtomicGoalDueDatesForSchedule(List.of(block));
        java.util.function.Function<List<String>, java.util.Set<String>> frontier = roots ->
                roots.equals(List.of("section")) ? java.util.Set.of("stays")
                        : roots.equals(List.of("moved")) ? java.util.Set.of("moved") : java.util.Set.of();
        // The section no longer holds the first goal. It is offered first all the same, as scheduled.
        var selected = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), frontier, (goal, roots) -> null, ignored -> true, Map.of(),
                roots -> java.util.Set.of("stays")).orElseThrow();
        assertThat(selected.atomicGoalId()).isEqualTo("moved");
        assertThat(selected.requestedGoalId()).isEqualTo("moved");
        assertThat(selected.focusGoalId()).isEqualTo("moved");
        assertThat(selected.scheduledDate()).isEqualTo(dates.get("moved"));
        // Its opening is asked for under its own focus, never under the former section.
        var opened = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.startDate(), Map.of(),
                java.util.Set.of(), roots -> roots.equals(List.of("moved")) ? java.util.Set.of("opening") : java.util.Set.of(),
                (goal, roots) -> {
                    assertThat(roots).containsExactly("moved");
                    return "opening";
                }, ignored -> true, Map.of(), roots -> java.util.Set.of("stays")).orElseThrow();
        assertThat(opened.atomicGoalId()).isEqualTo("opening");
        assertThat(opened.requestedGoalId()).isEqualTo("moved");
        assertThat(opened.focusGoalId()).isEqualTo("moved");
        // A goal under the section keeps the section as its focus.
        var inside = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(),
                Map.of("moved", 1.0), java.util.Set.of(), frontier, (goal, roots) -> null, ignored -> true, Map.of(),
                roots -> java.util.Set.of("stays")).orElseThrow();
        assertThat(inside.atomicGoalId()).isEqualTo("stays");
        assertThat(inside.focusGoalId()).isEqualTo("section");
        // Without knowledge of the section's content nothing changes: the section decides.
        var unknown = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), frontier, (goal, roots) -> null, ignored -> true, Map.of()).orElseThrow();
        assertThat(unknown.atomicGoalId()).isEqualTo("stays");
        // A unit assignment is bound to its edition and never falls back to a single goal.
        var assignment = new LearnerLearningPlanApi.Block("unit", "learning", "section", "Section",
                LocalDate.parse("2026-09-03"), LocalDate.parse("2026-09-04"), null, List.of("moved"),
                List.of("section"), true, new LearnerLearningPlanApi.UnitAssignment("section", "edition", "sha256:x"));
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(assignment), assignment.endDate(), Map.of(),
                java.util.Set.of(), frontier, (goal, roots) -> null, ignored -> true, Map.of(),
                roots -> java.util.Set.of("stays"))).isEmpty();
    }

    @Test
    void aGoalOfABlockWhoseOnlySectionWasEmptiedRunsUnderItsOwnFocus() {
        var block = new LearnerLearningPlanApi.Block("old", "learning", "section", "Section",
                LocalDate.parse("2026-09-03"), LocalDate.parse("2026-09-04"), null, List.of("task", "later"));
        java.util.function.Function<List<String>, java.util.Set<String>> frontier = roots ->
                roots.equals(List.of("task")) ? java.util.Set.of("task") : java.util.Set.of();
        // The section resolves today but holds no goal (decision R1 of 3 December 2026): its goals run under their own focus.
        var emptied = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), frontier, (goal, roots) -> null, ignored -> true, Map.of(),
                roots -> java.util.Set.of()).orElseThrow();
        assertThat(emptied.atomicGoalId()).isEqualTo("task");
        assertThat(emptied.requestedGoalId()).isEqualTo("task");
        assertThat(emptied.focusGoalId()).isEqualTo("task");
        // A section that does not resolve is unknown: the section decides as before, and its frontier holds nothing.
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), frontier, (goal, roots) -> null, ignored -> true, Map.of(),
                roots -> null)).isEmpty();
    }

    @Test
    void anOldFixedPlanCanStartItsUnscheduledOpeningWithoutChangingItsBasisOrDueDate() {
        var block = new LearnerLearningPlanApi.Block("old", "learning", "unit", "Unit",
                LocalDate.parse("2026-09-03"), LocalDate.parse("2026-09-04"), null,
                List.of("legacy-broad-orientation", "topic", "later"));
        var before = LearnerLearningPlanService.scheduledAtomicGoalDueDatesForSchedule(List.of(block));
        var selected = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), roots -> java.util.Set.of("opening"), (goal, roots) -> {
                    assertThat(roots).containsExactly("unit");
                    return "legacy-broad-orientation".equals(goal) ? null : "opening";
                }).orElseThrow();
        assertThat(selected.atomicGoalId()).isEqualTo("opening");
        assertThat(selected.requestedGoalId()).isEqualTo("topic");
        assertThat(selected.focusGoalId()).isEqualTo("unit");
        assertThat(selected.scheduledDate()).isEqualTo(before.get("topic"));
        assertThat(block.atomicGoalIds()).containsExactly("legacy-broad-orientation", "topic", "later");
        assertThat(LearnerLearningPlanService.scheduledAtomicGoalDueDatesForSchedule(List.of(block))).isEqualTo(before);
    }

    @Test
    void anOldIndividualAtomNeedsItsActualAvailableOpeningAndCannotUseAnUnrelatedOne() {
        var block = learningBlock("old", "2026-09-04", "2026-09-04", List.of("topic"));
        var selected = LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), roots -> java.util.Set.of("opening"), (goal, roots) -> "opening").orElseThrow();
        assertThat(selected.requestedGoalId()).isEqualTo("topic");
        assertThat(selected.atomicGoalId()).isEqualTo("opening");
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), roots -> java.util.Set.of("unrelated"), (goal, roots) -> "opening")).isEmpty();
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of("topic", 1.0),
                java.util.Set.of(), roots -> java.util.Set.of("opening"), (goal, roots) -> "opening")).isEmpty();
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of("topic"), roots -> java.util.Set.of("opening"), (goal, roots) -> "opening")).isEmpty();
    }

    @Test
    void theExplicitlyEarlierUnitObligationWinsEvenWhenAnotherOpeningAppearsFirst() {
        var later = new LearnerLearningPlanApi.Block("later", "learning", "unit-a", "Later",
                LocalDate.parse("2026-09-04"), LocalDate.parse("2026-09-04"), null, List.of("later-topic"));
        var earlier = new LearnerLearningPlanApi.Block("earlier", "learning", "unit-z", "Earlier",
                LocalDate.parse("2026-09-03"), LocalDate.parse("2026-09-03"), null, List.of("earlier-topic"));
        var selected = LearnerLearningPlanService.firstEligibleDueGoal(List.of(later, earlier), later.endDate(), Map.of(),
                java.util.Set.of(), roots -> java.util.Set.of("a-opening", "z-opening"),
                (goal, roots) -> "earlier-topic".equals(goal) ? "z-opening" : "a-opening").orElseThrow();
        assertThat(selected.atomicGoalId()).isEqualTo("z-opening");
        assertThat(selected.requestedGoalId()).isEqualTo("earlier-topic");
        assertThat(selected.focusGoalId()).isEqualTo("unit-z");
        assertThat(selected.scheduledDate()).isEqualTo(earlier.startDate());
    }

    @Test
    void anExplicitAssessmentAssignmentKeepsItsDedicatedRouteWithoutAnOrdinaryOpening() {
        var binding = new LearnerLearningPlanApi.UnitAssignment("unit", "v1", "sha256:" + "a".repeat(64));
        var block = new LearnerLearningPlanApi.Block("exam", "learning", null, "Exam",
                LocalDate.parse("2026-09-04"), LocalDate.parse("2026-09-04"), null, List.of("exam"),
                List.of("unit"), true, binding);
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), roots -> java.util.Set.of("opening"), (goal, roots) -> {
                    throw new AssertionError("Direct unit assessment must not request ordinary entry");
                })).isEmpty();
        assertThat(LearnerLearningPlanService.firstEligibleDueGoal(List.of(block), block.endDate(), Map.of(),
                java.util.Set.of(), roots -> java.util.Set.of("exam"), (goal, roots) -> {
                    throw new AssertionError("Available assessment needs no opening");
                })).isEmpty();
    }

    @Test
    void globalDueSlotsStayMonotoneAcrossIdenticalOverlappingBlocks() {
        var first = learningBlock(
                "first-block",
                "2026-09-07",
                "2026-09-10",
                List.of("first-goal"));
        var second = learningBlock(
                "second-block",
                "2026-09-07",
                "2026-09-10",
                List.of("second-goal"));
        List<LearnerLearningPlanApi.Block> blocks = List.of(first, second);

        List<String> monday = LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                blocks, LocalDate.parse("2026-09-07"));
        List<String> tuesday = LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                blocks, LocalDate.parse("2026-09-08"));
        List<String> wednesday = LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                blocks, LocalDate.parse("2026-09-09"));
        List<String> thursday = LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                blocks, LocalDate.parse("2026-09-10"));

        assertThat(monday).containsExactly("first-goal");
        assertThat(tuesday).containsExactlyElementsOf(monday);
        assertThat(wednesday).containsExactly("first-goal", "second-goal");
        assertThat(thursday).containsExactlyElementsOf(wednesday);
        assertThat(List.of(monday.size(), tuesday.size(), wednesday.size(), thursday.size()))
                .containsExactly(1, 1, 2, 2);
        assertThat(LearnerLearningPlanService.scheduledAtomicGoalDueDatesForSchedule(blocks))
                .containsExactlyInAnyOrderEntriesOf(Map.of(
                        "first-goal", LocalDate.parse("2026-09-07"),
                        "second-goal", LocalDate.parse("2026-09-09")));
    }

    @Test
    void globalDueSlotsPrioritizeLaterStartingEarlierDeadlineWithoutMissingEitherBlock() {
        var longBlock = learningBlock(
                "long-block",
                "2026-09-07",
                "2026-09-11",
                List.of("long-1", "long-2"));
        var shortBlock = learningBlock(
                "short-block",
                "2026-09-08",
                "2026-09-09",
                List.of("short-1", "short-2"));
        List<LearnerLearningPlanApi.Block> blocks = List.of(longBlock, shortBlock);

        Map<String, LocalDate> dueDates = LearnerLearningPlanService
                .scheduledAtomicGoalDueDatesForSchedule(blocks);

        assertThat(dueDates).containsExactlyInAnyOrderEntriesOf(Map.of(
                "short-1", LocalDate.parse("2026-09-08"),
                "short-2", LocalDate.parse("2026-09-08"),
                "long-1", LocalDate.parse("2026-09-09"),
                "long-2", LocalDate.parse("2026-09-10")));
        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                        blocks, LocalDate.parse("2026-09-08")))
                .containsExactly("short-1", "short-2");
        assertThat(LearnerLearningPlanService.dueAtomicGoalIdsForSchedule(
                        blocks, LocalDate.parse("2026-09-11")))
                .containsExactly("long-1", "long-2", "short-1", "short-2");
        assertThat(LearnerLearningPlanService.openGoalsInScheduleOrder(blocks, Map.of(), java.util.Set.of()))
                .containsExactly("short-1", "short-2", "long-1", "long-2");
        assertThat(LearnerLearningPlanService.openGoalsInScheduleOrder(
                blocks, Map.of("short-1", 1.0), java.util.Set.of("long-1")))
                .containsExactly("short-2", "long-2");
    }

    @Test
    void concurrentFirstCreateIsReportedAsRevisionConflict() {
        LearnerLearningPlanRepository plans = mock(LearnerLearningPlanRepository.class);
        LearnerService learners = mock(LearnerService.class);
        ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
        ObjectMapper objectMapper = new ObjectMapper().findAndRegisterModules();
        ZoneId zone = ZoneId.of("Europe/Berlin");
        LearnerLearningPlanService service = new LearnerLearningPlanService(
                plans,
                learners,
                objectMapper,
                events,
                mock(LandscapeService.class),
                Clock.fixed(Instant.parse("2026-09-04T08:00:00Z"), zone));

        Learner learner = new Learner();
        learner.setSkillpilotId("learner-race");
        when(learners.getLearner("learner-race")).thenReturn(learner);
        when(learners.getPlanningScope("learner-race", "math"))
                .thenReturn(new LearnerPlanningScopeResponse(
                        "curriculum",
                        "math",
                        List.of("atom-a"),
                        1,
                        0,
                        List.of("atom-a"),
                        Instant.parse("2026-09-04T08:00:00Z")));
        when(plans.findForUpdate("learner-race", "math")).thenReturn(Optional.empty());
        when(learners.orderLearningPlanBlocksByPrerequisites(any(), any()))
                .thenAnswer(invocation -> invocation.getArgument(1));
        when(plans.saveAndFlush(any(LearnerLearningPlan.class)))
                .thenThrow(new DataIntegrityViolationException("concurrent unique row"));

        var request = new LearnerLearningPlanApi.UpsertRequest(
                0L,
                null,
                List.of(new LearnerLearningPlanApi.Block(
                        "section",
                        "learning",
                        "math-focus",
                        null,
                        LocalDate.parse("2026-09-01"),
                        LocalDate.parse("2026-09-04"),
                        null,
                        List.of("atom-a"))));

        assertThatThrownBy(() -> service.upsert(
                        "learner-race",
                        "math",
                        request,
                        LocalDate.parse("2026-09-04")))
                .isInstanceOfSatisfying(ResponseStatusException.class, exception ->
                        assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
        verify(events, never()).publishEvent(any());
    }

    private static LearnerLearningPlanApi.Block learningBlock(
            String id,
            String startDate,
            String endDate,
            List<String> atomicGoalIds) {
        return new LearnerLearningPlanApi.Block(
                id,
                "learning",
                null,
                id,
                LocalDate.parse(startDate),
                LocalDate.parse(endDate),
                null,
                atomicGoalIds);
    }
}
