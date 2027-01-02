package com.skillpilot.backend.openai.mcp.de;

import com.skillpilot.backend.ai.CoachGoalOffer;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpContractAdapter;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.ai.ExamTaskFigures;
import com.skillpilot.backend.ai.ExamAttemptGuidance;
import com.skillpilot.backend.ai.FormulaDisplayGuidance;
import com.skillpilot.backend.ai.OrientationPurposeGuidance;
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
import com.skillpilot.backend.openai.OpenAiCoachLocale;
import com.skillpilot.backend.service.learningplan.UnifiedLearningPlanStatusFormatter;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.regex.Pattern;

/** Provider-specific compaction layered on the shared AI-safety projection. */
public final class OpenAiDeCoachContextProjector {

    private static final String IMAGE_PATH_PREFIX = "IMAGE_PATH: ";
    private static final String GOAL_VISUALIZATION_ASSET_PREFIX =
            "/assets/goal-visualizations/";
    private static final Pattern SERVER_BUILD_PATTERN = Pattern.compile("^[0-9a-f]{40}$");
    private static final int MAX_PERSONALIZATION_DECISIONS = 64;
    private static final int MAX_PERSONALIZATION_SELECTIONS = 32;
    private static final int MAX_PERSONALIZATION_LABEL_LENGTH = 320;
    private static final int MAX_PERSONALIZATION_REWIND_ID_LENGTH = 500;

    private final CoachStateProjection stateProjection;
    private final String publicBaseUrl;
    private final String goalVisualizationCacheRevision;

    public OpenAiDeCoachContextProjector(CoachStateProjection stateProjection, String publicBaseUrl) {
        this(stateProjection, publicBaseUrl, null);
    }

    public OpenAiDeCoachContextProjector(
            CoachStateProjection stateProjection,
            String publicBaseUrl,
            String serverBuild) {
        this.stateProjection = stateProjection;
        this.publicBaseUrl = publicBaseUrl == null || publicBaseUrl.isBlank()
                ? "https://skillpilot.com"
                : publicBaseUrl.replaceAll("/+$", "");
        this.goalVisualizationCacheRevision = normalizedServerBuild(serverBuild);
    }

    public OpenAiDeCoachContext project(
            UnifiedLearnerStateResponse rawState,
            PersonalizationPlan personalizationPlan,
            boolean includeGoalVisualization,
            String communicationLocale) {
        return project(
                rawState,
                personalizationPlan,
                includeGoalVisualization,
                communicationLocale,
                null);
    }

    public OpenAiDeCoachContext project(
            UnifiedLearnerStateResponse rawState,
            PersonalizationPlan personalizationPlan,
            boolean includeGoalVisualization,
            String communicationLocale,
            OrientationOutlook authoritativeOrientationOutlook) {
        return projectProjected(rawState, projectState(rawState, communicationLocale), personalizationPlan,
                includeGoalVisualization, communicationLocale, authoritativeOrientationOutlook);
    }

    /** The coach projection of a raw state in the session language, the input of {@link #projectProjected}. */
    public UnifiedLearnerStateResponse projectState(UnifiedLearnerStateResponse rawState, String communicationLocale) {
        return stateProjection.project(rawState, communicationLocale);
    }

    /**
     * The context of a raw state whose projection {@link #projectState} already built, so a caller that also builds
     * the goal offer from that projection projects the state once (review of PR #413). The raw state still supplies
     * the exam task of the active goal.
     */
    public OpenAiDeCoachContext projectProjected(
            UnifiedLearnerStateResponse rawState,
            UnifiedLearnerStateResponse state,
            PersonalizationPlan personalizationPlan,
            boolean includeGoalVisualization,
            String communicationLocale,
            OrientationOutlook authoritativeOrientationOutlook) {
        if (state == null) {
            return null;
        }
        FrontierGoal activeGoal = activeGoal(state);
        String requiredAction = requiredAction(state);
        List<OpenAiDeCoachContext.Option> options = stateOptions(
                state,
                requiredAction,
                activeGoal,
                personalizationPlan,
                communicationLocale);
        OpenAiDeCoachContext.CurriculumCatalog curriculumCatalog = curriculumCatalog(
                state,
                requiredAction,
                options);
        String rootLandscapeId = state.curriculum() == null
                ? null
                : state.curriculum().getCurriculumId();
        OpenAiDeCoachContext.PersonalizationHistory personalizationHistory =
                "setPersonalization".equals(requiredAction)
                        ? personalizationHistory(
                                personalizationPlan,
                                rootLandscapeId,
                                communicationLocale)
                        : null;
        OpenAiDeCoachContext.Decision decision = "setPersonalization".equals(requiredAction)
                ? personalizationDecision(personalizationPlan)
                : null;
        OpenAiDeCoachContext.Orientation orientation = "setPersonalization".equals(requiredAction)
                ? personalizationOrientation(state.curriculum(), personalizationPlan, communicationLocale)
                : null;
        OpenAiDeCoachContext.OrientationOutlook orientationOutlook = orientationOutlook(
                activeGoal,
                authoritativeOrientationOutlook);
        OpenAiDeCoachContext.Completion completion = completion(state);
        String interactionMode = interactionMode(requiredAction, activeGoal, options, completion);
        ExamPresentation presentation = examPresentation(activeGoal, activeGoal(rawState), communicationLocale,
                includeGoalVisualization && "exam".equals(interactionMode) ? rootLandscapeId : null);
        OpenAiDeCoachContext.ExamTask exam = presentation.task();
        boolean examHasImage = exam != null && exam.hasImage();
        OpenAiDeCoachContext.GoalVisualization goalVisualization = presentation.figure();
        if (includeGoalVisualization && goalVisualization == null) {
            goalVisualization = goalVisualization(state.curriculum(), activeGoal, communicationLocale);
        }
        return new OpenAiDeCoachContext(
                valueOrEmpty(state.learningState()),
                valueOrEmpty(requiredAction),
                interactionMode,
                curriculumSummary(state.curriculum()),
                orientation,
                orientationOutlook,
                activeGoal(state.curriculum(), activeGoal, exam),
                options,
                curriculumCatalog,
                personalizationHistory,
                decision,
                actionableFrontier(state, requiredAction, activeGoal),
                resources(state.curriculum(), activeGoal),
                goalVisualization,
                nextAllowedTools(requiredAction, activeGoal, goalVisualization != null),
                progress(state.goals()),
                completion,
                policies(interactionMode, examHasImage, orientation, communicationLocale),
                instruction(
                        requiredAction,
                        activeGoal,
                        options,
                        decision,
                        orientation,
                        completion,
                        examHasImage,
                        communicationLocale)
                        + masteryWriteInstruction(requiredAction, activeGoal, communicationLocale)
                        + (goalVisualization == null ? "" : visualizationInstruction(communicationLocale))
                        + (presentation.figure() == null ? "" : text(communicationLocale,
                                " Die Aufgabenabbildung steht vor dem Text. Zeige sie ausschließlich über diesen "
                                        + "Bildaufruf vor taskContent. Wiederhole sie nicht als Markdown oder Link.",
                                " The task opens with the figure. Use only this renderer before taskContent. "
                                        + "Do not repeat the figure as Markdown or a link.")),
                null);
    }

    private OpenAiDeCoachContext.CurriculumCatalog curriculumCatalog(
            UnifiedLearnerStateResponse state,
            String requiredAction,
            List<OpenAiDeCoachContext.Option> options) {
        if (!"setCurriculum".equals(requiredAction)) {
            return null;
        }
        StateMachineInfo machine = state.stateMachine();
        List<LandscapeSummary> curricula = machine == null || machine.curriculumOptions() == null
                ? List.of()
                : machine.curriculumOptions();
        return curriculumCatalog(curricula, options);
    }

    public OpenAiDeCoachContext.CurriculumCatalog curriculumCatalog(
            List<LandscapeSummary> curricula,
            List<OpenAiDeCoachContext.Option> options) {
        List<LandscapeSummary> safeCurricula = curricula == null ? List.of() : curricula;
        List<OpenAiDeCoachContext.Option> safeOptions = options == null ? List.of() : options;
        List<OpenAiDeCoachContext.CurriculumCatalogEntry> entries = new ArrayList<>();
        int optionIndex = 0;
        for (LandscapeSummary curriculum : safeCurricula) {
            OpenAiDeCoachContext.Option option = curriculumOption(curriculum);
            if (option == null) {
                continue;
            }
            if (optionIndex >= safeOptions.size()
                    || !Objects.equals(safeOptions.get(optionIndex).id(), option.id())) {
                throw new IllegalStateException(
                        "Curriculum catalog must stay bound one-to-one to published options.");
            }
            entries.add(new OpenAiDeCoachContext.CurriculumCatalogEntry(
                    option.id(),
                    OpenAiDeCurriculumOptionFacets.category(curriculum),
                    OpenAiDeCurriculumOptionFacets.qualityStatus(curriculum),
                    OpenAiDeCurriculumOptionFacets.sortRank(curriculum)));
            optionIndex++;
        }
        if (optionIndex != safeOptions.size()) {
            throw new IllegalStateException(
                    "Curriculum catalog must stay bound one-to-one to published options.");
        }
        return new OpenAiDeCoachContext.CurriculumCatalog(1, entries);
    }

    public OpenAiDeCoachContext.PersonalizationHistory personalizationHistory(
            PersonalizationPlan plan,
            String rootLandscapeId,
            String communicationLocale) {
        if (plan == null || !plan.valid()) {
            return null;
        }
        requireBounded("completed personalization decisions", plan.completedDecisions().size());
        requireBounded("preserved personalization decisions", plan.preservedDecisions().size());
        if (!plan.currentSelectedOptions().isEmpty() && blank(plan.currentRewindId())) {
            throw new IllegalStateException(
                    "Current personalization history requires an opaque rewind reference.");
        }
        LinkedHashSet<String> editableRewindIds = new LinkedHashSet<>();
        if (!plan.currentSelectedOptions().isEmpty()) {
            editableRewindIds.add(plan.currentRewindId());
        }
        for (PersonalizationPlan.CompletedDecision completed : plan.completedDecisions()) {
            if (completed == null) {
                continue;
            }
            if (blank(completed.rewindId())) {
                throw new IllegalStateException(
                        "Completed personalization history requires an opaque rewind reference.");
            }
            if (!editableRewindIds.add(completed.rewindId())) {
                throw new IllegalStateException(
                        "Editable personalization history contains a duplicate rewind reference.");
            }
        }
        OpenAiDeCoachContext.PersonalizationDecision current =
                plan.currentSelectedOptions().isEmpty()
                        ? null
                        : personalizationHistoryDecision(
                                plan.currentRewindId(),
                                plan.stageLabel(),
                                plan.stageLabelEn(),
                                plan.groupLabel(),
                                plan.groupLabelEn(),
                                plan.currentSelectedOptions(),
                                rootLandscapeId,
                                communicationLocale,
                                true);
        List<OpenAiDeCoachContext.PersonalizationDecision> completed = plan.completedDecisions().stream()
                .filter(Objects::nonNull)
                .map(entry -> personalizationHistoryDecision(
                        entry.rewindId(),
                        entry.stageLabel(),
                        entry.stageLabelEn(),
                        entry.groupLabel(),
                        entry.groupLabelEn(),
                        entry.selectedOptions(),
                        rootLandscapeId,
                        communicationLocale,
                        true))
                .toList();
        List<OpenAiDeCoachContext.PersonalizationDecision> preserved = plan.preservedDecisions().stream()
                .filter(Objects::nonNull)
                .map(entry -> personalizationHistoryDecision(
                        null,
                        entry.stageLabel(),
                        entry.stageLabelEn(),
                        entry.groupLabel(),
                        entry.groupLabelEn(),
                        entry.selectedOptions(),
                        rootLandscapeId,
                        communicationLocale,
                        false))
                .toList();
        if (current == null && completed.isEmpty() && preserved.isEmpty()) {
            return null;
        }
        return new OpenAiDeCoachContext.PersonalizationHistory(1, current, completed, preserved);
    }

