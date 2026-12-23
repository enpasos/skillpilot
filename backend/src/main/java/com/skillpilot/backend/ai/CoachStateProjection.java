package com.skillpilot.backend.ai;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.api.LearnerGoals;
import com.skillpilot.backend.api.MasteryUpdateResponse;
import com.skillpilot.backend.api.SessionLanguage;
import com.skillpilot.backend.api.StateMachineInfo;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.service.UnitLearningMaterialService;
import java.net.URI;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Builds a provider-neutral, AI-safe projection of learner state.
 *
 * <p>The projection rewrites public resource URLs and chat math delimiters,
 * removes exam solutions from selectable goals, and only exposes an active
 * exam payload after it passes the release/readiness checks. Provider adapters
 * may compact or render the projected state further, but must not bypass this
 * safety boundary.
 *
 * <p>Given the session language, the projection also gives the coach the authored text of that
 * language ({@link SessionLanguage}): goal titles and descriptions, link texts and the task of the
 * active exam. Without a language it keeps the main fields and both task languages.</p>
 */
@Component
public final class CoachStateProjection {

    private static final String IMAGE_PATH_PREFIX = "IMAGE_PATH: ";

    // Some public exam descriptions append the pass mark, weights and conditions for credit
    // to the subject summary. This text is also present on selectable summaries without ExamData.
    private static final Pattern EXAM_GRADING_SECTION = Pattern.compile(
            "(?iuU)\\b(?:(?:die\\s+)?Bestehensgrenze|(?:beim|zum)\\s+Bestehen"
                    + "|(?:the\\s+)?pass\\s+mark|passing\\s+(?:score|threshold|establishes)"
                    + "|you\\s+need\\s+\\d+(?:\\.\\d+)?\\s+(?:out\\s+)?of\\s+\\d+\\s+points|to\\s+pass(?=,))\\b");

    public enum ExamImages { LEADING_PATH, INLINE }

    private final String assetBase;
    private final UnitLearningMaterialService materials;

    @Autowired
    public CoachStateProjection(
            @Value("${skillpilot.public-base-url:https://skillpilot.com}") String publicBaseUrl,
            ObjectProvider<UnitLearningMaterialService> materials) {
        this(publicBaseUrl, materials.getIfAvailable(UnitLearningMaterialService::empty));
    }

    public CoachStateProjection(String publicBaseUrl) {
        this(publicBaseUrl, UnitLearningMaterialService.empty());
    }

    public CoachStateProjection(String publicBaseUrl, UnitLearningMaterialService materials) {
        this.assetBase = publicBaseUrl.replaceAll("/+$", "") + "/ai-assets";
        this.materials = materials;
    }

    public UnifiedLearnerStateResponse project(UnifiedLearnerStateResponse state) {
        return project(state, null);
    }

    /** The projection in the session language ({@code de} or {@code en}); see the class comment. */
    public UnifiedLearnerStateResponse project(UnifiedLearnerStateResponse state, String language) {
        return project(state, language, ExamImages.LEADING_PATH);
    }

    public UnifiedLearnerStateResponse project(UnifiedLearnerStateResponse state, String language, ExamImages images) {
        if (state == null) {
            return null;
        }
        StateMachineInfo stateMachine = state.stateMachine();
        FrontierGoal activeGoal = prepareActiveGoal(state.activeGoal(), language, images);
        List<FrontierGoal> frontier = prepareSelectableGoals(filterFrontier(
                rewriteGoals(state.frontier(), language),
                stateMachine));
        LearnerGoals goals = rewriteLearnerGoals(state.goals(), language);
        FrontierGoal stateMachineActiveGoal = stateMachine == null
                ? null
                : prepareActiveGoal(stateMachine.activeGoal(), language, images);
        StateMachineInfo preparedStateMachine = stateMachine == null
                ? null
                : new StateMachineInfo(
                        stateMachine.state(),
                        stateMachine.requiredAction(),
                        prepareSelectableGoals(rewriteGoals(stateMachine.goalOptions(), language)),
                        stateMachine.curriculumOptions(),
                        stateMachineActiveGoal,
                        stateMachine.modeOptions());

        return new UnifiedLearnerStateResponse(
                null,
                state.curriculum(),
                frontier,
                goals,
                state.nextAllowedActions(),
                state.activeFilters(),
                Set.of(),
                state.learningState(),
                activeGoal,
                preparedStateMachine,
                state.levelCompletion(),
                state.autopilotChoiceGoalId());
    }

