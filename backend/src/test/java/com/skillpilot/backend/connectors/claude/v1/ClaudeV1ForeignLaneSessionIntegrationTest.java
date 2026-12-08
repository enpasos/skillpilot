package com.skillpilot.backend.connectors.claude.v1;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.OpenAiDeCoachStartRequest;
import com.skillpilot.backend.connectors.claude.v1.mcp.ClaudeV1McpContractAdapter;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1SessionTokenCodec;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.connectors.gemini.v1.GeminiV1TestProperties;
import com.skillpilot.backend.connectors.gemini.v1.mcp.GeminiV1McpContractAdapter;
import com.skillpilot.backend.connectors.gemini.v1.session.GeminiV1LearningSessionService;
import com.skillpilot.backend.connectors.gemini.v1.web.GeminiV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpContractAdapter;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.OpenAiDeCoachConnectionService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.server.McpStatelessServerFeatures;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcOperations;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

/**
 * Real learning sessions of the other lanes never open the Claude lane. One learner launches Claude,
 * ChatGPT and Gemini; each foreign session works in its own lane (control), and a Claude read and a
 * Claude write tool refuse it, also with its body re-prefixed as a Claude session, and the
 * learner's permanent ID, with the learning-session error, without learner data and without echoing
 * the presented value.
 */
@SpringBootTest(properties = {
        "skillpilot.landscapes.directory=src/test/resources/nested-unit-course",
        ClaudeV1TestProperties.ENABLED, ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET, ClaudeV1TestProperties.BETA_DISABLED,
        GeminiV1TestProperties.ENABLED, GeminiV1TestProperties.SIGNING_SECRET,
        GeminiV1TestProperties.CAPABILITY_SECRET, GeminiV1TestProperties.GATEWAY_SECRET,
        GeminiV1TestProperties.GATEWAY_AUDIENCE,
        "skillpilot.openai.coach.v1.enabled=true", "skillpilot.openai.coach.v1.writes-enabled=true",
        "skillpilot.openai.coach.v1.oauth.enabled=true", "skillpilot.openai.coach.v1.mcp.enabled=true",
        "skillpilot.openai.coach.v1.security.secure-mode=true",
        "skillpilot.openai.coach.v1.oauth.client-id=foreign-lane-test-client",
        "skillpilot.openai.coach.v1.oauth.client-secret=foreign-lane-client-secret-0123456789",
        "skillpilot.openai.coach.v1.oauth.redirect-uris=https://chatgpt.com/connector/oauth/foreign-lane-callback",
        "skillpilot.security.signing-secret=foreign-lane-signing-secret-0123456789",
        "spring.datasource.url=jdbc:h2:mem:claude-foreign-lane-session;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE"
})
@ActiveProfiles("test")
class ClaudeV1ForeignLaneSessionIntegrationTest {
    private static final String COURSE = "e72074bb-cec2-5ed8-9db9-db676079d797";
    private static final String PART_OPENING = "f571ff7b-149d-57a2-a15f-541f8efa0c66";
    private static final String MESSAGE =
            "Open skillpilot.com and choose Lernen starten to create a new 24-hour learning session.";

    @Autowired ClaudeV1McpContractAdapter claude;
    @Autowired GeminiV1McpContractAdapter gemini;
    @Autowired OpenAiDeV1McpContractAdapter openai;
    @Autowired ClaudeV1LearningSessionService claudeSessions;
    @Autowired GeminiV1LearningSessionService geminiSessions;
    @Autowired OpenAiDeCoachConnectionService openaiSessions;
    @Autowired LearnerService learnerService;
    @Autowired LearnerRepository learners;
    @Autowired JdbcOperations jdbc;
    @Autowired ObjectMapper mapper;

    private String learnerId;
    private String claudeSession;
    private String chatGptSession;
    private String geminiSession;

