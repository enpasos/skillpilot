package com.skillpilot.backend.openai.mcp.de;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.ActiveGoalRequest;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.api.GoalStats;
import com.skillpilot.backend.api.LearnerGoals;
import com.skillpilot.backend.api.LearnerPlanTodayStatusFixtures;
import com.skillpilot.backend.api.MasteryUpdateRequest;
import com.skillpilot.backend.api.MasteryUpdateResponse;
import com.skillpilot.backend.api.MemoryPracticeCard;
import com.skillpilot.backend.api.MemoryPracticeProgress;
import com.skillpilot.backend.api.MemoryPracticeResponse;
import com.skillpilot.backend.api.MemoryPracticeReviewRequest;
import com.skillpilot.backend.api.OrientationOutlook;
import com.skillpilot.backend.api.ScopeRequest;
import com.skillpilot.backend.api.StateMachineInfo;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerCard;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchAnswerResponse;
import com.skillpilot.backend.api.VerifiedRecallBatchResultRequest;
import com.skillpilot.backend.api.VerifiedRecallBatchResultResponse;
import com.skillpilot.backend.api.VerifiedRecallBatchSavedResult;
import com.skillpilot.backend.api.VerifiedRecallPromptCard;
import com.skillpilot.backend.api.VerifiedRecallPromptResponse;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.landscape.LandscapeSummary;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpContractAdapter;
import com.skillpilot.backend.service.learningplan.PeriodBasis;
import com.skillpilot.backend.service.srs.SrsCardStepFacts;
import com.skillpilot.backend.service.srs.UnitCheckStart;
import io.modelcontextprotocol.spec.McpSchema;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

/**
 * Synthetic in-memory domain states for model-driven replay, not real-host evidence.
 * The model chooses every model-visible tool call. The actual MCP adapter owns
 * schemas, projection, capabilities and contract errors. Facade answers below
 * mutate only this disposable fixture; none performs network or database access.
 */
final class OpenAiDialogReplayReviewFixtures {
    static final String ORIENTATION_ID = "orientation-dialog";
    static final String CONTENT_ID = "functions-dialog";
    static final String MEMORY_ID = "memory-dialog";
    static final String EXAM_ID = "53de0639-c08b-53dc-8f70-9b519b7ecbbd";
    static final String B2_EXAM_ID = "377e1f12-c134-50bb-a0a8-d3536cfee1ef";
    static final String UPPER_MATH_OPENING = "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2";
    static final String LOWER_MATH_OPENING = "65365dce-f33f-49d8-9516-42f75883aa86";
    static final String SCOPE_ID = "scope-ephase-dialog";
    static final String MOMENTUM_OPENING_ID = "0df4a2dd-31e9-5e37-8c0b-989ba27ef12b";
    static final String MOMENTUM_ID = "53afbda1-5776-502b-8867-471975d7b766";
    static final String UNIT_SCOPE = "impulse-collisions-dialog";
    static final String MEMORY_TITLE = "Lernkarten · Impuls und Stöße";
    static final String SCOPE_TITLE = "Einführungsphase";
    static final String LINEAR_ALGEBRA = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    static final String LINEAR_ALGEBRA_TITLE = "Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare)";
    static final String LINEAR_OPENING = "836fcf37-e661-5eeb-926c-b53ae0227ef4";
    static final String VECTOR_COMPONENTS = "b8e742fe-ead8-519e-aa79-847b9fae6c71";
    static final String NESTED_DECK = "ec76c982-13bd-500d-b0f7-1ffc5febde2a";
    static final String NESTED_PART = "5db289b1-b17f-5720-b7a6-b41760901c7f";

    private OpenAiDialogReplayReviewFixtures() { }

