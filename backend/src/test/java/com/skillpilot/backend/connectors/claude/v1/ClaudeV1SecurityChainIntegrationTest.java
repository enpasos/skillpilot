package com.skillpilot.backend.connectors.claude.v1;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
@TestPropertySource(properties = {
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        ClaudeV1TestProperties.WEB_DATASOURCE
})
class ClaudeV1SecurityChainIntegrationTest {

    private static final String CLAUDE_HOST = "mcp-claude.skillpilot.com";
    /** The host production served until the one-time cutover of December 2026. */
    private static final String EARLIER_CLAUDE_HOST = "mcp-claude-v1.skillpilot.com";

    @LocalServerPort private int port;
    @Autowired private LearnerRepository learners;
    @Autowired private ClaudeV1LearningSessionRepository sessions;

    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();

    @Test
    void unauthenticatedMcpCallIsChallengedWithResourceMetadata() throws Exception {
        HttpResponse<String> response = send(request(ClaudeV1Contract.INTERNAL_MCP_PATH)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(
                        "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/list\"}"))
                .build());
        assertEquals(401, response.statusCode());
        assertTrue(response.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        String challenge = response.headers().firstValue("WWW-Authenticate").orElse("");
        assertTrue(challenge.contains("resource_metadata="));
        assertFalse(challenge.contains("error="));
    }