    private OpenAiDeCoachContext.PersonalizationDecision personalizationHistoryDecision(
            String rewindId,
            String stageLabel,
            String stageLabelEn,
            String groupLabel,
            String groupLabelEn,
            List<PersonalizationPlan.Option> selectedOptions,
            String rootLandscapeId,
            String communicationLocale,
            boolean rewindRequired) {
        if (rewindRequired && blank(rewindId)) {
            throw new IllegalStateException(
                    "Editable personalization history requires an opaque rewind reference.");
        }
        if (rewindRequired
                && (!rewindId.equals(rewindId.trim())
                        || rewindId.length() > MAX_PERSONALIZATION_REWIND_ID_LENGTH)) {
            throw new IllegalStateException(
                    "Editable personalization history contains an invalid rewind reference.");
        }
        if (!rewindRequired && !blank(rewindId)) {
            throw new IllegalStateException(
                    "Preserved personalization history must not expose a rewind reference.");
        }
        List<PersonalizationPlan.Option> selections = selectedOptions == null
                ? List.of()
                : selectedOptions;
        if (selections.size() > MAX_PERSONALIZATION_SELECTIONS) {
            throw new IllegalStateException("Personalization selection exceeds the bounded public contract.");
        }
        List<String> selectedLabels = personalizationOptions(
                        selections,
                        rootLandscapeId,
                        communicationLocale).stream()
                .map(OpenAiDeCoachContext.Option::label)
                .filter(label -> !blank(label))
                .map(this::boundedPersonalizationLabel)
                .distinct()
                .toList();
        return new OpenAiDeCoachContext.PersonalizationDecision(
                rewindRequired ? rewindId : null,
                boundedPersonalizationLabel(localizedAuthoredLabel(
                        stageLabel,
                        stageLabelEn,
                        communicationLocale)),
                boundedPersonalizationLabel(localizedAuthoredLabel(
                        groupLabel,
                        groupLabelEn,
                        communicationLocale)),
                selectedLabels);
    }

    private String localizedAuthoredLabel(
            String german,
            String english,
            String communicationLocale) {
        return OpenAiCoachLocale.isEnglish(communicationLocale)
                ? fallback(english, german)
                : german;
    }

    private String boundedPersonalizationLabel(String label) {
        String normalized = compact(label, Integer.MAX_VALUE);
        if (blank(normalized)) {
            throw new IllegalStateException("Personalization history labels must not be empty.");
        }
        if (normalized.length() > MAX_PERSONALIZATION_LABEL_LENGTH) {
            throw new IllegalStateException(
                    "Personalization history label exceeds the bounded public contract.");
        }
        return normalized;
    }

    private static void requireBounded(String description, int size) {
        if (size > MAX_PERSONALIZATION_DECISIONS) {
            throw new IllegalStateException(description + " exceed the bounded public contract.");
        }
    }

    public List<FrontierGoal> projectNavigationGoals(List<FrontierGoal> goals) {
        return projectNavigationGoals(goals, null);
    }

    /** Navigation options with their titles and descriptions in the session language. */
    public List<FrontierGoal> projectNavigationGoals(List<FrontierGoal> goals, String communicationLocale) {
        List<FrontierGoal> projected = stateProjection.projectNavigationGoals(goals, communicationLocale);
        return projected == null ? List.of() : projected;
    }

    /** Goals of a {@code CoachGoalOffer}, already projected in the session language, as context entries. */
    public List<OpenAiDeCoachContext.Goal> frontierGoals(List<FrontierGoal> goals) {
        return goals(goals);
    }

    private List<OpenAiDeCoachContext.Goal> actionableFrontier(
            UnifiedLearnerStateResponse state,
            String requiredAction,
            FrontierGoal activeGoal) {
        if (activeGoal != null || !"setActiveGoal".equals(requiredAction)) {
            return List.of();
        }
        return goals(state.frontier());
    }

    public OpenAiDeCoachContext.Option curriculumOption(LandscapeSummary curriculum) {
        if (curriculum == null || blank(curriculum.getCurriculumId())) {
            return null;
        }
        return new OpenAiDeCoachContext.Option(
                "curriculum",
                curriculum.getCurriculumId(),
                fallback(curriculum.getTitle(), curriculum.getCurriculumId()),
                compact(curriculum.getDescription()),
                List.of(),
                List.of(),
                null);
    }

    public OpenAiDeCoachContext.Option goalOption(FrontierGoal goal, String kind) {
        if (goal == null || blank(goal.id())) {
            return null;
        }
        return new OpenAiDeCoachContext.Option(
                kind,
                goal.id(),
                fallback(goal.title(), goal.id()),
                compact(goal.description()),
                goal.selectionGoalIds(),
                List.of(),
                null);
    }

    public List<OpenAiDeCoachContext.Option> personalizationOptions(
            PersonalizationPlan plan,
            String rootLandscapeId,
            String communicationLocale) {
        if (plan == null || !plan.required() || plan.options().isEmpty()) {
            return List.of();
        }
        return personalizationOptions(plan.options(), rootLandscapeId, communicationLocale);
    }

    public List<OpenAiDeCoachContext.Option> personalizationNavigationOptions(
            PersonalizationPlan plan,
            String rootLandscapeId,
            String communicationLocale) {
        if (plan == null || plan.navigationOptions().isEmpty()) {
            return List.of();
        }
        return personalizationOptions(plan.navigationOptions(), rootLandscapeId, communicationLocale);
    }

    public OpenAiDeCoachContext.Decision personalizationDecision(PersonalizationPlan plan) {
        if (plan == null
                || !plan.valid()
                || !plan.required()
                || blank(plan.stageLabel())
                || blank(plan.groupLabel())
                || plan.minSelections() < 0
                || plan.maxSelections() < plan.minSelections()
                || plan.selectedCount() < 0
                || plan.selectedCount() > plan.maxSelections()) {
            return null;
        }
        return new OpenAiDeCoachContext.Decision(
                compact(plan.stageLabel()),
                compact(plan.groupLabel()),
                plan.minSelections(),
                plan.maxSelections(),
                plan.selectedCount());
    }

    public OpenAiDeCoachContext.Orientation personalizationOrientation(
            LandscapeSummary curriculum,
            PersonalizationPlan plan,
            String communicationLocale) {
        if (plan == null || !plan.valid() || !plan.required()) {
            return null;
        }
        String curriculumLabel = curriculum == null
                ? null
                : fallback(curriculum.getTitle(), curriculum.getSubject());
        String establishedContext = blank(curriculumLabel)
                ? null
                : text(
                        communicationLocale,
                        "Du bist im Curriculum „" + compact(curriculumLabel) + "“.",
                        "You are using the “" + compact(curriculumLabel) + "” curriculum.");
        List<OpenAiDeCoachContext.OpenQuestion> openQuestions = plan.pendingDecisions().stream()
                .filter(prompt -> prompt != null && !blank(prompt.groupLabel()))
                .map(prompt -> new OpenAiDeCoachContext.OpenQuestion(
                        compact(fallback(prompt.stageLabel(), prompt.groupLabel())),
                        compact(prompt.groupLabel())))
                .toList();
        if (blank(establishedContext) && openQuestions.isEmpty()) {
            return null;
        }
        return new OpenAiDeCoachContext.Orientation(establishedContext, openQuestions);
    }

    private OpenAiDeCoachContext.OrientationOutlook orientationOutlook(
            FrontierGoal activeGoal,
            OrientationOutlook authoritativeOutlook) {
        if (!isOrientationGoal(activeGoal)
                || authoritativeOutlook == null
                || authoritativeOutlook.orientationGoalId() == null
                || !authoritativeOutlook.orientationGoalId().equals(activeGoal.id())
                || authoritativeOutlook.paths() == null) {
            return null;
        }
        List<OpenAiDeCoachContext.OrientationPath> paths = authoritativeOutlook.paths().stream()
                .filter(Objects::nonNull)
                .limit(4)
                .map(path -> new OpenAiDeCoachContext.OrientationPath(
                        compact(path.pathId()),
                        compact(path.title()),
                        compact(path.learningOutlook()),
                        path.practicalContexts() == null
                                ? List.of()
                                : path.practicalContexts().stream()
                                        .filter(Objects::nonNull)
                                        .map(this::compact)
                                        .filter(value -> !blank(value))
                                        .distinct()
                                        .limit(3)
                                        .toList(),
                        path.representativeGoals() == null
                                ? List.of()
                                : path.representativeGoals().stream()
                                        .filter(Objects::nonNull)
                                        .map(OrientationOutlook.GoalReference::title)
                                        .filter(Objects::nonNull)
                                        .map(this::compact)
                                        .filter(value -> !blank(value))
                                        .distinct()
                                        .limit(4)
                                        .toList()))
                .filter(path -> !blank(path.pathId())
                        && !blank(path.title())
                        && !blank(path.learningOutlook())
                        && !path.practicalContexts().isEmpty()
                        && !path.representativeGoalTitles().isEmpty())
                .toList();
        return paths.size() < 2 ? null : new OpenAiDeCoachContext.OrientationOutlook(paths);
    }

    private List<OpenAiDeCoachContext.Option> personalizationOptions(
            List<PersonalizationPlan.Option> source,
            String rootLandscapeId,
            String communicationLocale) {
        List<OpenAiDeCoachContext.Option> options = new ArrayList<>();
        for (PersonalizationPlan.Option option : source) {
            if (option == null) {
                continue;
            }
            if (option.kind() == PersonalizationPlan.OptionKind.COMPLETE_GROUP) {
                add(options, new OpenAiDeCoachContext.Option(
                        "personalization",
                        option.optionId(),
                        text(communicationLocale, "Auswahl abschließen", "Complete selection"),
                        text(
                                communicationLocale,
                                "Schließt nur die aktuelle Auswahlgruppe ab und übernimmt keine weitere fachliche Option.",
                                "Completes only the current selection group without choosing another subject option."),
                        List.of(),
                        List.of(),
                        null));
                continue;
            }
            if (option.kind() == PersonalizationPlan.OptionKind.SCOPE_VALUE) {
                String scopeLabel = localizedAuthoredLabel(
                        fallback(option.scopeLabel(), option.scopeValue()),
                        option.scopeLabelEn(),
                        communicationLocale);
                add(options, new OpenAiDeCoachContext.Option(
                        "personalization",
                        option.optionId(),
                        scopeLabel,
                        null,
                        List.of(),
                        List.of(),
                        null));
                continue;
            }
            String landscapeId = option.landscapeId();
            if (blank(landscapeId)) {
                continue;
            }
            boolean selectionOnly = blank(option.filterId());
            boolean rootOption = landscapeId.equals(rootLandscapeId);
            String landscapeLabel = localizedAuthoredLabel(
                    fallback(option.landscapeLabel(), landscapeId),
                    option.landscapeLabelEn(),
                    communicationLocale);
            String filterLabel = selectionOnly
                    ? null
                    : localizedAuthoredLabel(
                            fallback(option.filterLabel(), option.filterId()),
                            option.filterLabelEn(),
                            communicationLocale);
            add(options, new OpenAiDeCoachContext.Option(
                    "personalization",
                    option.optionId(),
                    selectionOnly
                            ? landscapeLabel
                            : rootOption
                            ? filterLabel
                            : landscapeLabel + " – " + filterLabel,
                    null,
                    List.of(),
                    List.of(),
                    null));
        }
        return List.copyOf(options);
    }

