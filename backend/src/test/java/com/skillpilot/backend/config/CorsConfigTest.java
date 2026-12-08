package com.skillpilot.backend.config;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.servlet.http.HttpServletResponse;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.DefaultCorsProcessor;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.servlet.config.annotation.CorsRegistry;

class CorsConfigTest {

    private static final String VISUALIZATION_PATH =
            "/assets/goal-visualizations/mathematik/goal/goal.jpg";
    private static final String OPENAI_REVIEW_VIDEO_PATH =
            "/api/public/openai/review/skillpilot-coach-v1/1.0.0/review.mp4";
    private static final String OPENAI_ORIGIN = "https://platform.openai.com";

    @Test
    void allowsOnlyReadOnlyVisualizationRequestsFromEverySandboxOrigin() {
        Map<String, CorsConfiguration> mappings = mappings();

        assertThat(mappings.keySet())
                .containsExactly(
                        "/api/public/openai/review/**",
                        "/assets/goal-visualizations/**",
                        "/api/ui/review/**",
                        "/**");

        CorsConfiguration visualization = mappings.get("/assets/goal-visualizations/**");
        assertThat(visualization).isNotNull();
        assertThat(visualization.checkOrigin("https://mcp-openai.skillpilot.com"))
                .isEqualTo("*");
        assertThat(visualization.checkOrigin("https://example.web-sandbox.oaiusercontent.com"))
                .isEqualTo("*");
        assertThat(visualization.checkOrigin("null")).isEqualTo("*");
        assertThat(visualization.getAllowedMethods()).containsExactly("GET", "HEAD", "OPTIONS");
        assertThat(visualization.getAllowCredentials()).isFalse();

        CorsConfiguration application = mappings.get("/**");
        assertThat(application).isNotNull();
        assertThat(application.checkOrigin("https://example.web-sandbox.oaiusercontent.com"))
                .isNull();
    }

