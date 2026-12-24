package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LevelCompletionActionRequest;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.CompositionViewService;
import com.skillpilot.backend.service.LearnerLearningPlanService;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * With AutoPilot on the backend chooses, also in chat (4 December 2026, decided by Claude under the Product Owner's
 * standing approval and reported to him). A coach read activates nothing; with AutoPilot on, no goal in progress, no
 * followed plan and no completion route it marks the frontier goal that the Cockpit read would start, chosen by the
 * same function on the same frontier, and its guidance tells the coach to start it. The frontier stays the same offer
 * in the same order; every goal of it stays selectable.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:autopilot-choice;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1AutopilotChoiceIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String BIOLOGY = "08a43a1b-d97e-522c-9dfa-c950a493364e";
    private static final String LINEAR_ALGEBRA = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    private static final String LINEAR_ALGEBRA_OPENING = "836fcf37-e661-5eeb-926c-b53ae0227ef4";
    private static final String BAVARIA_YEAR_5 = "composition:de-by-gym-math-gk:structure:math-layout-seki-j5";
    private static final String MOTION_OPENING = "a4d4efe1-7d30-526b-ac9c-806113da4363";
    private static final String FALL_OPENING = "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e";
    private static final String GUIDANCE = "autopilotChoice";

    /** A learner scope: the subject with its Land, stage and course, an optional stored focus and passed goals. */
    record Scope(String name, String subject, String jurisdiction, String stage, String course, String focus,
            List<String> passed) {
        @Override
        public String toString() {
            return name;
        }
    }

    static Stream<Scope> scopes() {
        return Stream.of(
                new Scope("Mathematics Hesse Sek II GK in a view", MATHEMATICS, "DE-HE", "SekII", "GK", null, List.of()),
                new Scope("Mathematics Bavaria cross-stage GK, focus on year 5", MATHEMATICS, "DE-BY", "CrossStage", "GK",
                        BAVARIA_YEAR_5, List.of()),
                new Scope("Biology Bavaria Sek II without a view", BIOLOGY, "DE-BY", "SekII", null, null, List.of()),
                new Scope("Linear Algebra course after its opening", null, null, null, null, null,
                        List.of(LINEAR_ALGEBRA_OPENING)));
    }

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired LearnerService learnerService;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired CompositionViewService compositionViews;
    @Autowired com.skillpilot.backend.landscape.LandscapeService landscapes;
    @Autowired TransactionTemplate transactions;
    @Autowired ObjectMapper mapper;
    private String session;
    private String chatLearner;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    /**
     * The marked goal of a coach read is the goal a twin's Cockpit read starts; the read writes nothing; the offer is the
     * one the learner gets with AutoPilot off, in the same order; the write accepts the marked goal and any other offered
     * goal.
     */
    @ParameterizedTest(name = "{0}")
    @MethodSource("scopes")
    void theCoachReadMarksTheGoalTheCockpitReadStarts(Scope scope) throws Exception {
        String manual = createLearner(scope, false);
        newChat(manual);
        JsonNode withoutAutopilot = context();
        assertThat(marked(withoutAutopilot)).as("AutoPilot off").isEmpty();
        assertThat(guidanceState(withoutAutopilot)).isEqualTo("paused");
        List<String> suggested = suggested(withoutAutopilot);
        assertThat(suggested).as("suggestion for the learner of %s", scope).hasSize(1);
        assertThat(withoutAutopilot.path("learningPlanToday").path("guidance").path("instruction").asText())
                .contains("The learner chooses the next goal", "suggested=true", "select that one instead");

        String coach = createLearner(scope, true);
        newChat(coach);
        Learner before = learners.findById(coach).orElseThrow();
        JsonNode context = context();
        List<String> frontier = frontierIds(context);
        assertThat(frontier).as("frontier of %s", scope).isNotEmpty().isEqualTo(frontierIds(withoutAutopilot));
        assertThat(context.path("activeGoal").isObject()).isFalse();
        assertThat(marked(context)).as("marked entries of %s", scope).hasSize(1);
        String choice = marked(context).getFirst();
        // Without AutoPilot the learner chooses, and the coach proposes the goal AutoPilot would start.
        assertThat(suggested).containsExactly(choice);
        assertThat(suggested(context)).as("nothing is suggested when the backend chooses").isEmpty();
        assertThat(guidanceState(context)).isEqualTo(GUIDANCE);
        assertThat(context.path("learningPlanToday").path("guidance").path("instruction").asText())
                .contains("autopilotChoice=true", "set_skillpilot_active_goal", "without presenting a list");
        assertThat(context.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
        // R1: the read activates nothing and the revision stays.
        Learner after = learners.findById(coach).orElseThrow();
        assertThat(after.getActiveGoalId()).isNull();
        assertThat(after.getCoachStateRevision()).isEqualTo(before.getCoachStateRevision());
        assertThat(context.path("stateVersion").asLong()).isEqualTo(before.getCoachStateRevision());
        assertThat(marked(context())).as("a second read marks the same goal").containsExactly(choice);

        // The twin's Cockpit read starts exactly the marked goal.
        String twin = createLearner(scope, true);
        UnifiedLearnerStateResponse cockpit = learnerService.getLearnerState(twin);
        assertThat(cockpit.activeGoal()).as("Cockpit activation of %s", scope).isNotNull();
        assertThat(choice).as("%s", scope).isEqualTo(cockpit.activeGoal().id());

        // The write accepts the marked goal; the goal is then in progress and nothing is marked.
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", choice));
        assertThat(learners.findById(coach).orElseThrow().getActiveGoalId()).isEqualTo(choice);
        JsonNode started = context();
        assertThat(started.path("activeGoal").path("id").asText()).isEqualTo(choice);
        assertThat(marked(started)).isEmpty();
        assertThat(guidanceState(started)).isNotEqualTo(GUIDANCE);

        // Another offered goal stays selectable.
        String other = frontier.stream().filter(id -> !id.equals(choice)).findFirst().orElse(null);
        if (other != null) {
            String chooser = createLearner(scope, true);
            newChat(chooser);
            assertThat(marked(context())).containsExactly(choice);
            successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", other));
            assertThat(context().path("activeGoal").path("id").asText()).isEqualTo(other);
        }
        System.out.println("AutopilotChoice: " + scope + ": frontier " + frontier.size() + ", marked " + choice
                + " at position " + frontier.indexOf(choice) + ", Cockpit activates " + cockpit.activeGoal().id());
    }

    /** A followed plan keeps the paths of issue #230 in both states: no mark and no AutoPilot guidance. */
    @Test
    void aFollowedPlanKeepsItsOwnGuidanceWithAndWithoutAutopilot() throws Exception {
        for (boolean autoPilot : List.of(false, true)) {
            String learner = planLearner(autoPilot);
            newChat(learner);
            JsonNode context = context();
            assertThat(guidanceState(context)).as("AutoPilot %s", autoPilot).isEqualTo(autoPilot ? "resume" : "chooseGoal");
            assertThat(frontierIds(context)).isNotEmpty();
            assertThat(marked(context)).as("AutoPilot %s", autoPilot).isEmpty();
        }
    }

    /** A completion route owns navigation: no mark, also with AutoPilot on. */
    @Test
    void aCompletionRouteOwnsNavigationAndNothingIsMarked() throws Exception {
        String learner = createLearner(new Scope("Mathematics Hesse cross-stage", MATHEMATICS, "DE-HE", "CrossStage",
                "GK+LK", null, List.of()), true);
        learnerService.chooseLevelCompletion(learner, new LevelCompletionActionRequest(
                "selectProfile", "automatic:personal-curriculum", null, null,
                learners.findById(learner).orElseThrow().getCoachStateRevision()));
        newChat(learner);
        JsonNode context = context();
        assertThat(context.path("levelCompletion").isObject()).isTrue();
        assertThat(marked(context)).isEmpty();
        assertThat(guidanceState(context)).isNotEqualTo(GUIDANCE);
    }

    /**
     * R7, no followed plan: the focus write in chat already starts a goal with AutoPilot on (the write reads the state
     * the Cockpit way), so the context after it holds the goal in progress and nothing is marked; another subject is a
     * focus choice. The subject switch of the learning plan is refused without a followed plan.
     */
    @Test
    void theFocusWriteStartsAGoalWithAutopilotAndTheSubjectSwitchNeedsAPlan() throws Exception {
        String learner = physicsLearner(true, false);
        newChat(learner);
        JsonNode entry = context();
        assertThat(marked(entry)).hasSize(1);
        JsonNode navigation = mapper.valueToTree(successful(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()))
                .path("navigationOptions");
        JsonNode mathematics = StreamSupport.stream(navigation.spliterator(), false)
                .filter(option -> option.path("title").asText().contains("Mathemati")).findFirst().orElseThrow();
        List<String> focus = StreamSupport.stream(mathematics.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
        successful(ClaudeV1Contract.TOOL_SET_FOCUS, Map.of("goalIds", focus));
        String started = learners.findById(learner).orElseThrow().getActiveGoalId();
        assertThat(started).as("the focus write starts a goal with AutoPilot on").isNotNull();
        JsonNode afterFocus = context();
        assertThat(afterFocus.path("activeGoal").path("id").asText()).isEqualTo(started);
        assertThat(marked(afterFocus)).isEmpty();
        assertThat(guidanceState(afterFocus)).isNotEqualTo(GUIDANCE);
        assertThat(learnerService.resolveLearningPlanGoalIds(learner, MATHEMATICS, focus)).contains(started);

        McpSchema.CallToolResult switched = call(ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT,
                writeArgs(learner, Map.of("subject", "Mathematik")));
        assertThat(switched.isError()).as("the plan subject switch without a followed plan").isTrue();
        System.out.println("AutopilotChoice R7: focus write on " + focus + " started " + started
                + "; plan subject switch without a plan: " + json(switched).path("errorCode").asText());
    }

    /** R7 with a followed plan: the subject switch starts the subject's next goal with AutoPilot on; nothing is marked. */
    @Test
    void theSubjectSwitchStartsAGoalWithAutopilot() throws Exception {
        String learner = planLearner(true);
        newChat(learner);
        JsonNode entry = context();
        // The other subject beside the Physics plan: Mathematics, a subject of the Personal Curriculum.
        String subject = StreamSupport.stream(entry.path("learningPlanToday").path("subjects").spliterator(), false)
                .filter(item -> item.path("canContinue").asBoolean() && !item.path("current").asBoolean())
                .map(item -> item.path("subject").asText()).filter(name -> name.startsWith("Mathe")).findFirst().orElseThrow();
        Map<String, Object> switched = successful(ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT, Map.of("subject", subject));
        JsonNode returned = mapper.valueToTree(switched.get("context"));
        assertThat(returned.path("activeGoal").path("id").asText()).isNotBlank()
                .isEqualTo(learners.findById(learner).orElseThrow().getActiveGoalId());
        assertThat(marked(returned)).isEmpty();
        assertThat(guidanceState(returned)).isNotEqualTo(GUIDANCE);
        System.out.println("AutopilotChoice R7: subject switch to " + subject + " started "
                + returned.path("activeGoal").path("id").asText() + " (" + returned.path("activeGoal").path("title").asText() + ")");
    }

    /**
     * Review finding 2, without a stored focus row: the Linear Algebra course with every ordinary goal passed, so only
     * its decks and exams remain and every released card is due, and no completion ledger. The Cockpit stores the default
     * focus, the course unit, and defers the closing goal for the due cards of that unit; the coach reads the same
     * effective focus and marks nothing.
     */
    @Test
    void withoutAStoredFocusTheDueCardsOfTheDefaultFocusDeferTheClosingGoal() throws Exception {
        String twin = closingLearner(LINEAR_ALGEBRA);
        UnifiedLearnerStateResponse cockpit = learnerService.getLearnerState(twin);
        assertThat(cockpit.activeGoal()).as("the Cockpit defers the closing goal for the due cards").isNull();
        assertThat(learnerService.getPlannedGoals(twin)).as("the Cockpit stored the default focus").hasSize(1);

        String coach = closingLearner(LINEAR_ALGEBRA);
        newChat(coach);
        JsonNode context = context();
        assertThat(frontierIds(context)).isNotEmpty();
        assertThat(marked(context)).as("the coach marks what the Cockpit starts: nothing").isEmpty();
        assertThat(guidanceState(context)).isNotEqualTo(GUIDANCE);
        assertThat(learnerService.getPlannedGoals(coach)).isEqualTo(learnerService.getPlannedGoals(twin));
        System.out.println("AutopilotChoice default focus: frontier " + frontierIds(context).size() + ", cardStep "
                + context.path("cardStep"));
    }

    /**
     * The reviewer's first input on this base: canonical Biology chosen directly (no Land, no stage), every goal but the
     * decks passed. The default focus the Cockpit stores is the overview's Biology node, which holds no card unit, so the
     * Cockpit starts the deck; the coach marks the same deck.
     */
    @Test
    void canonicalBiologyChosenDirectlyMarksTheDeckTheCockpitStarts() throws Exception {
        String twin = closingLearner(BIOLOGY);
        UnifiedLearnerStateResponse cockpit = learnerService.getLearnerState(twin);
        String coach = closingLearner(BIOLOGY);
        newChat(coach);
        JsonNode context = context();
        assertThat(marked(context)).isEqualTo(cockpit.activeGoal() == null ? List.of() : List.of(cockpit.activeGoal().id()));
        System.out.println("AutopilotChoice Biology: Cockpit starts " + (cockpit.activeGoal() == null ? null
                : cockpit.activeGoal().id()) + ", focus " + learnerService.getPlannedGoals(twin) + ", coach marks "
                + marked(context) + ", cardStep " + context.path("cardStep"));
    }

    /** A course or subject chosen directly, AutoPilot on, every goal of its projection passed except decks and exams. */
    private String closingLearner(String landscapeId) {
        String id = "autopilot-choice-closing-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(id);
        learner.setAutoPilot(true);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setSelectedCurriculum(landscapeId);
        try {
            learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(landscapeId, Map.of("selected", true),
                    "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", landscapeId,
                            "completedOptionIds", List.of(), "migrationCompleted", true))));
        } catch (Exception impossible) {
            throw new IllegalStateException(impossible);
        }
        learners.saveAndFlush(learner);
        pass(id, landscapes.getById(landscapeId).getGoals().stream()
                .filter(goal -> "atomic".equals(goal.getType()) && !closing(goal)).map(goal -> goal.getId()).toList());
        for (int round = 0; round < 40; round++) {
            List<String> open = atomicFrontier(id).stream().filter(goalId -> !closing(landscapes.getGoalDefinition(goalId))).toList();
            if (open.isEmpty()) break;
            pass(id, open);
        }
        assertThat(atomicFrontier(id)).as("only decks and exams remain").isNotEmpty()
                .allSatisfy(goalId -> assertThat(closing(landscapes.getGoalDefinition(goalId))).isTrue());
        return id;
    }

    private List<String> atomicFrontier(String learnerId) {
        return learnerService.getCoachLearnerState(learnerId).frontier().stream()
                .filter(goal -> "atomic".equals(goal.type())).map(goal -> goal.id()).toList();
    }

    /** A deck goal or an exam: the goals whose start waits for due unit cards. */
    private static boolean closing(com.skillpilot.backend.landscape.LearningGoal goal) {
        return goal != null && (goal.getExtendedData() != null && goal.getExtendedData().get("vocabularySource") != null
                || "exam".equalsIgnoreCase(goal.getNodeKind()) || goal.getExamData() != null);
    }

    private String createLearner(Scope scope, boolean autoPilot) throws Exception {
        String id = "autopilot-choice-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(id);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        if (scope.subject() == null) {
            learner.setSelectedCurriculum(LINEAR_ALGEBRA);
            learner.setPersonalCurriculum(null);
        } else {
            learner.setSelectedCurriculum(ROOT);
            Map<String, Object> config = new LinkedHashMap<>();
            Map<String, Object> root = new LinkedHashMap<>(Map.of("selected", true, "filterId", scope.jurisdiction()));
            root.put("stage", scope.stage());
            config.put(ROOT, root);
            if ("CrossStage".equals(scope.stage())) {
                config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
                config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
            }
            Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
            if (scope.course() != null) entry.put("filterId", scope.course());
            config.put(scope.subject(), entry);
            config.put("__skillpilotPersonalizationFlow",
                    Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
            learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        }
        learners.saveAndFlush(learner);
        if (scope.focus() != null) learnerService.setPlannedGoals(id, Set.of(scope.focus()));
        pass(id, scope.passed());
        return id;
    }

    /** Hessian Physics Sek II GK focused on E.1 with both openings passed, Mathematics GK beside it. */
    private String physicsLearner(boolean autoPilot, boolean followPlans) throws Exception {
        String id = "autopilot-choice-physics-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(id);
        learner.setSelectedCurriculum(ROOT);
        learner.setStrictMode(true);
        learner.setAutoPilot(autoPilot);
        learner.setFollowLearningPlans(followPlans);
        learner.setUseAssessmentShortcuts(false);
        Map<String, Object> curriculum = new LinkedHashMap<>();
        curriculum.put(ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "SekII", "durationModel", "G9"));
        curriculum.put(PHYSICS, Map.of("selected", true, "filterId", "GK"));
        curriculum.put(MATHEMATICS, Map.of("selected", true, "filterId", "GK"));
        curriculum.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
        curriculum.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        curriculum.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(curriculum));
        learners.saveAndFlush(learner);
        learnerService.setPlannedGoals(id, Set.of(e1(id)));
        pass(id, List.of(MOTION_OPENING, FALL_OPENING));
        return id;
    }

    private String e1(String learner) {
        String view = (String) compositionViews.findLearnerScopeView(PHYSICS, new HashMap<>(Map.of("schoolForm", "Gymnasium",
                "jurisdiction", "DE-HE", "stage", "SekII", "courseProfile", "GK", "durationModel", "G9"))).get("viewId");
        return "composition:" + view + ":structure:physics-e1-motion";
    }

    /** The Hessian E.1 learner with a followed Physics plan for this week (as in the tests of issue #230). */
    private String planLearner(boolean autoPilot) throws Exception {
        String id = physicsLearner(autoPilot, false);
        String section = e1(id);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        var selected = learnerService.resolveLearningPlanGoalIds(id, PHYSICS, List.of(section));
        var graph = new CompletionProfileCompiler().normalizePrerequisites(
                learnerService.getLearningPlanCompletionContext(id).canonicalGoals());
        var prior = new HashSet<String>();
        for (String goal : selected) prior.addAll(graph.transitivePrerequisites(goal));
        prior.removeAll(selected);
        prior.removeAll(List.of(MOTION_OPENING, FALL_OPENING));
        pass(id, List.copyOf(prior));
        learningPlans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Abschnitt", List.of(
                new LearnerLearningPlanApi.Block("section", "learning", section, "Abschnitt", monday,
                        monday.plusDays(6), null, selected, List.of(section), true))), today);
        transactions.executeWithoutResult(status -> {
            Learner following = learners.findById(id).orElseThrow();
            following.setFollowLearningPlans(true);
            learners.saveAndFlush(following);
        });
        return id;
    }

    private void pass(String learnerId, List<String> goals) {
        if (goals.isEmpty()) return;
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(goals.stream().map(goal -> new Mastery(learner, goal, 1.0)).toList());
    }

    private void newChat(String learnerId) throws Exception {
        chatLearner = learnerId;
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) successful(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private JsonNode context() throws Exception {
        return mapper.valueToTree(successful(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of()));
    }

    /** A read, or a write at the learner's current state version with a fresh request id. */
    @SuppressWarnings("unchecked")
    private Map<String, Object> successful(String tool, Map<String, Object> arguments) throws Exception {
        Map<String, Object> request = arguments;
        if (!ClaudeV1Contract.TOOL_GET_COACH_CONTEXT.equals(tool) && !ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS.equals(tool)
                && !ClaudeV1CompletionContractRegistry.TOOL_CONFIRM.equals(tool)) {
            request = writeArgs(chatLearner, arguments);
        }
        McpSchema.CallToolResult response = call(tool, request);
        assertThat(response.isError()).as("%s: %s", tool, response.content()).isNotEqualTo(Boolean.TRUE);
        return mapper.convertValue(json(response), Map.class);
    }

    private Map<String, Object> writeArgs(String learnerId, Map<String, Object> extra) {
        Map<String, Object> result = new LinkedHashMap<>(extra);
        result.put("clientRequestId", UUID.randomUUID().toString());
        result.put("expectedStateVersion", learners.findById(learnerId).orElseThrow().getCoachStateRevision());
        return result;
    }

    private JsonNode json(McpSchema.CallToolResult response) throws Exception {
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private McpSchema.CallToolResult call(String name, Map<String, Object> arguments) {
        Map<String, Object> request = new LinkedHashMap<>(arguments);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private static String guidanceState(JsonNode context) {
        return context.path("learningPlanToday").path("guidance").path("state").asText();
    }

    private static List<String> marked(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> entry.has("autopilotChoice"))
                .peek(entry -> assertThat(entry.path("autopilotChoice").asBoolean()).isTrue())
                .map(entry -> entry.path("id").asText()).toList();
    }

    private static List<String> suggested(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> entry.path("suggested").asBoolean()).map(entry -> entry.path("id").asText()).toList();
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
