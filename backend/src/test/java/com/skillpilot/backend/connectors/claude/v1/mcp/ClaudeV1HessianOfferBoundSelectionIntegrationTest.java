package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LevelCompletionActionRequest;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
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
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Issue #230 on the real catalog, Hesse E.1 (Product Owner decision of 1 December 2026): the Claude
 * coach starts only what the backend offered, the child unit is a focus choice, and with a followed
 * plan and AutoPilot off the learner chooses on every path.
 */
@SpringBootTest(properties = {
        ClaudeV1TestProperties.ENABLED, ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET, ClaudeV1TestProperties.BETA_DISABLED,
        "spring.datasource.url=jdbc:h2:mem:hessian-offer-bound;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1HessianOfferBoundSelectionIntegrationTest {
    private static final String MOTION_OPENING = "a4d4efe1-7d30-526b-ac9c-806113da4363";
    private static final String FALL_OPENING = "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e";
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATH = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String MEASUREMENT_ERRORS = "8aff7aac-321b-5172-ac55-877876bfd2cd";
    private static final String RETIRED_EXAM = "a9562b05-c54d-5635-9244-3f7dd24a8642";
    private static final String UNKNOWN = "00000000-0000-4000-8000-000000000230";

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired CompositionViewService compositionViews;
    @Autowired com.skillpilot.backend.landscape.LandscapeService landscapeDefinitions;
    @Autowired LearnerRepository learnerRepository;
    @Autowired MasteryRepository masteryRepository;
    @Autowired ObjectMapper mapper;
    @Autowired TransactionTemplate transactions;
    private String learnerId;
    private String session;
    private ClaudeV1PublishedActions published;

    @AfterEach void clearAuthentication() { SecurityContextHolder.clearContext(); }

    /** Finding 1: E.1 focused, both openings done, no plans. The write accepts exactly the offer. */
    @Test
    void hessianE1StartsExactlyWhatItOffers() throws Exception {
        createLearner();
        String section = configurePhysicsUnit("G9", "SekII", "GK", "DE-HE", "physics-e1-motion", null);
        learners.setPreferences(learnerId, null, false, false);
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(List.of(new Mastery(learner, MOTION_OPENING, 1.0), new Mastery(learner, FALL_OPENING, 1.0)));
        newSession();
        JsonNode entry = context();
        List<String> offered = frontierIds(entry);
        assertThat(offered).isNotEmpty().doesNotContain(MEASUREMENT_ERRORS);
        published.assertEveryPublishedActionIsAccepted(entry, navigation());

        Set<String> candidates = new LinkedHashSet<>(learners.getUncompactedRichFrontier(learnerId).stream()
                .filter(goal -> "atomic".equals(goal.type())).map(FrontierGoal::id).toList());
        candidates.addAll(learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(section)));
        // A cluster, a passed opening, a retired exam and an id outside the Personal Curriculum.
        candidates.addAll(List.of(MEASUREMENT_ERRORS, PHYSICS, MOTION_OPENING, RETIRED_EXAM, UNKNOWN));
        candidates.removeAll(offered);
        assertThat(candidates).contains(MEASUREMENT_ERRORS);
        for (String goal : candidates) assertRefused(goal);
    }

    /** Finding 2: the child unit is a focus choice; under the parent its opening is not offered and is refused. */
    @ParameterizedTest
    @CsvSource({"G8,GK", "G8,LK", "G9,GK", "G9,LK"})
    void theChildUnitIsAFocusChoiceAndItsOpeningStartsOnlyThere(String duration, String course) throws Exception {
        createLearner();
        String parent = configurePhysicsUnit(duration, "SekII", course, "DE-HE", "physics-e1-motion", null);
        String child = parent.replace(":structure:physics-e1-motion", ":structure:physics-e1-accelerated-and-free-fall");
        learners.setPreferences(learnerId, null, false, false);
        newSession();
        JsonNode entry = context();
        assertThat(frontierIds(entry)).containsExactly(MOTION_OPENING);
        JsonNode navigation = navigation();
        assertThat(StreamSupport.stream(navigation.spliterator(), false)
                .map(option -> ids(option.path("goalIds"))).toList()).contains(List.of(child));
        published.assertEveryPublishedActionIsAccepted(entry, navigation);
        assertRefused(FALL_OPENING);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactly(parent);

        successful(ClaudeV1Contract.TOOL_SET_FOCUS, writeArgs(Map.of("goalIds", List.of(child))));
        JsonNode childEntry = context();
        assertThat(frontierIds(childEntry)).containsExactly(FALL_OPENING);
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", FALL_OPENING)));
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(FALL_OPENING);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactly(child);
        assertThat(learners.getMastery(learnerId)).doesNotContainKey(MOTION_OPENING);
    }

    /** Finding 3: a stored, hidden Physics opening is not offered while only Mathematics is focused. */
    @Test
    void aStoredHiddenOpeningOfAnotherSubjectIsRefused() throws Exception {
        createLearner();
        configurePhysicsUnit("G9", "SekII", "GK", "DE-HE", "physics-e1-motion", "GK");
        learners.setPreferences(learnerId, null, false, false);
        FrontierGoal mathFocus = learners.getScopeNavigationOptions(learnerId).stream()
                .filter(option -> String.valueOf(option.title()).contains("Mathemati")).findFirst().orElseThrow();
        learners.setPlannedGoals(learnerId, Set.copyOf(mathFocus.selectionGoalIds()));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(FALL_OPENING);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);
        newSession();
        JsonNode shown = context();
        assertThat(shown.path("activeGoal").isObject()).isFalse();
        assertThat(frontierIds(shown)).doesNotContain(FALL_OPENING);
        assertRefused(FALL_OPENING);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactlyInAnyOrderElementsOf(mathFocus.selectionGoalIds());
        assertThat(learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(FALL_OPENING);
    }

    /** Issue #216: a Mathematics opening under a Physics section is bound by the Mathematics exam. */
    @Test
    void aGoalBoundByAnotherSubjectsExamIsNotOfferedAndIsRefused() throws Exception {
        String physicsOpening = "5c44b9ba-9b05-4774-95d5-073230d3fc4f";
        String mathOpening = "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2";
        String mathGoal = "2850e8f6-2330-50d3-a577-d519540d9924";
        createLearner();
        String section = configurePhysicsUnit(null, "SekII", "LK", "DE-SL", "physics-sl-unit-e", "LK");
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(true);
        learnerRepository.saveAndFlush(learner);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        var selected = learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(section));
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Einführungsphase", List.of(
                new LearnerLearningPlanApi.Block("section", "learning", section, "Einführungsphase", monday,
                        monday.plusDays(6), null, selected, List.of(section), true))), today);
        learningPlans.upsert(learnerId, MATH, new LearnerLearningPlanApi.UpsertRequest(0L, "Mathematik mit Klausur", List.of(
                new LearnerLearningPlanApi.Block("topic", "learning", mathGoal, "Mathematik", monday, monday.plusDays(4),
                        null, List.of(mathGoal), List.of(mathGoal), true),
                new LearnerLearningPlanApi.Block("exam", "milestone", null, "Klausur",
                        null, null, monday.plusDays(10), null, List.of(mathGoal), true))), today);
        followPlans();
        newSession();
        JsonNode context = context();
        assertThat(frontierIds(context)).contains(physicsOpening).doesNotContain(mathOpening);
        assertRefused(mathOpening);
        published.assertEveryPublishedActionIsAccepted(context, navigation());
    }

    /** A completion route owns navigation: no goal selection, its own choices are accepted. */
    @Test
    void aSelectionWhileACompletionRouteOwnsNavigationIsRefused() throws Exception {
        String preparation = "3016ec37-1c2e-47db-83f5-e767923bc97e";
        Learner learner = new Learner();
        learnerId = "hessian-offer-route-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setStrictMode(true);
        learner.setAutoPilot(false);
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "CrossStage", "durationModel", "G9"),
                MATH, Map.of("selected", true, "filterId", "GK+LK"),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learner = learnerRepository.saveAndFlush(learner);
        learners.setPlannedGoals(learnerId, Set.of(preparation));
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest(
                "selectProfile", "automatic:personal-curriculum", null, null,
                learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision()));
        newSession();
        JsonNode context = context();
        assertThat(context.path("levelCompletion").isObject()).isTrue();
        assertThat(frontierIds(context)).isEmpty();
        assertRefused(preparation);
        published.assertEveryPublishedActionIsAccepted(context, null);
    }

    /** Finding 5, AutoPilot off: the learner chooses on every path (Product Owner, 1 December 2026). */
    @Test
    void withAPlanAndAutopilotOffTheLearnerChoosesOnEveryPath() throws Exception {
        planLearner(false);
        newSession();
        JsonNode entry = context();
        JsonNode plan = entry.path("learningPlanToday");
        assertThat(plan.path("guidance").path("state").asText()).isEqualTo("chooseGoal");
        assertThat(plan.path("resumeAvailable").asBoolean()).isTrue();
        List<String> choices = frontierIds(entry);
        List<String> backendChoices = learningPlans.getManualCoachPlanGoals(learnerId, "de").orElseThrow().stream()
                .map(LearnerLearningPlanService.CoachPlanGoal::goalId).toList();
        assertThat(choices).hasSizeGreaterThan(1).isEqualTo(backendChoices);
        // The plan's next goal is shown first: it is what a plain request to continue starts.
        JsonNode wouldResume = json(published.callAndRollBack(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN,
                Map.of("expectedStateVersion", version())));
        assertThat(wouldResume.path("context").path("activeGoal").path("id").asText()).isEqualTo(choices.getFirst());
        published.assertEveryPublishedActionIsAccepted(entry, null);
        for (String goal : List.of(RETIRED_EXAM, UNKNOWN, PHYSICS)) assertRefused(goal);

        // The context: the learner picks the second choice.
        String picked = choices.get(1);
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", picked)));
        assertThat(activeGoalId()).isEqualTo(picked);

        // After a passed goal nothing starts by itself; the choices are offered again.
        if (ordinaryGoal(picked)) {
            Map<String, Object> mastery = successful(ClaudeV1Contract.TOOL_SET_MASTERY, writeArgs(Map.of("goalId", picked)));
            assertThat(activeGoalId()).isNull();
            JsonNode successor = mapper.valueToTree(mastery.get("context"));
            assertThat(successor.path("activeGoal").isObject()).isFalse();
            assertThat(frontierIds(successor)).isNotEmpty().doesNotContain(picked);
        } else {
            Learner learner = learnerRepository.findById(learnerId).orElseThrow();
            learner.setActiveGoalId(null);
            learnerRepository.saveAndFlush(learner);
        }

        // "weiter": resume starts the plan's next goal.
        JsonNode next = context();
        assertThat(next.path("learningPlanToday").path("resumeAvailable").asBoolean()).isTrue();
        Map<String, Object> resumed = successful(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, writeArgs(Map.of()));
        String resumedGoal = mapper.valueToTree(resumed.get("context")).path("activeGoal").path("id").asText();
        assertThat(resumedGoal).isNotBlank().isEqualTo(activeGoalId()).isNotEqualTo(picked);

        // A named subject becomes the focus and leaves the goal open.
        JsonNode beforeSwitch = context();
        String otherSubject = StreamSupport.stream(beforeSwitch.path("learningPlanToday").path("subjects").spliterator(), false)
                .filter(subject -> subject.path("canContinue").asBoolean() && !subject.path("current").asBoolean())
                .map(subject -> subject.path("subject").asText()).findFirst().orElseThrow();
        Map<String, Object> switched = successful(ClaudeV1Contract.TOOL_SWITCH_LEARNING_PLAN_SUBJECT,
                writeArgs(Map.of("subject", otherSubject)));
        assertThat(switched.get("presentationInstruction")).isEqualTo(ClaudeV1McpContractAdapter.PLAN_SUBJECT_CHOICE_INSTRUCTION);
        JsonNode subjectChoices = mapper.valueToTree(switched.get("context"));
        assertThat(subjectChoices.path("activeGoal").isObject()).isFalse();
        assertThat(activeGoalId()).isNull();
        JsonNode afterSwitch = context();
        List<String> afterIds = frontierIds(afterSwitch);
        assertThat(afterIds).isNotEmpty().isEqualTo(frontierIds(subjectChoices));
        // Two subjects: the Physics plan's next goal leads as the plan proposal, the named subject's goals follow.
        JsonNode proposal = afterSwitch.path("frontier").path(0);
        assertThat(proposal.path("planProposal").asBoolean()).isTrue();
        assertThat(proposal.path("subject").asText()).isNotEqualTo(otherSubject);
        assertThat(StreamSupport.stream(afterSwitch.path("frontier").spliterator(), false)
                .filter(choice -> !choice.path("planProposal").asBoolean())
                .map(choice -> choice.path("subject").asText()).distinct().toList()).containsExactly(otherSubject);
        // "weiter" starts exactly the first choice shown, the plan's next goal.
        JsonNode weiter = json(published.callAndRollBack(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN,
                Map.of("expectedStateVersion", version())));
        assertThat(weiter.path("context").path("activeGoal").path("id").asText()).isEqualTo(afterIds.getFirst());
        // The chosen subject is current: a second switch to it would change nothing and is not offered.
        assertThat(StreamSupport.stream(afterSwitch.path("learningPlanToday").path("subjects").spliterator(), false)
                .filter(subject -> otherSubject.equals(subject.path("subject").asText()))
                .map(subject -> subject.path("canContinue").asBoolean()).toList()).containsExactly(false);
        published.assertEveryPublishedActionIsAccepted(afterSwitch, null);
        String mathChoice = afterIds.get(1);
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", mathChoice)));
        assertThat(activeGoalId()).isEqualTo(mathChoice);
    }

    /** A plan choice behind an unfinished opening: the published id is the opening, and choosing it starts it. */
    @Test
    void aPlanChoiceBehindAnUnfinishedOpeningPublishesAndStartsTheOpening() throws Exception {
        planLearner(false, false);
        newSession();
        JsonNode entry = context();
        assertThat(entry.path("learningPlanToday").path("guidance").path("state").asText()).isEqualTo("chooseGoal");
        JsonNode first = entry.path("frontier").path(0);
        assertThat(first.path("id").asText()).isEqualTo(MOTION_OPENING);
        assertThat(first.path("planProposal").asBoolean()).isTrue();
        published.assertEveryPublishedActionIsAccepted(entry, null);
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", MOTION_OPENING)));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(learner.getActiveGoalId()).isEqualTo(MOTION_OPENING);
        if (learner.getPendingUnitEntry() != null) {
            assertThat(mapper.readTree(learner.getPendingUnitEntry()).path("openingGoalId").asText()).isEqualTo(MOTION_OPENING);
        }
        assertThat(learners.getMastery(learnerId)).doesNotContainKey(MOTION_OPENING);
    }

    /** Finding 5, AutoPilot on: the backend chooses, and another reachable goal stays selectable on request. */
    @Test
    void withAPlanAndAutopilotOnTheBackendChoosesAndAnotherReachableGoalStaysSelectable() throws Exception {
        planLearner(true);
        newSession();
        JsonNode entry = context();
        assertThat(entry.path("learningPlanToday").path("guidance").path("state").asText()).isEqualTo("resume");
        assertThat(frontierIds(entry)).isNotEmpty();
        published.assertEveryPublishedActionIsAccepted(entry, null);

        Map<String, Object> resumed = successful(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, writeArgs(Map.of()));
        String chosen = mapper.valueToTree(resumed.get("context")).path("activeGoal").path("id").asText();
        assertThat(chosen).isNotBlank().isEqualTo(activeGoalId());
        if (ordinaryGoal(chosen)) {
            successful(ClaudeV1Contract.TOOL_SET_MASTERY, writeArgs(Map.of("goalId", chosen)));
            assertThat(activeGoalId()).as("the handoff after a passed goal runs with AutoPilot on")
                    .isNotNull().isNotEqualTo(chosen);
        }
    }

    private boolean ordinaryGoal(String goalId) {
        var definition = landscapeDefinitions.getGoalDefinition(goalId);
        return definition != null && definition.getExamData() == null && !"memory".equals(definition.getNodeKind());
    }

    private void planLearner(boolean autoPilot) throws Exception {
        planLearner(autoPilot, true);
    }

    private void planLearner(boolean autoPilot, boolean openingsDone) throws Exception {
        createLearner();
        String section = configurePhysicsUnit("G9", "SekII", "GK", "DE-HE", "physics-e1-motion", "GK");
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(learner);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        var selected = learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(section));
        var graph = new CompletionProfileCompiler().normalizePrerequisites(
                learners.getLearningPlanCompletionContext(learnerId).canonicalGoals());
        var prior = new HashSet<String>();
        for (String goal : selected) prior.addAll(graph.transitivePrerequisites(goal));
        prior.removeAll(selected);
        if (openingsDone) prior.addAll(List.of(MOTION_OPENING, FALL_OPENING));
        else prior.removeAll(List.of(MOTION_OPENING, FALL_OPENING));
        Learner masteredBy = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(prior.stream().map(id -> new Mastery(masteredBy, id, 1.0)).toList());
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Abschnitt", List.of(
                new LearnerLearningPlanApi.Block("section", "learning", section, "Abschnitt", monday,
                        monday.plusDays(6), null, selected, List.of(section), true))), today);
        followPlans();
    }

    private void followPlans() {
        transactions.executeWithoutResult(status -> {
            Learner following = learnerRepository.findById(learnerId).orElseThrow();
            following.setFollowLearningPlans(true);
            learnerRepository.saveAndFlush(following);
        });
    }

    /** Refused before anything is written: revision, active goal, focus and parked entry stay. */
    private void assertRefused(String goalId) throws Exception {
        Learner before = learnerRepository.findById(learnerId).orElseThrow();
        List<String> focus = learners.getPlannedGoals(learnerId);
        // redirect=true passes the check for a visible active goal, so the refusal is the offer's.
        Map<String, Object> arguments = new LinkedHashMap<>(Map.of("goalId", goalId, "redirect", true));
        McpSchema.CallToolResult result = call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(arguments));
        assertThat(result.isError()).as("%s must be refused, got %s", goalId, result.content()).isTrue();
        assertThat(json(result).path("errorCode").asText()).as("refusal of %s", goalId).isEqualTo("CONFLICT");
        Learner after = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(after.getCoachStateRevision()).isEqualTo(before.getCoachStateRevision());
        assertThat(after.getActiveGoalId()).isEqualTo(before.getActiveGoalId());
        assertThat(after.getPendingUnitEntry()).isEqualTo(before.getPendingUnitEntry());
        assertThat(learners.getPlannedGoals(learnerId)).isEqualTo(focus);
    }

    private void createLearner() throws Exception {
        Learner learner = new Learner();
        learnerId = "hessian-offer-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setStrictMode(true);
        learner.setAutoPilot(false);
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "SekII", "durationModel", "G9"),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learnerRepository.saveAndFlush(learner);
    }

    private String configurePhysicsUnit(String duration, String stage, String course, String jurisdiction,
            String structureId, String mathCourse) throws Exception {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        Map<String, Object> scope = new HashMap<>(Map.of("selected", true, "filterId", jurisdiction, "stage", stage));
        if (duration != null) scope.put("durationModel", duration);
        Map<String, Object> curriculum = new LinkedHashMap<>();
        curriculum.put(ROOT, scope);
        curriculum.put(PHYSICS, Map.of("selected", true, "filterId", course));
        if (mathCourse != null) curriculum.put(MATH, Map.of("selected", true, "filterId", mathCourse));
        curriculum.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
        curriculum.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        curriculum.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(curriculum));
        learner.setFollowLearningPlans(false);
        learner.setUseAssessmentShortcuts(false);
        learnerRepository.saveAndFlush(learner);
        var requested = new HashMap<>(Map.of("schoolForm", "Gymnasium", "jurisdiction", jurisdiction,
                "stage", stage, "courseProfile", course));
        if (duration != null) requested.put("durationModel", duration);
        String view = (String) compositionViews.findLearnerScopeView(PHYSICS, requested).get("viewId");
        String unitFocus = "composition:" + view + ":structure:" + structureId;
        learners.setPlannedGoals(learnerId, Set.of(unitFocus));
        return unitFocus;
    }

    private void newSession() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused", List.of(
                new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        published = new ClaudeV1PublishedActions(mapper, transactions, this::call);
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) {
            successful(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
        }
    }

    private String activeGoalId() { return learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId(); }
    private long version() { return learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision(); }
    private JsonNode context() throws Exception { return mapper.valueToTree(successful(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of())); }
    private JsonNode navigation() throws Exception {
        return mapper.valueToTree(successful(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of())).path("navigationOptions");
    }

    private Map<String, Object> writeArgs(Map<String, Object> extra) {
        Map<String, Object> result = new LinkedHashMap<>(extra);
        result.put("clientRequestId", UUID.randomUUID().toString());
        result.put("expectedStateVersion", version());
        return result;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> successful(String tool, Map<String, Object> arguments) throws Exception {
        McpSchema.CallToolResult response = call(tool, arguments);
        assertThat(response.isError()).as("%s: %s", tool, response.content()).isNotEqualTo(Boolean.TRUE);
        return mapper.convertValue(json(response), Map.class);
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

    private static List<String> frontierIds(JsonNode context) { return ids(context.path("frontier")); }
    private static List<String> ids(JsonNode entries) {
        return StreamSupport.stream(entries.spliterator(), false)
                .map(entry -> entry.isTextual() ? entry.asText() : entry.path("id").asText()).toList();
    }
}
