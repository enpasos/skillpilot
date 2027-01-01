package com.skillpilot.backend.openai.mcp.de.v1;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LevelCompletionActionRequest;
import com.skillpilot.backend.api.OpenAiDeCoachStartRequest;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.openai.mcp.de.ReviewSample;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.CompositionViewService;
import com.skillpilot.backend.service.LearnerLearningPlanService;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.OpenAiDeCoachConnectionService;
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
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Issue #230 on the real catalog, Hesse E.1, in the ChatGPT lane (rules 1, 2, 3 and 5 since 7 December 2026): the
 * coach starts only what the backend offered and the child unit is a focus choice; with a followed plan and
 * AutoPilot off the learner chooses on every path, the plan's next goal first, and a plain "weiter" chooses it;
 * with AutoPilot on the offered goals stay selectable beside resume, and the context a passed goal returns keeps
 * the frontier empty beside the successor and sends a named goal to a fresh choice.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=jdbc:h2:mem:openai-hessian-offer-bound;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
        "skillpilot.openai.coach.v1.enabled=true", "skillpilot.openai.coach.v1.writes-enabled=true",
        "skillpilot.openai.coach.v1.oauth.enabled=true", "skillpilot.openai.coach.v1.mcp.enabled=true",
        "skillpilot.openai.coach.v1.security.secure-mode=true",
        "skillpilot.openai.coach.v1.oauth.client-id=hessian-offer-test-client",
        "skillpilot.openai.coach.v1.oauth.client-secret=hessian-offer-client-secret-0123456789",
        "skillpilot.openai.coach.v1.oauth.redirect-uris=https://chatgpt.com/connector/oauth/hessian-offer-callback",
        "skillpilot.security.signing-secret=hessian-offer-signing-secret-0123456789"
})
@ActiveProfiles("test")
class OpenAiDeHessianOfferBoundSelectionIntegrationTest {
    private static final String MOTION_OPENING = "a4d4efe1-7d30-526b-ac9c-806113da4363";
    private static final String FALL_OPENING = "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e";
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATH = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String MEASUREMENT_ERRORS = "8aff7aac-321b-5172-ac55-877876bfd2cd";
    private static final String RETIRED_EXAM = "a9562b05-c54d-5635-9244-3f7dd24a8642";
    private static final String UNKNOWN = "00000000-0000-4000-8000-000000000230";
    private static final String NAMED_GOAL_DE = "Nennt die lernende Person ein anderes Lernziel oder eine Prüfung";

    @LocalServerPort int port;
    @Autowired OpenAiDeV1McpContractAdapter adapter;
    @Autowired OpenAiDeCoachConnectionService sessions;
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
    private OpenAiDePublishedActions published;

    @AfterEach void clearAuthentication() { SecurityContextHolder.clearContext(); }

