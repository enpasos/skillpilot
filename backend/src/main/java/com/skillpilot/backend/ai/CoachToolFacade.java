package com.skillpilot.backend.ai;

import com.skillpilot.backend.api.ActiveGoalContext;
import com.skillpilot.backend.api.ActiveGoalRequest;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LearnerPlanTodayStatus;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.api.MemoryPracticeResponse;
import com.skillpilot.backend.api.MemoryPracticeReviewRequest;
import com.skillpilot.backend.api.MemoryPracticeStartRequest;
import com.skillpilot.backend.api.OrientationOutlook;
import com.skillpilot.backend.api.MasteryUpdateResponse;
import com.skillpilot.backend.api.PersonalizationPlan;
import com.skillpilot.backend.api.PersonalizationRequest;
import com.skillpilot.backend.api.ScopeRequest;
import com.skillpilot.backend.api.SessionLanguage;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.api.UpdateCurriculumRequest;
import com.skillpilot.backend.api.VerifiedRecallAnswerRequest;
import com.skillpilot.backend.api.VerifiedExamPassResponse;
import com.skillpilot.backend.api.VerifiedRecallAnswerResponse;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerResponse;
import com.skillpilot.backend.api.VerifiedRecallBatchResultRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchResultResponse;
import com.skillpilot.backend.api.VerifiedRecallPromptResponse;
import com.skillpilot.backend.api.VerifiedRecallResultRequest;
import com.skillpilot.backend.api.VerifiedRecallResultResponse;
import com.skillpilot.backend.api.VerifiedRecallStartRequest;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.landscape.LandscapeSummary;
import com.skillpilot.backend.content.ContentMaterialResolver;
import com.skillpilot.backend.service.ChatSessionService;
import com.skillpilot.backend.service.LearnerLearningPlanService;
import com.skillpilot.backend.service.LearnerLifecycleService;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.VerifiedExamPassService;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Provider-neutral application boundary for learning-coach tool adapters.
 *
 * <p>The facade owns the tool workflow and state-machine guards. Transport and
 * provider-specific response rendering stay in the calling adapter.</p>
 */
@Service
public class CoachToolFacade {

    public record RedeemedCoachSession(
            String sessionToken,
            Instant expiresAt,
            String skillpilotId,
            UnifiedLearnerStateResponse state) {
    }

    public enum MasteryStatus {
        UPDATED,
        BAD_REQUEST,
        CONFLICT
    }

    public record MasteryResult(
            MasteryStatus status,
            MasteryUpdateResponse update,
            UnifiedLearnerStateResponse state,
            String error) {

        static MasteryResult updated(MasteryUpdateResponse update) {
            return new MasteryResult(MasteryStatus.UPDATED, update, null, null);
        }

        static MasteryResult badRequest(String error) {
            return new MasteryResult(MasteryStatus.BAD_REQUEST, null, null, error);
        }

        static MasteryResult conflict(UnifiedLearnerStateResponse state) {
            return new MasteryResult(MasteryStatus.CONFLICT, null, state, null);
        }
    }

    /**
     * Provider-neutral request for the protected evaluation material of the
     * currently active exam goal.
     */
    public record ExamEvaluationRequest(String goalId) {
    }

    /**
     * Released exam evaluation material. It deliberately contains neither a
     * learner identifier nor provider-specific rendering instructions.
     */
    public record ExamEvaluationResult(
            String goalId,
            String solutionContent,
            String solutionContentEn,
            ExamScoring scoring) {
    }

    public record ExamScoring(
            double maxPoints,
            double passingPoints,
            List<ExamScoringStep> steps) {

        /** The rubric with each step text in the session language ({@link SessionLanguage}). */
        public ExamScoring inLanguage(String language) {
            return new ExamScoring(maxPoints, passingPoints, steps == null ? null
                    : steps.stream().map(step -> step == null ? null : step.inLanguage(language)).toList());
        }
    }

    /**
     * One rubric step. {@code description} is the main field the material revision binds;
     * {@code descriptionEn} is its optional authored English text, which a lane hands out only
     * through {@link #inLanguage(String)} and never serializes by itself.
     */
    public record ExamScoringStep(
            String id,
            double points,
            String description,
            @com.fasterxml.jackson.annotation.JsonIgnore String descriptionEn) {

        /**
         * The longest step text a chat lane accepts. The main field of a task can hold the rule in both languages.
         * A step above the limit would leave the learner with a task that nobody can grade.
         */
        public static final int MAX_DESCRIPTION_LENGTH = 4000;

        public ExamScoringStep(String id, double points, String description) {
            this(id, points, description, null);
        }

        /** The step as the coach reads it: only the text of the session language, as {@code description}. */
        public ExamScoringStep inLanguage(String language) {
            return new ExamScoringStep(id, points, SessionLanguage.authoredText(language, description, descriptionEn));
        }
    }

    private final LearnerService learnerService;
    private final ChatSessionService chatSessionService;
    private final CoachStateProjection coachStateProjection;
    private final LearnerLifecycleService learnerLifecycle;
    private final LearnerLearningPlanService learnerLearningPlanService;
    private final VerifiedExamPassService verifiedExamPassService;
    private ContentMaterialResolver contentMaterialResolver;
    private final ThreadLocal<SessionActivityScope> activeSessionActivity = new ThreadLocal<>();

    public CoachToolFacade(
            LearnerService learnerService,
            ChatSessionService chatSessionService,
            CoachStateProjection coachStateProjection,
            LearnerLifecycleService learnerLifecycle) {
        this(
                learnerService,
                chatSessionService,
                coachStateProjection,
                learnerLifecycle,
                null);
    }