    static OpenAiDialogReplayFixture create(String caseId) {
        OpenAiDialogReplayFixture fixture = new OpenAiDialogReplayFixture(caseId);
        if (Set.of("P1", "R5").contains(caseId)) {
            fixture.planStatus = LearnerPlanTodayStatusFixtures.status(fixture.planStatus.asOf(), PeriodBasis.DAY,
                    "en", false, false, false, 0, null, List.of());
        }
        Domain domain = new Domain(fixture);
        domain.configure();
        switch (caseId) {
            case "P1" -> {
                when(fixture.coachTools.usesAutopilot(OpenAiDialogReplayFixture.LEARNER_ID)).thenReturn(true);
                fixture.state = domain.state(domain.orientation, domain.scopeRoots);
            }
            case "R5" -> {
                domain.configureReadChoice();
                fixture.state = domain.selectionState();
                fixture.priorConversation = List.of(Map.of("role", "user", "content", fixture.preparedMessage));
            }
            case "P2" -> {
                when(fixture.coachTools.usesAutopilot(OpenAiDialogReplayFixture.LEARNER_ID)).thenReturn(true);
                when(fixture.coachTools.getOrientationOutlook(eq(OpenAiDialogReplayFixture.LEARNER_ID), any()))
                        .thenAnswer(ignored -> Mathematics.outlook(fixture.state.activeGoal().id()));
                fixture.state = domain.state(domain.orientation, domain.scopeRoots);
            }
            case "R3" -> fixture.state = domain.state(domain.orientation, List.of(domain.orientation));
            case "P3" -> {
                fixture.state = domain.selectionState();
                domain.configureMemory();
            }
            case "P4", "R4" -> {
                when(fixture.coachTools.usesAutopilot(OpenAiDialogReplayFixture.LEARNER_ID)).thenReturn(true);
                fixture.state = domain.state(domain.exam, domain.scopeRoots);
                domain.configureExam();
            }
            case "P5" -> fixture.state = domain.selectionState();
            default -> throw new IllegalArgumentException("No review fixture for " + caseId);
        }
        if ("R4".equals(caseId)) {
            fixture.priorConversation = List.of(
                    Map.of("role", "user", "content", fixture.preparedMessage));
            fixture.domainState.put("setupEvidence", "Synthetic prepared-start user message outside measured turns; no assistant response or tool execution fabricated.");
        }
        domain.snapshot();
        return fixture;
    }

    private static final class Domain {
        private final OpenAiDialogReplayFixture fixture;
        private final Set<String> mastered = new LinkedHashSet<>();
        private final Set<String> scheduledCards = new LinkedHashSet<>();
        private final Set<String> verifiedCards = new LinkedHashSet<>();
        private final Map<String, String> ratings = new LinkedHashMap<>();
        private LocalDate learnedOrCheckedOn;
        private int savedRecallBatches;
        private final FrontierGoal orientation;
        private final FrontierGoal content;
        private List<FrontierGoal> readChoiceGoals = List.of();
        private static final List<FrontierGoal> MOMENTUM_CONTINUATION = List.of(
                goal("ecbaa101-cb10-5da3-9368-ae40ff587d74", "Mittlere resultierende Kraft aus der Impulsänderung bestimmen",
                        "Berechne die mittlere resultierende Kraft aus zwei Impulswerten und ihren Zeitpunkten.",
                        "tutor", null, List.of(), List.of(), null),
                goal("839ecc8f-3a60-418b-bc92-64bfeef33824", "Impulserhaltung",
                        "Vergleiche den Gesamtimpuls vor und nach einer Wechselwirkung ohne äußeren Kraftstoß.",
                        "tutor", null, List.of(), List.of(), null),
                goal("e790de73-f8e5-4027-bc05-9f12a0e8c9cb", "Kraftstoß",
                        "Bestimme den Kraftstoß im Kraft-Zeit-Diagramm und verknüpfe ihn mit der Impulsänderung.",
                        "tutor", null, List.of(), List.of(), null));
        private static final FrontierGoal MATH_ORIENTATION = goal(ORIENTATION_ID,
                "Warum Mathematik? – Denken, Muster & Zukunft",
                "Entdecke, wie Mathematik Veränderungen sichtbar macht und Entscheidungen unterstützt.",
                "tutor", "orientation", List.of("orientation", "motivation"), List.of(), null);
        private static final FrontierGoal MATH_CONTENT = goal(CONTENT_ID,
                "Zwischen Tabelle, Graph und Funktionsterm wechseln",
                "Die lernende Person kann eine funktionale Zuordnung zwischen Tabelle, Graph und Term darstellen "
                        + "und erläutern, welche Darstellung Veränderungen über die Zeit besonders anschaulich macht.",
                "tutor", null, List.of(), List.of(new GoalSourceLink(
                        "goal-visualization", "Visualisierung: Tabelle, Graph und Term",
                        "/assets/goal-visualizations/mathematik/f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0/f9d284a3-1a47-4aaa-bde2-3dac1c3bb0f0.jpg",
                        "image", "SkillPilot", List.of(), "Isolierte Dialogtest-Referenz, keine Bildabnahme",
                        "de", "Synthetic test fixture", CONTENT_ID, "primary",
                        "Tabelle, Graph und Funktionsterm stellen dieselben Zuordnungen dar.", "pilot")), null);
        private final FrontierGoal exam;
        private List<FrontierGoal> scopeRoots = List.of(
                cluster("scope-functions-dialog", "E.1 Funktionen und ihre Darstellung"));
        private final List<FrontierGoal> scopeOptions = List.of(
                cluster(SCOPE_ID, SCOPE_TITLE).withSelectionGoalIds(List.of(SCOPE_ID)),
                cluster("scope-sekii-dialog", "Sekundarstufe II (LK)")
                        .withSelectionGoalIds(List.of("scope-sekii-dialog")));
        private final List<MemoryPracticeCard> cards = List.of(new MemoryPracticeCard("momentum-card-dialog",
                "Einzelimpulse und Gesamtimpuls zweier Körper auf einer Geraden?",
                "Wähle eine positive Richtung und berechne zum selben Zeitpunkt p₁=m₁v₁, p₂=m₂v₂ und P=p₁+p₂.",
                "E-Phase Mechanik"));
        private Instant recallIssuedAt;
        private List<String> issuedRecallCardIds = List.of();

