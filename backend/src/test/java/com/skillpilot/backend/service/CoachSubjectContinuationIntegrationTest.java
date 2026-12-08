package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.CompletionAssessmentStart;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LevelCompletionActionRequest;
import com.skillpilot.backend.api.OpenAiDeCoachStartRequest;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.mcp.ClaudeV1CompletionContractRegistry;
import com.skillpilot.backend.connectors.claude.v1.mcp.ClaudeV1McpContractAdapter;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.connectors.gemini.v1.GeminiV1TestProperties;
import com.skillpilot.backend.connectors.gemini.v1.mcp.GeminiV1McpContractAdapter;
import com.skillpilot.backend.connectors.gemini.v1.session.GeminiV1LearningSessionService;
import com.skillpilot.backend.connectors.gemini.v1.web.GeminiV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpContractAdapter;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.server.McpStatelessServerFeatures;
import io.modelcontextprotocol.spec.McpSchema;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Stream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;

/** Real provider handlers/session coordinators, canonical graph and persisted learner results. */
@SpringBootTest(properties = {
    ClaudeV1TestProperties.ENABLED, ClaudeV1TestProperties.SIGNING_SECRET,
    ClaudeV1TestProperties.CAPABILITY_SECRET, ClaudeV1TestProperties.BETA_DISABLED,
    GeminiV1TestProperties.ENABLED, GeminiV1TestProperties.SIGNING_SECRET,
    GeminiV1TestProperties.CAPABILITY_SECRET, GeminiV1TestProperties.GATEWAY_SECRET,
    GeminiV1TestProperties.GATEWAY_AUDIENCE,
    "skillpilot.openai.coach.v1.enabled=true", "skillpilot.openai.coach.v1.writes-enabled=true",
    "skillpilot.openai.coach.v1.oauth.enabled=true", "skillpilot.openai.coach.v1.mcp.enabled=true",
    "skillpilot.openai.coach.v1.security.secure-mode=true",
    "skillpilot.openai.coach.v1.oauth.client-id=subject-navigation-test-client",
    "skillpilot.openai.coach.v1.oauth.client-secret=subject-navigation-client-secret-0123456789",
    "skillpilot.openai.coach.v1.oauth.redirect-uris=https://chatgpt.com/connector/oauth/subject-test-callback",
    "skillpilot.security.signing-secret=subject-navigation-signing-secret-0123456789",
    "skillpilot.completion.unit-assessment-pilot-enabled=true",
    "spring.datasource.url=jdbc:h2:mem:coach-subject-navigation;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
    "spring.jpa.show-sql=false"
})
@ActiveProfiles("test")
class CoachSubjectContinuationIntegrationTest {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    static final String MATH = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    static final String FREE_FALL = "09029573-864f-40ca-bf8a-cee7bf6dcb73";
    static final String MOTION_OPENING = "a4d4efe1-7d30-526b-ac9c-806113da4363";
    static final String FALL_OPENING = "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e";
    static final String DIAGRAMS = "ae67bcf1-f3ee-50d6-9a12-25a159dff659";
    static final String UNIFORM_MOTION_OPENING = "d848a3f7-b4a8-51f4-8488-709ed645a82e";
    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository repository;
    @Autowired MasteryRepository mastery;
    @Autowired VerifiedExamPassService passes;
    @Autowired ObjectMapper json;
    @Autowired ClaudeV1McpContractAdapter claude;
    @Autowired GeminiV1McpContractAdapter gemini;
    @Autowired OpenAiDeV1McpContractAdapter openai;
    @Autowired ClaudeV1LearningSessionService claudeSessions;
    @Autowired GeminiV1LearningSessionService geminiSessions;
    @Autowired OpenAiDeCoachConnectionService openaiSessions;
    enum Provider { CLAUDE, OPENAI, GEMINI }
    record Session(Provider provider, String token, String learner) { }
    record Unit(String learner, List<String> parts, UUID planId, long revision) { }

