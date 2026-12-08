package com.skillpilot.backend.connectors.claude.v1.oauth;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.connectors.claude.v1.mcp.ClaudeV1CompletionContractRegistry;
import com.skillpilot.backend.connectors.claude.v1.observability.ClaudeV1Telemetry;
import com.skillpilot.backend.oauth.OAuthProfileDiagnostics;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestFixtures;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSession;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionRepository;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1SessionTokenCodec;
import com.skillpilot.backend.repository.LearnerRepository;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.oauth2.server.resource.introspection.OpaqueTokenIntrospector;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import org.slf4j.LoggerFactory;

/** Real local HTTP/Spring flow; only external CIMD retrieval is a synthetic fixture. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_CLASS)
@TestPropertySource(properties = {
    ClaudeV1TestProperties.ENABLED, ClaudeV1TestProperties.SIGNING_SECRET,
    ClaudeV1TestProperties.CAPABILITY_SECRET, ClaudeV1TestProperties.BETA_DISABLED,
    "skillpilot.openai.enabled=false", "skillpilot.oauth.authenticated-clients-required=false",
    "skillpilot.claude.connector.v1.oauth.client-authentication-mode=claude-custom-confidential",
    "skillpilot.claude.connector.v1.oauth.public-cimd-enabled=true",
    "skillpilot.claude.connector.v1.oauth.client-id=skillpilot-claude-custom-test",
    "skillpilot.claude.connector.v1.oauth.client-secret=synthetic-claude-custom-secret-0123456789",
    "skillpilot.claude.connector.v1.oauth.client-authentication-method=client_secret_basic",
    "skillpilot.claude.connector.v1.oauth.authorization-policy-version=public-family-test-v1",
    "skillpilot.claude.connector.v1.max-oauth-requests-per-caller-per-minute=300",
    "spring.datasource.url=jdbc:h2:mem:claude-public-families;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE"
})
class ClaudeV1PublicRefreshFamilyIntegrationTest {
    private static final String CLIENT = ClaudeV1Contract.CIMD_HOSTED_CLAUDE_CLIENT_ID;
    private static final String CALLBACK = ClaudeV1Contract.HOSTED_CLAUDE_AUTH_CALLBACK;
    private static final String RESOURCE = ClaudeV1Contract.DEFAULT_PUBLIC_MCP_URL;
    private static final String VERIFIER = "synthetic-public-pkce-verifier-012345678901234567890123456789";
    private static final ObjectMapper JSON = new ObjectMapper();
    private final HttpClient http = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).build();
    @LocalServerPort int port;
    @MockitoBean ClaudeV1CimdMetadataValidator cimd;
    @Autowired @Qualifier("claudeV1OpaqueTokenIntrospector") OpaqueTokenIntrospector introspector;
    @Autowired @Qualifier("claudeV1AuthorizationService") org.springframework.security.oauth2.server.authorization.OAuth2AuthorizationService authorizations;
    @Autowired org.springframework.jdbc.core.JdbcOperations jdbc;
    @Autowired LearnerRepository learners;
    @Autowired ClaudeV1LearningSessionRepository sessions;
    @Autowired ClaudeV1SessionTokenCodec sessionTokens;
    @Autowired @Qualifier("requestMappingHandlerMapping") RequestMappingHandlerMapping mappings;
    /** A spy keeps the real facade, so all sixteen tools are published and "no facade call" is observed. */
    @MockitoSpyBean CoachToolFacade facade;

    @BeforeEach void metadataFixture() {
        when(cimd.isVerifiedClientId(CLIENT)).thenReturn(true);
        when(cimd.isValidRedirectUri(CLIENT, CALLBACK)).thenReturn(true);
    }

    @Test void rotatingThenReusingOldTokenRevokesNewestAccessAndRefreshButNotAnotherFamily() throws Exception {
        JsonNode first = connect();
        JsonNode independent = connect();
        HttpResponse<String> rotated = refresh(first.path("refresh_token").asText(), CLIENT);
        assertEquals(200, rotated.statusCode(), rotated.body());
        JsonNode second = JSON.readTree(rotated.body());
        assertNotEquals(first.path("refresh_token").asText(), second.path("refresh_token").asText());
        assertEquals("claude-cimd-public", introspector.introspect(second.path("access_token").asText()).getAttribute("client_profile"));
        assertEquals("none", introspector.introspect(second.path("access_token").asText()).getAttribute("client_authentication_method"));
        assertInvalidGrant(refresh(first.path("refresh_token").asText(), CLIENT));
        assertThrows(org.springframework.security.oauth2.server.resource.introspection.BadOpaqueTokenException.class,
                () -> introspector.introspect(second.path("access_token").asText()));
        assertInvalidGrant(refresh(second.path("refresh_token").asText(), CLIENT));
        assertNotNull(introspector.introspect(independent.path("access_token").asText()));
        assertEquals(200, refresh(independent.path("refresh_token").asText(), CLIENT).statusCode());
    }

    @Test void concurrentRefreshHasOneWinnerThenClosesTheCompromisedFamily() throws Exception {
        String token = connect().path("refresh_token").asText();
        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> refresh(token, CLIENT));
            var second = executor.submit(() -> refresh(token, CLIENT));
            HttpResponse<String> a = first.get(); HttpResponse<String> b = second.get();
            assertEquals(1, java.util.stream.Stream.of(a,b).filter(r -> r.statusCode() == 200).count());
            HttpResponse<String> winner = a.statusCode() == 200 ? a : b;
            assertInvalidGrant(a.statusCode() == 200 ? b : a);
            JsonNode issued = JSON.readTree(winner.body());
            assertInvalidGrant(refresh(issued.path("refresh_token").asText(), CLIENT));
            assertThrows(org.springframework.security.oauth2.server.resource.introspection.BadOpaqueTokenException.class,
                    () -> introspector.introspect(issued.path("access_token").asText()));
        }
    }

    @Test void concurrentAuthorizationCodeExchangeHasOnlyOneWinner() throws Exception {
        String code = authorizationCode(CLIENT);
        Map<String,String> parameters = Map.of("grant_type", "authorization_code", "client_id", CLIENT,
                "code", code, "code_verifier", VERIFIER, "redirect_uri", CALLBACK, "resource", RESOURCE);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var first = executor.submit(() -> post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, parameters));
            var second = executor.submit(() -> post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, parameters));
            var a = first.get(); var b = second.get();
            assertEquals(1, java.util.stream.Stream.of(a,b).filter(response -> response.statusCode() == 200).count());
            assertInvalidGrant(a.statusCode() == 200 ? b : a);
        }
    }

    @Test void codeRevocationIsANoOpEvenDuringCodeExchange() throws Exception {
        String code = authorizationCode(CLIENT);
        Map<String, String> revoke = Map.of("client_id", CLIENT, "token", code, "token_type_hint", "authorization_code");
        assertEquals(200, post(ClaudeV1Contract.INTERNAL_REVOKE_PATH, revoke).statusCode());
        try (var executor = Executors.newFixedThreadPool(2)) {
            var revoked = executor.submit(() -> post(ClaudeV1Contract.INTERNAL_REVOKE_PATH, revoke));
            var exchanged = executor.submit(() -> post(ClaudeV1Contract.INTERNAL_TOKEN_PATH,
                    Map.of("grant_type", "authorization_code", "client_id", CLIENT, "code", code,
                            "code_verifier", VERIFIER, "redirect_uri", CALLBACK, "resource", RESOURCE)));
            assertEquals(200, revoked.get(10, java.util.concurrent.TimeUnit.SECONDS).statusCode());
            var tokens = exchanged.get(10, java.util.concurrent.TimeUnit.SECONDS);
            assertEquals(200, tokens.statusCode(), tokens.body());
            assertNotNull(introspector.introspect(JSON.readTree(tokens.body()).path("access_token").asText()));
        }
    }

    @Test void wrongClientCannotConsumeOrRevokePublicFamilyAndSecretClientCannotFallbackToNone() throws Exception {
        JsonNode first = connect(); String token = first.path("refresh_token").asText();
        assertInvalidGrant(refresh(token, ClaudeV1Contract.CIMD_CLAUDE_CODE_CLIENT_ID));
        HttpResponse<String> denied = refresh(token, "skillpilot-claude-custom-test");
        assertTrue(denied.statusCode() == 400 || denied.statusCode() == 401);
        assertEquals(200, refresh(token, CLIENT).statusCode());
    }

    @Test void customSecretProfileWorksAlongsidePublicWithoutUpgradingPublicTokens() throws Exception {
        JsonNode custom = connect("skillpilot-claude-custom-test", "synthetic-claude-custom-secret-0123456789");
        assertEquals("claude-custom-confidential", introspector.introspect(custom.path("access_token").asText()).getAttribute("client_profile"));
        assertEquals("client_secret_basic", introspector.introspect(custom.path("access_token").asText()).getAttribute("client_authentication_method"));
        JsonNode publicTokens = connect();
        var swap = post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, Map.of("grant_type", "refresh_token", "refresh_token", publicTokens.path("refresh_token").asText(),
                "resource", RESOURCE), "skillpilot-claude-custom-test", "synthetic-claude-custom-secret-0123456789");
        assertInvalidGrant(swap);
        assertEquals(200, refresh(publicTokens.path("refresh_token").asText(), CLIENT).statusCode());
        assertEquals(200, post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, Map.of("grant_type", "refresh_token", "refresh_token", custom.path("refresh_token").asText(),
                "resource", RESOURCE), "skillpilot-claude-custom-test", "synthetic-claude-custom-secret-0123456789").statusCode());
    }

    @Test void explicitRevocationClosesWholePublicFamilyAndReconnectionIsIndependent() throws Exception {
        JsonNode first = connect();
        assertEquals(200, post(ClaudeV1Contract.INTERNAL_REVOKE_PATH, Map.of("client_id", CLIENT,
                "token", first.path("refresh_token").asText(), "token_type_hint", "refresh_token")).statusCode());
        assertInvalidGrant(refresh(first.path("refresh_token").asText(), CLIENT));
        assertThrows(org.springframework.security.oauth2.server.resource.introspection.BadOpaqueTokenException.class,
                () -> introspector.introspect(first.path("access_token").asText()));
        assertNotNull(introspector.introspect(connect().path("access_token").asText()));
    }

    @Test void expiredAccessCanRefreshButExpiredRefreshAndAuthorizationCodeAreRejected() throws Exception {
        JsonNode issued = connect(); String access = issued.path("access_token").asText();
        var authorization = authorizations.findByToken(access, org.springframework.security.oauth2.server.authorization.OAuth2TokenType.ACCESS_TOKEN);
        var oldAccess = authorization.getAccessToken();
        var expiredAccess = new org.springframework.security.oauth2.core.OAuth2AccessToken(org.springframework.security.oauth2.core.OAuth2AccessToken.TokenType.BEARER,
                access, java.time.Instant.now().minusSeconds(3600), java.time.Instant.now().minusSeconds(60), oldAccess.getToken().getScopes());
        authorizations.save(org.springframework.security.oauth2.server.authorization.OAuth2Authorization.from(authorization)
                .token(expiredAccess, metadata -> metadata.putAll(oldAccess.getMetadata())).build());
        assertThrows(org.springframework.security.oauth2.server.resource.introspection.BadOpaqueTokenException.class, () -> introspector.introspect(access));
        var renewed = refresh(issued.path("refresh_token").asText(), CLIENT);
        assertEquals(200, renewed.statusCode());
        JsonNode next = JSON.readTree(renewed.body());
        authorization = authorizations.findByToken(next.path("access_token").asText(), org.springframework.security.oauth2.server.authorization.OAuth2TokenType.ACCESS_TOKEN);
        authorizations.save(org.springframework.security.oauth2.server.authorization.OAuth2Authorization.from(authorization)
                .refreshToken(new org.springframework.security.oauth2.core.OAuth2RefreshToken(next.path("refresh_token").asText(),
                        java.time.Instant.now().minusSeconds(3600), java.time.Instant.now().minusSeconds(60))).build());
        assertInvalidGrant(refresh(next.path("refresh_token").asText(), CLIENT));
        String code = authorizationCode(CLIENT);
        authorization = authorizations.findByToken(code, new org.springframework.security.oauth2.server.authorization.OAuth2TokenType("code"));
        // Synthetic clock travel in this test database only. Production save deliberately
        // forbids replacing an issued code, including its original lifetime.
        jdbc.update("UPDATE oauth2_authorization SET authorization_code_issued_at = ?, authorization_code_expires_at = ? WHERE id = ?",
                java.sql.Timestamp.from(java.time.Instant.now().minusSeconds(3600)),
                java.sql.Timestamp.from(java.time.Instant.now().minusSeconds(60)), authorization.getId());
        assertInvalidGrant(post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, Map.of("grant_type", "authorization_code", "client_id", CLIENT,
                "code", code, "code_verifier", VERIFIER, "redirect_uri", CALLBACK, "resource", RESOURCE)));
    }

    /**
     * OAuth only authorizes the connection: a refresh-token grant renews the app tokens and leaves
     * every 24-hour learning session exactly as "Lernen starten" created it (AGENTS.md, privacy:
     * never extended by OAuth refresh). The revocation case is in ClaudeV1OAuthFlowIntegrationTest.
     */
    @Test void refreshTokenGrantNeverExtendsOrRestartsALearningSession() throws Exception {
        ClaudeV1TestFixtures.BoundLearner learner = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 4L);
        String sessionHash = sessionTokens.hash(learner.connectionId());
        ClaudeV1LearningSession before = sessions.findByTokenHash(sessionHash).orElseThrow();

        JsonNode issued = connect();
        HttpResponse<String> rotated = refresh(issued.path("refresh_token").asText(), CLIENT);
        assertEquals(200, rotated.statusCode(), rotated.body());
        JsonNode renewed = JSON.readTree(rotated.body());
        assertNotEquals(issued.path("access_token").asText(), renewed.path("access_token").asText());
        HttpResponse<String> rotatedAgain = refresh(renewed.path("refresh_token").asText(), CLIENT);
        assertEquals(200, rotatedAgain.statusCode(), rotatedAgain.body());

        ClaudeV1LearningSession after = sessions.findByTokenHash(sessionHash).orElseThrow();
        assertEquals(before.startedAt(), after.startedAt());
        assertEquals(before.expiresAt(), after.expiresAt());
        assertEquals(before, after);
    }

    /**
     * Only the first-party launch creates a learning session. OAuth authorize, token and refresh
     * grants and tool calls (with a live, no or an unknown session) add none; each launch adds
     * exactly one and leaves the start and expiry of every earlier session unchanged.
     *
     * <p>Nothing ends a session early, and the test asserts what the code offers for that: the
     * published catalogue is the fixed set of sixteen tools, none of which ends a session; the only
     * non-GET route of the Claude v1 controllers is POST launch (the MCP and OAuth endpoints are
     * filter-chain routes, not controllers); a DELETE on the launch path or the MCP endpoint
     * leaves every session as it was; and the session repository's only removing method is
     * {@code deleteExpired}, which removes nothing before {@code expires_at}.</p>
     */
    @Test void onlyTheFirstPartyLaunchCreatesALearningSessionAndNothingEndsOneEarly() throws Exception {
        ClaudeV1TestFixtures.BoundLearner learner = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 4L);
        ClaudeV1LearningSession fixture = sessions.findByTokenHash(sessionTokens.hash(learner.connectionId())).orElseThrow();
        int rows = sessionRows();

        JsonNode issued = connect();
        HttpResponse<String> rotated = refresh(issued.path("refresh_token").asText(), CLIENT);
        assertEquals(200, rotated.statusCode(), rotated.body());
        HttpResponse<String> rotatedAgain = refresh(JSON.readTree(rotated.body()).path("refresh_token").asText(), CLIENT);
        assertEquals(200, rotatedAgain.statusCode(), rotatedAgain.body());
        String access = JSON.readTree(rotatedAgain.body()).path("access_token").asText();
        assertEquals(rows, sessionRows(), "OAuth authorize, token and refresh grants create no session");

        assertEquals(publishedToolNames(), toolNames(mcp(access, "tools/list", Map.of())),
                "the published catalogue is the fixed set of sixteen tools; none ends a session");
        callTool(access, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of("learningSessionId", learner.connectionId(), "language", "de"));
        callTool(access, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of("language", "de"));
        callTool(access, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of("learningSessionId", sessionTokens.issue(), "language", "de"));
        callTool(access, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("learningSessionId", learner.connectionId(),
                "goalId", UUID.randomUUID().toString(), "expectedStateVersion", 4,
                "clientRequestId", UUID.randomUUID().toString(), "language", "de"));
        assertEquals(rows, sessionRows(), "tool calls create no session");

        String first = launch(learner.learnerId());
        assertEquals(rows + 1, sessionRows(), "one launch adds exactly one session");
        ClaudeV1LearningSession firstBefore = sessions.findByTokenHash(sessionTokens.hash(first)).orElseThrow();
        assertEquals(learner.learnerId(), firstBefore.learnerId());
        callTool(access, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of("learningSessionId", first, "language", "de"));
        assertEquals(rows + 1, sessionRows());

        String second = launch(learner.learnerId());
        assertNotEquals(first, second);
        assertEquals(rows + 2, sessionRows(), "a second launch adds a second session");

        for (String path : List.of("/api/ui/learners/" + learner.learnerId() + "/claude/v1/launch",
                "/api/ui/learners/" + learner.learnerId() + "/claude/v1")) {
            HttpResponse<String> deleted = http.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                    .DELETE().build(), HttpResponse.BodyHandlers.ofString());
            assertTrue(deleted.statusCode() >= 400, "DELETE " + path + " answered " + deleted.statusCode());
        }
        HttpResponse<String> mcpDelete = http.send(request(ClaudeV1Contract.INTERNAL_MCP_PATH)
                .header("Authorization", "Bearer " + access).DELETE().build(), HttpResponse.BodyHandlers.ofString());
        assertTrue(mcpDelete.statusCode() >= 400, "DELETE at the MCP endpoint answered " + mcpDelete.statusCode());
        assertEquals(rows + 2, sessionRows());

        ClaudeV1LearningSession firstAfter = sessions.findByTokenHash(sessionTokens.hash(first)).orElseThrow();
        assertEquals(firstBefore.startedAt(), firstAfter.startedAt());
        assertEquals(firstBefore.expiresAt(), firstAfter.expiresAt());
        ClaudeV1LearningSession fixtureAfter = sessions.findByTokenHash(sessionTokens.hash(learner.connectionId())).orElseThrow();
        assertEquals(fixture.startedAt(), fixtureAfter.startedAt());
        assertEquals(fixture.expiresAt(), fixtureAfter.expiresAt());
        JsonNode stillLive = callTool(access, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                Map.of("learningSessionId", first, "language", "de"));
        assertFalse(Set.of("LEARNING_SESSION_REQUIRED", "SESSION_EXPIRED").contains(errorCode(stillLive)),
                "the first session still resolves after every attempt to end it");

        Set<String> writingRoutes = new TreeSet<>();
        mappings.getHandlerMethods().forEach((info, method) -> {
            boolean claudeV1 = method.getBeanType().getPackageName().startsWith("com.skillpilot.backend.connectors.claude.v1")
                    || info.getPatternValues().stream().anyMatch(pattern -> pattern.contains("/claude/v1"));
            if (!claudeV1) return;
            Set<RequestMethod> methods = info.getMethodsCondition().getMethods();
            if (methods.isEmpty()) info.getPatternValues().forEach(pattern -> writingRoutes.add("ANY " + pattern));
            methods.stream().filter(m -> m != RequestMethod.GET && m != RequestMethod.HEAD && m != RequestMethod.OPTIONS)
                    .forEach(m -> info.getPatternValues().forEach(pattern -> writingRoutes.add(m + " " + pattern)));
        });
        assertEquals(Set.of("POST /api/ui/learners/{skillpilotId}/claude/v1/launch"), writingRoutes);

        List<String> removing = Arrays.stream(ClaudeV1LearningSessionRepository.class.getDeclaredMethods())
                .filter(m -> java.lang.reflect.Modifier.isPublic(m.getModifiers()))
                .map(java.lang.reflect.Method::getName)
                .filter(name -> name.matches("(?i)(delete|remove|end|close|revoke|expire|terminate|invalidate|extend|renew).*")
                        || name.matches("(?i).*expir.*"))
                .toList();
        assertEquals(List.of("deleteExpired"), removing);
    }

    /**
     * A real Claude bearer token without a learning session reaches no learner data. Over HTTP the
     * MCP SDK checks the published input schema first, which requires {@code learningSessionId},
     * so the call is refused there (or, if that check were dropped, by the adapter with
     * LEARNING_SESSION_REQUIRED); either way the canonical facade is never reached.
     */
    @Test void aRealBearerTokenWithoutALearningSessionReachesNoLearnerData() throws Exception {
        ClaudeV1TestFixtures.BoundLearner learner = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 4L);
        String access = connect().path("access_token").asText();
        clearInvocations(facade);
        for (String tool : List.of(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL)) {
            Map<String, Object> arguments = ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL.equals(tool)
                    ? Map.of("goalId", UUID.randomUUID().toString(), "expectedStateVersion", 4,
                            "clientRequestId", UUID.randomUUID().toString(), "language", "de")
                    : Map.of("language", "de");
            JsonNode result = callTool(access, tool, arguments);
            assertTrue(result.path("isError").asBoolean(), tool);
            String text = result.path("content").path(0).path("text").asText();
            System.out.println("Claude call without a learning session, " + tool + ": " + text);
            assertTrue("LEARNING_SESSION_REQUIRED".equals(errorCode(result)) || text.contains("learningSessionId"), text);
            assertFalse(result.toString().contains(learner.learnerId()), tool);
            assertTrue(result.path("structuredContent").isMissingNode() || result.path("structuredContent").isNull(), tool);
        }
        verifyNoInteractions(facade);
        assertEquals(4L, learners.findById(learner.learnerId()).orElseThrow().getCoachStateRevision());
    }

    /**
     * A tools/call of a tool the server does not publish, with a live session, arguments a
     * published read tool would accept and a full-scope token, is refused by the protocol layer
     * with a JSON-RPC error and no result: no learner data, no facade call, no state change.
     */
    @Test void anUnpublishedToolNameIsRefusedWithoutLearnerDataOrStateChange() throws Exception {
        ClaudeV1TestFixtures.BoundLearner learner = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 4L);
        String access = connect().path("access_token").asText();
        clearInvocations(facade);
        for (String tool : List.of("set_skillpilot_curriculum", "end_skillpilot_learning_session",
                "get_skillpilot_context", "get_skillpilot_learner_state", "set_skillpilot_mastery ",
                "GET_SKILLPILOT_COACH_CONTEXT")) {
            HttpResponse<String> response = mcpResponse(access, "tools/call", Map.of("name", tool, "arguments", Map.of(
                    "learningSessionId", learner.connectionId(), "language", "de")));
            assertEquals(200, response.statusCode(), tool);
            JsonNode body = JSON.readTree(response.body());
            assertTrue(body.has("error"), tool + ": " + response.body());
            assertFalse(body.has("result"), tool);
            assertFalse(response.body().contains(learner.learnerId()), tool);
            assertFalse(response.body().contains(learner.connectionId()), tool);
        }
        verifyNoInteractions(facade);
        assertEquals(4L, learners.findById(learner.learnerId()).orElseThrow().getCoachStateRevision());
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM claude_v1_session_idempotency WHERE token_hash = ?",
                Integer.class, sessionTokens.hash(learner.connectionId())));
    }

    /**
     * End to end over OAuth: a token granted only {@code skillpilot.read} reads the coach context
     * but every tool that writes answers UNAUTHORIZED before the facade.
     */
    @Test void aTokenGrantedOnlyTheReadScopeCannotReachAToolThatWrites() throws Exception {
        ClaudeV1TestFixtures.BoundLearner learner = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 4L);
        String code = authorizationCode(CLIENT, "skillpilot.read offline_access");
        HttpResponse<String> granted = post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, Map.of("grant_type", "authorization_code",
                "client_id", CLIENT, "code", code, "code_verifier", VERIFIER, "redirect_uri", CALLBACK, "resource", RESOURCE));
        assertEquals(200, granted.statusCode(), granted.body());
        JsonNode tokens = JSON.readTree(granted.body());
        assertFalse(tokens.path("scope").asText().contains(ClaudeV1Contract.SCOPE_WRITE), tokens.path("scope").asText());
        String access = tokens.path("access_token").asText();

        JsonNode context = callTool(access, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                Map.of("learningSessionId", learner.connectionId(), "language", "de"));
        assertNotEquals("UNAUTHORIZED", errorCode(context));

        clearInvocations(facade);
        for (String tool : List.of(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, ClaudeV1Contract.TOOL_SET_MASTERY)) {
            JsonNode result = callTool(access, tool, Map.of("learningSessionId", learner.connectionId(),
                    "goalId", UUID.randomUUID().toString(), "expectedStateVersion", 4,
                    "clientRequestId", UUID.randomUUID().toString(), "language", "de"));
            assertEquals("UNAUTHORIZED", errorCode(result), tool);
            assertTrue(result.toString().contains("lacks the write scope"), tool);
        }
        verifyNoInteractions(facade);
        assertEquals(4L, learners.findById(learner.learnerId()).orElseThrow().getCoachStateRevision());
    }

    /**
     * The Claude telemetry and the OAuth diagnostics log no learning session, no bearer, refresh or
     * authorization code, no client secret and no permanent learner ID, during a launch, token and
     * refresh grants of both client profiles, a tool call, a refused tool call and a refused
     * bearer. Both loggers run at DEBUG, so their success lines are captured as well.
     */
    @Test void telemetryAndOAuthDiagnosticsLogNoSessionTokenSecretOrLearnerId() throws Exception {
        String clientSecret = "synthetic-claude-custom-secret-0123456789";
        List<ListAppender<ILoggingEvent>> appenders = new ArrayList<>();
        List<Logger> loggers = List.of((Logger) LoggerFactory.getLogger(ClaudeV1Telemetry.class),
                (Logger) LoggerFactory.getLogger(OAuthProfileDiagnostics.class));
        List<Level> levels = new ArrayList<>();
        for (Logger logger : loggers) {
            ListAppender<ILoggingEvent> appender = new ListAppender<>();
            appender.start();
            levels.add(logger.getLevel());
            logger.setLevel(Level.DEBUG);
            logger.addAppender(appender);
            appenders.add(appender);
        }
        List<String> secrets = new ArrayList<>(List.of(clientSecret));
        try {
            ClaudeV1TestFixtures.BoundLearner learner = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 4L);
            secrets.add(learner.learnerId());
            secrets.add(learner.connectionId());
            String launched = launch(learner.learnerId());
            secrets.add(launched);

            String code = authorizationCode(CLIENT);
            secrets.add(code);
            HttpResponse<String> granted = post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, Map.of("grant_type", "authorization_code",
                    "client_id", CLIENT, "code", code, "code_verifier", VERIFIER, "redirect_uri", CALLBACK, "resource", RESOURCE));
            assertEquals(200, granted.statusCode(), granted.body());
            JsonNode tokens = JSON.readTree(granted.body());
            secrets.add(tokens.path("access_token").asText());
            secrets.add(tokens.path("refresh_token").asText());
            HttpResponse<String> rotated = refresh(tokens.path("refresh_token").asText(), CLIENT);
            assertEquals(200, rotated.statusCode(), rotated.body());
            JsonNode renewed = JSON.readTree(rotated.body());
            secrets.add(renewed.path("access_token").asText());
            secrets.add(renewed.path("refresh_token").asText());
            JsonNode custom = connect("skillpilot-claude-custom-test", clientSecret);
            secrets.add(custom.path("access_token").asText());
            secrets.add(custom.path("refresh_token").asText());
            HttpResponse<String> wrongSecret = post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, Map.of("grant_type", "refresh_token",
                    "refresh_token", custom.path("refresh_token").asText(), "resource", RESOURCE),
                    "skillpilot-claude-custom-test", clientSecret + "-wrong");
            assertTrue(wrongSecret.statusCode() >= 400);
            secrets.add(clientSecret + "-wrong");

            String access = renewed.path("access_token").asText();
            callTool(access, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of("learningSessionId", launched, "language", "de"));
            JsonNode refusedByTheAdapter = callTool(access, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of(
                    "learningSessionId", launched, "goalId", UUID.randomUUID().toString(), "expectedStateVersion", 999,
                    "clientRequestId", UUID.randomUUID().toString(), "language", "de"));
            assertTrue(refusedByTheAdapter.path("isError").asBoolean());
            assertNotEquals("schema", errorCode(refusedByTheAdapter));
            JsonNode refusedBySchema = callTool(access, ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of(
                    "learningSessionId", launched, "goalId", UUID.randomUUID().toString(), "expectedStateVersion", 999,
                    "clientRequestId", UUID.randomUUID().toString(), "workFeedback", "synthetic", "language", "de"));
            assertTrue(refusedBySchema.path("isError").asBoolean());
            String forged = "spca_" + "x".repeat(43);
            secrets.add(forged);
            HttpResponse<String> refusedBearer = http.send(request(ClaudeV1Contract.INTERNAL_MCP_PATH)
                    .header("Authorization", "Bearer " + forged)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString("{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/list\"}"))
                    .build(), HttpResponse.BodyHandlers.ofString());
            assertEquals(401, refusedBearer.statusCode());
        } finally {
            for (int index = 0; index < loggers.size(); index++) {
                loggers.get(index).detachAppender(appenders.get(index));
                loggers.get(index).setLevel(levels.get(index));
            }
        }

        assertTrue(appenders.get(0).list.stream().anyMatch(event -> event.getLevel() == Level.DEBUG),
                "the Claude telemetry logged a successful tool call");
        assertTrue(appenders.get(0).list.stream().anyMatch(event -> event.getLevel() == Level.WARN),
                "the Claude telemetry logged a refused tool call");
        assertFalse(appenders.get(1).list.isEmpty(), "the OAuth diagnostics logged the grants");
        assertTrue(appenders.get(1).list.stream().anyMatch(event -> event.getLevel() == Level.WARN),
                "a refused request was logged");
        for (ListAppender<ILoggingEvent> appender : appenders) {
            for (ILoggingEvent event : appender.list) {
                String logged = event.getFormattedMessage() + " " + Arrays.toString(event.getArgumentArray())
                        + " " + event.getMDCPropertyMap() + " " + event.getKeyValuePairs()
                        + " " + (event.getThrowableProxy() == null ? "" : event.getThrowableProxy().getMessage());
                for (String secret : secrets) {
                    assertFalse(logged.contains(secret), event.getLoggerName() + " logged a credential or ID");
                }
            }
        }
    }

    /**
     * Over HTTP the MCP SDK checks the published input schema before the adapter
     * ({@code io.modelcontextprotocol.util.ToolInputValidator}; the server's validator is
     * {@code io.modelcontextprotocol.json.schema.jackson3.DefaultJsonSchemaValidator} on networknt
     * json-schema-validator). Its message is both the error text the client sees and a WARN line
     * of the server log, so it must not repeat a presented value. Each call below is refused by
     * the schema and carries one value that must not come back: (a) the permanent ID as session,
     * (b) a canary in an unknown field, (c) a canary of the wrong type in a required string field
     * and in a required integer field, (d) an overlong string starting with a canary (in a field
     * whose schema has a maximum length; set_skillpilot_active_goal's goalId has none, there the
     * adapter enforces it), (e) a
     * session of the right prefix with a 44-character canary body, (f) a canary in an enum field.
     * None of them, nor the permanent ID or the live session, appears in the HTTP response or in
     * the validator's log; no call reaches the facade or changes state.
     */
    @Test void aCallTheInputSchemaRefusesNeitherReturnsNorLogsThePresentedValues() throws Exception {
        ClaudeV1TestFixtures.BoundLearner learner = ClaudeV1TestFixtures.createBoundLearner(learners, sessions, 4L);
        String live = learner.connectionId();
        String access = connect().path("access_token").asText();
        String marker = UUID.randomUUID().toString().replace("-", "");
        String unknownFieldCanary = "canaryUnknownField" + marker;
        long numberCanary = 7_319_468_250_913L;
        String integerFieldCanary = "canaryIntegerField" + marker;
        String overlongCanary = "canaryOverlong" + marker;
        String sessionBodyCanary = ("canarySessionBody" + marker + "AAAAAAAAAAAAAAAAAAAAAAAAAAAA").substring(0, 44);
        String enumCanary = "canaryEnum" + marker;
        String ratingCanary = "canaryRating" + marker;
        String goalId = UUID.randomUUID().toString();

        record Shape(String label, String tool, Map<String, Object> arguments, String presented) { }
        Map<String, Object> activeGoal = Map.of("learningSessionId", live, "goalId", goalId,
                "expectedStateVersion", 4, "clientRequestId", UUID.randomUUID().toString(), "language", "de");
        List<Shape> shapes = List.of(
                new Shape("a permanent ID as session", ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                        Map.of("learningSessionId", learner.learnerId(), "language", "de"), learner.learnerId()),
                new Shape("b unknown field", ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                        Map.of("learningSessionId", live, "language", "de", "workFeedback", unknownFieldCanary),
                        unknownFieldCanary),
                new Shape("c number for a string", ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL,
                        with(activeGoal, "goalId", numberCanary), Long.toString(numberCanary)),
                new Shape("c string for an integer", ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL,
                        with(activeGoal, "expectedStateVersion", integerFieldCanary), integerFieldCanary),
                new Shape("d overlong string", ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION,
                        Map.of("learningSessionId", live, "goalId", overlongCanary + "x".repeat(300),
                                "expectedStateVersion", 4, "language", "de"), overlongCanary),
                new Shape("e session with a 44-character body", ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                        Map.of("learningSessionId", ClaudeV1SessionTokenCodec.TOKEN_PREFIX + sessionBodyCanary,
                                "language", "de"), sessionBodyCanary),
                new Shape("f enum language", ClaudeV1Contract.TOOL_GET_COACH_CONTEXT,
                        Map.of("learningSessionId", live, "language", enumCanary), enumCanary),
                new Shape("f enum rating", ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD,
                        Map.of("learningSessionId", live, "goalId", goalId, "cardId", UUID.randomUUID().toString(),
                                "reviewCapability", "syntheticReviewCapability", "rating", ratingCanary,
                                "expectedStateVersion", 4, "clientRequestId", UUID.randomUUID().toString(),
                                "language", "de"), ratingCanary));

        Logger validatorLogger = (Logger) LoggerFactory.getLogger("io.modelcontextprotocol.util.ToolInputValidator");
        ListAppender<ILoggingEvent> validatorLog = new ListAppender<>();
        validatorLog.start();
        Level previousLevel = validatorLogger.getLevel();
        validatorLogger.setLevel(Level.TRACE);
        validatorLogger.addAppender(validatorLog);
        int sessionRows = sessionRows();
        clearInvocations(facade);
        try {
            for (Shape shape : shapes) {
                int eventsBefore = validatorLog.list.size();
                HttpResponse<String> response = mcpResponse(access, "tools/call",
                        Map.of("name", shape.tool(), "arguments", shape.arguments()));
                assertEquals(200, response.statusCode(), shape.label());
                JsonNode result = JSON.readTree(response.body()).path("result");
                assertTrue(result.path("isError").asBoolean(), shape.label());
                assertTrue(result.path("structuredContent").isMissingNode() || result.path("structuredContent").isNull(),
                        shape.label());
                String text = result.path("content").path(0).path("text").asText();
                assertTrue(text.startsWith("Tool (" + shape.tool() + ") input validation failed"),
                        shape.label() + ": the input schema refused the call");
                System.out.println("Schema refusal, " + shape.label() + ": " + text
                        .replace(shape.presented(), "<presented value>")
                        .replace(learner.learnerId(), "<permanent ID>").replace(live, "<live session>"));
                List<ILoggingEvent> logged = List.copyOf(validatorLog.list.subList(eventsBefore, validatorLog.list.size()));
                assertFalse(logged.isEmpty(), shape.label() + ": the validator logged the refusal");
                for (String value : List.of(shape.presented(), learner.learnerId(), live)) {
                    assertFalse(response.body().contains(value), shape.label() + ": the response repeats a presented value");
                    for (ILoggingEvent event : logged) {
                        assertFalse(loggedText(event).contains(value),
                                shape.label() + ": the validator log repeats a presented value");
                    }
                }
            }
        } finally {
            validatorLogger.detachAppender(validatorLog);
            validatorLogger.setLevel(previousLevel);
        }
        assertTrue(validatorLog.list.size() >= shapes.size());
        verifyNoInteractions(facade);
        assertEquals(4L, learners.findById(learner.learnerId()).orElseThrow().getCoachStateRevision());
        assertEquals(sessionRows, sessionRows());
        assertEquals(0, jdbc.queryForObject("SELECT COUNT(*) FROM claude_v1_session_idempotency WHERE token_hash = ?",
                Integer.class, sessionTokens.hash(live)));
    }

    private static Map<String, Object> with(Map<String, Object> arguments, String key, Object value) {
        Map<String, Object> changed = new LinkedHashMap<>(arguments);
        changed.put(key, value);
        return changed;
    }

    private static String loggedText(ILoggingEvent event) {
        StringBuilder text = new StringBuilder(event.getFormattedMessage()).append(' ')
                .append(event.getMessage()).append(' ')
                .append(Arrays.toString(event.getArgumentArray())).append(' ')
                .append(event.getMDCPropertyMap()).append(' ')
                .append(event.getKeyValuePairs());
        for (var thrown = event.getThrowableProxy(); thrown != null; thrown = thrown.getCause()) {
            text.append(' ').append(thrown.getClassName()).append(' ').append(thrown.getMessage());
        }
        return text.toString();
    }

    private int sessionRows() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM claude_v1_learning_session", Integer.class);
    }

    private static Set<String> publishedToolNames() {
        Set<String> names = new TreeSet<>(ClaudeV1Contract.ALL_TOOL_NAMES);
        names.add(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM);
        names.add("choose_skillpilot_completion_route");
        return names;
    }

    private static Set<String> toolNames(JsonNode list) {
        Set<String> names = new TreeSet<>();
        list.path("result").path("tools").forEach(tool -> names.add(tool.path("name").asText()));
        return names;
    }

    private String launch(String learnerId) throws Exception {
        HttpResponse<String> response = http.send(HttpRequest.newBuilder(URI.create(
                        "http://127.0.0.1:" + port + "/api/ui/learners/" + learnerId + "/claude/v1/launch"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\"communicationLocale\":\"de\",\"client\":\"web-start\"}"))
                .build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(200, response.statusCode(), response.body());
        String session = JSON.readTree(response.body()).path("learningSessionId").asText();
        assertTrue(ClaudeV1SessionTokenCodec.TOKEN_PATTERN.matcher(session).matches());
        return session;
    }

    /** The tools/call result object. */
    private JsonNode callTool(String access, String tool, Map<String, Object> arguments) throws Exception {
        JsonNode body = mcp(access, "tools/call", Map.of("name", tool, "arguments", arguments));
        assertFalse(body.has("error"), body.toString());
        return body.path("result");
    }

    /** The adapter's error code, "none" for a success, "schema" for the SDK's plain-text input refusal. */
    private static String errorCode(JsonNode result) throws Exception {
        if (!result.path("isError").asBoolean()) return "none";
        String text = result.path("content").path(0).path("text").asText();
        if (!text.startsWith("{")) return "schema";
        return JSON.readTree(text).path("errorCode").asText();
    }

    private JsonNode mcp(String access, String method, Map<String, Object> params) throws Exception {
        HttpResponse<String> response = mcpResponse(access, method, params);
        assertEquals(200, response.statusCode(), response.body());
        return JSON.readTree(response.body());
    }

    private HttpResponse<String> mcpResponse(String access, String method, Map<String, Object> params) throws Exception {
        String body = JSON.writeValueAsString(Map.of("jsonrpc", "2.0", "id", 1, "method", method, "params", params));
        return http.send(request(ClaudeV1Contract.INTERNAL_MCP_PATH)
                .header("Authorization", "Bearer " + access)
                .header("Content-Type", "application/json")
                .header("Accept", "application/json, text/event-stream")
                .header("MCP-Protocol-Version", "2025-11-25")
                .POST(HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
    }

    private JsonNode connect() throws Exception {
        return connect(CLIENT, null);
    }
    private JsonNode connect(String client, String secret) throws Exception {
        String code = authorizationCode(client);
        var result = post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, Map.of("grant_type", "authorization_code", "client_id", client,
                "code", code, "code_verifier", VERIFIER, "redirect_uri", CALLBACK, "resource", RESOURCE), client, secret);
        assertEquals(200, result.statusCode(), result.body());
        return JSON.readTree(result.body());
    }
    private String authorizationCode(String client) throws Exception {
        return authorizationCode(client, "skillpilot.read skillpilot.write offline_access");
    }
    private String authorizationCode(String client, String scope) throws Exception {
        Map<String,String> parameters = new LinkedHashMap<>(Map.of("response_type", "code", "client_id", client,
                "redirect_uri", CALLBACK, "scope", scope, "resource", RESOURCE,
                "code_challenge_method", "S256", "code_challenge", Base64.getUrlEncoder().withoutPadding().encodeToString(
                        MessageDigest.getInstance("SHA-256").digest(VERIFIER.getBytes(StandardCharsets.US_ASCII)))));
        HttpResponse<String> authorization = http.send(request(ClaudeV1Contract.INTERNAL_AUTHORIZE_PATH + "?" + form(parameters)).GET().build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(302, authorization.statusCode(), authorization.body());
        URI callback = URI.create(authorization.headers().firstValue("location").orElseThrow());
        return java.util.Arrays.stream(callback.getRawQuery().split("&")).filter(v -> v.startsWith("code="))
                .map(v -> URLDecoder.decode(v.substring(5), StandardCharsets.UTF_8)).findFirst().orElseThrow();
    }
    private HttpResponse<String> refresh(String token, String client) throws Exception {
        return post(ClaudeV1Contract.INTERNAL_TOKEN_PATH, Map.of("grant_type", "refresh_token", "refresh_token", token,
                "client_id", client, "resource", RESOURCE));
    }
    private HttpResponse<String> post(String path, Map<String,String> parameters) throws Exception {
        return post(path, parameters, null, null);
    }
    private HttpResponse<String> post(String path, Map<String,String> parameters, String client, String secret) throws Exception {
        var builder = request(path);
        if (secret != null) builder.header("Authorization", "Basic " + Base64.getEncoder().encodeToString((client + ":" + secret).getBytes(StandardCharsets.US_ASCII)));
        return http.send(builder.header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form(parameters))).build(), HttpResponse.BodyHandlers.ofString());
    }
    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .header("X-Forwarded-Host", "mcp-claude.skillpilot.com").header("X-Forwarded-Proto", "https");
    }
    private static String form(Map<String,String> values) {
        return values.entrySet().stream().map(e -> URLEncoder.encode(e.getKey(), StandardCharsets.UTF_8) + "="
                + URLEncoder.encode(e.getValue(), StandardCharsets.UTF_8)).collect(java.util.stream.Collectors.joining("&"));
    }
    private static void assertInvalidGrant(HttpResponse<String> response) throws Exception {
        assertEquals(400, response.statusCode(), response.body());
        assertEquals("invalid_grant", JSON.readTree(response.body()).path("error").asText());
    }
}