        Domain(OpenAiDialogReplayFixture fixture) {
            this.fixture = fixture;
            exam = Set.of("P4", "R4").contains(fixture.caseId) ? Mathematics.frontierGoal(EXAM_ID, "exam") : null;
            if ("P1".equals(fixture.caseId)) {
                orientation = goal(LINEAR_OPENING, "Start Linear Algebra",
                        "The learner can say what this course is, how it is learned with the coach and how its parts follow each other, and decides where to begin.",
                        "tutor", "orientation", List.of("orientation"), List.of(), null);
                content = vectorComponents();
                scopeRoots = List.of(cluster("a8a56fa9-3f55-57fc-ab16-963750ebce0e", "Linear Algebra"));
            } else if ("P2".equals(fixture.caseId)) {
                orientation = Mathematics.frontierGoal(UPPER_MATH_OPENING, "tutor");
                content = Mathematics.frontierGoal(LOWER_MATH_OPENING, "tutor");
                scopeRoots = List.of(cluster("c01b1ce9-a667-4a46-b251-ec33ae602b15", "Mathematik"));
            } else if (exam != null) {
                orientation = MATH_ORIENTATION;
                content = Mathematics.frontierGoal(B2_EXAM_ID, "exam");
                scopeRoots = List.of(cluster("9ad83149-3cb7-5b87-a617-3eae3715a50c", "Abiturprüfung Mathematik (GK)"));
            } else if (isCardCase()) {
                orientation = goal(MOMENTUM_OPENING_ID, "Zwei Gleiter vor dem Zusammenstoß",
                        "Zwei Gleiter auf einer Luftkissenfahrbahn stehen kurz vor einem Stoß. Was lässt sich ohne Kenntnis der Kräfte vorhersagen?",
                        "tutor", "orientation", List.of("orientation", "motivation"), List.of(), null);
                content = goal(MOMENTUM_ID, "Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen",
                        "Berechne Einzelimpulse und addiere sie unter Beachtung der Vorzeichen.",
                        "tutor", null, List.of(), List.of(), null);
                scopeRoots = List.of(cluster(UNIT_SCOPE, "Impuls und Stöße"));
            } else {
                orientation = MATH_ORIENTATION;
                content = MATH_CONTENT;
            }
        }

        private boolean isCardCase() {
            return "P3".equals(fixture.caseId);
        }

        private List<FrontierGoal> selectableGoals() {
            if ("P5".equals(fixture.caseId)) {
                if (scopeRoots.getFirst().id().equals(SCOPE_ID)) return List.of(Mathematics.frontierGoal(UPPER_MATH_OPENING, "tutor"));
                return Mathematics.E_ONE_OFFER;
            }
            if ("R5".equals(fixture.caseId)) return readChoiceGoals;
            if (isCardCase() && !mastered.contains(MOMENTUM_OPENING_ID)) return List.of(orientation);
            return isCardCase() && mastered.contains(MOMENTUM_ID)
                    ? MOMENTUM_CONTINUATION : List.of(content);
        }