    @AfterEach void reset() {
        SecurityContextHolder.clearContext();
        ReflectionTestUtils.setField(learners, "unitAssessmentPilotEnabled", true);
    }

    @ParameterizedTest
    @CsvSource({"CLAUDE,false", "CLAUDE,true", "OPENAI,false", "OPENAI,true", "GEMINI,false", "GEMINI,true"})
    void onlyChosenSubjectsArePublishedAndAnUnchosenSubjectCannotBeSwitched(Provider provider, boolean pilot) throws Exception {
        ReflectionTestUtils.setField(learners, "unitAssessmentPilotEnabled", pilot);
        String id = learner("G9", "GK", false);
        assertThat(learners.getPlanningScope(id, MATH).scopeAtomicGoalIds()).isNotEmpty();
        assertThat(learners.getPersonalCurriculumSubjectIds(id)).containsExactly(PHYSICS);
        Session session = session(provider, id);
        assertThat(context(session).path("learningPlanToday").path("subjects").findValuesAsText("subject")).containsExactly("Physik");
        var original = storedMastery(id);
        assertThat(call(session, "switch_skillpilot_learning_plan_subject", Map.of("subject", "Mathematik"), true).isError()).isTrue();
        assertThat(repository.findById(id).orElseThrow().getActiveGoalId()).isNull();
        JsonNode activeContext = successful(session, "switch_skillpilot_learning_plan_subject", Map.of("subject", "Physik"), true).path("context");
        if (manualOpenAi(session)) {
            chooseFocusedOpenAiGoal(session, activeContext, "Physik");
            activeContext = context(session);
        }
        if (manualClaude(session)) {
            chooseFocusedClaudeGoal(session, activeContext, "Physik");
            activeContext = context(session);
        }
        String active = repository.findById(id).orElseThrow().getActiveGoalId();
        String activeIdKey = provider == Provider.OPENAI ? "goalId" : "id";
        assertThat(activeContext.path("activeGoal").path(activeIdKey).asText()).isEqualTo(active);
        assertPhysicsFoundation(id, active);
        assertThat(storedMastery(id)).isEqualTo(original);
    }

    @ParameterizedTest
    @CsvSource({"CLAUDE,false,false", "CLAUDE,true,false", "OPENAI,false,false", "OPENAI,true,false",
            "OPENAI,true,true", "GEMINI,false,false", "GEMINI,true,false"})
    void aChosenSecondSubjectRemainsSelectableWithoutItsOwnPlan(Provider provider, boolean pilot, boolean autoPilot) throws Exception {
        ReflectionTestUtils.setField(learners, "unitAssessmentPilotEnabled", pilot);
        String id = learner("G8", "GK", true);
        if (autoPilot) learners.setPreferences(id, null, true, null);
        Session session = session(provider, id);
        JsonNode before = context(session);
        assertThat(before.path("learningPlanToday").path("subjects").findValuesAsText("subject"))
                .containsExactlyInAnyOrder("Physik", "Mathematik");
        if (autoPilot) assertThat(before.path("learningPlanToday").path("resumeAvailable").asBoolean()).isTrue();
        JsonNode switched = successful(session, "switch_skillpilot_learning_plan_subject", Map.of("subject", "Mathematik"), true);
        if (manualOpenAi(session)) chooseFocusedOpenAiGoal(session, switched.path("context"), "Mathematik");
        if (manualClaude(session)) chooseFocusedClaudeGoal(session, switched.path("context"), "Mathematik");
        String active = repository.findById(id).orElseThrow().getActiveGoalId();
        assertThat(learners.getPlanningScope(id, MATH).scopeAtomicGoalIds()).contains(active);
        if (provider == Provider.OPENAI) {
            JsonNode fresh = context(session);
            assertThat(fresh.path("activeGoal").path("goalId").asText()).isEqualTo(active);
            assertThat(fresh.path("learningPlanToday").path("subjects").valueStream()
                    .filter(subject -> subject.path("current").asBoolean()).map(subject -> subject.path("subject").asText()))
                    .containsExactly("Mathematik");
            if (!autoPilot) {
                successful(session, "set_skillpilot_mastery",
                        Map.of("goalId", active, "expectedStateVersion", fresh.path("stateVersion").asLong()), true);
                JsonNode next = context(session);
                assertManualChoices(session, next);
                assertThat(learners.getStoredLearningPlanFocusSubject(learners.getLearner(id))).contains(MATH);
                assertThat(next.path("options").findValuesAsText("description")).isNotEmpty().allMatch("Mathematik"::equals);
                assertThat(next.path("options").findValuesAsText("id")).doesNotContain(active);
            }
        }
    }

