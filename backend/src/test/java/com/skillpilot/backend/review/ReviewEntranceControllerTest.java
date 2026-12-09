package com.skillpilot.backend.review;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ReviewEntranceControllerTest {
    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final String CASES = "/api/ui/review/cases";
    private static final String LOGIN = "/api/ui/review/sign-in";
    private static final Pbkdf2PasswordEncoder PASSWORDS = Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    private final String signingKey = randomKey();
    private final String username = UUID.randomUUID().toString();
    private final String password = UUID.randomUUID().toString();
    private final Clock now = Clock.fixed(Clock.systemUTC().instant(), java.time.ZoneOffset.UTC);

    @Test
    void offByDefaultWithRecognizableResponseAndWithoutReadingCredentials() throws Exception {
        var mvc = mvc(new ReviewEntrance(MAPPER, "[]", "", now));
        mvc.perform(get(CASES)).andExpect(status().isNotFound())
                .andExpect(header().string("X-SkillPilot-Review", "1")).andExpect(header().string("Cache-Control", "no-store"));
        mvc.perform(post(LOGIN).content("malformed")).andExpect(status().isNotFound());
    }

    @Test
    void validSignInReadsOnlyTheFivePortalRecipesAndNeverIssuesACookie() throws Exception {
        var mvc = mvc(configured(now, List.of(credential("openai", username, password))));
        mvc.perform(get(CASES)).andExpect(status().isUnauthorized()).andExpect(header().string("X-SkillPilot-Review", "1"));
        String bearer = signIn(mvc, username, password);
        mvc.perform(get(CASES).header(HttpHeaders.AUTHORIZATION, bearer))
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))
                .andExpect(header().string("X-SkillPilot-Review", "1"))
                .andExpect(jsonPath("$.entranceId").value("openai"))
                .andExpect(jsonPath("$.cases.length()").value(5))
                .andExpect(jsonPath("$.cases[*].id", org.hamcrest.Matchers.contains("P1", "P2", "P3", "P4", "P5")))
                .andExpect(jsonPath("$.cases[0].language").value("en"))
                .andExpect(jsonPath("$.cases[4].language").value("de"))
                .andExpect(jsonPath("$.cases[0].preparedState").isNotEmpty())
                .andExpect(jsonPath("$.cases[0].reviewPageDe.title").isNotEmpty())
                .andExpect(jsonPath("$.cases[4].reviewPageDe.preparedState").isNotEmpty())
                .andExpect(jsonPath("$.cases[0].recipe.curriculumId").isString());
        mvc.perform(get(CASES).header(HttpHeaders.AUTHORIZATION, bearer + "x")).andExpect(status().isUnauthorized());
        mvc.perform(get(CASES).param("token", bearer.substring(7))).andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPasswordAndUnknownUsernameGiveTheSameRefusal() throws Exception {
        var mvc = mvc(configured(now, List.of(credential("openai", username, password))));
        var wrong = login(mvc, username, UUID.randomUUID().toString());
        var unknown = login(mvc, UUID.randomUUID().toString(), password);
        assertThat(wrong.getStatus()).isEqualTo(401);
        assertThat(unknown.getStatus()).isEqualTo(wrong.getStatus());
        assertThat(unknown.getContentAsString()).isEqualTo(wrong.getContentAsString());
        assertThat(unknown.getHeaderNames()).containsExactlyInAnyOrderElementsOf(wrong.getHeaderNames());
        mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .param("username", username).param("password", password)).andExpect(status().isUnsupportedMediaType());
        mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON).content("a".repeat(4097)))
                .andExpect(status().is(413));
    }

    @Test
    void tokenSurvivesRestartButExpiresOrLosesItsOwnEntrance() throws Exception {
        var openai = credential("openai", username, password);
        String secondUsername = UUID.randomUUID().toString();
        String secondPassword = UUID.randomUUID().toString();
        var second = credential("another", secondUsername, secondPassword);
        var both = List.of(openai, second);
        var mvc = mvc(configured(now, both));
        String firstToken = signIn(mvc, username, password);
        String secondToken = signIn(mvc, secondUsername, secondPassword);
        assertThat(configured(Clock.offset(now, Duration.ofHours(8).minusSeconds(1)), both)
                .authorizedEntranceId(firstToken)).isEqualTo("openai");
        var expired = mvc(configured(Clock.offset(now, Duration.ofHours(8)), both));
        expired.perform(get(CASES).header(HttpHeaders.AUTHORIZATION, firstToken)).andExpect(status().isUnauthorized());
        var removed = mvc(configured(now, List.of(second)));
        removed.perform(get(CASES).header(HttpHeaders.AUTHORIZATION, firstToken)).andExpect(status().isUnauthorized());
        removed.perform(get(CASES).header(HttpHeaders.AUTHORIZATION, secondToken)).andExpect(status().isOk());
        var rotated = configured(now, List.of(credential("openai", username, UUID.randomUUID().toString()), second));
        assertThat(rotated.authorizedEntranceId(firstToken)).isNull();
        assertThat(rotated.authorizedEntranceId(secondToken)).isEqualTo("another");
        assertThat(configured(now, both).authorizedEntranceId(firstToken.replace(".openai.", ".another."))).isNull();
    }

    @Test
    void boundsAttemptsPerAddressAndOverallBeforePasswordChecks() throws Exception {
        var entrance = configured(now, List.of(credential("openai", username, password)));
        var mvc = mvc(entrance);
        for (int attempt = 0; attempt < ReviewEntrance.CLIENT_LIMIT; attempt++) {
            mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isUnauthorized());
        }
        mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().string(HttpHeaders.RETRY_AFTER, Long.toString(ReviewEntrance.ATTEMPT_WINDOW.toSeconds())));
        for (int client = ReviewEntrance.CLIENT_LIMIT; client < ReviewEntrance.OVERALL_LIMIT; client++) {
            assertThat(entrance.retryAfter("192.0.2." + client)).isZero();
        }
        mvc.perform(post(LOGIN).with(request -> { request.setRemoteAddr("198.51.100.1"); return request; })
                .contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isTooManyRequests());
    }

    @Test
    void incompleteOrDuplicateConfigurationCannotEnableAnEntrance() throws Exception {
        var entry = credential("openai", username, password);
        String config = MAPPER.writeValueAsString(List.of(entry));
        assertThatThrownBy(() -> new ReviewEntrance(MAPPER, config, "", now)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> configured(now, List.of(entry, entry))).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new ReviewEntrance(MAPPER, password, signingKey, now))
                .hasMessage("Invalid SkillPilot review entrance configuration.").hasNoCause();
    }

    @Test
    void brokenConfigurationSwitchesOnlyTheEntranceOffAndTheApplicationStillStarts() throws Exception {
        String valid = MAPPER.writeValueAsString(List.of(credential("openai", username, password)));
        for (String[] broken : new String[][] {
                {"not json", signingKey}, {valid, ""}, {valid, "not base64"}, {"[{\"id\":\"openai\"}]", signingKey}}) {
            var mvc = MockMvcBuilders.standaloneSetup(new ReviewEntranceController(MAPPER, broken[0], broken[1])).build();
            mvc.perform(get(CASES)).andExpect(status().isNotFound()).andExpect(header().string("X-SkillPilot-Review", "1"));
            assertThat(login(mvc, username, password).getStatus()).isEqualTo(404);
        }
        var working = MockMvcBuilders.standaloneSetup(new ReviewEntranceController(MAPPER, valid, signingKey)).build();
        working.perform(get(CASES).header(HttpHeaders.AUTHORIZATION, signIn(working, username, password)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.cases.length()").value(5));
    }

    private ReviewEntrance configured(Clock clock, List<ReviewEntrance.Entrance> entries) throws Exception {
        return new ReviewEntrance(MAPPER, MAPPER.writeValueAsString(entries), signingKey, clock);
    }

    private static MockMvc mvc(ReviewEntrance entrance) throws Exception {
        return MockMvcBuilders.standaloneSetup(new ReviewEntranceController(MAPPER, entrance)).build();
    }

    private static MockHttpServletResponse login(MockMvc mvc, String username, String password) throws Exception {
        return mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON)
                .content(MAPPER.writeValueAsBytes(Map.of("username", username, "password", password))))
                .andReturn().getResponse();
    }

    private static String signIn(MockMvc mvc, String username, String password) throws Exception {
        var result = login(mvc, username, password);
        assertThat(result.getStatus()).isEqualTo(200);
        assertThat(result.getCookies()).isEmpty();
        assertThat(result.getHeader(HttpHeaders.CACHE_CONTROL)).isEqualTo("no-store");
        return "Bearer " + MAPPER.readTree(result.getContentAsByteArray()).required("token").asText();
    }

    private static ReviewEntrance.Entrance credential(String id, String username, String password) {
        return new ReviewEntrance.Entrance(id, username, PASSWORDS.encode(password));
    }

    private static String randomKey() {
        byte[] key = new byte[32];
        new SecureRandom().nextBytes(key);
        return Base64.getEncoder().encodeToString(key);
    }
}