    public CoachToolFacade(
            LearnerService learnerService,
            ChatSessionService chatSessionService,
            CoachStateProjection coachStateProjection,
            LearnerLifecycleService learnerLifecycle,
            LearnerLearningPlanService learnerLearningPlanService) {
        this(learnerService, chatSessionService, coachStateProjection, learnerLifecycle, learnerLearningPlanService, null);
    }

    @Autowired
    public CoachToolFacade(
            LearnerService learnerService,
            ChatSessionService chatSessionService,
            CoachStateProjection coachStateProjection,
            LearnerLifecycleService learnerLifecycle,
            LearnerLearningPlanService learnerLearningPlanService,
            VerifiedExamPassService verifiedExamPassService) {
        this.learnerService = learnerService;
        this.chatSessionService = chatSessionService;
        this.coachStateProjection = coachStateProjection;
        this.learnerLifecycle = learnerLifecycle;
        this.learnerLearningPlanService = learnerLearningPlanService;
        this.verifiedExamPassService = verifiedExamPassService;
    }

    public UnifiedLearnerStateResponse getLearnerState(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        if (com.skillpilot.backend.completion.CompletionCallContext.current() != null) {
            return completionAwareCoachState(skillpilotId);
        }
        return com.skillpilot.backend.completion.CompletionCallContext.with(
                new com.skillpilot.backend.completion.CompletionCallContext("legacy", "unsupported", null, false),
                () -> completionAwareCoachState(skillpilotId));
    }

    /** Current canonical revision, including any learner write made earlier in this transaction. */
    public long getCoachStateRevision(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getLearner(skillpilotId).getCoachStateRevision();
    }

