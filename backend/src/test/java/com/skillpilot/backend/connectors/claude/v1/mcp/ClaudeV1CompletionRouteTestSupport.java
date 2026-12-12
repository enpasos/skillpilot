package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.*;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LevelCompletionActionRequest;
import com.skillpilot.backend.service.UnitLearningMaterialService;
import com.skillpilot.backend.service.VerifiedExamPassService;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.LearnerLearningPlanService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

/**
 * What the tests of the completion routes share: a learner of the Hessian Gymnasium with the automatic completion
 * route selected, a Claude learning session of that learner, and the helpers that choose a course and a unit.
 *
 * <p>Gradle spreads test classes over its test JVMs, never the cases of one class. A group of tests that takes many
 * minutes therefore gets a class of its own on this fixture; it does not go into an existing class.
 */
@SpringBootTest(properties = {
        "skillpilot.completion.unit-assessment-pilot-enabled=true",
        ClaudeV1TestProperties.ENABLED, ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET, ClaudeV1TestProperties.BETA_DISABLED,
        "spring.datasource.url=jdbc:h2:mem:completion-mcp;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE"
})
@ActiveProfiles("test")
abstract class ClaudeV1CompletionRouteTestSupport {
    static final String PROFILE = "automatic:personal-curriculum";
    static final String MOTION_OPENING = "a4d4efe1-7d30-526b-ac9c-806113da4363";
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String MATH = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    static final String PREPARATION = "3016ec37-1c2e-47db-83f5-e767923bc97e";
    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionRepository sessionRepository;
    @Autowired com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1SessionTokenCodec sessionTokens;
    @Autowired LearnerService learners;
    @Autowired com.skillpilot.backend.content.ContentSelectionService contentSelections;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired com.skillpilot.backend.service.CompositionViewService compositionViews;
    @Autowired com.skillpilot.backend.repository.LearnerLearningPlanRepository storedPlans;
    @Autowired com.skillpilot.backend.landscape.LandscapeService landscapeDefinitions;
    @Autowired LearnerRepository learnerRepository;
    @Autowired MasteryRepository masteryRepository;
    @Autowired PlannedGoalRepository focus;
    @Autowired ObjectMapper mapper;
    @Autowired VerifiedExamPassService examPasses;
    @org.springframework.test.context.bean.override.mockito.MockitoSpyBean UnitLearningMaterialService unitMaterials;
    @Autowired org.springframework.transaction.support.TransactionTemplate transactions;
    String learnerId;
    String session;
    String toolLanguage = "de";

    @BeforeEach void launchSupportedProfileSession() throws Exception {
        Learner learner = new Learner();
        learnerId = "completion-mcp-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId); learner.setSelectedCurriculum(ROOT);
        learner.setStrictMode(true); learner.setAutoPilot(false);
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, Map.of("selected", true, "filterId", "DE-HE", "stage", "CrossStage", "durationModel", "G9"),
                MATH, Map.of("selected", true, "filterId", "GK+LK"),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learner = learnerRepository.saveAndFlush(learner);
        focus.saveAndFlush(new PlannedGoal(learner, PREPARATION));
        assertThat(learners.getLearnerState(learnerId).levelCompletion().calculationStatus()).isEqualTo("valid");
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest(
                "selectProfile", PROFILE, null, null, learner.getCoachStateRevision()));
        var launch = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start"));
        assertThat(launch.prompt()).isEqualTo(
                "Nutze den SkillPilot-Coach-Skill und lerne mit meinem aktuellen SkillPilot-Lernkontext weiter."
                        + "\nlearningSessionId: " + launch.learningSessionId());
        session = launch.learningSessionId();
        authenticate();
    }

    @AfterEach void clearAuthentication() { SecurityContextHolder.clearContext(); }

    String selectHessianMotionUnit(String duration) throws Exception {
        return selectHessianMotionUnit(duration, "CrossStage");
    }

    String selectHessianMotionUnit(String duration, String stage) throws Exception {
        return selectHessianMotionUnit(duration, stage, "GK");
    }

    String selectHessianMotionUnit(String duration, String stage, String course) throws Exception {
        learners.chooseLevelCompletion(learnerId, new LevelCompletionActionRequest("leaveProfile", PROFILE, null, null, version()));
        return configureHessianMotionUnit(duration, stage, course);
    }

    String configureHessianMotionUnit(String duration, String stage, String course) throws Exception {
        return configurePhysicsTestUnit(duration, stage, course, "DE-HE", "physics-e1-motion");
    }

    String configurePhysicsTestUnit(String duration, String stage, String course,
                                    String jurisdiction, String structureId) throws Exception {
        configureSubjectTestCurriculum(duration, stage, course, jurisdiction, "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a");
        var requested = new java.util.HashMap<>(Map.of("schoolForm", "Gymnasium", "jurisdiction", jurisdiction,
                "stage", stage, "courseProfile", course));
        if (duration != null) requested.put("durationModel", duration);
        String view = (String) compositionViews.findLearnerScopeView("7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", requested).get("viewId");
        String unitFocus = "composition:" + view + ":structure:" + structureId;
        learners.setPlannedGoals(learnerId, java.util.Set.of(unitFocus));
        return unitFocus;
    }

    void authenticate() {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused", List.of(
                new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
    }
    long version() { return learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision(); }
    Map<String, Object> context() throws Exception { return successful(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of()); }
    McpSchema.CallToolResult call(String tool, Map<String, Object> arguments) {
        Map<String, Object> request = new LinkedHashMap<>(arguments);
        request.put("learningSessionId", session); request.put("language", toolLanguage);
        var specification = adapter.toolSpecifications().stream().filter(spec -> tool.equals(spec.tool().name())).findFirst().orElseThrow();
        return specification.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(tool, request));
    }
    Map<String, Object> successful(String tool, Map<String, Object> arguments) throws Exception {
        var response = call(tool, arguments);
        assertThat(response.isError()).as("%s: %s", tool, response.content()).isFalse();
        return mapper.readValue(((McpSchema.TextContent) response.content().getFirst()).text(), new TypeReference<>() {});
    }

    void configureSubjectTestCurriculum(String duration, String stage, String course,
                                        String jurisdiction, String subject) throws Exception {
        Learner learner = learnerRepository.findById(learnerId).orElseThrow();
        Map<String, Object> scope = new java.util.HashMap<>(Map.of("selected", true, "filterId", jurisdiction, "stage", stage));
        if (duration != null) scope.put("durationModel", duration);
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, scope,
                subject, Map.of("selected", true, "filterId", course),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learner.setFollowLearningPlans(false);
        learner.setUseAssessmentShortcuts(false);
        learnerRepository.saveAndFlush(learner);
    }
}