    public MasteryUpdateResponse project(MasteryUpdateResponse update) {
        return project(update, null);
    }

    public MasteryUpdateResponse project(MasteryUpdateResponse update, String language) {
        return project(update, language, ExamImages.LEADING_PATH);
    }

    public MasteryUpdateResponse project(MasteryUpdateResponse update, String language, ExamImages images) {
        if (update == null) {
            return null;
        }
        UnifiedLearnerStateResponse projected = project(new UnifiedLearnerStateResponse(
                null,
                null,
                update.frontier(),
                update.goals(),
                update.nextAllowedActions(),
                List.of(),
                Set.of(),
                update.learningState(),
                update.activeGoal(),
                update.stateMachine(),
                update.levelCompletion()), language, images);
        return new MasteryUpdateResponse(
                update.saved(),
                update.savedGoalId(),
                update.savedMastery(),
                projected.frontier(),
                projected.nextAllowedActions(),
                projected.learningState(),
                projected.activeGoal(),
                projected.stateMachine(),
                projected.goals(),
                projected.levelCompletion());
    }

    public List<FrontierGoal> projectNavigationGoals(List<FrontierGoal> goals) {
        return projectNavigationGoals(goals, null);
    }

    public List<FrontierGoal> projectNavigationGoals(List<FrontierGoal> goals, String language) {
        return prepareSelectableGoals(rewriteGoals(goals, language));
    }

    /**
     * The goal with its title, description and link texts in the session language. A German
     * session, and a call without a language, keep the main fields.
     */
    public static FrontierGoal inLanguage(FrontierGoal goal, String language) {
        if (goal == null || !SessionLanguage.english(language)) {
            return goal;
        }
        List<GoalSourceLink> links = goal.resourceLinks() == null ? null : goal.resourceLinks().stream()
                .map(link -> link == null ? null : link.inLanguage(language)).toList();
        return new FrontierGoal(
                goal.id(),
                SessionLanguage.authoredText(language, goal.title(), goal.titleEn()),
                SessionLanguage.authoredText(language, goal.description(), goal.descriptionEn()),
                goal.type(),
                goal.nodeKind(),
                goal.semanticKind(),
                goal.reason(),
                goal.tags(),
                links,
                goal.sourceRef(),
                goal.sourceLicense(),
                goal.sourceLicenseUrl(),
                goal.examData(),
                goal.examReadyForSelection(),
                goal.selectionGoalIds(),
                goal.studyGuidance(),
                goal.titleEn(),
                goal.descriptionEn());
    }

    /** The goal title in the session language, for texts that name a goal outside the projection. */
    public static String title(FrontierGoal goal, String language) {
        return goal == null ? null : SessionLanguage.authoredText(language, goal.title(), goal.titleEn());
    }

    public boolean isExamReadyForHardCheck(FrontierGoal goal) {
        return goal != null && isExamDataReadyForHardCheck(goal.examData());
    }

    /**
     * Normalizes already-authorized evaluation content for an AI provider.
     * Callers remain responsible for enforcing the evaluation workflow before
     * passing protected solution content to this method.
     */
    public String projectReleasedEvaluationContent(String content) {
        return normalizeMathDelimitersForChat(rewriteAssetLinks(content));
    }

    private FrontierGoal prepareActiveGoal(FrontierGoal goal, String language, ExamImages images) {
        FrontierGoal rewritten = rewriteGoal(goal, language);
        if (rewritten == null || rewritten.examData() == null) {
            return withLesson(rewritten, language);
        }
        ExamData released = rewritten.examData();
        if (!isExamDataReadyForHardCheck(released)) {
            return withExamData(rewritten, null);
        }
        if (images == ExamImages.INLINE && !usesPackagedExamFrame(goal.id())) {
            released.setTaskContent(inlineExamTask(goal.examData().getTaskContent(), released.getTaskContent()));
            released.setTaskContentEn(inlineExamTask(goal.examData().getTaskContentEn(), released.getTaskContentEn()));
        }
        return withExamData(rewritten, taskOnlyExamData(released, language));
    }