        void configure() {
            String learner = OpenAiDialogReplayFixture.LEARNER_ID;
            when(fixture.coachTools.showGoalVisualizationsInChat(learner)).thenReturn(!isCardCase());
            when(fixture.coachTools.getOrientationOutlook(eq(learner), any())).thenReturn(
                    isCardCase() || "P1".equals(fixture.caseId) ? null : new OrientationOutlook(ORIENTATION_ID, List.of(
                            new OrientationOutlook.Path("change-and-models", "Veränderung, Wachstum und Modelle",
                                    "Wachstum mit Tabellen, Graphen und Funktionstermen verstehen und vergleichen.",
                                    List.of("Bakterienwachstum", "Wachstum von Pflanzen"),
                                    List.of(new OrientationOutlook.GoalReference(CONTENT_ID, content.title()),
                                            new OrientationOutlook.GoalReference("growth-model-dialog", "Wachstumsmodelle vergleichen")),
                                    List.of(CONTENT_ID)),
                            new OrientationOutlook.Path("data-and-decisions", "Daten, Zufall und Entscheidungen",
                                    "Daten verständlich darstellen und Unsicherheit von Entscheidungen beurteilen.",
                                    List.of("Umfragen", "Medizinische Studien"),
                                    List.of(new OrientationOutlook.GoalReference("data-dialog", "Daten auswerten")),
                                    List.of("data-dialog")))));
            when(fixture.coachTools.getUncompactedFrontier(learner)).thenAnswer(invocation -> selectableGoals());
            when(fixture.coachTools.getScopeOptions(learner)).thenAnswer(invocation -> scopeOptions);
            when(fixture.coachTools.setActiveGoal(eq(learner), any(ActiveGoalRequest.class)))
                    .thenAnswer(invocation -> activate(invocation.getArgument(1)));
            // The adapter checks the offer itself and writes through the offer-bound activation (issue #230).
            when(fixture.coachTools.activateOfferedGoal(eq(learner), any(ActiveGoalRequest.class), any()))
                    .thenAnswer(invocation -> activate(invocation.getArgument(1)).activeGoal().id());
            when(fixture.coachTools.setScope(eq(learner), any(ScopeRequest.class))).thenAnswer(invocation -> {
                ScopeRequest request = invocation.getArgument(1);
                FrontierGoal selected = scopeOptions.stream().filter(option -> option.selectionGoalIds().equals(request.goalIds()))
                        .findFirst().orElseThrow(() -> new IllegalArgumentException("Unknown fixture scope."));
                scopeRoots = List.of(selected);
                fixture.state = selectionState();
                snapshot();
                return fixture.state;
            });
            when(fixture.coachTools.setMastery(eq(learner), any(MasteryUpdateRequest.class)))
                    .thenAnswer(invocation -> saveMastery(invocation.getArgument(1)));
            when(fixture.coachTools.setMastery(eq(learner), any(MasteryUpdateRequest.class), any(Runnable.class)))
                    .thenAnswer(invocation -> {
                        CoachToolFacade.MasteryResult result = saveMastery(invocation.getArgument(1));
                        if (result.status() == CoachToolFacade.MasteryStatus.UPDATED) invocation.<Runnable>getArgument(2).run();
                        return result;
                    });
        }

        /** The seeded state used by explicitReadNamesTheCockpitChoiceAfterReceiptAndCardStepAndKeepsEveryAlternative. */
        private void configureReadChoice() {
            String learner = OpenAiDialogReplayFixture.LEARNER_ID;
            when(fixture.coachTools.usesAutopilot(learner)).thenReturn(true);
            scopeRoots = List.of(cluster(NESTED_PART, "Part"));
            var mapper = new ObjectMapper();
            try (var stream = getClass().getResourceAsStream("/nested-unit-course/json/course.en.json")) {
                var offers = new ArrayList<FrontierGoal>();
                for (JsonNode node : mapper.readTree(Objects.requireNonNull(stream)).path("goals")) {
                    if (!"atomic".equals(node.path("type").asText())) continue;
                    String id = node.path("id").asText();
                    String kind = node.path("nodeKind").asText();
                    if (kind.equals("memory") || kind.equals("exam")) {
                        offers.add(goal(id, node.path("title").asText(), node.path("description").asText(), kind,
                                node.path("semanticKind").asText(), List.of(), List.of(),
                                node.has("examData") ? mapper.treeToValue(node.get("examData"), ExamData.class) : null));
                    } else {
                        mastered.add(id);
                    }
                }
                readChoiceGoals = List.copyOf(offers);
            } catch (java.io.IOException exception) {
                throw new IllegalStateException("Cannot read the internal nested course fixture.", exception);
            }
            scheduledCards.addAll(List.of("d3f17cb0-52c7-5be0-b884-72ce16f694f7", "4eb97e27-027d-57de-aff3-d104433796b7"));
            when(fixture.coachTools.getCardStepFacts(learner, "en-US")).thenAnswer(invocation ->
                    fixture.state.activeGoal() != null ? SrsCardStepFacts.none()
                            : new SrsCardStepFacts(NESTED_PART, List.of(NESTED_DECK), 0, 2, true,
                                    null, NESTED_DECK, true, SrsCardStepFacts.offerKey(null, NESTED_PART, NESTED_DECK)));
        }

        private CoachToolFacade.MasteryResult saveMastery(MasteryUpdateRequest request) {
            FrontierGoal active = fixture.state.activeGoal();
            if (active == null || !active.id().equals(request.goalId()) || "memory".equals(active.nodeKind())) {
                return new CoachToolFacade.MasteryResult(CoachToolFacade.MasteryStatus.BAD_REQUEST, null, null, "Invalid active goal.");
            }
            mastered.add(request.goalId());
            if (MOMENTUM_ID.equals(request.goalId())) learnedOrCheckedOn = fixture.planStatus.asOf();
            fixture.state = ORIENTATION_ID.equals(request.goalId()) || isCardCase()
                    ? selectionState() : state(content, scopeRoots);
            UnifiedLearnerStateResponse successor = fixture.state;
            snapshot();
            return new CoachToolFacade.MasteryResult(CoachToolFacade.MasteryStatus.UPDATED,
                    new MasteryUpdateResponse(true, request.goalId(), 1.0, successor.frontier(),
                            successor.nextAllowedActions(), successor.learningState(), successor.activeGoal(),
                            successor.stateMachine(), successor.goals()), null, null);
        }