    private List<OpenAiDeCoachContext.Option> stateOptions(
            UnifiedLearnerStateResponse state,
            String requiredAction,
            FrontierGoal activeGoal,
            PersonalizationPlan personalizationPlan,
            String communicationLocale) {
        StateMachineInfo machine = state.stateMachine();
        if (machine == null || blank(requiredAction)) {
            return List.of();
        }
        List<OpenAiDeCoachContext.Option> options = new ArrayList<>();
        switch (requiredAction) {
            case "setCurriculum" -> {
                if (machine.curriculumOptions() != null) {
                    for (LandscapeSummary item : machine.curriculumOptions()) {
                        add(options, curriculumOption(item));
                    }
                }
            }
            case "setPersonalization" -> {
                String rootLandscapeId = state.curriculum() == null
                        ? null
                        : state.curriculum().getCurriculumId();
                options.addAll(personalizationOptions(
                        personalizationPlan,
                        rootLandscapeId,
                        communicationLocale));
            }
            case "setScope", "setActiveGoal" -> {
                String kind = "setScope".equals(requiredAction) ? "scope" : "goal";
                if (machine.goalOptions() != null) {
                    for (FrontierGoal item : machine.goalOptions()) {
                        add(options, goalOption(item, kind));
                    }
                }
            }
            case "chooseMemoryMode" -> {
                if (machine.modeOptions() != null) {
                    for (LearningModeOption mode : machine.modeOptions()) {
                        if (mode == null || blank(mode.action())) {
                            continue;
                        }
                        String goalId = blank(mode.goalId()) && activeGoal != null ? activeGoal.id() : mode.goalId();
                        boolean english = OpenAiCoachLocale.isEnglish(communicationLocale);
                        String title = switch (mode.action()) {
                            case "openCockpitPractice", "startMemoryPractice" -> english
                                    ? "Learn with flashcards"
                                    : "Karteikarten lernen";
                            case "startVerifiedRecall" -> english
                                    ? "Check with the learning coach"
                                    : "Mit Lerncoach prüfen";
                            default -> fallback(mode.title(), mode.action());
                        };
                        String description = switch (mode.action()) {
                            case "openCockpitPractice", "startMemoryPractice" -> english
                                    ? "Learn due flashcards directly here in the chat, one card at a time."
                                    : "Lerne fällige Karteikarten direkt hier im Chat, Karte für Karte.";
                            case "startVerifiedRecall" -> english
                                    ? "Strict recall without hints."
                                    : "Harte Abfrage ohne Hilfestellung.";
                            default -> compact(mode.description());
                        };
                        String action = switch (mode.action()) {
                            case "openCockpitPractice", "startMemoryPractice" ->
                                OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE;
                            default -> mode.action();
                        };
                        options.add(new OpenAiDeCoachContext.Option(
                                "memoryMode",
                                fallback(mode.id(), mode.action()),
                                title,
                                description,
                                blank(goalId) ? List.of() : List.of(goalId),
                                List.of(),
                                action));
                    }
                }
            }
            default -> {
                // Teaching and mutation states do not need a selection payload.
            }
        }
        return List.copyOf(options);
    }

    public OpenAiDeCoachContext.Curriculum curriculumSummary(LandscapeSummary curriculum) {
        return curriculum == null
                ? null
                : new OpenAiDeCoachContext.Curriculum(
                        curriculum.getCurriculumId(),
                        curriculum.getTitle(),
                        curriculum.getSubject());
    }

    private OpenAiDeCoachContext.ActiveGoal activeGoal(
            LandscapeSummary curriculum,
            FrontierGoal goal,
            OpenAiDeCoachContext.ExamTask exam) {
        if (goal == null) {
            return null;
        }
        return new OpenAiDeCoachContext.ActiveGoal(
                goal.id(),
                goal.title(),
                goal.description(),
                goal.type(),
                visibleNodeKind(goal),
                goal.semanticKind(),
                cockpitUrl(curriculum == null ? null : curriculum.getCurriculumId(), goal.id()),
                exam);
    }

    private record ExamPresentation(OpenAiDeCoachContext.ExamTask task, OpenAiDeCoachContext.GoalVisualization figure) {}

    private ExamPresentation examPresentation(
            FrontierGoal visibleGoal, FrontierGoal sourceGoal, String locale, String visualizationCurriculumId) {
        if (visibleGoal == null || visibleGoal.examData() == null) {
            return new ExamPresentation(null, null);
        }
        ExamData released = visibleGoal.examData();
        String task = released.getTaskContent();
        if (sourceGoal != null && Objects.equals(visibleGoal.id(), sourceGoal.id()) && sourceGoal.examData() != null) {
            // The common projection gates task release and removes protected scoring. Read only the
            // matching authored task text here to preserve every required figure in place.
            ExamData authored = sourceGoal.examData();
            task = OpenAiCoachLocale.isEnglish(locale) && !blank(authored.getTaskContentEn())
                    ? authored.getTaskContentEn() : authored.getTaskContent();
        }
        Double maxPoints = released.getScoring() == null ? null : released.getScoring().getMaxPoints();
        if (task == null) {
            return new ExamPresentation(new OpenAiDeCoachContext.ExamTask(null, maxPoints, false, false), null);
        }

        boolean hasImage = task.startsWith(IMAGE_PATH_PREFIX);
        boolean missingImage = false;
        if (hasImage) {
            int lineEnd = task.indexOf('\n');
            String legacyPath = task.substring(IMAGE_PATH_PREFIX.length(), lineEnd < 0 ? task.length() : lineEnd).strip();
            String remaining = lineEnd < 0 ? "" : task.substring(lineEnd + 1).stripLeading();
            missingImage = !ExamTaskFigures.isAsset(legacyPath);
            task = missingImage ? remaining : "![" + (OpenAiCoachLocale.isEnglish(locale) ? "Task figure" : "Aufgabenabbildung")
                    + "](" + legacyPath.replaceFirst("^/ai-assets/", "/assets/") + ")\n\n" + remaining;
        }

        ExamTaskFigures figures = ExamTaskFigures.parse(task);
        String content = figures.text();
        OpenAiDeCoachContext.GoalVisualization visualization = null;
        // Only a released task may supply its own image. Keep the Markdown intact on every fallback.
        if (!missingImage && !blank(visualizationCurriculumId) && !blank(visibleGoal.id())
                && "atomic".equalsIgnoreCase(visibleGoal.type())) {
            var figure = figures.singleOpeningFigure();
            if (figure != null) {
                visualization = new OpenAiDeCoachContext.GoalVisualization(
                        visibleGoal.id(), compact(fallback(visibleGoal.title(), visibleGoal.id())), null,
                        publicBaseUrl + figure.assetPath().replaceFirst("^/assets/", "/ai-assets/"),
                        compact(fallback(figure.altText(), text(locale, "Aufgabenabbildung", "Task figure")), 1_000),
                        cockpitUrl(visualizationCurriculumId, visibleGoal.id()));
                content = figure.remainingTask();
            }
        }
        return new ExamPresentation(new OpenAiDeCoachContext.ExamTask(
                stateProjection.projectReleasedEvaluationContent(content), maxPoints,
                hasImage || figures.hasImage(), missingImage || figures.missingImage()), visualization);
    }

    private List<OpenAiDeCoachContext.Goal> goals(List<FrontierGoal> goals) {
        if (goals == null || goals.isEmpty()) {
            return List.of();
        }
        return goals.stream()
                .filter(goal -> goal != null && !blank(goal.id()))
                .map(goal -> new OpenAiDeCoachContext.Goal(
                        goal.id(),
                        goal.title(),
                        CoachGoalOffer.choiceDescription(goal.description()),
                        goal.type(),
                        visibleNodeKind(goal),
                        goal.semanticKind(),
                        goal.reason()))
                .toList();
    }

    private List<OpenAiDeCoachContext.Resource> resources(
            LandscapeSummary curriculum,
            FrontierGoal goal) {
        if (goal == null || goal.resourceLinks() == null) {
            return List.of();
        }
        String cockpitUrl = cockpitUrl(curriculum == null ? null : curriculum.getCurriculumId(), goal.id());
        List<OpenAiDeCoachContext.Resource> resources = new ArrayList<>();
        for (GoalSourceLink link : goal.resourceLinks()) {
            if (link == null || blank(link.url())) {
                continue;
            }
            boolean visualization = "goal-visualization".equals(link.type())
                    && "image".equals(link.resourceType());
            if (visualization && blank(cockpitUrl)) {
                continue;
            }
            String type = fallback(link.type(), "resource");
            resources.add(new OpenAiDeCoachContext.Resource(
                    type,
                    fallback(link.title(), type),
                    visualization ? cockpitUrl : link.url(),
                    visualization ? "cockpit" : link.resourceType(),
                    visualization ? "SkillPilot" : link.provider(),
                    link.altText(),
                    visualization));
        }
        return List.copyOf(resources);
    }

    private OpenAiDeCoachContext.GoalVisualization goalVisualization(
            LandscapeSummary curriculum,
            FrontierGoal goal,
            String communicationLocale) {
        if (goal == null
                || !"atomic".equalsIgnoreCase(goal.type())
                || blank(goal.id())
                || goal.resourceLinks() == null) {
            return null;
        }
        GoalSourceLink visualization = goal.resourceLinks().stream()
                .filter(link -> link != null
                        && "goal-visualization".equals(link.type())
                        && "image".equals(link.resourceType())
                        && "primary".equals(link.role())
                        && GoalSourceLink.curatedImageStatus(link.reviewStatus())
                        && goal.id().equals(link.skillpilotId())
                        && !blank(link.url()))
                .findFirst()
                .orElse(null);
        if (visualization == null) {
            return null;
        }
        String imageUrl = publicAssetUrl(visualization.url());
        String cockpitUrl = cockpitUrl(
                curriculum == null ? null : curriculum.getCurriculumId(),
                goal.id());
        if (blank(imageUrl) || blank(cockpitUrl)) {
            return null;
        }
        String title = compact(fallback(goal.title(), goal.id()));
        return new OpenAiDeCoachContext.GoalVisualization(
                goal.id(),
                title,
                compact(goal.description()),
                imageUrl,
                compact(
                        fallback(
                                visualization.altText(),
                                text(
                                        communicationLocale,
                                        "Didaktische Visualisierung zum Lernziel „" + title + "“.",
                                        "Didactic visualisation for the learning goal “" + title + "”.")),
                        1_000),
                cockpitUrl);
    }

    private String visualizationInstruction(String locale) {
        return text(locale,
                " Beim vereinbarten Lernen an diesem Ziel, sobald weder Vertragsbestätigung noch Kartenaktion, "
                        + "Fachwechsel, fällige Ergebnisspeicherung oder Rückmeldung ansteht, verwende nur die jüngste Bildfreigabe. "
                        + "Rufe render_skillpilot_goal_visualization unmittelbar einmal mit goalVisualization.goalId "
                        + "und der stateVersion des Ergebnisses als expectedStateVersion auf. Wiederhole ein schon "
                        + "verwendetes Paar nur auf ausdrücklichen Wunsch nach demselben Bild mit frischer Freigabe. "
                        + "Bei einer Statusfrage oder Pause entfällt das Bild.",
                " When learning on this goal is agreed and no receipt, card action, subject change, mastery save or "
                        + "feedback is pending, use only the newest image authorization. Call "
                        + "render_skillpilot_goal_visualization once as the immediate next tool with "
                        + "goalVisualization.goalId and the result's stateVersion as expectedStateVersion. "
                        + "Repeat a previously used pair only on an explicit request for the same image with fresh "
                        + "authorization. Skip the image for a status question or pause.");
    }

