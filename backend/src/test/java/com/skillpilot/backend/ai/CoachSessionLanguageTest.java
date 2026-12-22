package com.skillpilot.backend.ai;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.api.LearnerGoals;
import com.skillpilot.backend.api.SessionLanguage;
import com.skillpilot.backend.api.StateMachineInfo;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.service.UnitLearningMaterialService;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/** The coach gets the authored text of the session language (Product Owner, 30 November 2026). */
class CoachSessionLanguageTest {

    private final CoachStateProjection projection = new CoachStateProjection("https://skillpilot.test/");

    @Test
    void anEnglishSessionGetsTheAuthoredEnglishGoalTextLinksAndTask() {
        UnifiedLearnerStateResponse projected = projection.project(state(bilingualExam(), bilingualGoal()), "en");

        FrontierGoal active = projected.activeGoal();
        assertThat(active.title()).isEqualTo("Find roots");
        assertThat(active.description()).isEqualTo("The learner can find the roots of \\(f\\).");
        assertThat(active.examData().getTaskContent()).isEqualTo("Find the roots of \\(f(x)=x^2-4\\).");
        assertThat(active.examData().getTaskContentEn()).isNull();
        GoalSourceLink image = active.resourceLinks().get(1);
        assertThat(image.title()).isEqualTo("Figure: roots");
        assertThat(image.altText()).isEqualTo("Parabola with two roots");
        assertThat(image.url()).isEqualTo("/assets/goal-visualizations/mathematik/exam/exam.en.png");
        GoalSourceLink lecture = active.resourceLinks().get(0);
        assertThat(lecture.title()).isEqualTo("Lecture 1");
        assertThat(lecture.description()).isEqualTo("Roots and factors");
        // A web page keeps its address in every language; only an image has an English file.
        assertThat(lecture.url()).isEqualTo("https://example.org/lecture-1");

        assertThat(projected.frontier()).singleElement().satisfies(goal -> {
            assertThat(goal.title()).isEqualTo("Factor a quadratic");
            assertThat(goal.description()).isEqualTo("The learner can factor \\(x^2-4\\).");
        });
        assertThat(projected.goals().planned()).extracting(FrontierGoal::title)
                .containsExactly("Find roots", "Factor a quadratic");
        assertThat(projection.projectNavigationGoals(List.of(bilingualGoal()), "en"))
                .extracting(FrontierGoal::title).containsExactly("Factor a quadratic");
    }

    @Test
    void anEnglishImageWithoutItsOwnApprovalNeverInheritsTheMainImagesApproval() {
        GoalSourceLink approvedEnglish = new GoalSourceLink("goal-visualization", "Abbildung",
                "/assets/goal-visualizations/mathematik/g/g.png", "image", "SkillPilot", List.of(), null, "de", null,
                "g", "primary", "Bild", "approved", "Figure", null, "Image",
                "/assets/goal-visualizations/mathematik/g/g.en.png", "approved");
        assertThat(approvedEnglish.inLanguage("en").url()).endsWith("g.en.png");
        assertThat(approvedEnglish.inLanguage("en").reviewStatus()).isEqualTo("approved");
        assertThat(approvedEnglish.inLanguage("de").url()).endsWith("g.png");

        for (String englishStatus : new String[] {null, "review_candidate", "rejected"}) {
            GoalSourceLink english = new GoalSourceLink("goal-visualization", "Abbildung",
                    "/assets/goal-visualizations/mathematik/g/g.png", "image", "SkillPilot", List.of(), null, "de",
                    null, "g", "primary", "Bild", "approved", "Figure", null, "Image",
                    "/assets/goal-visualizations/mathematik/g/g.en.png", englishStatus);
            GoalSourceLink shown = english.inLanguage("en");
            // The English session keeps the approved main file and its status, with English text.
            assertThat(shown.url()).as("status %s", englishStatus).endsWith("/g.png");
            assertThat(shown.reviewStatus()).isEqualTo("approved");
            assertThat(shown.title()).isEqualTo("Figure");
            assertThat(shown.altText()).isEqualTo("Image");
        }
    }