    @Test
    void allowsCredentialFreeOpenAiReviewVideoReadsAndRangesFromEveryOrigin() throws Exception {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.setCorsConfigurations(mappings());
        DefaultCorsProcessor processor = new DefaultCorsProcessor();

        CorsConfiguration reviewVideo = source.getCorsConfiguration(
                request("GET", OPENAI_REVIEW_VIDEO_PATH, OPENAI_ORIGIN));
        assertThat(reviewVideo).isNotNull();
        assertThat(reviewVideo.checkOrigin(OPENAI_ORIGIN)).isEqualTo("*");
        assertThat(reviewVideo.checkOrigin("https://chatgpt.com")).isEqualTo("*");
        assertThat(reviewVideo.checkOrigin("null")).isEqualTo("*");
        assertThat(reviewVideo.getAllowedMethods()).containsExactly("GET", "HEAD", "OPTIONS");
        assertThat(reviewVideo.getAllowedHeaders()).containsExactly("Range");
        assertThat(reviewVideo.getExposedHeaders())
                .containsExactly("Accept-Ranges", "Content-Length", "Content-Range");
        assertThat(reviewVideo.getAllowCredentials()).isFalse();

        MockHttpServletRequest getRequest =
                request("GET", OPENAI_REVIEW_VIDEO_PATH, OPENAI_ORIGIN);
        getRequest.addHeader(HttpHeaders.RANGE, "bytes=0-1023");
        MockHttpServletResponse getResponse = new MockHttpServletResponse();
        assertThat(processor.processRequest(reviewVideo, getRequest, getResponse)).isTrue();
        assertThat(getResponse.getStatus()).isEqualTo(HttpServletResponse.SC_OK);
        assertThat(getResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN)).isEqualTo("*");
        assertThat(getResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS)).isNull();
        assertThat(getResponse.getHeader(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS))
                .isEqualTo("Accept-Ranges, Content-Length, Content-Range");

        MockHttpServletRequest preflight =
                preflight(OPENAI_REVIEW_VIDEO_PATH, OPENAI_ORIGIN, "GET", "Range");
        MockHttpServletResponse preflightResponse = new MockHttpServletResponse();
        assertThat(processor.processRequest(reviewVideo, preflight, preflightResponse)).isTrue();
        assertThat(preflightResponse.getStatus()).isEqualTo(HttpServletResponse.SC_OK);
        assertThat(preflightResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN))
                .isEqualTo("*");
        assertThat(preflightResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS))
                .isEqualTo("Range");
    }

    @Test
    void theSpecificVisualizationMappingWinsForSimpleAndPreflightRequests() throws Exception {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.setCorsConfigurations(mappings());

        MockHttpServletRequest imageRequest = request(
                "GET",
                VISUALIZATION_PATH,
                "https://example.web-sandbox.oaiusercontent.com");
        CorsConfiguration configuration = source.getCorsConfiguration(imageRequest);
        MockHttpServletResponse imageResponse = new MockHttpServletResponse();

        assertThat(configuration).isNotNull();
        assertThat(configuration.getAllowCredentials()).isFalse();
        DefaultCorsProcessor processor = new DefaultCorsProcessor();
        assertThat(processor.processRequest(configuration, imageRequest, imageResponse))
                .isTrue();
        assertThat(imageResponse.getStatus()).isEqualTo(HttpServletResponse.SC_OK);
        assertThat(imageResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN))
                .isEqualTo("*");
        assertThat(imageResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS)).isNull();

        MockHttpServletRequest preflightRequest = preflight(
                VISUALIZATION_PATH,
                "https://example.web-sandbox.oaiusercontent.com",
                "GET");
        MockHttpServletResponse preflightResponse = new MockHttpServletResponse();
        assertThat(processor.processRequest(configuration, preflightRequest, preflightResponse))
                .isTrue();
        assertThat(preflightResponse.getStatus()).isEqualTo(HttpServletResponse.SC_OK);
        assertThat(preflightResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN))
                .isEqualTo("*");

        MockHttpServletRequest opaqueOriginRequest =
                new MockHttpServletRequest("GET", VISUALIZATION_PATH);
        opaqueOriginRequest.addHeader(HttpHeaders.ORIGIN, "null");
        MockHttpServletResponse opaqueOriginResponse = new MockHttpServletResponse();
        assertThat(processor.processRequest(
                        configuration, opaqueOriginRequest, opaqueOriginResponse))
                .isTrue();
        assertThat(opaqueOriginResponse.getStatus()).isEqualTo(HttpServletResponse.SC_OK);
        assertThat(opaqueOriginResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN))
                .isEqualTo("*");
    }

    @Test
    void rejectsWidgetWritesAndWidgetAccessToApplicationEndpoints() throws Exception {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.setCorsConfigurations(mappings());
        DefaultCorsProcessor processor = new DefaultCorsProcessor();

        MockHttpServletRequest writeRequest = preflight(
                VISUALIZATION_PATH,
                "https://example.web-sandbox.oaiusercontent.com",
                "POST");
        MockHttpServletResponse writeResponse = new MockHttpServletResponse();
        CorsConfiguration visualization = source.getCorsConfiguration(writeRequest);
        assertThat(visualization).isNotNull();
        assertThat(processor.processRequest(visualization, writeRequest, writeResponse)).isFalse();
        assertThat(writeResponse.getStatus()).isEqualTo(HttpServletResponse.SC_FORBIDDEN);

        MockHttpServletRequest apiRequest = new MockHttpServletRequest("GET", "/api/ui/goals");
        apiRequest.addHeader(
                HttpHeaders.ORIGIN,
                "https://example.web-sandbox.oaiusercontent.com");
        MockHttpServletResponse apiResponse = new MockHttpServletResponse();
        CorsConfiguration application = source.getCorsConfiguration(apiRequest);
        assertThat(application).isNotNull();
        assertThat(processor.processRequest(application, apiRequest, apiResponse)).isFalse();
        assertThat(apiResponse.getStatus()).isEqualTo(HttpServletResponse.SC_FORBIDDEN);
    }

    @Test
    void reviewAccessAllowsOnlyFirstPartyOriginsAndNeverACredential() throws Exception {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.setCorsConfigurations(mappings());
        var processor = new DefaultCorsProcessor();
        var foreignRequest = preflight("/api/ui/review/sign-in", "https://example.org", "POST", "Content-Type");
        var policy = source.getCorsConfiguration(foreignRequest);
        assertThat(policy.getAllowCredentials()).isFalse();
        assertThat(policy.getAllowedMethods()).containsExactly("GET", "POST");
        assertThat(policy.getAllowedHeaders()).containsExactly("Authorization", "Content-Type");
        var foreignResponse = new MockHttpServletResponse();
        assertThat(processor.processRequest(policy, foreignRequest, foreignResponse)).isFalse();
        assertThat(foreignResponse.getStatus()).isEqualTo(HttpServletResponse.SC_FORBIDDEN);
        assertThat(processor.processRequest(policy,
                request("GET", "/api/ui/review/cases", "https://example.org"), new MockHttpServletResponse())).isFalse();

        // The configured first-party origin of the local dev server may call it, without credentials.
        var firstParty = preflight("/api/ui/review/sign-in", "http://localhost:5173", "POST", "Content-Type");
        var firstPartyResponse = new MockHttpServletResponse();
        assertThat(processor.processRequest(policy, firstParty, firstPartyResponse)).isTrue();
        assertThat(firstPartyResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN)).isEqualTo("http://localhost:5173");
        assertThat(firstPartyResponse.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS)).isNull();
        assertThat(processor.processRequest(policy,
                preflight("/api/ui/review/cases", "http://localhost:5173", "GET", "X-Other"),
                new MockHttpServletResponse())).isFalse();

        // The page's own requests are no cross-origin requests at all.
        var sameOrigin = request("POST", "/api/ui/review/sign-in", "http://localhost");
        assertThat(processor.processRequest(policy, sameOrigin, new MockHttpServletResponse())).isTrue();
    }

    private static Map<String, CorsConfiguration> mappings() {
        CorsConfig config = new CorsConfig();
        ReflectionTestUtils.setField(config, "allowedOrigins", "http://localhost:5173");
        TestCorsRegistry registry = new TestCorsRegistry();
        config.corsConfigurer().addCorsMappings(registry);
        return registry.configurations();
    }

    private static MockHttpServletRequest request(String method, String path, String origin) {
        MockHttpServletRequest request = new MockHttpServletRequest(method, path);
        request.addHeader(HttpHeaders.ORIGIN, origin);
        return request;
    }

    private static MockHttpServletRequest preflight(
            String path,
            String origin,
            String requestedMethod,
            String... requestedHeaders) {
        MockHttpServletRequest request = request("OPTIONS", path, origin);
        request.addHeader(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, requestedMethod);
        if (requestedHeaders.length > 0) {
            request.addHeader(
                    HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS,
                    String.join(", ", requestedHeaders));
        }
        return request;
    }

    private static final class TestCorsRegistry extends CorsRegistry {
        Map<String, CorsConfiguration> configurations() {
            return super.getCorsConfigurations();
        }
    }
}