    private String publicAssetUrl(String value) {
        if (blank(value)) {
            return null;
        }
        String normalized = value.trim();
        if (!normalized.startsWith(GOAL_VISUALIZATION_ASSET_PREFIX)
                || normalized.contains("..")
                || normalized.contains("\\")
                || normalized.contains("%")
                || normalized.contains("?")
                || normalized.contains("#")) {
            return null;
        }
        String absoluteUrl = publicBaseUrl + normalized;
        return goalVisualizationCacheRevision == null
                ? absoluteUrl
                : absoluteUrl + "?v=" + goalVisualizationCacheRevision;
    }

    private static String normalizedServerBuild(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String normalized = value.trim().toLowerCase(Locale.ROOT);
        return SERVER_BUILD_PATTERN.matcher(normalized).matches() ? normalized : null;
    }

    private OpenAiDeCoachContext.Progress progress(LearnerGoals goals) {
        if (goals == null) {
            return new OpenAiDeCoachContext.Progress(0, 0, null, null, false);
        }
        return new OpenAiDeCoachContext.Progress(
                goals.mastered_count(),
                goals.total_count(),
                goalProgress(goals.personalized()),
                goalProgress(goals.scope()),
                goals.scope_completed());
    }

    private OpenAiDeCoachContext.GoalProgress goalProgress(GoalStats stats) {
        return stats == null
                ? null
                : new OpenAiDeCoachContext.GoalProgress(stats.mastered_atomic(), stats.total_atomic());
    }

    private OpenAiDeCoachContext.Completion completion(UnifiedLearnerStateResponse state) {
        LearnerGoals goals = state.goals();
        boolean scopeComplete = goals != null && goals.scope_completed();
        GoalStats curriculum = goals == null ? null : goals.personalized();
        boolean curriculumComplete = curriculum != null
                && curriculum.total_atomic() > 0
                && curriculum.mastered_atomic() >= curriculum.total_atomic();
        return new OpenAiDeCoachContext.Completion(scopeComplete, curriculumComplete);
    }

    private List<String> nextAllowedTools(
            String requiredAction,
            FrontierGoal activeGoal,
            boolean goalVisualizationAvailable) {
        List<String> tools = new ArrayList<>();
        tools.add(OpenAiDeV1McpContractAdapter.GET_CONTEXT);
        // Navigation is conditional on an explicit learner request to change
        // the current setup or goal. It is globally available, but it is not
        // an automatic next state-machine action and must therefore never be
        // advertised as one.
        if (requiredAction != null) {
            switch (requiredAction) {
                case "setCurriculum", "setPersonalization" -> {
                    // Level-2 configuration is WebGUI-owned in V1. The MCP
                    // adapter fails closed before such a context is exposed.
                }
                case "setScope" -> tools.add(OpenAiDeV1McpContractAdapter.SET_SCOPE);
                case "setActiveGoal" -> tools.add(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL);
                case "orientActiveGoal", "teachActiveGoal", "setMastery" -> {
                    // Mastery depends on conversation-local evidence, never on
                    // feedback transferred to Core. It remains globally available but
                    // is deliberately not advertised as an immediate state action.
                }
                case "chooseMemoryMode" -> {
                    if (isMemoryGoal(activeGoal)) {
                        tools.add(OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE);
                        tools.add(OpenAiDeV1McpContractAdapter.START_RECALL);
                    }
                }
                default -> {
                    // The context itself remains the safe recovery operation.
                }
            }
        }
        if (isExamGoal(activeGoal)) {
            tools.add(OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION);
        }
        if (goalVisualizationAvailable) {
            tools.add(OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION);
        }
        return List.copyOf(tools.stream().distinct().toList());
    }

    private String interactionMode(
            String requiredAction,
            FrontierGoal goal,
            List<OpenAiDeCoachContext.Option> options,
            OpenAiDeCoachContext.Completion completion) {
        if (goal == null && completion.curriculumComplete()) {
            return "complete";
        }
        if (!options.isEmpty()) {
            return "selection";
        }
        if (isExamGoal(goal)) {
            return "exam";
        }
        if (isMemoryGoal(goal)) {
            return "verifiedRecall";
        }
        if (isOrientationGoal(goal)) {
            return "orientation";
        }
        if ("setPersonalization".equals(requiredAction)) {
            return "selection";
        }
        return "chat";
    }