    @Test
    void invalidBearerAndUntrustedOriginFailClosed() throws Exception {
        HttpResponse<String> invalidToken = send(request(ClaudeV1Contract.INTERNAL_MCP_PATH)
                .header("Authorization", "Bearer invalid")
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{}"))
                .build());
        assertEquals(401, invalidToken.statusCode());
        assertTrue(invalidToken.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        assertTrue(invalidToken.headers().firstValue("WWW-Authenticate").orElse("")
                .contains("invalid_token"));

        HttpResponse<String> foreignOrigin = send(request(ClaudeV1Contract.INTERNAL_MCP_PATH)
                .header("Origin", "https://attacker.example")
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{}"))
                .build());
        assertEquals(403, foreignOrigin.statusCode());
        assertTrue(foreignOrigin.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
    }

    /**
     * Claude has one endpoint (AGENTS.md section 0.1, decision of 3 December 2026). The earlier
     * host is no alias of it: nginx may still forward that host for a while, but every connector
     * route answers 404 there, and the published identifiers name the permanent host only.
     */
    @Test
    void theEarlierHostIsNoAliasOfThePermanentEndpoint() throws Exception {
        for (String path : List.of(
                ClaudeV1Contract.INTERNAL_MCP_PATH,
                ClaudeV1Contract.INTERNAL_PROTECTED_RESOURCE_METADATA_PATH,
                ClaudeV1Contract.INTERNAL_AUTH_SERVER_METADATA_PATH,
                ClaudeV1Contract.INTERNAL_AUTHORIZE_PATH,
                ClaudeV1Contract.INTERNAL_PRIVACY_PATH)) {
            HttpResponse<String> response = send(HttpRequest.newBuilder(uri(path))
                    .header("X-Forwarded-Host", EARLIER_CLAUDE_HOST)
                    .header("X-Forwarded-Proto", "https")
                    .GET()
                    .build());
            assertEquals(404, response.statusCode(), path);
        }

        for (String path : List.of(
                ClaudeV1Contract.INTERNAL_PROTECTED_RESOURCE_METADATA_PATH,
                ClaudeV1Contract.INTERNAL_AUTH_SERVER_METADATA_PATH)) {
            String metadata = sendGet(path).body();
            assertTrue(metadata.contains("\"https://" + CLAUDE_HOST), path);
            assertFalse(metadata.contains(EARLIER_CLAUDE_HOST), path);
        }
    }

    @Test
    void discoveryAndBilingualPrivacyRemainPublicButLegacyBindingRoutesAreGone() throws Exception {
        assertEquals(200, sendGet(ClaudeV1Contract.INTERNAL_PROTECTED_RESOURCE_METADATA_PATH).statusCode());
        assertEquals(200, sendGet(ClaudeV1Contract.INTERNAL_AUTH_SERVER_METADATA_PATH).statusCode());
        HttpResponse<String> privacy = sendGet(ClaudeV1Contract.INTERNAL_PRIVACY_PATH);
        assertEquals(200, privacy.statusCode());
        assertTrue(privacy.headers().firstValue("Content-Type").orElse("").startsWith("text/html"));
        assertTrue(privacy.body().contains("id=\"deutsch\" class=\"language-section\" lang=\"de\""));
        assertTrue(privacy.body().contains("id=\"english\" class=\"language-section\" lang=\"en\""));
        assertTrue(privacy.body().contains("Start ausschließlich bei SkillPilot"));
        assertTrue(privacy.body().contains("Sessions start only at SkillPilot"));
        assertTrue(privacy.body().contains("https://skillpilot.com/privacy"));
        assertTrue(privacy.body().contains("https://www.anthropic.com/legal/consumer-terms"));
        assertTrue(privacy.body().contains("https://www.anthropic.com/legal/privacy"));
        assertFalse(privacy.body().contains("Anthropic PBC"));
        assertTrue(privacy.body().contains("support@skillpilot.com"));
        assertFalse(
                privacy.body().replace("support@skillpilot.com", "").contains("@"),
                "the public privacy page must not publish another email address");
        String retiredConnectPath = ClaudeV1Contract.INTERNAL_BASE_PATH + "/connect";
        assertEquals(404, sendGet(retiredConnectPath).statusCode());
        assertEquals(404, sendGet(retiredConnectPath + "/details").statusCode());
        assertEquals(404, sendGet(retiredConnectPath + "/bind").statusCode());
    }

    /**
     * The retired binding routes stay gone in every spelling a client might try: with a trailing
     * slash, and with POST, the method the binding flow used to write with.
     */
    @Test
    void retiredBindingRoutesAnswer404AlsoWithATrailingSlashAndWithPost() throws Exception {
        String retiredConnectPath = ClaudeV1Contract.INTERNAL_BASE_PATH + "/connect";
        assertEquals(404, sendGet(retiredConnectPath + "/").statusCode());
        for (String path : List.of(retiredConnectPath, retiredConnectPath + "/",
                retiredConnectPath + "/details", retiredConnectPath + "/bind")) {
            HttpResponse<String> response = send(request(path)
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString("skillpilotId=synthetic&code=synthetic"))
                    .build());
            assertEquals(404, response.statusCode(), "POST " + path);
        }
    }

    /**
     * A credential of the Gemini operator gateway, well formed for that gateway, opens nothing at
     * the Claude endpoint: the Claude chain treats it as an unknown bearer token.
     */
    @Test
    void aGeminiGatewayCredentialIsRejectedAtTheClaudeEndpoint() throws Exception {
        String payload = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(
                "{\"aud\":\"https://mcp-gemini-v1.skillpilot.com/mcp\",\"exp\":4102444800}"
                        .getBytes(java.nio.charset.StandardCharsets.UTF_8));
        String credential = "sgw1." + payload + "." + "0123456789abcdef".repeat(4);
        assertTrue(("Bearer " + credential).matches("Bearer sgw1\\.[A-Za-z0-9_-]{1,2048}\\.[a-f0-9]{64}"));
        HttpResponse<String> response = send(request(ClaudeV1Contract.INTERNAL_MCP_PATH)
                .header("Authorization", "Bearer " + credential)
                .header("Content-Type", "application/json")
                .header("Accept", "application/json, text/event-stream")
                .POST(HttpRequest.BodyPublishers.ofString(
                        "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/list\"}"))
                .build());
        assertEquals(401, response.statusCode(), response.body());
        assertTrue(response.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        assertTrue(response.headers().firstValue("WWW-Authenticate").orElse("").contains("invalid_token"));
        assertFalse(response.body().contains("get_skillpilot_coach_context"));
        assertFalse(response.body().contains(credential));
    }

    @Test
    void firstPartyLaunchReturnsNoStoreAndNeverPlacesTokenInClaudeUrl() throws Exception {
        String learnerId = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 2L).learnerId();
        HttpRequest launch = HttpRequest.newBuilder(uri(
                        "/api/ui/learners/" + learnerId + "/claude/v1/launch"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(
                        "{\"communicationLocale\":\"de\",\"client\":\"web-start\"}"))
                .build();
        HttpResponse<String> response = send(launch);
        assertEquals(200, response.statusCode());
        assertTrue(response.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        assertTrue(response.body().contains("\"learningSessionId\":\"spc_"));
        assertTrue(response.body().contains("\"webUrl\":\"https://claude.ai/new\""));
        assertFalse(response.body().contains("https://claude.ai/new?"));
    }

    /** The HTTP body of the first-party launch never carries the permanent skillpilotId. */
    @Test
    void firstPartyLaunchBodyNeverCarriesThePermanentLearnerId() throws Exception {
        String learnerId = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 2L).learnerId();
        for (String locale : List.of("de", "en")) {
            HttpResponse<String> response = send(HttpRequest.newBuilder(uri(
                            "/api/ui/learners/" + learnerId + "/claude/v1/launch"))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(
                            "{\"communicationLocale\":\"" + locale + "\",\"client\":\"web-start\"}"))
                    .build());
            assertEquals(200, response.statusCode(), locale);
            assertTrue(response.body().contains("\"prompt\":"), locale);
            assertTrue(response.body().contains("\"learningSessionId\":\"spc_"), locale);
            assertFalse(response.body().contains(learnerId), locale);
        }
    }

    private HttpResponse<String> sendGet(String path) throws Exception {
        return send(request(path).GET().build());
    }

    private HttpResponse<String> send(HttpRequest request) throws Exception {
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(uri(path))
                .header("X-Forwarded-Host", CLAUDE_HOST)
                .header("X-Forwarded-Proto", "https");
    }

    private URI uri(String path) {
        return URI.create("http://127.0.0.1:" + port + path);
    }
}