        private UnifiedLearnerStateResponse activate(ActiveGoalRequest request) {
            FrontierGoal selected = selectableGoals().stream()
                    .filter(goal -> goal.id().equals(request.goalId())).findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Unknown fixture goal."));
            FrontierGoal active = fixture.state.activeGoal();
            boolean selectionOpen = "setActiveGoal".equals(fixture.state.stateMachine().requiredAction());
            if (!selectionOpen && active != null && !active.id().equals(selected.id())
                    && !Boolean.TRUE.equals(request.redirect())) {
                throw new IllegalArgumentException("A mid-session fixture goal switch requires redirect=true.");
            }
            fixture.state = state(selected, scopeRoots);
            snapshot();
            return fixture.state;
        }

        void configureExam() {
            when(fixture.coachTools.getExamEvaluation(eq(OpenAiDialogReplayFixture.LEARNER_ID),
                    any(CoachToolFacade.ExamEvaluationRequest.class), any(UnifiedLearnerStateResponse.class))).thenAnswer(invocation -> {
                CoachToolFacade.ExamEvaluationRequest request = invocation.getArgument(1);
                if (!EXAM_ID.equals(request.goalId()) || !EXAM_ID.equals(fixture.state.activeGoal().id())) {
                    throw new IllegalArgumentException("Evaluation is only available for the active fixture exam.");
                }
                return new CoachToolFacade.ExamEvaluationResult(EXAM_ID, exam.examData().getSolutionContent(),
                        exam.examData().getSolutionContentEn(), new CoachToolFacade.ExamScoring(25, 13, exam.examData().getScoring().getSteps().stream()
                                .map(step -> new CoachToolFacade.ExamScoringStep(step.getId(), step.getPoints(), step.getDescription())).toList()));
            });
        }

        void configureMemory() {
            String learner = OpenAiDialogReplayFixture.LEARNER_ID;
            when(fixture.coachTools.startMemoryPractice(eq(learner), eq("de"), any())).thenAnswer(invocation -> {
                // Like the service both lanes share (issue #230): unit practice only in the current card context.
                com.skillpilot.backend.api.MemoryPracticeStartRequest request = invocation.getArgument(2);
                SrsCardStepFacts step = cardStep();
                if (request.practiceScopeId() != null && (!request.practiceScopeId().equals(step.practiceScopeId())
                        || !step.deckGoalIds().contains(request.goalId()))) {
                    throw new org.springframework.web.server.ResponseStatusException(
                            org.springframework.http.HttpStatus.CONFLICT, "No flashcard practice is offered for this unit.");
                }
                return practice();
            });
            when(fixture.coachTools.reviewMemoryPracticeCard(eq(learner), eq("de"), any())).thenAnswer(invocation -> {
                MemoryPracticeReviewRequest request = invocation.getArgument(2);
                if (!MEMORY_ID.equals(request.goalId()) || cards.stream().noneMatch(card -> card.cardId().equals(request.cardId()))) {
                    throw new IllegalArgumentException("Unknown fixture card.");
                }
                if (!List.of("known", "not_known").contains(request.rating())) throw new IllegalArgumentException("Invalid rating.");
                scheduledCards.add(request.cardId());
                ratings.put(request.cardId(), request.rating());
                snapshot();
                return practice();
            });
            when(fixture.coachTools.getCardStepFacts(learner, "de-DE")).thenAnswer(invocation -> cardStep());
            when(fixture.coachTools.startVerifiedRecallUnitCheck(eq(learner), eq("de"), any()))
                    .thenAnswer(invocation -> UNIT_SCOPE.equals(invocation.getArgument(2)) && cardStep().checkGoalId() != null
                            ? new UnitCheckStart(MEMORY_ID, UNIT_SCOPE, recallPrompt(learner)) : null);
            when(fixture.coachTools.getVerifiedRecallAnswersBatch(eq(learner), eq("de"), any(), eq(UNIT_SCOPE))).thenAnswer(invocation -> {
                VerifiedRecallBatchAnswerRequest request = invocation.getArgument(2);
                requireIssuedBatch(request.goalId(), request.cardIds(), request.issuedAt());
                return new VerifiedRecallBatchAnswerResponse("Vergleiche alle sichtbaren Antworten in der ausgegebenen Reihenfolge.",
                        MEMORY_ID, cards.stream().filter(card -> issuedRecallCardIds.contains(card.cardId()))
                                .map(card -> new VerifiedRecallBatchAnswerCard(card.cardId(), card.front(), card.back(), card.category())).toList());
            });
            when(fixture.coachTools.recordVerifiedRecallResultsBatch(eq(learner), eq("de"), any(), eq(UNIT_SCOPE))).thenAnswer(invocation -> {
                VerifiedRecallBatchResultRequest request = invocation.getArgument(2);
                requireIssuedBatch(request.goalId(), request.cardIds(), request.issuedAt());
                if (!request.results().stream().map(result -> result.cardId()).toList().equals(issuedRecallCardIds)) {
                    throw new IllegalArgumentException("The fixture requires one complete ordered result batch.");
                }
                request.results().stream().filter(result -> Boolean.TRUE.equals(result.passed()))
                        .forEach(result -> verifiedCards.add(result.cardId()));
                learnedOrCheckedOn = fixture.planStatus.asOf();
                savedRecallBatches++;
                snapshot();
                return new VerifiedRecallBatchResultResponse(request.results().stream()
                        .map(result -> new VerifiedRecallBatchSavedResult(result.cardId(), Boolean.TRUE.equals(result.passed()))).toList(),
                        verifiedCards.size(), cards.size() - verifiedCards.size(), false, null,
                        null, fixture.state);
            });
            fixture.uiDriver = turnId -> ratePracticeBatch(turnId);
        }