    private List<String> policies(
            String interactionMode,
            boolean examHasImage,
            OpenAiDeCoachContext.Orientation orientation,
            String communicationLocale) {
        if (OpenAiCoachLocale.isEnglish(communicationLocale)) {
            return englishPolicies(interactionMode, examHasImage, orientation);
        }
        List<String> policies = new ArrayList<>(List.of(
                "Der jüngste SkillPilot-Kontext ist die einzige Autorität. Erfinde keine Ziele, Optionen, Zustände, Fortschrittswerte oder Abläufe.",
                "Nenne in sichtbaren Antworten keine Tool-, API-, JSON- oder Feldnamen und keine technischen IDs. Fordere niemals OAuth-Tokens oder die dauerhafte SkillPilot-ID an und gib sie nie aus.",
                "Kommentiere Setup, Ablaufreihenfolge und Speicherung nicht didaktisch. Sobald Unterricht erlaubt ist, richte die sichtbare Kommunikation ausschließlich auf das Lernen.",
                "Verwende ausschließlich vom Backend gelieferte URLs wortgetreu. Konstruiere keine Links aus IDs und hänge keine Tokens oder SkillPilot-IDs an. Fehlt ein freigegebener Link, gib keinen Link aus.",
                "Schreibe Mathematik ausschließlich mit \\(...\\) inline und \\[...\\] abgesetzt; verwende niemals Dollar-Delimiter.",
                FormulaDisplayGuidance.DE,
                "Nenne Fortschritt ausschließlich aus dem frisch gelieferten progress und zuerst für den aktuellen Lernumfang. Nenne breitere Werte nur auf Nachfrage und schätze niemals.",
                "Nach gespeichertem Zielabschluss nenne im Angebot den exakten Titel des vom Backend aktivierten Nachfolgers, sofern keine Pause und kein Ende gewünscht ist. Frage, ob damit weitergegangen werden soll, nicht offen nach einem neuen Thema. Nenne den Titel nach der Rückmeldung; beginne Inhalt und Lernbild erst nach Zustimmung. Ohne aktiven Nachfolger folge nur den gelieferten Abschluss-, Planhinweisen und Optionen.",
                "Schließe jede beendete Aufgabe bewusst ab, unabhängig von der Autopilot-Einstellung. Entscheide bei einem gewöhnlichen Lernziel oder einer vollständig bewerteten Prüfung intern anhand der Leistung und speichere belegten Erfolg sofort, ohne separate Abschlusszustimmung. Behaupte die Speicherung erst nach bestätigtem Erfolg. Gib dann konkrete Rückmeldung, biete Rückfragen oder Weitergehen an und warte die Antwort ab. Bei Rückfragen bleibe beim aktuellen Inhalt; respektiere eine Pause. Eine neue Aufgabe oder ihr Lernbild erscheint erst nach erkennbarer Zustimmung zum Weitergehen. Ein bloßes Weitergehen ändert kein feststehendes Urteil. Eine reine Pause ohne neue Evidenz benötigt keinen Schreibzugriff; ausreichende Leistung zusammen mit einem Pausenwunsch wird zuerst gespeichert. Orientierung und Verified Recall behalten ihre gesonderte Abschlusszustimmung. Ein gelöster Einzelfall belegt noch nicht das gesamte Lernziel. Frage auch am tatsächlichen Ende passend nach Abschluss, ohne eine nächste Aufgabe zu unterstellen.",
                "Behaupte eine Zustandsänderung nur nach bestätigtem Backend-Erfolg. Bei einem Konflikt lade den Kontext genau einmal neu; nach einem Schemafehler beim Prüfungsbewertungs-Leseaufruf nach vollständiger Abgabe korrigiere dessen Argumente genau einmal anhand des tatsächlich veröffentlichten Schemas. Diese Ausnahme erlaubt keine Schreibwiederholung. Bei Authentifizierungs-, anderen oder wiederholten Schema-, Speicher- oder wiederholten Konfliktfehlern stoppe die strukturierte Arbeit transparent."));
        switch (interactionMode) {
            case "orientation" -> policies.addAll(List.of(
                    "Orientierungsmodus: Nenne zuerst den exakten Titel des aktiven Lernziels, nicht dessen Beschreibung. Nutze danach ausschließlich orientationOutlook als autoritativen Überblick über das, was dieses Lernziel eröffnet: Zeige knapp alle gelieferten Themenbereiche, was dort tatsächlich gelernt wird, repräsentative spätere Meilensteine und wofür das praktisch relevant ist. Erfinde, ergänze oder vermische keine Themenbereiche, Anwendungen oder Folgethemen. Fehlt orientationOutlook, bleibe allgemein beim aktiven Ziel und biete nur an, direkt weiterzugehen.",
                    OrientationPurposeGuidance.DE,
                    "Prüfe weder Vorwissen noch Begriffe, Rechenverfahren oder anderes inhaltliches Detailwissen. Stelle keine Wissens-, Übungs-, Transfer-, Recall- oder Prüfungsaufgabe, fordere keinen Feynman-Teach-back und bewerte keine Antwort fachlich als richtig oder falsch.",
                    "Lade nach dem kurzen Überblick zu einer niedrigschwelligen Reaktion ein, etwa was davon neugierig macht oder ob die lernende Person weitergehen möchte. Eine Antwort, die nur einen angebotenen Themenbereich wie „Smartphone und KI“ nennt, beginnt das motivierende Gespräch; sie ist noch kein Abschluss und kein Auftrag zum Zielwechsel. Ordne eine freie Interessenangabe nur dann einem Themenbereich zu, wenn genau ein gelieferter eindeutig passt; frage sonst nach und rate niemals eine pathId.",
                    "Greife den Themenbereich, der die lernende Person neugierig macht, konkret auf: Zeige zwei bis vier seiner gelieferten Lernmeilensteine zusammen mit den praktischen Kontexten und stelle eine aktive persönliche Anschlussfrage ohne fachlich richtige oder falsche Antwort. Eine inhaltliche Reaktion oder Bitte um direktes Weitergehen begründet Abschlussbereitschaft, aber ist noch nicht die Antwort auf die Abschlussbesprechung: Gib eine positive Zusammenfassung, biete Rückfragen oder Abschluss an und warte auf eine weitere Lernendenantwort. Speichere erst nach dieser Zustimmung; eine bloße inhaltsfreie Bestätigung oder das bloße Nennen eines Themenbereichs genügt nicht. Ging das Gespräch um einen Themenbereich, übergib beim Abschluss die pathId dieses Eintrags unverändert als orientationPathId; SkillPilot startet dessen erstes Einstiegsziel unter den aktuell angebotenen Lernzielen nur, wenn die lernende Person das nächste Ziel wählt (AutoPilot aus, kein befolgter Lernplan) und der Abschluss keinen Nachfolger gestartet hat. Sonst bleibt der Abschluss erfolgreich und SkillPilot liefert den Nachfolger des Backends oder die normal angebotenen Lernziele. Lasse orientationPathId nur weg, wenn ausdrücklich direkt weitergegangen werden soll, ohne dass ein Themenbereich besprochen wurde. Ein pauschales „Spannend“ mit sofortiger unverbundener Zielliste ist verboten. Dieser Abschluss belegt niemals fachliche Kompetenz."));
            case "chat" -> policies.addAll(List.of(
                    "Arbeite dialogisch an genau einem bestätigten atomischen Ziel. Nenne zuerst seinen exakten Titel. Lade zu einer ersten Idee ein oder biete eine Erklärung an. Ist das Konzept neu, besteht Unsicherheit oder wird um Hilfe gebeten, erkläre es direkt mit einem konkreten Beispiel. Knüpfe an den Gedankengang an, beantworte Rückfragen und lass zuhören, skizzieren oder in eigenen Worten erklären. Nutze zum Üben die gelieferte Aufgabenstellung, wenn vorhanden. Unterscheide Denkfehler von Flüchtigkeitsfehlern. Gib nie die Lösung der nächsten Aufgabe vor. Nutze nach einem Beispiel einen anderen Fall zur unabhängigen Übung.",
                    "Bewerte die fachliche Bedeutung statt den Wortlaut. Rekonstruiere ungewöhnliche Wege fair und korrigiere nur tatsächlich falsche oder unbegründete Schritte; ausdrücklich verlangte Formate und Inhalte bleiben bindend.",
                    "Nutze bei ausdrücklich visuell, grafisch oder für GeoGebra markierten Zielen eine gelieferte sichtbare Ressource und lasse dort beobachten, eingeben, verändern oder ablesen; ersetze die geforderte Interaktion nicht durch reinen Text.",
                    "Speichere Mastery nur nach zwei unabhängigen Checks, etwa Erklärung plus neue Anwendung, oder nach echtem mehrschrittigem Transfer in verändertem Kontext. Prüfe alle Aspekte eines mehrteiligen Ziels; Selbsteinschätzung, Wiederholung und derselbe vorgerechnete Fall genügen nicht. Entscheide intern und speichere ausreichende Evidenz sofort ohne separate Abschlusszustimmung. Erst nach bestätigtem Speichern gib konkrete Rückmeldung zum Lösungsweg und Ergebnis, biete Rückfragen oder Weitergehen an und warte auf die Antwort. Das Urteil bleibt bestehen, außer bei neuer fachlicher Leistung, tatsächlichem Bewertungsfehler. Sende ausschließlich strukturierte Abschlussdaten; Antworten, Bewertungsbegründungen und Rückmeldungen bleiben im Chat. Ist die Kompetenz noch nicht gezeigt, bleibe beim aktiven Ziel. Hilf bei einer noch laufenden Aufgabe mit einer kurzen Zusatzfrage, einem gezielten Hinweis oder Teilschritt; fordere nach einem Fehler Korrektur und neue Evidenz. Nach einer abgeschlossenen Aufgabe beginne eine passende neue Aufgabe erst nach Rückmeldung und Zustimmung zum Weitergehen. Cluster- und Memorierungsziele werden nie manuell gemeistert."));
            case "exam" -> policies.addAll(List.of(
                    "Prüfungsmodus: Gib die ganze Aufgabe wortgetreu aus, wenn sie in der Gesprächssprache steht, sonst als treue Übersetzung, und ändere sonst nur Dollar-TeX-Begrenzer. Gib keine Hinweise, Teilantworten, Lösungen oder Scaffolds und stelle während der Prüfung keine Rückfragen.",
                    "Lade Lösung und Raster erst nach einer vollständigen sichtbaren Abgabe. Bewerte nur sichtbare Arbeit kriteriumsbezogen; die Musterlösung ist keine Wortlautvorgabe. Gleichwertige Wege, Darstellungen, Rundungen und Begründungen zählen voll, sofern die Aufgabe nichts Bestimmtes verlangt.",
                    "Ordne jeden Punktabzug konkret zu. Unterstelle bei Unleserlichkeit keinen Fachfehler. Lege Punktzahl und Ergebnis nach vollständiger Bewertung fest. Speichere bei Bestehen mit mindestens der ausgewiesenen Bestehenspunktzahl sofort Mastery mit der unveränderten evaluationCapability und earnedPoints, ohne separate Abschlusszustimmung. Behaupte Speicherung erst nach bestätigtem Erfolg. Bei Nichtbestehen speichere weder Versuch noch Mastery; dieselbe Prüfung darf unbegrenzt wiederholt werden. Gib danach die vollständige Rückmeldung und Punktzahl aus, besprich Aufgabe und Musterlösung, biete Rückfragen oder Weitergehen an und warte auf die Antwort. Bloßes Weitergehen ändert das Urteil nicht; nur neue fachliche Leistung oder ein tatsächlicher Bewertungsfehler rechtfertigen eine Neubewertung. Antworten, Bewertungsbegründungen und Rückmeldungen bleiben ausschließlich im Chat."));
            case "verifiedRecall" -> policies.addAll(List.of(
                    "Verified Recall: Zeige den vollständigen Fragenbatch in Reihenfolge und warte auf alle Antworten. Lade jede Sollantwort erst nach der zugehörigen Lernendenantwort.",
                    "Vergleiche fachlich und akzeptiere gleichwertige Formulierungen. Gib zum vollständigen Batch Rückmeldung, biete Rückfragen oder Abschluss an und warte auf Zustimmung vor dem atomaren Speichern; passed=true nur bei richtiger Antwort ohne Hilfe. Zeige den nächsten Batch und sein Bild erst nach Zustimmung zum Weitergehen. Prüfe dieselbe Karte höchstens einmal pro Tag und speichere keine zusätzliche manuelle Mastery."));
            case "selection" -> {
                policies.add(
                        "Behandle einen natürlichen Mehrfachwunsch als fortgeltende Absicht. Wende jeden eindeutig bestimmten frischen Schritt direkt an und frage nur die tatsächlich offene Auswahl. Kandidaten sind noch keine aktiven Ziele.");
                if (orientation != null) {
                    policies.add(
                            "Nenne zuerst knapp den bestätigten Einstiegskontext. Frage danach alle als noch offen "
                                    + "aufgeführten Angaben gemeinsam ab. Die lernende Person darf mehrere Angaben "
                                    + "in beliebiger Reihenfolge oder nur einen Teil davon nennen. Merke eindeutige "
                                    + "Angaben als fortgeltende Absicht; speichere trotzdem nur die aktuelle "
                                    + "veröffentlichte Option und lade vor jedem weiteren Schritt den frischen Kontext.");
                }
            }
            case "complete" -> policies.add(
                    "Nenne nur frisch gelieferte Fortschrittswerte und zuerst den aktuellen Lernumfang. Würdige einen Abschluss kurz und biete ausschließlich gelieferte Folgeoptionen an; erfinde keine neuen Ziele.");
            default -> {
                // The common safety and recovery policies apply in every mode.
            }
        }
        if ("exam".equals(interactionMode) && examHasImage) {
            policies.add("Zeige die gelieferten Aufgabenabbildungen an ihrer Stelle im Aufgabentext. "
                    + "Wenn missingRequiredImage=true oder die lernende Person eine nötige Abbildung im Chat nicht "
                    + "sehen kann, pausiere dieselbe Prüfung. Erfinde keine Bilddetails und bewerte keinen Versuch.");
        }
        return List.copyOf(policies);
    }

