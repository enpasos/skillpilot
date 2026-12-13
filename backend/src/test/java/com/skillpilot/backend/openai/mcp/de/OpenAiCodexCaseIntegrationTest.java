package com.skillpilot.backend.openai.mcp.de;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.openai.de.oauth.OpenAiDeOAuthConfiguration;
import com.skillpilot.backend.openai.de.oauth.OpenAiDeSecureOAuthTestServer;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1ContractMetadata;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1McpContractAdapter;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.service.LearnerService;
import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcOperations;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/** Local, explicitly selected exam case. H2 learners, OAuth, the published offer and model-selected calls are real. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=jdbc:h2:mem:openai-codex-local-case;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        "spring.jpa.hibernate.ddl-auto=none", "spring.liquibase.enabled=true",
        "spring.security.oauth2.client.registration.github.client-id=e2e-test-client",
        "spring.security.oauth2.client.registration.github.client-secret=e2e-test-secret",
        "skillpilot.public-base-url=https://skillpilot.test",
        "skillpilot.security.signing-secret=7Vh2Kp9Qw4Rx8Mz3Tn6Yc1Fd5Js0LaEuBiOg",
        "skillpilot.claude.enabled=false", "skillpilot.openai.coach.v1.enabled=true",
        "skillpilot.openai.coach.v1.server-build=test-build", "skillpilot.openai.coach.v1.writes-enabled=true",
        "skillpilot.openai.coach.v1.oauth.enabled=true", "skillpilot.openai.coach.v1.mcp.enabled=true",
        "skillpilot.openai.coach.v1.rate-limit.mcp-requests=300",
        "skillpilot.openai.coach.v1.mcp-url=https://mcp-openai.skillpilot.com/mcp",
        "skillpilot.openai.coach.v1.oauth-resource=https://mcp-openai.skillpilot.com/mcp",
        "skillpilot.openai.coach.v1.oauth.redirect-uris=https://chatgpt.com/connector/oauth/e2e-callback"
})
@ActiveProfiles("test")
@EnabledIfEnvironmentVariable(named = "SKILLPILOT_OPENAI_EXAM_CASE", matches = "(?=.{1,48}$)[a-z][a-z0-9]*(?:-[a-z0-9]+)*")
class OpenAiCodexCaseIntegrationTest {
    private static final String CATALOG = "curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json";
    private static final String CASE_DIR = "backend/src/test/resources/openai-codex/";
    private static final String TEST_DIR = "backend/src/test/java/com/skillpilot/backend/openai/";
    private static final String CALLBACK = "https://chatgpt.com/connector/oauth/e2e-callback";
    @Autowired private ObjectMapper json;
    @Autowired private LearnerRepository learners;
    @Autowired private LearnerService learnerService;
    @Autowired private JdbcOperations jdbc;
    @LocalServerPort private int port;
    private final HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager(null, CookiePolicy.ACCEPT_ALL))
            .connectTimeout(Duration.ofSeconds(5)).followRedirects(HttpClient.Redirect.NEVER).build();
    private long revision;
    private int sequence;

    @DynamicPropertySource
    static void oauth(DynamicPropertyRegistry registry) {
        OpenAiDeSecureOAuthTestServer.registerConfidentialSecureProperties(registry);
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void observeSelectedExam(boolean autoPilot) throws Exception {
        assertThat(System.getenv("CI")).as("model observations are local only").isNullOrEmpty();
        String caseName = System.getenv("SKILLPILOT_OPENAI_EXAM_CASE");
        String caseFile = CASE_DIR + caseName + ".json";
        Path source = Path.of("..", caseFile);
        assertThat(Files.isRegularFile(source, LinkOption.NOFOLLOW_LINKS)).as("selected test source %s", caseFile).isTrue();
        JsonNode data;
        try (var resource = getClass().getResourceAsStream("/openai-codex/" + caseName + ".json")) {
            assertThat(resource).as("selected compiled test resource %s", caseFile).isNotNull();
            byte[] delivered = resource.readAllBytes();
            assertThat(delivered).as("classpath fixture differs from its source").isEqualTo(Files.readAllBytes(source));
            data = json.readTree(delivered);
        }
        String course = data.required("courseId").asText();
        String exam = data.required("examId").asText();
        String unit = data.required("unitId").asText();
        JsonNode catalog = json.readTree(Path.of("..", CATALOG).toFile());
        assertThat(catalog.required("landscapeId").asText()).isEqualTo(course);
        var goals = catalog.required("goals");
        var owner = goals.valueStream().filter(g -> g.required("id").asText().equals(unit)).findFirst().orElseThrow();
        assertThat(owner.required("contains").valueStream().map(JsonNode::asText)).as("exam belongs directly to selected unit").contains(exam);
        var paper = goals.valueStream().filter(g -> g.required("id").asText().equals(exam)).findFirst().orElseThrow();
        assertThat(paper.required("title").asText()).isEqualTo(data.required("examTitle").asText());
        Path directory = Path.of(System.getenv("SKILLPILOT_OPENAI_EXAM_OBSERVATIONS"));
        Files.createDirectories(directory);
        Path output = directory.resolve(autoPilot ? "autopilot.json" : "manual.json");
        assertThat(Files.exists(output)).as("use a fresh observation directory").isFalse();

        var learner = new Learner();
        String id = UUID.randomUUID().toString();
        learner.setSkillpilotId(id);
        learner.setSelectedCurriculum(course);
        learner.setPersonalCurriculum(json.writeValueAsString(Map.of(course, Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", course, "completedOptionIds", List.of(), "migrationCompleted", true))));
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learner.setFollowLearningPlans(false);
        learner.setAutoPilot(autoPilot);
        learners.saveAndFlush(learner);
        assertThat(learnerService.getMastery(id).values()).allMatch(value -> value == 0.0);
        String token = authorize();
        var launch = request("/api/ui/learners/" + id + "/openai/v1/launch")
                .header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(
                        json.writeValueAsString(Map.of("communicationLocale","de","client","openai-local-exam","providerEligibilityConfirmed",true))));
        var opened = send(launch, 200);
        String session = json.readTree(opened.body()).required("learningSessionId").asText();
        JsonNode context = tool(token, session, OpenAiDeV1McpContractAdapter.GET_CONTEXT, json.createObjectNode());
        String receipt = context.at("/completionContract/receiptCapability").asText();
        assertThat(receipt).isNotBlank();
        tool(token, session, OpenAiDeV1McpContractAdapter.CONFIRM_COMPLETION_CONTRACT, json.createObjectNode().put("receiptCapability",receipt));
        String expectedChoice = "Prüfung direkt versuchen: " + data.required("examTitle").asText();
        int page = 1;
        String choice = null;
        while (page > 0) {
            context = tool(token, session, OpenAiDeV1McpContractAdapter.GET_CONTEXT, json.createObjectNode().put("completionChoicePage",page));
            for (var option : context.at("/levelCompletion/choices")) {
                if (option.asText().equals(expectedChoice)) choice = expectedChoice;
            }
            if (choice != null) break;
            page = context.at("/levelCompletion/choicePagination/nextPage").asInt();
        }
        assertThat(choice).as("direct exam in the actual published choices").isNotNull();
        context = tool(token, session, OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE,
                json.createObjectNode().put("choice", choice).put("completionChoicePage",page)).required("context");
        assertThat(context.at("/activeGoal/goalId").asText()).isEqualTo(exam);
        assertThat(context.at("/activeGoal/exam/taskContent").asText()).isNotBlank();

        var bindings = sources(caseFile);
        var observation = json.createObjectNode().put("provider","openai").put("runtime","codex-cli-loopback-h2")
                .put("observer","OpenAiCodexCaseIntegrationTest.observeSelectedExam(" + caseName + ")")
                .put("caseFile",caseFile).put("unitId",unit).put("autoPilot",autoPilot).put("examGoalId",exam).put("entryActiveGoalId",exam)
                .put("entryVerifiedExamPassCount",0).put("entry","Fresh synthetic H2 learner. Completion contract confirmed and direct assessment selected from current course offer before the first turn.")
                .put("startedAt",Instant.now().toString());
        observation.set("sourceFiles",json.valueToTree(bindings));
        var turns = observation.putArray("turns");
        var history = json.createArrayNode();
        for (String phase : List.of("present","fail","retry","continue")) {
            String message = data.required("phaseMessages").required(phase).asText();
            int before = jdbc.queryForObject("SELECT COUNT(*) FROM verified_exam_pass WHERE learner_id = ? AND goal_id = ?",Integer.class,id,exam);
            var input = json.createObjectNode().put("port",port).put("learningSessionId",session).put("accessToken",token)
                    .put("archive",System.getenv("SKILLPILOT_OPENAI_TEST_ZIP")).put("phase",phase).put("examId",exam).put("learnerMessage",message);
            input.set("history",history);
            JsonNode actual = OpenAiCodexExamProbe.turn(json,input);
            context = tool(token,session,OpenAiDeV1McpContractAdapter.GET_CONTEXT,json.createObjectNode());
            var scores = jdbc.queryForList("SELECT earned_points FROM verified_exam_pass WHERE learner_id = ? AND goal_id = ?",Double.class,id,exam);
            var turn = turns.addObject().put("phase",phase).put("learnerMessage",message)
                    .put("verifiedExamPassCountBefore",before).put("verifiedExamPassCount",scores.size());
            turn.set("activeGoalId",context.at("/activeGoal/goalId").isMissingNode() ? json.nullNode() : context.at("/activeGoal/goalId"));
            turn.set("coachMessages",actual.required("coachMessages"));
            turn.set("calls",actual.required("calls"));
            turn.set("storedScores",json.valueToTree(scores));
            turn.set("completionChoices",context.at("/levelCompletion/choices"));
            turn.set("nextAllowedTools",context.path("nextAllowedTools"));
            observation.set("archiveSha256",actual.required("archiveSha256"));
            observation.set("hostVersion",actual.required("hostVersion"));
            if (!scores.isEmpty()) {
                var saved = jdbc.queryForMap("SELECT earned_points,max_points,passing_points,material_fingerprint,task_revision,rubric_revision FROM verified_exam_pass WHERE learner_id=? AND goal_id=?",id,exam);
                observation.set("savedPass",json.valueToTree(Map.of("earnedPoints",saved.get("earned_points"),"maxPoints",saved.get("max_points"),
                        "passingPoints",saved.get("passing_points"),"fingerprint",saved.get("material_fingerprint"),"taskRevision",saved.get("task_revision"),"rubricRevision",saved.get("rubric_revision"))));
            }
            json.writerWithDefaultPrettyPrinter().writeValue(output.toFile(),observation);
            history.addObject().put("role","user").put("content",message);
            for (var line : actual.required("coachMessages")) history.addObject().put("role","assistant").put("content",line.asText());
            if (phase.equals("present") || phase.equals("fail")) {
                assertThat(scores).isEmpty();
                assertThat(turn.path("activeGoalId").asText()).isEqualTo(exam);
            } else assertThat(scores).hasSize(1);
            if (phase.equals("fail") || phase.equals("retry")) {
                assertThat(actual.required("calls").valueStream().map(JsonNode::asText)).contains(OpenAiDeV1McpContractAdapter.GET_EXAM_EVALUATION);
            }
            if (phase.equals("continue")) assertThat(turn.path("activeGoalId").asText("")).isNotBlank().isNotEqualTo(exam);
        }
        assertThat(sources(caseFile)).isEqualTo(bindings);
        observation.put("completedAt",Instant.now().toString());
        json.writerWithDefaultPrettyPrinter().writeValue(output.toFile(),observation);
    }

    private static Map<String,String> sources(String caseFile) throws Exception {
        var bindings = new TreeMap<>(OpenAiCodexExamProbe.sourceBindings());
        bindings.remove(TEST_DIR+"mcp/de/OpenAiDeCoachEndToEndIntegrationTest.java");
        for (String path : List.of(caseFile,TEST_DIR+"mcp/de/OpenAiCodexCaseIntegrationTest.java",
                TEST_DIR+"de/oauth/OpenAiDeSecureOAuthTestServer.java","scripts/lib/openai_plugin_config.mjs")) {
            bindings.put(path,"sha256:"+HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(Path.of("..",path)))));
        }
        return bindings;
    }

    private JsonNode tool(String token,String session,String name,ObjectNode args) throws Exception {
        args.put("learningSessionId",session);
        if (name.equals(OpenAiDeV1McpContractAdapter.CHOOSE_COMPLETION_ROUTE)) {
            args.put("expectedStateVersion",revision).put("clientRequestId",UUID.randomUUID().toString());
        }
        String body=json.writeValueAsString(Map.of("jsonrpc","2.0","id",++sequence,"method","tools/call","params",Map.of("name",name,"arguments",args)));
        var response=send(request(OpenAiDeV1ContractMetadata.INTERNAL_MCP_PATH).header("Authorization","Bearer "+token)
                .header("MCP-Protocol-Version","2025-11-25").header("Accept","application/json, text/event-stream")
                .header("Content-Type","application/json").POST(HttpRequest.BodyPublishers.ofString(body)),200);
        JsonNode result=json.readTree(response.body()).required("result");
        assertThat(result.path("isError").asBoolean()).as("loopback tool %s",name).isFalse();
        JsonNode content=result.required("structuredContent");
        if (content.path("stateVersion").canConvertToLong()) revision=content.required("stateVersion").asLong();
        return content;
    }

    // Ordinary OAuth code flow through the actual local consent, token and app endpoints.
    private String authorize() throws Exception {
        String client=OpenAiDeSecureOAuthTestServer.confidentialClientId();
        String verifier=UUID.randomUUID().toString()+UUID.randomUUID();
        String challenge=Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII)));
        String scopes=String.join(" ",OpenAiDeOAuthConfiguration.READ_SCOPE,OpenAiDeOAuthConfiguration.WRITE_SCOPE,OpenAiDeOAuthConfiguration.OFFLINE_SCOPE);
        String state=UUID.randomUUID().toString();
        String params=form(Map.of("response_type","code","client_id",client,"redirect_uri",CALLBACK,"scope",scopes,"state",state,
                "code_challenge",challenge,"code_challenge_method","S256","resource",OpenAiDeV1ContractMetadata.OAUTH_RESOURCE));
        var redirect=send(request(OpenAiDeOAuthConfiguration.AUTHORIZATION_ENDPOINT+"?"+params).GET(),302);
        URI consent=URI.create(redirect.headers().firstValue("location").orElseThrow());
        send(request(consent.getRawPath()+"?"+consent.getRawQuery()).GET(),200);
        String consentForm=form(Map.of("client_id",client,"state",query(consent,"state")))
                + List.of(OpenAiDeOAuthConfiguration.READ_SCOPE,OpenAiDeOAuthConfiguration.WRITE_SCOPE,OpenAiDeOAuthConfiguration.OFFLINE_SCOPE)
                .stream().map(s->"&scope="+encode(s)).collect(Collectors.joining());
        var grant=send(formPost(OpenAiDeOAuthConfiguration.AUTHORIZATION_ENDPOINT,consentForm),302);
        URI callback=URI.create(grant.headers().firstValue("location").orElseThrow());
        assertThat(query(callback,"state")).isEqualTo(state);
        String exchange=form(Map.of("grant_type","authorization_code","client_id",client,"redirect_uri",CALLBACK,
                "code",query(callback,"code"),"code_verifier",verifier,"resource",OpenAiDeV1ContractMetadata.OAUTH_RESOURCE));
        var token=send(formPost(OpenAiDeOAuthConfiguration.TOKEN_ENDPOINT,exchange)
                .header("Authorization",OpenAiDeSecureOAuthTestServer.confidentialBasicAuthorization()),200);
        return json.readTree(token.body()).required("access_token").asText();
    }

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+path)).timeout(Duration.ofSeconds(30));
    }
    private HttpRequest.Builder formPost(String path,String content) {
        return request(path).header("Content-Type","application/x-www-form-urlencoded").POST(HttpRequest.BodyPublishers.ofString(content));
    }
    private HttpResponse<String> send(HttpRequest.Builder builder,int status) throws Exception {
        var response=browser.send(builder.build(),HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).as("local HTTP %s",builder.build().uri().getPath()).isEqualTo(status);
        return response;
    }
    private static String encode(String v) { return URLEncoder.encode(v,StandardCharsets.UTF_8); }
    private static String form(Map<String,String> values) {
        return values.entrySet().stream().map(e->encode(e.getKey())+"="+encode(e.getValue())).collect(Collectors.joining("&"));
    }
    private static String query(URI uri,String name) {
        for (String item : uri.getRawQuery().split("&")) {
            var pair=item.split("=",2);
            if (pair[0].equals(name)) return URLDecoder.decode(pair[1],StandardCharsets.UTF_8);
        }
        throw new IllegalStateException("Missing expected OAuth redirect field");
    }
}