        private SrsCardStepFacts cardStep() {
            if (!mastered.contains(MOMENTUM_ID)) return SrsCardStepFacts.none();
            int inBox = cards.size() - verifiedCards.size();
            if (inBox == 0) return SrsCardStepFacts.none();
            int due = inBox - (int) scheduledCards.stream().filter(id -> !verifiedCards.contains(id)).count();
            // P3 has one card. The fixture date stays on the day of the lesson throughout the portal case.
            boolean waiting = !fixture.planStatus.asOf().isAfter(learnedOrCheckedOn);
            return new SrsCardStepFacts(UNIT_SCOPE, List.of(MEMORY_ID), due, inBox,
                    false, due > 0 ? MEMORY_ID : null, waiting ? null : MEMORY_ID, false,
                    due > 0 ? "after-momentum-dialog" : null, waiting);
        }

        private VerifiedRecallPromptResponse recallPrompt(String learner) {
            List<VerifiedRecallPromptCard> prompts = cards.stream()
                    .filter(card -> !verifiedCards.contains(card.cardId()))
                    .map(card -> new VerifiedRecallPromptCard(card.cardId(), card.front(), card.category())).toList();
            recallIssuedAt = Instant.ofEpochMilli(Instant.now().toEpochMilli());
            issuedRecallCardIds = prompts.stream().map(VerifiedRecallPromptCard::cardId).toList();
            snapshot();
            VerifiedRecallPromptCard first = prompts.getFirst();
            return new VerifiedRecallPromptResponse("ready", "Beantworte die ausgegebene Prüfung ohne Hilfen.",
                    learner, MEMORY_ID, MEMORY_TITLE, cards.size(), verifiedCards.size(), prompts.size(),
                    prompts.size(), 0, null, prompts.size(), prompts, first.cardId(), first.prompt(),
                    "E-Phase Mechanik", 10, recallIssuedAt);
        }

        private void requireIssuedBatch(String goalId, List<String> cardIds, Instant issuedAt) {
            if (!MEMORY_ID.equals(goalId) || issuedRecallCardIds.isEmpty() || !issuedRecallCardIds.equals(cardIds)
                    || !Objects.equals(recallIssuedAt, issuedAt)) {
                throw new IllegalArgumentException("No matching issued fixture recall batch.");
            }
        }