    private String instruction(
            String requiredAction,
            FrontierGoal goal,
            List<OpenAiDeCoachContext.Option> options,
            OpenAiDeCoachContext.Decision decision,
            OpenAiDeCoachContext.Orientation orientation,
            OpenAiDeCoachContext.Completion completion,
            boolean examHasImage,
            String communicationLocale) {
        if (OpenAiCoachLocale.isEnglish(communicationLocale)) {
            return englishInstruction(
                    requiredAction,
                    goal,
                    options,
                    decision,
                    orientation,
                    completion,
                    examHasImage);
        }
        if (goal == null && completion.curriculumComplete()) {
            return "Der personalisierte Lehrplan ist vollständig abgeschlossen. Gratuliere kurz, nenne nur frisch "
                    + "gelieferte Fortschrittswerte und erfinde kein weiteres Lernziel.";
        }
        String goalAnnouncement = goalAnnouncement(goal, false);
        if ("chooseMemoryMode".equals(requiredAction) && !options.isEmpty()) {
            return goalAnnouncement
                    + "Während Rückmeldung, Rückfragen oder einer Pause biete keinen neuen Lernmodus an. "
                    + "Erst bei vereinbartem Weitergehen frage nach dem Lernmodus, wenn der Wunsch nicht "
                    + "bereits eindeutig ist. Die exakte "
                    + "Antwort „Karteikarten lernen“, ein eindeutig gleichbedeutender Wunsch oder die Optionsaktion "
                    + OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE
                    + " bestätigt das Karteikartenlernen. Wenn nextAllowedTools dieses Werkzeug enthält, rufe es "
                    + "genau einmal unmittelbar als nächste Aktion mit activeGoal.goalId und stateVersion auf, noch "
                    + "vor jeder sichtbaren Antwort. Die Komponente zeigt Vorder- und Rückseite und speichert "
                    + "ausschließlich die gewählte Wiederholungsbewertung. Behaupte weder Zielabschluss noch "
                    + "Beherrschung. Vermute niemals, dass die Komponente nicht verfügbar sei. Biete "
                    + "activeGoal.cockpitUrl nur nach einem tatsächlich fehlgeschlagenen Aufruf dieses Werkzeugs, "
                    + "bei fehlender Freigabe im neuesten Kontext oder auf ausdrücklichen Cockpit-Wunsch an. Bei "
                    + "startVerifiedRecall starte die harte Abrufprüfung, zeige den ganzen Fragenbatch und warte "
                    + "auf alle Antworten.";
        }
        if (isExamGoal(goal)) {
            String imageInstruction = examHasImage
                    ? "Zeige alle gelieferten Aufgabenabbildungen im Chat in der vorgegebenen Reihenfolge und Position. "
                            + "Pausiere bei missingRequiredImage=true oder einer im Chat fehlenden Pflichtabbildung. "
                    : "";
            return goalAnnouncement + "Prüfungsmodus: " + imageInstruction
                    + "Gib taskContent vollständig aus: wortgetreu, wenn er in der Gesprächssprache steht, sonst als treue "
                    + "Übersetzung; ändere sonst nur Dollar-TeX-Begrenzer. " + ExamAttemptGuidance.DE + " Gib keine "
                    + "lösungslenkenden Hinweise und stelle während der Bearbeitung keine Nachfragen. Warte auf eine vollständige sichtbare "
                    + "Abgabe. Lade erst danach mit "
                    + OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION
                    + " die freigegebene Bewertungsgrundlage und bewerte abschließend.";
        }
        if (isMemoryGoal(goal)) {
            return goalAnnouncement
                    + "Lernkartenziel: Verwende für normales Karteikartenlernen ausschließlich die eigene "
                    + "Kartenkomponente; ihre Wiederholungsbewertungen sind kein Beherrschungsnachweis. Für die "
                    + "harte Lerncoach-Prüfung starte Verified Recall, zeige den ganzen Fragenbatch und warte auf "
                    + "alle Antworten. Lade Sollantworten erst danach, gib Rückmeldung zum vollständigen Batch, "
                    + "biete Rückfragen oder Abschluss an und warte vor dem atomaren Speichern. Beginne einen "
                    + "nächsten Batch nur nach Zustimmung zum Weitergehen.";
        }
        if (isOrientationGoal(goal)) {
            return goalAnnouncement
                    + "Motivierende Orientierung: Gib zuerst einen knappen Überblick über alle in orientationOutlook "
                    + "gelieferten Themenbereiche: was dort tatsächlich gelernt wird, welche repräsentativen "
                    + "Meilensteine folgen und wofür das praktisch nützlich ist. Alle Themenbereiche gehören dazu "
                    + "und werden gelernt; nenne sie nie Pfade oder Richtungen und stelle keinen als Wahl des "
                    + "weiteren Lernwegs dar. Verwende ausschließlich diese Daten und erfinde "
                    + "keine Themenbereiche oder Anwendungen. Fehlt der Überblick, bleibe allgemein und biete nur "
                    + "direktes Weitergehen an. Frage danach "
                    + "niedrigschwellig, was neugierig macht oder ob die lernende Person direkt weiterlernen möchte. "
                    + "Eine Antwort, die nur einen angebotenen Themenbereich nennt, beginnt erst das motivierende "
                    + "Gespräch. Greife diesen Themenbereich konkret auf, zeige zwei bis vier seiner gelieferten "
                    + "Meilensteine und praktischen Kontexte, und stelle eine aktive "
                    + "persönliche Anschlussfrage ohne fachlich richtige oder falsche Antwort. Prüfe kein Vorwissen "
                    + "oder Detailwissen. Nach einer inhaltlichen Reaktion oder Bitte um direktes Weitergehen "
                    + "gib eine positive Zusammenfassung, biete Rückfragen oder Abschluss an und warte auf eine "
                    + "weitere Antwort. Speichere den Orientierungsabschluss erst danach; eine inhaltsfreie Bestätigung genügt "
                    + "nicht. Springe nach einer bloßen "
                    + "Interessenangabe nicht zu einer unverbundenen Zielliste und behaupte keine Fachkompetenz. "
                    + "Ging das Gespräch um einen Themenbereich, übergib beim Abschluss dessen pathId unverändert "
                    + "als orientationPathId. "
                    + "SkillPilot startet dessen erstes Einstiegsziel unter den angebotenen Lernzielen nur, wenn die "
                    + "lernende Person das nächste Ziel wählt und der Abschluss keinen Nachfolger gestartet hat; sonst "
                    + "bleibt der Abschluss erfolgreich und der Nachfolger des Backends oder die normal angebotenen "
                    + "Lernziele werden geliefert. Lasse den Wert nur bei ausdrücklich gewünschtem direkten Weitergehen ohne "
                    + "besprochenen Themenbereich weg.";
        }
        if (blank(requiredAction)) {
            return goalAnnouncement
                    + "Es ist keine weitere Backend-Aktion erforderlich. Lade bei Zweifel den aktuellen Kontext neu.";
        }
        return switch (requiredAction) {
            case "setPersonalization" -> personalizationInstruction(
                    decision,
                    options,
                    orientation,
                    communicationLocale);
            case "setCurriculum", "setScope", "setActiveGoal", "chooseMemoryMode" ->
                    options.isEmpty()
                            ? "Für den erforderlichen Schritt sind keine sicheren Optionen vorhanden. Lade den Kontext neu."
                            : "Behandle einen natürlichen Mehrfachwunsch in diesem Assistententurn als fortgeltende Absicht. "
                                    + "Wende einen fachlich eindeutigen Treffer direkt an, lade den Folgezustand und frage "
                                    + "nur eine tatsächlich offene Auswahl nach.";
            case "orientActiveGoal" ->
                    goalAnnouncement
                            + "Führe die motivierende Orientierung ohne fachliche Prüfung durch. Eine bloße Auswahl "
                            + "einer angebotenen Möglichkeit startet erst die aktive Vertiefung. Speichere den "
                            + "Orientierungsabschluss erst nach inhaltlicher Reaktion oder direktem Weiterwunsch, "
                            + "einer anschließenden positiven Abschlussbesprechung und einer weiteren "
                            + "Lernendenantwort mit Zustimmung; "
                            + "behaupte dabei keine fachliche Mastery.";
            case "teachActiveGoal", "setMastery" ->
                    goalAnnouncement
                            + "Dieses Lernziel ist bereits von SkillPilot ausgewählt. Beginne nur dann damit, "
                            + "wenn keine Abschlussfrage zum bisherigen Inhalt offen ist und die lernende Person "
                            + "weitergehen möchte. Biete keine anderen Lernziele an. "
                            + "Alle früher im Gespräch genannten Zieloptionen sind durch diesen aktuellen "
                            + "Folgezustand ungültig. "
                            + "Arbeite dialogisch am aktiven Lernziel. Anerkenne fachlich gleichwertige korrekte Lösungswege, "
                            + "Darstellungen und Begründungen; ausdrücklich verlangte Formate bleiben verbindlich. "
                            + "Speichere Mastery erst nach zwei unabhängigen Checks oder echtem Transfer in einem "
                            + "veränderten Kontext und Prüfung aller Zielaspekte. Entscheide intern und speichere "
                            + "belegten Erfolg sofort ohne separate Abschlusszustimmung. Gib erst nach bestätigtem "
                            + "Speichern Rückmeldung, biete Rückfragen oder Weitergehen an und warte auf die Antwort. "
                            + "Ein bloßes Weitergehen ist keine neue Evidenz. Formuliere konkrete Rückmeldung zu Lösungsweg und "
                            + "Ergebnis ausschließlich im Chat; sende keine Gesprächsinhalte an SkillPilot.";
            default -> "Folge ausschließlich der angezeigten erforderlichen Aktion und lade danach den Kontext neu.";
        };
    }

    private List<String> englishPolicies(
            String interactionMode,
            boolean examHasImage,
            OpenAiDeCoachContext.Orientation orientation) {
        List<String> policies = new ArrayList<>(List.of(
                "The newest SkillPilot context is the sole authority. Never invent goals, options, states, progress values, or workflows.",
                "Do not mention tool, API, JSON, or field names or technical IDs in visible answers. Never request or expose OAuth tokens or the permanent SkillPilot ID.",
                "Do not comment didactically on setup, workflow ordering, or persistence. Once teaching is permitted, keep visible communication exclusively focused on learning.",
                "Use only backend-provided URLs and reproduce them verbatim. Never construct links from IDs or append tokens or SkillPilot IDs. If no approved link is available, do not output a link.",
                "Write mathematics only with \\(...\\) inline and \\[...\\] displayed; never use dollar delimiters.",
                FormulaDisplayGuidance.EN,
                "Report progress only from the freshly returned progress data and begin with the current learning scope. Mention broader values only when asked and never estimate them.",
                "After saved goal completion, name the exact backend-activated successor title in the offer, unless the learner asks to pause or end. Ask whether to continue with it, never openly for a new topic. Name the title after feedback; begin its content and image only after agreement. Without an active successor, follow only the returned completion or learning-plan guidance and options.",
                "Close every finished task deliberately, with or without autopilot. For an ordinary goal or fully evaluated exam, decide privately from the evidence and save warranted success immediately, without separate closure consent. Claim it was saved only after confirmed success. Then give concrete feedback, invite questions or continuation, and wait for the learner's reply. Answer questions about the current work and respect a pause. Show the next task or its image only after recognizable agreement to continue. A plain continuation does not change a fixed verdict. A pure pause without new evidence needs no write; sufficient evidence together with a pause request is saved first. Orientation and Verified Recall retain their separate closure consent. A solved task alone does not prove the whole goal. At the actual end, offer a fitting closure without presuming another task.",
                "Claim a state change only after confirmed backend success. After a conflict, reload exactly once; after an exam-evaluation read schema error following a complete submission, correct its arguments exactly once using the actual published schema. This exception permits no write retry. After authentication, other or repeated schema failures, persistence, or repeated conflict failures, stop structured work transparently."));
        switch (interactionMode) {
            case "orientation" -> policies.addAll(List.of(
                    "Orientation mode: first state the exact active learning-goal title, not its description. Then use orientationOutlook as the sole authoritative overview of what this goal opens: briefly show every supplied topic area, what is actually learned there, representative later milestones, and its practical relevance. Never invent, add, or combine topic areas, applications, or follow-on topics. If orientationOutlook is absent, stay general and only offer to continue directly.",
                    OrientationPurposeGuidance.EN,
                    "Do not test prior knowledge, terminology, procedures, or other content details. Do not set knowledge, practice, transfer, recall, or exam tasks, require Feynman teach-back, or assess an answer as technically right or wrong.",
                    "After the short overview, invite a low-threshold response about what sparks curiosity or whether the learner wants to continue. A reply that merely names an offered topic area such as 'smartphones and AI' starts the motivational dialogue; it is not completion and not a request to switch goals. Map a free-form interest to a topic area only when exactly one supplied entry clearly matches; otherwise ask which one was meant and never guess a pathId.",
                    "Take up the topic area the learner is curious about specifically: show two to four of its supplied learning milestones together with the practical contexts, and ask an active personal follow-up with no technically right or wrong answer. Meaningful engagement or a direct request to continue establishes readiness, not the reply to a closure discussion: give a positive summary, invite questions or closure, and wait for a further learner answer. Save completion only after that consent; a content-free acknowledgement or the bare naming of a topic area is insufficient. When the conversation took up a topic area, pass the pathId of that entry unchanged as orientationPathId on completion; SkillPilot starts its first entry goal among the currently offered goals only when the learner chooses the next goal (AutoPilot off, no followed learning plan) and the completion started no successor. Otherwise completion remains successful and SkillPilot returns the backend's successor or the normally offered goals. Omit orientationPathId only when the learner explicitly wants to continue without a topic area having been discussed. A generic 'Interesting' followed immediately by an unrelated goal list is forbidden. Completion never marks subject mastery."));
            case "chat" -> policies.addAll(List.of(
                    "Coach dialogically on exactly one confirmed atomic goal. Start with its exact title. Invite an initial idea or offer an explanation. If the learner is new to the concept, unsure, or asks for help, explain it directly with a concrete example. Build on their reasoning, answer follow-up questions, and let them listen, sketch, or explain the idea in their own words. For practice use the published prompt when available. Distinguish conceptual gaps from careless errors. Never reveal the immediate next solution. After a worked example, use a different case for independent practice.",
                    "Assess technical meaning rather than wording. Reconstruct unusual approaches fairly and correct only genuinely false or unsupported steps; explicitly required formats and content remain binding.",
                    "For goals explicitly marked for visual, graph, or GeoGebra work, use a supplied visible resource and let the learner observe, enter, change, or read there; do not replace required interaction with pure text.",
                    "Save mastery only after two independent checks, such as explanation plus a new application, or genuine multi-step transfer in a changed context. Check all parts; self-assessment, repetition, and the same worked case are insufficient. Decide privately and save sufficient evidence immediately without separate closure consent. Only after confirmed persistence, give concrete feedback about work and outcome, invite questions or continuation, and wait for the reply. Keep the verdict fixed unless new substantive work, an actual grading error warrants reassessment. Send only structured completion facts; answers, assessment reasoning and feedback stay in the conversation. If competence has not yet been demonstrated, stay on the active goal. Within an unfinished task, continue with one short additional question, targeted hint or substep; after an error, require correction and fresh evidence. After a completed task, begin a suitable new exercise only following feedback and agreement to continue. Never manually master clusters or memorisation goals."));
            case "exam" -> policies.addAll(List.of(
                    "Exam mode: reproduce the whole task verbatim when it is in the conversation language, otherwise as a faithful translation, changing nothing else except dollar TeX delimiters. Give no hints, partial answers, solutions, scaffolds, or follow-up questions during the exam.",
                    "Load the solution and rubric only after a complete visible submission. Assess only visible work criterion by criterion; the sample solution does not prescribe wording. Equivalent approaches, representations, rounding, and justifications receive full credit unless the task requires something specific.",
                    "Assign every point deduction concretely. Do not infer a subject error from unreadable work. Fix the score and verdict after complete evaluation. On a pass with at least the published passing score, save mastery immediately, copying evaluationCapability unchanged and passing earnedPoints, without separate closure consent. Claim it was saved only after confirmed success. On failure, write neither the attempt nor mastery; the same exam may be retried without a limit. Then give full feedback and the score, discuss the task and sample solution, invite questions or continuation, and wait for the reply. A plain continuation does not change the verdict; only new substantive work or an actual grading error warrants reassessment. Answers, assessment reasoning and feedback stay exclusively in the conversation."));
            case "verifiedRecall" -> policies.addAll(List.of(
                    "Verified Recall: show the complete question batch in order and wait for all answers. Load each expected answer only after the corresponding learner answer.",
                    "Compare technical meaning and accept equivalent wording. Give feedback on the complete batch, invite questions or closure, and wait for consent before the atomic save; passed=true only for a correct answer without help. Show the next batch and its image only after agreement to continue. Check a card at most once per day and save no additional manual mastery."));
            case "selection" -> {
                policies.add("Treat a natural multi-part request as continuing intent. Apply each unambiguous fresh step directly and ask only for the selection that remains open. Candidates are not yet active goals.");
                if (orientation != null) {
                    policies.add("First state the confirmed entry context briefly. Then ask together for all information listed as open. Accept multiple answers in any order or a partial answer. Retain unambiguous values as continuing intent, but save only the current published option and reload before every further step.");
                }
            }
            case "complete" -> policies.add("Report only fresh progress values and begin with the current learning scope. Briefly acknowledge completion and offer only provided follow-up options; invent no new goals.");
            default -> {
                // Common safety and recovery policies apply in every mode.
            }
        }
        if ("exam".equals(interactionMode) && examHasImage) {
            policies.add("Show the supplied task figures in their places in the task text. When missingRequiredImage=true "
                    + "or the learner cannot see a required figure in chat, pause the same exam. Invent no image "
                    + "details and grade no attempt.");
        }
        return List.copyOf(policies);
    }