    @Test
    void aGermanSessionGetsTheMainFieldsAndOnlyTheGermanTask() {
        UnifiedLearnerStateResponse projected = projection.project(state(bilingualExam(), bilingualGoal()), "de");

        FrontierGoal active = projected.activeGoal();
        assertThat(active.title()).isEqualTo("Nullstellen bestimmen");
        assertThat(active.description()).isEqualTo("Die lernende Person kann die Nullstellen von \\(f\\) bestimmen.");
        assertThat(active.examData().getTaskContent()).isEqualTo("Bestimme die Nullstellen von \\(f(x)=x^2-4\\).");
        assertThat(active.examData().getTaskContentEn()).isNull();
        assertThat(active.resourceLinks().get(1).url()).isEqualTo("/assets/goal-visualizations/mathematik/exam/exam.png");
        assertThat(active.resourceLinks().get(1).altText()).isEqualTo("Parabel mit zwei Nullstellen");
        assertThat(projected.frontier()).extracting(FrontierGoal::title).containsExactly("Quadratischen Term faktorisieren");
    }

    @Test
    void anEnglishSessionFallsBackToTheMainFieldWhereNoEnglishIsAuthored() {
        FrontierGoal germanOnly = goal("g-de", "Nur deutsch", "Die lernende Person kann etwas.", null, null, null);
        UnifiedLearnerStateResponse projected = projection.project(state(germanOnlyExam(), germanOnly), "en");

        assertThat(projected.activeGoal().title()).isEqualTo("Prüfung ohne Übersetzung");
        assertThat(projected.activeGoal().examData().getTaskContent()).isEqualTo("Nur auf Deutsch.");
        assertThat(projected.frontier()).singleElement().satisfies(goal -> {
            assertThat(goal.title()).isEqualTo("Nur deutsch");
            assertThat(goal.description()).isEqualTo("Die lernende Person kann etwas.");
        });
        // An English text of blanks counts as absent.
        assertThat(SessionLanguage.authoredText("en", "Haupttext", "  ")).isEqualTo("Haupttext");
    }

    @Test
    void anEnglishAuthoredCourseReadsTheSameInBothSessions() {
        // Today's Linear Algebra course: English in the main fields and no English fields.
        FrontierGoal course = goal("la-1", "Solve $Ax=b$ by elimination",
                "The learner can solve $Ax = b$ by elimination.", null, null, List.of(
                        new GoalSourceLink("concept", "Lecture 2", "https://ocw.mit.edu/lecture-2", "webpage",
                                "MIT OpenCourseWare", List.of("0:00"), "Elimination", "en", "CC BY-NC-SA 4.0",
                                null, null, null, null)));
        UnifiedLearnerStateResponse german = projection.project(state(course, course), "de");
        UnifiedLearnerStateResponse english = projection.project(state(course, course), "en");

        assertThat(english.activeGoal()).isEqualTo(german.activeGoal());
        assertThat(english.activeGoal().title()).isEqualTo("Solve \\(Ax=b\\) by elimination");
        assertThat(english.goals().planned()).isEqualTo(german.goals().planned());
    }

    @Test
    void withoutASessionLanguageTheProjectionKeepsMainFieldsAndBothTaskLanguages() {
        // The Gemini lane projects without a language and keeps its own exam rendering.
        UnifiedLearnerStateResponse projected = projection.project(state(bilingualExam(), bilingualGoal()));

        assertThat(projected.activeGoal().title()).isEqualTo("Nullstellen bestimmen");
        assertThat(projected.activeGoal().examData().getTaskContent()).startsWith("Bestimme");
        assertThat(projected.activeGoal().examData().getTaskContentEn()).startsWith("Find the roots");
    }