    @BeforeEach
    void oneLearnerLaunchedInAllThreeLanes() throws Exception {
        Learner learner = learnerService.createLearner();
        learner.setSelectedCurriculum(COURSE);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                COURSE, Map.of("selected", true, "filterId", "all-test"),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", COURSE,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learners.saveAndFlush(learner);
        learnerId = learner.getSkillpilotId();
        claudeSession = claudeSessions.createFirstPartyLaunch(learnerId,
                new ClaudeV1CoachStartRequest("en", "web-start")).learningSessionId();
        chatGptSession = openaiSessions.createFirstPartyLaunch(learnerId,
                new OpenAiDeCoachStartRequest("en", "web-start", null, true, null)).learningSessionId();
        geminiSession = geminiSessions.createFirstPartyLaunch(learnerId,
                new GeminiV1CoachStartRequest("en", "web-start")).learningSessionId();
        assertThat(chatGptSession).startsWith("sps_");
        assertThat(geminiSession).startsWith("spg_");
    }

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    /**
     * A live ChatGPT session and a live Gemini session of the same learner, as presented and with
     * their body re-prefixed as a Claude session, and the learner's permanent ID: the Claude read
     * and write tools answer LEARNING_SESSION_REQUIRED with the fixed message, return no learner
     * data, echo nothing and change nothing. The same learner's Claude session reads its context,
     * and each foreign session reads its own lane's context, so every refusal is a lane boundary.
     */
    @Test
    void realSessionsOfTheOtherLanesAndThePermanentIdNeverOpenTheClaudeLane() throws Exception {
        McpSchema.CallToolResult own = claude(claudeSession, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
        assertThat(own.isError()).as("control: %s", own.content()).isNotEqualTo(Boolean.TRUE);
        assertThat(lane(gemini.toolSpecifications(), "skillpilot.", geminiSession, "get_skillpilot_coach_context")
                .isError()).as("control: the Gemini session is live in its lane").isNotEqualTo(Boolean.TRUE);
        assertThat(lane(openai.toolSpecifications(), "skillpilot.openai.v1.", chatGptSession, "get_skillpilot_context")
                .isError()).as("control: the ChatGPT session is live in its lane").isNotEqualTo(Boolean.TRUE);

        long revision = revision();
        int claudeSessionRows = claudeSessionRows();
        String chatGptAsClaude = ClaudeV1SessionTokenCodec.TOKEN_PREFIX + chatGptSession.substring("sps_".length());
        String geminiAsClaude = ClaudeV1SessionTokenCodec.TOKEN_PREFIX + geminiSession.substring("spg_".length());
        assertThat(chatGptAsClaude).matches(ClaudeV1SessionTokenCodec.TOKEN_PATTERN);
        assertThat(geminiAsClaude).matches(ClaudeV1SessionTokenCodec.TOKEN_PATTERN);

        for (String presented : List.of(chatGptSession, geminiSession, chatGptAsClaude, geminiAsClaude, learnerId)) {
            for (String tool : List.of(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL)) {
                Map<String, Object> arguments = ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL.equals(tool)
                        ? Map.of("goalId", PART_OPENING, "expectedStateVersion", revision,
                                "clientRequestId", UUID.randomUUID().toString())
                        : Map.of();
                McpSchema.CallToolResult result = claude(presented, tool, arguments);
                String label = tool + " with " + kind(presented);
                assertThat(result.isError()).as(label).isTrue();
                assertThat(result.structuredContent()).as(label).isNull();
                assertThat(result.meta()).as(label).isNull();
                assertThat(result.content()).as(label).hasSize(1);
                Map<String, Object> payload = mapper.readValue(
                        ((McpSchema.TextContent) result.content().getFirst()).text(), new TypeReference<>() { });
                assertThat(payload).as(label).containsOnlyKeys("status", "errorCode", "message")
                        .containsEntry("errorCode", "LEARNING_SESSION_REQUIRED")
                        .containsEntry("message", MESSAGE);
                String serialized = mapper.writeValueAsString(result) + "\n" + result;
                assertThat(serialized).as(label).doesNotContain(presented, learnerId, claudeSession,
                        chatGptSession, geminiSession,
                        chatGptSession.substring("sps_".length()), geminiSession.substring("spg_".length()));
            }
        }

        Learner after = learners.findById(learnerId).orElseThrow();
        assertThat(after.getCoachStateRevision()).isEqualTo(revision);
        assertThat(after.getActiveGoalId()).isNull();
        assertThat(claudeSessionRows()).as("no Claude session was created or bound").isEqualTo(claudeSessionRows);
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM claude_v1_session_idempotency", Integer.class)).isZero();
    }

    private String kind(String presented) {
        if (presented.equals(learnerId)) return "the permanent ID";
        if (presented.equals(chatGptSession)) return "a ChatGPT session";
        if (presented.equals(geminiSession)) return "a Gemini session";
        return presented.startsWith(ClaudeV1SessionTokenCodec.TOKEN_PREFIX) ? "a re-prefixed foreign session" : "?";
    }

    private int claudeSessionRows() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM claude_v1_learning_session WHERE learner_id = ?",
                Integer.class, learnerId);
    }

    private long revision() {
        return learners.findById(learnerId).orElseThrow().getCoachStateRevision();
    }

    private McpSchema.CallToolResult claude(String presented, String tool, Map<String, Object> arguments) {
        return lane(claude.toolSpecifications(), "skillpilot.", presented, tool, arguments);
    }

    private McpSchema.CallToolResult lane(List<McpStatelessServerFeatures.SyncToolSpecification> specs, String scope,
            String presented, String tool) {
        return lane(specs, scope, presented, tool, Map.of());
    }

    private McpSchema.CallToolResult lane(List<McpStatelessServerFeatures.SyncToolSpecification> specs, String scope,
            String presented, String tool, Map<String, Object> extra) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                "foreign-lane-app-" + UUID.randomUUID(), "unused", List.of(
                        new SimpleGrantedAuthority("SCOPE_" + scope + "read"),
                        new SimpleGrantedAuthority("SCOPE_" + scope + "write"))));
        Map<String, Object> arguments = new LinkedHashMap<>(extra);
        arguments.put("learningSessionId", presented);
        if (!scope.contains("openai")) arguments.put("language", "en");
        try {
            return specs.stream().filter(spec -> tool.equals(spec.tool().name())).findFirst().orElseThrow()
                    .callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(tool, arguments));
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