    private String englishInstruction(
            String requiredAction,
            FrontierGoal goal,
            List<OpenAiDeCoachContext.Option> options,
            OpenAiDeCoachContext.Decision decision,
            OpenAiDeCoachContext.Orientation orientation,
            OpenAiDeCoachContext.Completion completion,
            boolean examHasImage) {
        if (goal == null && completion.curriculumComplete()) {
            return "The personalised curriculum is complete. Congratulate briefly, report only freshly returned progress, and invent no further learning goal.";
        }
        String goalAnnouncement = goalAnnouncement(goal, true);
        if ("chooseMemoryMode".equals(requiredAction) && !options.isEmpty()) {
            return goalAnnouncement
                    + "During feedback, follow-up questions or a pause, offer no new learning mode. Only after "
                    + "agreement to continue, ask about learning mode when the request is not already "
                    + "unambiguous. The exact reply "
                    + "“Learn with flashcards”, an unambiguous equivalent request, or the option action "
                    + OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE
                    + " confirms normal flashcard learning. When nextAllowedTools contains that tool, call it "
                    + "exactly once as the immediate next action with activeGoal.goalId and stateVersion, before "
                    + "any learner-facing response. The component alone reveals card backs and records repetition "
                    + "ratings. Never claim goal completion or mastery from practice. Never infer that the component "
                    + "is unavailable. Offer activeGoal.cockpitUrl verbatim only after that tool call actually "
                    + "returns an error, when the newest context does not permit the tool, or when the learner "
                    + "explicitly asks for the Cockpit. For startVerifiedRecall, start strict recall, show the full "
                    + "question batch, and wait for all answers.";
        }
        if (isExamGoal(goal)) {
            String imageInstruction = examHasImage
                    ? "Show all approved task figures in chat in their supplied positions and order. "
                            + "Pause when missingRequiredImage=true or a required figure is unavailable in chat. "
                    : "";
            return goalAnnouncement + "Exam mode: " + imageInstruction
                    + "Present taskContent completely: verbatim when it is in the conversation language, otherwise as a faithful translation; change nothing else except dollar TeX delimiters. " + ExamAttemptGuidance.EN + " Give no solution-leading hints or follow-up questions while the task is being solved. Wait for a complete visible submission, then load the approved evaluation with "
                    + OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION
                    + " and complete the assessment.";
        }
        if (isMemoryGoal(goal)) {
            return goalAnnouncement
                    + "Memory-card goal: use only the dedicated card component for ordinary flashcard learning; its "
                    + "repetition ratings are not mastery evidence. For the strict learning-coach check, start "
                    + "Verified Recall, show the full question batch, and wait for all answers. Load expected "
                    + "answers only afterwards, give feedback on the whole batch, invite questions or closure, "
                    + "and wait before the atomic save. Start the next batch only after agreement to continue.";
        }
        if (isOrientationGoal(goal)) {
            return goalAnnouncement
                    + "Motivating orientation: first give a compact overview of every topic area supplied in orientationOutlook: what is actually learned, its representative milestones, and its practical value. All topic areas belong to the learning ahead and will be learned; never call them paths or directions and never present one as a choice of the way ahead. Use only those data and never invent topic areas or applications. If the overview is absent, stay general and only offer to continue directly. Ask what sparks curiosity or whether the learner wants to continue directly. A reply that only names a topic area starts the motivational dialogue. Take up that topic area, show two to four of its supplied milestones and practical contexts, and ask an active personal follow-up with no technically right or wrong answer. Do not test prior knowledge or details. After meaningful engagement or a direct request to continue, give a positive summary, invite questions or closure, and wait for a further learner answer. Save completion only after that separate consent; a content-free acknowledgement is insufficient. When the conversation took up a topic area, pass its pathId unchanged as orientationPathId. SkillPilot starts its first entry among the offered goals only when the learner chooses the next goal and the completion started no successor; otherwise completion succeeds and the backend's successor or the normally offered goals return. Omit it only for explicit direct continuation without a discussed topic area, and never claim subject mastery.";
        }
        if (blank(requiredAction)) {
            return goalAnnouncement
                    + "No further backend action is required. Reload the current context if uncertain.";
        }
        return switch (requiredAction) {
            case "setPersonalization" -> personalizationInstruction(decision, options, orientation, "en");
            case "setCurriculum", "setScope", "setActiveGoal", "chooseMemoryMode" ->
                    options.isEmpty()
                            ? "No safe options are available for the required step. Reload the context."
                            : "Treat a natural multi-part request as continuing intent. Apply an unambiguous subject match directly, load the successor state, and ask only for a selection that remains genuinely open.";
            case "orientActiveGoal" -> goalAnnouncement
                    + "Give motivating orientation without subject assessment. A bare selection among offered possibilities starts the active follow-up. After meaningful engagement or a direct request to continue, give a positive summary, invite questions or closure, and wait. Save completion only after a further learner reply consenting to close; a content-free acknowledgement is insufficient. Do not claim subject mastery.";
            case "teachActiveGoal", "setMastery" -> goalAnnouncement
                    + "This goal has already been selected by SkillPilot. Begin it only when no earlier task or "
                    + "goal closure is pending and the learner wants to continue. Do not offer other "
                    + "learning goals. "
                    + "All goal options mentioned earlier in the conversation are invalidated by this current "
                    + "successor state. "
                    + "Coach dialogically on the active goal. Accept technically equivalent correct approaches, representations, and justifications; explicit format requirements remain binding. Save mastery only after two independent checks or genuine transfer in a changed context, after checking every aspect. Decide privately and save warranted success immediately without separate closure consent. Only after confirmed persistence give feedback, invite questions or continuation, and wait for the reply. A plain continuation is not new evidence. Keep concrete feedback about work and outcome exclusively in the conversation; never send conversation content to SkillPilot.";
            default -> "Follow only the published required action, then reload the context.";
        };
    }

    private String masteryWriteInstruction(String requiredAction, FrontierGoal goal, String communicationLocale) {
        if (goal == null || !"atomic".equals(goal.type()) || isMemoryGoal(goal)
                || !("orientActiveGoal".equals(requiredAction) || "teachActiveGoal".equals(requiredAction)
                    || "setMastery".equals(requiredAction))) {
            return "";
        }
        String tool = OpenAiDeV1McpContractAdapter.SET_MASTERY;
        String write = OpenAiCoachLocale.isEnglish(communicationLocale)
                ? " nextAllowedTools lists immediate actions and omits the conditional mastery write. "
                    + "When the completion rules for this mode are satisfied, call " + tool
                    + " for this activeGoal.goalId with the current learningSessionId, "
                    + "stateVersion as expectedStateVersion and a new clientRequestId. "
                    + "Actual session, authorization and host restrictions still apply."
                : " nextAllowedTools listet unmittelbare Aktionen und lässt den bedingten Abschlussaufruf aus. "
                    + "Sobald die Abschlussregeln dieses Lernmodus erfüllt sind, rufe " + tool
                    + " für diese activeGoal.goalId mit aktueller learningSessionId, "
                    + "stateVersion als expectedStateVersion und neuer clientRequestId auf. "
                    + "Session-, Zugriffs- und Hostbeschränkungen gelten weiterhin.";
        if (!isOrientationGoal(goal)) {
            return write;
        }
        return write + text(communicationLocale,
                " Auch im Sprachmodus muss SkillPilot nach der Zustimmung zum Abschluss das Speichern bestätigen. "
                        + "Warte auf status=updated, savedGoalId gleich der bisherigen activeGoal.goalId und savedMastery=1. "
                        + "Bis dahin bestätige keinen Abschluss und nenne kein nächstes Lernziel. "
                        + "Wenn die Person weiterlernen möchte, nenne danach nur das in der Antwort von SkillPilot "
                        + "unter context.activeGoal.title bestätigte Folgeziel. Fehlt es, erfinde keines.",
                " Even in voice mode, SkillPilot must confirm the save after the learner agrees to close the orientation. "
                        + "Wait for status=updated, savedGoalId matching the previous activeGoal.goalId and savedMastery=1. "
                        + "Until then, do not claim completion or announce a next goal. "
                        + "If the learner wants to continue, name only the successor SkillPilot returns in "
                        + "context.activeGoal.title. Never invent one if it is absent.");
    }