    @Test
    void theEnglishTextNeverReachesTheJsonOfTheLearnerApi() throws Exception {
        String json = new ObjectMapper().writeValueAsString(bilingualGoal());
        assertThat(json).doesNotContain("titleEn", "descriptionEn", "Factor a quadratic");
        String plainLink = new ObjectMapper().writeValueAsString(new GoalSourceLink("concept", "Titel",
                "https://example.org", "webpage", null, null, null, null, null, null, null, null, null));
        assertThat(plainLink).doesNotContain("titleEn", "urlEn", "altTextEn", "descriptionEn");
    }

    @Test
    void theRubricStepTextFollowsTheSessionLanguage() {
        CoachToolFacade.ExamScoring scoring = new CoachToolFacade.ExamScoring(4, 3, List.of(
                new CoachToolFacade.ExamScoringStep("a", 2, "Ansatz aufstellen", "Set up the equation"),
                new CoachToolFacade.ExamScoringStep("b", 2, "Lösungen angeben")));

        assertThat(scoring.inLanguage("en").steps()).extracting(CoachToolFacade.ExamScoringStep::description)
                .containsExactly("Set up the equation", "Lösungen angeben");
        assertThat(scoring.inLanguage("de").steps()).extracting(CoachToolFacade.ExamScoringStep::description)
                .containsExactly("Ansatz aufstellen", "Lösungen angeben");
        assertThat(scoring.inLanguage("en").steps()).extracting(CoachToolFacade.ExamScoringStep::descriptionEn)
                .containsOnlyNulls();
    }

    @Test
    void aRubricStepKeepsItsEnglishTextInTheBoundRubricRevision() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        ExamData withEnglish = mapper.readValue(examJson("Set up the equation"), ExamData.class);
        ExamData otherEnglish = mapper.readValue(examJson("Write the equation"), ExamData.class);