    @ParameterizedTest
    @CsvSource({"CLAUDE,false", "CLAUDE,true", "OPENAI,false", "OPENAI,true", "GEMINI,false", "GEMINI,true"})
    void aRetainedPlanCannotReenrollADeselectedSubject(Provider provider, boolean pilot) throws Exception {
        ReflectionTestUtils.setField(learners, "unitAssessmentPilotEnabled", pilot);
        String id = learner("G9", "GK", true);
        String goal = learners.getPersonalCurriculumSubjectFrontier(id, MATH).getFirst().id();
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = day.with(java.time.temporal.TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        var block = new LearnerLearningPlanApi.Block("math", "learning", goal, "Mathematik", monday, monday.plusDays(6),
                null, List.of(goal), List.of(goal), true);
        var plan = plans.upsert(id, MATH, new LearnerLearningPlanApi.UpsertRequest(0L, "Mathematik", List.of(block)), day);
        Learner learner = repository.findById(id).orElseThrow();
        var config = json.readTree(learner.getPersonalCurriculum());
        ((com.fasterxml.jackson.databind.node.ObjectNode) config).remove(MATH);
        learner.setPersonalCurriculum(json.writeValueAsString(config));
        repository.saveAndFlush(learner);
        assertThat(plans.getPlan(id, MATH, day).stale()).isTrue();
        assertThat(plans.getPlan(id, MATH, day).blocks()).isEqualTo(plan.blocks());
        Session session = session(provider, id);
        JsonNode before = context(session);
        before.path("learningPlanToday").path("subjects").valueStream()
                .filter(subject -> "Mathematik".equals(subject.path("subject").asText()))
                .forEach(subject -> assertThat(subject.path("canContinue").asBoolean()).isFalse());
        assertThat(call(session, "switch_skillpilot_learning_plan_subject", Map.of("subject", "Mathematik"), true).isError()).isTrue();
        resumePublishedPlanOrChoose(session, before, null);
        assertPhysicsFoundation(id, repository.findById(id).orElseThrow().getActiveGoalId());
        assertThat(storedMastery(id)).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({"CLAUDE,false,false", "CLAUDE,true,false", "OPENAI,false,false", "OPENAI,true,false",
            "OPENAI,true,true", "GEMINI,false,false", "GEMINI,true,false"})
    void anotherDueOrderKeepsPriorityAfterPausingTheCompletedUnit(Provider provider, boolean pilot, boolean autoPilot) throws Exception {
        Unit unit = completedParts("G8", "GK", 4, true);
        plans.setUnitAssignmentActivity(unit.learner(), unit.planId(),
                new LearnerLearningPlanApi.UnitAssignmentActivity(unit.revision(), "unit", false));
        ReflectionTestUtils.setField(learners, "unitAssessmentPilotEnabled", pilot);
        if (autoPilot) learners.setPreferences(unit.learner(), null, true, null);
        var before = storedMastery(unit.learner());
        var receipts = json.<JsonNode>valueToTree(passes.findForGoals(unit.learner(), unit.parts()));
        Session session = session(provider, unit.learner());
        resumePublishedPlanOrChoose(session, context(session), MOTION_OPENING);
        // The separate due order still wins, through its own outstanding E.1 opening.
        assertParkedUnitTarget(unit.learner(), MOTION_OPENING, DIAGRAMS);
        assertThat(storedMastery(unit.learner())).isEqualTo(before);
        assertThat(json.<JsonNode>valueToTree(passes.findForGoals(unit.learner(), unit.parts()))).isEqualTo(receipts);
        completeOpening(session, MOTION_OPENING);
        // Since the pilot integration of 1 Dec 2026 the diagram goal's learning place, the uniform-motion
        // child, opens with its own opening before the goal.
        assertParkedUnitTarget(unit.learner(), UNIFORM_MOTION_OPENING, DIAGRAMS);
        completeOpening(session, UNIFORM_MOTION_OPENING);
        assertThat(repository.findById(unit.learner()).orElseThrow().getActiveGoalId()).isEqualTo(DIAGRAMS);
        assertThat(repository.findById(unit.learner()).orElseThrow().getPendingUnitEntry()).isNull();
        assertOnlyOpeningsAdded(unit.learner(), before, Set.of(MOTION_OPENING, UNIFORM_MOTION_OPENING));
        assertThat(json.<JsonNode>valueToTree(passes.findForGoals(unit.learner(), unit.parts()))).isEqualTo(receipts);
    }

    static Stream<Arguments> pausedCases() {
        return Arrays.stream(Provider.values()).flatMap(provider -> Stream.of(false, true).flatMap(pilot ->
                Stream.of(2, 4).map(count -> Arguments.of(provider, pilot, count,
                        count == 2 ? "G8" : "G9", provider == Provider.CLAUDE ? "GK" : "LK"))));
    }

    @ParameterizedTest
    @MethodSource("pausedCases")
    void pauseKeepsPhysicsAvailableWithoutAnUnrelatedDefault(Provider provider, boolean pilot,
            int count, String duration, String course) throws Exception {
        Unit unit = completedParts(duration, course, count);
        plans.setUnitAssignmentActivity(unit.learner(), unit.planId(),
                new LearnerLearningPlanApi.UnitAssignmentActivity(unit.revision(), "unit", false));
        // Existing, correctly bound assignments can remain stored when the pilot is switched off.
        ReflectionTestUtils.setField(learners, "unitAssessmentPilotEnabled", pilot);
        boolean strictIndividual = pilot && count == 4 && provider == Provider.CLAUDE;
        if (strictIndividual) learners.setPreferences(unit.learner(), null, false, true);
        var receipts = json.valueToTree(passes.findForGoals(unit.learner(), unit.parts()));
        var original = storedMastery(unit.learner());
        Session session = session(provider, unit.learner());
        JsonNode before = context(session);
        JsonNode today = before.path("learningPlanToday");
        assertThat(today.path("subjects").findValuesAsText("subject")).containsExactly("Physik");
        if (manualClaude(session) || manualOpenAi(session)) {
            // With AutoPilot off the coach already offers the goals of Physics to choose from, so Physics is
            // current and needs no switch (Product Owner, 1 December 2026, issue #230; ChatGPT since
            // 7 December 2026, where the choices are the goal options and their description names the subject).
            assertThat(today.path("subjects").get(0).path("current").asBoolean()).isTrue();
            assertThat(today.path("subjects").get(0).path("canContinue").asBoolean()).isFalse();
            assertThat(manualClaude(session) ? before.path("frontier").findValuesAsText("subject")
                    : before.path("options").findValuesAsText("description")).isNotEmpty().allMatch("Physik"::equals);
        } else {
            assertThat(today.path("subjects").get(0).path("canContinue").asBoolean()).isTrue();
        }
        if (!manualOpenAi(session)) assertThat(today.path("resumeAvailable").asBoolean()).isTrue();
        Set<String> confirmedOpenings = Set.of();
        if (strictIndividual) {
            confirm(session, before);
            JsonNode confirmed = context(session);
            // The twelve E.1 content goals since the E.1 cut (23 Nov 2026).
            assertThat(confirmed.path("levelCompletion").path("individualPractice")).hasSize(12);
            String choice = confirmed.path("levelCompletion").path("individualPractice").valueStream()
                    .filter(item -> item.path("choice").asText().contains("Freier Fall experimentell untersuchen"))
                    .findFirst().orElseThrow().path("choice").asText();
            successful(session, "choose_skillpilot_completion_route", Map.of("choice", choice), true);
            // The strict route includes E.1 foundations: parent and child openings
            // precede the genuine canonical foundation without certifying it.
            assertParkedUnitTarget(unit.learner(), MOTION_OPENING, FREE_FALL);
            assertThat(storedMastery(unit.learner())).isEqualTo(original);
            assertThat(json.<JsonNode>valueToTree(passes.findForGoals(unit.learner(), unit.parts()))).isEqualTo(receipts);
            completeOpening(session, MOTION_OPENING);
            assertParkedUnitTarget(unit.learner(), FALL_OPENING, FREE_FALL);
            completeOpening(session, FALL_OPENING);
            confirmedOpenings = Set.of(MOTION_OPENING, FALL_OPENING);
            String active = repository.findById(unit.learner()).orElseThrow().getActiveGoalId();
            assertThat(active).isNotEqualTo(FREE_FALL);
            assertThat(learners.getPlanningScope(unit.learner(), MATH).scopeAtomicGoalIds()).contains(active);
            assertThat(requires(FREE_FALL, active, learners.getLearningPlanCompletionContext(unit.learner()).canonicalGoals(), new HashSet<>()))
                    .as("The mathematical start after pausing really prepares the chosen free-fall experiment").isTrue();
        } else {
            resumePublishedPlanOrChoose(session, before, null);
            assertPhysicsFoundation(unit.learner(), repository.findById(unit.learner()).orElseThrow().getActiveGoalId());
        }
        assertThat(repository.findById(unit.learner()).orElseThrow().getLearningState()).isEqualTo(LearningState.TEACHING);
        assertOnlyOpeningsAdded(unit.learner(), original, confirmedOpenings);
        assertThat(json.<JsonNode>valueToTree(passes.findForGoals(unit.learner(), unit.parts()))).isEqualTo(receipts);
    }

    private boolean manualOpenAi(Session session) {
        return session.provider() == Provider.OPENAI
                && !Boolean.TRUE.equals(learners.getLearner(session.learner()).getAutoPilot());
    }

    private boolean manualClaude(Session session) {
        return session.provider() == Provider.CLAUDE
                && !Boolean.TRUE.equals(learners.getLearner(session.learner()).getAutoPilot());
    }

    /** Claude with AutoPilot off: a named subject leaves the goal open and offers its choices (1 December 2026). */
    private void chooseFocusedClaudeGoal(Session session, JsonNode switched, String subject) throws Exception {
        assertThat(switched.path("activeGoal").isObject()).isFalse();
        assertThat(repository.findById(session.learner()).orElseThrow().getActiveGoalId()).isNull();
        assertThat(switched.path("frontier").findValuesAsText("subject")).isNotEmpty().allMatch(subject::equals);
        String goalId = switched.path("frontier").path(0).path("id").asText();
        successful(session, "set_skillpilot_active_goal",
                Map.of("goalId", goalId, "expectedStateVersion", switched.path("stateVersion").asLong()), true);
        assertThat(repository.findById(session.learner()).orElseThrow().getActiveGoalId()).isEqualTo(goalId);
    }

    private void chooseFocusedOpenAiGoal(Session session, JsonNode switched, String subject) throws Exception {
        assertManualChoices(session, switched);
        assertThat(switched.path("options").findValuesAsText("description")).isNotEmpty().allMatch(subject::equals);
        JsonNode fresh = context(session);
        assertThat(fresh.path("options")).isEqualTo(switched.path("options"));
        chooseFirstPublishedGoal(session, fresh, null);
    }

    private void resumePublishedPlanOrChoose(Session session, JsonNode current, String preferredGoal) throws Exception {
        if (!manualOpenAi(session)) {
            assertThat(current.path("learningPlanToday").path("resumeAvailable").asBoolean()).isTrue();
            successful(session, "resume_skillpilot_learning_plan", Map.of(), true);
            return;
        }
        assertManualChoices(session, current);
        assertThat(current.path("options").findValuesAsText("description")).isNotEmpty().allMatch("Physik"::equals);
        // The options are the plan choices in their order, the plan's next goal first (issue #230, rule 2 in
        // the ChatGPT lane since 7 December 2026): a plain "weiter" chooses the first entry.
        var choices = plans.getManualCoachPlanGoals(session.learner(), "de-DE").orElseThrow();
        assertThat(current.path("options").findValuesAsText("id"))
                .startsWith(choices.getFirst().goalId());
        if (choices.getFirst().planProposal()) {
            assertThat(current.path("learningPlanToday").path("guidance").path("instruction").asText())
                    .contains("the first entry first: it is the learning plan's next goal");
        }
        chooseFirstPublishedGoal(session, current, preferredGoal);
    }

    private void assertManualChoices(Session session, JsonNode current) {
        assertThat(current.hasNonNull("activeGoal")).isFalse();
        assertThat(repository.findById(session.learner()).orElseThrow().getActiveGoalId()).isNull();
        assertThat(current.path("requiredAction").asText()).isEqualTo("setActiveGoal");
        assertThat(current.path("learningPlanToday").path("guidance").path("state").asText()).isEqualTo("chooseGoal");
        assertThat(current.path("learningPlanToday").path("resumeAvailable").asBoolean()).isFalse();
        assertThat(current.path("nextAllowedTools").valueStream().map(JsonNode::asText))
                .contains("set_skillpilot_active_goal").doesNotContain("resume_skillpilot_learning_plan");
    }

    private void chooseFirstPublishedGoal(Session session, JsonNode current, String preferredGoal) throws Exception {
        JsonNode choice = current.path("options").path(0);
        String goalId = choice.path("id").asText();
        assertThat(goalId).isNotBlank();
        assertThat(choice.path("kind").asText()).isEqualTo("goal");
        if (preferredGoal != null) assertThat(goalId).isEqualTo(preferredGoal);
        JsonNode result = successful(session, "set_skillpilot_active_goal",
                Map.of("goalId", goalId, "expectedStateVersion", current.path("stateVersion").asLong()), true);
        String active = repository.findById(session.learner()).orElseThrow().getActiveGoalId();
        assertThat(active).isNotBlank();
        assertThat(result.path("activeGoal").path("goalId").asText()).isEqualTo(active);
        assertThat(context(session).path("activeGoal").path("goalId").asText()).isEqualTo(active);
    }

    private String learner(String duration, String course, boolean mathematics) throws Exception {
        Learner l = learners.createLearner(); l.setSelectedCurriculum(ROOT);
        l.setFollowLearningPlans(true); l.setAutoPilot(false); l.setStrictMode(true);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "SekII", "durationModel", duration));
        config.put(PHYSICS, Map.of("selected", true, "filterId", course));
        if (mathematics) config.put(MATH, Map.of("selected", true, "filterId", "GK"));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        l.setPersonalCurriculum(json.writeValueAsString(config)); repository.saveAndFlush(l);
        return l.getSkillpilotId();
    }
    private Unit completedParts(String duration, String course, int count) throws Exception {
        return completedParts(duration, course, count, false);
    }
    private Unit completedParts(String duration, String course, int count, boolean separateWork) throws Exception {
        ReflectionTestUtils.setField(learners, "unitAssessmentPilotEnabled", true);
        String id = learner(duration, course, false); learners.setPreferences(id, null, false, false);
        String section = "composition:de-he-gym-sekii-physics-" + course.toLowerCase(Locale.ROOT) + ":structure:physics-e1-motion";
        learners.setPlannedGoals(id, Set.of(section));
        var option = learners.getUnitAssignmentOptions(id, PHYSICS).stream().filter(x -> section.equals(x.sectionGoalId())).findFirst().orElseThrow();
        var parts = option.parts().stream().map(LearnerLearningPlanApi.UnitAssignmentPart::goalId).toList();
        var day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var monday = day.with(java.time.temporal.TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        var block = new LearnerLearningPlanApi.Block("unit", "learning", null, "E.1", monday, monday.plusDays(6), null, parts, List.of(section), true, option.binding());
        var blocks = new ArrayList<>(List.of(block));
        if (separateWork) {
            String diagrams = DIAGRAMS;
            blocks.add(new LearnerLearningPlanApi.Block("individual", "learning", diagrams, "Eigener Diagrammauftrag",
                    monday, monday.plusDays(6), null, List.of(diagrams), List.of(diagrams), true));
        }
        var plan = plans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "E.1", blocks), day);
        for (int index : List.of(2, 3, 0, 1).subList(0, count)) grade(id, section, parts.get(index));
        learners.chooseLevelCompletion(id, new LevelCompletionActionRequest("selectProfile", "automatic:" + section, null, null, version(id)));
        learners.chooseLevelCompletion(id, new LevelCompletionActionRequest("leaveProfile", null, null, null, version(id)));
        learners.setPlannedGoals(id, Set.of());
        return new Unit(id, parts, plan.planId(), plan.revision());
    }
    private void grade(String id, String section, String goal) throws Exception {
        Session s = new Session(Provider.CLAUDE, claudeSessions.createFirstPartyLaunch(id, new ClaudeV1CoachStartRequest("de", "web-start",
                new CompletionAssessmentStart("automatic:" + section, goal, version(id)))).learningSessionId(), id);
        confirm(s, context(s));
        JsonNode evaluation = successful(s, ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", goal), false);
        successful(s, ClaudeV1Contract.TOOL_SET_MASTERY, Map.of("goalId", goal,
                "earnedPoints", evaluation.path("scoring").path("passingPoints").asInt(), "evaluationCapability", evaluation.path("evaluationCapability").asText()), true);
        String normal = context(s).path("levelCompletion").path("choices").valueStream().map(JsonNode::asText)
                .filter(choice -> choice.startsWith("Zur normalen Lernansicht")).findFirst().orElseThrow();
        successful(s, "choose_skillpilot_completion_route", Map.of("choice", normal), true);
    }
    private void confirm(Session s, JsonNode c) throws Exception {
        if (c.has("completionContract")) successful(s, ClaudeV1CompletionContractRegistry.TOOL_CONFIRM,
                Map.of("receiptCapability", c.path("completionContract").path("receiptCapability").asText()), false);
    }
    private void assertParkedUnitTarget(String id, String opening, String target) throws Exception {
        Learner learner = repository.findById(id).orElseThrow();
        assertThat(learner.getActiveGoalId()).isEqualTo(opening);
        JsonNode pending = json.readTree(learner.getPendingUnitEntry());
        assertThat(pending.path("targetGoalId").asText()).isEqualTo(target);
        assertThat(pending.path("openingGoalId").asText()).isEqualTo(opening);
    }
    private void completeOpening(Session session, String goalId) throws Exception {
        assertThat(repository.findById(session.learner()).orElseThrow().getActiveGoalId()).isEqualTo(goalId);
        confirm(session, context(session));
        successful(session, "set_skillpilot_mastery", Map.of("goalId", goalId), true);
    }
    private void assertOnlyOpeningsAdded(String id, JsonNode before, Set<String> openings) {
        var retained = (com.fasterxml.jackson.databind.node.ObjectNode) storedMastery(id);
        for (String opening : openings) {
            assertThat(retained.path(opening).path("value").asDouble()).isEqualTo(1.0);
            retained.remove(opening);
        }
        assertThat(retained).isEqualTo(before);
    }
    private Session session(Provider p, String id) {
        return new Session(p, switch (p) {
            case CLAUDE -> claudeSessions.createFirstPartyLaunch(id, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
            case GEMINI -> geminiSessions.createFirstPartyLaunch(id, new GeminiV1CoachStartRequest("de", "web-start")).learningSessionId();
            case OPENAI -> openaiSessions.createFirstPartyLaunch(id, new OpenAiDeCoachStartRequest("de", "web-start", null, true, null)).learningSessionId();
        }, id);
    }
    private JsonNode context(Session s) throws Exception {
        return successful(s, s.provider() == Provider.OPENAI ? "get_skillpilot_context" : "get_skillpilot_coach_context", Map.of(), false);
    }
    private JsonNode successful(Session s, String tool, Map<String, Object> input, boolean write) throws Exception {
        var r = call(s, tool, input, write);
        assertThat(r.isError()).as("%s succeeded", tool).isNotEqualTo(true);
        return s.provider() == Provider.OPENAI ? json.valueToTree(r.structuredContent())
                : json.readTree(((McpSchema.TextContent) r.content().getFirst()).text());
    }
    private McpSchema.CallToolResult call(Session s, String tool, Map<String, Object> input, boolean write) {
        String scope = s.provider() == Provider.OPENAI ? "skillpilot.openai.v1." : "skillpilot.";
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(s.token(), null,
                List.of(new SimpleGrantedAuthority("SCOPE_" + scope + "read"), new SimpleGrantedAuthority("SCOPE_" + scope + "write"))));
        var args = new LinkedHashMap<>(input); args.put("learningSessionId", s.token());
        if (s.provider() != Provider.OPENAI) args.put("language", "de");
        if (write) { args.put("clientRequestId", UUID.randomUUID().toString()); args.putIfAbsent("expectedStateVersion", version(s.learner())); }
        List<McpStatelessServerFeatures.SyncToolSpecification> specs = switch (s.provider()) {
            case CLAUDE -> claude.toolSpecifications(); case GEMINI -> gemini.toolSpecifications(); case OPENAI -> openai.toolSpecifications();
        };
        return specs.stream().filter(x -> x.tool().name().equals(tool)).findFirst().orElseThrow().callHandler()
                .apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(tool, args));
    }
    private long version(String id) { return learners.getLearner(id).getCoachStateRevision(); }
    private JsonNode storedMastery(String id) {
        var rows = new TreeMap<String, Object>();
        mastery.findByLearner_SkillpilotId(id).forEach(x -> rows.put(x.getGoalKey(), Map.of("value", x.getValue(), "at", x.getUpdatedAt())));
        return json.valueToTree(rows);
    }
    private void assertPhysicsFoundation(String id, String active) {
        assertThat(active).isNotBlank();
        var graph = learners.getLearningPlanCompletionContext(id).canonicalGoals();
        var ownSeeds = learners.getLearnerLandscapeClosure(id, ROOT, "de").stream()
                .filter(landscape -> PHYSICS.equals(landscape.getLandscapeId())).findFirst().orElseThrow()
                .getPersonalCurriculumProjection().seedAtomicGoalIds();
        assertThat(ownSeeds.stream()
                .anyMatch(target -> requires(target, active, graph, new HashSet<>())))
                .as("The started atom is an own reviewed physics seed or its actual canonical prerequisite").isTrue();
    }
    private boolean requires(String goal, String prerequisite, Map<String, LearningGoal> graph, Set<String> visited) {
        if (goal.equals(prerequisite)) return true;
        if (!visited.add(goal)) return false;
        var entry = graph.get(goal);
        if (entry == null || entry.getRequires() == null) return false;
        return entry.getRequires().stream().map(ref -> graph.containsKey(ref) ? ref : ref.substring(ref.lastIndexOf(':') + 1))
                .anyMatch(ref -> requires(ref, prerequisite, graph, visited));
    }
}