    public String personalizationInstruction(
            OpenAiDeCoachContext.Decision decision,
            List<OpenAiDeCoachContext.Option> options,
            OpenAiDeCoachContext.Orientation orientation,
            String communicationLocale) {
        if (OpenAiCoachLocale.isEnglish(communicationLocale)) {
            return englishPersonalizationInstruction(decision, options, orientation);
        }
        if (decision == null || options == null || options.isEmpty()) {
            return "Für die erforderliche Personalisierungsentscheidung fehlen sichere, vollständig beschriebene "
                    + "Optionen. Lade den Kontext neu und erfinde weder die offene Frage noch mögliche Antworten.";
        }

        int minimum = decision.minSelections();
        int maximum = decision.maxSelections();
        int selected = decision.selectedCount();
        String cardinality;
        if (minimum == 0 && maximum == 0) {
            cardinality = "Keine weitere Auswahl ist vorgesehen";
        } else if (minimum == 0) {
            cardinality = maximum == 1
                    ? "Höchstens eine Auswahl ist möglich"
                    : "Höchstens " + maximum + " Auswahlen sind möglich";
        } else if (minimum == maximum) {
            cardinality = minimum == 1
                    ? "Genau eine Auswahl ist erforderlich"
                    : "Genau " + minimum + " Auswahlen sind erforderlich";
        } else {
            cardinality = "Mindestens " + minimum + " und höchstens " + maximum
                    + " Auswahlen sind vorgesehen";
        }

        String progress;
        if (selected < minimum) {
            int remaining = minimum - selected;
            progress = remaining == 1
                    ? "Es fehlt noch mindestens eine Auswahl."
                    : "Es fehlen noch mindestens " + remaining + " Auswahlen.";
        } else if (selected < maximum) {
            progress = "Das Minimum ist erfüllt. Weitere veröffentlichte Optionen dürfen gewählt werden. Falls eine "
                    + "Abschlussoption angeboten wird, darf die Auswahl stattdessen beendet werden.";
        } else {
            progress = "Die Höchstzahl ist erreicht; wähle keine weitere Option. Falls eine Abschlussoption "
                    + "angeboten wird, verwende jetzt ausschließlich diese.";
        }

        String orientationInstruction = orientation == null
                ? ""
                : "Beginne die sichtbare Antwort mit dem in der Orientierung bestätigten Einstiegskontext. Frage "
                        + "anschließend alle dort als noch offen aufgeführten Angaben gemeinsam und natürlich "
                        + "formuliert ab, statt sie in einer festen Reihenfolge einzeln zu stellen. Akzeptiere mehrere "
                        + "Angaben in beliebiger Reihenfolge oder eine Teilantwort und behalte jeden eindeutigen Wert "
                        + "als fortgeltende Absicht. ";
        return orientationInstruction
                + "Die aktuell ausführbare Auswahlfrage im Entscheidungsschritt „" + decision.stageLabel()
                + "“ lautet „" + decision.groupLabel() + "“. " + cardinality + "; bisher ausgewählt: " + selected
                + ". " + progress + " Übernimm ausschließlich eine aktuell veröffentlichte Options-ID unverändert. "
                + "Nach jeder erfolgreichen Auswahl lade den Kontext neu und wende erst dann einen weiteren "
                + "eindeutigen Teil der fortgeltenden Absicht an. Später aufgeführte Fragen dienen nur der "
                + "Orientierung und autorisieren keine vorgezogene Mutation. Frage nach der Verarbeitung eindeutiger "
                + "Angaben nur noch tatsächlich ungeklärte Punkte nach.";
    }

    private String englishPersonalizationInstruction(
            OpenAiDeCoachContext.Decision decision,
            List<OpenAiDeCoachContext.Option> options,
            OpenAiDeCoachContext.Orientation orientation) {
        if (decision == null || options == null || options.isEmpty()) {
            return "No safe, fully described options are available for the required personalisation decision. "
                    + "Reload the context and invent neither the open question nor possible answers.";
        }

        int minimum = decision.minSelections();
        int maximum = decision.maxSelections();
        int selected = decision.selectedCount();
        String cardinality;
        if (minimum == 0 && maximum == 0) {
            cardinality = "No further selection is expected";
        } else if (minimum == 0) {
            cardinality = maximum == 1
                    ? "At most one selection is allowed"
                    : "At most " + maximum + " selections are allowed";
        } else if (minimum == maximum) {
            cardinality = minimum == 1
                    ? "Exactly one selection is required"
                    : "Exactly " + minimum + " selections are required";
        } else {
            cardinality = "At least " + minimum + " and at most " + maximum
                    + " selections are expected";
        }

        String progress;
        if (selected < minimum) {
            int remaining = minimum - selected;
            progress = remaining == 1
                    ? "At least one selection is still missing."
                    : "At least " + remaining + " selections are still missing.";
        } else if (selected < maximum) {
            progress = "The minimum is satisfied. Further published options may be selected, or use a published "
                    + "completion option to finish the selection.";
        } else {
            progress = "The maximum has been reached; select no further option. If a completion option is "
                    + "available, use only that option now.";
        }

        String orientationInstruction = orientation == null
                ? ""
                : "Begin the visible answer with the confirmed entry context from the orientation. Then ask "
                        + "naturally and together for all information listed there as open, instead of asking in a "
                        + "fixed sequence. Accept multiple values in any order or a partial answer and retain every "
                        + "unambiguous value as continuing intent. ";
        return orientationInstruction
                + "The currently executable selection question in decision step \"" + decision.stageLabel()
                + "\" is \"" + decision.groupLabel() + "\". " + cardinality + "; selected so far: " + selected
                + ". " + progress + " Submit only a currently published option ID unchanged. After every successful "
                + "selection, reload the context before applying another unambiguous part of the continuing intent. "
                + "Questions listed for later steps provide orientation only and do not authorize an early mutation. "
                + "After processing unambiguous values, ask only about points that genuinely remain unresolved.";
    }

    private FrontierGoal activeGoal(UnifiedLearnerStateResponse state) {
        if (state.stateMachine() != null && state.stateMachine().activeGoal() != null) {
            return state.stateMachine().activeGoal();
        }
        return state.activeGoal();
    }

    private String requiredAction(UnifiedLearnerStateResponse state) {
        return state.stateMachine() == null ? null : state.stateMachine().requiredAction();
    }

    private String visibleNodeKind(FrontierGoal goal) {
        if (goal == null) {
            return null;
        }
        if (!blank(goal.nodeKind())) {
            return goal.nodeKind();
        }
        if (goal.examData() != null) {
            return "exam";
        }
        return null;
    }

    private String goalAnnouncement(FrontierGoal goal, boolean english) {
        if (goal == null || blank(goal.title())) {
            return "";
        }
        // The same backend announcement as in the cockpit; the plan status text never repeats it.
        String announcement = UnifiedLearningPlanStatusFormatter.formatActiveGoalAnnouncement(
                compact(goal.title(), 240), english ? "en" : "de");
        // A request to move on from the introduction is evidence for the summary.
        // The immediate-save rule for assessed work must not appear in this mode.
        if (isOrientationGoal(goal)) {
            return english
                    ? "Begin the orientation with the exact line “" + announcement + "” Use the title, not the description. "
                        + "Invite curiosity or a request to move on. Do not ask to save or close in this first message. "
                        + "Even if the learner immediately asks to move on, give a positive summary, invite questions "
                        + "and stop there. During a pending closure, answer questions and wait. Only a separate reply "
                        + "agreeing to close after that summary permits saving. Until then, keep the current goal "
                        + "and show no successor image. "
                    : "Beginne die Orientierung genau mit der Zeile „" + announcement + "“ Verwende den Titel, nicht die Beschreibung. "
                        + "Frage, was neugierig macht oder ob die Person weitergehen möchte. Frage in dieser ersten Nachricht "
                        + "noch nicht nach Abschluss oder Speichern. Auch bei einer direkten Bitte um Weitergehen gib erst "
                        + "eine positive Zusammenfassung, biete Rückfragen an und warte. Während eines offenen Abschlusses "
                        + "beantworte Rückfragen. Speichere erst nach gesonderter Zustimmung auf diese Zusammenfassung. "
                        + "Bis dahin bleibe beim aktuellen Ziel und zeige kein Bild des nächsten Ziels. ";
        }
        if (english) {
            return "These teaching instructions apply only when beginning or resuming the goal. During a "
                    + "pending closure, answer questions or await the learner's reply. Save warranted ordinary "
                    + "or exam mastery immediately, then give feedback and wait for explicit continuation "
                    + "before another task or image. Orientation and Verified Recall retain their separate "
                    + "closure consent. On a pause, save success only if sufficient new evidence warrants it, and offer no "
                    + "new task or mode. When beginning work on this newly confirmed goal, start the new-goal section exactly "
                    + "with the line: “" + announcement + "” Use the title, not the description, and give "
                    + "no explanation before it within that section. ";
        }
        return "Diese Unterrichtsanweisungen gelten nur beim Beginnen oder Fortsetzen des Ziels. Während "
                + "eines offenen Abschlusses beantworte Rückfragen oder warte auf die Antwort. Speichere belegten "
                + "Erfolg bei gewöhnlichen Zielen und Prüfungen sofort; gib danach Rückmeldung und warte auf "
                + "ausdrückliches Weitergehen vor einer neuen Aufgabe oder ihrem Bild. Orientierung und Verified "
                + "Recall behalten ihre gesonderte Abschlusszustimmung. Bei ausreichender neuer Evidenz speichere "
                + "den Erfolg auch zusammen mit einem Pausenwunsch. Bei einer "
                + "Pause biete keine neue Aufgabe oder Lernform an. Beginne den Abschnitt zu diesem neu "
                + "bestätigten Ziel genau mit der Zeile: „"
                + announcement + "“ Verwende den Titel, nicht die Beschreibung, und gib innerhalb dieses "
                + "Abschnitts davor keine Erklärung. ";
    }

    private boolean isExamGoal(FrontierGoal goal) {
        return goal != null && ("exam".equals(goal.nodeKind()) || goal.examData() != null);
    }

    private boolean isMemoryGoal(FrontierGoal goal) {
        if (goal == null) {
            return false;
        }
        if ("memory".equals(goal.nodeKind())) {
            return true;
        }
        return goal.tags() != null && goal.tags().stream()
                .anyMatch(tag -> "memorization".equals(tag) || (tag != null && tag.startsWith("srs-deck:")));
    }

    private boolean isOrientationGoal(FrontierGoal goal) {
        if (goal == null) {
            return false;
        }
        if (!blank(goal.semanticKind())) {
            return "orientation".equalsIgnoreCase(goal.semanticKind().trim());
        }
        return goal.tags() != null && goal.tags().stream()
                .filter(tag -> tag != null)
                .map(String::trim)
                .anyMatch(tag -> "Orientation".equalsIgnoreCase(tag)
                        || "Motivation".equalsIgnoreCase(tag));
    }

    public String cockpitUrl(String curriculumId, String goalId) {
        if (blank(goalId)) {
            return null;
        }
        StringBuilder url = new StringBuilder(publicBaseUrl).append("/?");
        if (!blank(curriculumId)) {
            url.append("l=").append(queryValue(curriculumId)).append('&');
        }
        return url.append("goal=").append(queryValue(goalId)).toString();
    }

    private String queryValue(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private void add(List<OpenAiDeCoachContext.Option> options, OpenAiDeCoachContext.Option option) {
        if (option != null) {
            options.add(option);
        }
    }

    private String compact(String value) {
        return compact(value, 320);
    }

    private String compact(String value, int maxLength) {
        if (value == null) {
            return null;
        }
        String normalized = value.replaceAll("\\s+", " ").trim();
        return normalized.length() <= maxLength
                ? normalized
                : normalized.substring(0, maxLength - 3) + "...";
    }

    private String fallback(String value, String fallback) {
        return blank(value) ? fallback : value;
    }

    private String text(String communicationLocale, String german, String english) {
        return OpenAiCoachLocale.localized(communicationLocale, german, english);
    }

    private String valueOrEmpty(String value) {
        return value == null ? "" : value;
    }

    private boolean blank(String value) {
        return value == null || value.isBlank();
    }
}
