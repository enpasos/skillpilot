package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;

/**
 * Sweep for an empty coach frontier although the backend allows goals (defect 1 of the phase 2 runtime review of
 * 3 December 2026).
 *
 * <p>For every authored Gymnasium view of every subject it builds a fresh learner whose Personal Curriculum names exactly
 * that view's scope, once with AutoPilot off and once on, starts a Claude chat and reads the coach context through the
 * Claude V1 adapter. Each row records the completion calculation status, the published frontier, the active goal, the
 * state machine step, the backend's uncompacted atomic frontier and a digest of the whole coach context. A row is a dead
 * end when the coach publishes neither a frontier goal nor an active goal while the backend allows a goal.</p>
 *
 * <p>It runs only when {@code SKILLPILOT_FRONTIER_SWEEP_OUT} names a label; the rows and the summary go to
 * {@code backend/build/frontier-sweep/<label>/}. Run it on the base commit and on the change with two labels and compare
 * {@code rows.json} (the digests of the views whose calculation is valid must be equal).
 * {@code SKILLPILOT_FRONTIER_SWEEP_ONLY} narrows a run to views whose file path matches a pattern.</p>
 *
 * <p>By default the sweep is a check: after writing the report it fails on any row whose context read failed and on
 * any dead end. {@code SKILLPILOT_FRONTIER_SWEEP_MODE=diagnostic} only writes the report, for a baseline such as the
 * base commit, where dead ends are the finding.</p>
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:coach-frontier-sweep;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
@EnabledIfEnvironmentVariable(named = "SKILLPILOT_FRONTIER_SWEEP_OUT", matches = "[A-Za-z0-9._-]+")
class CoachFrontierCompletionSweepTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final Path VIEWS = Path.of("../curricula/DE/Gymnasium/composition-views");
    private static final ObjectMapper CANONICAL = new ObjectMapper()
            .configure(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS, true);

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired LearnerService learnerService;
    @Autowired ObjectMapper mapper;
    private int sequence;
    private String session;

    @Test
    void sweepEveryViewWithAFreshLearner() throws Exception {
        Path out = Path.of("build/frontier-sweep", System.getenv("SKILLPILOT_FRONTIER_SWEEP_OUT"));
        Files.createDirectories(out);
        String only = System.getenv().getOrDefault("SKILLPILOT_FRONTIER_SWEEP_ONLY", ".*");
        List<Path> files;
        try (var walk = Files.walk(VIEWS)) {
            files = walk.filter(path -> path.toString().endsWith(".view.json")).sorted()
                    .filter(path -> VIEWS.relativize(path).toString().matches(only)).toList();
        }
        assertThat(files).isNotEmpty();
        long started = System.nanoTime();
        List<Map<String, Object>> rows = new ArrayList<>();
        for (Path file : files) {
            Map<String, Object> view = mapper.readValue(file.toFile(), new TypeReference<>() {});
            for (boolean autoPilot : List.of(false, true)) {
                rows.add(row(VIEWS.relativize(file).toString(), view, autoPilot));
            }
        }
        Map<String, Object> summary = new TreeMap<>();
        summary.put("rows", rows.size());
        summary.put("views", files.size());
        summary.put("seconds", (System.nanoTime() - started) / 1_000_000_000);
        summary.put("deadEnds", rows.stream().filter(row -> Boolean.TRUE.equals(row.get("deadEnd")))
                .map(row -> row.get("file") + " autoPilot=" + row.get("autoPilot") + " status=" + row.get("calculationStatus")
                        + " native=" + ((List<?>) row.get("nativeFrontier")).size())
                .toList());
        List<String> awaiting = rows.stream().filter(CoachFrontierCompletionSweepTest::awaitsAChoice).map(row -> describe(row)).toList();
        List<String> awaitingWithoutOneMark = rows.stream().filter(CoachFrontierCompletionSweepTest::awaitsAChoice)
                .filter(row -> marks(row).size() != 1).map(row -> describe(row)).toList();
        List<String> markedOtherwise = rows.stream().filter(row -> !awaitsAChoice(row) && !marks(row).isEmpty())
                .map(row -> describe(row)).toList();
        List<String> choiceGuidanceWithoutMark = rows.stream()
                .filter(row -> "autopilotChoice".equals(row.get("guidanceState")) != (marks(row).size() == 1))
                .map(row -> describe(row)).toList();
        summary.put("autopilotOnWithoutActiveGoalWithFrontier", awaiting.size());
        summary.put("autopilotOnWithoutActiveGoalWithFrontierMarked", awaiting.size() - awaitingWithoutOneMark.size());
        summary.put("awaitingWithoutExactlyOneMark", awaitingWithoutOneMark);
        summary.put("markedWithoutAwaitingAChoice", markedOtherwise);
        summary.put("choiceGuidanceAndMarkDisagree", choiceGuidanceWithoutMark);
        summary.put("emptyCoachFrontierWithNativeGoals", rows.stream()
                .filter(row -> ((List<?>) row.get("frontier")).isEmpty() && !((List<?>) row.get("nativeFrontier")).isEmpty())
                .count());
        Map<String, Long> status = new TreeMap<>();
        rows.forEach(row -> status.merge(String.valueOf(row.get("calculationStatus")), 1L, Long::sum));
        summary.put("calculationStatus", status);
        summary.put("errors", rows.stream().filter(row -> row.containsKey("error"))
                .map(row -> row.get("file") + " autoPilot=" + row.get("autoPilot") + " " + row.get("error")).toList());
        Files.write(out.resolve("rows.json"), CANONICAL.writerWithDefaultPrettyPrinter().writeValueAsBytes(rows));
        Files.write(out.resolve("summary.json"), CANONICAL.writerWithDefaultPrettyPrinter().writeValueAsBytes(summary));
        System.out.println("CoachFrontierSweep: " + rows.size() + " rows, dead ends " + ((List<?>) summary.get("deadEnds")).size()
                + ", errors " + ((List<?>) summary.get("errors")).size() + ", written to " + out.toAbsolutePath());
        // The AutoPilot choice of the coach read (4 December 2026), in every mode: each row with AutoPilot on, nothing
        // in progress, plan following off, a non-empty offered frontier and no completion route carries exactly one
        // mark and the choice guidance; no other row carries a mark (a fresh learner has no due card to defer for).
        assertThat(awaiting).as("rows awaiting AutoPilot's choice").isNotEmpty();
        assertThat(awaitingWithoutOneMark).as("rows awaiting AutoPilot's choice without exactly one mark").isEmpty();
        assertThat(markedOtherwise).as("marked rows that await no choice").isEmpty();
        assertThat(choiceGuidanceWithoutMark).as("rows whose choice guidance and mark disagree").isEmpty();
        if ("diagnostic".equals(System.getenv("SKILLPILOT_FRONTIER_SWEEP_MODE"))) return;
        assertThat(rows).hasSize(2 * files.size());
        assertThat((List<?>) summary.get("errors")).as("rows whose coach context could not be read").isEmpty();
        assertThat((List<?>) summary.get("deadEnds")).as("rows without a frontier goal although the backend allows one")
                .isEmpty();
    }

    private Map<String, Object> row(String file, Map<String, Object> view, boolean autoPilot) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("file", file);
        row.put("viewId", view.get("viewId"));
        row.put("autoPilot", autoPilot);
        row.put("frontier", List.of());
        row.put("nativeFrontier", List.of());
        try {
            String learnerId = createLearner(view, autoPilot);
            newChat(learnerId);
            JsonNode context = read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
            List<String> frontier = StreamSupport.stream(context.path("frontier").spliterator(), false)
                    .map(entry -> entry.path("id").asText()).toList();
            List<String> nativeFrontier = learnerService.getUncompactedRichFrontier(learnerId).stream()
                    .filter(goal -> "atomic".equals(goal.type())).map(FrontierGoal::id).toList();
            String active = context.path("activeGoal").path("id").asText("");
            row.put("calculationStatus", context.path("levelCompletion").path("calculationStatus").asText("absent"));
            row.put("frontier", frontier);
            row.put("activeGoal", active);
            row.put("stateMachine", mapper.convertValue(context.path("stateMachine"), Object.class));
            row.put("nativeFrontier", nativeFrontier);
            row.put("deadEnd", frontier.isEmpty() && active.isBlank() && !nativeFrontier.isEmpty());
            ObjectNode stable = context.deepCopy();
            stable.remove("completionContract");
            row.put("contextDigest", sha(CANONICAL.writeValueAsString(mapper.convertValue(stable, Object.class))));
            // The backend's AutoPilot choice of a coach read (4 December 2026): the marked entry and the guidance. The
            // digest without the mark and without the choice guidance, which replaces the base's guidance only in a row
            // that carries the choice, compares a run before the mark with a run after it; every other guidance counts.
            row.put("autopilotChoice", StreamSupport.stream(context.path("frontier").spliterator(), false)
                    .filter(entry -> entry.path("autopilotChoice").asBoolean()).map(entry -> entry.path("id").asText()).toList());
            row.put("guidanceState", context.path("learningPlanToday").path("guidance").path("state").asText(""));
            row.put("followLearningPlans", context.path("learningPlanToday").path("followLearningPlans").asBoolean());
            row.put("completionRoute", "levelCompletion".equals(context.path("stateMachine").path("state").asText()));
            stable.path("frontier").forEach(entry -> ((ObjectNode) entry).remove("autopilotChoice"));
            if (stable.path("learningPlanToday") instanceof ObjectNode plan
                    && "autopilotChoice".equals(plan.path("guidance").path("state").asText())) plan.remove("guidance");
            row.put("digestWithoutAutopilotChoice", sha(CANONICAL.writeValueAsString(mapper.convertValue(stable, Object.class))));
        } catch (Exception | AssertionError failure) {
            row.put("error", failure.getClass().getSimpleName() + ": " + failure.getMessage());
        } finally {
            SecurityContextHolder.clearContext();
        }
        return row;
    }

    @SuppressWarnings("unchecked")
    private String createLearner(Map<String, Object> view, boolean autoPilot) throws Exception {
        Map<String, Object> scope = view.get("scope") instanceof Map<?, ?> map ? (Map<String, Object>) map : Map.of();
        Learner learner = new Learner();
        learner.setSkillpilotId("frontier-sweep-" + (++sequence));
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> root = new LinkedHashMap<>();
        root.put("selected", true);
        if (scope.get("jurisdiction") instanceof String jurisdiction) root.put("filterId", jurisdiction);
        root.put("stage", scope.get("stage"));
        if (scope.get("durationModel") instanceof String duration) root.put("durationModel", duration);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, root);
        if ("CrossStage".equals(scope.get("stage"))) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("selected", true);
        if (scope.get("courseProfile") instanceof String course) entry.put("filterId", course);
        config.put((String) view.get("landscapeId"), entry);
        config.put("__skillpilotPersonalizationFlow",
                Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }

    private void newChat(String learnerId) throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        JsonNode pending = read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of())
                .path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        var response = tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
        if (response.isError()) throw new IllegalStateException(name + " returned " + response.content());
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    /** AutoPilot on, no goal in progress, plan following off, no completion route and a non-empty frontier. */
    private static boolean awaitsAChoice(Map<String, Object> row) {
        return Boolean.TRUE.equals(row.get("autoPilot")) && "".equals(row.get("activeGoal"))
                && Boolean.FALSE.equals(row.get("followLearningPlans")) && Boolean.FALSE.equals(row.get("completionRoute"))
                && row.get("frontier") instanceof List<?> frontier && !frontier.isEmpty();
    }

    private static List<?> marks(Map<String, Object> row) {
        return row.get("autopilotChoice") instanceof List<?> marked ? marked : List.of();
    }

    private static String describe(Map<String, Object> row) {
        return row.get("file") + " autoPilot=" + row.get("autoPilot") + " active=" + row.get("activeGoal")
                + " marks=" + marks(row) + " guidance=" + row.get("guidanceState");
    }

    private static String sha(String text) throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                .digest(text.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
    }
}