    /**
     * The goal being taught carries its lesson after its description. The goals on offer do not,
     * because the coach teaches one goal at a time.
     */
    private FrontierGoal withLesson(FrontierGoal goal, String language) {
        var lesson = goal == null || "exam".equals(goal.nodeKind())
                ? null : materials.goalLesson(goal.id()).orElse(null);
        if (lesson == null) {
            return goal;
        }
        return goal.withDescriptions(
                taught(goal.description(), lesson.in(language)), taught(goal.descriptionEn(), lesson.en()));
    }

    private String taught(String description, String lesson) {
        String text = normalizeMathDelimitersForChat(lesson);
        return description == null || description.isBlank() ? text : description.stripTrailing() + "\n\n" + text;
    }

    private String inlineExamTask(String authored, String projected) {
        if (authored == null || !authored.contains("![")) {
            return projected;
        }
        ExamTaskFigures figures = ExamTaskFigures.parse(authored);
        return figures.hasImage() ? projectReleasedEvaluationContent(figures.text()) : projected;
    }

    private FrontierGoal withExamData(FrontierGoal goal, ExamData examData) {
        return new FrontierGoal(
                goal.id(),
                goal.title(),
                goal.description(),
                goal.type(),
                "exam",
                goal.semanticKind(),
                goal.reason(),
                goal.tags(),
                goal.resourceLinks(),
                goal.sourceRef(),
                goal.sourceLicense(),
                goal.sourceLicenseUrl(),
                examData,
                goal.examReadyForSelection(),
                goal.selectionGoalIds(),
                goal.studyGuidance(),
                goal.titleEn(),
                goal.descriptionEn());
    }

    /**
     * The released task with its maximum score. With a session language only the task of that
     * language is published, as {@code taskContent}; without one both authored languages stay.
     */
    private ExamData taskOnlyExamData(ExamData exam, String language) {
        ExamData projected = new ExamData();
        if (language == null) {
            projected.setTaskContent(exam.getTaskContent());
            projected.setTaskContentEn(exam.getTaskContentEn());
        } else {
            projected.setTaskContent(SessionLanguage.authoredText(
                    language, exam.getTaskContent(), exam.getTaskContentEn()));
        }
        if (exam.getScoring() != null && exam.getScoring().getMaxPoints() > 0) {
            TaskOnlyScoring scoring = new TaskOnlyScoring();
            scoring.setMaxPoints(exam.getScoring().getMaxPoints());
            projected.setScoring(scoring);
        }
        return projected;
    }

    private LearnerGoals rewriteLearnerGoals(LearnerGoals goals, String language) {
        if (goals == null) {
            return null;
        }
        return new LearnerGoals(
                stripExamData(rewriteGoals(goals.planned(), language)),
                goals.mastered_count(),
                goals.total_count(),
                goals.personalized(),
                goals.scope(),
                goals.scope_completed());
    }

    private List<FrontierGoal> rewriteGoals(List<FrontierGoal> goals, String language) {
        if (goals == null || goals.isEmpty()) {
            return goals;
        }
        return goals.stream().map(goal -> rewriteGoal(goal, language)).toList();
    }

    private List<FrontierGoal> stripExamData(List<FrontierGoal> goals) {
        if (goals == null || goals.isEmpty()) {
            return goals;
        }
        return goals.stream().map(this::stripExamData).toList();
    }

    private List<FrontierGoal> prepareSelectableGoals(List<FrontierGoal> goals) {
        if (goals == null || goals.isEmpty()) {
            return goals;
        }
        return goals.stream()
                .filter(this::isSelectableGoalReady)
                .map(this::stripExamData)
                .toList();
    }

    private boolean isSelectableGoalReady(FrontierGoal goal) {
        if (goal == null) {
            return false;
        }
        boolean exam = "exam".equals(goal.nodeKind()) || goal.examData() != null;
        if (!exam) {
            return true;
        }
        return goal.examData() == null
                ? goal.examReadyForSelection()
                : isExamDataReadyForHardCheck(goal.examData());
    }

    private FrontierGoal stripExamData(FrontierGoal goal) {
        if (goal == null || goal.examData() == null) {
            return goal;
        }
        return new FrontierGoal(
                goal.id(),
                normalizeMathDelimitersForChat(goal.title()),
                normalizeMathDelimitersForChat(goal.description()),
                goal.type(),
                goal.nodeKind(),
                goal.semanticKind(),
                goal.reason(),
                goal.tags(),
                goal.resourceLinks(),
                goal.sourceRef(),
                goal.sourceLicense(),
                goal.sourceLicenseUrl(),
                null,
                goal.examReadyForSelection(),
                goal.selectionGoalIds(),
                goal.studyGuidance(),
                goal.titleEn(),
                goal.descriptionEn());
    }

