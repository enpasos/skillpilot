package com.skillpilot.backend.connectors.claude.v1;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ClaudeV1RuntimeValidationTest {

    private static ClaudeV1Properties validEnabledProperties() {
        ClaudeV1Properties properties = new ClaudeV1Properties();
        properties.setEnabled(true);
        properties.setSigningSecret(ClaudeV1TestProperties.SIGNING_SECRET_VALUE);
        properties.setCapabilitySecret(ClaudeV1TestProperties.CAPABILITY_SECRET_VALUE);
        return properties;
    }

    private static MockEnvironment environmentWithBeta(boolean betaEnabled) {
        MockEnvironment environment = new MockEnvironment();
        environment.setProperty(ClaudeV1Contract.LEGACY_BETA_ENABLED_PROPERTY, Boolean.toString(betaEnabled));
        return environment;
    }

    private static boolean hasViolationContaining(
            ClaudeV1RuntimeValidation.ValidationResult result, String fragment) {
        return result.violations().stream().anyMatch(violation -> violation.contains(fragment));
    }

    /**
     * Claude serves an MCP App from a host it derives from the connector's endpoint: the first
     * 32 hex digits of the SHA-256 of the MCP URL. The published domain therefore has to follow
     * the endpoint, also through the cutover to the permanent host (AGENTS.md section 0.1,
     * decision of 3 December 2026); a domain left behind would show no goal image and no card.
     */
    @Test
    void theMcpAppDomainFollowsThePublicEndpoint() throws Exception {
        byte[] digest = MessageDigest.getInstance("SHA-256")
                .digest(ClaudeV1Contract.DEFAULT_PUBLIC_MCP_URL.getBytes(StandardCharsets.UTF_8));

        assertEquals(
                HexFormat.of().formatHex(digest).substring(0, 32) + ".claudemcpcontent.com",
                ClaudeV1Contract.MCP_APP_UI_DOMAIN);
    }

    @Test
    void aDisabledLaneNeedsNoConfiguration() {
        ClaudeV1Properties properties = new ClaudeV1Properties();
        properties.setEnabled(false);

        assertTrue(ClaudeV1RuntimeValidation.inspect(properties, new MockEnvironment()).valid());
    }

    @Test
    void aFullyConfiguredLanePasses() {
        assertTrue(ClaudeV1RuntimeValidation
                .inspect(validEnabledProperties(), environmentWithBeta(false))
                .valid());
    }

    @Test
    void bothSecretsAreRequiredAndMustDiffer() {
        ClaudeV1Properties noSecrets = validEnabledProperties();
        noSecrets.setSigningSecret(null);
        noSecrets.setCapabilitySecret(null);
        var missing = ClaudeV1RuntimeValidation.inspect(noSecrets, environmentWithBeta(false));
        assertFalse(missing.valid());
        assertTrue(hasViolationContaining(missing, "signing-secret"));
        assertTrue(hasViolationContaining(missing, "capability-secret"));

        ClaudeV1Properties shared = validEnabledProperties();
        shared.setCapabilitySecret(shared.getSigningSecret());
        var reused = ClaudeV1RuntimeValidation.inspect(shared, environmentWithBeta(false));
        assertFalse(reused.valid());
        assertTrue(hasViolationContaining(reused, "must differ"));
    }

    @Test
    void thereIsNoFallbackToAnApplicationWideSecret() {
        ClaudeV1Properties properties = validEnabledProperties();
        properties.setSigningSecret(null);
        properties.setCapabilitySecret(null);

        MockEnvironment environment = environmentWithBeta(false);
        environment.setProperty("skillpilot.security.signing-secret", "a-shared-application-wide-secret-value-32");

        // A shared key would let another lane forge Claude v1 capabilities.
        assertFalse(ClaudeV1RuntimeValidation.inspect(properties, environment).valid());
    }

    @Test
    void aShortSecretIsRefused() {
        ClaudeV1Properties properties = validEnabledProperties();
        properties.setCapabilitySecret("short");

        assertFalse(ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false)).valid());
    }

    @Test
    void betaAndV1MustNotBothBeEnabled() {
        var result = ClaudeV1RuntimeValidation.inspect(validEnabledProperties(), environmentWithBeta(true));

        assertFalse(result.valid());
        assertTrue(hasViolationContaining(result, "must not both be true"));
    }

    @Test
    void publicIdentifiersMustBeHttpsAndMutuallyConsistent() {
        ClaudeV1Properties httpOrigin = validEnabledProperties();
        httpOrigin.setPublicBaseUrl("http://mcp-claude-v1.skillpilot.com");
        assertFalse(ClaudeV1RuntimeValidation.inspect(httpOrigin, environmentWithBeta(false)).valid());

        // The resource identifier is compared verbatim against the token audience, so a mismatch
        // between origin and MCP URL must not start.
        ClaudeV1Properties mismatchedResource = validEnabledProperties();
        mismatchedResource.setPublicMcpUrl("https://mcp-claude-v1.skillpilot.com/mcp/v1");
        var mismatch = ClaudeV1RuntimeValidation.inspect(mismatchedResource, environmentWithBeta(false));
        assertFalse(mismatch.valid());
        assertTrue(hasViolationContaining(mismatch, "publicMcpUrl"));

        ClaudeV1Properties mismatchedMetadata = validEnabledProperties();
        mismatchedMetadata.setPublicResourceMetadataUrl("https://elsewhere.example/.well-known/x");
        assertFalse(ClaudeV1RuntimeValidation.inspect(mismatchedMetadata, environmentWithBeta(false)).valid());

        ClaudeV1Properties insecureDocumentation = validEnabledProperties();
        insecureDocumentation.setPublicDocumentationUrl("http://docs.example/claude");
        var invalidDocumentation =
                ClaudeV1RuntimeValidation.inspect(insecureDocumentation, environmentWithBeta(false));
        assertFalse(invalidDocumentation.valid());
        assertTrue(hasViolationContaining(invalidDocumentation, "publicDocumentationUrl"));
    }

    @Test
    void aDivergingInternalBasePathIsRefused() {
        ClaudeV1Properties properties = validEnabledProperties();
        properties.setInternalBasePath("/internal/somewhere/else");

        // The security matchers are compiled against the contract constant; a diverging property
        // would publish routes those matchers do not cover.
        var result = ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false));
        assertFalse(result.valid());
        assertTrue(hasViolationContaining(result, "internalBasePath"));
    }

    @Test
    void ttlsAndLimitsMustBePositive() {
        ClaudeV1Properties zeroTtl = validEnabledProperties();
        zeroTtl.setCapabilityTtl(Duration.ZERO);
        assertFalse(ClaudeV1RuntimeValidation.inspect(zeroTtl, environmentWithBeta(false)).valid());

        ClaudeV1Properties negativeTtl = validEnabledProperties();
        negativeTtl.setAccessTokenTtl(Duration.ofSeconds(-1));
        assertFalse(ClaudeV1RuntimeValidation.inspect(negativeTtl, environmentWithBeta(false)).valid());

        ClaudeV1Properties noRateLimit = validEnabledProperties();
        noRateLimit.setMaxToolCallsPerConnectionPerMinute(0);
        assertFalse(ClaudeV1RuntimeValidation.inspect(noRateLimit, environmentWithBeta(false)).valid());

        ClaudeV1Properties noBodyLimit = validEnabledProperties();
        noBodyLimit.setMaxRequestBodyBytes(0);
        assertFalse(ClaudeV1RuntimeValidation.inspect(noBodyLimit, environmentWithBeta(false)).valid());
    }

    @Test
    void violationTextsNameThePropertyButNeverItsValue() {
        ClaudeV1Properties properties = validEnabledProperties();
        properties.setCapabilitySecret("short-secret-value");

        var result = ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false));
        assertFalse(result.valid());
        for (String violation : result.violations()) {
            assertFalse(violation.contains("short-secret-value"), "A failed startup must not log a secret");
            assertFalse(violation.contains(ClaudeV1TestProperties.SIGNING_SECRET_VALUE));
        }
    }

    @Test
    void publicProfileIsNotCoupledToOpenAiOrTheRetiredGlobalPolicy() {
        MockEnvironment environment = environmentWithBeta(false)
                .withProperty("skillpilot.oauth.authenticated-clients-required", "true");
        var result = ClaudeV1RuntimeValidation.inspect(validEnabledProperties(), environment);
        assertTrue(result.valid());
    }

    @Test
    void confidentialProfileRequiresExplicitMethodCredentialsVersionAndExactCallback() {
        ClaudeV1Properties properties = validEnabledProperties();
        var oauth = properties.getOauth();
        oauth.setClientAuthenticationMode("anthropic-credentials");
        var missing = ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false));
        assertFalse(missing.valid());
        for (String field : java.util.List.of("client-id", "client-secret", "client-authentication-method", "authorization-policy-version")) {
            assertTrue(hasViolationContaining(missing, field));
        }

        oauth.setClientId("skillpilot-claude-confidential-test");
        oauth.setClientSecret("synthetic-claude-client-secret-0123456789");
        oauth.setClientAuthenticationMethod("client_secret_basic");
        oauth.setAuthorizationPolicyVersion("test-v1");
        assertTrue(ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false)).valid());
        oauth.setClientAuthenticationMethod("client_secret_post");
        assertTrue(ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false)).valid());

        for (String invalidMethod : java.util.List.of("none", "private_key_jwt", "oauth_anthropic_creds", "")) {
            oauth.setClientAuthenticationMethod(invalidMethod);
            assertFalse(ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false)).valid());
        }
        oauth.setClientAuthenticationMethod("client_secret_basic");
        oauth.setRedirectUri("http://localhost:3456/callback");
        assertFalse(ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false)).valid());
        oauth.setRedirectUri(ClaudeV1Contract.HOSTED_CLAUDE_AUTH_CALLBACK);
        oauth.setScopes(java.util.List.of("skillpilot.read", "foreign.scope"));
        assertFalse(ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false)).valid());
        oauth.setScopes(java.util.List.of("skillpilot.read"));
        oauth.setClientSecret("invalid-secret");
        var invalid = ClaudeV1RuntimeValidation.inspect(properties, environmentWithBeta(false));
        assertFalse(invalid.valid());
        assertFalse(String.join(";", invalid.violations()).contains("invalid-secret"));
    }
}
