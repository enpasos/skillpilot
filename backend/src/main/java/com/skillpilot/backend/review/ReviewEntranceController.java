package com.skillpilot.backend.review;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.goalfeedback.GoalFeedbackPublicProtectionFilter;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.time.Clock;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ui/review")
public class ReviewEntranceController {
    private static final Logger LOG = LoggerFactory.getLogger(ReviewEntranceController.class);
    private static final int MAX_SIGN_IN_BYTES = 4096;
    private record Case(String id, String title, String preparedState, String language, Object recipe,
            Map<String, String> reviewPageDe) {}
    private record SignInResult(String token) {
        @Override public String toString() { return "Review sign-in result"; }
    }
    private final ObjectMapper mapper;
    private final ReviewEntrance entrance;
    private final List<Case> cases;

    @Autowired
    public ReviewEntranceController(ObjectMapper mapper, Environment env) {
        this(mapper, env.getProperty("skillpilot.review.entrances", "[]"),
                env.getProperty("skillpilot.review.signing-key", ""));
    }

    /**
     * The entrance is an optional extra beside the learning service. A broken
     * configuration or case list therefore switches only the entrance off and
     * never keeps the application from starting. The log line is fixed text:
     * neither the configured values nor an exception message reach it.
     */
    ReviewEntranceController(ObjectMapper mapper, String configuredEntrances, String encodedKey) {
        ReviewEntrance configured;
        List<Case> loaded;
        try {
            configured = new ReviewEntrance(mapper, configuredEntrances, encodedKey, Clock.systemUTC());
            loaded = configured.enabled() ? loadCases(mapper) : List.of();
        } catch (IOException | RuntimeException e) {
            LOG.error("The review entrance is switched off: its configuration or its case list is invalid.");
            configured = new ReviewEntrance(mapper, "[]", "", Clock.systemUTC());
            loaded = List.of();
        }
        this.mapper = mapper;
        this.entrance = configured;
        this.cases = loaded;
    }

    ReviewEntranceController(ObjectMapper mapper, ReviewEntrance entrance) throws IOException {
        this.mapper = mapper;
        this.entrance = entrance;
        cases = entrance.enabled() ? loadCases(mapper) : List.of();
    }

    @PostMapping("/sign-in")
    public ResponseEntity<?> signIn(HttpServletRequest request) throws IOException {
        if (!entrance.enabled()) {
            return response(HttpStatus.NOT_FOUND).build();
        }
        long retryAfter = entrance.retryAfter(GoalFeedbackPublicProtectionFilter.rateLimitClient(request));
        if (retryAfter > 0) {
            return response(HttpStatus.TOO_MANY_REQUESTS).header(HttpHeaders.RETRY_AFTER, Long.toString(retryAfter)).build();
        }
        // A cross-site HTML form cannot supply this media type. Neither route uses an ambient cookie.
        String contentType = request.getContentType();
        if (contentType == null
                || !MediaType.APPLICATION_JSON_VALUE.equalsIgnoreCase(contentType.split(";", 2)[0].strip())) {
            return response(HttpStatus.UNSUPPORTED_MEDIA_TYPE).build();
        }
        byte[] body = request.getInputStream().readNBytes(MAX_SIGN_IN_BYTES + 1);
        if (body.length > MAX_SIGN_IN_BYTES) {
            return response(HttpStatus.CONTENT_TOO_LARGE).build();
        }
        try {
            JsonNode fields = mapper.readerFor(JsonNode.class).with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS)
                    .readValue(body);
            if (fields != null && fields.isObject() && fields.size() == 2) {
                String token = entrance.signIn(fields.path("username").textValue(), fields.path("password").textValue());
                if (token != null) {
                    return response(HttpStatus.OK).body(new SignInResult(token));
                }
            }
        } catch (IOException e) {
            // A malformed sign-in body can contain both credentials. Never report parser details.
        }
        return response(HttpStatus.UNAUTHORIZED).build();
    }

    @GetMapping("/cases")
    public ResponseEntity<?> cases(@RequestHeader(name = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        if (!entrance.enabled()) {
            return response(HttpStatus.NOT_FOUND).build();
        }
        String id = entrance.authorizedEntranceId(authorization);
        if (id == null) {
            return response(HttpStatus.UNAUTHORIZED).build();
        }
        return response(HttpStatus.OK).body(Map.of("entranceId", id, "cases", cases));
    }

    private static ResponseEntity.BodyBuilder response(HttpStatus status) {
        return ResponseEntity.status(status).header("X-SkillPilot-Review", "1").cacheControl(CacheControl.noStore());
    }

    private static List<Case> loadCases(ObjectMapper mapper) throws IOException {
        try (var suiteFile = new ClassPathResource("review/review-cases.json").getInputStream();
                var recipesFile = new ClassPathResource("review/review-recipes.json").getInputStream()) {
            var suite = mapper.readTree(suiteFile);
            var recipes = mapper.readTree(recipesFile);
            var result = new ArrayList<Case>();
            for (var entry : suite.required("cases")) {
                if (entry.required("portal").asBoolean() && "positive".equals(entry.required("kind").asText())) {
                    String id = entry.required("id").asText();
                    var recipe = recipes.required(id);
                    var fixture = suite.required("fixtures").required(entry.required("fixture").asText());
                    var german = entry.required("reviewPageDe");
                    result.add(new Case(id, entry.required("title").asText(), preparedState(fixture),
                            recipe.required("language").asText(), mapper.convertValue(recipe, Object.class),
                            Map.of("title", german.required("title").asText(),
                                    "preparedState", german.required("preparedState").asText())));
                }
            }
            return List.copyOf(result);
        }
    }

    private static String preparedState(JsonNode fixture) {
        String text = fixture.required("expectedStart").asText();
        // The page shows up to two sentences from the English fixture, including its original goal titles.
        String[] sentences = text.split("(?<=[.!?])\\s+(?=[A-Z])", 3);
        return sentences.length < 3 ? text : sentences[0] + " " + sentences[1];
    }
}
