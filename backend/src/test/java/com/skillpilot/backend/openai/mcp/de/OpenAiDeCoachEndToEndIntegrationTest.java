package com.skillpilot.backend.openai.mcp.de;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.api.OrientationOutlook;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.completion.CompletionProfileCatalog;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.openai.de.oauth.OpenAiDeOAuthConfiguration;
import com.skillpilot.backend.openai.de.oauth.OpenAiDeSecureOAuthTestServer;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1ContractMetadata;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpContractAdapter;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.OpenAiDeBindingGrantRepository;
import com.skillpilot.backend.repository.OpenAiDeConnectionRepository;
import com.skillpilot.backend.repository.OpenAiDeIdempotencyRecordRepository;
import com.skillpilot.backend.repository.OpenAiDeLearningSessionRepository;
import com.skillpilot.backend.repository.OpenAiDePendingLaunchRepository;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpSessionCoordinator;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1SessionMetadata;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1SessionStateException;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.LearnerLearningPlanService;
import com.skillpilot.backend.service.CompositionViewService;
import io.modelcontextprotocol.json.schema.jackson3.DefaultJsonSchemaValidator;
import io.modelcontextprotocol.spec.McpSchema;
import java.io.IOException;
import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Base64;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpHeaders;
import org.springframework.jdbc.core.JdbcOperations;
import org.springframework.security.oauth2.server.authorization.OAuth2Authorization;
import org.springframework.security.oauth2.server.authorization.OAuth2AuthorizationService;
import org.springframework.security.oauth2.server.authorization.OAuth2TokenType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Vertical release gate for the OpenAI Coach V1.
 *
 * <p>The test starts the real application with H2 and drives the independent public learning-session,
 * app-only OAuth and MCP HTTP boundaries. Identity mapping, learner workflow services and repositories
 * are deliberately not mocked.</p>
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:openai-de-coach-e2e;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
        "spring.jpa.hibernate.ddl-auto=none",
        "spring.liquibase.enabled=true",
        "spring.security.oauth2.client.registration.github.client-id=e2e-test-client",
        "spring.security.oauth2.client.registration.github.client-secret=e2e-test-secret",
        "skillpilot.public-base-url=https://skillpilot.test",
        "skillpilot.security.signing-secret=7Vh2Kp9Qw4Rx8Mz3Tn6Yc1Fd5Js0LaEuBiOg",
        "skillpilot.claude.enabled=false",
        "skillpilot.openai.coach.v1.enabled=true",
        "skillpilot.openai.coach.v1.server-build=test-build",
        "skillpilot.openai.coach.v1.writes-enabled=true",
        "skillpilot.openai.coach.v1.oauth.enabled=true",
        "skillpilot.openai.coach.v1.oauth.native-cimd.enabled=true",
        "skillpilot.openai.coach.v1.mcp.enabled=true",
        // Both long parameterized flows use the same loopback rate-limit bucket.
        "skillpilot.openai.coach.v1.rate-limit.mcp-requests=300",
        "skillpilot.openai.coach.v1.mcp-url=https://mcp-openai.skillpilot.com/mcp",
        "skillpilot.openai.coach.v1.oauth-resource=https://mcp-openai.skillpilot.com/mcp",
        "skillpilot.openai.coach.v1.oauth.client-id=chatgpt-e2e-client",
        "skillpilot.openai.coach.v1.oauth.redirect-uris=https://chatgpt.com/connector/oauth/e2e-callback",
        "skillpilot.openai.coach.v1.oauth.protected-resource-metadata=https://mcp-openai.skillpilot.com/.well-known/oauth-protected-resource/mcp"
})
class OpenAiDeCoachEndToEndIntegrationTest {

    private static final String PERMANENT_SKILLPILOT_ID = "9aa02f4b-06fd-4d6b-a548-3ac71fa263d9";
    private static final String CURRICULUM_ID = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATHEMATICS_CURRICULUM_ID = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS_CURRICULUM_ID = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String PHYSICS_ORIENTATION_ID = "5c44b9ba-9b05-4774-95d5-073230d3fc4f";
    private static final String MOMENTUM_ID = "53afbda1-5776-502b-8867-471975d7b766";
    // Since the pilot integration of 1 Dec 2026 (#305) E.2 and its child "momentum and collisions" open
    // with their own openings before the momentum goal.
    private static final String E2_OPENING_ID = "4efac441-84c2-5f00-8662-b60e187782c1";
    private static final String MOMENTUM_OPENING_ID = "0df4a2dd-31e9-5e37-8c0b-989ba27ef12b";
    private static final String CANONICAL_MATHEMATICS_ROOT_FOCUS_ID =
            "c01b1ce9-a667-4a46-b251-ec33ae602b15";
    private static final String E_ONE_FOCUS_ID =
            "composition:de-he-gym-sekii-math-lk:structure:he-upper-0-e-1";
    private static final String E_PHASE_SCOPE_ID =
            "composition:de-he-gym-sekii-math-lk:structure:e-phase";
    private static final String HESSEN_SEKII_MATH_LK_SCOPE_ID =
            "composition:de-he-gym-sekii-math-lk:structure:sek2-lk";
    private static final String FUNCTIONS_FLASHCARDS_ID =
            "77259806-add7-5fcb-b89c-376e1b0c88d6";
    private static final String CLIENT_ID = OpenAiDeSecureOAuthTestServer.confidentialClientId();
    private static final String CALLBACK = "https://chatgpt.com/connector/oauth/e2e-callback";
    private static final String VERIFIER = "openai-de-e2e-pkce-verifier-with-more-than-forty-three-characters";
    private static final Set<String> MUTATING_TOOLS = Set.of(
            OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE,
            OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN,
            OpenAiDeV1McpContractAdapter.SET_SCOPE,
            OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
            OpenAiDeV1McpContractAdapter.SET_MASTERY,
            OpenAiDeV1McpContractAdapter.REVIEW_MEMORY_PRACTICE_CARD);

    @LocalServerPort
    private int port;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LearnerRepository learnerRepository;

    @Autowired
    private OpenAiDeBindingGrantRepository bindingGrantRepository;

    @Autowired
    private OpenAiDeConnectionRepository connectionRepository;

    @Autowired
    private OpenAiDeLearningSessionRepository learningSessionRepository;

    @Autowired
    private OpenAiDeIdempotencyRecordRepository idempotencyRecordRepository;

    @Autowired
    private OpenAiDePendingLaunchRepository pendingLaunchRepository;

    @Autowired
    private OpenAiDeV1McpSessionCoordinator sessionCoordinator;

    @Autowired
    private LearnerService learnerService;

    @Autowired
    private CompletionProfileCatalog completionProfiles;

    @Autowired
    private LearnerLearningPlanService learningPlanService;

    @Autowired
    private LandscapeService landscapeService;

    @Autowired
    private CompositionViewService compositionViewService;

    @Autowired
    @Qualifier("openAiDeAuthorizationService")
    private OAuth2AuthorizationService authorizationService;

    @Autowired
    private JdbcOperations jdbcOperations;

    @Autowired
    private com.skillpilot.backend.repository.MasteryRepository masteryRepository;

    @Autowired
    private com.skillpilot.backend.service.DeckResourceService deckResourceService;

    @org.springframework.test.context.bean.override.mockito.MockitoBean
    private com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeCimdValidator nativeCimd;

    private HttpClient browser;
    private final Map<String, Long> observedSessionVersions = new HashMap<>();
    private final Map<String, Map<String, Object>> installedOutputSchemas = new HashMap<>();
    private final DefaultJsonSchemaValidator schemaValidator = new DefaultJsonSchemaValidator();
    private String installedFingerprint;

    @DynamicPropertySource
    static void secureOpenAiDeProperties(DynamicPropertyRegistry registry) {
        OpenAiDeSecureOAuthTestServer.registerConfidentialSecureProperties(registry);
    }

    @BeforeEach
    void setUp() throws IOException {
        JsonNode installedContract = objectMapper.readTree(Path.of(
                "../contracts/drafts/openai/skillpilot-coach/1.2.2-SNAPSHOT/contract/contract.json").toFile());
        installedFingerprint = installedContract.required("contractSha256").asText();
        for (JsonNode tool : installedContract.required("tools")) {
            installedOutputSchemas.put(tool.required("name").asText(),
                    objectMapper.convertValue(tool.required("outputSchema"), new TypeReference<>() {}));
        }
        observedSessionVersions.clear();
        String nativeId = com.skillpilot.backend.openai.de.OpenAiDeProperties.OAuth.NativeCimd.CLIENT_ID;
        String nativeRedirect = com.skillpilot.backend.openai.de.OpenAiDeProperties.OAuth.NativeCimd.REDIRECT_URI;
        org.mockito.Mockito.when(nativeCimd.clientId()).thenReturn(nativeId);
        org.mockito.Mockito.when(nativeCimd.redirectUri()).thenReturn(nativeRedirect);
        var structural = new com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeCimdValidator(nativeId, objectMapper,
                uri -> { throw new java.io.IOException("Network disabled in E2E fixture"); });
        org.mockito.Mockito.when(nativeCimd.validRedirect(org.mockito.ArgumentMatchers.anyString()))
                .thenAnswer(call -> structural.validRedirect(call.getArgument(0)));
        jdbcOperations.update("DELETE FROM openai_native_refresh_history");
        jdbcOperations.update("DELETE FROM openai_native_refresh_family");
        // Each provider-profile invocation starts with the same due Recall deck.
        jdbcOperations.update("DELETE FROM learner_client_state WHERE skillpilot_id = ?", PERMANENT_SKILLPILOT_ID);
        jdbcOperations.update("DELETE FROM learner_card_state WHERE skillpilot_id = ?", PERMANENT_SKILLPILOT_ID);
        jdbcOperations.update("DELETE FROM oauth2_authorization_consent");
        jdbcOperations.update("DELETE FROM oauth2_authorization");
        pendingLaunchRepository.deleteAllInBatch();
        bindingGrantRepository.deleteAllInBatch();
        idempotencyRecordRepository.deleteAllInBatch();
        learningSessionRepository.deleteAllInBatch();
        connectionRepository.deleteAllInBatch();
        jdbcOperations.update(
                "DELETE FROM planned_goal WHERE skillpilot_id = ?",
                PERMANENT_SKILLPILOT_ID);
        jdbcOperations.update(
                "DELETE FROM mastery WHERE skillpilot_id = ?",
                PERMANENT_SKILLPILOT_ID);
        jdbcOperations.update("DELETE FROM verified_exam_pass WHERE learner_id = ?", PERMANENT_SKILLPILOT_ID);
        Learner learner = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseGet(() -> {
            Learner created = new Learner();
            created.setSkillpilotId(PERMANENT_SKILLPILOT_ID);
            return created;
        });
        learner.setSelectedCurriculum(CURRICULUM_ID);
        learner.setPersonalCurriculum(configuredPersonalCurriculum());
        learner.setActiveGoalId(null);
        learner.setCompletionWorkflow(null);
        learner.setLearningStrategy("RANDOM");
        learner.setAutoPilot(false);
        learner.setFollowLearningPlans(false);
        learner.setStrictMode(false);
        learner.setShowGoalVisualizationsInChat(true);
        learner.setCoachStateRevision(0L);
        learnerRepository.saveAndFlush(learner);

        CookieManager cookies = new CookieManager(null, CookiePolicy.ACCEPT_ALL);
        browser = HttpClient.newBuilder()
                .cookieHandler(cookies)
                .followRedirects(HttpClient.Redirect.NEVER)
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    @Test
    void canonicalRevisionCoversTwoSessionsWebWritesIdempotencyAndRollback() throws Exception {
        String launchPath = "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID)
                + "/openai/v1/launch";
        String firstSessionId = objectMapper.readTree(postJson(
                        launchPath,
                        "{\"communicationLocale\":\"de\",\"client\":\"revision-a\","
                                + "\"providerEligibilityConfirmed\":true}",
                        Map.of()).body())
                .path("learningSessionId")
                .asText();
        String secondSessionId = objectMapper.readTree(postJson(
                        launchPath,
                        "{\"communicationLocale\":\"de\",\"client\":\"revision-b\","
                                + "\"providerEligibilityConfirmed\":true}",
                        Map.of()).body())
                .path("learningSessionId")
                .asText();
        assertThat(firstSessionId).isNotBlank().isNotEqualTo(secondSessionId);
        long baseRevision = learnerRepository.findById(PERMANENT_SKILLPILOT_ID)
                .orElseThrow()
                .getCoachStateRevision();

        String replayRequestId = UUID.randomUUID().toString();
        Map<String, Object> firstArguments = Map.of(
                "learningStrategy", "SEQUENTIAL",
                "expectedStateVersion", baseRevision,
                "clientRequestId", replayRequestId);
        AtomicInteger operationCalls = new AtomicInteger();

        McpSchema.CallToolResult first = sessionCoordinator.write(
                firstSessionId,
                "set_preferences_test",
                baseRevision,
                replayRequestId,
                firstArguments,
                metadata -> {
                    operationCalls.incrementAndGet();
                    learnerService.setPreferences(
                            PERMANENT_SKILLPILOT_ID,
                            "SEQUENTIAL",
                            null,
                            null);
                    return successfulCoordinatorResult(metadata);
                });
        McpSchema.CallToolResult exactReplay = sessionCoordinator.write(
                firstSessionId,
                "set_preferences_test",
                baseRevision,
                replayRequestId,
                firstArguments,
                metadata -> {
                    operationCalls.incrementAndGet();
                    throw new AssertionError("An exact retry must not execute its operation again.");
                });

        assertThat(operationCalls).hasValue(1);
        assertThat(first.structuredContent().toString())
                .contains("stateVersion=" + (baseRevision + 1L));
        assertThat(exactReplay.structuredContent().toString())
                .contains("stateVersion=" + (baseRevision + 1L));
        assertThat(learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow()
                .getCoachStateRevision()).isEqualTo(baseRevision + 1L);

        assertThatThrownBy(() -> sessionCoordinator.write(
                        secondSessionId,
                        "set_preferences_test",
                        baseRevision,
                        UUID.randomUUID().toString(),
                        Map.of("learningStrategy", "RANDOM"),
                        this::successfulCoordinatorResult))
                .isInstanceOfSatisfying(
                        OpenAiDeV1SessionStateException.class,
                        exception -> assertThat(exception.code())
                                .isEqualTo(OpenAiDeV1SessionStateException.Code.STATE_VERSION_CONFLICT));

        assertThatThrownBy(() -> sessionCoordinator.write(
                        firstSessionId,
                        "set_preferences_test",
                        baseRevision + 1L,
                        replayRequestId,
                        Map.of("learningStrategy", "RANDOM"),
                        this::successfulCoordinatorResult))
                .isInstanceOfSatisfying(
                        OpenAiDeV1SessionStateException.class,
                        exception -> assertThat(exception.code())
                                .isEqualTo(OpenAiDeV1SessionStateException.Code.IDEMPOTENCY_KEY_REUSED));
        assertThat(learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow()
                .getCoachStateRevision()).isEqualTo(baseRevision + 1L);

        HttpResponse<String> webWrite = putJson(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/preferences",
                "{\"strictMode\":true,\"showGoalVisualizationsInChat\":false}");
        assertThat(webWrite.statusCode()).withFailMessage(webWrite.body()).isEqualTo(200);
        Learner afterWebWrite =
                learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();
        assertThat(afterWebWrite.getStrictMode()).isTrue();
        assertThat(afterWebWrite.getShowGoalVisualizationsInChat()).isFalse();
        assertThat(afterWebWrite.getCoachStateRevision()).isEqualTo(baseRevision + 2L);
        HttpResponse<String> webRead = get(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID));
        assertThat(webRead.statusCode()).withFailMessage(webRead.body()).isEqualTo(200);
        assertThat(objectMapper.readTree(webRead.body())
                .path("showGoalVisualizationsInChat")
                .asBoolean()).isFalse();

        assertThatThrownBy(() -> sessionCoordinator.write(
                        firstSessionId,
                        "set_preferences_test",
                        baseRevision + 1L,
                        UUID.randomUUID().toString(),
                        Map.of("autoPilot", true),
                        this::successfulCoordinatorResult))
                .isInstanceOfSatisfying(
                        OpenAiDeV1SessionStateException.class,
                        exception -> assertThat(exception.code())
                                .isEqualTo(OpenAiDeV1SessionStateException.Code.STATE_VERSION_CONFLICT));

        long idempotencyRecordsBeforeRollback = idempotencyRecordRepository.count();
        String failedRequestId = UUID.randomUUID().toString();
        assertThatThrownBy(() -> sessionCoordinator.write(
                        firstSessionId,
                        "set_preferences_test",
                        baseRevision + 2L,
                        failedRequestId,
                        Map.of("autoPilot", true),
                        metadata -> {
                            learnerService.setPreferences(
                                    PERMANENT_SKILLPILOT_ID,
                                    null,
                                    true,
                                    null);
                            return McpSchema.CallToolResult.builder()
                                    .isError(true)
                                    .addTextContent("not confirmed")
                                    .structuredContent(Map.of("status", "conflict"))
                                    .build();
                        }))
                .isInstanceOfSatisfying(
                        OpenAiDeV1SessionStateException.class,
                        exception -> assertThat(exception.code())
                                .isEqualTo(OpenAiDeV1SessionStateException.Code.STATE_VERSION_CONFLICT));

        Learner afterRollback =
                learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();
        assertThat(afterRollback.getLearningStrategy()).isEqualTo("SEQUENTIAL");
        assertThat(afterRollback.getStrictMode()).isTrue();
        assertThat(afterRollback.getAutoPilot()).isFalse();
        assertThat(afterRollback.getCoachStateRevision()).isEqualTo(baseRevision + 2L);
        assertThat(idempotencyRecordRepository.count()).isEqualTo(idempotencyRecordsBeforeRollback);
    }

