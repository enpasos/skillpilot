package com.skillpilot.backend.openai.de.oauth;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.openai.de.OpenAiDeProperties;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1ContractMetadata;
import com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeCimdValidator;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/** The OAuth provider security lane supplies the lockfile-pinned headless browser. */
@EnabledIfEnvironmentVariable(named = "SKILLPILOT_OPENAI_PORTAL_BROWSER_TEST", matches = "true")
class OpenAiDePortalConsentBrowserIntegrationTest {

    private static final String NATIVE = OpenAiDeProperties.OAuth.NativeCimd.CLIENT_ID;
    // The browser script replaces the port with the one of its loopback collector, as the desktop app chooses one.
    private static final String NATIVE_CALLBACK = "http://127.0.0.1:49271/callback/7yTcOAOqrumX";

    @Test
    void oneRealBrowserConsentSubmissionReachesTheRegisteredPortalCallback() throws Exception {
        try (var fixture = OpenAiDeHostedCimdProfilesIntegrationTest.startBrowserConsentFixture()) {
            assertOneConsentReachesTheCallback(fixture.authorization(), fixture.callback());
        }
    }

    // Chromium checks form-action on the redirect after the consent POST. With form-action 'self' it stopped
    // at the native loopback callback after the server had stored the consent and issued the code.
    @Test
    void oneRealBrowserConsentSubmissionReachesTheNativeLoopbackCallback() throws Exception {
        try (var context = new SpringApplicationBuilder(
                OpenAiDeOAuthFlowIntegrationTest.TestApplication.class, NativeDocument.class).run(
                        "--spring.config.name=synthetic-native-consent-browser-test",
                        "--spring.main.banner-mode=off",
                        "--server.address=127.0.0.1",
                        "--server.port=0",
                        "--spring.datasource.url=jdbc:h2:mem:openai-native-browser-" + UUID.randomUUID(),
                        "--spring.datasource.driver-class-name=org.h2.Driver",
                        "--spring.datasource.username=sa",
                        "--spring.datasource.password=",
                        "--spring.liquibase.enabled=true",
                        "--spring.liquibase.change-log=classpath:db/changelog/db.changelog-master.yaml",
                        "--skillpilot.security.signing-secret=7Vh2Kp9Qw4Rx8Mz3Tn6Yc1Fd5Js0LaEuBiOg",
                        "--skillpilot.public-base-url=https://skillpilot.test",
                        "--skillpilot.openai.coach.v1.enabled=true",
                        "--skillpilot.openai.coach.v1.server-build=synthetic-native-consent-browser-test",
                        "--skillpilot.openai.coach.v1.security.secure-mode=true",
                        "--skillpilot.openai.coach.v1.mcp.enabled=false",
                        "--skillpilot.openai.coach.v1.mcp-url=" + OpenAiDeV1ContractMetadata.OAUTH_RESOURCE,
                        "--skillpilot.openai.coach.v1.oauth-resource=" + OpenAiDeV1ContractMetadata.OAUTH_RESOURCE,
                        "--skillpilot.openai.coach.v1.oauth.enabled=true",
                        "--skillpilot.openai.coach.v1.oauth.client-id=hosted-client",
                        "--skillpilot.openai.coach.v1.oauth.client-secret=hosted-client-secret-at-least-thirty-two-characters",
                        "--skillpilot.openai.coach.v1.oauth.client-authentication-method=client_secret_basic",
                        "--skillpilot.openai.coach.v1.oauth.redirect-uris=https://chatgpt.com/connector/oauth/hosted-test",
                        "--skillpilot.openai.coach.v1.oauth.native-cimd.enabled=true")) {
            int port = ((WebServerApplicationContext) context).getWebServer().getPort();
            String verifier = "native-browser-pkce-verifier-" + UUID.randomUUID();
            var parameters = new LinkedHashMap<String, String>();
            parameters.put("response_type", "code");
            parameters.put("client_id", NATIVE);
            parameters.put("redirect_uri", NATIVE_CALLBACK);
            parameters.put("scope", OpenAiDeOAuthConfiguration.READ_SCOPE + " " + OpenAiDeOAuthConfiguration.OFFLINE_SCOPE);
            parameters.put("state", "native-browser-" + UUID.randomUUID());
            parameters.put("resource", OpenAiDeV1ContractMetadata.OAUTH_RESOURCE);
            parameters.put("code_challenge_method", "S256");
            parameters.put("code_challenge", Base64.getUrlEncoder().withoutPadding().encodeToString(
                    MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII))));
            String query = parameters.entrySet().stream()
                    .map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue()))
                    .collect(Collectors.joining("&"));
            assertOneConsentReachesTheCallback(
                    URI.create("http://127.0.0.1:" + port + OpenAiDeOAuthConfiguration.AUTHORIZATION_ENDPOINT + "?" + query),
                    URI.create(NATIVE_CALLBACK));
        }
    }

    private static void assertOneConsentReachesTheCallback(URI authorization, URI callback) throws Exception {
        var browser = new ProcessBuilder("node", "scripts/openai_portal_consent_browser.mjs")
                .directory(Path.of("..").toFile())
                .redirectErrorStream(true);
        browser.environment().keySet().retainAll(Set.of("PATH", "HOME", "PLAYWRIGHT_BROWSERS_PATH", "LANG", "LC_ALL"));
        var process = browser.start();
        try {
            try (var input = process.getOutputStream()) {
                new ObjectMapper().writeValue(input, Map.of(
                        "authorization", authorization.toString(), "callback", callback.toString()));
            }
            assertThat(process.waitFor(60, TimeUnit.SECONDS)).as("the Chromium consent run finishes").isTrue();
            String report = new String(process.getInputStream().readNBytes(512), StandardCharsets.UTF_8).strip();
            String safeStatus = report.matches("portal_consent_browser_failed phase=[a-z_]+ consent_http=[0-9]{1,3} approval_http=[0-9]{1,3}")
                    ? report : "no recognized browser receipt";
            assertThat(process.exitValue()).as("Chromium consent status: %s", safeStatus).isZero();
            assertThat(report.equals("portal_consent_browser_pass posts=1 callbacks=1"))
                    .as("the browser observed exactly one real consent POST and one callback").isTrue();
        } finally {
            if (process.isAlive()) {
                process.descendants().forEach(ProcessHandle::destroyForcibly);
                process.destroyForcibly();
            }
        }
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    /** The published shape of the native client's metadata document, served without network access. */
    @TestConfiguration(proxyBeanMethods = false)
    static class NativeDocument {
        @Bean
        @Primary
        OpenAiNativeCimdValidator fixtureNativeCimdValidator() {
            String document = """
                    {"client_id":"%s","client_name":"Codex","token_endpoint_auth_method":"none",
                     "redirect_uris":["%s","http://localhost/callback/7yTcOAOqrumX"]}"""
                    .formatted(NATIVE, OpenAiDeProperties.OAuth.NativeCimd.REDIRECT_URI);
            return new OpenAiNativeCimdValidator(NATIVE, new ObjectMapper(), requested ->
                    new OpenAiNativeCimdValidator.MetadataResponse(requested, requested, 200, "application/json",
                            document.getBytes(StandardCharsets.UTF_8)));
        }
    }
}