    private List<FrontierGoal> filterFrontier(List<FrontierGoal> frontier, StateMachineInfo stateMachine) {
        if (frontier == null || frontier.isEmpty() || stateMachine == null
                || !"setActiveGoal".equals(stateMachine.requiredAction())) {
            return frontier;
        }
        List<FrontierGoal> atomic = frontier.stream()
                .filter(goal -> "atomic".equals(goal.type()))
                .toList();
        return atomic.isEmpty() ? frontier : atomic;
    }

    private static String coachDescription(FrontierGoal goal, String text) {
        if (text == null || (!"exam".equals(goal.nodeKind()) && goal.examData() == null)) {
            return text;
        }
        Matcher grading = EXAM_GRADING_SECTION.matcher(text);
        return grading.find() ? text.substring(0, grading.start()).stripTrailing() : text;
    }

    /** The note after the description of a preparation: which goal of the course it serves. */
    static final String PREPARATION_NOTE_DE = " Diese Vorbereitung hilft dir beim Kursziel „";
    static final String PREPARATION_NOTE_EN = " This preparation helps you with the course goal “";

    private static String courseDescription(FrontierGoal goal, FrontierGoal.PreparationTarget target, String language) {
        String description = coachDescription(goal, goal.description());
        if (target == null || description == null || description.isBlank()) return description;
        boolean english = SessionLanguage.english(language);
        String title = english ? target.titleEn() : target.title();
        if (title == null || title.isBlank()) return description;
        return description + (english
                ? PREPARATION_NOTE_EN + title + "”."
                : PREPARATION_NOTE_DE + title + "“.");
    }

    private FrontierGoal rewriteGoal(FrontierGoal source, String language) {
        if (source == null) {
            return null;
        }
        FrontierGoal goal = inLanguage(source, language);
        String description = courseDescription(goal, source.preparationTarget(), language);
        List<GoalSourceLink> resourceLinks = rewriteResourceLinks(goal.resourceLinks());
        ExamData rewrittenExam = null;
        if (goal.examData() != null) {
            ExamData exam = goal.examData();
            rewrittenExam = new ExamData();
            rewrittenExam.setReviewStatus(exam.getReviewStatus());
            rewrittenExam.setCoveredGoalIds(exam.getCoveredGoalIds());
            rewrittenExam.setCoveredStrands(exam.getCoveredStrands());
            rewrittenExam.setDemandLevels(exam.getDemandLevels());
            rewrittenExam.setSourceArtifactPath(exam.getSourceArtifactPath());
            rewrittenExam.setTaskContent(normalizeTaskContentForAi(
                    goal.id(), rewriteAssetLinks(exam.getTaskContent())));
            rewrittenExam.setTaskContentEn(normalizeTaskContentForAi(
                    goal.id(), rewriteAssetLinks(exam.getTaskContentEn())));
            rewrittenExam.setSolutionContent(normalizeMathDelimitersForChat(
                    rewriteAssetLinks(exam.getSolutionContent())));
            rewrittenExam.setSolutionContentEn(normalizeMathDelimitersForChat(
                    rewriteAssetLinks(exam.getSolutionContentEn())));
            rewrittenExam.setScoring(exam.getScoring());
        }
        return new FrontierGoal(
                goal.id(),
                normalizeMathDelimitersForChat(goal.title()),
                normalizeMathDelimitersForChat(description),
                goal.type(),
                goal.nodeKind(),
                goal.semanticKind(),
                goal.reason(),
                goal.tags(),
                resourceLinks,
                goal.sourceRef(),
                goal.sourceLicense(),
                goal.sourceLicenseUrl(),
                rewrittenExam,
                goal.examReadyForSelection(),
                goal.selectionGoalIds(),
                goal.studyGuidance(),
                goal.titleEn(),
                source.preparationTarget() != null && SessionLanguage.english(language)
                        ? description : coachDescription(goal, goal.descriptionEn()));
    }