    @Test
    void providerEligibilityIsRequiredAtLaunchBeforePersistence() throws Exception {
        String path = "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID)
                + "/openai/v1/launch";

        HttpResponse<String> missing = postJson(path, "{\"communicationLocale\":\"de\"}", Map.of());
        HttpResponse<String> rejected = postJson(
                path,
                "{\"communicationLocale\":\"de\",\"providerEligibilityConfirmed\":false}",
                Map.of());
        HttpResponse<String> nullRequest = postJson(path, "", Map.of());

        assertThat(missing.statusCode()).withFailMessage(missing.body()).isEqualTo(403);
        assertThat(rejected.statusCode()).withFailMessage(rejected.body()).isEqualTo(403);
        assertThat(nullRequest.statusCode()).withFailMessage(nullRequest.body()).isEqualTo(403);
        assertThat(bindingGrantRepository.count()).isZero();
        assertThat(connectionRepository.count()).isZero();
        assertThat(pendingLaunchRepository.count()).isZero();
        assertThat(learningSessionRepository.count()).isZero();

        HttpResponse<String> accepted = postJson(
                path,
                "{\"communicationLocale\":\"de\",\"providerEligibilityConfirmed\":true}",
                Map.of());

        assertThat(accepted.statusCode()).withFailMessage(accepted.body()).isEqualTo(200);
        assertThat(learningSessionRepository.count()).isEqualTo(1);
        assertThat(bindingGrantRepository.count()).isZero();
        assertThat(connectionRepository.count()).isZero();
        assertThat(pendingLaunchRepository.count()).isZero();
    }

    @Test
    void firstPartyLaunchFailsClosedUntilTheWebGuiLevelTwoConfigurationIsComplete() throws Exception {
        String path = "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID)
                + "/openai/v1/launch";
        String launch = """
                {"communicationLocale":"de","providerEligibilityConfirmed":true}
                """;
        Learner learner = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();

        learner.setSelectedCurriculum(null);
        learner.setPersonalCurriculum(null);
        learnerRepository.saveAndFlush(learner);
        HttpResponse<String> missingCurriculum = postJson(path, launch, Map.of());
        assertThat(missingCurriculum.statusCode())
                .withFailMessage(missingCurriculum.body())
                .isEqualTo(409);
        assertThat(learningSessionRepository.count()).isZero();

        learner.setSelectedCurriculum(CURRICULUM_ID);
        learner.setPersonalCurriculum(null);
        learnerRepository.saveAndFlush(learner);
        HttpResponse<String> selectionPlan = postJson(path, launch, Map.of());
        assertThat(selectionPlan.statusCode())
                .withFailMessage(selectionPlan.body())
                .isEqualTo(409);
        assertThat(learningSessionRepository.count()).isZero();

        learner.setPersonalCurriculum("{not-valid-json");
        learnerRepository.saveAndFlush(learner);
        HttpResponse<String> invalidPlan = postJson(path, launch, Map.of());
        assertThat(invalidPlan.statusCode())
                .withFailMessage(invalidPlan.body())
                .isEqualTo(409);
        assertThat(learningSessionRepository.count()).isZero();
    }

    @Test
    void everyLaunchCreatesAFreshIndependentTwentyFourHourLearningSession() throws Exception {
        String path = "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID)
                + "/openai/v1/launch";

        HttpResponse<String> first = postJson(
                path,
                "{\"communicationLocale\":\"de\",\"client\":\"first\",\"providerEligibilityConfirmed\":true}",
                Map.of());
        HttpResponse<String> second = postJson(
                path,
                "{\"communicationLocale\":\"de\",\"client\":\"second\",\"providerEligibilityConfirmed\":true}",
                Map.of());

        assertThat(first.statusCode()).withFailMessage(first.body()).isEqualTo(200);
        assertThat(second.statusCode()).withFailMessage(second.body()).isEqualTo(200);
        JsonNode firstBody = objectMapper.readTree(first.body());
        JsonNode secondBody = objectMapper.readTree(second.body());
        String firstSessionId = firstBody.path("learningSessionId").asText();
        String secondSessionId = secondBody.path("learningSessionId").asText();
        assertThat(firstSessionId).startsWith("sps_").hasSize(47);
        assertThat(secondSessionId)
                .startsWith("sps_")
                .hasSize(47)
                .isNotEqualTo(firstSessionId);
        assertThat(firstBody.path("prompt").asText()).contains(firstSessionId);
        assertThat(secondBody.path("prompt").asText()).contains(secondSessionId);
        assertThat(learningSessionRepository.findAll())
                .hasSize(2)
                .allSatisfy(session -> {
                    assertThat(session.getStartedAt()).isBeforeOrEqualTo(session.getExpiresAt());
                    assertThat(Duration.between(session.getStartedAt(), session.getExpiresAt()))
                            .isEqualTo(Duration.ofHours(24));
                });
        assertThat(bindingGrantRepository.count()).isZero();
        assertThat(connectionRepository.count()).isZero();
        assertThat(pendingLaunchRepository.count()).isZero();
    }