    @Test
    void p1OrdinaryEnglishStartTeachesLinearAlgebraAndReturnsTheActiveSuccessor() throws Exception {
        String opening = "836fcf37-e661-5eeb-926c-b53ae0227ef4";
        // The first goal of the refresher U0, which opens without an orientation goal since the cut into building blocks.
        String successorId = "b8e742fe-ead8-519e-aa79-847b9fae6c71";
        ReviewSample sample = ReviewSample.prepare("P1", port, mapper);
        learnerId = sample.learnerId();
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId)).isEmpty();
        assertThat(activeGoalId()).isNull();

        session = sample.startLearning();
        authenticateSession();
        assertThat(activeGoalId()).isEqualTo(opening);
        JsonNode pending = context();
        assertThat(pending.at("/completionContract/status").asText()).isEqualTo("pending");
        successful(OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT,
                Map.of("receiptCapability", pending.at("/completionContract/receiptCapability").asText()));
        JsonNode first = context();
        assertThat(first.path("interactionMode").asText()).isEqualTo("orientation");
        assertThat(first.at("/activeGoal/goalId").asText()).isEqualTo(opening);
        assertThat(first.at("/activeGoal/title").asText()).isEqualTo("Start Linear Algebra");
        assertThat(first.path("instruction").asText())
                .contains("Do not ask to save or close in this first message", "agreeing to close after that summary")
                .doesNotContain("Save warranted ordinary or exam mastery immediately");
        assertThat(first.path("goalVisualization").isObject()).isFalse();

        // The learner responds to the opening. The coach closes positively and waits for a separate reply.
        assertThat(context().at("/activeGoal/goalId").asText()).isEqualTo(opening);
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId)).isEmpty();
        JsonNode closing = context();
        assertThat(closing.at("/activeGoal/goalId").asText()).isEqualTo(opening);
        JsonNode saved = successful(OpenAiDeV1McpContractAdapter.SET_MASTERY, writeArgs(Map.of("goalId", opening)));
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId)).singleElement().satisfies(row -> {
            assertThat(row.getGoalKey()).isEqualTo(opening);
            assertThat(row.getValue()).isEqualTo(1.0);
        });
        JsonNode successor = saved.path("context");
        assertThat(successor.at("/activeGoal/goalId").asText())
                .as("active successor: %s", successor.path("activeGoal")).isEqualTo(successorId);
        assertThat(successor.at("/activeGoal/title").asText()).isEqualTo("Read and write vector components");
        assertThat(successor.path("instruction").asText())
                .contains("Save warranted ordinary or exam mastery immediately")
                .doesNotContain("agreeing to close after that summary");
        assertThat(activeGoalId()).isEqualTo(successorId);
        // Unlike an orientation goal, this goal has its own image.
        assertThat(successor.path("goalVisualization").isObject()).isTrue();
        assertThat(optionIds(successor)).isEmpty();
    }

    /** E.1 focused, both openings done, no plans. The write accepts exactly the offer. */
    @Test
    void hessianE1StartsExactlyWhatItOffers() throws Exception {
        createLearner();
        String section = configurePhysicsUnit("G9", "SekII", "GK", "DE-HE", "physics-e1-motion", null);
        learners.setPreferences(learnerId, null, false, false);
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAllAndFlush(List.of(new Mastery(learner, MOTION_OPENING, 1.0), new Mastery(learner, FALL_OPENING, 1.0)));
        newSession();
        JsonNode entry = context();
        List<String> offered = offeredIds(entry);
        assertThat(offered).isNotEmpty().doesNotContain(MEASUREMENT_ERRORS);
        published.assertEveryPublishedActionIsAccepted(entry, navigation("scope", null), navigation("goal", null));

        Set<String> candidates = new LinkedHashSet<>(learners.getUncompactedRichFrontier(learnerId).stream()
                .filter(goal -> "atomic".equals(goal.type())).map(FrontierGoal::id).toList());
        candidates.addAll(learners.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(section)));
        // A cluster, a passed opening, a retired exam and an id outside the Personal Curriculum.
        candidates.addAll(List.of(MEASUREMENT_ERRORS, PHYSICS, MOTION_OPENING, RETIRED_EXAM, UNKNOWN));
        candidates.removeAll(offered);
        assertThat(candidates).contains(MEASUREMENT_ERRORS);
        for (String goal : candidates) assertRefused(goal);
    }

    /** The child unit is a focus choice; under the parent its opening is not offered and is refused. */
    @ParameterizedTest
    @CsvSource({"G8,GK", "G8,LK", "G9,GK", "G9,LK"})
    void theChildUnitIsAFocusChoiceAndItsOpeningStartsOnlyThere(String duration, String course) throws Exception {
        createLearner();
        String parent = configurePhysicsUnit(duration, "SekII", course, "DE-HE", "physics-e1-motion", null);
        String child = parent.replace(":structure:physics-e1-motion", ":structure:physics-e1-accelerated-and-free-fall");
        learners.setPreferences(learnerId, null, false, false);
        newSession();
        JsonNode entry = context();
        assertThat(offeredIds(entry)).containsExactly(MOTION_OPENING);
        JsonNode scopes = navigation("scope", null);
        assertThat(StreamSupport.stream(scopes.path("options").spliterator(), false)
                .map(option -> ids(option.path("goalIds"))).toList()).contains(List.of(child));
        published.assertEveryPublishedActionIsAccepted(entry, scopes, navigation("goal", null));
        assertRefused(FALL_OPENING);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactly(parent);

        successful(OpenAiDeV1McpContractAdapter.SET_SCOPE, writeArgs(Map.of("goalIds", List.of(child))));
        JsonNode childEntry = context();
        assertThat(offeredIds(childEntry)).containsExactly(FALL_OPENING);
        successful(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", FALL_OPENING)));
        assertThat(activeGoalId()).isEqualTo(FALL_OPENING);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactly(child);
        assertThat(learners.getMastery(learnerId)).doesNotContainKey(MOTION_OPENING);
    }

    /** A stored, hidden Physics opening is not offered while only Mathematics is focused. */
    @Test
    void aStoredHiddenOpeningOfAnotherSubjectIsRefused() throws Exception {
        createLearner();
        configurePhysicsUnit("G9", "SekII", "GK", "DE-HE", "physics-e1-motion", "GK");
        learners.setPreferences(learnerId, null, false, false);
        FrontierGoal mathFocus = learners.getScopeNavigationOptions(learnerId).stream()
                .filter(option -> String.valueOf(option.title()).contains("Mathemati")).findFirst().orElseThrow();
        learners.setPlannedGoals(learnerId, Set.copyOf(mathFocus.selectionGoalIds()));
        newSession();
        // The launch clears a hidden stored goal, so the pointer is installed after it (review of PR #413).
        transactions.executeWithoutResult(status -> {
            Learner learner = learnerRepository.findById(learnerId).orElseThrow();
            learner.setActiveGoalId(FALL_OPENING);
            learner.setLearningState(LearningState.TEACHING);
            learnerRepository.saveAndFlush(learner);
        });
        JsonNode shown = context();
        assertThat(shown.path("activeGoal").isObject()).as("the stored opening is not projected").isFalse();
        assertThat(offeredIds(shown)).doesNotContain(FALL_OPENING);
        assertThat(activeGoalId()).as("the opening is stored right before the call").isEqualTo(FALL_OPENING);
        assertRefused(FALL_OPENING);
        assertThat(learners.getPlannedGoals(learnerId)).containsExactlyInAnyOrderElementsOf(mathFocus.selectionGoalIds());
        assertThat(activeGoalId()).as("the refusal writes nothing").isEqualTo(FALL_OPENING);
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
        // Rule 3: with AutoPilot on and a followed plan the offered goals stay published beside resume.
        assertThat(offeredIds(context)).contains(physicsOpening).doesNotContain(mathOpening);
        assertRefused(mathOpening);
        published.assertEveryPublishedActionIsAccepted(context, navigation("goal", null));
    }

    /** A completion route owns navigation: no goal selection, its own choices are accepted. */
    @Test
    void aSelectionWhileACompletionRouteOwnsNavigationIsRefused() throws Exception {
        String preparation = "3016ec37-1c2e-47db-83f5-e767923bc97e";
        Learner learner = new Learner();
        learnerId = "openai-hessian-offer-route-" + UUID.randomUUID();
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
        learnerRepository.saveAndFlush(learner);
        learners.setPlannedGoals(learnerId, Set.of(preparation));
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest(
                "selectProfile", "automatic:personal-curriculum", null, null, version()));
        newSession();
        JsonNode context = context();
        assertThat(context.path("levelCompletion").isObject()).isTrue();
        assertThat(offeredIds(context)).isEmpty();
        assertRefused(preparation);
        published.assertEveryPublishedActionIsAccepted(context);
    }

    /** Rule 2, AutoPilot off: the learner chooses on every path, the plan's next goal first. */
    @Test
    void withAPlanAndAutopilotOffTheLearnerChoosesOnEveryPath() throws Exception {
        planLearner(false);
        newSession();
        JsonNode entry = context();
        JsonNode plan = entry.path("learningPlanToday");
        assertThat(plan.path("guidance").path("state").asText()).isEqualTo("chooseGoal");
        assertThat(plan.path("guidance").path("instruction").asText())
                .contains("the first entry first: it is the learning plan's next goal",
                        "A plain request to continue, such as 'weiter', chooses the first entry")
                .doesNotContain("A plain request to continue is not a goal choice");
        // ChatGPT publishes one path for the choice: set_skillpilot_active_goal on the options.
        assertThat(plan.path("resumeAvailable").asBoolean()).isFalse();
        List<String> choices = optionIds(entry);
        var backendChoices = learningPlans.getManualCoachPlanGoals(learnerId, "de-DE").orElseThrow();
        assertThat(backendChoices.getFirst().planProposal()).isTrue();
        assertThat(choices).hasSizeGreaterThan(1).isEqualTo(backendChoices.stream()
                .map(LearnerLearningPlanService.CoachPlanGoal::goalId).limit(24).toList());
        assertThat(entry.path("frontier")).isEmpty();
        // "weiter" chooses the first entry; resume, should the coach call it, starts the same goal.
        assertThat(json(published.callAndRollBack(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                Map.of("goalId", choices.getFirst(), "expectedStateVersion", version())))
                .path("activeGoal").path("goalId").asText()).isEqualTo(choices.getFirst());
        assertThat(json(published.callAndRollBack(OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN,
                Map.of("expectedStateVersion", version())))
                .path("context").path("activeGoal").path("goalId").asText()).isEqualTo(choices.getFirst());
        published.assertEveryPublishedActionIsAccepted(entry, navigation("goal", null));
        for (String goal : List.of(RETIRED_EXAM, UNKNOWN, PHYSICS)) assertRefused(goal);

        // The learner picks the second choice.
        String picked = choices.get(1);
        successful(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", picked)));
        assertThat(activeGoalId()).isEqualTo(picked);

        // After a passed goal nothing starts by itself; the choices are offered again.
        if (ordinaryGoal(picked)) {
            successful(OpenAiDeV1McpContractAdapter.SET_MASTERY, writeArgs(Map.of("goalId", picked)));
            assertThat(activeGoalId()).isNull();
            JsonNode successor = context();
            assertThat(successor.path("activeGoal").isObject()).isFalse();
            assertThat(optionIds(successor)).isNotEmpty().doesNotContain(picked);
        } else {
            Learner learner = learnerRepository.findById(learnerId).orElseThrow();
            learner.setActiveGoalId(null);
            learnerRepository.saveAndFlush(learner);
        }

        // "weiter": the first entry, the plan's next goal.
        JsonNode next = context();
        String nextGoal = optionIds(next).getFirst();
        successful(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", nextGoal)));
        assertThat(activeGoalId()).isEqualTo(nextGoal).isNotEqualTo(picked);

        // A named subject becomes the focus and leaves the goal open.
        JsonNode beforeSwitch = context();
        String otherSubject = StreamSupport.stream(beforeSwitch.path("learningPlanToday").path("subjects").spliterator(), false)
                .filter(subject -> subject.path("canContinue").asBoolean() && !subject.path("current").asBoolean())
                .map(subject -> subject.path("subject").asText()).findFirst().orElseThrow();
        JsonNode switched = successful(OpenAiDeV1McpContractAdapter.SWITCH_LEARNING_PLAN_SUBJECT,
                writeArgs(Map.of("subject", otherSubject)));
        JsonNode subjectChoices = switched.path("context");
        assertThat(subjectChoices.path("activeGoal").isObject()).isFalse();
        assertThat(activeGoalId()).isNull();
        JsonNode afterSwitch = context();
        List<String> afterIds = optionIds(afterSwitch);
        assertThat(afterIds).isNotEmpty().isEqualTo(optionIds(subjectChoices));
        // Two subjects: the Physics plan's next goal leads as the plan proposal, the named subject's goals follow.
        List<String> subjects = StreamSupport.stream(afterSwitch.path("options").spliterator(), false)
                .map(option -> option.path("description").asText()).toList();
        assertThat(subjects.getFirst()).isNotEqualTo(otherSubject);
        assertThat(subjects.subList(1, subjects.size()).stream().distinct().toList()).containsExactly(otherSubject);
        assertThat(switched.path("instruction").asText())
                .contains("Es ist kein Lernziel aktiv", "Der erste Eintrag ist das nächste Ziel des Lernplans");
        // "weiter" starts exactly the first choice shown, the plan's next goal.
        assertThat(json(published.callAndRollBack(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                Map.of("goalId", afterIds.getFirst(), "expectedStateVersion", version())))
                .path("activeGoal").path("goalId").asText()).isEqualTo(afterIds.getFirst());
        // The chosen subject is current: a second switch to it would change nothing and is not offered.
        assertThat(StreamSupport.stream(afterSwitch.path("learningPlanToday").path("subjects").spliterator(), false)
                .filter(subject -> otherSubject.equals(subject.path("subject").asText()))
                .map(subject -> subject.path("canContinue").asBoolean()).toList()).containsExactly(false);
        published.assertEveryPublishedActionIsAccepted(afterSwitch);
        String mathChoice = afterIds.get(1);
        successful(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", mathChoice)));
        assertThat(activeGoalId()).isEqualTo(mathChoice);
    }

    /** A plan choice behind an unfinished opening: the published id is the opening, and choosing it starts it. */
    @Test
    void aPlanChoiceBehindAnUnfinishedOpeningPublishesAndStartsTheOpening() throws Exception {
        planLearner(false, false);
        newSession();
        JsonNode entry = context();
        assertThat(entry.path("learningPlanToday").path("guidance").path("state").asText()).isEqualTo("chooseGoal");
        assertThat(entry.path("learningPlanToday").path("guidance").path("instruction").asText())
                .contains("it is the learning plan's next goal");
        assertThat(optionIds(entry).getFirst()).isEqualTo(MOTION_OPENING);
        assertThat(learningPlans.getManualCoachPlanGoals(learnerId, "de-DE").orElseThrow().getFirst().planProposal()).isTrue();
        published.assertEveryPublishedActionIsAccepted(entry);
        successful(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(Map.of("goalId", MOTION_OPENING)));
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(learner.getActiveGoalId()).isEqualTo(MOTION_OPENING);
        if (learner.getPendingUnitEntry() != null) {
            assertThat(mapper.readTree(learner.getPendingUnitEntry()).path("openingGoalId").asText()).isEqualTo(MOTION_OPENING);
        }
        assertThat(learners.getMastery(learnerId)).doesNotContainKey(MOTION_OPENING);
    }

    /**
     * Rules 3 and 5, AutoPilot on: the offered goals stay selectable beside resume; after a passed goal the backend's
     * successor runs, the frontier stays empty beside it and a named goal goes through a fresh choice.
     */
    @Test
    void withAPlanAndAutopilotOnTheBackendChoosesAndAnotherReachableGoalStaysSelectable() throws Exception {
        planLearner(true);
        newSession();
        JsonNode entry = context();
        assertThat(entry.path("learningPlanToday").path("guidance").path("state").asText()).isEqualTo("resume");
        assertThat(entry.path("learningPlanToday").path("guidance").path("instruction").asText())
                .contains("unless the learner explicitly names another goal");
        assertThat(offeredIds(entry)).isNotEmpty();
        assertThat(entry.path("nextAllowedTools").valueStream().map(JsonNode::asText).toList())
                .contains(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN);
        published.assertEveryPublishedActionIsAccepted(entry, navigation("goal", null));
        // The goal resume would start, read without keeping the start, and a distinct reachable alternative that
        // the learner can choose instead (review of PR #413).
        JsonNode preview = json(published.callAndRollBack(OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN,
                Map.of("expectedStateVersion", version())));
        String resumeTarget = preview.path("context").path("activeGoal").path("goalId").asText();
        assertThat(resumeTarget).isNotBlank();
        assertThat(ordinaryGoal(resumeTarget)).as("the resume target is an ordinary goal").isTrue();
        String alternative = offeredIds(entry).stream().filter(id -> !id.equals(resumeTarget)).findFirst()
                .orElseThrow(() -> new AssertionError("no reachable alternative beside " + resumeTarget));
        JsonNode alternativeStart = json(published.callAndRollBack(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                Map.of("goalId", alternative, "expectedStateVersion", version())));
        JsonNode chosenContext = alternativeStart.path("context").isObject()
                ? alternativeStart.path("context") : alternativeStart;
        assertThat(chosenContext.path("activeGoal").path("goalId").asText()).isEqualTo(alternative);

        JsonNode resumed = successful(OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN, writeArgs(Map.of()));
        String chosen = resumed.path("context").path("activeGoal").path("goalId").asText();
        assertThat(chosen).isNotBlank().isEqualTo(activeGoalId());
        if (ordinaryGoal(chosen)) {
            JsonNode mastery = successful(OpenAiDeV1McpContractAdapter.SET_MASTERY, writeArgs(Map.of("goalId", chosen)));
            assertThat(activeGoalId()).as("the handoff after a passed goal runs with AutoPilot on")
                    .isNotNull().isNotEqualTo(chosen);
            JsonNode successor = mastery.path("context").isObject() ? mastery.path("context") : mastery;
            assertThat(successor.path("frontier")).isEmpty();
            assertThat(optionIds(successor)).isEmpty();
            assertThat(mastery.toString()).contains(NAMED_GOAL_DE, "redirect=true");
            JsonNode redirect = navigation("goal", true);
            published.assertEveryPublishedActionIsAccepted(context(), redirect);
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
    private void assertRefused(String goalId) {
        Learner before = learnerRepository.findById(learnerId).orElseThrow();
        List<String> focus = learners.getPlannedGoals(learnerId);
        // redirect=true passes the check for a visible active goal, so the refusal is the offer's.
        Map<String, Object> arguments = new LinkedHashMap<>(Map.of("goalId", goalId, "redirect", true));
        McpSchema.CallToolResult result = call(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL, writeArgs(arguments));
        assertThat(result.isError()).as("%s must be refused, got %s", goalId, result.content()).isTrue();
        assertThat(json(result).path("code").asText()).as("refusal of %s", goalId).isEqualTo("STATE_CONFLICT");
        Learner after = learnerRepository.findById(learnerId).orElseThrow();
        assertThat(after.getCoachStateRevision()).isEqualTo(before.getCoachStateRevision());
        assertThat(after.getActiveGoalId()).isEqualTo(before.getActiveGoalId());
        assertThat(after.getPendingUnitEntry()).isEqualTo(before.getPendingUnitEntry());
        assertThat(learners.getPlannedGoals(learnerId)).isEqualTo(focus);
    }

    private void createLearner() throws Exception {
        Learner learner = new Learner();
        learnerId = "openai-hessian-offer-" + UUID.randomUUID();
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
        launchSession("de");
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) {
            successful(OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT, Map.of("receiptCapability", pending.asText()));
        }
    }

    private void launchSession(String locale) throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId,
                new OpenAiDeCoachStartRequest(locale, "web-start", null, true, null)).learningSessionId();
        authenticateSession();
    }

    private void authenticateSession() {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, null, List.of(
                new SimpleGrantedAuthority("SCOPE_" + OpenAiDeV1McpContractAdapter.READ_SCOPE),
                new SimpleGrantedAuthority("SCOPE_" + OpenAiDeV1McpContractAdapter.WRITE_SCOPE))));
        published = new OpenAiDePublishedActions(mapper, transactions, this::call);
    }

    private String activeGoalId() { return learnerRepository.findById(learnerId).orElseThrow().getActiveGoalId(); }
    private long version() { return learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision(); }
    private JsonNode context() { return successful(OpenAiDeV1McpContractAdapter.GET_CONTEXT, Map.of()); }

    private JsonNode navigation(String target, Boolean redirect) {
        Map<String, Object> arguments = new LinkedHashMap<>(Map.of("target", target));
        if (redirect != null) arguments.put("redirect", redirect);
        return successful(OpenAiDeV1McpContractAdapter.GET_NAVIGATION, arguments);
    }

    private Map<String, Object> writeArgs(Map<String, Object> extra) {
        Map<String, Object> result = new LinkedHashMap<>(extra);
        result.put("clientRequestId", UUID.randomUUID().toString());
        result.put("expectedStateVersion", version());
        return result;
    }

    private JsonNode successful(String tool, Map<String, Object> arguments) {
        McpSchema.CallToolResult response = call(tool, arguments);
        assertThat(response.isError()).as("%s: %s", tool, response.content()).isNotEqualTo(Boolean.TRUE);
        return json(response);
    }

    private JsonNode json(McpSchema.CallToolResult response) {
        return mapper.valueToTree(response.structuredContent());
    }

    private McpSchema.CallToolResult call(String name, Map<String, Object> arguments) {
        Map<String, Object> request = new LinkedHashMap<>(arguments);
        request.put("learningSessionId", session);
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    /** The goals a context offers: its goal options and its frontier. */
    private static List<String> offeredIds(JsonNode context) {
        return Stream.concat(optionIds(context).stream(),
                StreamSupport.stream(context.path("frontier").spliterator(), false)
                        .map(entry -> entry.path("goalId").asText())).distinct().toList();
    }

    private static List<String> optionIds(JsonNode result) {
        return StreamSupport.stream(result.path("options").spliterator(), false)
                .filter(option -> "goal".equals(option.path("kind").asText()))
                .map(option -> option.path("id").asText()).toList();
    }

    private static List<String> ids(JsonNode entries) {
        return StreamSupport.stream(entries.spliterator(), false).map(JsonNode::asText).toList();
    }
}