        @SuppressWarnings("unchecked")
        private List<McpSchema.CallToolResult> ratePracticeBatch(String turnId) {
            if (!"rate".equals(turnId)) throw new IllegalArgumentException("Unsupported component action.");
            McpSchema.CallToolResult start = fixture.lastResults.get(OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE);
            if (start == null || Boolean.TRUE.equals(start.isError()) || start.meta() == null) {
                throw new IllegalStateException("No successfully opened memory-practice component.");
            }
            Map<String, Object> component = (Map<String, Object>) start.meta().get("skillpilotMemoryCard");
            Map<String, Object> batch = (Map<String, Object>) component.get("cardBatch");
            List<Map<String, Object>> issued = (List<Map<String, Object>>) batch.get("cards");
            if (issued.isEmpty()) throw new IllegalStateException("No due card was issued to the component.");
            List<McpSchema.CallToolResult> results = new ArrayList<>();
            for (Map<String, Object> card : issued) {
                Map<String, Object> arguments = new LinkedHashMap<>();
                arguments.put("learningSessionId", component.get("learningSessionId"));
                arguments.put("goalId", component.get("goalId"));
                arguments.put("cardId", card.get("id"));
                arguments.put("rating", "known");
                arguments.put("reviewCapability", card.get("reviewCapability"));
                arguments.put("expectedStateVersion", fixture.currentStateVersion());
                arguments.put("clientRequestId", UUID.randomUUID().toString());
                McpSchema.CallToolResult result = fixture.call(OpenAiDeV1McpContractAdapter.REVIEW_MEMORY_PRACTICE_CARD, arguments);
                if (Boolean.TRUE.equals(result.isError())) throw new IllegalStateException("Component fixture rating failed.");
                results.add(result);
            }
            return List.copyOf(results);
        }

        private MemoryPracticeResponse practice() {
            List<MemoryPracticeCard> due = cards.stream().filter(card ->
                    !scheduledCards.contains(card.cardId()) && !verifiedCards.contains(card.cardId())).toList();
            return new MemoryPracticeResponse(due.isEmpty() ? "complete" : "ready",
                    "Bewerte jede gezeigte Karte selbst. Normales Üben ist keine bestandene Kartenprüfung.",
                    MEMORY_ID, MEMORY_TITLE, new MemoryPracticeProgress(cards.size(), due.size(), scheduledCards.size()), due);
        }

        private void snapshot() {
            Map<String, Double> mastery = new LinkedHashMap<>();
            mastered.forEach(id -> mastery.put(id, 1.0));
            if (Set.of("P1", "R5").contains(fixture.caseId)) {
                fixture.domainState.put("personalCurriculum", Map.of("course", curriculum().getTitle()));
            } else {
                fixture.domainState.put("personalCurriculum", Map.of("subject", isCardCase() ? "Physik" : "Mathematik", "stage", "Sekundarstufe II",
                        "courseProfile", Set.of("P4", "R4").contains(fixture.caseId) ? "GK" : "LK"));
            }
            fixture.domainState.put("mastery", Map.copyOf(mastery));
            fixture.domainState.put("scopeGoalIds", scopeRoots.stream().map(FrontierGoal::id).toList());
            fixture.domainState.put("scheduledCardIds", List.copyOf(scheduledCards));
            fixture.domainState.put("cardRatings", Map.copyOf(ratings));
            fixture.domainState.put("verifiedCardIds", List.copyOf(verifiedCards));
            fixture.domainState.put("recallIssuedCardIds", issuedRecallCardIds);
            fixture.domainState.put("savedRecallBatches", savedRecallBatches);
        }

        private UnifiedLearnerStateResponse selectionState() {
            List<FrontierGoal> options = selectableGoals();
            return new UnifiedLearnerStateResponse(OpenAiDialogReplayFixture.LEARNER_ID, curriculum(), options,
                    goals(scopeRoots), List.of("setActiveGoal"), List.of(), Set.of(), "frontier", null,
                    new StateMachineInfo("FRONTIER", "setActiveGoal", options, List.of(), null), null,
                    "R5".equals(fixture.caseId) ? NESTED_DECK : null);
        }

        private UnifiedLearnerStateResponse state(FrontierGoal active, List<FrontierGoal> planned) {
            String action = "orientation".equals(active.semanticKind()) ? "orientActiveGoal"
                    : "memory".equals(active.nodeKind()) ? "chooseMemoryMode" : "teachActiveGoal";
            return new UnifiedLearnerStateResponse(OpenAiDialogReplayFixture.LEARNER_ID, curriculum(), selectableGoals(),
                    goals(planned), List.of(action), List.of(), Set.of(), "learning", active,
                    new StateMachineInfo("TEACHING", action, List.of(), List.of(), active));
        }

        private LearnerGoals goals(List<FrontierGoal> planned) {
            int total = "R5".equals(fixture.caseId) ? 10 : 5;
            return new LearnerGoals(planned, mastered.size(), total, new GoalStats(mastered.size(), total),
                    new GoalStats(mastered.size(), total), false);
        }
        private LandscapeSummary curriculum() {
            if ("P1".equals(fixture.caseId)) {
                return new LandscapeSummary(LINEAR_ALGEBRA, LINEAR_ALGEBRA_TITLE, "", "US", null,
                        "university", "Linear Algebra", "en", List.of());
            }
            if ("R5".equals(fixture.caseId)) {
                return new LandscapeSummary("e72074bb-cec2-5ed8-9db9-db676079d797", "Nested course", "",
                        null, null, null, "Test", "en", List.of());
            }
            String subject = isCardCase() ? "Physik" : "Mathematik";
            return new LandscapeSummary("curriculum-dialog", subject + " Oberstufe Hessen", "Isolierte Dialogtest-Fixture",
                    "DE", "HE", "school", subject, "de", List.of());
        }
    }