    @Test
    void removedMcpRoutesReturnNotFoundInTheFullProviderRuntime() throws Exception {
        for (String path : List.of(
                "/api/openai/v1/mcp",
                "/api/openai/v1/v1/mcp",
                OpenAiDeV1ContractMetadata.PUBLIC_MCP_PATH)) {
            HttpResponse<String> response = get(path);
            assertThat(response.statusCode()).as(path).isEqualTo(404);
        }
    }

    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.ValueSource(booleans = {false, true})
    void appOnlyOAuthAndExplicitLearningSessionPersistLearnerStateWithoutExposingPermanentId(boolean nativeClient)
            throws Exception {
        String activeClientId = nativeClient ? com.skillpilot.backend.openai.de.OpenAiDeProperties.OAuth.NativeCimd.CLIENT_ID : CLIENT_ID;
        String activeCallback = nativeClient ? "http://127.0.0.1:49173/callback/7yTcOAOqrumX" : CALLBACK;
        assertLegacyStateIsEmpty();

        JsonNode tokens = authorizeReviewClient(nativeClient, activeClientId, activeCallback);
        String accessToken = tokens.path("access_token").asText();
        String refreshToken = tokens.path("refresh_token").asText();
        assertThat(accessToken).isNotBlank();
        assertThat(refreshToken).isNotBlank();

        OAuth2Authorization authorization = authorizationService.findByToken(
                accessToken,
                OAuth2TokenType.ACCESS_TOKEN);
        assertThat(authorization).isNotNull();
        String applicationSubject = authorization.getPrincipalName();
        assertThat(applicationSubject)
                .startsWith("spoa_")
                .doesNotContain(PERMANENT_SKILLPILOT_ID)
                .isNotEqualTo(PERMANENT_SKILLPILOT_ID);
        assertThat(authorization.getPrincipalName())
                .isEqualTo(applicationSubject);
        assertLegacyStateIsEmpty();

        HttpResponse<String> modernDiscovery = postModernMcp(accessToken, """
                {"jsonrpc":"2.0","id":"discover-1","method":"server/discover","params":{
                  "_meta":{
                    "io.modelcontextprotocol/protocolVersion":"2026-07-28",
                    "io.modelcontextprotocol/clientInfo":{"name":"chatgpt-e2e","version":"1.0"},
                    "io.modelcontextprotocol/clientCapabilities":{}}}}
                """);
        assertThat(modernDiscovery.statusCode()).withFailMessage(modernDiscovery.body()).isEqualTo(400);
        assertThat(modernDiscovery.body()).isEmpty();

        HttpResponse<String> tools = postMcp(accessToken, """
                {"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
                """);
        assertMcpPayloadDoesNotExposeIdentity(tools, applicationSubject);
        assertCandidateToolContract(accessToken, tools);
        assertThat(toolNames(tools))
                .hasSize(16)
                .contains(
                        OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE,
                        OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT,
                        OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN,
                        OpenAiDeV1McpContractAdapter.SWITCH_LEARNING_PLAN_SUBJECT,
                        OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                        OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION,
                        OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE,
                        OpenAiDeV1McpContractAdapter.START_RECALL,
                        OpenAiDeV1McpContractAdapter.GET_RECALL_ANSWERS,
                        OpenAiDeV1McpContractAdapter.RECORD_RECALL_RESULTS)
                .doesNotContain(
                        "open_skillpilot_start",
                        "issue_skillpilot_start_capability",
                        "set_skillpilot_curriculum",
                        "set_skillpilot_personalization",
                        "get_skillpilot_verified_recall_answer",
                        "record_skillpilot_verified_recall_result");
        JsonNode recallStartProperties = toolDescriptor(
                        tools,
                        OpenAiDeV1McpContractAdapter.START_RECALL)
                .path("inputSchema")
                .path("properties");
        assertThat(recallStartProperties.size()).isEqualTo(3);
        for (String input : List.of(OpenAiDeV1McpContractAdapter.LEARNING_SESSION_ID, "practiceScopeId",
                OpenAiDeV1McpContractAdapter.EXPECTED_STATE_VERSION)) {
            assertThat(recallStartProperties.has(input)).as(input).isTrue();
        }
        JsonNode recallAnswersProperties = toolDescriptor(
                        tools,
                        OpenAiDeV1McpContractAdapter.GET_RECALL_ANSWERS)
                .path("inputSchema")
                .path("properties");
        assertThat(recallAnswersProperties.size()).isEqualTo(2);
        assertThat(recallAnswersProperties.has("batchCapability")).isTrue();
        assertThat(recallAnswersProperties.has(OpenAiDeV1McpContractAdapter.LEARNING_SESSION_ID)).isTrue();
        JsonNode recallResultsProperties = toolDescriptor(
                        tools,
                        OpenAiDeV1McpContractAdapter.RECORD_RECALL_RESULTS)
                .path("inputSchema")
                .path("properties");
        assertThat(recallResultsProperties.size()).isEqualTo(3);
        assertThat(recallResultsProperties.has("gradingCapability")).isTrue();
        assertThat(recallResultsProperties.has("assessments")).isTrue();
        assertThat(recallResultsProperties.has(OpenAiDeV1McpContractAdapter.LEARNING_SESSION_ID)).isTrue();
        assertThat(recallResultsProperties.has("goalId")).isFalse();
        assertThat(recallResultsProperties.has("cardId")).isFalse();
        assertThat(recallResultsProperties.has(OpenAiDeV1McpContractAdapter.EXPECTED_STATE_VERSION)).isFalse();
        assertThat(recallResultsProperties.has(OpenAiDeV1McpContractAdapter.CLIENT_REQUEST_ID)).isFalse();
        JsonNode bootstrapTool = toolDescriptor(tools, OpenAiDeV1McpContractAdapter.GET_CONTEXT);
        assertThat(bootstrapTool.path("title").asText())
                .isEqualTo("Start or continue the SkillPilot learning coach");
        assertThat(bootstrapTool.path("description").asText())
                .contains("learning context", "learningSessionId", "one hour");
        JsonNode bootstrapInputSchema = bootstrapTool.path("inputSchema");
        assertThat(bootstrapInputSchema
                        .path("properties")
                        .path(OpenAiDeV1McpContractAdapter.LEARNING_SESSION_ID)
                        .path("type")
                        .asText())
                .isEqualTo("string");
        assertThat(bootstrapInputSchema.path("required").valueStream()
                        .map(JsonNode::asText)
                        .toList())
                .contains(OpenAiDeV1McpContractAdapter.LEARNING_SESSION_ID);
        assertThat(bootstrapTool.path("annotations").path("readOnlyHint").asBoolean()).isTrue();

        JsonNode visualizationTool =
                toolDescriptor(tools, OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION);
        assertThat(visualizationTool.path("_meta").path("ui").path("resourceUri").asText())
                .isEqualTo(OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_RESOURCE_URI);
        assertThat(visualizationTool.path("_meta").path("openai/outputTemplate").asText())
                .isEqualTo(OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_RESOURCE_URI);

        JsonNode memoryPracticeTool =
                toolDescriptor(tools, OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE);
        assertThat(memoryPracticeTool.path("_meta").path("ui").path("resourceUri").asText())
                .isEqualTo(OpenAiDeV1ContractMetadata.MEMORY_CARD_PRACTICE_RESOURCE_URI);
        assertThat(memoryPracticeTool.path("_meta").path("openai/outputTemplate").asText())
                .isEqualTo(OpenAiDeV1ContractMetadata.MEMORY_CARD_PRACTICE_RESOURCE_URI);
        assertThat(memoryPracticeTool.path("description").asText())
                .contains("practiceScopeId", "private to the component", "no rating or mastery");

        HttpResponse<String> resources = postMcp(accessToken, """
                {"jsonrpc":"2.0","id":"resources-1","method":"resources/list","params":{}}
                """);
        assertMcpPayloadDoesNotExposeIdentity(resources, applicationSubject);
        List<String> expectedResourceUris = Stream.of(
                        Stream.of(
                                OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_RESOURCE_URI,
                                OpenAiDeV1ContractMetadata.MEMORY_CARD_PRACTICE_RESOURCE_URI,
                                OpenAiDeV1ContractMetadata.LEGACY_GOAL_VISUALIZATION_RESOURCE_URI),
                        OpenAiDeV1ContractMetadata.RETAINED_GOAL_VISUALIZATION_ARTIFACT_SHA256S
                                .stream()
                                .map(OpenAiDeV1ContractMetadata::goalVisualizationResourceUri),
                        OpenAiDeV1ContractMetadata.RETAINED_MEMORY_CARD_PRACTICE_ARTIFACT_SHA256S
                                .stream()
                                .map(OpenAiDeV1ContractMetadata::memoryCardPracticeResourceUri))
                .flatMap(stream -> stream)
                .toList();
        assertThat(result(resources).path("resources").valueStream()
                        .map(resource -> resource.path("uri").asText())
                        .toList())
                .containsExactlyInAnyOrderElementsOf(expectedResourceUris);

        assertResourceReadableOverAuthenticatedMcp(
                accessToken,
                applicationSubject,
                "resource-active",
                OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_RESOURCE_URI,
                OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_ARTIFACT_SHA256);
        assertResourceReadableOverModernCompatibilityMcp(
                accessToken,
                applicationSubject,
                "resource-active-modern-first",
                OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_RESOURCE_URI,
                OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_ARTIFACT_SHA256);
        assertResourceReadableOverModernCompatibilityMcp(
                accessToken,
                applicationSubject,
                "resource-active-modern-repeated",
                OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_RESOURCE_URI,
                OpenAiDeV1ContractMetadata.GOAL_VISUALIZATION_ARTIFACT_SHA256);
        assertResourceReadableOverAuthenticatedMcp(
                accessToken,
                applicationSubject,
                "resource-legacy-versioned",
                OpenAiDeV1ContractMetadata.LEGACY_GOAL_VISUALIZATION_RESOURCE_URI,
                OpenAiDeV1ContractMetadata.LEGACY_GOAL_VISUALIZATION_ARTIFACT_SHA256);
        int retainedResourceIndex = 0;
        for (String retainedSha256 :
                OpenAiDeV1ContractMetadata.RETAINED_GOAL_VISUALIZATION_ARTIFACT_SHA256S) {
            assertResourceReadableOverAuthenticatedMcp(
                    accessToken,
                    applicationSubject,
                    "resource-retained-" + retainedResourceIndex++,
                    OpenAiDeV1ContractMetadata.goalVisualizationResourceUri(retainedSha256),
                    retainedSha256);
        }
        assertResourceReadableOverAuthenticatedMcp(
                accessToken,
                applicationSubject,
                "resource-memory-practice",
                OpenAiDeV1ContractMetadata.MEMORY_CARD_PRACTICE_RESOURCE_URI,
                OpenAiDeV1ContractMetadata.MEMORY_CARD_PRACTICE_ARTIFACT_SHA256);
        for (String retainedSha256 :
                OpenAiDeV1ContractMetadata.RETAINED_MEMORY_CARD_PRACTICE_ARTIFACT_SHA256S) {
            assertResourceReadableOverAuthenticatedMcp(
                    accessToken,
                    applicationSubject,
                    "resource-memory-retained-" + retainedResourceIndex++,
                    OpenAiDeV1ContractMetadata.memoryCardPracticeResourceUri(retainedSha256),
                    retainedSha256);
        }

        Learner configuredLearner = learnerRepository
                .findById(PERMANENT_SKILLPILOT_ID)
                .orElseThrow();
        assertThat(configuredLearner.getSelectedCurriculum()).isEqualTo(CURRICULUM_ID);
        JsonNode completedCurriculum =
                objectMapper.readTree(configuredLearner.getPersonalCurriculum());
        assertThat(completedCurriculum.path(CURRICULUM_ID).path("filterId").asText())
                .isEqualTo("DE-HE");
        assertThat(completedCurriculum.path(CURRICULUM_ID).path("durationModel").asText())
                .isEqualTo("G9");
        assertThat(completedCurriculum.path(CURRICULUM_ID).path("stage").asText())
                .isEqualTo("SekII");
        assertThat(completedCurriculum.path(MATHEMATICS_CURRICULUM_ID).path("filterId").asText())
                .isEqualTo("LK");

        HttpResponse<String> initialLaunch = postJson(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/openai/v1/launch",
                """
                {"communicationLocale":"de","client":"openai-v1-e2e",
                 "providerEligibilityConfirmed":true}
                """,
                Map.of());
        assertThat(initialLaunch.statusCode())
                .withFailMessage(initialLaunch.body())
                .isEqualTo(200);
        assertThat(initialLaunch.body()).doesNotContain(PERMANENT_SKILLPILOT_ID, applicationSubject);
        JsonNode initialLaunchBody = objectMapper.readTree(initialLaunch.body());
        String initialLearningSessionId = initialLaunchBody.path("learningSessionId").asText();
        assertThat(initialLearningSessionId).startsWith("sps_").hasSize(47);
        assertThat(initialLaunchBody.path("prompt").asText()).contains(initialLearningSessionId);
        assertThat(learningSessionRepository.findAll())
                .singleElement()
                .satisfies(session -> {
                    assertThat(session.getStartedAt()).isBeforeOrEqualTo(session.getExpiresAt());
                    assertThat(Duration.between(session.getStartedAt(), session.getExpiresAt()))
                            .isEqualTo(Duration.ofHours(24));
                    assertThat(session.getContractMajor()).isEqualTo(1);
                    assertThat(session.getStateSchemaVersion()).isEqualTo(1);
                    assertThat(session.getWorkflowVersion()).isEqualTo("coach@1.1");
                    assertThat(session.getCurriculumRevision()).isNotBlank();
                });
        assertLegacyStateIsEmpty();

        HttpResponse<String> initialRead = callTool(
                accessToken,
                2,
                OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}",
                initialLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(initialRead, applicationSubject);
        JsonNode initialResult = result(initialRead);
        assertThat(initialResult.path("isError").asBoolean()).isFalse();
        JsonNode initialContext = initialResult.path("structuredContent");
        assertThat(initialContext.path("curriculum").path("curriculumId").asText())
                .isEqualTo(CURRICULUM_ID);
        assertThat(initialContext.path("requiredAction").asText())
                .isNotIn("setCurriculum", "setPersonalization");
        assertThat(initialContext.path("curriculumCatalog").isMissingNode()).isTrue();
        assertThat(initialContext.path("personalizationHistory").isMissingNode()).isTrue();
        assertThat(initialContext.path("decision").isMissingNode()).isTrue();
        assertThat(initialContext.path("contractMajor").asInt()).isEqualTo(1);
        assertThat(initialContext.path("stateSchemaVersion").asInt()).isEqualTo(1);
        assertThat(initialContext.path("workflowVersion").asText()).isEqualTo("coach@1.1");
        assertThat(initialContext.path("curriculumRevision").asText()).isNotBlank();
        assertThat(initialContext.path("extensions").isObject()).isTrue();
        JsonNode pendingContract = initialContext.path("completionContract");
        assertThat(pendingContract.path("status").asText()).isEqualTo("pending");
        String receipt = pendingContract.path("receiptCapability").asText();
        assertThat(receipt).isNotBlank();
        long initialRevision = initialContext.path("stateVersion").asLong();
        String receiptTool = OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT;
        HttpResponse<String> forgedReceipt = callTool(accessToken, 201, receiptTool,
                "{\"receiptCapability\":\"forged\"}", initialLearningSessionId);
        assertToolError(forgedReceipt, "STATE_CONFLICT");
        String receiptArguments = objectMapper.createObjectNode().put("receiptCapability", receipt).toString();
        for (int id : List.of(202, 203)) {
            HttpResponse<String> acknowledgement = callTool(
                    accessToken, id, receiptTool, receiptArguments, initialLearningSessionId);
            assertMcpPayloadDoesNotExposeIdentity(acknowledgement, applicationSubject);
            assertThat(acknowledgement.body()).doesNotContain(receipt);
            JsonNode confirmed = result(acknowledgement);
            assertThat(confirmed.path("isError").asBoolean()).isFalse();
            assertThat(confirmed.path("structuredContent").path("confirmed").asBoolean()).isTrue();
            assertThat(confirmed.path("structuredContent").path("stateVersion").asLong()).isEqualTo(initialRevision);
        }
        JsonNode refreshed = result(callTool(accessToken, 204, OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}", initialLearningSessionId)).path("structuredContent");
        assertThat(refreshed.path("completionContract").isMissingNode()).isTrue();
        assertThat(refreshed.path("stateVersion").asLong()).isEqualTo(initialRevision);

        var initialSession = learningSessionRepository.findAll().getFirst();
        Instant originalExpiresAt = initialSession.getExpiresAt();
        initialSession.setExpiresAt(Instant.now().plus(Duration.ofMinutes(59)));
        learningSessionRepository.saveAndFlush(initialSession);
        HttpResponse<String> expiringSession = callTool(
                accessToken,
                19,
                OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}",
                initialLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(expiringSession, applicationSubject);
        JsonNode expiringSessionResult = objectMapper.readTree(expiringSession.body()).path("result");
        assertThat(expiringSessionResult.path("isError").asBoolean()).isTrue();
        JsonNode renewal = expiringSessionResult.path("structuredContent");
        assertThat(renewal.path("code").asText()).isEqualTo("SESSION_RENEWAL_REQUIRED");
        assertThat(renewal.path("minimumRemainingSeconds").asLong())
                .isEqualTo(OpenAiDeV1ContractMetadata.MINIMUM_ACTION_SESSION_REMAINING.toSeconds());
        assertThat(renewal.path("oauthConnectionValid").asBoolean()).isTrue();
        assertThat(renewal.path("startUrl").asText()).isEqualTo("https://skillpilot.test");
        assertThat(renewal.path("instruction").asText())
                .contains("SkillPilot", "Lernen starten", "neuen Chat");
        assertThat(renewal.has("recoveryTool")).isFalse();
        assertThat(renewal.has("recoveryPurpose")).isFalse();
        assertLegacyStateIsEmpty();

        initialSession.setExpiresAt(originalExpiresAt);
        learningSessionRepository.saveAndFlush(initialSession);
        learningSessionRepository.deleteById(initialSession.getTokenHash());
        learningSessionRepository.flush();
        HttpResponse<String> missingSession = callTool(
                accessToken,
                20,
                OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}",
                initialLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(missingSession, applicationSubject);
        JsonNode missingSessionResult = objectMapper.readTree(missingSession.body()).path("result");
        assertThat(missingSessionResult.path("isError").asBoolean()).isTrue();
        JsonNode missingSessionError = missingSessionResult.path("structuredContent");
        assertThat(missingSessionError.path("code").asText()).isEqualTo("SESSION_REQUIRED");
        assertThat(missingSessionError.path("startUrl").asText()).isEqualTo("https://skillpilot.test");
        assertThat(missingSessionError.path("instructions").path("de").asText())
                .contains("Lernen starten", "neuen Chat");
        assertThat(missingSessionError.path("instructions").path("en").asText())
                .contains("Start learning", "new chat");
        assertThat(missingSessionError.has("recoveryTool")).isFalse();
        assertLegacyStateIsEmpty();

        HttpResponse<String> restarted = postJson(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/openai/v1/launch",
                """
                {"communicationLocale":"de","client":"openai-v1-e2e-restart",
                 "providerEligibilityConfirmed":true}
                """,
                Map.of());
        assertThat(restarted.statusCode()).withFailMessage(restarted.body()).isEqualTo(200);
        assertThat(restarted.body()).doesNotContain(PERMANENT_SKILLPILOT_ID, applicationSubject);
        JsonNode restartedBody = objectMapper.readTree(restarted.body());
        String resumedLearningSessionId = restartedBody.path("learningSessionId").asText();
        assertThat(resumedLearningSessionId)
                .startsWith("sps_")
                .hasSize(47)
                .isNotEqualTo(initialLearningSessionId);
        assertThat(restartedBody.path("prompt").asText()).contains(resumedLearningSessionId);
        assertThat(learningSessionRepository.findAll()).singleElement();
        assertLegacyStateIsEmpty();

        HttpResponse<String> resumed = callTool(
                accessToken,
                21,
                OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}",
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(resumed, applicationSubject);
        JsonNode resumedContext = result(resumed).path("structuredContent");
        assertThat(resumedContext.path("curriculum").path("curriculumId").asText())
                .isEqualTo(CURRICULUM_ID);
        assertThat(resumedContext.path("requiredAction").asText())
                .isNotIn("setCurriculum", "setPersonalization");
        assertThat(resumedContext.path("curriculumCatalog").isMissingNode()).isTrue();
        assertThat(resumedContext.path("personalizationHistory").isMissingNode()).isTrue();

        HttpResponse<String> webPersonalizationRead = get(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/personalization-plan");
        assertThat(webPersonalizationRead.statusCode())
                .withFailMessage(webPersonalizationRead.body())
                .isEqualTo(200);
        assertThat(objectMapper.readTree(webPersonalizationRead.body()).path("stage").asText())
                .isEqualTo("COMPLETE");

        // A material-bound unit is offered directly before the two child sections.
        // The outer view root has the same targets as the current focus and stays out.
        String complexScope = "composition:de-he-gym-sekii-math-lk:structure:he-upper-4-q4-3-forms-arithmetic-equations";
        String complexOpening = "d21d3651-bec2-5511-a63b-379438f8d648";
        HttpResponse<String> scopeNavigation = callTool(
                accessToken,
                10,
                OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                "{\"target\":\"scope\"}",
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(scopeNavigation, applicationSubject);
        JsonNode scopeNavigationContext = result(scopeNavigation).path("structuredContent");
        assertThat(scopeNavigationContext.path("target").asText()).isEqualTo("scope");
        assertThat(scopeNavigationContext.path("requiredAction").asText()).isEqualTo("setScope");
        assertThat(scopeNavigationContext.path("options").valueStream()
                        .map(this::optionGoalIds)
                        .toList())
                .containsExactly(
                        List.of(complexScope),
                        List.of("composition:de-he-gym-sekii-math-lk:structure:sek1"),
                        List.of(HESSEN_SEKII_MATH_LK_SCOPE_ID));
        assertThat(persistedScopeGoalIds()).containsExactly(CANONICAL_MATHEMATICS_ROOT_FOCUS_ID);
        Learner scopeLearner = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();
        Object projection = ReflectionTestUtils.invokeMethod(learnerService, "getGoalProjection",
                CURRICULUM_ID, scopeLearner.getPersonalCurriculum());
        PersonalCurriculumLearningScope learningScope = ReflectionTestUtils.invokeMethod(projection, "learningScope");
        String statisticsTargetId = "616c72a4-972d-5cc0-b903-e2a24bcb150c";
        String modalValueId = "03703b29-efd8-57e0-acf5-4381b1dc67ec";
        Map<String, LearningGoal> canonicalGoals = landscapeService.getById(MATHEMATICS_CURRICULUM_ID)
                .getGoals().stream().collect(Collectors.toMap(LearningGoal::getId, goal -> goal));
        assertThat(canonicalGoals.get(statisticsTargetId).getRequires()).contains(modalValueId);
        assertThat(learningScope.seedAtomicGoalIds()).contains(statisticsTargetId).doesNotContain(modalValueId);
        assertThat(learningScope.learningAtomicGoalIds()).contains(modalValueId);
        Set<String> canonicalFocusAtoms = assertMathematicsFocusTargets(
                CANONICAL_MATHEMATICS_ROOT_FOCUS_ID, projection, learningScope, canonicalGoals);
        Set<String> outerViewAtoms = assertMathematicsFocusTargets(
                "composition:de-he-gym-sekii-math-lk:structure:math-root", projection, learningScope, canonicalGoals);
        assertThat(outerViewAtoms).containsExactlyInAnyOrderElementsOf(canonicalFocusAtoms);
        Set<String> sekTwoFocusAtoms = assertMathematicsFocusTargets(
                HESSEN_SEKII_MATH_LK_SCOPE_ID, projection, learningScope, canonicalGoals);
        assertThat(canonicalFocusAtoms).containsAll(sekTwoFocusAtoms).contains(modalValueId)
                .hasSizeGreaterThan(sekTwoFocusAtoms.size());
        assertThat(sekTwoFocusAtoms).contains(statisticsTargetId).doesNotContain(modalValueId);
        Set<String> complexAtoms = assertMathematicsFocusTargets(
                complexScope, projection, learningScope, canonicalGoals);
        assertThat(complexAtoms).contains(complexOpening).doesNotContain(statisticsTargetId, modalValueId);
        assertThat(sekTwoFocusAtoms).containsAll(complexAtoms).hasSizeGreaterThan(complexAtoms.size());
        assertThat(objectMapper.readTree(
                        learnerRepository.findById(PERMANENT_SKILLPILOT_ID)
                                .orElseThrow()
                                .getPersonalCurriculum()))
                .isEqualTo(completedCurriculum);

        HttpResponse<String> persistedRead = callTool(
                accessToken,
                13,
                OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}",
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(persistedRead, applicationSubject);
        JsonNode persistedContext = result(persistedRead).path("structuredContent");
        assertThat(persistedContext
                        .path("curriculum")
                        .path("curriculumId")
                        .asText())
                .isEqualTo(CURRICULUM_ID);

        String orientationGoalId = optionIdByLabel(
                persistedContext,
                "Warum Mathematik? – Denken, Muster & Zukunft");
        HttpResponse<String> activateOrientation = callTool(
                accessToken,
                14,
                OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                objectMapper.writeValueAsString(Map.of(
                        "goalId", orientationGoalId,
                        "redirect", false)),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(activateOrientation, applicationSubject);
        JsonNode orientationContext = result(activateOrientation).path("structuredContent");
        assertThat(orientationContext.path("interactionMode").asText()).isEqualTo("orientation");
        assertThat(orientationContext.path("orientationOutlook").path("paths")).hasSize(3);
        long orientationStateVersion = orientationContext.path("stateVersion").asLong();
        assertThat(orientationContext.path("goalVisualization").path("goalId").asText())
                .isEqualTo(orientationGoalId);
        assertThat(orientationContext.path("goalVisualization").path("imageUrl").asText())
                .contains("/assets/goal-visualizations/mathematik/" + orientationGoalId + "/");
        assertThat(orientationContext.path("presentationAction").isMissingNode()).isTrue();
        assertThat(orientationContext.path("nextAllowedTools").valueStream().map(JsonNode::asText).toList())
                .contains(OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION);

        HttpResponse<String> renderOrientation = callTool(
                accessToken,
                140,
                OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION,
                objectMapper.writeValueAsString(Map.of(
                        "goalId", orientationGoalId,
                        OpenAiDeV1McpContractAdapter.EXPECTED_STATE_VERSION,
                        orientationStateVersion)),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(renderOrientation, applicationSubject);
        JsonNode renderOrientationResult = result(renderOrientation);
        assertThat(renderOrientationResult.path("isError").asBoolean()).isFalse();
        assertThat(renderOrientationResult
                        .path("structuredContent")
                        .path("goalVisualization")
                        .path("goalId")
                        .asText())
                .isEqualTo(orientationGoalId);
        assertThat(renderOrientationResult.path("structuredContent").path("stateVersion").asLong())
                .isEqualTo(orientationStateVersion);

        OrientationOutlook authoritativeOutlook = learnerService.getCoachOrientationOutlook(
                PERMANENT_SKILLPILOT_ID,
                "de");
        assertThat(authoritativeOutlook).isNotNull();
        OrientationOutlook.Path selectedOrientationPath = authoritativeOutlook.paths().stream()
                .filter(path -> "space-and-linear-algebra".equals(path.pathId()))
                .findFirst()
                .orElseThrow();
        Set<String> selectedPathGoalIds = Set.copyOf(selectedOrientationPath.relatedGoalIds());
        assertThat(selectedPathGoalIds).isNotEmpty();

        // The path is a valid, reviewed orientation choice even though none of its
        // entry goals is available after the anchor alone. Completion must still
        // succeed, leave active-goal choice open, and expose the ordinary frontier.
        String archive = System.getenv("SKILLPILOT_OPENAI_TEST_ZIP");
        JsonNode completionResult;
        if (!nativeClient && archive != null) {
            completionResult = OpenAiLearnerJourneyTurn.completeOrientation(objectMapper, port, archive, accessToken,
                    resumedLearningSessionId, orientationGoalId, selectedOrientationPath);
            observedSessionVersions.put(resumedLearningSessionId, completionResult.required("stateVersion").longValue());
        } else {
            HttpResponse<String> completeOrientation = callTool(
                    accessToken, 15, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                    objectMapper.writeValueAsString(Map.of("goalId", orientationGoalId,
                            OpenAiDeV1McpContractAdapter.ORIENTATION_PATH_ID, selectedOrientationPath.pathId())),
                    resumedLearningSessionId);
            assertMcpPayloadDoesNotExposeIdentity(completeOrientation, applicationSubject);
            completionResult = result(completeOrientation).path("structuredContent");
        }
        assertThat(completionResult.path("status").asText()).isEqualTo("updated");
        assertThat(completionResult.path("savedGoalId").asText()).isEqualTo(orientationGoalId);
        assertThat(completionResult.path("savedMastery").asDouble()).isEqualTo(1.0);
        assertThat(completionResult.path("stateVersion").asLong())
                .isEqualTo(orientationStateVersion + 1L);
        JsonNode successorContext = completionResult.path("context");
        assertThat(successorContext.path("activeGoal").isMissingNode()
                        || successorContext.path("activeGoal").isNull())
                .isTrue();
        Set<String> successorFrontierIds = successorContext.path("frontier").valueStream()
                .map(goal -> goal.path("goalId").asText())
                .filter(goalId -> !goalId.isBlank())
                .collect(Collectors.toSet());
        assertThat(successorFrontierIds)
                .isNotEmpty()
                .doesNotContainAnyElementsOf(selectedPathGoalIds);
        assertThat(successorContext.path("orientationOutlook").isMissingNode()).isTrue();
        Learner afterOrientation = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();
        assertThat(afterOrientation.getActiveGoalId()).isNull();
        assertThat(afterOrientation.getCoachStateRevision()).isEqualTo(orientationStateVersion + 1L);

        // Closing the Personal Curriculum also makes the canonical SekI
        // orientation necessary. Complete that actual offered learning target
        // through the same MCP workflow before expecting an ordinary frontier.
        String foundationOrientationId = "65365dce-f33f-49d8-9516-42f75883aa86";
        assertThat(learningScope.learningAtomicGoalIds()).contains(foundationOrientationId);
        List<String> foundationRequirementPath = List.of(
                statisticsTargetId, modalValueId,
                "91571d3f-3651-4477-ba21-320fc4077453",
                "ca8b2e67-7d14-5baf-8404-26820fe3d548",
                "a4c2b831-02f0-5d55-a300-7823a71352c4",
                "6ff61721-b2cc-5b1b-ade5-b3c1fd7f7077",
                "cafd6520-c4af-4109-9863-cc49ba6fad4d",
                "11e3cf89-9224-5894-8e4a-ae8ff5af0119",
                "e82d8d3a-9012-5482-afe6-ab0d727a49bb",
                "d825f7ce-e19b-594a-8181-eff199c21d93",
                "9ef6c4fa-b97a-5d7a-86c1-96690f02d916",
                "cf474eab-1379-4877-907e-58b0892ce734",
                foundationOrientationId);
        for (int index = 1; index < foundationRequirementPath.size(); index++) {
            assertThat(canonicalGoals.get(foundationRequirementPath.get(index - 1)).getRequires())
                    .contains(foundationRequirementPath.get(index));
        }
        // The independent Q4.3 unit opening remains available alongside the J5 preparation.
        assertThat(successorFrontierIds).containsExactlyInAnyOrder(
                foundationOrientationId, complexOpening);
        HttpResponse<String> activateFoundationOrientation = callTool(
                accessToken, 151, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                objectMapper.writeValueAsString(Map.of("goalId", foundationOrientationId, "redirect", false)),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(activateFoundationOrientation, applicationSubject);
        JsonNode foundationOrientationContext = result(activateFoundationOrientation).path("structuredContent");
        assertThat(foundationOrientationContext.path("interactionMode").asText()).isEqualTo("orientation");
        assertThat(foundationOrientationContext.path("activeGoal").path("goalId").asText())
                .isEqualTo(foundationOrientationId);
        OrientationOutlook foundationOutlook = learnerService.getCoachOrientationOutlook(PERMANENT_SKILLPILOT_ID, "de");
        assertThat(foundationOutlook).isNotNull();
        OrientationOutlook.Path foundationPath = foundationOutlook.paths().stream()
                .filter(path -> "data-and-chance".equals(path.pathId())).findFirst().orElseThrow();
        assertThat(foundationPath.relatedGoalIds()).contains("91571d3f-3651-4477-ba21-320fc4077453");
        HttpResponse<String> completeFoundationOrientation = callTool(
                accessToken, 152, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                objectMapper.writeValueAsString(Map.of("goalId", foundationOrientationId,
                        OpenAiDeV1McpContractAdapter.ORIENTATION_PATH_ID, foundationPath.pathId())),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(completeFoundationOrientation, applicationSubject);
        JsonNode foundationCompletion = result(completeFoundationOrientation).path("structuredContent");
        assertThat(foundationCompletion.path("status").asText()).isEqualTo("updated");
        assertThat(foundationCompletion.path("stateVersion").asLong())
                .isEqualTo(foundationOrientationContext.path("stateVersion").asLong() + 1L);
        assertThat(learnerService.getMastery(PERMANENT_SKILLPILOT_ID)).containsEntry(foundationOrientationId, 1.0);
        assertThat(persistedScopeGoalIds()).containsExactly(CANONICAL_MATHEMATICS_ROOT_FOCUS_ID);

        // A normal mastery write with sequential autopilot must return the successor
        // already selected by SkillPilot Core. The compact coach context must not
        // expose the remaining frontier as a competing learner choice.
        HttpResponse<String> autopilotPreferences = putJson(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/preferences",
                "{\"learningStrategy\":\"SEQUENTIAL\",\"autoPilot\":true}");
        assertThat(autopilotPreferences.statusCode())
                .withFailMessage(autopilotPreferences.body())
                .isEqualTo(200);

        HttpResponse<String> refreshedSelection = callTool(
                accessToken,
                16,
                OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}",
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(refreshedSelection, applicationSubject);
        JsonNode selectionContext = result(refreshedSelection).path("structuredContent");
        assertThat(selectionContext.path("requiredAction").asText()).isEqualTo("setActiveGoal");
        JsonNode ordinaryGoal = selectionContext.path("frontier").valueStream()
                .filter(goal -> "atomic".equals(goal.path("type").asText()))
                .filter(goal -> !"orientation".equals(goal.path("semanticKind").asText()))
                .filter(goal -> !"memory".equals(goal.path("nodeKind").asText()))
                .filter(goal -> !"exam".equals(goal.path("nodeKind").asText()))
                .findFirst()
                .orElseThrow();
        String completedOrdinaryGoalId = ordinaryGoal.path("goalId").asText();
        assertThat(selectionContext.path("options").valueStream()
                        .map(option -> option.path("id").asText())
                        .toList())
                .contains(completedOrdinaryGoalId);

        HttpResponse<String> activateOrdinaryGoal = callTool(
                accessToken,
                17,
                OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                objectMapper.writeValueAsString(Map.of(
                        "goalId", completedOrdinaryGoalId,
                        "redirect", false)),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(activateOrdinaryGoal, applicationSubject);
        JsonNode activeOrdinaryContext = result(activateOrdinaryGoal).path("structuredContent");
        assertThat(activeOrdinaryContext.path("requiredAction").asText()).isEqualTo("teachActiveGoal");
        assertThat(activeOrdinaryContext.path("interactionMode").asText()).isEqualTo("chat");
        assertThat(activeOrdinaryContext.path("activeGoal").path("goalId").asText())
                .isEqualTo(completedOrdinaryGoalId);
        // As in the packaged coach, a mastered task permits a write even though the
        // immediate action list cannot predict that the learner will submit enough evidence.
        assertThat(activeOrdinaryContext.path("nextAllowedTools").valueStream().map(JsonNode::asText).toList())
                .doesNotContain(OpenAiDeV1McpContractAdapter.SET_MASTERY);
        ObjectNode expectedMastery = readCockpitMastery();
        assertThat(expectedMastery.path(orientationGoalId).asDouble()).isEqualTo(1.0);
        assertThat(expectedMastery.path(foundationOrientationId).asDouble()).isEqualTo(1.0);
        assertThat(expectedMastery.has(completedOrdinaryGoalId)).isFalse();
        expectedMastery.put(completedOrdinaryGoalId, 1.0);

        HttpResponse<String> completeOrdinaryGoal = callTool(
                accessToken,
                18,
                OpenAiDeV1McpContractAdapter.SET_MASTERY,
                objectMapper.writeValueAsString(Map.of(
                        "goalId", completedOrdinaryGoalId)),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(completeOrdinaryGoal, applicationSubject);
        JsonNode masteryResult = result(completeOrdinaryGoal).path("structuredContent");
        assertThat(masteryResult.path("status").asText()).isEqualTo("updated");
        assertThat(masteryResult.path("savedGoalId").asText()).isEqualTo(completedOrdinaryGoalId);
        assertThat(masteryResult.path("savedMastery").asDouble()).isEqualTo(1.0);
        JsonNode completionHandoff = masteryResult.path("completionHandoff");
        assertThat(completionHandoff.path("completedGoalId").asText())
                .isEqualTo(completedOrdinaryGoalId);
        assertThat(completionHandoff.has("workFeedback")).isFalse();
        assertThat(completionHandoff.has("outcomeFeedback")).isFalse();
        assertThat(completionHandoff.path("successorEvidenceReset").asBoolean()).isTrue();
        String completionText = result(completeOrdinaryGoal).path("content").toString();
        assertThat(completionText)
                .contains("Abschluss bestätigt", "Fachliche Rückmeldung", "Gelegenheit zu Rückfragen")
                .contains("nur bei vereinbartem Weitergehen");
        JsonNode autopilotSuccessorContext = masteryResult.path("context");
        String successorGoalId = autopilotSuccessorContext.path("activeGoal").path("goalId").asText();
        long successorStateVersion = masteryResult.path("stateVersion").asLong();
        assertThat(successorGoalId).isNotBlank().isNotEqualTo(completedOrdinaryGoalId);
        assertThat(successorStateVersion).isEqualTo(activeOrdinaryContext.path("stateVersion").asLong() + 1L);
        assertThat(learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow().getActiveGoalId())
                .isEqualTo(successorGoalId);
        assertThat(autopilotSuccessorContext.path("requiredAction").asText())
                .isEqualTo("teachActiveGoal");
        assertThat(autopilotSuccessorContext.path("interactionMode").asText()).isEqualTo("chat");
        assertThat(autopilotSuccessorContext.path("options")).isEmpty();
        assertThat(autopilotSuccessorContext.path("frontier")).isEmpty();
        assertThat(autopilotSuccessorContext.path("goalVisualization").path("goalId").asText())
                .isEqualTo(successorGoalId);
        assertThat(autopilotSuccessorContext
                        .path("goalVisualization")
                        .path("imageUrl")
                        .asText())
                .isNotBlank();
        assertThat(autopilotSuccessorContext.path("nextAllowedTools").valueStream()
                        .map(JsonNode::asText)
                        .toList())
                .contains(OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION)
                .doesNotContain(
                        OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                        OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                        OpenAiDeV1McpContractAdapter.SET_MASTERY);
        assertThat(completionText)
                .contains("Rückmeldung", "Folgezustand geladen", "nur bei vereinbartem Weitergehen")
                .doesNotContain(autopilotSuccessorContext.path("activeGoal").path("title").asText());

        assertThat(readCockpitMastery()).isEqualTo(expectedMastery);
        // A pause after the already saved feedback only refreshes context. It makes no write.
        HttpResponse<String> persistedSuccessorRead = callTool(
                accessToken,
                19,
                OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}",
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(persistedSuccessorRead, applicationSubject);
        JsonNode persistedSuccessorContext = result(persistedSuccessorRead).path("structuredContent");
        assertThat(persistedSuccessorContext.path("stateVersion").asLong()).isEqualTo(successorStateVersion);
        assertThat(persistedSuccessorContext.path("activeGoal").path("goalId").asText())
                .isEqualTo(successorGoalId);
        assertThat(persistedSuccessorContext.path("requiredAction").asText())
                .isEqualTo("teachActiveGoal");
        assertThat(persistedSuccessorContext.path("interactionMode").asText()).isEqualTo("chat");
        assertThat(persistedSuccessorContext.path("options")).isEmpty();
        assertThat(persistedSuccessorContext.path("frontier")).isEmpty();
        assertThat(persistedSuccessorContext.path("nextAllowedTools").valueStream()
                        .map(JsonNode::asText)
                        .toList())
                .doesNotContain(
                        OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                        OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL);
        String afterPauseSessionId = verifySavedLearningCanResumeInANewChat(
                accessToken, applicationSubject, resumedLearningSessionId, masteryResult);
        assertThat(readCockpitMastery()).isEqualTo(expectedMastery);

        // The Cockpit may deliberately narrow the Level-3 focus to the authored
        // E.1 unit. A later unqualified coach request to broaden must publish the
        // learner-facing ancestors nearest-first and preserve an active goal that
        // remains inside the widened scope.
        HttpResponse<String> narrowFocus = postJson(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/scope",
                scopeArguments(List.of(E_ONE_FOCUS_ID)),
                Map.of());
        assertThat(narrowFocus.statusCode()).withFailMessage(narrowFocus.body()).isEqualTo(200);
        assertThat(persistedScopeGoalIds()).containsExactly(E_ONE_FOCUS_ID);

        HttpResponse<String> narrowFocusRead = callTool(
                accessToken,
                191,
                OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}",
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(narrowFocusRead, applicationSubject);
        JsonNode narrowFocusContext = result(narrowFocusRead).path("structuredContent");
        String activeGoalInsideEOne = narrowFocusContext.path("activeGoal").path("goalId").asText();
        assertThat(activeGoalInsideEOne).isNotBlank();
        assertThat(narrowFocusContext.path("requiredAction").asText()).isEqualTo("teachActiveGoal");

        HttpResponse<String> broaderFocusNavigation = callTool(
                accessToken,
                192,
                OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                "{\"target\":\"scope\"}",
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(broaderFocusNavigation, applicationSubject);
        JsonNode broaderNavigation = result(broaderFocusNavigation).path("structuredContent");
        assertThat(broaderNavigation.path("requiredAction").asText()).isEqualTo("setScope");
        List<List<String>> broaderGoalIds = broaderNavigation.path("options").valueStream()
                .map(this::optionGoalIds)
                .toList();
        assertThat(broaderGoalIds)
                .startsWith(List.of(E_PHASE_SCOPE_ID), List.of(HESSEN_SEKII_MATH_LK_SCOPE_ID));
        JsonNode nearestBroaderFocus = broaderNavigation.path("options").get(0);
        assertThat(nearestBroaderFocus.path("label").asText())
                .isEqualTo("Einführungsphase");
        assertThat(broaderNavigation.path("instruction").asText()).contains(
                "Geeignete learner-facing Vorfahren stehen zuerst",
                "der nächste breitere Fokus an erster Stelle",
                "kopiere genau das goalIds-Feld der ersten veröffentlichten Option unverändert",
                "Leite niemals selbst einen Vorfahren oder eine ID ab");

        List<String> nearestBroaderGoalIds = optionGoalIds(nearestBroaderFocus);
        HttpResponse<String> broadenFocus = callTool(
                accessToken,
                193,
                OpenAiDeV1McpContractAdapter.SET_SCOPE,
                scopeArguments(nearestBroaderGoalIds),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(broadenFocus, applicationSubject);
        JsonNode broadenedContext = result(broadenFocus).path("structuredContent");
        assertThat(nearestBroaderGoalIds).containsExactly(E_PHASE_SCOPE_ID);
        assertThat(persistedScopeGoalIds()).containsExactly(E_PHASE_SCOPE_ID);
        assertThat(broadenedContext.path("activeGoal").path("goalId").asText())
                .isEqualTo(activeGoalInsideEOne);
        assertThat(broadenedContext.path("requiredAction").asText()).isEqualTo("teachActiveGoal");
        assertThat(broadenedContext.path("curriculum").path("curriculumId").asText())
                .isEqualTo(CURRICULUM_ID);

        HttpResponse<String> accidentalGoalNavigation = callTool(
                accessToken,
                20,
                OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                objectMapper.writeValueAsString(Map.of("target", "goal")),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(accidentalGoalNavigation, applicationSubject);
        JsonNode guardedGoalNavigation = result(accidentalGoalNavigation).path("structuredContent");
        assertThat(guardedGoalNavigation.path("requiredAction").asText()).isEqualTo("teachActiveGoal");
        assertThat(guardedGoalNavigation.path("options")).isEmpty();
        assertThat(guardedGoalNavigation.path("instruction").asText())
                .contains("keine Lernzielauswahl", "früheren Zieloptionen");

        HttpResponse<String> explicitGoalNavigation = callTool(
                accessToken,
                21,
                OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                objectMapper.writeValueAsString(Map.of("target", "goal", "redirect", true)),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(explicitGoalNavigation, applicationSubject);
        JsonNode redirectOptions = result(explicitGoalNavigation)
                .path("structuredContent")
                .path("options");
        assertThat(redirectOptions).isNotEmpty();
        assertThat(redirectOptions.valueStream()
                        .map(option -> option.path("id").asText())
                        .toList())
                .doesNotContain(successorGoalId);
        String redirectedGoalId = redirectOptions.get(0).path("id").asText();
        assertThat(redirectedGoalId).isNotBlank().isNotEqualTo(successorGoalId);

        HttpResponse<String> redirectGoal = callTool(
                accessToken,
                22,
                OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                objectMapper.writeValueAsString(Map.of(
                        "goalId", redirectedGoalId,
                        "redirect", true)),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(redirectGoal, applicationSubject);
        assertThat(result(redirectGoal)
                        .path("structuredContent")
                        .path("activeGoal")
                        .path("goalId")
                        .asText())
                .isEqualTo(redirectedGoalId);
        assertThat(learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow().getActiveGoalId())
                .isEqualTo(redirectedGoalId);

        // Regression for the production transition after the complete functions
        // Recall. This learner chose the upper stage only. Linear equations of the lower
        // stage are a preparation of their course, so the slope formula counts as well.
        // The terminal write must hand the visual successor's
        // renderer call to the client directly. There is deliberately no
        // get_skillpilot_context call between the write and the renderer.
        Learner recallLearner = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();
        recallLearner.setActiveGoalId(FUNCTIONS_FLASHCARDS_ID);
        recallLearner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(recallLearner);
        // Issue #85: a card enters the box only once its understanding goals are passed.
        com.skillpilot.backend.service.srs.CardReleaseFixtures.passUnderstandingGoals(
                masteryRepository, jdbcOperations, recallLearner, landscapeService, deckResourceService, FUNCTIONS_FLASHCARDS_ID);

        // The deck holds every card whose goal belongs to this course, and more cards than one batch
        // carries. Only the last batch completes it; every batch before keeps the deck active.
        JsonNode recallReceipt;
        int checkedCards = 0;
        int totalCards = -1;
        do {
            HttpResponse<String> startRecall = callTool(
                    accessToken,
                    24,
                    OpenAiDeV1McpContractAdapter.START_RECALL,
                    "{}",
                    resumedLearningSessionId);
            assertMcpPayloadDoesNotExposeIdentity(startRecall, applicationSubject);
            JsonNode recallPrompt = result(startRecall).path("structuredContent");
            if (totalCards < 0) {
                totalCards = recallPrompt.path("totalCards").asInt();
                assertThat(totalCards).isGreaterThan(8);
            }
            int batchCards = Math.min(10, totalCards - checkedCards);
            assertThat(recallPrompt.path("cards")).hasSize(batchCards);
            assertThat(recallPrompt.path("totalCards").asInt()).isEqualTo(totalCards);
            assertThat(recallPrompt.path("pendingCards").asInt()).isEqualTo(totalCards - checkedCards);
            String batchCapability = recallPrompt.path("batchCapability").asText();
            assertThat(batchCapability).isNotBlank();

            HttpResponse<String> getRecallAnswers = callTool(
                    accessToken,
                    25,
                    OpenAiDeV1McpContractAdapter.GET_RECALL_ANSWERS,
                    objectMapper.writeValueAsString(Map.of("batchCapability", batchCapability)),
                    resumedLearningSessionId);
            assertMcpPayloadDoesNotExposeIdentity(getRecallAnswers, applicationSubject);
            JsonNode recallAnswers = result(getRecallAnswers).path("structuredContent");
            assertThat(recallAnswers.path("answers")).hasSize(batchCards);
            String gradingCapability = recallAnswers.path("gradingCapability").asText();
            assertThat(gradingCapability).isNotBlank().isNotEqualTo(batchCapability);
            List<Map<String, Object>> passingAssessments = recallAnswers.path("answers").valueStream()
                    .map(ignored -> Map.<String, Object>of("passed", true))
                    .toList();

            HttpResponse<String> completeRecall = callTool(
                    accessToken,
                    26,
                    OpenAiDeV1McpContractAdapter.RECORD_RECALL_RESULTS,
                    objectMapper.writeValueAsString(Map.of(
                            "gradingCapability", gradingCapability,
                            "assessments", passingAssessments)),
                    resumedLearningSessionId);
            assertMcpPayloadDoesNotExposeIdentity(completeRecall, applicationSubject);
            recallReceipt = result(completeRecall).path("structuredContent");
            assertThat(recallReceipt.path("savedAssessments").asInt()).isEqualTo(batchCards);
            assertThat(recallReceipt.path("passedAssessments").asInt()).isEqualTo(batchCards);
            checkedCards += batchCards;
            assertThat(recallReceipt.path("masterySaved").asBoolean()).isEqualTo(checkedCards == totalCards);
        } while (checkedCards < totalCards);
        JsonNode recallSuccessor = recallReceipt.path("context");
        String recallSuccessorGoalId = recallSuccessor.path("activeGoal").path("goalId").asText();
        assertThat(recallSuccessorGoalId).isNotBlank().isNotEqualTo(FUNCTIONS_FLASHCARDS_ID);
        assertThat(recallSuccessor.path("goalVisualization").path("goalId").asText())
                .isEqualTo(recallSuccessorGoalId);
        assertThat(recallSuccessor.path("goalVisualization").path("imageUrl").asText())
                .isNotBlank();

        JsonNode recallContinuation = recallReceipt.path("continuation");
        assertThat(recallContinuation.path("action").asText())
                .isEqualTo("renderGoalVisualizationThenTeachActiveGoal");
        assertThat(recallContinuation.path("consentRequired").asBoolean()).isFalse();
        assertThat(recallContinuation.path("toolCall").path("name").asText())
                .isEqualTo(OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION);
        JsonNode recallRendererArguments = recallContinuation.path("toolCall").path("arguments");
        long recallSuccessorStateVersion = recallRendererArguments
                .path(OpenAiDeV1McpContractAdapter.EXPECTED_STATE_VERSION)
                .asLong();
        assertThat(recallRendererArguments.size()).isEqualTo(2);
        assertThat(recallRendererArguments.path("goalId").asText())
                .isEqualTo(recallSuccessorGoalId);
        assertThat(recallReceipt.path("stateVersion").asLong())
                .isEqualTo(recallSuccessorStateVersion);
        assertThat(recallReceipt.findValues(OpenAiDeV1McpContractAdapter.LEARNING_SESSION_ID))
                .isEmpty();
        assertThat(recallReceipt.toString()).doesNotContain(resumedLearningSessionId);

        HttpResponse<String> renderRecallSuccessor = callTool(
                accessToken,
                27,
                recallContinuation.path("toolCall").path("name").asText(),
                objectMapper.writeValueAsString(recallRendererArguments),
                resumedLearningSessionId);
        assertMcpPayloadDoesNotExposeIdentity(renderRecallSuccessor, applicationSubject);
        JsonNode renderedRecallSuccessor = result(renderRecallSuccessor).path("structuredContent");
        assertThat(renderedRecallSuccessor.path("stateVersion").asLong())
                .isEqualTo(recallSuccessorStateVersion);
        assertThat(renderedRecallSuccessor.path("goalVisualization").path("goalId").asText())
                .isEqualTo(recallSuccessorGoalId);

        assertLegacyStateIsEmpty();
        assertThat(learningSessionRepository.count()).isEqualTo(2);
        // This separate exam scenario starts in a session whose receipt is still pending.
        verifyCompletionRoute(accessToken, afterPauseSessionId);
        if (!nativeClient) verifyManualPlanGoalSelection(accessToken, afterPauseSessionId);

        HttpResponse<String> revocation = postProfileForm(nativeClient,
                OpenAiDeOAuthConfiguration.REVOCATION_ENDPOINT,
                List.of(
                        Map.entry("client_id", activeClientId),
                        Map.entry("token", refreshToken),
                        Map.entry("token_type_hint", "refresh_token")));
        assertThat(revocation.statusCode()).withFailMessage(revocation.body()).isEqualTo(200);
        OAuth2Authorization revokedAuthorization =
                authorizationService.findByToken(refreshToken, OAuth2TokenType.REFRESH_TOKEN);
        if (nativeClient) {
            assertThat(revokedAuthorization).isNull();
        } else {
            assertThat(revokedAuthorization).isNotNull();
            assertThat(revokedAuthorization.getRefreshToken().isInvalidated()).isTrue();
        }
        assertThat(learningSessionRepository.count())
                .as("OAuth revocation does not revoke the independent learning session")
                .isEqualTo(3);
        assertThat(learnerRepository.findById(PERMANENT_SKILLPILOT_ID))
                .get()
                .extracting(Learner::getSelectedCurriculum)
                .isEqualTo(CURRICULUM_ID);
        assertLegacyStateIsEmpty();
    }

    private ObjectNode readCockpitMastery() throws Exception {
        HttpResponse<String> response = get("/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/mastery");
        assertThat(response.statusCode()).withFailMessage(response.body()).isEqualTo(200);
        JsonNode mastery = objectMapper.readTree(response.body()).path("mastery");
        assertThat(mastery.isObject()).isTrue();
        return (ObjectNode) mastery;
    }

    private String verifySavedLearningCanResumeInANewChat(
            String accessToken, String applicationSubject, String oldSessionId, JsonNode masteryResult)
            throws Exception {
        HttpResponse<String> launch = postJson(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/openai/v1/launch",
                """
                {"communicationLocale":"de","client":"openai-v1-e2e-after-pause",
                 "providerEligibilityConfirmed":true}
                """, Map.of());
        assertMcpPayloadDoesNotExposeIdentity(launch, applicationSubject);
        JsonNode launchBody = objectMapper.readTree(launch.body());
        String newSessionId = launchBody.path("learningSessionId").asText();
        assertThat(newSessionId).startsWith("sps_").hasSize(47).isNotEqualTo(oldSessionId);
        assertThat(launchBody.path("prompt").asText()).contains(newSessionId).doesNotContain(oldSessionId);

        // Read with the fresh WebGUI session using the existing app OAuth grant.
        HttpResponse<String> read = callTool(accessToken, 181, OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                "{}", newSessionId);
        assertMcpPayloadDoesNotExposeIdentity(read, applicationSubject);
        JsonNode context = result(read).path("structuredContent");
        assertThat(context.required("stateVersion")).isEqualTo(masteryResult.required("stateVersion"));
        JsonNode savedContext = masteryResult.required("context");
        assertThat(context.path("requiredAction").asText()).isEqualTo("teachActiveGoal");
        assertThat(context.path("activeGoal")).isEqualTo(savedContext.path("activeGoal"));
        assertThat(context.path("goalVisualization")).isEqualTo(savedContext.path("goalVisualization"));
        assertThat(context.path("nextAllowedTools").valueStream().map(JsonNode::asText).toList())
                .contains(OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION)
                .doesNotContain(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL);

        // Simulate the tool call after the learner explicitly resumes in the new chat.
        String successorGoalId = context.path("activeGoal").path("goalId").asText();
        long successorStateVersion = context.path("stateVersion").asLong();
        String renderArguments = objectMapper.createObjectNode()
                .put("goalId", successorGoalId)
                .put(OpenAiDeV1McpContractAdapter.EXPECTED_STATE_VERSION, successorStateVersion)
                .toString();
        HttpResponse<String> render = callTool(accessToken, 182, OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION,
                renderArguments, newSessionId);
        assertMcpPayloadDoesNotExposeIdentity(render, applicationSubject);
        JsonNode rendered = result(render).path("structuredContent");
        assertThat(rendered.path("stateVersion").asLong()).isEqualTo(successorStateVersion);
        assertThat(rendered.path("goalVisualization").path("goalId").asText()).isEqualTo(successorGoalId);
        return newSessionId;
    }

    private void verifyManualPlanGoalSelection(String accessToken, String sessionId) throws Exception {
        String contextTool = OpenAiDeV1McpContractAdapter.GET_CONTEXT;
        String resumeTool = OpenAiDeV1McpContractAdapter.RESUME_LEARNING_PLAN;
        String chooseTool = OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL;
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var masteryBefore = learnerService.getMastery(PERMANENT_SKILLPILOT_ID);
        String scheduledGoal = null;
        UUID createdPlan = null;
        try {
            for (boolean withSchedule : List.of(false, true)) {
                Learner learner = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();
                learner.setActiveGoalId(null);
                learner.setPendingUnitEntry(null);
                learner.setCompletionWorkflow(null);
                learner.setLearningState(LearningState.FRONTIER);
                learner.setAutoPilot(false);
                learner.setFollowLearningPlans(true);
                learner.setCoachStateRevision(learner.getCoachStateRevision() + 1L);
                learnerRepository.saveAndFlush(learner);
                if (withSchedule) {
                    var plan = learningPlanService.upsert(PERMANENT_SKILLPILOT_ID, MATHEMATICS_CURRICULUM_ID,
                            new LearnerLearningPlanApi.UpsertRequest(0L, "Mathematik", List.of(
                                    new LearnerLearningPlanApi.Block("e2e-manual", "learning", null, "Lernplan",
                                            today.minusDays(7), today, null, List.of(scheduledGoal), null, true))), today);
                    createdPlan = plan.planId();
                }

                long revision = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow().getCoachStateRevision();
                long writes = idempotencyRecordRepository.count();
                JsonNode status = successfulTool(accessToken, 301, contextTool, "{}", sessionId);
                assertThat(status.path("stateVersion").asLong()).isEqualTo(revision);
                assertThat(status.path("learningPlanToday").path("text").asText()).isNotBlank();
                assertThat(idempotencyRecordRepository.count()).isEqualTo(writes);
                assertThat(status.at("/learningPlanToday/guidance/state").asText()).isEqualTo("chooseGoal");
                assertThat(status.path("activeGoal").isMissingNode()).isTrue();
                assertThat(status.path("options").size()).isGreaterThan(1);
                List<String> options = status.path("options").findValuesAsText("id");
                if (withSchedule) assertThat(options).contains(scheduledGoal);
                // The learner chooses through set_skillpilot_active_goal; resume, which would start the plan's
                // next goal (issue #230, ChatGPT since 7 December 2026), is not published here.
                assertThat(status.at("/learningPlanToday/resumeAvailable").asBoolean()).isFalse();
                assertThat(status.path("nextAllowedTools").valueStream().map(JsonNode::asText).toList())
                        .doesNotContain(resumeTool).contains(chooseTool);
                var invalid = objectMapper.createObjectNode().put("goalId", "not-a-published-goal");
                assertToolError(callTool(accessToken, 303, chooseTool, invalid.toString(), sessionId), "STATE_CONFLICT");
                var after = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();
                assertThat(after.getActiveGoalId()).isNull();
                assertThat(after.getCoachStateRevision()).isEqualTo(revision);
                assertThat(idempotencyRecordRepository.count()).isEqualTo(writes);

                if (!withSchedule) {
                    var planScope = learnerService.getPlanningScope(PERMANENT_SKILLPILOT_ID, MATHEMATICS_CURRICULUM_ID);
                    scheduledGoal = options.stream().filter(planScope.openAtomicGoalIds()::contains).findFirst().orElseThrow();
                }
                String selected = withSchedule ? scheduledGoal : options.stream()
                        .filter(id -> !id.equals(options.getFirst())).findFirst().orElseThrow();
                var selection = objectMapper.createObjectNode().put("goalId", selected);
                JsonNode successor = successfulTool(accessToken, 304, chooseTool, selection.toString(), sessionId);
                assertThat(successor.at("/activeGoal/goalId").asText()).isEqualTo(selected);
                assertThat(learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow().getActiveGoalId())
                        .isEqualTo(selected);
                assertThat(learnerService.getMastery(PERMANENT_SKILLPILOT_ID)).isEqualTo(masteryBefore);
            }
        } finally {
            if (createdPlan != null) {
                jdbcOperations.update("DELETE FROM learner_learning_plan WHERE learner_id = ?", PERMANENT_SKILLPILOT_ID);
            }
        }
    }

    private void verifyCompletionRoute(String accessToken, String sessionId) throws Exception {
        String contextTool = OpenAiDeV1McpContractAdapter.GET_CONTEXT;
        String confirmTool = OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT;
        String chooseTool = OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE;
        Map<String, Double> mastery = learnerService.getMastery(PERMANENT_SKILLPILOT_ID);
        JsonNode pending = successfulTool(accessToken, 211, contextTool, "{}", sessionId);
        String ownerReceipt = pending.path("completionContract").path("receiptCapability").asText();
        assertThat(ownerReceipt).isNotBlank();
        String receiptArguments = objectMapper.createObjectNode().put("receiptCapability", ownerReceipt).toString();
        successfulTool(accessToken, 212, confirmTool, receiptArguments, sessionId);
        JsonNode context = successfulTool(accessToken, 213, contextTool, "{}", sessionId);
        long revision = context.path("stateVersion").asLong();
        JsonNode choices = context.path("levelCompletion").path("choices");
        String exam = choices.valueStream().map(JsonNode::asText)
                .filter(choice -> choice.startsWith("Prüfung direkt versuchen: "))
                .findFirst().orElseThrow(() -> new AssertionError("Expected an available mathematics assessment: " + choices));
        String examArguments = objectMapper.createObjectNode().put("choice", exam).toString();
        String wrongPage = objectMapper.createObjectNode().put("choice", exam)
                .put("completionChoicePage", Integer.MAX_VALUE).toString();
        String forged = objectMapper.createObjectNode().put("choice", "Erfundene Prüfung").toString();
        for (String arguments : List.of(wrongPage, forged)) {
            assertToolError(callTool(accessToken, 214, chooseTool, arguments, sessionId), "INVALID_INPUT");
        }
        String extraInput = objectMapper.createObjectNode().put("choice", exam).put("earnedPoints", 10).toString();
        JsonNode rejectedExtraInput = result(callTool(accessToken, 214, chooseTool, extraInput, sessionId), true);
        assertThat(rejectedExtraInput.path("content").findValuesAsText("text"))
                .singleElement().asString().contains("input validation failed", "earnedPoints");
        assertThat(successfulTool(accessToken, 215, contextTool, "{}", sessionId)
                .path("stateVersion").asLong()).isEqualTo(revision);
        JsonNode started = successfulTool(accessToken, 216, chooseTool, examArguments, sessionId);
        assertThat(started.path("stateVersion").asLong()).isGreaterThan(revision);
        assertThat(started.path("context").path("levelCompletion").path("directAssessmentRunning").asBoolean()).isTrue();
        JsonNode activeExam = started.path("context").path("activeGoal");
        assertThat(activeExam.path("goalId").asText()).isNotBlank();
        assertThat(activeExam.path("exam").path("taskContent").asText()).isNotBlank();
        assertThat(started.path("context").path("nextAllowedTools").valueStream().map(JsonNode::asText).toList())
                .contains(chooseTool).doesNotContain(OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL);

        // A deployment changes the receipt fingerprint while the exam still belongs to the old session.
        String workflow = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow().getCompletionWorkflow();
        String binding = objectMapper.readTree(workflow).at("/directAssessment/sessionBinding").asText();
        var owner = learningSessionRepository.findById(binding).orElseThrow();
        String confirmedStamp = owner.getCompletionContract();
        owner.setCompletionContract("confirmed:" + git122CompletionDigest());
        learningSessionRepository.saveAndFlush(owner);
        JsonNode interrupted = successfulTool(accessToken, 227, contextTool, "{}", sessionId);
        assertThat(interrupted.path("requiredAction").asText()).isEqualTo("completionUnavailable");
        assertThat(interrupted.path("completionContract").has("receiptCapability")).isFalse();
        assertThat(interrupted.has("activeGoal")).isFalse();
        assertThat(interrupted.path("instruction").asText())
                .contains("an diese Sitzung gebunden", "Prüfung beenden und pausieren", "ursprüngliche Lernsitzung abläuft");
        assertThat(interrupted.path("stateVersion")).isEqualTo(started.path("stateVersion"));
        assertToolError(callTool(accessToken, 228, confirmTool, receiptArguments, sessionId), "STATE_CONFLICT");

        HttpResponse<String> launch = postJson(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/openai/v1/launch",
                """
                {"communicationLocale":"de","client":"openai-completion-other-session",
                 "providerEligibilityConfirmed":true}
                """, Map.of());
        assertThat(launch.statusCode()).withFailMessage(launch.body()).isEqualTo(200);
        String otherSessionId = objectMapper.readTree(launch.body()).path("learningSessionId").asText();
        JsonNode otherPending = successfulTool(accessToken, 217, contextTool, "{}", otherSessionId);
        assertThat(otherPending.path("learningState").asText()).isEqualTo("completionContractPaused");
        assertThat(otherPending.path("activeGoal").isMissingNode()).isTrue();
        assertToolError(callTool(accessToken, 218, confirmTool, receiptArguments, otherSessionId), "STATE_CONFLICT");
        String otherReceipt = otherPending.path("completionContract").path("receiptCapability").asText();
        assertThat(otherReceipt).isNotBlank().isNotEqualTo(ownerReceipt);
        successfulTool(accessToken, 219, confirmTool,
                objectMapper.createObjectNode().put("receiptCapability", otherReceipt).toString(), otherSessionId);
        JsonNode foreignContext = successfulTool(accessToken, 220, contextTool, "{}", otherSessionId);
        assertThat(foreignContext.path("activeGoal").isMissingNode()).isTrue();
        assertThat(foreignContext.path("levelCompletion").path("choices").isEmpty()).isTrue();
        String pause = objectMapper.createObjectNode().put("choice", "Prüfung beenden und pausieren").toString();
        assertToolError(callTool(accessToken, 221, chooseTool, pause, otherSessionId), "INVALID_INPUT");

        assertThat(foreignContext.path("levelCompletion").path("notice").asText()).contains("anderen Coach-Sitzung");
        assertThat(learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow().getCompletionWorkflow())
                .isEqualTo(workflow);
        assertThat(learnerService.getMastery(PERMANENT_SKILLPILOT_ID)).isEqualTo(mastery);
        // Restore the fixture to exercise the supported owner's neutral exit and grading below.
        owner.setCompletionContract(confirmedStamp);
        learningSessionRepository.saveAndFlush(owner);
        JsonNode paused = successfulTool(accessToken, 222, chooseTool, pause, sessionId).path("context");
        assertThat(paused.path("activeGoal").isMissingNode()).isTrue();
        assertThat(paused.path("levelCompletion").path("paused").asBoolean()).isTrue();
        assertThat(paused.path("levelCompletion").path("directAssessmentRunning").asBoolean()).isFalse();
        String leave = objectMapper.createObjectNode().put("choice", "Zur normalen Lernansicht").toString();
        successfulTool(accessToken, 223, chooseTool, leave, sessionId);
        assertThat(learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow().getCompletionWorkflow()).isNull();
        assertThat(learnerService.getMastery(PERMANENT_SKILLPILOT_ID)).isEqualTo(mastery);

        JsonNode retried = successfulTool(accessToken, 224, chooseTool, examArguments, sessionId).path("context");
        String examId = retried.path("activeGoal").path("goalId").asText();
        assertThat(examId).isEqualTo(activeExam.path("goalId").asText());
        JsonNode evaluation = successfulTool(accessToken, 225, OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION,
                objectMapper.createObjectNode().put("goalId", examId).toString(), sessionId);
        double passingPoints = evaluation.path("scoring").path("passingPoints").asDouble();
        assertThat(passingPoints).isPositive();
        String passArguments = objectMapper.createObjectNode().put("goalId", examId)
                .put("evaluationCapability", evaluation.path("evaluationCapability").asText())
                .put("earnedPoints", passingPoints).toString();
        successfulTool(accessToken, 226, OpenAiDeV1McpContractAdapter.SET_MASTERY, passArguments, sessionId);
        assertThat(learnerService.getMastery(PERMANENT_SKILLPILOT_ID)).containsEntry(examId, 1.0);
        assertThat(jdbcOperations.queryForObject(
                "SELECT earned_points FROM verified_exam_pass WHERE learner_id = ? AND goal_id = ?",
                Double.class, PERMANENT_SKILLPILOT_ID, examId)).isEqualTo(passingPoints);
    }

    private static final String MOMENTUM_FOCUS_ID =
            "composition:de-he-gym-sekii-physics-lk:structure:physics-e2-momentum";

    private void configureHessianReviewSubject(String subject, String course) {
        learnerService.restartPersonalization(PERMANENT_SKILLPILOT_ID);
        for (String value : List.of("DE-HE", "G9", "SekII", subject, "COMPLETE_GROUP", course)) {
            var plan = learnerService.getPersonalizationPlan(PERMANENT_SKILLPILOT_ID);
            var choice = plan.options().stream().filter(option ->
                    value.equals(option.scopeValue()) || value.equals(option.filterId())
                    || (value.equals(option.landscapeId()) && option.filterId() == null)
                    || value.equals(option.kind().name())).findFirst()
                    .orElseThrow(() -> new AssertionError("Missing personalization choice " + value + " in " + plan.options()));
            learnerService.patchPersonalCurriculum(PERMANENT_SKILLPILOT_ID, Map.of(), List.of(), List.of(), choice.optionId());
        }
        assertThat(learnerService.getPersonalizationPlan(PERMANENT_SKILLPILOT_ID).stage().name()).isEqualTo("COMPLETE");
    }

    private String prepareFreshPhysicsLearner() throws Exception {
        learnerService.setPreferences(PERMANENT_SKILLPILOT_ID, "SEQUENTIAL", false, null, false, false);
        configureHessianReviewSubject(PHYSICS_CURRICULUM_ID, "LK");
        assertThat(masteryRepository.findByLearner_SkillpilotId(PERMANENT_SKILLPILOT_ID)).isEmpty();
        return authorizeReviewClient(false, CLIENT_ID, CALLBACK).path("access_token").asText();
    }

    @Test
    void subjectFocusOffersPhysicsOrientationThenBothNestedOpeningsBeforeMomentum() throws Exception {
        String token = prepareFreshPhysicsLearner();
        String session = startReviewSession("guided-physics");
        JsonNode context = successfulTool(token, 400, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        for (String opening : List.of(PHYSICS_ORIENTATION_ID, E2_OPENING_ID, MOMENTUM_OPENING_ID)) {
            JsonNode opened = activateReviewGoal(token, session, context, opening);
            assertThat(opened.at("/activeGoal/goalId").asText()).isEqualTo(opening);
            assertThat(opened.path("interactionMode").asText()).isEqualTo("orientation");
            context = successfulTool(token, 405, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                    objectMapper.createObjectNode().put("goalId", opening).toString(), session).path("context");
            assertThat(context.path("cardStep").path("dueCards").asInt()).isZero();
        }
        JsonNode momentum = activateReviewGoal(token, session, context, MOMENTUM_ID);
        assertThat(momentum.at("/activeGoal/goalId").asText()).isEqualTo(MOMENTUM_ID);
        JsonNode saved = successfulTool(token, 406, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                objectMapper.createObjectNode().put("goalId", MOMENTUM_ID).toString(), session);
        assertThat(saved.at("/context/cardStep/dueCards").asInt()).isEqualTo(1);
    }

    @Test
    void p3FreshPhysicsLearnerPractisesAndChecksTheReleasedUnitCard() throws Exception {
        ReviewSample sample = ReviewSample.prepare("P3", port, objectMapper);
        String token = authorizeReviewClient(false, CLIENT_ID, CALLBACK).required("access_token").asText();
        String session = sample.startLearning();
        assertThat(persistedScopeGoalIds(sample.learnerId())).containsExactly(MOMENTUM_FOCUS_ID);
        JsonNode initial = readReviewStartContext(token, session);
        assertThat(initial.has("activeGoal")).as("initial context: %s", initial).isFalse();
        assertThat(initial.path("cardStep").path("dueCards").asInt()).isZero();
        String openingTitle = "Zwei Gleiter vor dem Zusammenstoß";
        String momentumTitle = "Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen";
        assertThat(initial.path("options").findValuesAsText("label")).containsExactly(openingTitle);
        JsonNode startOpening = successfulTool(token, 402, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        JsonNode opening = selectReviewGoalFromContext(token, session, startOpening, MOMENTUM_OPENING_ID, openingTitle);
        assertThat(opening.path("interactionMode").asText()).isEqualTo("orientation");
        // Interest in the gliders closes the opening positively. Only the next learner reply saves it.
        JsonNode reaction = successfulTool(token, 403, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        assertThat(reaction.at("/activeGoal/goalId").asText()).isEqualTo(MOMENTUM_OPENING_ID);
        assertThat(masteryRepository.findByLearner_SkillpilotId(sample.learnerId())).isEmpty();
        successfulTool(token, 404, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        JsonNode afterOpening = successfulTool(token, 405, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                objectMapper.createObjectNode().put("goalId", MOMENTUM_OPENING_ID).toString(), session).path("context");
        assertThat(afterOpening.path("cardStep").path("dueCards").asInt()).isZero();
        assertThat(afterOpening.path("options").findValuesAsText("label")).as("after opening: %s", afterOpening)
                .containsExactly(momentumTitle);
        JsonNode choose = successfulTool(token, 4051, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        selectReviewGoalFromContext(token, session, choose, MOMENTUM_ID, momentumTitle);
        JsonNode evidence = successfulTool(token, 4052, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        assertThat(evidence.at("/activeGoal/goalId").asText()).isEqualTo(MOMENTUM_ID);
        JsonNode afterUnderstanding = successfulTool(token, 406, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                objectMapper.createObjectNode().put("goalId", MOMENTUM_ID).toString(), session).path("context");
        JsonNode step = afterUnderstanding.path("cardStep");
        assertThat(step.path("dueCards").asInt()).as("card step after mastery: %s", step).isEqualTo(1);
        assertThat(step.path("boxCards").asInt()).isEqualTo(1);
        assertThat(step.path("proposeCheck").asBoolean()).isFalse();
        assertThat(step.has("checkAction")).isFalse();
        assertThat(step.path("instruction").asText()).contains("the check opens tomorrow");

        // The learner agrees to practise after the result feedback.
        JsonNode practiceContext = successfulTool(token, 4061, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        JsonNode practiceAction = practiceContext.at("/cardStep/practiceAction");
        assertThat(practiceAction.path("tool").asText()).isEqualTo(OpenAiDeV1McpContractAdapter.START_MEMORY_PRACTICE);
        JsonNode practice = result(callTool(token, 407, practiceAction.path("tool").asText(),
                practiceAction.path("arguments").toString(), session));
        JsonNode component = practice.path("_meta").path("skillpilotMemoryCard");
        JsonNode cards = component.path("cardBatch").path("cards");
        assertThat(cards).hasSize(1);
        assertThat(cards.get(0).path("id").asText()).isEqualTo("physics_e_cov_092");
        assertThat(cards.get(0).path("front").asText()).contains("Gesamtimpuls zweier Körper");
        assertThat(practice.path("structuredContent").toString()).doesNotContain("Gesamtimpuls zweier Körper", "reviewCapability");
        Map<String, Double> previousMastery = learnerService.getMastery(sample.learnerId());
        JsonNode card = cards.get(0);
        String reviewTool = OpenAiDeV1McpContractAdapter.REVIEW_MEMORY_PRACTICE_CARD;
        String reviewArguments = objectMapper.createObjectNode().put("goalId", practiceAction.at("/arguments/goalId").asText())
                .put("cardId", card.path("id").asText()).put("reviewCapability", card.path("reviewCapability").asText())
                .put("rating", "known").toString();
        long ratedVersion = successfulTool(token, 408, reviewTool, reviewArguments, session).required("stateVersion").asLong();
        // callTool supplies the current revision and a fresh clientRequestId for each rating.
        JsonNode refused = result(callTool(token, 4081, reviewTool, reviewArguments, session), true);
        assertThat(refused.at("/structuredContent/code").asText()).isEqualTo("STATE_CONFLICT");
        assertThat(refused.at("/_meta/skillpilotMemoryCardError").asText()).isEqualTo("CARD_NOT_DUE");
        assertThat(refused.at("/structuredContent/stateVersion").asLong(-1)).isEqualTo(ratedVersion);
        ObjectNode reload = practiceAction.required("arguments").deepCopy();
        reload.put("expectedStateVersion", ratedVersion);
        JsonNode refreshed = result(callTool(token, 4082, practiceAction.required("tool").asText(), reload.toString(), session));
        assertThat(refreshed.at("/structuredContent/stateVersion").asLong(-1)).isEqualTo(ratedVersion);
        assertThat(refreshed.at("/structuredContent/completed").asBoolean()).isTrue();
        assertThat(refreshed.required("_meta").required("skillpilotMemoryCard").required("cardBatch").required("cards")).isEmpty();
        JsonNode afterPractice = successfulTool(token, 409, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        assertThat(afterPractice.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(afterPractice.at("/cardStep/boxCards").asInt()).isEqualTo(1);
        assertThat(afterPractice.at("/cardStep/proposeCheck").asBoolean()).isFalse();
        assertThat(learnerService.getMastery(sample.learnerId())).isEqualTo(previousMastery);

        // P3 ends with a fresh context for the learner's request to check today's card.
        assertThat(afterPractice.path("cardStep").has("checkAction")).isFalse();
        assertThat(afterPractice.at("/cardStep/instruction").asText()).contains("the check opens tomorrow");
        assertThat(afterPractice.required("stateVersion").asLong()).isEqualTo(ratedVersion);

        // Separate follow-up with the same learner on the next calendar day.
        com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome(jdbcOperations, sample.learnerId());
        JsonNode nextDay = successfulTool(token, 4090, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        JsonNode checkAction = nextDay.at("/cardStep/checkAction");
        assertThat(checkAction.path("tool").asText()).isEqualTo(OpenAiDeV1McpContractAdapter.START_RECALL);
        // A session alone must not start the unit check, even with one card and one available unit.
        assertToolError(callTool(token, 4091, OpenAiDeV1McpContractAdapter.START_RECALL, "{}", session),
                "INVALID_INPUT");
        assertThat(learnerService.getMastery(sample.learnerId())).isEqualTo(previousMastery);
        JsonNode prompts = successfulTool(token, 410, checkAction.path("tool").asText(),
                checkAction.path("arguments").toString(), session);
        assertThat(prompts.path("cards")).hasSize(1);
        assertThat(prompts.path("cards").get(0).path("prompt").asText()).isEqualTo(card.path("front").asText());
        assertThat(prompts.toString()).doesNotContain("p_1=m_1v_1");
        successfulTool(token, 4101, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        JsonNode answers = successfulTool(token, 411, OpenAiDeV1McpContractAdapter.GET_RECALL_ANSWERS,
                objectMapper.createObjectNode().put("batchCapability", prompts.path("batchCapability").asText())
                        .toString(), session);
        assertThat(answers.path("answers")).hasSize(1);
        assertThat(answers.path("answers").get(0).path("expectedAnswer").asText())
                .contains("p_1=m_1v_1", "p_2=m_2v_2", "P=p_1+p_2");
        successfulTool(token, 4111, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        ObjectNode record = objectMapper.createObjectNode().put("gradingCapability",
                answers.path("gradingCapability").asText());
        record.putArray("assessments").addObject().put("passed", true);
        JsonNode receipt = successfulTool(token, 412, OpenAiDeV1McpContractAdapter.RECORD_RECALL_RESULTS,
                record.toString(), session);
        assertThat(receipt.path("savedAssessments").asInt()).isEqualTo(1);
        assertThat(receipt.path("passedAssessments").asInt()).isEqualTo(1);
        assertThat(receipt.path("masterySaved").asBoolean()).isFalse();
        assertThat(receipt.at("/continuation/action").asText()).isEqualTo("returnToUnitContext");
        assertThat(learnerService.getMastery(sample.learnerId())).isEqualTo(previousMastery);
        assertThat(receipt.at("/continuation/consentRequired").asBoolean()).isTrue();
        JsonNode afterRecall = receipt.required("context");
        // In this unit, signed momentum now opens impulse independently of conservation.
        // The card checks signed momentum alone. Impulse remains a next choice.
        String impulseId = "e790de73-f8e5-4027-bc05-9f12a0e8c9cb";
        assertThat(previousMastery).containsEntry(MOMENTUM_ID, 1.0).doesNotContainKey(impulseId);
        assertThat(afterRecall.path("options").findValuesAsText("label")).containsExactly(
                "Mittlere resultierende Kraft aus der Impulsänderung bestimmen", "Impulserhaltung", "Kraftstoß");
        assertThat(afterRecall.path("options").findValuesAsText("id")).containsExactly(
                "ecbaa101-cb10-5da3-9368-ae40ff587d74", "839ecc8f-3a60-418b-bc92-64bfeef33824", impulseId);
        assertThat(afterRecall.path("options").findValuesAsText("id"))
                .isEqualTo(afterPractice.path("options").findValuesAsText("id"));
        assertThat(afterRecall.at("/cardStep/boxCards").asInt()).isZero();
        assertThat(afterRecall.at("/cardStep/checkAction").isMissingNode()).isTrue();
    }

    private JsonNode selectReviewGoalFromContext(String token, String session, JsonNode context, String goalId,
            String title) throws Exception {
        JsonNode offered = context.required("options").valueStream()
                .filter(option -> goalId.equals(option.path("id").asText())).findFirst()
                .orElseThrow(() -> new AssertionError("Goal was not offered: " + title + " in " + context.path("options")));
        assertThat(offered.required("label").asText()).isEqualTo(title);
        JsonNode active = successfulTool(token, 4020, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                objectMapper.createObjectNode().put("goalId", offered.required("id").asText()).toString(), session);
        assertThat(active.at("/activeGoal/goalId").asText()).isEqualTo(goalId);
        assertThat(active.at("/activeGoal/title").asText()).isEqualTo(title);
        assertThat(active.has("goalVisualization")).isFalse();
        return active;
    }

    @Test
    void p2GrowthInterestClosesTheUpperStageOrientationAndRendersTheNextGoal() throws Exception {
        String orientation = "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2";
        String foundation = "65365dce-f33f-49d8-9516-42f75883aa86";
        ReviewSample sample = ReviewSample.prepare("P2", port, objectMapper);
        String token = authorizeReviewClient(false, CLIENT_ID, CALLBACK).required("access_token").asText();
        String session = sample.startLearning();
        JsonNode start = readReviewStartContext(token, session);
        assertThat(start.at("/activeGoal/goalId").asText()).isEqualTo(orientation);
        assertThat(start.at("/orientationOutlook/paths").valueStream()
                .filter(path -> "change-and-models".equals(path.path("pathId").asText()))
                .map(path -> path.path("title").asText()).toList())
                .containsExactly("Veränderung, Wachstum und Modelle");
        assertThat(masteryRepository.findByLearner_SkillpilotId(sample.learnerId())).isEmpty();
        renderReviewGoal(token, session, start, start.required("stateVersion").asLong());

        // The interest, example, graph question and separate closing reply each start from fresh context.
        for (int id = 450; id < 454; id++) {
            JsonNode context = successfulTool(token, id, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
            assertThat(context.at("/activeGoal/goalId")).isEqualTo(start.at("/activeGoal/goalId"));
            assertThat(context.required("stateVersion")).isEqualTo(start.required("stateVersion"));
            assertThat(context.required("instruction").asText())
                    .contains("status=updated", "savedGoalId", "savedMastery=1", "context.activeGoal.title");
        }
        JsonNode saved = successfulTool(token, 454, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                objectMapper.createObjectNode().put("goalId", orientation)
                        .put("orientationPathId", "change-and-models").toString(), session);
        assertThat(saved.required("status").asText()).isEqualTo("updated");
        assertThat(saved.required("savedGoalId").asText()).isEqualTo(orientation);
        assertThat(saved.required("savedMastery").asDouble()).isEqualTo(1.0);
        JsonNode successor = saved.required("context");
        assertThat(successor.at("/activeGoal/title").asText()).isEqualTo("Warum Mathematik? – Entdecken, Muster & Alltag");
        assertThat(masteryRepository.findByLearner_SkillpilotId(sample.learnerId()))
                .singleElement().satisfies(row -> assertThat(row.getId().getGoalKey()).isEqualTo(orientation));
        assertThat(successor.at("/activeGoal/goalId").asText()).as("successor: %s", successor)
                .isEqualTo(foundation);
        renderReviewGoal(token, session, successor, saved.required("stateVersion").asLong());
    }

    @Test
    void p4PreparedGrundkursExamUsesItsPrivateRubricAndSavesTheCompleteSubmissionOnce() throws Exception {
        String examId = "53de0639-c08b-53dc-8f70-9b519b7ecbbd";
        String examFocus = "9ad83149-3cb7-5b87-a617-3eae3715a50c";
        ReviewSample sample = ReviewSample.prepare("P4", port, objectMapper);
        String token = authorizeReviewClient(false, CLIENT_ID, CALLBACK).required("access_token").asText();
        String session = sample.startLearning();
        JsonNode start = readReviewStartContext(token, session);
        assertThat(persistedScopeGoalIds(sample.learnerId())).containsExactly(examFocus);
        assertThat(start.at("/activeGoal/goalId").asText()).isEqualTo(examId);
        assertThat(start.at("/activeGoal/exam/hasImage").asBoolean()).isTrue();
        assertThat(start.at("/activeGoal/exam/taskContent").asText())
                .contains("Algenteppich", "Anfangszustand")
                .doesNotContain("![", "image2.de.png");
        assertThat(start.findValue("solutionContent")).isNull();
        assertThat(start.findValue("evaluationCapability")).isNull();
        String renderer = OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION;
        assertThat(start.required("nextAllowedTools").valueStream().map(JsonNode::asText).toList())
                .contains(renderer);
        assertThat(start.at("/goalVisualization/goalId").asText()).isEqualTo(examId);
        assertThat(start.at("/goalVisualization/imageUrl").asText())
                .isEqualTo("https://skillpilot.test/ai-assets/abi/2026_1/image2.de.png");
        long examVersion = start.required("stateVersion").asLong();
        String renderArguments = objectMapper.createObjectNode().put("goalId", examId)
                .put("expectedStateVersion", examVersion).toString();
        JsonNode rendered = successfulTool(token, 460, renderer, renderArguments, session);
        assertThat(rendered.required("goalVisualization")).isEqualTo(start.required("goalVisualization"));
        assertThat(rendered.required("stateVersion").asLong()).isEqualTo(examVersion);
        assertThat(masteryRepository.findByLearner_SkillpilotId(sample.learnerId())).isEmpty();

        // The protected rubric opens only on the complete five-part submission.
        successfulTool(token, 461, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        JsonNode evaluation = successfulTool(token, 462, OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION,
                objectMapper.createObjectNode().put("goalId", examId).toString(), session);
        assertThat(evaluation.at("/scoring/passingPoints").asInt()).isEqualTo(13);
        assertThat(evaluation.at("/scoring/maxPoints").asInt()).isEqualTo(25);
        assertThat(evaluation.at("/scoring/steps").valueStream()
                .map(step -> step.required("points").asInt()).toList()).containsExactly(3, 4, 8, 6, 4);
        JsonNode saved = successfulTool(token, 463, OpenAiDeV1McpContractAdapter.SET_MASTERY,
                objectMapper.createObjectNode().put("goalId", examId).put("earnedPoints", 25)
                        .put("evaluationCapability", evaluation.required("evaluationCapability").asText()).toString(),
                session);
        assertThat(saved.at("/completionHandoff/earnedPoints").asInt()).isEqualTo(25);
        assertThat(learnerService.getMastery(sample.learnerId())).containsEntry(examId, 1.0);
        // Result feedback and the learner's subsequent agreement precede any successor teaching.
        JsonNode continued = successfulTool(token, 464, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        assertThat(continued.at("/activeGoal/goalId").asText()).isEqualTo("377e1f12-c134-50bb-a0a8-d3536cfee1ef");
        assertThat(continued.at("/activeGoal/goalId")).isEqualTo(saved.at("/context/activeGoal/goalId"));
        assertThat(continued.at("/activeGoal/title").asText()).isEqualTo("B2 (Analysis – \"Der Bremstest\", 25 BE)");
        assertThat(saved.at("/completionHandoff/successorGoalTitle")).isEqualTo(continued.at("/activeGoal/title"));
        assertThat(continued.at("/activeGoal/exam/taskContent").asText()).isNotBlank();
        assertThat(continued.has("goalVisualization")).isFalse();
        assertThat(continued.required("nextAllowedTools").valueStream().map(JsonNode::asText).toList())
                .doesNotContain(renderer);
        assertToolError(callTool(token, 465, renderer, renderArguments, session), "STATE_VERSION_CONFLICT");
    }

    private void renderReviewGoal(String token, String session, JsonNode context, long revision) throws Exception {
        String goalId = context.required("activeGoal").required("goalId").asText();
        assertThat(context.at("/goalVisualization/goalId").asText()).isEqualTo(goalId);
        JsonNode rendered = successfulTool(token, 455, OpenAiDeV1McpContractAdapter.RENDER_GOAL_VISUALIZATION,
                objectMapper.createObjectNode().put("goalId", goalId).put("expectedStateVersion", revision).toString(),
                session);
        assertThat(rendered.at("/goalVisualization/goalId").asText()).isEqualTo(goalId);
    }

    @Test
    void p5FreshHessianMathematicsLearnerCanWidenFromEOneToThePublishedParent() throws Exception {
        ReviewSample sample = ReviewSample.prepare("P5", port, objectMapper);
        assertThat(persistedScopeGoalIds(sample.learnerId())).containsExactly(E_ONE_FOCUS_ID);
        String token = authorizeReviewClient(false, CLIENT_ID, CALLBACK).path("access_token").asText();
        String session = sample.startLearning();
        JsonNode before = readReviewStartContext(token, session);
        assertThat(before.hasNonNull("activeGoal")).isFalse();
        // Expanding terms is offered first. Factoring needs it, and rational expressions
        // need factoring, so both wait. Unlike the historical replay, there is no notation preparation (9278bc5e) because its last Hessian
        // LK consumer, "Begriffe präzise verwenden" (4a53a441), now requires 50b9426f.
        assertThat(before.required("frontier")).hasSize(7);
        assertThat(before.required("frontier").findValuesAsText("goalId")).containsExactlyInAnyOrder(
                "80c232f1-8f72-5829-9dbe-5a610ccab3be",
                "2bb4bb91-7929-483a-b735-44275f6b5cdc",
                "74dc4b0d-a167-564c-bdc1-5cf510aee280",
                "19f170e4-b88f-4c06-b72a-ce6923748bb4",
                "f242a3e8-55a3-492e-8354-b81b24cdbb78",
                "8dd9f210-2683-5902-acab-e3be22725232",
                "4ac925cf-3862-4810-be2a-d92efff7d735");
        Map<String, Double> mastery = learnerService.getMastery(sample.learnerId());
        assertThat(masteryRepository.findByLearner_SkillpilotId(sample.learnerId())).isEmpty();

        String target = "{\"target\":\"scope\"}";
        successfulTool(token, 420, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        JsonNode options = successfulTool(token, 421, OpenAiDeV1McpContractAdapter.GET_NAVIGATION, target, session);
        JsonNode nearest = options.path("options").get(0);
        assertThat(nearest.path("label").asText()).isEqualTo("Einführungsphase");
        assertThat(optionGoalIds(nearest)).containsExactly(E_PHASE_SCOPE_ID);
        assertThat(persistedScopeGoalIds(sample.learnerId())).containsExactly(E_ONE_FOCUS_ID);
        assertThat(learnerService.getMastery(sample.learnerId())).isEqualTo(mastery);

        successfulTool(token, 424, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        JsonNode refreshed = successfulTool(token, 422, OpenAiDeV1McpContractAdapter.GET_NAVIGATION, target, session);
        assertThat(refreshed.path("options").get(0)).isEqualTo(nearest);
        JsonNode after = successfulTool(token, 423, OpenAiDeV1McpContractAdapter.SET_SCOPE,
                scopeArguments(optionGoalIds(refreshed.path("options").get(0))), session);
        assertThat(after.hasNonNull("activeGoal")).isFalse();
        assertThat(after.path("frontier").findValuesAsText("title")).containsExactly("Warum Mathematik? – Denken, Muster & Zukunft");
        assertThat(after.path("curriculum")).isEqualTo(before.path("curriculum"));
        assertThat(persistedScopeGoalIds(sample.learnerId())).containsExactly(E_PHASE_SCOPE_ID);
        assertThat(learnerService.getMastery(sample.learnerId())).isEqualTo(mastery);
    }

    @Test
    void runningSessionWithTheGit122ReceiptKeepsItsExpiryAndOrdinaryGoalSelection() throws Exception {
        String token = authorizeReviewClient(false, CLIENT_ID, CALLBACK).path("access_token").asText();
        String session = startReviewSession("contract-cutover");
        learnerService.setPreferences(PERMANENT_SKILLPILOT_ID, null, true, null);
        var stored = learningSessionRepository.findAll().getFirst();
        Instant expires = stored.getExpiresAt();
        String historicalDigest = git122CompletionDigest();
        assertThat(stored.getCompletionContract()).isNotEqualTo("pending:" + historicalDigest);
        for (String prefix : List.of("pending:", "confirmed:")) {
            stored.setCompletionContract(prefix + historicalDigest);
            learningSessionRepository.saveAndFlush(stored);
            JsonNode context = successfulTool(token, 430, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
            assertThat(context.has("completionContract")).isFalse();
            assertThat(context.required("instruction").asText()).contains("AutoPilot hat goalId=");
            assertThat(context.has("activeGoal")).isFalse();
            assertThat(context.path("nextAllowedTools").valueStream().map(JsonNode::asText))
                    .doesNotContain(OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE);
        }
        JsonNode options = successfulTool(token, 431, OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                "{\"target\":\"goal\"}", session);
        String goalId = options.required("options").get(0).required("id").asText();
        JsonNode successor = successfulTool(token, 432, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                objectMapper.createObjectNode().put("goalId", goalId).toString(), session);
        assertThat(successor.at("/activeGoal/goalId").asText()).isEqualTo(goalId);
        assertThat(learningSessionRepository.findById(stored.getTokenHash()).orElseThrow().getExpiresAt())
                .isEqualTo(expires);
    }

    @org.junit.jupiter.params.ParameterizedTest
    @org.junit.jupiter.params.provider.ValueSource(booleans = {false, true})
    @org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable(named = "SKILLPILOT_OPENAI_EXAM_OBSERVATIONS", matches = ".+")
    void codexAlgebraU1ExamFeedback(boolean autoPilot) throws Exception {
        final String course = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
        final String exam = "630c42c7-64d5-56eb-9f17-3071cc31cdb9";
        final String title = "Abschlussaufgabe · Was die Elimination zeigt";
        assertThat(System.getenv("CI")).isNullOrEmpty();
        Learner learner = learnerRepository.findById(PERMANENT_SKILLPILOT_ID).orElseThrow();
        learner.setSelectedCurriculum(course);
        learner.setPersonalCurriculum(objectMapper.writeValueAsString(Map.of(course, Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", course, "completedOptionIds", List.of(), "migrationCompleted", true))));
        learner.setStrictMode(true);
        learner.setAutoPilot(autoPilot);
        learner.setLearningStrategy("SEQUENTIAL");
        learnerRepository.saveAndFlush(learner);
        String token = authorizeReviewClient(false, CLIENT_ID, CALLBACK).required("access_token").asText();
        String session = startReviewSession("u1-exam");
        JsonNode context = readReviewStartContext(token, session);
        assertThat(learnerService.getMastery(PERMANENT_SKILLPILOT_ID).values()).allMatch(value -> value == 0.0);
        String choice = null;
        int page = 1;
        do {
            for (var option : context.at("/levelCompletion/choices")) {
                if (option.asText().startsWith("Prüfung direkt versuchen: ") && option.asText().contains(title)) choice = option.asText();
            }
            if (choice != null) break;
            page = context.at("/levelCompletion/choicePagination/nextPage").asInt();
            if (page > 0) context = successfulTool(token, 501, OpenAiDeV1McpContractAdapter.GET_CONTEXT,
                    objectMapper.createObjectNode().put("completionChoicePage", page).toString(), session);
        } while (page > 0);
        assertThat(choice).as("U1 exam offered by actual frontier: %s", context.path("levelCompletion")).isNotNull();
        JsonNode started = successfulTool(token, 502, OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE,
                objectMapper.createObjectNode().put("choice", choice).put("completionChoicePage", page).toString(), session).required("context");
        assertThat(started.at("/activeGoal/goalId").asText()).isEqualTo(exam);
        assertThat(started.at("/activeGoal/exam/taskContent").asText()).contains("Multiplikatoren", "reelle");
        var history = objectMapper.createArrayNode();
        var observation = objectMapper.createObjectNode().put("provider", "openai").put("runtime", "codex-cli-loopback-h2").put("autoPilot", autoPilot)
                .put("examGoalId", exam).put("entry", "Synthetic account with zero prior mastery; completion receipt confirmed; direct assessment selected from the published choices before the observed exchange.")
                .put("entryActiveGoalId", exam).put("entryVerifiedExamPassCount", 0);
        var binding = OpenAiCodexExamProbe.sourceBindings();
        observation.set("sourceFiles", objectMapper.valueToTree(binding));
        observation.put("startedAt", Instant.now().toString());
        var turns = observation.putArray("turns");
        Path directory = Path.of(System.getenv("SKILLPILOT_OPENAI_EXAM_OBSERVATIONS"));
        Files.createDirectories(directory);
        Path output = directory.resolve(autoPilot ? "autopilot.json" : "manual.json");
        assertThat(Files.exists(output)).as("Use a new observations directory to preserve previous runs").isFalse();
        for (var prompt : OpenAiCodexExamProbe.messages().entrySet()) {
            int before = jdbcOperations.queryForObject("SELECT COUNT(*) FROM verified_exam_pass WHERE learner_id = ? AND goal_id = ?", Integer.class, PERMANENT_SKILLPILOT_ID, exam);
            var input = objectMapper.createObjectNode().put("port", port).put("learningSessionId", session).put("accessToken", token)
                    .put("archive", System.getenv("SKILLPILOT_OPENAI_TEST_ZIP")).put("phase", prompt.getKey()).put("examId", exam).put("learnerMessage", prompt.getValue());
            input.set("history", history);
            JsonNode actual = OpenAiCodexExamProbe.turn(objectMapper, input);
            context = successfulTool(token, 510, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
            var points = jdbcOperations.queryForList("SELECT earned_points FROM verified_exam_pass WHERE learner_id = ? AND goal_id = ?", Double.class, PERMANENT_SKILLPILOT_ID, exam);
            var turn = turns.addObject().put("phase", prompt.getKey()).put("learnerMessage", prompt.getValue())
                    .put("verifiedExamPassCountBefore", before).put("verifiedExamPassCount", points.size());
            turn.set("activeGoalId", context.at("/activeGoal/goalId").isMissingNode() ? objectMapper.nullNode() : context.at("/activeGoal/goalId"));
            turn.set("coachMessages", actual.required("coachMessages")); turn.set("calls", actual.required("calls"));
            turn.set("storedScores", objectMapper.valueToTree(points));
            if (!points.isEmpty()) {
                var receipt = jdbcOperations.queryForMap("SELECT earned_points, max_points, passing_points, material_fingerprint, task_revision, rubric_revision FROM verified_exam_pass WHERE learner_id = ? AND goal_id = ?", PERMANENT_SKILLPILOT_ID, exam);
                observation.set("savedPass", objectMapper.valueToTree(Map.of("earnedPoints", receipt.get("earned_points"), "maxPoints", receipt.get("max_points"), "passingPoints", receipt.get("passing_points"), "fingerprint", receipt.get("material_fingerprint"), "taskRevision", receipt.get("task_revision"), "rubricRevision", receipt.get("rubric_revision"))));
            }
            turn.set("completionChoices", context.at("/levelCompletion/choices"));
            turn.set("nextAllowedTools", context.path("nextAllowedTools"));
            observation.set("archiveSha256", actual.required("archiveSha256"));
            observation.set("hostVersion", actual.required("hostVersion"));
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(output.toFile(), observation);
            history.addObject().put("role", "user").put("content", prompt.getValue());
            for (var message : actual.required("coachMessages")) history.addObject().put("role", "assistant").put("content", message.asText());
            if (List.of("present", "fail").contains(prompt.getKey())) { assertThat(points).isEmpty(); assertThat(turn.path("activeGoalId").asText()).isEqualTo(exam); }
            else assertThat(points).containsExactly(15.0);
            if (prompt.getKey().equals("fail")) assertThat(actual.required("calls").valueStream().map(JsonNode::asText)).contains(OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION);
            if (prompt.getKey().equals("continue")) assertThat(turn.path("activeGoalId").asText("")).isNotBlank().isNotEqualTo(exam);
        }
        assertThat(OpenAiCodexExamProbe.sourceBindings()).isEqualTo(binding);
        observation.put("completedAt", Instant.now().toString());
        objectMapper.writerWithDefaultPrettyPrinter().writeValue(output.toFile(), observation);
    }

    private String git122CompletionDigest() throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(
                (installedFingerprint + "\0" + completionProfiles.generation()).getBytes(StandardCharsets.UTF_8)));
    }

    private JsonNode readReviewStartContext(String token, String session) throws Exception {
        JsonNode pending = successfulTool(token, 391, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        assertThat(pending.at("/completionContract/status").asText()).isEqualTo("pending");
        String receipt = pending.required("completionContract").required("receiptCapability").asText();
        JsonNode confirmed = successfulTool(token, 392, OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT,
                objectMapper.createObjectNode().put("receiptCapability", receipt).toString(), session);
        assertThat(confirmed.required("confirmed").asBoolean()).isTrue();
        JsonNode context = successfulTool(token, 393, OpenAiDeV1McpContractAdapter.GET_CONTEXT, "{}", session);
        assertThat(context.has("completionContract")).isFalse();
        return context;
    }

    private String startReviewSession(String caseId) throws Exception {
        HttpResponse<String> launch = postJson(
                "/api/ui/learners/" + encode(PERMANENT_SKILLPILOT_ID) + "/openai/v1/launch",
                "{\"communicationLocale\":\"de\",\"client\":\"openai-review-%s\",\"providerEligibilityConfirmed\":true}".formatted(caseId),
                Map.of());
        assertThat(launch.statusCode()).withFailMessage(launch.body()).isEqualTo(200);
        return objectMapper.readTree(launch.body()).path("learningSessionId").asText();
    }

    private JsonNode activateReviewGoal(String token, String session, JsonNode context, String goalId) throws Exception {
        String active = context.at("/activeGoal/goalId").asText();
        if (goalId.equals(active)) return context;
        boolean redirect = !active.isBlank();
        JsonNode options = successfulTool(token, 402, OpenAiDeV1McpContractAdapter.GET_NAVIGATION,
                objectMapper.createObjectNode().put("target", "goal").put("redirect", redirect).toString(), session);
        assertThat(options.path("options").valueStream().map(option -> option.path("id").asText()).toList())
                .as("current goal choices: %s", options).contains(goalId);
        return successfulTool(token, 403, OpenAiDeV1McpContractAdapter.SET_ACTIVE_GOAL,
                objectMapper.createObjectNode().put("goalId", goalId).put("redirect", redirect).toString(), session);
    }

    private JsonNode authorizeReviewClient(boolean nativeClient, String activeClientId, String activeCallback)
            throws Exception {
        String externalState = "chatgpt-e2e-state";
        String authorizePath = OpenAiDeOAuthConfiguration.AUTHORIZATION_ENDPOINT + "?" + form(List.of(
                Map.entry("response_type", "code"),
                Map.entry("client_id", activeClientId),
                Map.entry("redirect_uri", activeCallback),
                Map.entry("scope", String.join(" ", List.of(
                        OpenAiDeOAuthConfiguration.READ_SCOPE,
                        OpenAiDeOAuthConfiguration.WRITE_SCOPE,
                        OpenAiDeOAuthConfiguration.OFFLINE_SCOPE))),
                Map.entry("state", externalState),
                Map.entry("code_challenge", challenge(VERIFIER)),
                Map.entry("code_challenge_method", "S256"),
                Map.entry("resource", OpenAiDeV1ContractMetadata.OAUTH_RESOURCE)));

        HttpResponse<String> authorize = get(authorizePath);
        assertThat(authorize.statusCode()).isEqualTo(302);
        URI consentUri = URI.create(authorize.headers().firstValue(HttpHeaders.LOCATION).orElseThrow());
        String consentState = parseQuery(consentUri.getRawQuery()).get("state");
        assertThat(consentState).isNotBlank();
        assertLegacyStateIsEmpty();

        HttpResponse<String> consent = get(consentUri.toString());
        assertThat(consent.statusCode()).isEqualTo(200);
        assertThat(consent.body())
                .contains("Authorize SkillPilot Coach")
                .contains("OAuth authorizes only the app")
                .doesNotContain(PERMANENT_SKILLPILOT_ID);

        HttpResponse<String> approval = postForm(
                OpenAiDeOAuthConfiguration.AUTHORIZATION_ENDPOINT,
                List.of(
                        Map.entry("client_id", activeClientId),
                        Map.entry("state", consentState),
                        Map.entry("scope", OpenAiDeOAuthConfiguration.READ_SCOPE),
                        Map.entry("scope", OpenAiDeOAuthConfiguration.WRITE_SCOPE),
                        Map.entry("scope", OpenAiDeOAuthConfiguration.OFFLINE_SCOPE)));
        assertThat(approval.statusCode()).withFailMessage(approval.body()).isEqualTo(302);
        URI callback = URI.create(approval.headers().firstValue(HttpHeaders.LOCATION).orElseThrow());
        Map<String, String> callbackQuery = parseQuery(callback.getRawQuery());
        assertThat(callbackQuery.get("state")).isEqualTo(externalState);

        HttpResponse<String> token = postProfileForm(nativeClient,
                OpenAiDeOAuthConfiguration.TOKEN_ENDPOINT,
                List.of(
                        Map.entry("grant_type", "authorization_code"),
                        Map.entry("client_id", activeClientId),
                        Map.entry("redirect_uri", activeCallback),
                        Map.entry("code", callbackQuery.get("code")),
                        Map.entry("code_verifier", VERIFIER),
                        Map.entry("resource", OpenAiDeV1ContractMetadata.OAUTH_RESOURCE)));
        assertThat(token.statusCode()).withFailMessage(token.body()).isEqualTo(200);
        assertThat(token.body()).doesNotContain(PERMANENT_SKILLPILOT_ID);
        return objectMapper.readTree(token.body());
    }

    private JsonNode successfulTool(String accessToken, int id, String name, String arguments, String sessionId)
            throws Exception {
        return result(callTool(accessToken, id, name, arguments, sessionId)).path("structuredContent");
    }

    private HttpResponse<String> get(String path) throws Exception {
        return browser.send(
                HttpRequest.newBuilder(localUri(path)).GET().build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> postJson(String path, String body, Map<String, String> headers) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(localUri(path))
                .header(HttpHeaders.CONTENT_TYPE, "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body));
        headers.forEach(request::header);
        return browser.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> putJson(String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(localUri(path))
                .header(HttpHeaders.CONTENT_TYPE, "application/json")
                .PUT(HttpRequest.BodyPublishers.ofString(body))
                .build();
        return browser.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> postForm(String path, List<Map.Entry<String, String>> parameters)
            throws Exception {
        HttpRequest request = HttpRequest.newBuilder(localUri(path))
                .header(HttpHeaders.CONTENT_TYPE, "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form(parameters)))
                .build();
        return browser.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> postProfileForm(boolean nativeClient, String path,
            List<Map.Entry<String, String>> parameters) throws Exception {
        return nativeClient ? postForm(path, parameters) : postOpenAiAuthenticatedForm(path, parameters);
    }

    private HttpResponse<String> postOpenAiAuthenticatedForm(
            String path,
            List<Map.Entry<String, String>> parameters) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(localUri(path))
                .header(HttpHeaders.CONTENT_TYPE, "application/x-www-form-urlencoded")
                .header(
                        HttpHeaders.AUTHORIZATION,
                        OpenAiDeSecureOAuthTestServer.confidentialBasicAuthorization())
                .POST(HttpRequest.BodyPublishers.ofString(form(parameters)))
                .build();
        return browser.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> postMcp(String accessToken, String body) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(
                localUri(OpenAiDeV1ContractMetadata.INTERNAL_MCP_PATH))
                .header(HttpHeaders.CONTENT_TYPE, "application/json")
                .header(HttpHeaders.ACCEPT, "application/json, text/event-stream")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .header("MCP-Protocol-Version", "2025-11-25");
        return browser.send(
                request
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> postModernMcp(String accessToken, String body) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(
                localUri(OpenAiDeV1ContractMetadata.INTERNAL_MCP_PATH))
                        .header(HttpHeaders.CONTENT_TYPE, "application/json")
                        .header(HttpHeaders.ACCEPT, "application/json, text/event-stream")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                        .header("MCP-Protocol-Version", "2026-07-28")
                        .header("Mcp-Method", "server/discover");
        return browser.send(
                request.POST(HttpRequest.BodyPublishers.ofString(body)).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> postModernMcp(
            String accessToken,
            String method,
            String name,
            String body) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(
                localUri(OpenAiDeV1ContractMetadata.INTERNAL_MCP_PATH))
                        .header(HttpHeaders.CONTENT_TYPE, "application/json")
                        .header(HttpHeaders.ACCEPT, "application/json, text/event-stream")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                        .header("MCP-Protocol-Version", "2026-07-28")
                        .header("Mcp-Method", method);
        if (name != null) {
            request.header("Mcp-Name", name);
        }
        return browser.send(
                request.POST(HttpRequest.BodyPublishers.ofString(body)).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private void assertResourceReadableOverAuthenticatedMcp(
            String accessToken,
            String applicationSubject,
            String requestId,
            String resourceUri,
            String expectedSha256)
            throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "jsonrpc", "2.0",
                "id", requestId,
                "method", "resources/read",
                "params", Map.of("uri", resourceUri)));
        HttpResponse<String> response = postMcp(accessToken, body);
        assertResourceResponse(
                response,
                applicationSubject,
                resourceUri,
                expectedSha256);
    }

    private void assertResourceReadableOverModernCompatibilityMcp(
            String accessToken,
            String applicationSubject,
            String requestId,
            String resourceUri,
            String expectedSha256)
            throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "jsonrpc", "2.0",
                "id", requestId,
                "method", "resources/read",
                "params", Map.of(
                        "uri", resourceUri,
                        "_meta", Map.of(
                                "io.modelcontextprotocol/protocolVersion", "2026-07-28",
                                "io.modelcontextprotocol/clientInfo", Map.of(
                                        "name", "chatgpt-e2e",
                                        "version", "1.0"),
                                "io.modelcontextprotocol/clientCapabilities", Map.of()))));
        HttpResponse<String> response = postModernMcp(
                accessToken,
                "resources/read",
                resourceUri,
                body);
        assertResourceResponse(
                response,
                applicationSubject,
                resourceUri,
                expectedSha256);
        assertThat(result(response).has("resultType")).isFalse();
        assertThat(result(response).has("ttlMs")).isFalse();
        assertThat(result(response).has("cacheScope")).isFalse();
    }

    private void assertResourceResponse(
            HttpResponse<String> response,
            String applicationSubject,
            String resourceUri,
            String expectedSha256)
            throws Exception {
        assertMcpPayloadDoesNotExposeIdentity(response, applicationSubject);
        JsonNode contents = result(response).path("contents");
        assertThat(contents).singleElement().satisfies(resource -> {
            assertThat(resource.path("uri").asText()).isEqualTo(resourceUri);
            assertThat(resource.path("mimeType").asText())
                    .isEqualTo(OpenAiDeV1ContractMetadata.MCP_APP_RESOURCE_MIME_TYPE);
            assertThat(resource.path("_meta").path("ui").path("domain").asText())
                    .isEqualTo(OpenAiDeV1ContractMetadata.WIDGET_DOMAIN);
            assertThat(sha256Hex(resource.path("text").asText())).isEqualTo(expectedSha256);
        });
    }

    private HttpResponse<String> callTool(
            String accessToken,
            int id,
            String toolName,
            String arguments,
            String learningSessionId)
            throws Exception {
        JsonNode parsed = objectMapper.readTree(arguments);
        if (!(parsed instanceof ObjectNode objectArguments)) {
            throw new IllegalArgumentException("MCP tool arguments must be a JSON object.");
        }
        objectArguments.put(OpenAiDeV1McpContractAdapter.LEARNING_SESSION_ID, learningSessionId);
        if (MUTATING_TOOLS.contains(toolName)) {
            objectArguments.put(
                    OpenAiDeV1McpContractAdapter.EXPECTED_STATE_VERSION,
                    observedSessionVersions.getOrDefault(learningSessionId, 0L));
            objectArguments.put(
                    OpenAiDeV1McpContractAdapter.CLIENT_REQUEST_ID,
                    UUID.randomUUID().toString());
        }
        HttpResponse<String> response = postMcp(accessToken, """
                {"jsonrpc":"2.0","id":%d,"method":"tools/call","params":{"name":"%s","arguments":%s}}
                """.formatted(
                        id,
                        toolName,
                        objectMapper.writeValueAsString(objectArguments)));
        JsonNode toolResult = objectMapper.readTree(response.body()).path("result");
        JsonNode structuredContent = toolResult.path("structuredContent");
        if (toolResult.isObject() && !toolResult.path("isError").asBoolean()) {
            var validation = schemaValidator.validate(installedOutputSchemas.get(toolName),
                    objectMapper.convertValue(toolResult.required("structuredContent"), Object.class));
            assertThat(validation.valid()).as("Git plugin 1.2.2 schema for %s: %s", toolName,
                    validation.errorMessage()).isTrue();
        }
        if (structuredContent.path("stateVersion").canConvertToLong()) {
            observedSessionVersions.put(
                    learningSessionId,
                    structuredContent.path("stateVersion").asLong());
        }
        return response;
    }

    private void assertLegacyStateIsEmpty() {
        assertThat(bindingGrantRepository.count()).isZero();
        assertThat(connectionRepository.count()).isZero();
        assertThat(pendingLaunchRepository.count()).isZero();
    }

    private void assertMcpPayloadDoesNotExposeIdentity(
            HttpResponse<String> response,
            String connectionSubject) {
        assertThat(response.statusCode()).withFailMessage(response.body()).isEqualTo(200);
        assertThat(response.body()).doesNotContain(PERMANENT_SKILLPILOT_ID, connectionSubject);
    }

    private JsonNode result(HttpResponse<String> response) throws Exception {
        return result(response, false);
    }

    private void assertToolError(HttpResponse<String> response, String code) throws Exception {
        assertThat(result(response, true).path("structuredContent").path("code").asText())
                .withFailMessage(response.body()).isEqualTo(code);
    }

    private JsonNode result(HttpResponse<String> response, boolean isError) throws Exception {
        JsonNode root = objectMapper.readTree(response.body());
        assertThat(root.path("error").isMissingNode()).withFailMessage(response.body()).isTrue();
        JsonNode result = root.path("result");
        assertThat(result.isObject()).withFailMessage(response.body()).isTrue();
        assertThat(result.path("isError").asBoolean()).withFailMessage(response.body()).isEqualTo(isError);
        return result;
    }

    private McpSchema.CallToolResult successfulCoordinatorResult(
            OpenAiDeV1SessionMetadata metadata) {
        return McpSchema.CallToolResult.builder()
                .isError(false)
                .addTextContent("saved")
                .structuredContent(Map.of(
                        "contractMajor", metadata.contractMajor(),
                        "stateVersion", metadata.stateVersion(),
                        "stateSchemaVersion", metadata.stateSchemaVersion(),
                        "workflowVersion", metadata.workflowVersion(),
                        "curriculumRevision", metadata.curriculumRevision(),
                        "extensions", metadata.extensions()))
                .build();
    }

    private String optionIdByLabel(JsonNode context, String label) {
        List<JsonNode> matches = context.path("options").valueStream()
                .filter(option -> label.equals(option.path("label").asText()))
                .toList();
        assertThat(matches)
                .as("exactly one current option with label %s", label)
                .singleElement();
        String optionId = matches.getFirst().path("id").asText();
        assertThat(optionId)
                .as("opaque option ID for %s", label)
                .isNotBlank()
                .isNotEqualTo(label);
        return optionId;
    }

    private Set<String> assertMathematicsFocusTargets(
            String focusId,
            Object projection,
            PersonalCurriculumLearningScope learningScope,
            Map<String, LearningGoal> canonicalGoals) {
        Set<String> expected = new LinkedHashSet<>();
        List<String> roots = focusId.startsWith("composition:")
                ? compositionViewService.resolveStructureReference(focusId).referencedGoalIds()
                : List.of(focusId);
        roots.forEach(id -> collectMathematicsAtoms(id, canonicalGoals, expected));
        expected.retainAll(learningScope.learningAtomicGoalIds());
        Set<String> actual = ReflectionTestUtils.invokeMethod(
                learnerService, "projectedAtomicTargetIds", List.of(focusId), projection);
        assertThat(actual).containsExactlyInAnyOrderElementsOf(expected);
        return actual;
    }

    private void collectMathematicsAtoms(
            String goalId, Map<String, LearningGoal> canonicalGoals, Set<String> atoms) {
        LearningGoal goal = canonicalGoals.get(goalId);
        assertThat(goal).isNotNull();
        if (goal.getContains() == null || goal.getContains().isEmpty()) {
            atoms.add(goalId);
        } else {
            goal.getContains().forEach(id -> collectMathematicsAtoms(id, canonicalGoals, atoms));
        }
    }

    private List<String> optionGoalIds(JsonNode option) {
        return option.path("goalIds").valueStream()
                .map(JsonNode::asText)
                .filter(goalId -> !goalId.isBlank())
                .toList();
    }

    private String scopeArguments(List<String> goalIds) throws Exception {
        return objectMapper.writeValueAsString(Map.of("goalIds", goalIds));
    }

    private List<String> persistedScopeGoalIds() {
        return persistedScopeGoalIds(PERMANENT_SKILLPILOT_ID);
    }

    private List<String> persistedScopeGoalIds(String learnerId) {
        return jdbcOperations.queryForList(
                "SELECT goal_id FROM planned_goal WHERE skillpilot_id = ? ORDER BY goal_id",
                String.class, learnerId);
    }

    private String configuredPersonalCurriculum() {
        return """
                {
                  "%s": {
                    "selected": true,
                    "filterId": "DE-HE",
                    "durationModel": "G9",
                    "stage": "SekII"
                  },
                  "%s": {"selected": true, "filterId": "LK"},
                  "__skillpilot_stage_scope_sek1__": {"selected": false},
                  "__skillpilot_stage_scope_sek2__": {"selected": true},
                  "__skillpilotPersonalizationFlow": {
                    "rootLandscapeId": "%s",
                    "completedOptionIds": [],
                    "migrationCompleted": true
                  }
                }
                """.formatted(CURRICULUM_ID, MATHEMATICS_CURRICULUM_ID, CURRICULUM_ID);
    }

    private void assertCandidateToolContract(String accessToken, HttpResponse<String> response) throws Exception {
        Path root = Path.of("..");
        Path contractPath = Path.of("contracts/drafts/openai/skillpilot-coach",
                OpenAiDeV1ContractMetadata.PLUGIN_VERSION + "-SNAPSHOT", "contract/contract.json");
        JsonNode contract = objectMapper.readTree(root.resolve(contractPath).toFile());
        String archive = System.getenv("SKILLPILOT_OPENAI_TEST_ZIP");
        if (archive != null) {
            JsonNode submission = objectMapper.readTree(root.resolve(
                    "ai/openai plugin/skillpilot-coach/submission/generated/submission-package.json").toFile());
            assertThat(Path.of(submission.required("sourceBindings").required("contractPath").textValue()))
                    .as("contract bound to the submission ZIP").isEqualTo(contractPath);
            assertThat(submission.required("pluginIdentity")).isEqualTo(contract.required("pluginIdentity"));
            byte[] bytes = Files.readAllBytes(Path.of(archive));
            assertThat(HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes)))
                    .as("submission ZIP used for the learner journey").isEqualTo(submission.required("archiveSha256").textValue());
        }

        HttpResponse<String> initialize = postMcp(accessToken, """
                {"jsonrpc":"2.0","id":"init","method":"initialize","params":{
                  "protocolVersion":"2025-11-25","capabilities":{},
                  "clientInfo":{"name":"skillpilot-review-test","version":"1"}}}
                """);
        assertThat(initialize.statusCode()).isEqualTo(200);
        JsonNode discovered = objectMapper.readTree(initialize.body()).required("result");
        assertThat(discovered.required("serverInfo").required("name")).isEqualTo(contract.required("pluginIdentity"));
        assertThat(discovered.required("instructions").textValue().stripTrailing())
                .isEqualTo(contract.required("serverInstructions").textValue().stripTrailing());

        List<JsonNode> advertised = objectMapper.readTree(response.body()).required("result")
                .required("tools").valueStream().toList();
        List<JsonNode> expected = contract.required("tools").valueStream().map(tool -> {
            ObjectNode wireTool = tool.deepCopy();
            wireTool.set("_meta", wireTool.remove("meta"));
            wireTool.set("securitySchemes", wireTool.required("_meta").required("securitySchemes"));
            // The snapshot makes an absent optional icon list explicit.
            if (wireTool.required("icons").isEmpty()) {
                wireTool.remove("icons");
            }
            return (JsonNode) wireTool;
        }).toList();
        assertThat(advertised).as("HTTP tool descriptors of the submission candidate")
                .containsExactlyInAnyOrderElementsOf(expected);
    }

    private List<String> toolNames(HttpResponse<String> response) throws Exception {
        return objectMapper.readTree(response.body())
                .path("result")
                .path("tools")
                .valueStream()
                .map(tool -> tool.path("name").asText())
                .toList();
    }

    private JsonNode toolDescriptor(HttpResponse<String> response, String name) throws Exception {
        return objectMapper.readTree(response.body())
                .path("result")
                .path("tools")
                .valueStream()
                .filter(tool -> name.equals(tool.path("name").asText()))
                .findFirst()
                .orElseThrow();
    }

    private URI localUri(String path) {
        if (path.startsWith("http://") || path.startsWith("https://")) {
            URI external = URI.create(path);
            String local = external.getRawPath()
                    + (external.getRawQuery() == null ? "" : "?" + external.getRawQuery());
            return URI.create("http://127.0.0.1:" + port + local);
        }
        return URI.create("http://127.0.0.1:" + port + path);
    }

    private String form(List<Map.Entry<String, String>> parameters) {
        return parameters.stream()
                .map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue()))
                .collect(Collectors.joining("&"));
    }

    private Map<String, String> parseQuery(String query) {
        return java.util.Arrays.stream(query.split("&"))
                .map(part -> part.split("=", 2))
                .collect(Collectors.toMap(
                        pair -> java.net.URLDecoder.decode(pair[0], StandardCharsets.UTF_8),
                        pair -> java.net.URLDecoder.decode(pair[1], StandardCharsets.UTF_8)));
    }

    private String challenge(String verifier) throws Exception {
        byte[] digest = MessageDigest.getInstance("SHA-256")
                .digest(verifier.getBytes(StandardCharsets.US_ASCII));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(digest);
    }

    private String sha256Hex(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 must be available.", exception);
        }
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