    public ActiveGoalContext getActiveGoalContext(String skillpilotId, String goalId, long stateVersion,
            String language, Set<String> publishedFrontierIds, boolean includeActivities) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getCoachActiveGoalContext(skillpilotId, goalId, stateVersion, language,
                publishedFrontierIds, includeActivities);
    }

    private UnifiedLearnerStateResponse completionAwareCoachState(String skillpilotId) {
        UnifiedLearnerStateResponse state = learnerService.getCoachLearnerState(skillpilotId);
        var call = com.skillpilot.backend.completion.CompletionCallContext.current();
        var completion = state.levelCompletion();
        boolean automaticOverview = completion != null && completion.profileId() != null
                && completion.profileId().startsWith("automatic:") && completion.navigationIntent() == null
                && !completion.directAssessmentRunning();
        if (completion != null && completion.profileId() != null && !automaticOverview
                && call != null && !call.supported() && !"claude".equals(call.provider())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "The selected completion route requires a supported coach session. Pause learning and return to the Cockpit to start that session or deliberately leave the route.");
        }
        return state;
    }

    private void requireOrdinaryNavigation(String skillpilotId) {
        if (learnerService.completionRouteOwnsNavigation(learnerService.getLearner(skillpilotId))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "The completion route owns navigation. Use its current published choices or deliberately leave it in the Cockpit.");
        }
    }

    public boolean supportsCompletionWorkflow() {
        return learnerService.supportsCompletionWorkflow();
    }

    public boolean hasLiveDirectAssessmentInCallingSession(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.hasLiveDirectAssessmentInCallingSession(skillpilotId);
    }

    /** Provider adapters resolve an exact published choice before calling this boundary. */
    public UnifiedLearnerStateResponse chooseLevelCompletion(String skillpilotId,
            com.skillpilot.backend.api.LevelCompletionActionRequest request) {
        learnerService.assertWritableLearningSession(skillpilotId);
        com.skillpilot.backend.completion.CompletionCallContext call =
                com.skillpilot.backend.completion.CompletionCallContext.current();
        if (call == null || !call.supported()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Start a supported completion coach session.");
        }
        if ("startAssessment".equals(request.action()) || "retryAssessment".equals(request.action())) {
            learnerService.startCompletionAssessment(skillpilotId,
                    new com.skillpilot.backend.api.CompletionAssessmentStart(
                            request.profileId(), request.goalId(), request.expectedRevision(),
                            "retryAssessment".equals(request.action())),
                    call.provider(), call.sessionBinding(), call.expiresAt());
            return learnerService.getCoachLearnerState(skillpilotId);
        }
        return learnerService.chooseLevelCompletion(skillpilotId, request);
    }

    @Autowired(required = false)
    public void setContentMaterialResolver(ContentMaterialResolver contentMaterialResolver) {
        this.contentMaterialResolver = contentMaterialResolver;
    }

    /**
     * Optional links for the active goal already authorized by the caller's canonical state read.
     * No external tool accepts a material goal selector or changes the learner's content selection.
     * Exams and memorization workflows do not acquire auxiliary content through this channel.
     */
    public List<ContentMaterialResolver.ResolvedMaterial> getAdditionalLearningMaterials(
            String skillpilotId, FrontierGoal activeGoal, String communicationLocale) {
        if (contentMaterialResolver == null || activeGoal == null
                || !"atomic".equals(activeGoal.type()) || activeGoal.examData() != null
                || "exam".equals(activeGoal.nodeKind()) || "memory".equals(activeGoal.nodeKind())) {
            return List.of();
        }
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return contentMaterialResolver.resolve(skillpilotId, activeGoal.id(), communicationLocale);
    }

    /** Provider-neutral read model for the additive workload of all valid subject plans. */
    public LearnerPlanTodayStatus getLearningPlanTodayStatus(
            String skillpilotId,
            String communicationLocale) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return requireLearningPlanService().getCoachTodayStatus(skillpilotId, communicationLocale);
    }

    public Optional<List<LearnerLearningPlanService.CoachPlanGoal>> getManualCoachPlanGoals(String skillpilotId, String locale) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return requireLearningPlanService().getManualCoachPlanGoals(skillpilotId, locale);
    }

    /** The subject of the learner's stored single-subject focus while the learner chooses from the plan. */
    public Optional<String> getManualCoachSubjectFocus(String skillpilotId, String locale) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return requireLearningPlanService().getManualCoachSubjectFocus(skillpilotId, locale);
    }

    public boolean usesManualPlanSelection(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        var learner = learnerService.getLearner(skillpilotId);
        return com.skillpilot.backend.completion.CompletionNavigationPolicy.followsPlans(learner)
                && !Boolean.TRUE.equals(learner.getAutoPilot());
    }

    /** Whether the backend chooses the next frontier goal (AutoPilot on) rather than the learner. */
    public boolean usesAutopilot(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return Boolean.TRUE.equals(learnerService.getLearner(skillpilotId).getAutoPilot());
    }

    /** The offered goal to propose first while the learner chooses, or null when the backend or a plan chooses. */
    public String suggestedCoachGoalId(String skillpilotId, List<FrontierGoal> offered) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.suggestedCoachGoalId(skillpilotId, offered);
    }

    public UnifiedLearnerStateResponse selectManualCoachPlanGoal(String skillpilotId, String goalId) {
        learnerService.assertWritableLearningSession(skillpilotId);
        requireOrdinaryNavigation(skillpilotId);
        return requireLearningPlanService().selectManualCoachPlanGoal(skillpilotId, goalId);
    }

    /**
     * Resumes the authoritative plan only when the preceding read gate proves
     * that reconciliation can select a new goal. A successful no-op is
     * forbidden because OpenAI writes must never advance stateVersion without
     * a shared learner-state change.
     */
    @Transactional
    public LearnerLearningPlanApi.TransitionResponse resumeLearningPlan(
            String skillpilotId,
            String communicationLocale) {
        learnerService.assertWritableLearningSession(skillpilotId);
        LearnerLearningPlanService plans = requireLearningPlanService();
        LearnerPlanTodayStatus status = plans.getCoachTodayStatus(skillpilotId, communicationLocale);
        if (!status.resumeAvailable()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No resumable learning-plan goal is currently available");
        }
        LearnerLearningPlanApi.TransitionResponse transition = plans.resumeExplicitly(
                skillpilotId,
                new LearnerLearningPlanApi.ReconcileRequest(null));
        if (transition == null || !transition.changed() || transition.state() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Learning-plan reconciliation did not change the learner state");
        }
        return transition;
    }

    /**
     * Switches to the one current subject plan identified by its freshly
     * localized learner-facing name.
     *
     * <p>The caller never supplies a plan, landscape, focus or goal ID. The
     * learner lock is acquired before resolving the current daily-plan
     * projection, and the existing revision-checked subject-switch workflow
     * remains authoritative for prioritizing due frontier goals. Without a usable
     * stored plan, the current personal subject frontier is revalidated instead. Equal localized
     * names are deliberately ambiguous and fail closed.</p>
     */
    @Transactional
    public LearnerLearningPlanApi.TransitionResponse switchLearningPlanSubject(
            String skillpilotId,
            String communicationLocale,
            String subjectName) {
        return switchLearningPlanSubject(skillpilotId, communicationLocale, subjectName, false);
    }

    @Transactional
    public LearnerLearningPlanApi.TransitionResponse switchLearningPlanSubject(
            String skillpilotId, String communicationLocale, String subjectName, boolean offerManualGoalChoice) {
        learnerService.assertWritableLearningSession(skillpilotId);
        String requestedSubject = requirePublishedSubjectName(subjectName);
        LearnerLearningPlanService plans = requireLearningPlanService();

        // Serialize subject-name resolution with plan edits and transitions.
        // The downstream switch verifies the selected plan revision again.
        learnerService.acquireLearningPlanMutationLock(skillpilotId);
        LearnerPlanTodayStatus status = plans.getCoachTodayStatus(skillpilotId, communicationLocale);
        if (status == null || !status.followLearningPlans()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Learning-plan subject switching is not currently available");
        }

        List<LearnerPlanTodayStatus.SubjectStatus> matches = status.subjects() == null
                ? List.of()
                : status.subjects().stream()
                        .filter(Objects::nonNull)
                        .filter(subject -> subject.landscapeId() != null
                                && !subject.landscapeId().isBlank())
                        .filter(CoachToolFacade::isPublishedPlanSubject)
                        .filter(subject -> requestedSubject.equals(
                                publishedSubjectName(subject.subjectLabel())))
                        .toList();
        if (matches.size() != 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The requested subject is not an unambiguous current learning-plan subject");
        }

        LearnerPlanTodayStatus.SubjectStatus selectedSubject = matches.get(0);
        LocalDate asOf = status.asOf();
        if (asOf == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Learning-plan subject switching is not currently available");
        }

        if (offerManualGoalChoice) {
            var focused = plans.focusManualCoachPlanSubject(skillpilotId, selectedSubject.landscapeId());
            if (focused.isPresent()) return focused.get();
        }

        LearnerLearningPlanApi.PlanDetail selectedPlan;
        try {
            boolean allowUnevaluable = !selectedSubject.evaluable()
                    && status.unavailablePlanCount() > 0 && selectedSubject.canContinue();
            var stored = plans.findPlan(skillpilotId, selectedSubject.landscapeId(), asOf, allowUnevaluable);
            if (stored == null || stored.isPresent() && (stored.get().planId() == null
                    || !Objects.equals(stored.get().landscapeId(), selectedSubject.landscapeId()))) {
                throw new ResponseStatusException(HttpStatus.CONFLICT);
            }
            selectedPlan = stored.orElse(null);
        } catch (ResponseStatusException exception) {
            if (exception.getStatusCode().is5xxServerError()) throw exception;
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The requested subject cannot be switched right now");
        }

        final LearnerLearningPlanApi.TransitionResponse transition;
        try {
            boolean usePersonalSubject = selectedPlan == null || selectedPlan.stale()
                    || "unit-assignment-unavailable".equals(selectedPlan.continueReason());
            transition = usePersonalSubject
                    ? plans.switchPersonalCurriculumSubject(skillpilotId, selectedSubject.landscapeId())
                    : plans.switchPlan(
                    skillpilotId,
                    selectedPlan.planId(),
                    new LearnerLearningPlanApi.ContinueRequest(
                            selectedPlan.revision(),
                            asOf));
        } catch (ResponseStatusException exception) {
            if (exception.getStatusCode().is5xxServerError()) {
                throw exception;
            }
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The requested subject cannot be switched right now");
        }
        if (transition == null
                || !transition.changed()
                || transition.state() == null
                || transition.activeGoalId() == null
                || transition.activeGoalId().isBlank()
                || activeGoal(transition.state()) == null
                || !transition.activeGoalId().equals(activeGoal(transition.state()).id())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The requested subject cannot be switched right now");
        }
        return transition;
    }

    private static String requirePublishedSubjectName(String subjectName) {
        String normalized = publishedSubjectName(subjectName);
        if (normalized == null || !normalized.equals(subjectName)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "subject must be copied exactly from the current daily-plan context");
        }
        return normalized;
    }

    /** Mirrors the bounded learner-facing subject projection without exposing IDs. */
    private static String publishedSubjectName(String rawSubjectName) {
        if (rawSubjectName == null) {
            return null;
        }
        String normalized = rawSubjectName
                .replaceAll("[\\p{Cc}\\p{Cf}]+", " ")
                .replaceAll("\\s+", " ")
                .trim();
        if (normalized.isEmpty()) {
            return null;
        }
        return normalized.length() <= 120 ? normalized : normalized.substring(0, 120);
    }

    /**
     * A subject choice requires a well-formed published name and exactly one backing landscape.
     * Learning may continue even when the plan status cannot be evaluated.
     */
    private static boolean isPublishedPlanSubject(
            LearnerPlanTodayStatus.SubjectStatus subject) {
        return publishedSubjectName(subject.subjectLabel()) != null;
    }

    private LearnerLearningPlanService requireLearningPlanService() {
        if (learnerLearningPlanService == null) {
            throw new IllegalStateException("Learning-plan tools are not configured.");
        }
        return learnerLearningPlanService;
    }

    /** Owns one complete legacy ID-based coach request. */
    public <T> T withLearnerActivity(
            String skillpilotId,
            Supplier<T> operation,
            Predicate<T> successfulResult) {
        return learnerLifecycle.withActivity(skillpilotId, operation, successfulResult);
    }

    public <T> T withLearnerActivity(String skillpilotId, Supplier<T> operation) {
        return withLearnerActivity(skillpilotId, operation, result -> true);
    }

    /**
     * Owns one complete session-token coach request. Nested session adapters
     * participate in this boundary without advancing activity independently.
     */
    public <T> T withSessionActivity(
            String sessionToken,
            Supplier<T> operation,
            Predicate<T> successfulResult) {
        SessionActivityScope outer = activeSessionActivity.get();
        if (outer != null) {
            if (!outer.sessionToken().equals(sessionToken)) {
                throw new IllegalStateException(
                        "A coach activity boundary cannot switch sessions.");
            }
            return operation.get();
        }
        String skillpilotId = chatSessionService.resolveSkillpilotIdWithoutActivity(sessionToken);
        activeSessionActivity.set(new SessionActivityScope(sessionToken, skillpilotId));
        try {
            return com.skillpilot.backend.completion.CompletionCallContext.with(
                    new com.skillpilot.backend.completion.CompletionCallContext("legacy", "unsupported", null, false),
                    () -> learnerLifecycle.withActivity(skillpilotId, operation, successfulResult));
        } finally {
            activeSessionActivity.remove();
        }
    }

    public <T> T withSessionActivity(String sessionToken, Supplier<T> operation) {
        return withSessionActivity(sessionToken, operation, result -> true);
    }

    public boolean showGoalVisualizationsInChat(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.showGoalVisualizationsInChat(skillpilotId);
    }

    /** Reviewed, personalized map used only while an orientation goal is active. */
    public OrientationOutlook getOrientationOutlook(String skillpilotId, String communicationLocale) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getCoachOrientationOutlook(skillpilotId, communicationLocale);
    }

    /** Complete frontier used for authored transitions, never for compact UI rendering. */
    public List<FrontierGoal> getUncompactedFrontier(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        requireOrdinaryNavigation(skillpilotId);
        return learnerService.getUncompactedRichFrontier(skillpilotId);
    }

    /** Read-only curriculum catalog for authenticated, ID-based coach adapters. */
    public List<LandscapeSummary> getCurriculumOptions(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getAvailableBaseCurricula(false);
    }

    /** Metadata-driven next personalization stage for the selected curriculum. */
    public PersonalizationPlan getPersonalizationPlan(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getCoachPersonalizationPlan(skillpilotId);
    }

    /** Read-only personalized scope roots for authenticated, ID-based coach adapters. */
    public List<FrontierGoal> getScopeOptions(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        requireOrdinaryNavigation(skillpilotId);
        return learnerService.getScopeNavigationOptions(skillpilotId);
    }

    /** The outline of the whole course, in which a named topic is found; each unit below a root is a focus choice. */
    public List<LearnerService.FocusTopic> getFocusTopics(String skillpilotId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        requireOrdinaryNavigation(skillpilotId);
        return learnerService.getFocusTopics(skillpilotId);
    }

    public UnifiedLearnerStateResponse setScope(String skillpilotId, ScopeRequest request) {
        learnerService.assertWritableLearningSession(skillpilotId);
        requireOrdinaryNavigation(skillpilotId);
        return learnerService.setScope(skillpilotId, request.goalIds());
    }

    public UnifiedLearnerStateResponse setActiveGoal(String skillpilotId, ActiveGoalRequest request) {
        learnerService.assertWritableLearningSession(skillpilotId);
        requireOrdinaryNavigation(skillpilotId);
        requireActiveGoalSelection(learnerService.getCoachLearnerState(skillpilotId), request);
        learnerService.setActiveGoal(skillpilotId, request.goalId());
        return learnerService.getCoachLearnerState(skillpilotId);
    }

    /**
     * Activates a goal that the adapter has already checked against its offer, on the coach state
     * the adapter read under the learner lock (issue #230). Neither reads that state again nor
     * computes a successor state: it returns the goal that is active afterwards, which differs from
     * the requested goal when the backend started a unit opening in its place.
     */
    public String activateOfferedGoal(String skillpilotId, ActiveGoalRequest request,
            UnifiedLearnerStateResponse lockedState) {
        learnerService.assertWritableLearningSession(skillpilotId);
        requireOrdinaryNavigation(skillpilotId);
        requireActiveGoalSelection(lockedState, request);
        return learnerService.activateGoal(skillpilotId, request.goalId());
    }

    /**
     * Re-confirms the goal that is active on the locked state: the checks of a selection and no learner-state
     * write, so the backend never starts another goal (a unit opening) in its place (issue #230, review of
     * PR #413).
     */
    public void confirmActiveGoal(String skillpilotId, ActiveGoalRequest request,
            UnifiedLearnerStateResponse lockedState) {
        learnerService.assertWritableLearningSession(skillpilotId);
        requireOrdinaryNavigation(skillpilotId);
        requireActiveGoalSelection(lockedState, request);
    }

    /**
     * The unit opening that a selection of the goal would start in its place, or null; reads only. The same
     * decision as {@link #activateOfferedGoal}, so a caller can leave a goal unstarted instead of having it
     * substituted (issue #230).
     */
    public String getRequiredUnitOpening(String skillpilotId, String goalId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getRequiredUnitOrientationGoalId(skillpilotId, goalId);
    }

    private void requireActiveGoalSelection(UnifiedLearnerStateResponse state, ActiveGoalRequest request) {
        String requiredAction = state != null && state.stateMachine() != null ? state.stateMachine().requiredAction() : null;
        boolean redirect = Boolean.TRUE.equals(request.redirect());
        FrontierGoal currentActiveGoal = activeGoal(state);
        boolean confirmsCurrentActiveGoal = currentActiveGoal != null
                && request.goalId() != null
                && request.goalId().equals(currentActiveGoal.id());
        if (!"setActiveGoal".equals(requiredAction)) {
            if (confirmsCurrentActiveGoal) {
                // Autopilot may already have activated the successor returned by
                // a mastery mutation. Reconfirming that exact goal is an
                // idempotent continuation, not a redirect or a state conflict.
            } else if (allowsActiveGoalRedirect(requiredAction) && redirect) {
                // Explicit learner redirect while an active goal is locked.
            } else if (requiredAction != null) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Required action is " + requiredAction + ". Follow stateMachine.requiredAction.");
            }
        }
    }

    public MasteryResult setMastery(String skillpilotId, MasteryUpdateRequest request) {
        return setMastery(skillpilotId, request, null);
    }

    public MasteryResult setMastery(String skillpilotId, MasteryUpdateRequest request, Runnable verifiedAssessmentReceipt) {
        learnerService.assertWritableLearningSession(skillpilotId);

        String validationError = validateMasteryRequest(request);
        if (validationError != null) {
            return MasteryResult.badRequest(validationError);
        }
        MasteryUpdateRequest effectiveRequest = normalizeMasteryRequest(request);
        learnerService.assertCompletionAssessmentOwner(skillpilotId,
                extractGoalIdFromMasteryRequest(effectiveRequest));

        UnifiedLearnerStateResponse state = learnerService.getCoachLearnerState(skillpilotId);
        String requiredAction = state.stateMachine() != null ? state.stateMachine().requiredAction() : null;
        if (requiredAction != null && !allowsMasteryWrite(requiredAction)) {
            // Recovery path for a conversation that selected a goal but did not persist
            // it before attempting the mastery write.
            if ("setActiveGoal".equals(requiredAction)) {
                String selectedGoalId = extractGoalIdFromMasteryRequest(effectiveRequest);
                if (selectedGoalId != null && !selectedGoalId.isBlank()) {
                    try {
                        learnerService.setActiveGoal(skillpilotId, selectedGoalId);
                        state = learnerService.getCoachLearnerState(skillpilotId);
                        requiredAction = state.stateMachine() != null ? state.stateMachine().requiredAction() : null;
                    } catch (ResponseStatusException exception) {
                        if (HttpStatus.CONFLICT.equals(exception.getStatusCode())
                                || HttpStatus.BAD_REQUEST.equals(exception.getStatusCode())) {
                            return MasteryResult.conflict(learnerService.getCoachLearnerState(skillpilotId));
                        }
                        throw exception;
                    }
                }
            }
            if (requiredAction != null && !allowsMasteryWrite(requiredAction)) {
                return MasteryResult.conflict(state);
            }
        }

        try {
            return MasteryResult.updated(verifiedAssessmentReceipt == null
                    ? learnerService.setMastery(skillpilotId, effectiveRequest)
                    : learnerService.setMastery(skillpilotId, effectiveRequest, verifiedAssessmentReceipt));
        } catch (ResponseStatusException exception) {
            if (HttpStatus.CONFLICT.equals(exception.getStatusCode())) {
                return MasteryResult.conflict(learnerService.getCoachLearnerState(skillpilotId));
            }
            throw exception;
        }
    }

    public MemoryPracticeResponse startMemoryPractice(
            String skillpilotId,
            String language,
            MemoryPracticeStartRequest request) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.startMemoryPractice(skillpilotId, language, request);
    }

    public MemoryPracticeResponse reviewMemoryPracticeCard(
            String skillpilotId,
            String language,
            MemoryPracticeReviewRequest request) {
        learnerService.assertWritableLearningSession(skillpilotId);
        return learnerService.reviewMemoryPracticeCard(skillpilotId, language, request);
    }

    public VerifiedRecallPromptResponse startVerifiedRecall(
            String skillpilotId,
            String language,
            VerifiedRecallStartRequest request) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.startVerifiedRecall(skillpilotId, language, request);
    }

    public VerifiedRecallPromptResponse startVerifiedRecallBatch(
            String skillpilotId,
            String language,
            String goalId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.startVerifiedRecallBatch(skillpilotId, language, goalId);
    }

    public VerifiedRecallPromptResponse startVerifiedRecallBatch(
            String skillpilotId,
            String language,
            String goalId,
            int batchSize) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.startVerifiedRecallBatch(skillpilotId, language, goalId, batchSize);
    }

    /** Card-step facts of the learner's current card context (issue #85); counts and identifiers only. */
    public com.skillpilot.backend.service.srs.SrsCardStepFacts getCardStepFacts(String skillpilotId, String language) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getCardStepFacts(skillpilotId, language);
    }

    /**
     * Starts the unit check of the learner's current card context without an active deck goal (issue #85);
     * a non-null {@code practiceScopeId} starts only the check of that published unit (issue #230).
     * Coach lanes call it through {@link CoachUnitProjection#startUnitCheck}.
     */
    public com.skillpilot.backend.service.srs.UnitCheckStart startVerifiedRecallUnitCheck(
            String skillpilotId,
            String language,
            String practiceScopeId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.startVerifiedRecallUnitCheck(skillpilotId, language, practiceScopeId);
    }

    public VerifiedRecallBatchAnswerResponse getVerifiedRecallAnswersBatch(
            String skillpilotId,
            String language,
            VerifiedRecallBatchAnswerRequest request,
            String practiceScopeId) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getVerifiedRecallAnswersBatch(skillpilotId, language, request, practiceScopeId);
    }

    public VerifiedRecallBatchResultResponse recordVerifiedRecallResultsBatch(
            String skillpilotId,
            String language,
            VerifiedRecallBatchResultRequest request,
            String practiceScopeId) {
        learnerService.assertWritableLearningSession(skillpilotId);
        return learnerService.recordVerifiedRecallResultsBatch(skillpilotId, language, request, practiceScopeId);
    }

    public VerifiedRecallAnswerResponse getVerifiedRecallAnswer(
            String skillpilotId,
            String language,
            VerifiedRecallAnswerRequest request) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getVerifiedRecallAnswer(skillpilotId, language, request);
    }

    public VerifiedRecallBatchAnswerResponse getVerifiedRecallAnswersBatch(
            String skillpilotId,
            String language,
            VerifiedRecallBatchAnswerRequest request) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return learnerService.getVerifiedRecallAnswersBatch(skillpilotId, language, request);
    }

    public VerifiedRecallResultResponse recordVerifiedRecallResult(
            String skillpilotId,
            String language,
            VerifiedRecallResultRequest request) {
        learnerService.assertWritableLearningSession(skillpilotId);
        return learnerService.recordVerifiedRecallResult(skillpilotId, language, request);
    }

    public VerifiedRecallBatchResultResponse recordVerifiedRecallResultsBatch(
            String skillpilotId,
            String language,
            VerifiedRecallBatchResultRequest request) {
        learnerService.assertWritableLearningSession(skillpilotId);
        return learnerService.recordVerifiedRecallResultsBatch(skillpilotId, language, request);
    }

    /**
     * Authorizes access to evaluation material for an active, released and
     * structurally complete exam goal. OAuth/MCP adapters use this ID-based
     * variant after resolving the authenticated learner outside the model
     * arguments.
     */
    public ExamEvaluationResult getExamEvaluation(
            String skillpilotId,
            ExamEvaluationRequest request) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        return evaluateActiveExam(skillpilotId, request, learnerService.getCoachLearnerState(skillpilotId));
    }

    /** Use the same authenticated snapshot for the task, solution and rubric in a single tool call. */
    public ExamEvaluationResult getExamEvaluation(String skillpilotId, ExamEvaluationRequest request,
            UnifiedLearnerStateResponse state) {
        learnerService.assertActiveLearnerRouteAccess(skillpilotId);
        if (state == null || !Objects.equals(state.skillpilotId(), skillpilotId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Reload the current learner context.");
        }
        return evaluateActiveExam(skillpilotId, request, state);
    }

    private ExamEvaluationResult evaluateActiveExam(String skillpilotId, ExamEvaluationRequest request,
            UnifiedLearnerStateResponse state) {
        if (request == null || request.goalId() == null || request.goalId().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "goalId must not be empty.");
        }
        learnerService.assertCompletionAssessmentOwner(skillpilotId, request.goalId());
        FrontierGoal active = activeGoal(state);
        if (active == null || !request.goalId().equals(active.id()) || !isExamGoal(active)
                || !coachStateProjection.isExamReadyForHardCheck(active)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The cited goal is not the active exam goal.");
        }
        ExamData exam = active.examData();
        if (exam.getSolutionContent() == null || exam.getSolutionContent().isBlank()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The active exam has no released evaluation data.");
        }
        return new ExamEvaluationResult(
                active.id(),
                exam.getSolutionContent(),
                exam.getSolutionContentEn(),
                examScoring(exam.getScoring()));
    }

    /** Called only after a scored exam and canonical mastery write in the same learner transaction. */
    public void recordVerifiedExamPass(String skillpilotId, String goalId, AssessmentMaterialRevision revision,
            double earnedPoints, double maxPoints, double passingPoints) {
        verifiedExamPassService.record(skillpilotId, goalId, revision, earnedPoints, maxPoints, passingPoints,
                learnerService.resolvePlanningCreditBindingsForAssessment(skillpilotId, goalId, revision));
    }

    public Optional<VerifiedExamPassResponse> latestExamPass(String skillpilotId, String goalId) {
        return verifiedExamPassService.latestForGoal(skillpilotId, goalId);
    }

    public UnifiedLearnerStateResponse setCurriculum(String skillpilotId, UpdateCurriculumRequest request) {
        learnerService.setCurriculumFromPublicCatalog(skillpilotId, request.getCurriculumId());
        return learnerService.getCoachLearnerState(skillpilotId);
    }

    public UnifiedLearnerStateResponse setPersonalization(String skillpilotId, PersonalizationRequest request) {
        learnerService.assertWritableLearningSession(skillpilotId);
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Personalization request is required.");
        }
        if (request.config() != null && !request.config().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Coach personalization accepts only current option references; raw config is not supported.");
        }
        return learnerService.patchPersonalCurriculum(
                skillpilotId,
                request.config(),
                request.goalIds(),
                request.filters(),
                request.optionId());
    }

    /** Reopens exactly one server-authoritative authored personalization decision. */
    public UnifiedLearnerStateResponse rewindPersonalization(String skillpilotId, String rewindId) {
        learnerService.assertWritableLearningSession(skillpilotId);
        if (rewindId == null || rewindId.isBlank() || rewindId.trim().length() > 500) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "rewindId must contain between 1 and 500 characters.");
        }
        learnerService.rewindPersonalization(skillpilotId, rewindId);
        return learnerService.getCoachLearnerState(skillpilotId);
    }

    public RedeemedCoachSession redeemStartCode(String startCode, String language) {
        ChatSessionService.RedeemedSession session = chatSessionService.redeemStartCode(startCode, language);
        return new RedeemedCoachSession(
                session.chatSessionToken(),
                session.expiresAt(),
                session.skillpilotId(),
                withoutSkillpilotId(learnerService.getCoachLearnerState(session.skillpilotId())));
    }

    public UnifiedLearnerStateResponse getSessionState(String sessionToken) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return withoutSkillpilotId(learnerService.getCoachLearnerState(skillpilotId));
                });
    }

    /** Read-only catalog access used for explicit mid-session curriculum navigation. */
    public List<LandscapeSummary> getSessionCurriculumOptions(String sessionToken) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return learnerService.getAvailableBaseCurricula(false);
                });
    }

    /** Read-only personalized scope roots for an explicit mid-session focus switch. */
    public List<com.skillpilot.backend.api.FrontierGoal> getSessionScopeOptions(String sessionToken) {
        return withSessionActivity(sessionToken, skillpilotId -> {
            learnerService.assertActiveLearnerRouteAccess(skillpilotId);
            return learnerService.getScopeNavigationOptions(skillpilotId);
        });
    }

    public UnifiedLearnerStateResponse setSessionScope(String sessionToken, ScopeRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return withoutSkillpilotId(setScope(skillpilotId, request));
                });
    }

    public UnifiedLearnerStateResponse setSessionActiveGoal(String sessionToken, ActiveGoalRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return withoutSkillpilotId(setActiveGoal(skillpilotId, request));
                });
    }

    public MasteryResult setSessionMastery(String sessionToken, MasteryUpdateRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    MasteryResult result = setMastery(skillpilotId, request);
                    if (result.status() != MasteryStatus.CONFLICT || result.state() == null) {
                        return result;
                    }
                    return MasteryResult.conflict(withoutSkillpilotId(result.state()));
                },
                result -> result != null && result.status() == MasteryStatus.UPDATED);
    }

    public MemoryPracticeResponse startSessionMemoryPractice(
            String sessionToken,
            String language,
            MemoryPracticeStartRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return startMemoryPractice(skillpilotId, language, request);
                });
    }

    public MemoryPracticeResponse reviewSessionMemoryPracticeCard(
            String sessionToken,
            String language,
            MemoryPracticeReviewRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return reviewMemoryPracticeCard(skillpilotId, language, request);
                });
    }

    public VerifiedRecallPromptResponse startSessionVerifiedRecall(
            String sessionToken,
            String language,
            VerifiedRecallStartRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return withoutSkillpilotId(
                            learnerService.startVerifiedRecall(skillpilotId, language, request));
                });
    }

    public VerifiedRecallAnswerResponse getSessionVerifiedRecallAnswer(
            String sessionToken,
            String language,
            VerifiedRecallAnswerRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return learnerService.getVerifiedRecallAnswer(skillpilotId, language, request);
                });
    }

    public VerifiedRecallResultResponse recordSessionVerifiedRecallResult(
            String sessionToken,
            String language,
            VerifiedRecallResultRequest request) {
        return withSessionActivity(sessionToken, skillpilotId -> {
            learnerService.assertActiveLearnerRouteAccess(skillpilotId);
            learnerService.assertWritableLearningSession(skillpilotId);
            return withoutSkillpilotId(
                    learnerService.recordVerifiedRecallResult(skillpilotId, language, request));
        });
    }

    /** Session-token adapter for {@link #getExamEvaluation(String, ExamEvaluationRequest)}. */
    public ExamEvaluationResult getSessionExamEvaluation(
            String sessionToken,
            ExamEvaluationRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> getExamEvaluation(skillpilotId, request));
    }

    public UnifiedLearnerStateResponse setSessionCurriculum(String sessionToken, UpdateCurriculumRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return withoutSkillpilotId(setCurriculum(skillpilotId, request));
                });
    }

    public UnifiedLearnerStateResponse setSessionPersonalization(
            String sessionToken,
            PersonalizationRequest request) {
        return withSessionActivity(
                sessionToken,
                skillpilotId -> {
                    learnerService.assertActiveLearnerRouteAccess(skillpilotId);
                    return withoutSkillpilotId(setPersonalization(skillpilotId, request));
                });
    }

    private <T> T withSessionActivity(
            String sessionToken,
            Function<String, T> operation) {
        return withSessionActivity(sessionToken, operation, result -> true);
    }

    private <T> T withSessionActivity(
            String sessionToken,
            Function<String, T> operation,
            Predicate<T> successfulResult) {
        SessionActivityScope outer = activeSessionActivity.get();
        if (outer != null) {
            if (!outer.sessionToken().equals(sessionToken)) {
                throw new IllegalStateException(
                        "A coach activity boundary cannot switch sessions.");
            }
            return operation.apply(outer.skillpilotId());
        }
        String skillpilotId = chatSessionService.resolveSkillpilotIdWithoutActivity(sessionToken);
        return learnerLifecycle.withActivity(
                skillpilotId,
                () -> operation.apply(skillpilotId),
                successfulResult);
    }

    private record SessionActivityScope(String sessionToken, String skillpilotId) {
    }

    private String validateMasteryRequest(MasteryUpdateRequest request) {
        if (request == null) {
            return "setMastery requires a goalId.";
        }
        boolean hasMasteryMap = request.mastery() != null && !request.mastery().isEmpty();
        if (!hasMasteryMap) {
            if (request.goalId() == null || request.goalId().isBlank()) {
                return "setMastery requires a goalId.";
            }
            return null;
        }
        if (request.mastery().size() != 1) {
            return "setMastery accepts exactly one mastery update at a time.";
        }
        Map.Entry<String, Double> entry = request.mastery().entrySet().iterator().next();
        if (entry.getKey() == null || entry.getKey().isBlank()) {
            return "setMastery requires a non-empty goal ID in mastery.";
        }
        if (!isValidMasteryValue(entry.getValue())) {
            return "setMastery value must be between 0.0 and 1.0.";
        }
        return null;
    }

    private MasteryUpdateRequest normalizeMasteryRequest(MasteryUpdateRequest request) {
        if (request.mastery() != null && !request.mastery().isEmpty()) {
            return request;
        }
        return new MasteryUpdateRequest(Map.of(request.goalId(), 1.0), request.goalId());
    }

    private boolean isValidMasteryValue(Double value) {
        return value != null && !value.isNaN() && !value.isInfinite() && value >= 0.0 && value <= 1.0;
    }

    private boolean allowsMasteryWrite(String requiredAction) {
        return "setMastery".equals(requiredAction)
                || "teachActiveGoal".equals(requiredAction)
                || "orientActiveGoal".equals(requiredAction);
    }

    private boolean allowsActiveGoalRedirect(String requiredAction) {
        return allowsMasteryWrite(requiredAction) || "chooseMemoryMode".equals(requiredAction);
    }

    private String extractGoalIdFromMasteryRequest(MasteryUpdateRequest request) {
        if (request == null) {
            return null;
        }
        if (request.goalId() != null && !request.goalId().isBlank()) {
            return request.goalId().trim();
        }
        if (request.mastery() != null && request.mastery().size() == 1) {
            String key = request.mastery().keySet().iterator().next();
            if (key != null && !key.isBlank()) {
                return key.trim();
            }
        }
        return null;
    }

    private FrontierGoal activeGoal(UnifiedLearnerStateResponse state) {
        if (state == null) {
            return null;
        }
        if (state.stateMachine() != null && state.stateMachine().activeGoal() != null) {
            return state.stateMachine().activeGoal();
        }
        return state.activeGoal();
    }

    private boolean isExamGoal(FrontierGoal goal) {
        return goal != null && ("exam".equals(goal.nodeKind()) || goal.examData() != null);
    }

    private ExamScoring examScoring(ExamData.Scoring scoring) {
        if (scoring == null) {
            return null;
        }
        List<ExamScoringStep> steps = scoring.getSteps() == null
                ? List.of()
                : scoring.getSteps().stream()
                        .map(step -> new ExamScoringStep(step.getId(), step.getPoints(), step.getDescription(),
                                step.descriptionEn()))
                        .toList();
        return new ExamScoring(scoring.getMaxPoints(), scoring.getPassingPoints(), steps);
    }

    private UnifiedLearnerStateResponse withoutSkillpilotId(UnifiedLearnerStateResponse state) {
        if (state == null) {
            return null;
        }
        return new UnifiedLearnerStateResponse(
                null,
                state.curriculum(),
                state.frontier(),
                state.goals(),
                state.nextAllowedActions(),
                state.activeFilters(),
                Set.of(),
                state.learningState(),
                state.activeGoal(),
                state.stateMachine(),
                state.levelCompletion());
    }

    private VerifiedRecallPromptResponse withoutSkillpilotId(VerifiedRecallPromptResponse response) {
        if (response == null) {
            return null;
        }
        return new VerifiedRecallPromptResponse(
                response.status(),
                response.instruction(),
                null,
                response.goalId(),
                response.goalTitle(),
                response.totalCards(),
                response.verifiedCards(),
                response.pendingCards(),
                response.eligibleCards(),
                response.blockedCards(),
                response.nextEligibleAt(),
                response.batchSize(),
                response.cards(),
                response.cardId(),
                response.prompt(),
                response.category(),
                response.configuredBatchSize(),
                response.issuedAt());
    }

    private VerifiedRecallResultResponse withoutSkillpilotId(VerifiedRecallResultResponse response) {
        if (response == null) {
            return null;
        }
        return new VerifiedRecallResultResponse(
                response.savedCardId(),
                response.passed(),
                response.verifiedCards(),
                response.pendingCards(),
                response.masterySaved(),
                response.masteryGoalId(),
                response.instruction(),
                withoutSkillpilotId(response.next()));
    }
}