    private List<GoalSourceLink> rewriteResourceLinks(List<GoalSourceLink> links) {
        if (links == null || links.isEmpty()) {
            return links;
        }
        return links.stream()
                .map(link -> isGoalVisualizationImage(link) ? link : rewriteResourceLink(link))
                .toList();
    }

    private GoalSourceLink rewriteResourceLink(GoalSourceLink link) {
        if (link == null) {
            return null;
        }
        return link.withUrl(rewriteResourceLinkUrl(link.url()));
    }

    private boolean isGoalVisualizationImage(GoalSourceLink link) {
        return link != null
                && "goal-visualization".equals(link.type())
                && "image".equals(link.resourceType());
    }

    private String rewriteResourceLinkUrl(String url) {
        if (url == null || url.isBlank()) {
            return url;
        }
        String trimmed = url.trim();
        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            return trimmed;
        }
        String baseUrl = assetBase.replaceAll("/ai-assets$", "");
        if (trimmed.startsWith("/assets/")) {
            return assetBase + trimmed.substring("/assets".length());
        }
        if (trimmed.startsWith("/ai-assets/")) {
            return baseUrl + trimmed;
        }
        if (trimmed.startsWith("/")) {
            return baseUrl + trimmed;
        }
        return trimmed;
    }

    private boolean isExamDataReadyForHardCheck(ExamData exam) {
        if (exam == null || hasBlockingReviewStatus(exam.getReviewStatus()) || containsPlaceholderExamText(exam)) {
            return false;
        }
        return hasScoringStructure(exam)
                && exam.getTaskContent() != null
                && !exam.getTaskContent().isBlank()
                && exam.getSolutionContent() != null
                && !exam.getSolutionContent().isBlank();
    }

    private boolean hasBlockingReviewStatus(String reviewStatus) {
        if (reviewStatus == null || reviewStatus.isBlank()) {
            return false;
        }
        return !"released".equals(reviewStatus.trim().toLowerCase(Locale.ROOT));
    }

    private boolean containsPlaceholderExamText(ExamData exam) {
        String task = normalizeForInspection(exam.getTaskContent());
        String solution = normalizeForInspection(exam.getSolutionContent());
        if (task.matches("^eine materialgestuetzte j\\d+[- ]uebungsaufgabe\\b.*")) {
            return true;
        }
        if (task.matches("^eine integrative sek[- ]i[- ]abschlussaufgabe\\b.*")) {
            return true;
        }
        if (task.contains("uebungsaufgabe verbindet") && !hasSubtaskMarkers(task)) {
            return true;
        }
        return solution.startsWith("die loesung zeigt ")
                && !hasSubtaskMarkers(task)
                && !task.matches(".*\\b\\d+[,.]?\\d*\\b.*");
    }

    private boolean hasSubtaskMarkers(String normalizedTask) {
        return normalizedTask.matches("(?s).*(?:\\b1\\.|\\ba\\)|\\baufgabe\\s+1\\b|\\bteilaufgabe\\b).*");
    }

    private String normalizeForInspection(String value) {
        if (value == null) {
            return "";
        }
        return value.toLowerCase(Locale.ROOT)
                .replace("ü", "ue")
                .replace("ä", "ae")
                .replace("ö", "oe")
                .replace("ß", "ss")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private boolean hasScoringStructure(ExamData exam) {
        ExamData.Scoring scoring = exam.getScoring();
        return scoring != null
                && scoring.getMaxPoints() > 0
                && scoring.getPassingPoints() > 0
                && scoring.getSteps() != null
                && !scoring.getSteps().isEmpty();
    }

    private String rewriteAssetLinks(String content) {
        if (content == null || content.isBlank()) {
            return content;
        }
        Pattern pattern = Pattern.compile("\\((/assets/[^)]+)\\)");
        Matcher matcher = pattern.matcher(content);
        StringBuffer result = new StringBuffer();
        while (matcher.find()) {
            String path = matcher.group(1);
            String normalized = path.startsWith("/assets/") ? path.substring("/assets".length()) : path;
            matcher.appendReplacement(result, Matcher.quoteReplacement("(" + assetBase + normalized + ")"));
        }
        matcher.appendTail(result);
        return result.toString();
    }

    private String normalizeTaskContentForAi(String goalId, String content) {
        if (content == null || content.isBlank()) {
            return content;
        }
        Pattern imagePattern = Pattern.compile("!\\[[^\\]]*\\]\\(([^)]+)\\)");
        Matcher matcher = imagePattern.matcher(content);
        String firstUrl = null;
        StringBuffer result = new StringBuffer();
        while (matcher.find()) {
            if (firstUrl == null) {
                firstUrl = matcher.group(1);
            }
            matcher.appendReplacement(result, "");
        }
        matcher.appendTail(result);
        String stripped = normalizeMathDelimitersForChat(
                result.toString().replaceAll("(?m)^\\s*$\\n?", "").trim());
        if (firstUrl == null || firstUrl.isBlank()) {
            return stripped;
        }
        String relativePath = toRelativeAssetPath(firstUrl);
        if (relativePath == null || relativePath.isBlank()) {
            return stripped;
        }
        String normalized = IMAGE_PATH_PREFIX + relativePath + "\n\n" + stripped;
        if (usesPackagedExamFrame(goalId)) {
            normalized = buildExamPackagedContent(relativePath, stripped);
        }
        return normalized;
    }

    private static boolean usesPackagedExamFrame(String goalId) {
        return "bc60e300-96be-599a-89b6-8fcca380803d".equals(goalId)
                || "68a262fc-43f4-5d23-af30-853870bfd45b".equals(goalId);
    }

    private String buildExamPackagedContent(String imagePath, String body) {
        String safeBody = body == null ? "" : body.trim();
        String imageLine = imagePath == null || imagePath.isBlank()
                ? ""
                : IMAGE_PATH_PREFIX + imagePath + "\n\n";
        return imageLine
                + "**Prüfungsmodus – Mathematik LK (Analysis)**\n\n"
                + "Hinweis: Du bearbeitest jetzt eine prüfungsnahe Abituraufgabe.\n\n"
                + "Arbeite selbstständig, strukturiert und rechne sauber.\n"
                + "Ich gebe keine Hinweise während der Bearbeitung.\n\n"
                + "---\n\n"
                + safeBody + "\n\n"
                + "---\n\n"
                + "Bitte reiche deine vollständige Lösung in einer Nachricht ein (Text reicht, Skizze gern beschrieben).\n"
                + "Wenn du abbrechen möchtest, sag einfach Bescheid.";
    }

    private String normalizeMathDelimitersForChat(String content) {
        if (content == null || content.isBlank()) {
            return content;
        }
        Matcher displayMatcher = Pattern.compile("(?s)\\$\\$(.+?)\\$\\$").matcher(content);
        StringBuffer displayResult = new StringBuffer();
        while (displayMatcher.find()) {
            String replacement = "\\[\n" + displayMatcher.group(1).trim() + "\n\\]";
            displayMatcher.appendReplacement(displayResult, Matcher.quoteReplacement(replacement));
        }
        displayMatcher.appendTail(displayResult);

        Matcher inlineMatcher = Pattern.compile("(?<!\\\\)\\$(?!\\$)([^$\\n]+?)(?<!\\\\)\\$")
                .matcher(displayResult.toString());
        StringBuffer inlineResult = new StringBuffer();
        while (inlineMatcher.find()) {
            String replacement = "\\(" + inlineMatcher.group(1).trim() + "\\)";
            inlineMatcher.appendReplacement(inlineResult, Matcher.quoteReplacement(replacement));
        }
        inlineMatcher.appendTail(inlineResult);
        return inlineResult.toString();
    }

    private String toRelativeAssetPath(String url) {
        if (url == null || url.isBlank()) {
            return null;
        }
        String trimmed = url.trim();
        if (trimmed.startsWith("/")) {
            return trimmed;
        }
        try {
            URI uri = URI.create(trimmed);
            String path = uri.getPath();
            if (path == null || path.isBlank()) {
                return null;
            }
            return uri.getQuery() == null || uri.getQuery().isBlank()
                    ? path
                    : path + "?" + uri.getQuery();
        } catch (IllegalArgumentException exception) {
            return null;
        }
    }

    /**
     * Keeps the non-sensitive maximum score available to provider renderers
     * while preventing Jackson from serializing evaluation thresholds or the
     * scoring rubric as part of normal coach state.
     */
    private static final class TaskOnlyScoring extends ExamData.Scoring {

        @Override
        @JsonIgnore
        public double getPassingPoints() {
            return 0;
        }

        @Override
        @JsonIgnore
        public List<ExamData.Step> getSteps() {
            return null;
        }
    }
}
