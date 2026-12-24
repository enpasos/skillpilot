package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.ai.CoachStateProjection.ExamImages.INLINE;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.skillpilot.backend.ai.CoachGoalOffer;
import com.skillpilot.backend.ai.GoalEvidenceGuidance;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.ai.OrientationPurposeGuidance;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.ActiveGoalContext;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.api.LearnerGoals;
import com.skillpilot.backend.api.LearnerPlanTodayStatus;
import com.skillpilot.backend.api.LearnerPlanTodayStatusFixtures;
import com.skillpilot.backend.api.LearningModeOption;
import com.skillpilot.backend.api.LevelCompletionResponse;
import com.skillpilot.backend.api.MasteryUpdateResponse;
import com.skillpilot.backend.api.OrientationOutlook;
import com.skillpilot.backend.api.PersonalizationPlan;
import com.skillpilot.backend.api.StateMachineInfo;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.api.VerifiedExamPassResponse;
import com.skillpilot.backend.completion.CompletionCallContext;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.content.ContentMaterialResolver;
import com.skillpilot.backend.landscape.LandscapeFilter;
import com.skillpilot.backend.service.learningplan.PeriodBasis;
import com.skillpilot.backend.landscape.LandscapeSummary;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class ClaudeV1CoachContextProjectorTest {

    @Test
    void unitOffersShowOnlyTheHistoricalScoreOfTheMatchingAssessment() {
        var facade = mock(CoachToolFacade.class);
        var projector = new ClaudeV1CoachContextProjector(new CoachStateProjection("https://skillpilot.com"), facade);
        when(facade.getLearnerState("learner")).thenReturn(state(null, List.of(), "setActiveGoal"));
        var exam = new ActiveGoalContext.Activity("exam", "Wurf", "assessment", "E.1", "cockpit", null);
        var memory = new ActiveGoalContext.Activity("cards", "Lernkarten", "memory", "E.1", "cockpit", null);
        when(facade.getActiveGoalContext("learner", null, 10, "de", Set.of(), true))
                .thenReturn(new ActiveGoalContext(null, "E", List.of(), List.of(), null, List.of(exam, memory)));
        var passedAt = java.time.Instant.parse("2026-11-19T12:30:00Z");
        when(facade.latestExamPass("learner", "exam")).thenReturn(java.util.Optional.of(
                new VerifiedExamPassResponse(passedAt, 22, 36, 22, "task", "rubric", "material")));
        var context = (Map<?, ?>) projector.projectContext("learner", 10, "de").get("focusedUnitContext");
        var activities = (List<?>) context.get("activities");
        assertEquals(Map.of("passedAt", passedAt.toString(), "earnedPoints", 22.0,
                        "maxPointsAtAssessment", 36.0, "passingPointsAtAssessment", 22.0),
                ((Map<?, ?>) activities.getFirst()).get("latestRecordedPass"));
        assertFalse(((Map<?, ?>) activities.getLast()).containsKey("latestRecordedPass"));
        org.mockito.Mockito.verify(facade, org.mockito.Mockito.never()).latestExamPass("learner", "cards");
    }

    @Test
    void activeUnitContextFollowsConfirmedGoalAndMasterySuccessor() {
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                new CoachStateProjection("https://skillpilot.com"), facade);
        FrontierGoal active = goal("active", List.of());
        when(facade.getLearnerState("learner")).thenReturn(stateWithActiveGoal(active));
        var path = new ActiveGoalContext.UnitPath(List.of("E.1 Bewegungen", "Einführungsphase"), true, false);
        var need = new ActiveGoalContext.Prerequisite("speed", "Geschwindigkeit aus Daten bestimmen", true);
        var introduction = new ActiveGoalContext.UnitIntroduction("E.1 Bewegungen", "Wo landet der Ball?", "Bewegungen vorhersagen");
        var exercise = new ActiveGoalContext.PracticeExercise("Wo muss die Bodenmarke liegen?", "Der Ball verlässt den Tisch waagerecht.");
        var cards = new ActiveGoalContext.Activity("cards", "Lernkarten E-Phase", "memory", "E.1 Bewegungen", "unitPractice", "physics-e1-motion");
        when(facade.getActiveGoalContext("learner", "active", 10, "de", Set.of(), true))
                .thenReturn(new ActiveGoalContext("active", "E", List.of(path), List.of(need), introduction, List.of(cards), exercise));

        Map<?, ?> block = (Map<?, ?>) projector.projectContext("learner", 10, "de").get("activeGoalContext");
        assertNotNull(block);
        assertEquals("active", block.get("goalId"));
        assertEquals(List.of(path), block.get("unitPaths"));
        assertEquals(List.of(Map.of("title", need.title(), "recorded", true)), block.get("prerequisites"));
        assertEquals(introduction, block.get("unitIntroduction"));
        assertEquals(exercise, block.get("practiceExercise"));
        Map<?, ?> cardOption = (Map<?, ?>) ((List<?>) block.get("activities")).getFirst();
        assertEquals(Map.of("tool", "start_skillpilot_memory_practice", "arguments", Map.of(
                "goalId", "cards", "expectedStateVersion", 10L, "practiceScopeId", "physics-e1-motion")), cardOption.get("action"));
        assertFalse(cardOption.containsKey("cockpitUrl"));

        FrontierGoal successor = goal("next", List.of());
        when(facade.getActiveGoalContext("learner", "next", 11, "de", Set.of("other"), true))
                .thenReturn(new ActiveGoalContext("next", "E", List.of(path), List.of(), null, List.of()));
        var update = new MasteryUpdateResponse(true, "active", 1.0, List.of(successor, goal("other", List.of())),
                List.of(), "TEACHING", successor, null, null);
        var nextContext = projector.projectMasteryContext("learner", 11, "de", null, update);
        assertEquals("next", ((Map<?, ?>) nextContext.get("activeGoalContext")).get("goalId"));
        assertEquals(List.of(), nextContext.get("frontier"));
        assertFalse(nextContext.get("activeGoalContext").toString().contains(need.title()));
    }

    @Test
    void unitAssessmentUsesOnlyItsUniquePublishedDirectChoiceOrOneOrdinaryRoute() {
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                new CoachStateProjection("https://skillpilot.com"), facade);
        FrontierGoal active = goal("active", List.of());
        var exam = new LevelCompletionResponse.Assessment("unit-exam", Map.of("de", "Bewegungsanalyse und freier Fall"),
                false, true, null);
        var other = new LevelCompletionResponse.Assessment("other-exam", Map.of("de", "Eine andere Prüfung"),
                false, true, null);
        var duplicate = new LevelCompletionResponse.Assessment("unit-exam", Map.of("de", "Dieselbe Prüfung im anderen Abschnitt"),
                false, true, null);
        var state = stateWithActiveGoal(active);
        when(facade.getLearnerState("learner")).thenReturn(
                withAssessmentChoices(state, 10, List.of(other, exam)),
                withAssessmentChoices(state, 10, List.of(other, exam, duplicate)),
                withAssessmentChoices(state, 9, List.of(exam)),
                withAssessmentChoices(state, 10, List.of(other)));
        var activity = new ActiveGoalContext.Activity("unit-exam", "Bewegungsanalyse und freier Fall", "assessment",
                "E.1 Bewegungen", "frontier", null);
        when(facade.getActiveGoalContext("learner", "active", 10, "de", Set.of(), true))
                .thenReturn(new ActiveGoalContext("active", "E", List.of(), List.of(), null, List.of(activity)));

        var direct = firstUnitActivity(CompletionCallContext.with(ClaudeV1CompletionProjectionTest.supported(),
                () -> projector.projectContext("learner", 10, "de")));
        assertEquals("directAssessment", direct.get("route"));
        assertEquals(Map.of("tool", "choose_skillpilot_completion_route", "arguments", Map.of(
                "choice", "Prüfung direkt versuchen: Bewegungsanalyse und freier Fall", "expectedStateVersion", 10L)),
                direct.get("action"));
        assertFalse(direct.containsKey("cockpitUrl"));

        for (int i = 0; i < 3; i++) {
            var fallback = firstUnitActivity(CompletionCallContext.with(ClaudeV1CompletionProjectionTest.supported(),
                    () -> projector.projectContext("learner", 10, "de")));
            assertEquals("frontier", fallback.get("route"));
            assertEquals(Map.of("tool", "set_skillpilot_active_goal", "arguments", Map.of(
                    "goalId", "unit-exam", "expectedStateVersion", 10L, "redirect", true)), fallback.get("action"));
            assertFalse(fallback.containsKey("cockpitUrl"));
        }

        when(facade.getLearnerState("learner")).thenReturn(withAssessmentChoices(state, 10, List.of(exam)));
        var cockpitActivity = new ActiveGoalContext.Activity(activity.goalId(), activity.title(), activity.kind(),
                activity.sectionTitle(), "cockpit", null);
        when(facade.getActiveGoalContext("learner", "active", 10, "de", Set.of(), true))
                .thenReturn(new ActiveGoalContext("active", "E", List.of(), List.of(), null, List.of(cockpitActivity)));
        var unsupported = firstUnitActivity(projector.projectContext("learner", 10, "de"));
        assertEquals("cockpit", unsupported.get("route"));
        assertTrue(unsupported.get("cockpitUrl").toString().contains("goal=unit-exam"));
        assertFalse(unsupported.containsKey("action"));
    }

    /**
     * Plans prioritize work and never limit learning (issue #230, 1 December 2026): while a plan is
     * followed the reachable frontier stays selectable on explicit request, next to the unit actions.
     */
    @Test
    void followingPlanKeepsExplicitUnitActionsAndTheReachableFrontierSelectable() {
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                new CoachStateProjection("https://skillpilot.com"), facade);
        var assessment = new LevelCompletionResponse.Assessment("unit-exam", Map.of("de", "Bewegungsanalyse und freier Fall"),
                false, true, null);
        var active = goal("active", List.of());
        var unrelated = goal("unrelated-frontier", List.of());
        when(facade.getLearnerState("learner")).thenReturn(
                withAssessmentChoices(state(active, List.of(unrelated), "teachActiveGoal"), 10, List.of(assessment)),
                withAssessmentChoices(state(null, List.of(unrelated), "setActiveGoal"), 11, List.of(assessment)));
        when(facade.getLearningPlanTodayStatus("learner", "de")).thenReturn(dailyStatus(true, false, 0, 0, 0));
        var flashcards = new ActiveGoalContext.Activity("cards", "Lernkarten E-Phase", "memory", "E.1", "unitPractice", "physics-e1-motion");
        var exam = new ActiveGoalContext.Activity("unit-exam", "Bewegungsanalyse und freier Fall", "assessment", "E.1", "cockpit", null);
        var unrelatedCockpitLink = new ActiveGoalContext.Activity("other", "Andere Prüfung", "assessment", "E.1", "cockpit", null);
        when(facade.getActiveGoalContext("learner", "active", 10, "de", Set.of("unrelated-frontier"), true)).thenReturn(
                new ActiveGoalContext("active", "E", List.of(), List.of(), null, List.of(flashcards, exam, unrelatedCockpitLink)));

        var activeContext = CompletionCallContext.with(ClaudeV1CompletionProjectionTest.supported(),
                () -> projector.projectContext("learner", 10, "de"));
        assertEquals(List.of("unrelated-frontier"), ((List<?>) activeContext.get("frontier")).stream()
                .map(goal -> ((Map<?, ?>) goal).get("id")).toList());
        var unitContext = (Map<?, ?>) activeContext.get("activeGoalContext");
        List<?> activities = (List<?>) unitContext.get("activities");
        assertEquals(List.of("unitPractice", "directAssessment"), activities.stream()
                .map(option -> ((Map<?, ?>) option).get("route")).toList());

        var finishedContext = CompletionCallContext.with(ClaudeV1CompletionProjectionTest.supported(),
                () -> projector.projectContext("learner", 11, "de"));
        assertEquals(List.of("unrelated-frontier"), ((List<?>) finishedContext.get("frontier")).stream()
                .map(goal -> ((Map<?, ?>) goal).get("id")).toList());
        assertFalse(finishedContext.containsKey("activeGoalContext"));
        assertFalse(finishedContext.containsKey("focusedUnitContext"));
    }

    @Test
    void prerequisitesKeepStoredEvidenceAndExactRevisionScopedWaiversSeparate() {
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                new CoachStateProjection("https://skillpilot.com"), facade);
        var active = goal("active", List.of());
        var prerequisites = List.of(
                new ActiveGoalContext.Prerequisite("own-goal", "Einzelbeleg", true),
                new ActiveGoalContext.Prerequisite("no-demand-goal", "Offene Vorbereitung", false),
                new ActiveGoalContext.Prerequisite("assessed-goal", "Projektion", false),
                new ActiveGoalContext.Prerequisite("different-goal", "Projektion", false));
        var detail = new ActiveGoalContext("active", "E", List.of(), prerequisites, null, List.of());
        when(facade.getActiveGoalContext("learner", "active", 10, "de", Set.of(), true)).thenReturn(detail);
        when(facade.getActiveGoalContext("learner", "active", 10, "de", Set.of(), false)).thenReturn(detail);

        var noDemand = new LevelCompletionResponse.WaiverDetail("no-demand-goal", Map.of("de", "Offene Vorbereitung"),
                "no_remaining_demand", List.of(), 0);
        var assessment = new LevelCompletionResponse.AssessmentReference("passed-exam", Map.of("de", "Projektion prüfen"));
        var assessmentWaiver = new LevelCompletionResponse.WaiverDetail("assessed-goal", Map.of("de", "Projektion"),
                "reviewed-projection-rule", List.of(assessment), 1);
        var notPublished = new LevelCompletionResponse.WaiverDetail("different-goal", Map.of("de", "Projektion"),
                "reviewed-other-rule", List.of(assessment), 1);
        var automatic = new LevelCompletionResponse("valid", "scope-context", "automatic:overview", "1", "generation", 10,
                Map.of("de", "Mein Plan"), null, 1, 4, 2, 7, 0, 0,
                List.of("no-demand-goal", "other-waived-1", "other-waived-2", "different-goal"), List.of(), List.of(),
                null, false, null, List.of()).withWaiverDetails(List.of(noDemand));
        var reviewed = new LevelCompletionResponse("valid", "reviewed-context", "reviewed-section", "1", "generation", 10,
                Map.of("de", "Der geprüfte Abschnitt"), null, 1, 1, 2, 4, 1, 1, List.of("assessed-goal"), List.of(), List.of(),
                "required", false, null, List.of()).withWaiverDetails(List.of(assessmentWaiver, notPublished));
        var stale = new LevelCompletionResponse("valid", "stale-context", "automatic:overview", "1", "generation", 9,
                Map.of("de", "Alter Plan"), null, 1, 1, 2, 4, 0, 0, List.of("no-demand-goal"), List.of(), List.of(),
                null, false, null, List.of()).withWaiverDetails(List.of(noDemand));
        var state = stateWithActiveGoal(active);
        when(facade.getLearnerState("learner")).thenReturn(
                withCompletion(state, automatic), withCompletion(state, reviewed), withCompletion(state, stale));

        var recorded = Map.of("title", "Einzelbeleg", "recorded", true);
        var open = Map.of("title", "Offene Vorbereitung", "recorded", false);
        var ordinary = Map.of("title", "Projektion", "recorded", false);
        var noDemandEntry = Map.of("title", "Offene Vorbereitung", "recorded", false, "scopeWaiver",
                Map.of("reason", "no_remaining_demand", "sectionTitle", "Mein Plan"));
        var assessmentEntry = Map.of("title", "Projektion", "recorded", false, "scopeWaiver",
                Map.of("reason", "assessment", "sectionTitle", "Der geprüfte Abschnitt"));
        var withoutExplanation = Map.of("title", "Projektion", "recorded", false, "scopeWaiver",
                Map.of("sectionTitle", "Mein Plan"));
        assertEquals(List.of(recorded, noDemandEntry, ordinary, withoutExplanation),
                directPrerequisites(projector.projectContext("learner", 10, "de")));
        assertEquals(List.of(recorded, open, assessmentEntry, ordinary), directPrerequisites(CompletionCallContext.with(
                ClaudeV1CompletionProjectionTest.supported(), () -> projector.projectContext("learner", 10, "de"))));
        assertEquals(List.of(recorded, open, ordinary, ordinary),
                directPrerequisites(projector.projectContext("learner", 10, "de")));
    }

    private static Object directPrerequisites(Map<String, Object> context) {
        return ((Map<?, ?>) context.get("activeGoalContext")).get("prerequisites");
    }

    private static Map<?, ?> firstUnitActivity(Map<String, Object> context) {
        return (Map<?, ?>) ((List<?>) ((Map<?, ?>) context.get("activeGoalContext")).get("activities")).getFirst();
    }

    private static UnifiedLearnerStateResponse withAssessmentChoices(UnifiedLearnerStateResponse state, long revision,
            List<LevelCompletionResponse.Assessment> assessments) {
        var overview = new LevelCompletionResponse("valid", "context", "automatic:overview", "1", "generation", revision,
                Map.of("de", "Meine Lernziele"), false, 0, 0, 1, 1, 0, 1, List.of(), assessments, List.of(),
                null, false, null, List.of());
        return withCompletion(state, overview);
    }

    private static UnifiedLearnerStateResponse withCompletion(UnifiedLearnerStateResponse state, LevelCompletionResponse overview) {
        return new UnifiedLearnerStateResponse(state.skillpilotId(), state.curriculum(), state.frontier(), state.goals(),
                state.nextAllowedActions(), state.activeFilters(), state.copySources(), state.learningState(),
                state.activeGoal(), state.stateMachine(), overview);
    }

    @Test
    void onlyAnOrdinaryActiveGoalCarriesTheRuleForItsEvidence() {
        record Case(String nodeKind, String semanticKind, List<String> tags, boolean ordinary) {}
        for (Case item : List.of(new Case("tutor", "curricularAtomic", List.of(), true),
                new Case("tutor", null, List.of("GK"), true), new Case("exam", "practiceAssessment", List.of(), false),
                new Case("memory", null, List.of(), false), new Case("tutor", "orientation", List.of(), false),
                new Case("tutor", null, List.of("orientation"), false))) {
            CoachToolFacade facade = mock(CoachToolFacade.class);
            ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                    new CoachStateProjection("https://skillpilot.com"), facade);
            FrontierGoal goal = new FrontierGoal("goal-1", "Inverse", "Links- und Rechtsinverse bestimmen.", "atomic",
                    item.nodeKind(), item.semanticKind(), null, item.tags(), List.of(), null, null, null, null, false);
            when(facade.getLearnerState("learner")).thenReturn(stateWithActiveGoal(goal));

            Map<?, ?> active = (Map<?, ?>) projector.projectContext("learner", 10, "de").get("activeGoal");

            assertEquals(item.ordinary() ? GoalEvidenceGuidance.EN : null, active.get("evidenceRule"), item.toString());
        }
    }

    @Test
    void examContextSuppressesAllInstructionalEnrichment() {
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                new CoachStateProjection("https://skillpilot.com"), facade);
        var exam = new FrontierGoal("exam", "Prüfung", "", "atomic", "exam", "Active",
                List.of(), List.of(), null, null, null, null);
        when(facade.getLearnerState("learner")).thenReturn(stateWithActiveGoal(exam));
        when(facade.getActiveGoalContext("learner", "exam", 10, "de", Set.of(), false))
                .thenReturn(new ActiveGoalContext("exam", "E", List.of(new ActiveGoalContext.UnitPath(List.of("vertraulich"), true, false)),
                        List.of(new ActiveGoalContext.Prerequisite("hidden", "vertraulicher Hinweis", true)),
                        new ActiveGoalContext.UnitIntroduction("E.1", "Frage", "Versprechen"), List.of(),
                        new ActiveGoalContext.PracticeExercise("Übung", "Aufgabenstellung")));

        assertEquals(Map.of("goalId", "exam", "phase", "E"),
                projector.projectContext("learner", 10, "de").get("activeGoalContext"));
    }

    @Test
    void verifiedFocusCanShowAnIntroductionBeforeAnyGoalIsActive() {
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                new CoachStateProjection("https://skillpilot.com"), facade);
        when(facade.getLearnerState("learner")).thenReturn(state(null, List.of(), "setActiveGoal"));
        var intro = new ActiveGoalContext.UnitIntroduction("E.1", "Wo landet der Ball?", "Bewegungen vorhersagen");
        when(facade.getActiveGoalContext("learner", null, 10, "de", Set.of(), true))
                .thenReturn(new ActiveGoalContext(null, null, List.of(), List.of(), intro, List.of(),
                        new ActiveGoalContext.PracticeExercise("Übung", "Aufgabenstellung")));

        var focused = projector.projectContext("learner", 10, "de");
        assertNull(focused.get("activeGoal"));
        assertFalse(focused.containsKey("activeGoalContext"));
        assertEquals(Map.of("unitIntroduction", intro), focused.get("focusedUnitContext"));
        assertFalse(projector.projectContext("learner", 11, "de").containsKey("focusedUnitContext"));
    }

    @Test
    void optionalMaterialsAreActiveGoalOnlyAndDisappearImmediatelyAfterDeactivation() {
        CoachStateProjection projection = new CoachStateProjection("https://skillpilot.com");
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(projection, facade);
        FrontierGoal activeGoal = goal("goal-1", List.of());
        when(facade.getLearnerState("internal-learner")).thenReturn(stateWithActiveGoal(activeGoal));
        when(facade.getPersonalizationPlan("internal-learner"))
                .thenReturn(PersonalizationPlan.complete(List.of()));
        var materials = List.of(new ContentMaterialResolver.ResolvedMaterial(
                "Ort-Zeit-Diagramme", "https://physikbuch.schule/motion-diagrams.html", "Physik Libre",
                "article", "de", List.of("Diagramme"), "public-link", "link-only"));
        when(facade.getAdditionalLearningMaterials("internal-learner", activeGoal, "en"))
                .thenReturn(materials, List.of());

        Map<String, Object> enabled = projector.projectContext("internal-learner", 1, "en");
        assertEquals(materials, enabled.get("additionalMaterials"));
        String instruction = (String) enabled.get("additionalMaterialsInstruction");
        assertTrue(instruction.contains("continue normal teaching"));
        assertTrue(instruction.contains("does not mean you have read"));
        assertTrue(instruction.contains("only in the SkillPilot cockpit"));
        assertFalse(enabled.toString().contains("internal-learner"));
        assertFalse(enabled.toString().contains("selectedPackageIds"));
        Map<String, Object> shownGoal = new java.util.LinkedHashMap<>(projector.formatGoal(activeGoal));
        shownGoal.put("evidenceRule", GoalEvidenceGuidance.EN);
        assertEquals(shownGoal, enabled.get("activeGoal"));

        Map<String, Object> disabled = projector.projectContext("internal-learner", 2, "en");
        assertFalse(disabled.containsKey("additionalMaterials"));
        assertFalse(disabled.containsKey("additionalMaterialsInstruction"));
        assertEquals(enabled.get("activeGoal"), disabled.get("activeGoal"));
        assertEquals(enabled.get("frontier"), disabled.get("frontier"));
        assertEquals(enabled.get("progress"), disabled.get("progress"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void contextPublishesTheBindingStatusTextAndNoCountsAtAll() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                stateProjection,
                toolFacade,
                "https://skillpilot.com");
        UnifiedLearnerStateResponse state = state(null, List.of(), "setActiveGoal");
        LearnerPlanTodayStatus today = LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 4), true, true, 2, null,
                List.of(
                        LearnerPlanTodayStatusFixtures.withAchievement(
                                LearnerPlanTodayStatusFixtures.ambiguousSubject(
                                        List.of("private-math-a", "private-math-b"), "Mathematik\n",
                                        9, 5, 3, 3, true), 10, 364),
                        LearnerPlanTodayStatusFixtures.subject(
                                "private-physics", "Physik", 6, 4, 1, 1, false, true),
                        LearnerPlanTodayStatusFixtures.unevaluableSubject(
                                "private-invalid", "Private invalid subject", false, false)));
        when(toolFacade.getLearnerState("internal-learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(toolFacade.getPersonalizationPlan("internal-learner"))
                .thenReturn(PersonalizationPlan.complete(List.of()));
        when(toolFacade.getLearningPlanTodayStatus("internal-learner", "de")).thenReturn(today);

        Map<String, Object> context = projector.projectContext("internal-learner", 12, "de");

        Map<String, Object> projected =
                (Map<String, Object>) context.get("learningPlanToday");
        assertEquals("2026-09-04", projected.get("asOf"));
        assertEquals(true, projected.get("followLearningPlans"));
        assertEquals(true, projected.get("resumeAvailable"));
        assertFalse(projected.containsKey("unavailablePlanCount"));
        assertFalse(projected.containsKey("statusDirection"));

        // The binding formulation is handed over verbatim, and nothing numeric accompanies it:
        // without a second data source the model has neither the means nor the task to recalculate.
        assertEquals(today.statusText(), projected.get("text"));
        assertFalse(projected.containsKey("totals"));
        for (String countField : List.of(
                "dueToday", "completedToday", "openToday", "openOverdue", "extraCompletedToday",
                "achievedGoalCount", "targetGoalCount", "balanceDialText")) {
            assertFalse(projected.toString().contains(countField), countField + " must not reach the model");
        }

        List<Map<String, Object>> subjects = (List<Map<String, Object>>) projected.get("subjects");
        assertEquals(List.of("Mathematik", "Physik", "Private invalid subject"),
                subjects.stream().map(subject -> subject.get("subject")).toList());
        assertEquals(false, subjects.get(0).get("canContinue"),
                "A subject backed by several plans must not authorize an ambiguous switch");
        assertFalse(subjects.get(0).containsKey("unitAssignments"));
        assertEquals(true, subjects.get(1).get("canContinue"));
        assertEquals(false, subjects.get(2).get("evaluable"),
                "An unevaluable subject keeps its own state instead of a faked direction");
        assertNull(subjects.get(2).get("statusDirection"));
        assertFalse(projected.toString().contains("private-"));

        Map<String, Object> withActiveGoal = projector.projectLearningPlanToday(today, true);
        assertEquals(false, withActiveGoal.get("resumeAvailable"));
        List<Map<String, Object>> activeSubjects = (List<Map<String, Object>>) withActiveGoal.get("subjects");
        assertEquals(true, activeSubjects.getFirst().get("current"));
        assertEquals(false, activeSubjects.getFirst().get("canContinue"),
                "Merged equal subject names must not authorize an ambiguous switch");
    }

    @Test
    void projectsExplicitUnitWorkSeparatelyFromAdditionalAssignmentsAndVoluntaryLearning() {
        var projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class), "https://skillpilot.com");
        var complete = new LearnerPlanTodayStatus.UnitAssignmentStatus("Bewegungen und ihre Beschreibung",
                "completed", 4, 4);
        var unavailable = new LearnerPlanTodayStatus.UnitAssignmentStatus("Frühere Fassung", "unavailable", null, 4);
        var subject = LearnerPlanTodayStatusFixtures.subject("private-physics", "Physik", 0, 0, 0, 0, false, false);
        var mixed = LearnerPlanTodayStatusFixtures.subject("private-other", "Zweites Fach", 1, 0, 1, 0, false, true);
        var today = LearnerPlanTodayStatusFixtures.status(LocalDate.of(2026, 11, 20), true, false, 0, null,
                List.of(subject.withUnitAssignments(List.of(complete, unavailable)),
                        mixed.withUnitAssignments(List.of(complete))));

        var projected = projector.projectLearningPlanToday(today, false);
        var subjects = (List<?>) projected.get("subjects");
        var unitOnly = (Map<?, ?>) subjects.getFirst();
        var results = (List<?>) unitOnly.get("unitAssignments");
        assertEquals(Map.of("title", complete.title(), "status", "completed", "passedParts", 4, "requiredParts", 4),
                results.getFirst());
        assertEquals(Map.of("title", unavailable.title(), "status", "unavailable"), results.get(1));
        assertEquals(false, unitOnly.get("canContinue"));
        assertEquals(true, ((Map<?, ?>) subjects.get(1)).get("canContinue"));
        assertEquals(today.statusText(), projected.get("text"));
        assertFalse(projected.toString().contains("private-"));
    }

    @Test
    void anOpenUnitRequiresAnAssessmentChoiceEvenWhenTheSeparatePeriodQuotaIsEmpty() {
        var projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class), "https://skillpilot.com");
        var date = LocalDate.of(2026, 11, 20);
        var assignment = new LearnerPlanTodayStatus.UnitAssignmentStatus("Bewegungen", "active", 2, 4);
        var unit = LearnerPlanTodayStatusFixtures.subject("private-physics", "Physik", 0, 0, 0, 0, false, false)
                .withUnitAssignments(List.of(assignment));
        var unitOnly = LearnerPlanTodayStatusFixtures.status(date, true, false, unit);
        assertTrue(unitOnly.periodQuotaFulfilled());
        var guidance = (Map<?, ?>) projector.projectLearningPlanToday(unitOnly, false).get("guidance");
        assertEquals("unitChoice", guidance.get("state"));
        assertTrue(guidance.get("instruction").toString().contains("await a choice"));

        var due = LearnerPlanTodayStatusFixtures.subject("private-math", "Mathematik", 1, 1, 0, 0, false, true);
        var withDueWork = LearnerPlanTodayStatusFixtures.status(date, true, true, unit, due);
        assertFalse(withDueWork.periodQuotaFulfilled());
        assertEquals("resume", ((Map<?, ?>) projector.projectLearningPlanToday(withDueWork, false)
                .get("guidance")).get("state"));
        var unavailable = new LearnerPlanTodayStatus.UnitAssignmentStatus("Frühere Fassung", "unavailable", null, 4);
        var stale = LearnerPlanTodayStatusFixtures.status(date, true, false, unit.withUnitAssignments(List.of(unavailable)));
        assertEquals("unavailable", ((Map<?, ?>) projector.projectLearningPlanToday(stale, false)
                .get("guidance")).get("state"));
    }

    @Test
    void activeGoalAnnouncementTravelsSeparatelyFromTheStatusTextAndOnlyWithAnActiveGoal() {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class), "https://skillpilot.com");
        LearnerPlanTodayStatus status = LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 4), true, false, 0,
                LearnerPlanTodayStatusFixtures.activeGoal("atom-a", "Potenzfunktionen beschreiben"),
                List.of(LearnerPlanTodayStatusFixtures.subject(
                        "math", "Mathematik", 13, 3, 9, 1, true, true)));

        assertEquals("Mathematik: Tagesziel 1 von 3 · 2 Lernziele im Rückstand", status.statusText(),
                "The status text holds only subject lines and never announces the active goal");

        Map<String, Object> withActiveGoal = projector.projectLearningPlanToday(status, true);
        assertEquals(status.statusText(), withActiveGoal.get("text"));
        assertEquals("Dein aktives Lernziel: Potenzfunktionen beschreiben",
                withActiveGoal.get("activeGoalAnnouncement"));
        assertFalse(((Map<?, ?>) withActiveGoal.get("guidance")).get("instruction").toString()
                .contains("Potenzfunktionen"), "Guidance carries instructions, not the announcement itself");

        Map<String, Object> withoutActiveGoal = projector.projectLearningPlanToday(status, false);
        assertFalse(withoutActiveGoal.containsKey("activeGoalAnnouncement"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void finishedDailyPlanEndsTheAssignmentAndKeepsFutureGoalsOnlyForAnExplicitRequest() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(stateProjection, facade);
        UnifiedLearnerStateResponse state = state(null, List.of(goal("tomorrows-goal", List.of())), "setActiveGoal");
        when(facade.getLearnerState("learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(facade.getPersonalizationPlan("learner")).thenReturn(PersonalizationPlan.complete(List.of()));
        when(facade.getLearningPlanTodayStatus("learner", "de")).thenReturn(dailyStatus(true, false, 0, 0, 0));

        Map<String, Object> context = projector.projectContext("learner", 15, "de");

        // The finished period is no new assignment; a goal the learner explicitly names stays
        // selectable because plans never limit learning (issue #230, 1 December 2026).
        assertEquals(List.of("tomorrows-goal"), ((List<?>) context.get("frontier")).stream()
                .map(goal -> ((Map<?, ?>) goal).get("id")).toList());
        assertEquals(Map.of("state", "learningPlan", "requiredAction", "complete"), context.get("stateMachine"));
        Map<String, Object> daily = (Map<String, Object>) context.get("learningPlanToday");
        Map<String, Object> guidance = (Map<String, Object>) daily.get("guidance");
        assertEquals("complete", guidance.get("state"));
        assertTrue(guidance.get("instruction").toString()
                .contains("Acknowledge only reached period targets named in the backend text"));
        assertTrue(guidance.get("instruction").toString()
                .contains("Do not present frontier as a new assignment"));
    }

    /**
     * Product Owner, 1 December 2026 (issue #230): with a followed plan and AutoPilot off the learner
     * chooses. The backend's plan choices are the frontier, the plan's next goal first; nothing starts by
     * itself, and a plain request to continue chooses the plan's next goal through resume.
     */
    @Test
    @SuppressWarnings("unchecked")
    void withAutopilotOffThePlanChoicesAreTheFrontierAndTheLearnerChooses() {
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                new CoachStateProjection("https://skillpilot.com"), facade);
        when(facade.getLearnerState("learner")).thenReturn(
                state(null, List.of(goal("generic-frontier-goal", List.of())), "setActiveGoal"));
        when(facade.getPersonalizationPlan("learner")).thenReturn(PersonalizationPlan.complete(List.of()));
        when(facade.getLearningPlanTodayStatus("learner", "de")).thenReturn(dailyStatus(true, true, 2, 0, 0));
        when(facade.getManualCoachPlanGoals("learner", "de")).thenReturn(java.util.Optional.of(List.of(
                new com.skillpilot.backend.service.LearnerLearningPlanService.CoachPlanGoal("plan-next", "Nächstes Planziel", "Physik", true),
                new com.skillpilot.backend.service.LearnerLearningPlanService.CoachPlanGoal("other", "Anderes Ziel", "Mathematik"))));

        Map<String, Object> context = projector.projectContext("learner", 12, "de");

        assertEquals(List.of(Map.of("id", "plan-next", "title", "Nächstes Planziel", "subject", "Physik", "planProposal", true),
                Map.of("id", "other", "title", "Anderes Ziel", "subject", "Mathematik")), context.get("frontier"));
        Map<String, Object> daily = (Map<String, Object>) context.get("learningPlanToday");
        assertEquals(true, daily.get("resumeAvailable"));
        assertEquals("chooseGoal", ((Map<String, Object>) daily.get("guidance")).get("state"));
        assertTrue(((Map<String, Object>) daily.get("guidance")).get("instruction").toString()
                .contains("Only a plain request to continue, such as 'weiter', chooses the plan's next goal"));
        assertEquals(Map.of("state", "learningPlan", "requiredAction", "chooseGoal"), context.get("stateMachine"));
        assertFalse(context.toString().contains("generic-frontier-goal"));

        // Without a plan choice the ordinary frontier stays the offer.
        when(facade.getManualCoachPlanGoals("learner", "de")).thenReturn(java.util.Optional.of(List.of()));
        Map<String, Object> empty = projector.projectContext("learner", 12, "de");
        assertEquals(List.of("generic-frontier-goal"), ((List<?>) empty.get("frontier")).stream()
                .map(goal -> ((Map<?, ?>) goal).get("id")).toList());
        Map<String, Object> emptyDaily = (Map<String, Object>) empty.get("learningPlanToday");
        assertEquals("resume", ((Map<String, Object>) emptyDaily.get("guidance")).get("state"));

        // AutoPilot on (no manual choices): the plan's proposal starts by resume, and the reachable
        // frontier stays selectable when the learner names another goal.
        when(facade.getManualCoachPlanGoals("learner", "de")).thenReturn(java.util.Optional.empty());
        Map<String, Object> autopilot = projector.projectContext("learner", 12, "de");
        assertEquals(List.of("generic-frontier-goal"), ((List<?>) autopilot.get("frontier")).stream()
                .map(goal -> ((Map<?, ?>) goal).get("id")).toList());
        Map<String, Object> autopilotGuidance = (Map<String, Object>) ((Map<String, Object>) autopilot
                .get("learningPlanToday")).get("guidance");
        assertEquals("resume", autopilotGuidance.get("state"));
        assertTrue(autopilotGuidance.get("instruction").toString()
                .contains("unless the learner explicitly names another goal listed in frontier"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void dailyGuidanceDistinguishesBacklogBlockedUnavailablePausedAndAvailableWork() {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));
        List<LearnerPlanTodayStatus> snapshots = List.of(
                dailyStatus(true, false, 0, 0, 0),
                dailyStatus(true, false, 0, 2, 0),
                dailyStatus(true, false, 2, 0, 0),
                dailyStatus(true, false, 0, 0, 1),
                dailyStatus(false, true, 2, 0, 0),
                dailyStatus(true, true, 2, 0, 0));
        assertEquals(List.of("complete", "complete", "blocked", "unavailable", "paused", "resume"),
                snapshots.stream().map(status -> (Map<String, Object>) projector
                        .projectLearningPlanToday(status, false).get("guidance"))
                        .map(guidance -> guidance.get("state")).toList());
        assertEquals("continue", ((Map<String, Object>) projector
                .projectLearningPlanToday(snapshots.getFirst(), true).get("guidance")).get("state"),
                "A previously chosen active goal must not be silently discarded");
        LearnerPlanTodayStatus missingPlans = LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 4), true, false);
        assertEquals("unavailable", ((Map<String, Object>) projector
                .projectLearningPlanToday(missingPlans, false).get("guidance")).get("state"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void quotaCompletionKeepsExtraCapabilityAndBonusWithoutTurningBacklogIntoRequiredWork() {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));
        // Today's target of two is done, three earlier goals were open, and four goals were
        // finished in total: the advance work nets against the backlog into a lead of one.
        LearnerPlanTodayStatus status = LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 11), true, true, 0, null,
                List.of(LearnerPlanTodayStatusFixtures.subject(
                        "private-math", "Mathematik", 5, 2, 6, 6, false, true)));

        Map<String, Object> projected = projector.projectLearningPlanToday(status, false);
        Map<String, Object> guidance = (Map<String, Object>) projected.get("guidance");
        assertEquals("complete", guidance.get("state"));
        assertTrue(guidance.get("instruction").toString().contains("explicit request"));
        assertEquals(true, projected.get("resumeAvailable"));
        Map<String, Object> subject = ((List<Map<String, Object>>) projected.get("subjects")).getFirst();
        assertEquals(true, subject.get("canContinue"));
        assertEquals("ahead", subject.get("statusDirection"));
        assertTrue(status.statusText().contains("1 Lernziel vorgearbeitet"));
        assertFalse(projected.toString().contains("extraCompletedToday"));
    }

    @ParameterizedTest
    @CsvSource({"false, complete, true", "true, continue, false"})
    @SuppressWarnings("unchecked")
    void fulfilledMathQuotaAndZeroPhysicsQuotaRetainFiveAdditionalOpenPlanGoals(
            boolean hasActiveGoal, String expectedGuidance, boolean expectedResume) {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));
        // Maths met today's target of one but keeps three earlier goals open; physics has no
        // target today and two open. Both facts stand side by side in the one text.
        LearnerPlanTodayStatus status = LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 14), true, true, 0, null,
                List.of(LearnerPlanTodayStatusFixtures.subject(
                                "private-math", "Mathematik", 4, 1, 1, 1, true, true),
                        LearnerPlanTodayStatusFixtures.subject(
                                "private-physics", "Physik", 2, 0, 0, 0, false, true)));

        Map<String, Object> projected = projector.projectLearningPlanToday(status, hasActiveGoal);

        assertEquals(List.of("Mathematik", "Physik"),
                ((List<Map<String, Object>>) projected.get("subjects")).stream()
                        .map(subject -> subject.get("subject")).toList());
        assertEquals(status.statusText(), projected.get("text"));
        assertTrue(status.statusText().contains("Mathematik: Tagesziel erreicht · 3 Lernziele im Rückstand"));
        assertTrue(status.statusText().contains("Physik: Heute kein Tagesziel · 2 Lernziele im Rückstand"));
        assertFalse(projected.containsKey("totals"));
        assertEquals(expectedResume, projected.get("resumeAvailable"));
        assertEquals(expectedGuidance,
                ((Map<String, Object>) projected.get("guidance")).get("state"),
                "Additional open plan goals do not enlarge the daily quota or authorize automatic extra work");
        assertFalse(projected.toString().contains("private-"));
    }

    @ParameterizedTest
    @CsvSource({"0, 0, true, 0", "1, 0, true, 0", "1, 3, true, 0",
            "0, 0, false, 0", "1, 3, false, 0", "0, 0, true, 1"})
    @SuppressWarnings("unchecked")
    void explicitExtraUsesBackendCapabilityRegardlessOfQuotaOrBacklog(
            int quota, int overdue, boolean available, int unavailablePlans) {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));
        LearnerPlanTodayStatus status = LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 14), true, available, unavailablePlans, null,
                List.of(LearnerPlanTodayStatusFixtures.subject(
                        "private-math", "Mathematik", quota + overdue, quota, quota, quota,
                        false, available)));

        Map<String, Object> projected = projector.projectLearningPlanToday(status, false);

        assertEquals(available, projected.get("resumeAvailable"));
        Map<String, Object> subject = ((List<Map<String, Object>>) projected.get("subjects")).getFirst();
        assertEquals(available, subject.get("canContinue"));
        Map<String, Object> guidance = (Map<String, Object>) projected.get("guidance");
        assertEquals(unavailablePlans == 0 ? "complete" : "unavailable", guidance.get("state"),
                "Extra capability must not automatically assign work or misrepresent unavailable plans");
        assertFalse(projected.containsKey("unavailablePlanCount"));
        assertFalse(projected.containsKey("statusDirection"));
        assertTrue(guidance.get("instruction").toString().contains(
                "Learning plans prioritize work and never limit learning within the Personal Curriculum"));
        assertTrue(guidance.get("instruction").toString().contains(unavailablePlans == 0
                ? "A fulfilled period target never revokes that capability"
                : "even if a plan is missing or outdated"));

        Map<String, Object> withActiveGoal = projector.projectLearningPlanToday(status, true);
        assertEquals(false, withActiveGoal.get("resumeAvailable"));
        assertEquals("continue", ((Map<String, Object>) withActiveGoal.get("guidance")).get("state"));
    }

    @ParameterizedTest
    @CsvSource({"false, blocked", "true, resume"})
    @SuppressWarnings("unchecked")
    void openQuotaDoesNotAuthorizeAutomaticExtraWhenOnlyPersonalFallbackIsAvailable(
            boolean automaticResumeAvailable, String expectedGuidance) {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));
        LearnerPlanTodayStatus status = LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 14), PeriodBasis.DAY, "de", true, true,
                automaticResumeAvailable, 0, null,
                List.of(LearnerPlanTodayStatusFixtures.subject(
                        "private-math", "Mathematik", 4, 1, 0, 0, false, true)));

        Map<String, Object> projected = projector.projectLearningPlanToday(status, false);

        assertEquals(true, projected.get("resumeAvailable"), "Explicit personal learning remains available");
        assertEquals(true, ((List<Map<String, Object>>) projected.get("subjects")).getFirst().get("canContinue"));
        Map<String, Object> guidance = (Map<String, Object>) projected.get("guidance");
        assertEquals(expectedGuidance, guidance.get("state"));
        if (!automaticResumeAvailable) {
            assertTrue(guidance.get("instruction").toString().contains("An explicit learning request may still use"));
            assertTrue(guidance.get("instruction").toString().contains(
                    "Do not claim the period is complete or automatically resume extra work"));
        }
        assertFalse(projected.containsKey("automaticResumeAvailable"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void bonusBeforeItsOwnSubjectQuotaIsFilledMakesThatPlanUnavailable() {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));
        LearnerPlanTodayStatus status = LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 11), true, false, 1, null,
                List.of(LearnerPlanTodayStatusFixtures.unevaluableSubject(
                        "private-math", "Mathematik", false, false)));
        Map<String, Object> projected = projector.projectLearningPlanToday(status, false);
        assertFalse(projected.containsKey("unavailablePlanCount"));
        assertFalse(projected.containsKey("statusDirection"));
        assertEquals("unavailable", ((Map<String, Object>) projected.get("guidance")).get("state"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void disabledPlanGuidancePreservesOrdinaryLearningAndNavigation() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(stateProjection, facade);
        UnifiedLearnerStateResponse state = state(null, List.of(goal("regular-goal", List.of())), "setActiveGoal");
        when(facade.getLearnerState("learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(facade.getPersonalizationPlan("learner")).thenReturn(PersonalizationPlan.complete(List.of()));
        when(facade.getLearningPlanTodayStatus("learner", "de")).thenReturn(dailyStatus(false, false, 2, 0, 0));

        Map<String, Object> context = projector.projectContext("learner", 15, "de");

        List<Map<String, Object>> frontier = (List<Map<String, Object>>) context.get("frontier");
        assertEquals("regular-goal", frontier.getFirst().get("id"));
        assertEquals("setActiveGoal", ((Map<String, Object>) context.get("stateMachine")).get("requiredAction"));
        Map<String, Object> daily = (Map<String, Object>) context.get("learningPlanToday");
        Map<String, Object> guidance = (Map<String, Object>) daily.get("guidance");
        assertEquals("paused", guidance.get("state"));
        assertTrue(guidance.get("instruction").toString().contains(
                "For a normal learning request, continue the regular authoritative active goal or frontier"));
        assertEquals(false, daily.get("resumeAvailable"));
    }

    /**
     * AutoPilot on, no goal in progress and no followed plan (4 December 2026): the backend's choice is marked on its
     * frontier entry and the guidance tells the coach to start it; the frontier keeps its goals and order.
     */
    @Test
    @SuppressWarnings("unchecked")
    void withAutopilotTheBackendsChoiceIsMarkedAndTheGuidanceStartsIt() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(stateProjection, facade);
        UnifiedLearnerStateResponse state = stateWithChoice(null,
                List.of(goal("candidate-a", List.of()), goal("candidate-b", List.of())), "candidate-b");
        when(facade.getLearnerState("learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(facade.getPersonalizationPlan("learner")).thenReturn(PersonalizationPlan.complete(List.of()));
        when(facade.getLearningPlanTodayStatus("learner", "de")).thenReturn(dailyStatus(false, false, 2, 0, 0));

        Map<String, Object> context = projector.projectContext("learner", 15, "de");

        List<Map<String, Object>> frontier = (List<Map<String, Object>>) context.get("frontier");
        assertEquals(List.of("candidate-a", "candidate-b"), frontier.stream().map(entry -> entry.get("id")).toList());
        assertFalse(frontier.getFirst().containsKey("autopilotChoice"));
        assertEquals(true, frontier.get(1).get("autopilotChoice"));
        assertEquals("setActiveGoal", ((Map<String, Object>) context.get("stateMachine")).get("requiredAction"));
        Map<String, Object> daily = (Map<String, Object>) context.get("learningPlanToday");
        Map<String, Object> guidance = (Map<String, Object>) daily.get("guidance");
        assertEquals("autopilotChoice", guidance.get("state"));
        assertEquals("AutoPilot is on and the backend has chosen the next goal: the frontier entry with "
                + "autopilotChoice=true. On a normal learning start or a request to learn or continue, keep this order. "
                + "First, with completionContract.status=pending, silently call confirm_skillpilot_completion_contract "
                + "with its exact receiptCapability and reload get_skillpilot_coach_context. Then, when the newest "
                + "cardStep publishes a card step, follow cardStep.instruction: call cardStep.practiceAction first, or "
                + "with cardStep.proposeCheck=true propose the unit card check and call cardStep.checkAction only after "
                + "the learner agrees. Then start the frontier entry with autopilotChoice=true of the newest context at "
                + "once with set_skillpilot_active_goal and its stateVersion, without presenting a list and without "
                + "asking for confirmation; after a card step reload get_skillpilot_coach_context first, and when the "
                + "learner declines the card check, start it the same way. If the learner explicitly names another goal "
                + "listed in frontier, select that one instead. A status-only question or a pause starts nothing; when "
                + "reporting plan status, output 'text' verbatim. Do not resume a plan.", guidance.get("instruction"));
        assertEquals(false, daily.get("followLearningPlans"));
        assertEquals(false, daily.get("resumeAvailable"));
    }

    /**
     * AutoPilot off and no followed plan (24 December 2026): the learner chooses, and the coach proposes the goal the
     * backend suggests. The frontier keeps its goals and order, and the guidance keeps its state. A goal in progress
     * leaves nothing to suggest.
     */
    @Test
    @SuppressWarnings("unchecked")
    void withoutAutopilotTheSuggestedGoalIsMarkedAndTheLearnerChooses() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(stateProjection, facade);
        List<FrontierGoal> goals = List.of(goal("candidate-a", List.of()), goal("candidate-b", List.of()));
        UnifiedLearnerStateResponse state = state(null, goals, "setActiveGoal");
        when(facade.getLearnerState("learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(facade.getPersonalizationPlan("learner")).thenReturn(PersonalizationPlan.complete(List.of()));
        when(facade.getLearningPlanTodayStatus("learner", "de")).thenReturn(dailyStatus(false, false, 2, 0, 0));
        when(facade.suggestedCoachGoalId("learner", goals)).thenReturn("candidate-b");

        Map<String, Object> context = projector.projectContext("learner", 15, "de");

        List<Map<String, Object>> frontier = (List<Map<String, Object>>) context.get("frontier");
        assertEquals(List.of("candidate-a", "candidate-b"), frontier.stream().map(entry -> entry.get("id")).toList());
        assertFalse(frontier.getFirst().containsKey("suggested"));
        assertEquals(true, frontier.get(1).get("suggested"));
        assertFalse(frontier.get(1).containsKey("autopilotChoice"));
        Map<String, Object> guidance = (Map<String, Object>) ((Map<String, Object>) context.get("learningPlanToday")).get("guidance");
        assertEquals("paused", guidance.get("state"));
        assertTrue(guidance.get("instruction").toString().endsWith("The learner chooses the next goal. The frontier entry "
                + "with suggested=true is the backend's proposal: it completes the current unit, its closing task included, "
                + "before another unit begins. When you name goals to go on with, name this entry first, after a card step "
                + "that cardStep publishes. A plain request to continue, such as 'weiter', chooses it without a list. If the "
                + "learner names another goal listed in frontier, select that one instead."));

        UnifiedLearnerStateResponse working = state(goals.getFirst(), goals, "teach");
        when(facade.getLearnerState("learner")).thenReturn(working);
        when(stateProjection.project(eq(working), any(), eq(INLINE))).thenReturn(working);
        assertTrue(((List<Map<String, Object>>) projector.projectContext("learner", 16, "de").get("frontier")).stream()
                .noneMatch(entry -> entry.containsKey("suggested")));
        verify(facade, times(1)).suggestedCoachGoalId(any(), any());
    }

    /** No mark and no AutoPilot guidance with a followed plan, a goal in progress or a choice the offer does not hold. */
    @ParameterizedTest
    @CsvSource({"followedPlan", "goalInProgress", "notOffered"})
    @SuppressWarnings("unchecked")
    void theBackendsChoiceIsMarkedOnlyOnTheOrdinaryFrontierWithoutAGoalOrPlan(String situation) {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade facade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(stateProjection, facade);
        FrontierGoal candidateA = goal("candidate-a", List.of());
        FrontierGoal candidateB = goal("candidate-b", List.of());
        UnifiedLearnerStateResponse state = switch (situation) {
            case "goalInProgress" -> stateWithChoice(candidateA, List.of(candidateA, candidateB), "candidate-b");
            case "notOffered" -> stateWithChoice(null, List.of(candidateA, candidateB), "elsewhere");
            default -> stateWithChoice(null, List.of(candidateA, candidateB), "candidate-b");
        };
        when(facade.getLearnerState("learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(facade.getPersonalizationPlan("learner")).thenReturn(PersonalizationPlan.complete(List.of()));
        when(facade.getLearningPlanTodayStatus("learner", "de"))
                .thenReturn(dailyStatus("followedPlan".equals(situation), "followedPlan".equals(situation), 2, 0, 0));

        Map<String, Object> context = projector.projectContext("learner", 15, "de");

        List<Map<String, Object>> frontier = (List<Map<String, Object>>) context.get("frontier");
        assertFalse(frontier.isEmpty());
        assertTrue(frontier.stream().noneMatch(entry -> entry.containsKey("autopilotChoice")), situation);
        Map<String, Object> guidance = (Map<String, Object>) ((Map<String, Object>) context.get("learningPlanToday")).get("guidance");
        assertFalse("autopilotChoice".equals(guidance.get("state")), situation);
    }

    /** A day target of two goals, {@code openToday} of them still open, plus {@code overdue} backlog. */
    private static LearnerPlanTodayStatus dailyStatus(
            boolean enabled, boolean resumable, int openToday, int overdue, int unavailable) {
        return LearnerPlanTodayStatusFixtures.status(
                LocalDate.of(2026, 9, 4), enabled, resumable, unavailable, null,
                List.of(LearnerPlanTodayStatusFixtures.subject(
                        "math", "Mathematik", 2 + overdue, 2, 2 - openToday, 2 - openToday,
                        false, resumable)));
    }

    @Test
    void orientationContextOmitsAnUnavailableOutlookInsteadOfPublishingNull() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector =
                new ClaudeV1CoachContextProjector(stateProjection, toolFacade);
        FrontierGoal activeGoal = orientationGoal();
        UnifiedLearnerStateResponse state = stateWithActiveGoal(activeGoal);
        when(toolFacade.getLearnerState("internal-learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(toolFacade.getPersonalizationPlan("internal-learner"))
                .thenReturn(PersonalizationPlan.complete(List.of()));
        when(toolFacade.getOrientationOutlook("internal-learner", "de")).thenReturn(null);

        Map<String, Object> context = projector.projectContext("internal-learner", 7, "de");

        assertFalse(context.containsKey("orientationOutlook"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void orientationContextPublishesMotivationalContentWithoutTransitionIdentifiers() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector =
                new ClaudeV1CoachContextProjector(stateProjection, toolFacade);
        FrontierGoal activeGoal = orientationGoal();
        UnifiedLearnerStateResponse state = stateWithActiveGoal(activeGoal);
        OrientationOutlook outlook = new OrientationOutlook(
                activeGoal.id(),
                List.of(new OrientationOutlook.Path(
                        "internal-path-id",
                        "Technik verstehen",
                        "Du lernst, technische Systeme zu erklären.",
                        List.of("Smartphone"),
                        List.of(new OrientationOutlook.GoalReference(
                                "internal-goal-id", "Funkwellen untersuchen")),
                        List.of("internal-transition-goal"))));
        when(toolFacade.getLearnerState("internal-learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(toolFacade.getPersonalizationPlan("internal-learner"))
                .thenReturn(PersonalizationPlan.complete(List.of()));
        when(toolFacade.getOrientationOutlook("internal-learner", "de")).thenReturn(outlook);

        Map<String, Object> context = projector.projectContext("internal-learner", 7, "de");

        Map<String, Object> projected = (Map<String, Object>) context.get("orientationOutlook");
        assertNotNull(projected);
        assertEquals(List.of("instruction", "paths"), List.copyOf(projected.keySet()));
        // Product Owner, 9 December 2026: the rule that the entries are topic areas which are all learned, and no
        // direction a learner chooses, stands before the entries, in the session language.
        assertEquals(OrientationPurposeGuidance.DE, projected.get("instruction"));
        when(toolFacade.getOrientationOutlook("internal-learner", "en")).thenReturn(outlook);
        Map<String, Object> english = (Map<String, Object>) projector
                .projectContext("internal-learner", 7, "en").get("orientationOutlook");
        assertEquals(OrientationPurposeGuidance.EN, english.get("instruction"));
        assertEquals(projected.get("paths"), english.get("paths"));
        List<Map<String, Object>> paths = (List<Map<String, Object>>) projected.get("paths");
        assertEquals(1, paths.size());
        assertEquals(
                Set.of("title", "learningOutlook", "practicalContexts", "representativeGoals"),
                paths.getFirst().keySet());
        assertEquals(
                List.of(Map.of("title", "Funkwellen untersuchen")),
                paths.getFirst().get("representativeGoals"));
        String visibleProjection = projected.toString();
        assertFalse(visibleProjection.contains("internal-path-id"));
        assertFalse(visibleProjection.contains("internal-goal-id"));
        assertFalse(visibleProjection.contains("internal-transition-goal"));
    }

    @Test
    void afterTheLastPrerequisiteAnOrdinaryExamStaysStartableInChatBesideTheAutomaticSuccessor() {
        var facade = mock(CoachToolFacade.class);
        var projector = new ClaudeV1CoachContextProjector(new CoachStateProjection("https://skillpilot.com"), facade);
        var successor = goal("elimination", List.of());
        var exam = new FrontierGoal("pictures", "Die beiden Bilder und die Matrixform", "", "atomic", "exam",
                "assessment", "Prerequisites met", List.of(), List.of(), null, null, null, null, true);
        var exams = List.of(
                new LevelCompletionResponse.Assessment(exam.id(), Map.of("de", exam.title()), false, true, null),
                new LevelCompletionResponse.Assessment("later-exam", Map.of("de", "Zweite Prüfung"), false, true, null));
        var overview = new LevelCompletionResponse("valid", null, "automatic:personal-curriculum", null, null,
                12, Map.of(), false, 0, 0, 0, 0, 0, 0, List.of(), List.of(),
                List.of(new LevelCompletionResponse.ProfileOption("unit", Map.of("de", "Lineare Gleichungssysteme"),
                        3, 2, exams)), null, false, null, List.of());
        var state = withCompletion(state(successor, List.of(successor, exam), "teachActiveGoal"), overview);
        var update = new MasteryUpdateResponse(true, "matrix-vector", 1.0, state.frontier(),
                state.nextAllowedActions(), state.learningState(), successor, state.stateMachine(), state.goals(), overview);
        when(facade.getLearnerState("learner")).thenReturn(state);
        when(facade.getActiveGoalContext("learner", successor.id(), 12, "de", Set.of(exam.id()), true))
                .thenReturn(new ActiveGoalContext(successor.id(), null, List.of(), List.of(), null,
                        List.of(new ActiveGoalContext.Activity(exam.id(), exam.title(), "assessment", "U1", "frontier", null))));

        var feedback = projector.projectMasteryContext("learner", 12, "de", state.curriculum(), update);
        assertEquals(List.of(), feedback.get("frontier"));
        assertFalse(feedback.containsKey("assessmentShortcuts"));
        var startExam = Map.of("tool", "set_skillpilot_active_goal", "arguments", Map.of(
                "goalId", exam.id(), "expectedStateVersion", 12L, "redirect", true));
        assertEquals(startExam, firstUnitActivity(feedback).get("action"));

        var selection = projector.projectContext("learner", 12, "de");
        assertEquals(startExam, firstUnitActivity(selection).get("action"));
        assertTrue(projector.goalOffer("learner", state, "de").offers(exam.id()));
        var recovery = (com.skillpilot.backend.ai.AssessmentShortcutDiscovery) selection.get("assessmentShortcuts");
        assertEquals(List.of("Zweite Prüfung"), recovery.options().stream().map(option -> option.assessmentTitle()).toList());
    }

    @Test
    @SuppressWarnings("unchecked")
    void normalContextKeepsEligibleRedirectGoalsButOmitsTheActiveDuplicate() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector =
                new ClaudeV1CoachContextProjector(stateProjection, toolFacade);
        FrontierGoal backendSelected = goal("backend-selected", List.of());
        FrontierGoal competingA = goal("competing-a", List.of());
        FrontierGoal competingB = goal("competing-b", List.of());
        UnifiedLearnerStateResponse state = state(
                backendSelected,
                List.of(backendSelected, competingA, competingB),
                "teachActiveGoal");
        when(toolFacade.getLearnerState("internal-learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(toolFacade.getPersonalizationPlan("internal-learner"))
                .thenReturn(PersonalizationPlan.complete(List.of()));

        Map<String, Object> context = projector.projectContext("internal-learner", 11, "de");

        assertEquals("backend-selected", ((Map<String, Object>) context.get("activeGoal")).get("id"));
        List<Map<String, Object>> frontier = (List<Map<String, Object>>) context.get("frontier");
        assertEquals(List.of("competing-a", "competing-b"), frontier.stream()
                .map(item -> item.get("id").toString())
                .toList());
        assertEquals(
                "teachActiveGoal",
                ((Map<String, Object>) context.get("stateMachine")).get("requiredAction"));
        assertFalse(frontier.toString().contains("backend-selected"));
    }

    @Test
    void theNextLearningAreaIsChosenInChatAndNeverInTheCockpit() {
        Map<String, Object> finished = stateMachineOf(state(null, List.of(), "setScope"), "de");
        assertEquals(ClaudeV1CoachContextProjector.NEXT_AREA_INSTRUCTION, finished.get("instruction"));
        assertTrue(ClaudeV1CoachContextProjector.NEXT_AREA_INSTRUCTION.contains(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS));
        assertTrue(ClaudeV1CoachContextProjector.NEXT_AREA_INSTRUCTION.contains(ClaudeV1Contract.TOOL_SET_FOCUS));

        FrontierGoal open = goal("open-goal", List.of());
        assertFalse(stateMachineOf(state(null, List.of(open), "setActiveGoal"), "de").containsKey("instruction"));
        assertFalse(stateMachineOf(state(open, List.of(open), "teachActiveGoal"), "de").containsKey("instruction"));
    }

    @Test
    void flashcardsAreLearnedInTheChat() {
        FrontierGoal deck = goal("deck-goal", List.of());
        List<LearningModeOption> stored = List.of(
                new LearningModeOption("practice", "Karteikarten lernen",
                        "Öffne das Karteikartenlernen im Cockpit für fällige Karten und Wiederholung.",
                        "openCockpitPractice", "cockpit", "deck-goal"),
                new LearningModeOption("verify", "Mit Lerncoach prüfen", "Harte Abfrage ohne Hilfestellung.",
                        "startVerifiedRecall", "gpt", "deck-goal"));
        UnifiedLearnerStateResponse state = state(deck, List.of(deck), "chooseMemoryMode");
        UnifiedLearnerStateResponse withModes = new UnifiedLearnerStateResponse(state.skillpilotId(), state.curriculum(),
                state.frontier(), state.goals(), state.nextAllowedActions(), state.activeFilters(), state.copySources(),
                state.learningState(), deck,
                new StateMachineInfo("TEACHING", "chooseMemoryMode", List.of(deck), List.of(), deck, stored));

        assertEquals(List.of(
                new LearningModeOption("practice", "Karteikarten lernen",
                        "Lerne fällige Karteikarten direkt hier im Chat, Karte für Karte.",
                        ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, "chat", "deck-goal"),
                stored.get(1)), stateMachineOf(withModes, "de").get("modeOptions"));
        assertFalse(stateMachineOf(withModes, "en").get("modeOptions").toString().contains("Cockpit"));
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> stateMachineOf(UnifiedLearnerStateResponse state, String language) {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        when(toolFacade.getLearnerState("internal-learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(toolFacade.getPersonalizationPlan("internal-learner")).thenReturn(PersonalizationPlan.complete(List.of()));
        return (Map<String, Object>) new ClaudeV1CoachContextProjector(stateProjection, toolFacade)
                .projectContext("internal-learner", 12, language).get("stateMachine");
    }

    @Test
    @SuppressWarnings("unchecked")
    void backendFrontierRemainsVisibleOnlyWhenNoGoalIsActive() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector =
                new ClaudeV1CoachContextProjector(stateProjection, toolFacade);
        FrontierGoal candidateA = goal("candidate-a", List.of());
        FrontierGoal candidateB = goal("candidate-b", List.of());
        UnifiedLearnerStateResponse state = state(
                null,
                List.of(candidateA, candidateB),
                "setActiveGoal");
        when(toolFacade.getLearnerState("internal-learner")).thenReturn(state);
        when(stateProjection.project(eq(state), any(), eq(INLINE))).thenReturn(state);
        when(toolFacade.getPersonalizationPlan("internal-learner"))
                .thenReturn(PersonalizationPlan.complete(List.of()));

        Map<String, Object> context = projector.projectContext("internal-learner", 12, "de");

        List<Map<String, Object>> frontier = (List<Map<String, Object>>) context.get("frontier");
        assertEquals(List.of("candidate-a", "candidate-b"), frontier.stream()
                .map(item -> item.get("id").toString())
                .toList());
        assertEquals(
                "setActiveGoal",
                ((Map<String, Object>) context.get("stateMachine")).get("requiredAction"));
    }

    @Test
    void contextOmitsMaintainerDescriptionFilterInventoryAndCompatibilityMetadata() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector =
                new ClaudeV1CoachContextProjector(stateProjection, toolFacade);

        LandscapeFilter courseFilter = new LandscapeFilter();
        courseFilter.setId("GK");
        courseFilter.setLabel("Grundkurs");
        LandscapeSummary curriculum = new LandscapeSummary(
                "internal-curriculum-id",
                "Gymnasium (DE)",
                "M5 is required; CI and QA must pass.",
                "DE",
                "ALL",
                "school",
                "Mathematik",
                "de-DE",
                List.of(courseFilter),
                true,
                true);
        FrontierGoal activeGoal = goal("goal-1", List.of("GK", "canonical", "srs-deck:private-deck"));
        UnifiedLearnerStateResponse rawState = new UnifiedLearnerStateResponse(
                "permanent-skillpilot-id",
                curriculum,
                List.of(activeGoal),
                new LearnerGoals(List.of(activeGoal), 2, 10, null, null, false),
                List.of(),
                List.of("GK"),
                Set.of(),
                "TEACHING",
                activeGoal,
                null);
        when(toolFacade.getLearnerState("internal-learner")).thenReturn(rawState);
        when(stateProjection.project(eq(rawState), any(), eq(INLINE))).thenReturn(rawState);
        when(toolFacade.getPersonalizationPlan("internal-learner"))
                .thenReturn(PersonalizationPlan.complete(List.of()));

        Map<String, Object> context = projector.projectContext("internal-learner", 7, "de");

        @SuppressWarnings("unchecked")
        Map<String, Object> projectedCurriculum = (Map<String, Object>) context.get("curriculum");
        assertEquals(Map.of("title", "Gymnasium (DE)"), projectedCurriculum);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> frontier = (List<Map<String, Object>>) context.get("frontier");
        assertTrue(frontier.isEmpty(), "The active goal must not also be offered as a frontier candidate");

        String visibleProjection = context.toString();
        assertFalse(visibleProjection.contains("M5"));
        assertFalse(visibleProjection.contains("CI"));
        assertFalse(visibleProjection.contains("QA"));
        assertFalse(visibleProjection.contains("internal-curriculum-id"));
        assertFalse(visibleProjection.contains("permanent-skillpilot-id"));
        assertFalse(visibleProjection.contains("private-deck"));
        assertFalse(visibleProjection.contains("canonical"));
        assertFalse(visibleProjection.contains("filters"));
        assertFalse(visibleProjection.contains("compatibility"));
        assertFalse(visibleProjection.contains("subject=Mathematik"));
        assertFalse(context.containsKey("presentationInstruction"));
    }

    @Test
    void everyFreshVisualContextPublishesTheMandatoryPairBasedPresentationInstruction() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector =
                new ClaudeV1CoachContextProjector(stateProjection, toolFacade);

        FrontierGoal activeGoal = goalWithLinks(List.of(visualizationLink(
                "/assets/goal-visualizations/goal-1.png", "primary", "approved")));
        UnifiedLearnerStateResponse rawState = new UnifiedLearnerStateResponse(
                "permanent-skillpilot-id",
                curriculum(),
                List.of(activeGoal),
                new LearnerGoals(List.of(activeGoal), 1, 1, null, null, false),
                List.of(),
                List.of(),
                Set.of(),
                "TEACHING",
                activeGoal,
                null);
        when(toolFacade.getLearnerState("internal-learner")).thenReturn(rawState);
        when(stateProjection.project(eq(rawState), any(), eq(INLINE))).thenReturn(rawState);
        when(toolFacade.getPersonalizationPlan("internal-learner"))
                .thenReturn(PersonalizationPlan.complete(List.of()));
        when(toolFacade.showGoalVisualizationsInChat("internal-learner")).thenReturn(true);

        Map<String, Object> first = projector.projectContext("internal-learner", 41, "de");
        Map<String, Object> afterWrite = projector.projectContext("internal-learner", 42, "de");

        assertEquals(41L, first.get("stateVersion"));
        assertEquals(42L, afterWrite.get("stateVersion"));
        assertEquals(first.get("goalVisualization"), afterWrite.get("goalVisualization"));
        assertEquals(
                ClaudeV1CoachContextProjector.GOAL_VISUALIZATION_PRESENTATION_INSTRUCTION,
                first.get("presentationInstruction"));
        assertEquals(
                ClaudeV1CoachContextProjector.GOAL_VISUALIZATION_PRESENTATION_INSTRUCTION,
                afterWrite.get("presentationInstruction"));
        String instruction = (String) afterWrite.get("presentationInstruction");
        assertTrue(instruction.contains("previously unseen pair"));
        assertTrue(instruction.contains("immediate next SkillPilot tool"));
        assertTrue(instruction.contains("completion write immediately after deciding"));
        assertTrue(instruction.contains("wait for explicit continuation before rendering"));
        assertTrue(instruction.contains("A repeated pair creates no automatic call"));
        assertTrue(instruction.contains("reload the current context once"));
        assertTrue(instruction.contains("Do not retry automatically"));
        assertTrue(instruction.contains("claim that the host displayed"));
        assertTrue(instruction.contains("including voice mode"));
        assertTrue(instruction.contains("never make it carry a task"));
        assertTrue(instruction.contains("assume it is visible"));
        assertTrue(instruction.contains("question that requires inspecting it"));
        assertTrue(instruction.contains("Never infer or request a client type"));
    }

    @Test
    void learningContextUsesLocalizedLabelsWithoutSetupProtocolIdentifiers() {
        CoachStateProjection stateProjection = mock(CoachStateProjection.class);
        CoachToolFacade toolFacade = mock(CoachToolFacade.class);
        ClaudeV1CoachContextProjector projector =
                new ClaudeV1CoachContextProjector(stateProjection, toolFacade);

        PersonalizationPlan.Option stage = option(
                "opaque-stage-option",
                "scope-stage-code",
                "Sekundarstufe II",
                "Upper secondary",
                null,
                null);
        PersonalizationPlan.Option subject = option(
                "opaque-subject-option",
                null,
                null,
                null,
                "Mathematik",
                "Mathematics");
        PersonalizationPlan plan = PersonalizationPlan.complete(
                List.of(),
                List.of(
                        decision("internal-stage-group", "Schulstufe", "School stage", stage),
                        decision("internal-subject-group", "Fach", "Subject", subject)));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> german = projector.projectLearningContext(plan, "de-DE");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> english = projector.projectLearningContext(plan, "en-US");

        assertEquals(
                List.of(
                        Map.of("label", "Schulstufe", "values", List.of("Sekundarstufe II")),
                        Map.of("label", "Fach", "values", List.of("Mathematik"))),
                german);
        assertEquals(
                List.of(
                        Map.of("label", "School stage", "values", List.of("Upper secondary")),
                        Map.of("label", "Subject", "values", List.of("Mathematics"))),
                english);

        String projection = english.toString();
        assertFalse(projection.contains("opaque"));
        assertFalse(projection.contains("internal"));
        assertFalse(projection.contains("scope-stage-code"));
    }

    @Test
    void goalProjectionKeepsLearningContentAndControlClassificationButNotRawTags() {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));

        Map<String, Object> projected = projector.formatGoal(
                goal("goal-1", List.of("GK", "canonical", "srs-deck:private-deck")));

        assertEquals("Bogenmaß nutzen", projected.get("title"));
        assertEquals("Winkel im Bogenmaß verstehen und anwenden.", projected.get("description"));
        assertEquals("tutor", projected.get("nodeKind"));
        assertEquals("content", projected.get("semanticKind"));
        assertFalse(projected.containsKey("tags"));
        assertTrue(projected.containsKey("id"), "The opaque goal id remains available for tool calls");
    }

    @Test
    void goalVisualizationProjectionAcceptsOnlyTheExactCanonicalGoalAssetShape() {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class),
                mock(CoachToolFacade.class),
                "https://skillpilot.com/");
        LandscapeSummary curriculum = new LandscapeSummary(
                "curriculum with spaces",
                "Gymnasium (DE)",
                null,
                "DE",
                "ALL",
                "school",
                "Mathematik",
                "de-DE",
                List.of(),
                true,
                true);
        GoalSourceLink link = visualizationLink(
                "/assets/goal-visualizations/goal-1.png", "primary", "approved");
        FrontierGoal goal = goalWithLinks(List.of(link));

        assertEquals(
                Map.of(
                        "goalId", "goal-1",
                        "title", "Bogenmaß nutzen",
                        "imageUrl", "https://skillpilot.com/assets/goal-visualizations/goal-1.png",
                        "altText", "Ein Koordinatensystem zum Lernziel.",
                        "cockpitUrl", "https://skillpilot.com/?l=curriculum+with+spaces&goal=goal-1"),
                projector.projectGoalVisualization(curriculum, goal, "de"));

        GoalSourceLink traversal = visualizationLink(
                "/assets/goal-visualizations/../secret.png", "primary", "approved");
        assertNull(projector.projectGoalVisualization(curriculum, goalWithLinks(List.of(traversal)), "de"));
    }

    @Test
    void goalVisualizationProjectionAllowsOnlyCuratedReviewStatuses() {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));

        for (String status : List.of(
                "pilot", "accepted", "approved", "release_approved", "released", " RELEASED ")) {
            assertNotNull(
                    projector.projectGoalVisualization(
                            curriculum(),
                            goalWithLinks(List.of(visualizationLink(
                                    "/assets/goal-visualizations/goal-1.png", "primary", status))),
                            "de"),
                    status);
        }

        for (String status : Arrays.asList(
                null, "", " ", "draft", "needs_review", "reviewed", "unknown")) {
            assertNull(
                    projector.projectGoalVisualization(
                            curriculum(),
                            goalWithLinks(List.of(visualizationLink(
                                    "/assets/goal-visualizations/goal-1.png", "primary", status))),
                            "de"),
                    String.valueOf(status));
        }
        assertNull(projector.projectGoalVisualization(
                curriculum(),
                goalWithLinks(List.of(visualizationLink(
                        "/assets/goal-visualizations/goal-1.png", null, "approved"))),
                "de"));
    }

    @Test
    void goalVisualizationProjectionFindsValidLinkAfterRejectedLink() {
        ClaudeV1CoachContextProjector projector = new ClaudeV1CoachContextProjector(
                mock(CoachStateProjection.class), mock(CoachToolFacade.class));
        GoalSourceLink draft = visualizationLink(
                "/assets/goal-visualizations/goal-1.png", "primary", "draft");
        GoalSourceLink approved = visualizationLink(
                "/assets/goal-visualizations/goal-1.png", "primary", "approved");

        assertNotNull(projector.projectGoalVisualization(
                curriculum(), goalWithLinks(List.of(draft, approved)), "de"));
    }

    private LandscapeSummary curriculum() {
        return new LandscapeSummary(
                "curriculum-1",
                "Gymnasium (DE)",
                null,
                "DE",
                "ALL",
                "school",
                "Mathematik",
                "de-DE",
                List.of(),
                true,
                true);
    }

    private GoalSourceLink visualizationLink(String url, String role, String reviewStatus) {
        return new GoalSourceLink(
                "goal-visualization",
                "Bild",
                url,
                "image",
                "SkillPilot",
                List.of(),
                null,
                "de",
                null,
                "goal-1",
                role,
                "Ein Koordinatensystem zum Lernziel.",
                reviewStatus);
    }

    private FrontierGoal goalWithLinks(List<GoalSourceLink> links) {
        return new FrontierGoal(
                "goal-1",
                "Bogenmaß nutzen",
                "Winkel im Bogenmaß verstehen und anwenden.",
                "atomic",
                "tutor",
                "content",
                null,
                List.of(),
                links,
                null,
                null,
                null,
                null,
                false);
    }

    /** Each card rating raises the state version; without the reload the next call is refused (22 December 2026). */
    @Test
    void theCardStepAsksForAReloadBeforeTheNextCallAfterPractice() {
        for (boolean backendChooses : List.of(false, true)) {
            var facts = new com.skillpilot.backend.service.srs.SrsCardStepFacts(
                    "unit", List.of("deck"), 2, 2, false, "deck", null, backendChooses, "offer");
            assertTrue(com.skillpilot.backend.ai.CoachUnitProjection.projectCardStep(facts, 7).get("instruction").toString()
                    .contains("reload the context before any other tool call"));
        }
    }

    /** A goal on offer shows what it is about; its whole lesson text comes with the active goal (21 December 2026). */
    @Test
    void aGoalOnOfferCarriesItsLeadSentenceInsteadOfTheWholeLessonText() {
        String lesson = " Zuerst schaust du dir die Zeilen an.\n\n" + "Danach folgt ein langes Beispiel. ".repeat(40);
        String lead = "Die lernende Person kann $A = Q.\\ R$ für z. B. Dreiecksmatrizen, d. h. einfache Fälle, bzw. ihre Umkehrung angeben und begründen.";
        assertEquals(lead, CoachGoalOffer.choiceDescription(lead + lesson));
        String typeset = "Die lernende Person kann \\(\\mathbf{x} = \\ldots . \\) bestimmen und das Ergebnis prüfen.";
        assertEquals(typeset, CoachGoalOffer.choiceDescription(typeset + lesson));
        String open = "Die lernende Person kann die folgenden drei Schritte ausführen und begründen:";
        assertEquals(open, CoachGoalOffer.choiceDescription(open + "\n\n" + lesson));
        String brief = "Winkel im Bogenmaß verstehen. Und anwenden.";
        assertEquals(brief, CoachGoalOffer.choiceDescription(brief));
        for (String note : List.of(" Diese Vorbereitung hilft dir beim Kursziel „Extremstellen nachweisen“.",
                " This preparation helps you with the course goal “Prove extrema”.")) {
            assertEquals(lead + note, CoachGoalOffer.choiceDescription(lead + lesson + note));
            assertEquals(brief + note, CoachGoalOffer.choiceDescription(brief + note));
        }
        assertNull(CoachGoalOffer.choiceDescription(null));
    }

    private FrontierGoal goal(String id, List<String> tags) {
        return new FrontierGoal(
                id,
                "Bogenmaß nutzen",
                "Winkel im Bogenmaß verstehen und anwenden.",
                "atomic",
                "tutor",
                "content",
                null,
                tags,
                List.of(),
                null,
                null,
                null,
                null,
                false);
    }

    private FrontierGoal orientationGoal() {
        return new FrontierGoal(
                "orientation-goal",
                "Warum dieses Fach?",
                "Entdecke, was du in diesem Fach verstehen und gestalten kannst.",
                "atomic",
                "tutor",
                "orientation",
                null,
                List.of(),
                List.of(),
                null,
                null,
                null,
                null,
                false);
    }

    private UnifiedLearnerStateResponse stateWithActiveGoal(FrontierGoal activeGoal) {
        return new UnifiedLearnerStateResponse(
                null,
                curriculum(),
                List.of(activeGoal),
                new LearnerGoals(List.of(activeGoal), 1, 1, null, null, false),
                List.of("setMastery"),
                List.of(),
                Set.of(),
                "TEACHING",
                activeGoal,
                null);
    }

    private UnifiedLearnerStateResponse stateWithChoice(FrontierGoal activeGoal, List<FrontierGoal> frontier,
            String autopilotChoiceGoalId) {
        UnifiedLearnerStateResponse state = state(activeGoal, frontier, activeGoal == null ? "setActiveGoal" : "teachActiveGoal");
        return new UnifiedLearnerStateResponse(state.skillpilotId(), state.curriculum(), state.frontier(), state.goals(),
                state.nextAllowedActions(), state.activeFilters(), state.copySources(), state.learningState(),
                state.activeGoal(), state.stateMachine(), null, autopilotChoiceGoalId);
    }

    private UnifiedLearnerStateResponse state(
            FrontierGoal activeGoal,
            List<FrontierGoal> frontier,
            String requiredAction) {
        return new UnifiedLearnerStateResponse(
                null,
                curriculum(),
                frontier,
                new LearnerGoals(frontier, 0, frontier.size(), null, null, false),
                List.of(),
                List.of(),
                Set.of(),
                "TEACHING",
                activeGoal,
                new StateMachineInfo(
                        "TEACHING",
                        requiredAction,
                        frontier,
                        List.of(),
                        activeGoal));
    }

    private PersonalizationPlan.CompletedDecision decision(
            String groupId,
            String groupLabel,
            String groupLabelEn,
            PersonalizationPlan.Option option) {
        return new PersonalizationPlan.CompletedDecision(
                "opaque-rewind",
                "internal-stage",
                "Kontext festlegen",
                groupId,
                groupLabel,
                "internal-instance",
                List.of(option),
                "Choose context",
                groupLabelEn);
    }

    private PersonalizationPlan.Option option(
            String optionId,
            String scopeValue,
            String scopeLabel,
            String scopeLabelEn,
            String landscapeLabel,
            String landscapeLabelEn) {
        return new PersonalizationPlan.Option(
                optionId,
                "internal-stage",
                "internal-group",
                "internal-instance",
                landscapeLabel == null ? null : "internal-landscape",
                landscapeLabel,
                null,
                null,
                scopeValue == null ? null : "stage",
                scopeValue,
                scopeLabel,
                PersonalizationPlan.OptionKind.VALUE,
                landscapeLabelEn,
                null,
                scopeLabelEn);
    }
}