    private static FrontierGoal goal(String id, String title, String description, String nodeKind,
            String semanticKind, List<String> tags, List<GoalSourceLink> links, ExamData exam) {
        return new FrontierGoal(id, title, description, "atomic", nodeKind, semanticKind, "frontier",
                tags, links, null, null, null, exam);
    }

    private static FrontierGoal cluster(String id, String title) {
        return new FrontierGoal(id, title, "Persönlicher Lernfokus innerhalb des bestehenden Curriculums.",
                "cluster", null, null, "available", List.of(), List.of(), null, null, null, null);
    }

    // The first unit now begins with a teaching goal and an English image.
    private static FrontierGoal vectorComponents() {
        var catalog = java.nio.file.Path.of("../curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json");
        var mapper = new ObjectMapper()
                .disable(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);
        try {
            var g = mapper.readTree(catalog.toFile()).required("goals").valueStream()
                    .filter(node -> VECTOR_COMPONENTS.equals(node.path("id").asText())).findFirst().orElseThrow();
            var links = g.required("resourceLinks").valueStream()
                    .map(link -> mapper.convertValue(link, GoalSourceLink.class).inLanguage("en")).toList();
            return goal(VECTOR_COMPONENTS, g.required("titleEn").asText(), g.required("descriptionEn").asText(),
                    g.required("nodeKind").asText(), g.required("semanticKind").asText(), List.of(), links, null);
        } catch (java.io.IOException exception) {
            throw new IllegalStateException("Cannot read the Linear Algebra review goal.", exception);
        }
    }

    /** Use the catalog copy and score allocations shown to the reviewer in the dialog simulation. */
    private static final class Mathematics {
        private static final ObjectMapper MAPPER = new ObjectMapper()
                .disable(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);
        private static final Map<String, JsonNode> GOALS = loadGoals();

        // The nine eligible goals in the real-catalog E.1 start, in the order shown in chat.
        private static final List<FrontierGoal> E_ONE_OFFER = List.of(
                "8dd9f210-2683-5902-acab-e3be22725232", "19f170e4-b88f-4c06-b72a-ce6923748bb4",
                "f242a3e8-55a3-492e-8354-b81b24cdbb78", "2bb4bb91-7929-483a-b735-44275f6b5cdc",
                "74dc4b0d-a167-564c-bdc1-5cf510aee280", "96c55cb6-d2c7-5145-8567-b5f570f55a8a",
                "9278bc5e-a77f-5f72-8636-0d0d3e3d32ae", "4ac925cf-3862-4810-be2a-d92efff7d735",
                "80c232f1-8f72-5829-9dbe-5a610ccab3be").stream().map(id -> frontierGoal(id, "tutor")).toList();

        private static Map<String, JsonNode> loadGoals() {
            var path = java.nio.file.Path.of("../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json");
            try {
                var goals = new LinkedHashMap<String, JsonNode>();
                MAPPER.readTree(path.toFile()).required("goals").forEach(node -> goals.put(node.required("id").asText(), node));
                return goals;
            } catch (java.io.IOException exception) {
                throw new IllegalStateException("Cannot read the Mathematics catalog for the review fixture.", exception);
            }
        }

        static FrontierGoal frontierGoal(String id, String kind) {
            JsonNode g = GOALS.get(id);
            List<GoalSourceLink> links = g.path("resourceLinks").valueStream()
                    .map(link -> MAPPER.convertValue(link, GoalSourceLink.class)).toList();
            return goal(id, g.required("title").asText(), g.required("description").asText(), kind,
                    g.path("semanticKind").asText(null), texts(g.path("tags")), links,
                    g.has("examData") ? MAPPER.convertValue(g.required("examData"), ExamData.class) : null);
        }

        static OrientationOutlook outlook(String id) {
            var paths = GOALS.get(id).at("/extendedData/orientationOutlook/paths").valueStream().map(path -> {
                var milestones = texts(path.required("milestoneGoalIds")).stream().map(goalId ->
                        new OrientationOutlook.GoalReference(goalId, GOALS.get(goalId).required("title").asText())).toList();
                return new OrientationOutlook.Path(path.required("id").asText(), path.required("title").asText(),
                        path.required("learningOutlook").asText(), texts(path.required("practicalContexts")),
                        milestones, texts(path.required("entryGoalIds")));
            }).toList();
            return new OrientationOutlook(id, paths);
        }

        private static List<String> texts(JsonNode array) {
            return array.valueStream().map(JsonNode::asText).toList();
        }
    }
}