        ExamData.Step step = withEnglish.getScoring().getSteps().getFirst();
        assertThat(step.getDescription()).isEqualTo("Ansatz aufstellen");
        assertThat(step.descriptionEn()).isEqualTo("Set up the equation");
        assertThat(step.additionalReviewFields()).containsKey("descriptionEn");
        // A changed English rubric text is a changed rubric.
        assertThat(AssessmentMaterialRevision.of(withEnglish).rubricRevision())
                .isNotEqualTo(AssessmentMaterialRevision.of(otherEnglish).rubricRevision());
        // The German main field stays what the revision compares against the released evaluation.
        assertThat(AssessmentMaterialRevision.of(withEnglish).taskRevision())
                .isEqualTo(AssessmentMaterialRevision.of(otherEnglish).taskRevision());
    }

    @Test
    void onlyTheGoalBeingTaughtCarriesItsLessonInTheSessionLanguage(@TempDir Path repository) throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        mapper.writeValue(repository.resolve("lessons.json").toFile(), Map.of("schemaVersion", 1, "landscapeId", "math",
                "lessons", List.of(
                        Map.of("goalId", "factor", "de", "Suche $a$ und $b$.", "en", "Look for $a$ and $b$."),
                        Map.of("goalId", "exam", "de", "Keine Hilfe", "en", "No help"))));
        mapper.writeValue(repository.resolve("unit-learning-materials.json").toFile(),
                Map.of("schemaVersion", 1, "materials", List.of(), "goalLessons", List.of("lessons.json")));
        var teaching = new CoachStateProjection("https://skillpilot.test/",
                UnitLearningMaterialService.fromRepository(repository, mapper));

        UnifiedLearnerStateResponse english = teaching.project(state(bilingualGoal(), bilingualGoal()), "en");
        assertThat(english.activeGoal().description())
                .isEqualTo("The learner can factor \\(x^2-4\\).\n\nLook for \\(a\\) and \\(b\\).");
        assertThat(english.stateMachine().activeGoal().description()).isEqualTo(english.activeGoal().description());
        assertThat(english.frontier().getFirst().description()).isEqualTo("The learner can factor \\(x^2-4\\).");
        assertThat(teaching.project(state(bilingualGoal(), bilingualGoal()), "de").activeGoal().description())
                .endsWith("faktorisieren.\n\nSuche \\(a\\) und \\(b\\).");
        // An assessment never gets a lesson, even if a file names one.
        assertThat(teaching.project(state(bilingualExam(), bilingualGoal()), "de").activeGoal().description())
                .doesNotContain("Keine Hilfe");
    }

    private static String examJson(String englishStep) {
        return """
                {"taskContent": "Bestimme $x$.", "solutionContent": "$x = 2$",
                 "scoring": {"maxPoints": 2, "passingPoints": 1, "steps": [
                   {"id": "a", "points": 2, "description": "Ansatz aufstellen", "descriptionEn": "%s"}]}}
                """.formatted(englishStep);
    }

    private static UnifiedLearnerStateResponse state(FrontierGoal active, FrontierGoal frontier) {
        return new UnifiedLearnerStateResponse(
                "permanent-id",
                null,
                List.of(frontier),
                new LearnerGoals(List.of(active, frontier), 0, 2, null, null, false),
                List.of("teachActiveGoal"),
                List.of(),
                Set.of(),
                "learning",
                active,
                new StateMachineInfo("ACTIVE", "teachActiveGoal", List.of(frontier), List.of(), active, List.of()));
    }

    private static FrontierGoal goal(String id, String title, String description, String titleEn,
            String descriptionEn, List<GoalSourceLink> links) {
        return new FrontierGoal(id, title, description, "atomic", "tutor", null, "frontier", List.of(),
                links == null ? List.of() : links, null, null, null, null, false)
                .withEnglishText(titleEn, descriptionEn);
    }

    private static FrontierGoal bilingualGoal() {
        return goal("factor", "Quadratischen Term faktorisieren", "Die lernende Person kann $x^2-4$ faktorisieren.",
                "Factor a quadratic", "The learner can factor $x^2-4$.", null);
    }

    private static FrontierGoal bilingualExam() {
        ExamData exam = releasedExam("Bestimme die Nullstellen von $f(x)=x^2-4$.",
                "Find the roots of $f(x)=x^2-4$.");
        return new FrontierGoal("exam", "Nullstellen bestimmen",
                "Die lernende Person kann die Nullstellen von $f$ bestimmen.", "atomic", "exam", null, "active",
                List.of(), List.of(
                        new GoalSourceLink("concept", "Vorlesung 1", "https://example.org/lecture-1", "webpage",
                                "Provider", List.of("0:00"), "Nullstellen und Faktoren", "en", null, null, null,
                                null, null, "Lecture 1", "Roots and factors", null, "https://example.org/en"),
                        new GoalSourceLink("goal-visualization", "Abbildung: Nullstellen",
                                "/assets/goal-visualizations/mathematik/exam/exam.png", "image", "SkillPilot",
                                List.of(), null, "de", null, "exam", "primary", "Parabel mit zwei Nullstellen",
                                "approved", "Figure: roots", null, "Parabola with two roots",
                                "/assets/goal-visualizations/mathematik/exam/exam.en.png", "approved")),
                null, null, null, exam, true)
                .withEnglishText("Find roots", "The learner can find the roots of $f$.");
    }

    private static FrontierGoal germanOnlyExam() {
        return new FrontierGoal("exam-de", "Prüfung ohne Übersetzung", "Nur deutsch.", "atomic", "exam", null,
                "active", List.of(), List.of(), null, null, null, releasedExam("Nur auf Deutsch.", null), true);
    }

    private static ExamData releasedExam(String task, String taskEn) {
        ExamData exam = new ExamData();
        exam.setReviewStatus("released");
        exam.setTaskContent(task);
        exam.setTaskContentEn(taskEn);
        exam.setSolutionContent("Lösung $x=\\pm 2$");
        exam.setSolutionContentEn(taskEn == null ? null : "Solution $x=\\pm 2$");
        ExamData.Scoring scoring = new ExamData.Scoring();
        scoring.setMaxPoints(4);
        scoring.setPassingPoints(3);
        ExamData.Step step = new ExamData.Step();
        step.setId("a");
        step.setPoints(4);
        step.setDescription("Nullstellen");
        scoring.setSteps(List.of(step));
        exam.setScoring(scoring);
        return exam;
    }
}
