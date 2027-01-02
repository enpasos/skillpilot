package com.skillpilot.backend.openai.mcp.de;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.ai.ExamAttemptGuidance;
import com.skillpilot.backend.ai.OrientationPurposeGuidance;
import com.skillpilot.backend.domain.CopySource;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.api.GoalStats;
import com.skillpilot.backend.api.LearnerGoals;
import com.skillpilot.backend.api.LearningModeOption;
import com.skillpilot.backend.api.OrientationOutlook;
import com.skillpilot.backend.api.PersonalizationPlan;
import com.skillpilot.backend.api.StateMachineInfo;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.landscape.LandscapeSummary;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpContractAdapter;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;

class OpenAiDeCoachContextProjectorTest {

    private static final String SERVER_BUILD = "0123456789abcdef0123456789abcdef01234567";

    @Test
    void exposesTrustedVisualizationForMatchingActiveAtomicGoal() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test",
                SERVER_BUILD);
        GoalSourceLink image = new GoalSourceLink(
                "goal-visualization",
                "Visualisierung: Energie",
                "/assets/goal-visualizations/physik/goal-with-image/goal-with-image.jpg",
                "image",
                "SkillPilot",
                List.of(),
                "Didaktische Orientierung",
                "de",
                "AI-generated, SkillPilot-curated",
                "goal-with-image",
                "primary",
                "Skizze zur Energieerhaltung.",
                "approved");

        OpenAiDeCoachContext context = projectGerman(
                projector,
                goalVisualizationState("atomic", image));

        assertThat(context.goalVisualization()).isEqualTo(
                new OpenAiDeCoachContext.GoalVisualization(
                        "goal-with-image",
                        "Energie erhalten",
                        "Die lernende Person kann Energieerhaltung erklären.",
                        "https://skillpilot.test/assets/goal-visualizations/physik/"
                                + "goal-with-image/goal-with-image.jpg?v=" + SERVER_BUILD,
                        "Skizze zur Energieerhaltung.",
                        "https://skillpilot.test/?l=curriculum-public-id&goal=goal-with-image"));
        assertThat(context.nextAllowedTools())
                .contains(OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION);
        assertThat(context.resources())
                .singleElement()
                .satisfies(resource -> {
                    assertThat(resource.url())
                            .isEqualTo("https://skillpilot.test/?l=curriculum-public-id&goal=goal-with-image");
                    assertThat(resource.requiresCockpit()).isTrue();
                });
    }

    @Test
    void theCoachGetsTheAuthoredGoalTextAndLinksOfTheSessionLanguage() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test",
                SERVER_BUILD);
        GoalSourceLink image = new GoalSourceLink(
                "goal-visualization", "Visualisierung: Energie",
                "/assets/goal-visualizations/physik/goal-with-image/goal-with-image.jpg", "image", "SkillPilot",
                List.of(), null, "de", null, "goal-with-image", "primary", "Skizze zur Energieerhaltung.",
                "approved", "Visualization: energy", null, "Sketch of energy conservation.",
                "/assets/goal-visualizations/physik/goal-with-image/goal-with-image.en.jpg", "approved");
        UnifiedLearnerStateResponse state = goalVisualizationState("atomic", image);
        FrontierGoal bilingual = state.activeGoal().withEnglishText(
                "Conserve energy", "The learner can explain energy conservation.");
        state = new UnifiedLearnerStateResponse(state.skillpilotId(), state.curriculum(), List.of(bilingual),
                state.goals(), state.nextAllowedActions(), state.activeFilters(), state.copySources(),
                state.learningState(), bilingual,
                new StateMachineInfo("TEACHING", "teachActiveGoal", List.of(), List.of(), bilingual));

        OpenAiDeCoachContext english = projector.project(state, PersonalizationPlan.complete(List.of()), true, "en-US");
        assertThat(english.activeGoal().title()).isEqualTo("Conserve energy");
        assertThat(english.activeGoal().description()).isEqualTo("The learner can explain energy conservation.");
        assertThat(english.goalVisualization().title()).isEqualTo("Conserve energy");
        assertThat(english.goalVisualization().altText()).isEqualTo("Sketch of energy conservation.");
        assertThat(english.goalVisualization().imageUrl()).contains("goal-with-image.en.jpg");
        assertThat(english.resources()).singleElement()
                .satisfies(resource -> assertThat(resource.title()).isEqualTo("Visualization: energy"));

        OpenAiDeCoachContext german = projector.project(state, PersonalizationPlan.complete(List.of()), true, "de");
        assertThat(german.activeGoal().title()).isEqualTo("Energie erhalten");
        assertThat(german.activeGoal().description()).isEqualTo("Die lernende Person kann Energieerhaltung erklären.");
        assertThat(german.goalVisualization().altText()).isEqualTo("Skizze zur Energieerhaltung.");
        assertThat(german.goalVisualization().imageUrl()).doesNotContain(".en.jpg");

        // Without English text an English session reads the main field.
        OpenAiDeCoachContext fallback = projector.project(
                goalVisualizationState("atomic", image), PersonalizationPlan.complete(List.of()), true, "en-US");
        assertThat(fallback.activeGoal().title()).isEqualTo("Energie erhalten");
    }

    @Test
    void displaysOnlyTheCuratedPrimaryImageChosenForTheSession() {
        var projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"), "https://skillpilot.test", SERVER_BUILD);
        var fallback = selectedImage(projector, "primary", "approved", "pending");
        assertThat(fallback.goalVisualization().imageUrl()).contains("/goal-with-image.jpg?");
        var english = selectedImage(projector, "primary", "ai-reviewed", "approved");
        assertThat(english.goalVisualization().imageUrl()).contains("/goal-with-image.en.jpg?");
        for (var hidden : List.of(
                selectedImage(projector, "primary", "ai-reviewed", "pending"),
                selectedImage(projector, "secondary", "approved", "approved"))) {
            assertThat(hidden.goalVisualization()).isNull();
            assertThat(hidden.nextAllowedTools()).doesNotContain(OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION);
        }
    }

    private static OpenAiDeCoachContext selectedImage(
            OpenAiDeCoachContextProjector projector, String role, String primaryStatus, String englishStatus) {
        String path = "/assets/goal-visualizations/physik/goal-with-image/goal-with-image";
        var image = new GoalSourceLink("goal-visualization", "Skizze", path + ".jpg", "image",
                "SkillPilot", List.of(), null, "de", null, "goal-with-image", role, "Skizze", primaryStatus,
                null, null, "Diagram", path + ".en.jpg", englishStatus);
        return projector.project(goalVisualizationState("atomic", image),
                PersonalizationPlan.complete(List.of()), true, "en-US");
    }

    @Test
    void changesTheVisualizationCacheKeyWithTheDeployedServerBuild() {
        GoalSourceLink image = new GoalSourceLink(
                "goal-visualization",
                "Visualisierung: Energie",
                "/assets/goal-visualizations/physik/goal-with-image/goal-with-image.jpg",
                "image",
                "SkillPilot",
                List.of(),
                "Didaktische Orientierung",
                "de",
                "AI-generated, SkillPilot-curated",
                "goal-with-image",
                "primary",
                "Skizze zur Energieerhaltung.",
                "approved");
        OpenAiDeCoachContext first = projectGerman(
                new OpenAiDeCoachContextProjector(
                        new CoachStateProjection("https://skillpilot.test"),
                        "https://skillpilot.test",
                        "a".repeat(40)),
                goalVisualizationState("atomic", image));
        OpenAiDeCoachContext second = projectGerman(
                new OpenAiDeCoachContextProjector(
                        new CoachStateProjection("https://skillpilot.test"),
                        "https://skillpilot.test",
                        "b".repeat(40)),
                goalVisualizationState("atomic", image));

        assertThat(first.goalVisualization().imageUrl())
                .endsWith("?v=" + "a".repeat(40));
        assertThat(second.goalVisualization().imageUrl())
                .endsWith("?v=" + "b".repeat(40));
        assertThat(second.goalVisualization().imageUrl())
                .isNotEqualTo(first.goalVisualization().imageUrl());
    }

    @Test
    void omitsVisualizationAndRenderToolWhenTheLearnerPreferenceIsDisabled() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");
        GoalSourceLink image = new GoalSourceLink(
                "goal-visualization",
                "Visualisierung: Energie",
                "/assets/goal-visualizations/physik/goal-with-image/goal-with-image.jpg",
                "image",
                "SkillPilot",
                List.of(),
                "Didaktische Orientierung",
                "de",
                "AI-generated, SkillPilot-curated",
                "goal-with-image",
                "primary",
                "Skizze zur Energieerhaltung.",
                "approved");

        OpenAiDeCoachContext context = projector.project(
                goalVisualizationState("atomic", image),
                PersonalizationPlan.complete(List.of()),
                false,
                "de");

        assertThat(context.goalVisualization()).isNull();
        assertThat(context.nextAllowedTools())
                .doesNotContain(OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION);
    }

    @Test
    void omitsVisualizationForClustersMismatchedGoalIdsAndUntrustedAssetPaths() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");
        GoalSourceLink mismatched = new GoalSourceLink(
                "goal-visualization",
                "Falsche Zuordnung",
                "/assets/goal-visualizations/physik/other/other.jpg",
                "image",
                "SkillPilot",
                List.of(),
                null,
                "de",
                null,
                "other-goal",
                "primary",
                "Falsche Zuordnung",
                "approved");
        GoalSourceLink external = new GoalSourceLink(
                "goal-visualization",
                "Externes Bild",
                "https://untrusted.example/image.jpg",
                "image",
                "External",
                List.of(),
                null,
                "de",
                null,
                "goal-with-image",
                "primary",
                "Externes Bild",
                "approved");
        GoalSourceLink unrelatedRootPath = new GoalSourceLink(
                "goal-visualization",
                "Falscher Asset-Bereich",
                "/assets/private/goal-with-image.jpg",
                "image",
                "SkillPilot",
                List.of(),
                null,
                "de",
                null,
                "goal-with-image",
                "primary",
                "Falscher Asset-Bereich",
                "approved");
        GoalSourceLink traversal = new GoalSourceLink(
                "goal-visualization",
                "Pfadnavigation",
                "/assets/goal-visualizations/../private/goal-with-image.jpg",
                "image",
                "SkillPilot",
                List.of(),
                null,
                "de",
                null,
                "goal-with-image",
                "primary",
                "Pfadnavigation",
                "approved");
        GoalSourceLink encodedTraversal = new GoalSourceLink(
                "goal-visualization",
                "Kodierte Pfadnavigation",
                "/assets/goal-visualizations/%2e%2e/private/goal-with-image.jpg",
                "image",
                "SkillPilot",
                List.of(),
                null,
                "de",
                null,
                "goal-with-image",
                "primary",
                "Kodierte Pfadnavigation",
                "approved");

        assertThat(projectGerman(projector, goalVisualizationState("cluster", mismatched)).goalVisualization())
                .isNull();
        assertThat(projectGerman(projector, goalVisualizationState("atomic", mismatched)).goalVisualization())
                .isNull();
        assertThat(projectGerman(projector, goalVisualizationState("atomic", external)).goalVisualization())
                .isNull();
        assertThat(projectGerman(projector, goalVisualizationState("atomic", unrelatedRootPath)).goalVisualization())
                .isNull();
        assertThat(projectGerman(projector, goalVisualizationState("atomic", traversal)).goalVisualization())
                .isNull();
        assertThat(projectGerman(projector, goalVisualizationState("atomic", encodedTraversal)).goalVisualization())
                .isNull();
    }

    @Test
    void personalizationOrientationUsesConfirmedCurriculumAndAllAuthoredOpenQuestionsInOrder()
            throws Exception {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");
        LandscapeSummary curriculum = new LandscapeSummary(
                "curriculum-orbit",
                "Werkstatt Orbit",
                "",
                "DE",
                "",
                "continuing-education",
                "Navigation",
                "de",
                List.of());
        PersonalizationPlan plan = PersonalizationPlan.selection(
                "stage-entry",
                "Einstieg",
                "group-setting",
                "Welche Lernumgebung passt?",
                "group-setting:curriculum-orbit",
                1,
                1,
                0,
                List.of(),
                List.of(),
                List.of(
                        new PersonalizationPlan.DecisionPrompt(
                                "Einstieg",
                                "Welche Lernumgebung passt?"),
                        new PersonalizationPlan.DecisionPrompt(
                                "Vertiefung",
                                "Welcher Schwerpunkt passt?"),
                        new PersonalizationPlan.DecisionPrompt(
                                "Abschluss",
                                "Welches Zielformat passt?")));

        OpenAiDeCoachContext.Orientation orientation =
                projector.personalizationOrientation(curriculum, plan, "de");

        assertThat(orientation.establishedContext())
                .isEqualTo("Du bist im Curriculum „Werkstatt Orbit“.");
        assertThat(orientation.openQuestions()).containsExactly(
                new OpenAiDeCoachContext.OpenQuestion(
                        "Einstieg",
                        "Welche Lernumgebung passt?"),
                new OpenAiDeCoachContext.OpenQuestion(
                        "Vertiefung",
                        "Welcher Schwerpunkt passt?"),
                new OpenAiDeCoachContext.OpenQuestion(
                        "Abschluss",
                        "Welches Zielformat passt?"));
        assertThat(new ObjectMapper().writeValueAsString(orientation))
                .doesNotContain("Bundesland", "Fach");
    }

    @Test
    void motivationGoalUsesNonAssessingOrientationModeAndCompletionEvidence() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");

        OpenAiDeCoachContext context = projector.project(
                motivationState(
                        "orientation",
                        List.of("Motivation", "Orientation"),
                        "orientActiveGoal"),
                PersonalizationPlan.complete(List.of()),
                true,
                "de",
                motivationOutlook(false));

        assertThat(context.interactionMode()).isEqualTo("orientation");
        assertThat(context.activeGoal().semanticKind()).isEqualTo("orientation");
        assertThat(context.activeGoal().title())
                .isEqualTo("Warum Mathematik? – Denken, Muster & Zukunft");
        assertThat(context.activeGoal().description())
                .isEqualTo("Ein Überblick über Möglichkeiten von Analysis bis Stochastik.");
        assertThat(context.nextAllowedTools())
                .contains(OpenAiDeV1McpContractAdapter.GET_CONTEXT)
                .doesNotContain(OpenAiDeV1McpContractAdapter.SET_MASTERY);
        assertThat(context.orientationOutlook()).isNotNull();
        assertThat(context.orientationOutlook().paths())
                .extracting(OpenAiDeCoachContext.OrientationPath::title)
                .containsExactly(
                        "Veränderung, Wachstum und Modelle",
                        "Daten, Zufall und begründete Entscheidungen");
        assertThat(context.orientationOutlook().paths().getFirst().representativeGoalTitles())
                .containsExactly("Änderungsraten deuten", "Integrale als Bestände verstehen");
        assertThat(context.instruction())
                .contains(
                        "Während eines offenen Abschlusses",
                        "Auch bei einer direkten Bitte um Weitergehen",
                        "Speichere erst nach gesonderter Zustimmung auf diese Zusammenfassung",
                        "„Dein aktives Lernziel: Warum Mathematik? – Denken, Muster & Zukunft“",
                        "Verwende den Titel, nicht die Beschreibung",
                        "knappen Überblick über alle in orientationOutlook gelieferten Themenbereiche",
                        "Alle Themenbereiche gehören dazu und werden gelernt",
                        "nenne sie nie Pfade oder Richtungen",
                        "praktisch nützlich",
                        "neugierig",
                        "beginnt erst das motivierende Gespräch",
                        "persönliche Anschlussfrage",
                        "biete Rückfragen oder Abschluss an und warte auf eine weitere Antwort",
                        "Speichere den Orientierungsabschluss erst danach",
                        "nextAllowedTools listet unmittelbare Aktionen und lässt den bedingten Abschlussaufruf aus",
                        "rufe set_skillpilot_mastery für diese activeGoal.goalId",
                        "Auch im Sprachmodus",
                        "status=updated, savedGoalId gleich der bisherigen activeGoal.goalId und savedMastery=1",
                        "bestätige keinen Abschluss und nenne kein nächstes Lernziel",
                        "context.activeGoal.title",
                        "nicht zu einer unverbundenen Zielliste",
                        "keine Fachkompetenz")
                .doesNotContain("Ein Überblick über Möglichkeiten von Analysis bis Stochastik.")
                .doesNotContain("Speichere belegten Erfolg bei gewöhnlichen Zielen und Prüfungen sofort")
                .doesNotContain("zwei unabhängigen Checks", "Transfer", "Feynman")
                .doesNotContain("Landkarte", "gewählten Pfad", "Pfadwahl");
        assertThat(context.policies())
                .anySatisfy(policy -> assertThat(policy)
                        .contains("Prüfe weder Vorwissen", "Detailwissen")
                        .contains("keine Wissens-, Übungs-, Transfer-, Recall- oder Prüfungsaufgabe"))
                .anySatisfy(policy -> assertThat(policy)
                        .contains("nur einen angebotenen Themenbereich", "noch kein Abschluss",
                                "kein Auftrag zum Zielwechsel"))
                .anySatisfy(policy -> assertThat(policy)
                        .contains("aktive persönliche Anschlussfrage", "Abschlussbereitschaft")
                        .contains("warte auf eine weitere Lernendenantwort", "Speichere erst nach dieser Zustimmung")
                        .contains("sofortiger unverbundener Zielliste ist verboten", "niemals fachliche Kompetenz"));
        assertThat(String.join("\n", context.policies()))
                .doesNotContain("Speichere Mastery nur nach zwei unabhängigen Checks")
                .doesNotContain("Lernlandkarte", "Pfadauswahl", "Pfadwahl", "gewählten orientationOutlook-Pfad");
        // What an orientation is for (Product Owner, 9 December 2026), in the session's language only.
        assertThat(context.policies())
                .contains(OrientationPurposeGuidance.DE)
                .doesNotContain(OrientationPurposeGuidance.EN);
    }

    @Test
    void englishMotivationGoalAnnouncesExactTitleAndKeepsBareInterestInsideOrientation() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");

        OpenAiDeCoachContext context = projector.project(
                motivationState(
                        "Why mathematics? – Thinking, patterns & the future",
                        "An overview of possibilities from calculus to probability.",
                        "orientation",
                        List.of("Motivation", "Orientation"),
                        "orientActiveGoal"),
                PersonalizationPlan.complete(List.of()),
                true,
                "en-GB",
                motivationOutlook(true));

        assertThat(context.interactionMode()).isEqualTo("orientation");
        assertThat(context.activeGoal().title())
                .isEqualTo("Why mathematics? – Thinking, patterns & the future");
        assertThat(context.activeGoal().description())
                .isEqualTo("An overview of possibilities from calculus to probability.");
        assertThat(context.nextAllowedTools()).doesNotContain(OpenAiDeV1McpContractAdapter.SET_MASTERY);
        assertThat(context.orientationOutlook().paths())
                .extracting(OpenAiDeCoachContext.OrientationPath::title)
                .containsExactly(
                        "Change, growth and models",
                        "Data, chance and evidence-based decisions");
        assertThat(context.instruction())
                .contains(
                        "During a pending closure",
                        "Even if the learner immediately asks to move on",
                        "agreeing to close after that summary permits saving",
                        "“Your active learning goal: Why mathematics? – Thinking, patterns & the future”",
                        "Use the title, not the description",
                        "only names a topic area starts the motivational dialogue",
                        "All topic areas belong to the learning ahead and will be learned",
                        "never call them paths or directions",
                        "active personal follow-up",
                        "invite questions or closure, and wait for a further learner answer",
                        "Save completion only after that separate consent",
                        "nextAllowedTools lists immediate actions and omits the conditional mastery write",
                        "call set_skillpilot_mastery for this activeGoal.goalId",
                        "Even in voice mode",
                        "status=updated, savedGoalId matching the previous activeGoal.goalId and savedMastery=1",
                        "do not claim completion or announce a next goal",
                        "context.activeGoal.title",
                        "never claim subject mastery")
                .doesNotContain("An overview of possibilities from calculus to probability.")
                .doesNotContain("Save warranted ordinary or exam mastery immediately")
                .doesNotContain("selects a path", "selected path", "compact map");
        assertThat(context.policies())
                .contains(OrientationPurposeGuidance.EN)
                .doesNotContain(OrientationPurposeGuidance.DE);
        assertThat(String.join("\n", context.policies()))
                .doesNotContain("learning map", "supplied path", "selected orientationOutlook path", "path choice");
        assertThat(context.policies())
                .anySatisfy(policy -> assertThat(policy)
                        .contains("merely names an offered topic area", "not completion", "not a request to switch goals"))
                .anySatisfy(policy -> assertThat(policy)
                        .contains("active personal follow-up", "readiness, not the reply to a closure discussion")
                        .contains("wait for a further learner answer", "Save completion only after that consent")
                        .contains("followed immediately by an unrelated goal list is forbidden"));
    }

    @Test
    void authoritativeNonOrientationSemanticKindOverridesLegacyMotivationTags() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");

        OpenAiDeCoachContext context = projectGerman(projector, motivationState(
                "curricularAtomic",
                List.of("Motivation", "Orientation"),
                "teachActiveGoal"));

        assertThat(context.interactionMode()).isEqualTo("chat");
        assertThat(context.activeGoal().semanticKind()).isEqualTo("curricularAtomic");
        assertThat(context.instruction()).contains("zwei unabhängigen Checks",
                "rufe set_skillpilot_mastery für diese activeGoal.goalId");
        assertThat(context.nextAllowedTools()).doesNotContain(OpenAiDeV1McpContractAdapter.SET_MASTERY);
        assertThat(context.policies())
                .anySatisfy(policy -> assertThat(policy)
                        .contains("Setup, Ablaufreihenfolge und Speicherung nicht didaktisch")
                        .contains("ausschließlich auf das Lernen"))
                .anySatisfy(policy -> assertThat(policy)
                        .contains("Kompetenz noch nicht gezeigt", "bleibe beim aktiven Ziel")
                        .contains("Zusatzfrage", "gezielten Hinweis oder Teilschritt", "neue Evidenz")
                        .contains("neue Aufgabe erst nach Rückmeldung und Zustimmung zum Weitergehen"));
    }

    @Test
    void masteryGuidanceDoesNotAppearForAnOrientationWhenAnotherActionIsRequired() {
        var projector = new OpenAiDeCoachContextProjector(new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");
        for (String locale : List.of("de", "en-GB")) {
            var context = projector.project(
                    motivationState("orientation", List.of("Motivation", "Orientation"), "setScope"),
                    PersonalizationPlan.complete(List.of()), true, locale, motivationOutlook(false));
            assertThat(context.requiredAction()).isEqualTo("setScope");
            assertThat(context.instruction()).doesNotContain(
                    OpenAiDeV1McpContractAdapter.SET_MASTERY, "savedGoalId", "savedMastery=1");
            assertThat(context.nextAllowedTools()).doesNotContain(OpenAiDeV1McpContractAdapter.SET_MASTERY);
        }
    }

    @Test
    void teachingAndExamPoliciesSaveSuccessBeforeFeedbackAndWaitBeforeNewContentInBothLocales() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"), "https://skillpilot.test");
        for (String locale : List.of("de", "en")) {
            for (UnifiedLearnerStateResponse state : List.of(
                    motivationState("curricularAtomic", List.of(), "teachActiveGoal"), imageExamState())) {
                OpenAiDeCoachContext context = projector.project(
                        state, PersonalizationPlan.complete(List.of()), true, locale);
                String policies = String.join("\n", context.policies());
                assertThat(policies).contains(locale.equals("de")
                        ? "Antworten, Bewertungsbegründungen und Rückmeldungen bleiben"
                        : "assessment reasoning and feedback stay");
                assertThat(policies).contains(locale.equals("de")
                        ? "unabhängig von der Autopilot-Einstellung"
                        : "with or without autopilot");
                assertThat(policies).contains(locale.equals("de")
                        ? "Gib dann konkrete Rückmeldung, biete Rückfragen oder Weitergehen an und warte die Antwort ab"
                        : "Then give concrete feedback, invite questions or continuation, and wait for the learner's reply");
                assertThat(policies).contains(locale.equals("de")
                        ? "Eine neue Aufgabe oder ihr Lernbild erscheint erst nach erkennbarer Zustimmung zum Weitergehen"
                        : "Show the next task or its image only after recognizable agreement to continue");
                assertThat(policies).contains(locale.equals("de")
                        ? "den exakten Titel des vom Backend aktivierten Nachfolgers"
                        : "the exact backend-activated successor title");
                assertThat(policies).contains(locale.equals("de")
                        ? "nicht offen nach einem neuen Thema"
                        : "never openly for a new topic");
                assertThat(policies).contains(locale.equals("de")
                        ? "Ohne aktiven Nachfolger folge nur den gelieferten Abschluss-, Planhinweisen und Optionen"
                        : "Without an active successor, follow only the returned completion or learning-plan guidance and options");
                assertThat(policies).contains(locale.equals("de")
                        ? "speichere belegten Erfolg sofort, ohne separate Abschlusszustimmung"
                        : "save warranted success immediately, without separate closure consent");
                assertThat(policies).contains(locale.equals("de")
                        ? "ohne eine nächste Aufgabe zu unterstellen"
                        : "without presuming another task");
                assertThat(policies).contains(locale.equals("de")
                        ? "ausreichende Leistung zusammen mit einem Pausenwunsch wird zuerst gespeichert"
                        : "sufficient evidence together with a pause request is saved first");
                // What an orientation is for belongs to orientation contexts only (9 December 2026).
                assertThat(context.policies())
                        .doesNotContain(OrientationPurposeGuidance.DE, OrientationPurposeGuidance.EN);
                assertThat(context.instruction() + policies)
                        .doesNotContain("workFeedback", "outcomeFeedback", "always pass concrete feedback",
                                "Übergib beim Abschluss immer", "earnedPoints plus complete work",
                                "Gib vor dem Speichern konkrete Rückmeldung", "Before saving, give concrete feedback",
                                "Only then save mastery", "Speichere Mastery erst dann");
                if (context.interactionMode().equals("exam")) {
                    assertThat(policies).contains(locale.equals("de")
                            ? "Bei Nichtbestehen speichere weder Versuch noch Mastery"
                            : "On failure, write neither the attempt nor mastery");
                    assertThat(policies).contains(locale.equals("de")
                            ? "dieselbe Prüfung darf unbegrenzt wiederholt werden"
                            : "the same exam may be retried without a limit");
                }
            }
        }
    }

    @Test
    void imageExamRemovesPrivatePathAndPausesWhenRequiredImageIsUnavailable() throws Exception {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");

        OpenAiDeCoachContext context = projectGerman(projector, imageExamState());

        assertThat(context.activeGoal().exam().hasImage()).isTrue();
        assertThat(context.activeGoal().exam().missingRequiredImage()).isTrue();
        assertThat(context.activeGoal().exam().taskContent()).isEqualTo("Sichtbare Aufgabe mit Abbildung");
        assertThat(context.activeGoal().cockpitUrl())
                .isEqualTo("https://skillpilot.test/?l=curriculum-public-id&goal=exam-public-id");
        assertThat(context.instruction())
                .contains("Pausiere bei missingRequiredImage=true")
                .doesNotContain("activeGoal.cockpitUrl")
                .contains("wortgetreu")
                .contains("sonst als treue")
                .contains(ExamAttemptGuidance.DE);
        assertThat(context.policies())
                .anySatisfy(policy -> assertThat(policy)
                        .contains("Fehlt ein freigegebener Link, gib keinen Link aus")
                        .doesNotContain("verwende nur https://skillpilot.com"))
                .anySatisfy(policy -> assertThat(policy)
                        .contains("pausiere dieselbe Prüfung")
                        .doesNotContain("activeGoal.cockpitUrl")
                        .contains("Erfinde keine Bilddetails"));
        assertThat(new ObjectMapper().writeValueAsString(context))
                .doesNotContain("/private/exam-image.png", "IMAGE_PATH");
    }

    @Test
    void openingExamFigureUsesOnlyTheAuthorizedImageRendererAndKeepsTheLocalizedTask() throws Exception {
        var projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"), "https://skillpilot.test");
        var state = imageExamState();
        var exam = state.activeGoal().examData();
        exam.setTaskContent("![Der See](/assets/abi/2026_1/image2.de.png)\n\nBerechne $x$.");
        exam.setTaskContentEn("![The lake](/ai-assets/abi/2026_1/image2.en.png)\r\n\r\nCompute $x$.");

        var context = projector.project(state, PersonalizationPlan.complete(List.of()), true, "en-US");
        assertThat(context.activeGoal().exam().hasImage()).isTrue();
        assertThat(context.activeGoal().exam().missingRequiredImage()).isFalse();
        assertThat(context.activeGoal().exam().taskContent()).isEqualTo("Compute \\(x\\).");
        assertThat(context.goalVisualization().goalId()).isEqualTo(context.activeGoal().goalId());
        assertThat(context.goalVisualization().altText()).isEqualTo("The lake");
        assertThat(context.goalVisualization().imageUrl()).isEqualTo("https://skillpilot.test/ai-assets/abi/2026_1/image2.en.png");
        assertThat(context.nextAllowedTools()).contains("render_skillpilot_goal_visualization");
        assertThat(context.instruction()).contains("Do not repeat the figure");
        assertThat(new ObjectMapper().writeValueAsString(context))
                .doesNotContain("NICHT IM KONTEXT", "passingPoints", ".de.png");

        var disabled = projector.project(state, PersonalizationPlan.complete(List.of()), false, "de");
        assertThat(disabled.goalVisualization()).isNull();
        assertThat(disabled.nextAllowedTools()).doesNotContain("render_skillpilot_goal_visualization");
        assertThat(disabled.activeGoal().exam().taskContent())
                .isEqualTo("![Der See](https://skillpilot.test/ai-assets/abi/2026_1/image2.de.png)\n\nBerechne \\(x\\).");
    }

    @Test
    void examRendererNeverMovesInlineOrMultipleFiguresOrApprovesAnUnreleasedPath() {
        var projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"), "https://skillpilot.test");
        var state = imageExamState();
        var exam = state.activeGoal().examData();
        String figure = "![See](/assets/abi/2026_1/image2.de.png)";
        for (String content : List.of("Teil 1\n" + figure, figure + " neben Text", figure + "\nTeil 2\n" + figure)) {
            exam.setTaskContent(content);
            var context = projectGerman(projector, state);
            assertThat(context.goalVisualization()).isNull();
            assertThat(context.activeGoal().exam().taskContent())
                    .isEqualTo(content.replace("/assets/", "https://skillpilot.test/ai-assets/"));
        }
        exam.setTaskContent(figure + "\nTeil 2\n![nicht freigegeben](/private/image.png)");
        var missing = projectGerman(projector, state);
        assertThat(missing.goalVisualization()).isNull();
        assertThat(missing.activeGoal().exam().missingRequiredImage()).isTrue();
        assertThat(missing.activeGoal().exam().taskContent()).doesNotContain("/private/");
    }

    @Test
    void imageExamPreservesEveryLocalizedTaskFigureAtItsAuthoredPosition() throws Exception {
        var projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"), "https://skillpilot.test");
        var state = imageExamState();
        var exam = state.activeGoal().examData();
        exam.setTaskContent("Aufgabe $x$.\n\n![Grafik 1](/assets/abi/2026_1/image1.de.png)\n\n"
                + "Aufgabe 2.\n\n![Grafik 2](/assets/abi/2026_1/image2.de.png)");
        exam.setTaskContentEn("Task $x$.\n\n![Figure 1](/assets/abi/2026_1/image1.en.png)\n\n"
                + "Task 2.\n\n![Figure 2](/assets/abi/2026_1/image2.en.png)");

        var context = projector.project(state, PersonalizationPlan.complete(List.of()), false, "en-US");

        assertThat(context.activeGoal().exam().hasImage()).isTrue();
        assertThat(context.activeGoal().exam().missingRequiredImage()).isFalse();
        assertThat(context.activeGoal().exam().taskContent()).isEqualTo("Task \\(x\\).\n\n"
                + "![Figure 1](https://skillpilot.test/ai-assets/abi/2026_1/image1.en.png)\n\n"
                + "Task 2.\n\n![Figure 2](https://skillpilot.test/ai-assets/abi/2026_1/image2.en.png)");
        assertThat(context.instruction())
                .contains("in chat in their supplied positions and order")
                .contains("otherwise as a faithful translation")
                .contains(ExamAttemptGuidance.EN);
        assertThat(new ObjectMapper().writeValueAsString(context))
                .doesNotContain("NICHT IM KONTEXT", "passingPoints", "taskDe", ".de.png");
    }

    @Test
    void memoryModeOffersLocalizedInChatPracticeAndSeparateStrictRecallWithoutExposingReviewTool() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");
        UnifiedLearnerStateResponse state = memoryModeState();

        OpenAiDeCoachContext german = projector.project(
                state,
                PersonalizationPlan.complete(List.of()),
                true,
                "de");
        OpenAiDeCoachContext english = projector.project(
                state,
                PersonalizationPlan.complete(List.of()),
                true,
                "en-GB");

        assertThat(german.options())
                .extracting(
                        OpenAiDeCoachContext.Option::label,
                        OpenAiDeCoachContext.Option::description,
                        OpenAiDeCoachContext.Option::action)
                .containsExactly(
                        org.assertj.core.groups.Tuple.tuple(
                                "Karteikarten lernen",
                                "Lerne fällige Karteikarten direkt hier im Chat, Karte für Karte.",
                                OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE),
                        org.assertj.core.groups.Tuple.tuple(
                                "Mit Lerncoach prüfen",
                                "Harte Abfrage ohne Hilfestellung.",
                                "startVerifiedRecall"));
        assertThat(english.options())
                .extracting(
                        OpenAiDeCoachContext.Option::label,
                        OpenAiDeCoachContext.Option::description,
                        OpenAiDeCoachContext.Option::action)
                .containsExactly(
                        org.assertj.core.groups.Tuple.tuple(
                                "Learn with flashcards",
                                "Learn due flashcards directly here in the chat, one card at a time.",
                                OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE),
                        org.assertj.core.groups.Tuple.tuple(
                                "Check with the learning coach",
                                "Strict recall without hints.",
                                "startVerifiedRecall"));
        assertThat(german.nextAllowedTools())
                .contains(
                        OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE,
                        OpenAiDeV1McpContractAdapter.START_RECALL)
                .doesNotContain(OpenAiDeV1McpContractAdapter.REVIEW_MEMORY_PRACTICE_CARD);
        assertThat(english.nextAllowedTools())
                .contains(
                        OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE,
                        OpenAiDeV1McpContractAdapter.START_RECALL)
                .doesNotContain(OpenAiDeV1McpContractAdapter.REVIEW_MEMORY_PRACTICE_CARD);
        assertThat(german.instruction()).doesNotContain(OpenAiDeV1McpContractAdapter.SET_MASTERY);
        assertThat(english.instruction()).doesNotContain(OpenAiDeV1McpContractAdapter.SET_MASTERY);
        assertThat(german.instruction())
                .contains(
                        "Während Rückmeldung, Rückfragen oder einer Pause biete keinen neuen Lernmodus an",
                        "„Dein aktives Lernziel: Lernkarten – Funktionen und Gleichungen“",
                        "bestätigt das Karteikartenlernen",
                        OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE,
                        "unmittelbar als nächste Aktion",
                        "Vermute niemals",
                        "tatsächlich fehlgeschlagenen Aufruf",
                        "Behaupte weder Zielabschluss noch Beherrschung",
                        "activeGoal.cockpitUrl",
                        "harte Abrufprüfung")
                .doesNotContain("SRS-Kartendrill");
        assertThat(english.instruction())
                .contains(
                        "During feedback, follow-up questions or a pause, offer no new learning mode",
                        "“Your active learning goal: Lernkarten – Funktionen und Gleichungen”",
                        "confirms normal flashcard learning",
                        OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE,
                        "immediate next action",
                        "Never infer",
                        "actually returns an error",
                        "Never claim goal completion or mastery",
                        "activeGoal.cockpitUrl",
                        "start strict recall")
                .doesNotContain("SRS card drill");
    }

    @Test
    void activeAutopilotSuccessorSuppressesCompetingGoalSelectionSignals() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");
        FrontierGoal successor = contentGoal(
                "successor-goal",
                "Zwischen Tabelle, Graph und Term wechseln");
        FrontierGoal alternativeOne = contentGoal(
                "alternative-one",
                "Geometrische Beziehungen begründet anwenden");
        FrontierGoal alternativeTwo = contentGoal(
                "alternative-two",
                "Zinssatz tabellarisch bestimmen");

        UnifiedLearnerStateResponse state = goalState(
                "teachActiveGoal",
                successor,
                List.of(successor, alternativeOne, alternativeTwo),
                List.of(successor));
        OpenAiDeCoachContext context = projectGerman(projector, state);
        OpenAiDeCoachContext english = projector.project(
                state,
                PersonalizationPlan.complete(List.of()),
                true,
                "en");

        assertThat(context.activeGoal().goalId()).isEqualTo(successor.id());
        assertThat(context.options()).isEmpty();
        assertThat(context.frontier()).isEmpty();
        assertThat(context.nextAllowedTools())
                .doesNotContain(
                        OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                        OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL);
        assertThat(context.instruction())
                .contains(
                        "„Dein aktives Lernziel: Zwischen Tabelle, Graph und Term wechseln“",
                        "wenn keine Abschlussfrage zum bisherigen Inhalt offen ist",
                        "weitergehen möchte",
                        "Biete keine anderen Lernziele an",
                        "ohne separate Abschlusszustimmung")
                .doesNotContain(alternativeOne.title(), alternativeTwo.title());
        assertThat(english.frontier()).isEmpty();
        assertThat(english.nextAllowedTools())
                .doesNotContain(
                        OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                        OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL);
        assertThat(english.instruction())
                .contains(
                        "“Your active learning goal: Zwischen Tabelle, Graph und Term wechseln”",
                        "already been selected by SkillPilot",
                        "only when no earlier task or goal closure is pending",
                        "learner wants to continue",
                        "Do not offer other learning goals",
                        "without separate closure consent")
                .doesNotContain(alternativeOne.title(), alternativeTwo.title());
    }

    @Test
    void preparationExplainsACourseGoalWithoutAddingItToTheChatGptOffer() throws Exception {
        var projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"), "https://skillpilot.test");
        var purpose = new FrontierGoal.PreparationTarget("Extremstellen begründen", "Justify extrema");
        var prep = contentGoal("prep", "Ableitungen untersuchen")
                .withEnglishText("Investigate derivatives", "Compare slopes.")
                .withPreparationTarget(purpose);
        var other = contentGoal("other", "Flächen bestimmen").withEnglishText("Find areas", "Find areas.");
        var options = List.of(prep, other);
        var open = goalState("setActiveGoal", null, options, options);
        var active = goalState("teachActiveGoal", prep, options, List.of());
        for (String language : List.of("de", "en-US")) {
            String title = "de".equals(language) ? purpose.title() : purpose.titleEn();
            String foreign = "de".equals(language) ? purpose.titleEn() : purpose.title();
            var offer = projector.project(open, PersonalizationPlan.complete(List.of()), true, language);
            assertThat(offer.options()).extracting(OpenAiDeCoachContext.Option::id)
                    .containsExactly(prep.id(), other.id());
            assertThat(offer.frontier()).extracting(OpenAiDeCoachContext.Goal::goalId)
                    .containsExactly(prep.id(), other.id());
            assertThat(offer.options().getFirst().goalIds()).containsExactly(prep.id());
            assertThat(offer.options().getFirst().description()).containsOnlyOnce(title);
            assertThat(offer.frontier().getFirst().description()).containsOnlyOnce(title);
            assertThat(offer.frontier().getLast().description()).doesNotContain(title);
            assertThat(new ObjectMapper().writeValueAsString(offer)).doesNotContain("preparationTarget", foreign);
            var started = projector.project(active, PersonalizationPlan.complete(List.of()), true, language);
            assertThat(started.frontier()).isEmpty();
            assertThat(started.activeGoal().goalId()).isEqualTo(prep.id());
            assertThat(started.activeGoal().description()).containsOnlyOnce(title).doesNotContain(foreign);
        }
    }

    @Test
    void openGoalSelectionKeepsItsPublishedCandidatesVisible() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");
        FrontierGoal first = contentGoal("first-goal", "Lineare Funktionen untersuchen");
        FrontierGoal second = contentGoal("second-goal", "Bruchgleichungen lösen");

        OpenAiDeCoachContext context = projectGerman(
                projector,
                goalState(
                        "setActiveGoal",
                        null,
                        List.of(first, second),
                        List.of(first, second)));

        assertThat(context.activeGoal()).isNull();
        assertThat(context.options())
                .extracting(OpenAiDeCoachContext.Option::id)
                .containsExactly(first.id(), second.id());
        assertThat(context.frontier())
                .extracting(OpenAiDeCoachContext.Goal::goalId)
                .containsExactly(first.id(), second.id());
        assertThat(context.nextAllowedTools())
                .contains(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL)
                .doesNotContain(OpenAiDeV1McpContractAdapter.GET_NAVIGATION);
        assertThat(context.curriculumCatalog()).isNull();
    }

    @Test
    void curriculumCatalogBindsWebGuiFacetsOneToOneWithoutChangingOptions() {
        OpenAiDeCoachContextProjector projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"),
                "https://skillpilot.test");
        LandscapeSummary canonicalSchool = curriculum(
                OpenAiDeCurriculumOptionFacets.CANONICAL_GYMNASIUM_ROOT_ID,
                "Gymnasium (DE)",
                "Other",
                false,
                false);
        LandscapeSummary university = curriculum(
                "university-red",
                "Bachelor Mathematik (TUM)",
                "Other",
                false,
                false);
        LandscapeSummary language = curriculum(
                "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0",
                "Sprache (CEFR)",
                "CEFR",
                false,
                false);
        LandscapeSummary compatibilitySchool = curriculum(
                "compatibility-red",
                "Realschule (Legacy)",
                "Realschule",
                true,
                false);

        OpenAiDeCoachContext context = projectGerman(
                projector,
                curriculumSelectionState(List.of(
                        canonicalSchool,
                        university,
                        language,
                        compatibilitySchool)));

        assertThat(context.requiredAction()).isEqualTo("setCurriculum");
        assertThat(context.options())
                .extracting(OpenAiDeCoachContext.Option::id)
                .containsExactly(
                        canonicalSchool.getCurriculumId(),
                        university.getCurriculumId(),
                        language.getCurriculumId(),
                        compatibilitySchool.getCurriculumId());
        assertThat(context.curriculumCatalog().schemaVersion()).isEqualTo(1);
        assertThat(context.curriculumCatalog().entries())
                .extracting(
                        OpenAiDeCoachContext.CurriculumCatalogEntry::optionId,
                        OpenAiDeCoachContext.CurriculumCatalogEntry::category,
                        OpenAiDeCoachContext.CurriculumCatalogEntry::qualityStatus,
                        OpenAiDeCoachContext.CurriculumCatalogEntry::sortRank)
                .containsExactly(
                        org.assertj.core.groups.Tuple.tuple(
                                canonicalSchool.getCurriculumId(), "SCHOOL", "green", 0),
                        org.assertj.core.groups.Tuple.tuple(
                                university.getCurriculumId(), "UNI", "red", 1),
                        org.assertj.core.groups.Tuple.tuple(
                                language.getCurriculumId(), "OTHER", "orange", 1),
                        org.assertj.core.groups.Tuple.tuple(
                                compatibilitySchool.getCurriculumId(), "SCHOOL", "red", 2));
        assertThat(context.curriculumCatalog().entries())
                .extracting(OpenAiDeCoachContext.CurriculumCatalogEntry::optionId)
                .containsExactlyElementsOf(context.options().stream()
                        .map(OpenAiDeCoachContext.Option::id)
                        .toList());

        var optionsJson = new ObjectMapper().valueToTree(context.options());
        assertThat(optionsJson.toString())
                .doesNotContain("curriculumCatalog", "category", "qualityStatus", "sortRank");
    }

    private static OpenAiDeCoachContext projectGerman(
            OpenAiDeCoachContextProjector projector,
            UnifiedLearnerStateResponse state) {
        return projector.project(
                state,
                PersonalizationPlan.complete(List.of()),
                true,
                "de");
    }

    /** The whole lesson text comes with the active goal; at a choice of many goals it would fill the context. */
    @Test
    void aGoalOnOfferCarriesItsLeadSentenceInsteadOfTheWholeLessonText() {
        var projector = new OpenAiDeCoachContextProjector(
                new CoachStateProjection("https://skillpilot.test"), "https://skillpilot.test", SERVER_BUILD);
        String lead = "Die lernende Person kann eine Matrix in ihre Singulärwerte zerlegen.";
        var lesson = new FrontierGoal("long", "Zerlegung", lead + " Ein Beispiel zeigt den Weg.".repeat(200), "atomic",
                "tutor", "curricularAtomic", "frontier", List.of(), List.of(), null, null, null, null);

        assertThat(projector.frontierGoals(List.of(lesson))).extracting(OpenAiDeCoachContext.Goal::description)
                .containsExactly(lead);
    }

    private static FrontierGoal contentGoal(String goalId, String title) {
        return new FrontierGoal(
                goalId,
                title,
                "Bearbeite dieses Lernziel dialogisch.",
                "atomic",
                "tutor",
                "curricularAtomic",
                "frontier",
                List.of(),
                List.of(),
                null,
                null,
                null,
                null);
    }

    private static LandscapeSummary curriculum(
            String curriculumId,
            String title,
            String type,
            boolean compatibilityOnly,
            boolean legacyHiddenByDefault) {
        return new LandscapeSummary(
                curriculumId,
                title,
                "Beschreibung " + title,
                "DE",
                "",
                type,
                title,
                "de",
                List.of(),
                compatibilityOnly,
                legacyHiddenByDefault);
    }

    private static UnifiedLearnerStateResponse curriculumSelectionState(
            List<LandscapeSummary> curriculumOptions) {
        LearnerGoals goals = new LearnerGoals(
                List.of(),
                0,
                0,
                new GoalStats(0, 0),
                new GoalStats(0, 0),
                false);
        return new UnifiedLearnerStateResponse(
                "SECRET-LEARNER-ID",
                null,
                List.of(),
                goals,
                List.of("setCurriculum"),
                List.of(),
                Set.of(),
                "setup",
                null,
                new StateMachineInfo(
                        "SETUP",
                        "setCurriculum",
                        List.of(),
                        curriculumOptions,
                        null));
    }

    private static UnifiedLearnerStateResponse goalState(
            String requiredAction,
            FrontierGoal activeGoal,
            List<FrontierGoal> frontier,
            List<FrontierGoal> goalOptions) {
        LandscapeSummary curriculum = new LandscapeSummary(
                "curriculum-public-id",
                "Mathematik",
                "",
                "DE",
                "",
                "school",
                "Mathematik",
                "de",
                List.of());
        LearnerGoals goals = new LearnerGoals(
                frontier,
                3,
                10,
                new GoalStats(3, 10),
                new GoalStats(2, 5),
                false);
        return new UnifiedLearnerStateResponse(
                "SECRET-LEARNER-ID",
                curriculum,
                frontier,
                goals,
                List.of(requiredAction),
                List.of(),
                Set.of(),
                activeGoal == null ? "frontier" : "learning",
                activeGoal,
                new StateMachineInfo(
                        activeGoal == null ? "FRONTIER" : "TEACHING",
                        requiredAction,
                        goalOptions,
                        List.of(),
                        activeGoal));
    }

    private static UnifiedLearnerStateResponse memoryModeState() {
        FrontierGoal active = new FrontierGoal(
                "memory-public-id",
                "Lernkarten – Funktionen und Gleichungen",
                "Rufe wichtige Formeln sicher ab.",
                "atomic",
                "memory",
                "frontier",
                List.of("memorization", "srs-deck:deck-1"),
                List.of(),
                null,
                null,
                null,
                null);
        LandscapeSummary curriculum = new LandscapeSummary(
                "curriculum-public-id",
                "Mathematik",
                "",
                "DE",
                "",
                "school",
                "Mathematik",
                "de",
                List.of());
        LearnerGoals goals = new LearnerGoals(
                List.of(active),
                0,
                1,
                new GoalStats(0, 1),
                new GoalStats(0, 1),
                false);
        List<LearningModeOption> modes = List.of(
                new LearningModeOption(
                        "practice",
                        "Im Cockpit üben",
                        "Mit dem SRS-Kartendrill.",
                        "openCockpitPractice",
                        "cockpit",
                        active.id()),
                new LearningModeOption(
                        "verify",
                        "Mit Lerncoach prüfen",
                        "Harte Abfrage ohne Hilfestellung.",
                        "startVerifiedRecall",
                        "gpt",
                        active.id()));
        return new UnifiedLearnerStateResponse(
                "SECRET-LEARNER-ID",
                curriculum,
                List.of(active),
                goals,
                List.of("chooseMemoryMode"),
                List.of(),
                Set.of(),
                "learning",
                active,
                new StateMachineInfo(
                        "MEMORY_MODE",
                        "chooseMemoryMode",
                        List.of(),
                        List.of(),
                        active,
                        modes));
    }

    private static UnifiedLearnerStateResponse imageExamState() {
        ExamData exam = new ExamData();
        exam.setReviewStatus("released");
        exam.setTaskContent("IMAGE_PATH: /private/exam-image.png\n\nSichtbare Aufgabe mit Abbildung");
        exam.setSolutionContent("NICHT IM KONTEXT");
        ExamData.Scoring scoring = new ExamData.Scoring();
        scoring.setMaxPoints(4);
        scoring.setPassingPoints(2);
        ExamData.Step step = new ExamData.Step();
        step.setId("image-task");
        step.setPoints(4);
        step.setDescription("Aufgabe fachlich korrekt bearbeiten.");
        scoring.setSteps(List.of(step));
        exam.setScoring(scoring);
        FrontierGoal active = new FrontierGoal(
                "exam-public-id",
                "Prüfungsaufgabe mit Abbildung",
                "Bearbeite die Aufgabe selbstständig.",
                "atomic",
                "exam",
                "frontier",
                List.of(),
                List.of(),
                null,
                null,
                null,
                exam);
        LandscapeSummary curriculum = new LandscapeSummary(
                "curriculum-public-id",
                "Mathematik Oberstufe Hessen",
                "",
                "DE",
                "HE",
                "school",
                "Mathematik",
                "de",
                List.of());
        LearnerGoals goals = new LearnerGoals(
                List.of(active),
                0,
                1,
                new GoalStats(0, 1),
                new GoalStats(0, 1),
                false);
        return new UnifiedLearnerStateResponse(
                "SECRET-LEARNER-ID",
                curriculum,
                List.of(active),
                goals,
                List.of("teachActiveGoal"),
                List.of(),
                Set.of(new CopySource("SECRET-COPY-SOURCE", Instant.parse("2026-07-22T00:00:00Z"))),
                "learning",
                active,
                new StateMachineInfo("TEACHING", "teachActiveGoal", List.of(), List.of(), active));
    }

    private static UnifiedLearnerStateResponse motivationState(
            String semanticKind,
            List<String> tags,
            String requiredAction) {
        return motivationState(
                "Warum Mathematik? – Denken, Muster & Zukunft",
                "Ein Überblick über Möglichkeiten von Analysis bis Stochastik.",
                semanticKind,
                tags,
                requiredAction);
    }

    private static OrientationOutlook motivationOutlook(boolean english) {
        return new OrientationOutlook(
                "motivation-public-id",
                List.of(
                        new OrientationOutlook.Path(
                                "change-and-models",
                                english ? "Change, growth and models" : "Veränderung, Wachstum und Modelle",
                                english
                                        ? "Understand and model change."
                                        : "Veränderungen verstehen und modellieren.",
                                List.of(english ? "Climate and growth" : "Klima und Wachstum"),
                                List.of(
                                        new OrientationOutlook.GoalReference(
                                                "rate-goal",
                                                english ? "Interpret rates of change" : "Änderungsraten deuten"),
                                        new OrientationOutlook.GoalReference(
                                                "integral-goal",
                                                english
                                                        ? "Understand integrals as accumulations"
                                                        : "Integrale als Bestände verstehen")),
                                List.of("rate-goal", "integral-goal")),
                        new OrientationOutlook.Path(
                                "data-and-decisions",
                                english
                                        ? "Data, chance and evidence-based decisions"
                                        : "Daten, Zufall und begründete Entscheidungen",
                                english
                                        ? "Assess evidence and uncertainty."
                                        : "Evidenz und Unsicherheit beurteilen.",
                                List.of(english ? "Medical studies" : "Medizinische Studien"),
                                List.of(new OrientationOutlook.GoalReference(
                                        "test-goal",
                                        english ? "Assess hypothesis tests" : "Hypothesentests beurteilen")),
                                List.of("test-goal"))));
    }

    private static UnifiedLearnerStateResponse motivationState(
            String title,
            String description,
            String semanticKind,
            List<String> tags,
            String requiredAction) {
        FrontierGoal active = new FrontierGoal(
                "motivation-public-id",
                title,
                description,
                "atomic",
                null,
                semanticKind,
                "Orientation required",
                tags,
                List.of(),
                null,
                null,
                null,
                null);
        LandscapeSummary curriculum = new LandscapeSummary(
                "curriculum-public-id",
                "Mathematik",
                "",
                "DE",
                "",
                "school",
                "Mathematik",
                "de",
                List.of());
        LearnerGoals goals = new LearnerGoals(
                List.of(active),
                0,
                1,
                new GoalStats(0, 1),
                new GoalStats(0, 1),
                false);
        return new UnifiedLearnerStateResponse(
                "SECRET-LEARNER-ID",
                curriculum,
                List.of(active),
                goals,
                List.of("setMastery"),
                List.of(),
                Set.of(),
                "learning",
                active,
                new StateMachineInfo("TEACHING", requiredAction, List.of(active), List.of(), active));
    }

    private static UnifiedLearnerStateResponse goalVisualizationState(
            String goalType,
            GoalSourceLink image) {
        FrontierGoal active = new FrontierGoal(
                "goal-with-image",
                "Energie erhalten",
                "Die lernende Person kann Energieerhaltung erklären.",
                goalType,
                null,
                "frontier",
                List.of(),
                List.of(image),
                null,
                null,
                null,
                null);
        LandscapeSummary curriculum = new LandscapeSummary(
                "curriculum-public-id",
                "Physik",
                "",
                "DE",
                "",
                "school",
                "Physik",
                "de",
                List.of());
        LearnerGoals goals = new LearnerGoals(
                List.of(active),
                0,
                1,
                new GoalStats(0, 1),
                new GoalStats(0, 1),
                false);
        return new UnifiedLearnerStateResponse(
                "SECRET-LEARNER-ID",
                curriculum,
                List.of(active),
                goals,
                List.of("teachActiveGoal"),
                List.of(),
                Set.of(),
                "learning",
                active,
                new StateMachineInfo("TEACHING", "teachActiveGoal", List.of(), List.of(), active));
    }
}
