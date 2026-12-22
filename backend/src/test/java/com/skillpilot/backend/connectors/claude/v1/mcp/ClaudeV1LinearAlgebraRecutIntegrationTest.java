package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerDataDTO;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.MasteryEntryDTO;
import com.skillpilot.backend.api.PortableSrsData;
import com.skillpilot.backend.api.SignedLearnerDataDTO;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearnerLearningPlan;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.LearnerLearningPlanService;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.sql.Connection;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import javax.sql.DataSource;
import liquibase.Contexts;
import liquibase.Liquibase;
import liquibase.database.jvm.JdbcConnection;
import liquibase.resource.ClassLoaderResourceAccessor;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Whoever learns the Linear Algebra course loses nothing through its cut into building blocks (17 December 2026): a
 * stored plan on a former unit, its focus, its results, its card states and a backup from before the cut stay valid,
 * with the goals the cut removed read as retired and the cards of a removed deck read in the deck of their part.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:linear-algebra-recut;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "logging.level.com.skillpilot.backend=WARN", "spring.jpa.show-sql=false",
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600",
        ClaudeV1TestProperties.ENABLED, ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET, ClaudeV1TestProperties.BETA_DISABLED })
@ActiveProfiles("test")
class ClaudeV1LinearAlgebraRecutIntegrationTest {
    private static final String COURSE = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    private static final String COURSE_OPENING = "836fcf37-e661-5eeb-926c-b53ae0227ef4";
    private static final String PART_1_OPENING = "d2cb1af4-0945-5ff1-a568-7b58aa23e9bd";
    /** The former unit U1, which runs on as its first building block. */
    private static final String U1 = "7306eed2-7efa-5f27-a91f-af2443aa26ca";
    private static final String U1_OPENING = "9ea5af52-4c5f-5e56-a3d9-63dc1d01ca4d";
    private static final String U1_DECK = "73fa3e31-7e9d-54a0-988e-dd2500e31546";
    private static final String U2_DECK = "e01d5eea-acd6-578e-b5ff-e801554e125e";
    private static final String PART_1_DECK = "49e5c7c3-a2ba-5e7e-ae76-281ec6289c96";
    /** "Was die Elimination zeigt", the building block that holds the second half of the former U1. */
    private static final String ELIMINATION = "46ff39c9-c271-5f8f-88a5-c431cc07e1a8";
    /** The goals of the former U1 that the course still holds, in the order the former unit listed them. */
    private static final List<String> U1_KEPT = List.of(
            "52d2d088-ed2e-5908-9864-e257918a6c49", "8ad8f803-29f0-5f85-a0c0-6edcfa9d9ba3",
            "8c747481-401b-5a5d-aaf7-735e7749a2ec", "63f47380-7d68-5310-b020-5a8a8f708d13",
            "de79c37e-0a8c-5035-9c66-6e8a74de795c", "66baaa16-632c-5e19-8132-e56b5fa087bc",
            "f6667c63-035d-559c-a1d4-d9232a79e8bd", "7fdb7995-b18f-5e6f-9bc2-b20a63181b24",
            "630c42c7-64d5-56eb-9f17-3071cc31cdb9");
    /** Every atomic goal of the former U1 as a plan captured it before the cut: opening, goals, deck and tasks. */
    private static final List<String> U1_CAPTURED = List.of(U1_OPENING,
            U1_KEPT.get(0), U1_KEPT.get(1), U1_KEPT.get(2), U1_KEPT.get(3), U1_KEPT.get(4), U1_KEPT.get(5),
            U1_KEPT.get(6), U1_DECK, U1_KEPT.get(7), U1_KEPT.get(8));
    /** The refresher on vectors, which the goals of the former U1 require. */
    private static final List<String> REFRESHER = List.of("b8e742fe-ead8-519e-aa79-847b9fae6c71",
            "9e3c9b4b-15fc-5f23-a093-99740da70dc2", "a6c64e79-c903-5d32-ba9e-64d68bcfbbcf",
            "1cec0d1b-48a9-5b39-ad06-698217acab51");
    /** A card of the former U1 deck and one of the former U2 deck; both keep their IDs in the deck of Part I. */
    private static final String U1_CARD = "d257af4c-8956-55ec-840e-5d71ce9e48f5";
    private static final String U2_CARD = "ba755595-899e-540a-905a-b9eb2c2f626d";
    private static final String CARD_MOVE = "db/changelog/changes/050-move-linear-algebra-card-states-to-part-decks.yaml";
    private static final Map<String, Object> PASSED_CARD = Map.of("interval", 6, "repetition", 2, "ef", 2.36,
            "nextReview", 1_700_000_000_000L, "verifiedRecall", Map.of("status", "passed", "attempts", 1, "failures", 0,
                    "lastTestedAt", "2026-12-10T10:00:00Z", "passedAt", "2026-12-10T10:00:00Z"));
    private static final Map<String, Object> PRACTICED_CARD = Map.of("interval", 1, "repetition", 1, "ef", 2.5,
            "nextReview", 1_700_000_000_000L);
    @TempDir static Path edition;

    @DynamicPropertySource
    static void pinCourseEdition(DynamicPropertyRegistry properties) throws IOException {
        // One copy of the actual course files, as the course walkthrough reads it.
        Path source = Path.of("../curricula/US/MIT_OCW/18.06-aligned");
        Files.copy(source.resolve("curriculum_manifest.json"), edition.resolve("curriculum_manifest.json"));
        Files.createDirectory(edition.resolve("json"));
        try (var files = Files.newDirectoryStream(source.resolve("json"), "*.json")) {
            for (Path path : files) Files.copy(path, edition.resolve("json").resolve(path.getFileName()));
        }
        properties.add("skillpilot.landscapes.directory", () -> edition.toAbsolutePath().toString());
    }

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired LearnerLearningPlanRepository plans;
    @Autowired LearnerLearningPlanService planService;
    @Autowired LearnerService learnerService;
    @Autowired SrsCardStateStore cardStates;
    @Autowired LandscapeService landscapes;
    @Autowired DataSource dataSource;
    @Autowired JdbcTemplate jdbc;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach void close() { SecurityContextHolder.clearContext(); }

    @Test
    void theGoalsTheCutRemovedAreNotInTheCatalog() {
        for (String removed : List.of(U1_OPENING, U1_DECK, U2_DECK)) {
            assertThat(landscapes.getGoalDefinition(removed)).as(removed).isNull();
        }
        assertThat(landscapes.getGoalDefinition(PART_1_DECK).getNodeKind()).isEqualTo("memory");
        assertThat(landscapes.getGoalDefinition(U1).getContains()).contains(U1_KEPT.getFirst())
                .doesNotContain(U1_KEPT.get(4));
        assertThat(landscapes.getGoalDefinition(ELIMINATION).getContains()).contains(U1_KEPT.get(4));
    }

    /**
     * A learner who planned the former U1 before the cut: the block names the unit, which runs on as its first
     * building block, and every goal the unit held then. The removed opening is still the stored active goal and the
     * parked unit entry. The plan stays valid, keeps the goals that now lie in the next building block, and "weiter"
     * leads through exactly the goals of the block that are left. Nothing stored is rewritten by reading.
     */
    @ParameterizedTest(name = "AutoPilot {0}")
    @ValueSource(booleans = {false, true})
    void aPlanOnAFormerUnitStaysValidAndItsGoalsAreLearnedInChat(boolean autoPilot) throws Exception {
        createLearner(autoPilot);
        master(COURSE_OPENING, PART_1_OPENING, U1_OPENING);
        master(REFRESHER.toArray(String[]::new));
        Learner learner = learners.findById(learnerId).orElseThrow();
        plannedGoals.saveAndFlush(new PlannedGoal(learner, U1));
        LocalDate monday = LocalDate.now(ZoneId.of("Europe/Berlin")).with(DayOfWeek.MONDAY);
        var block = new LearnerLearningPlanApi.Block("u1", "learning", U1, "U1 · Lineare Gleichungssysteme", monday,
                monday.plusDays(13), null, U1_CAPTURED, List.of(U1), true);
        String storedBlocks = storePlan(learner, List.of(block));
        learner.setActiveGoalId(U1_OPENING);
        learner.setPendingUnitEntry(mapper.writeValueAsString(Map.of("targetGoalId", U1_KEPT.getFirst(),
                "openingGoalId", U1_OPENING, "curriculumDigest", digest(learner), "focusIds", List.of(U1))));
        learners.saveAndFlush(learner);

        assertThat(learnerService.isLearningPlanCompatible(learnerId, COURSE, COURSE, List.of(block))).isTrue();
        var detail = planService.getPlan(learnerId, COURSE, null);
        assertThat(detail.stale()).as("the plan is not outdated").isFalse();

        newChat();
        JsonNode state = context();
        assertThat(state.path("activeGoal").path("id").asText("")).as("the removed opening is no active goal")
                .isNotEqualTo(U1_OPENING);
        Set<String> learned = new LinkedHashSet<>();
        for (int step = 0; step < 2 * U1_KEPT.size() && learned.size() < U1_KEPT.size(); step++) {
            if (!state.path("activeGoal").isObject()) {
                state = read(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, writeArgs(state, Map.of())).path("context");
            }
            String id = state.path("activeGoal").path("id").asText();
            assertThat(U1_KEPT).as("\"weiter\" continues the planned goals of the former unit").contains(id);
            assertThat(learned.add(id)).as("%s is started once", id).isTrue();
            complete(state, id);
            state = context();
        }
        assertThat(learned).containsExactlyInAnyOrderElementsOf(U1_KEPT);
        assertThat(plans.findByLearner_SkillpilotIdOrderByLandscapeIdAsc(learnerId)).singleElement()
                .satisfies(plan -> assertThat(plan.getBlocksJson()).as("stored as captured").isEqualTo(storedBlocks));
        assertThat(planService.getPlan(learnerId, COURSE, null).stale()).isFalse();

        // The Cockpit's read with the removed opening as the stored active goal and as a further stored focus.
        learner = learners.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(U1_OPENING);
        learners.saveAndFlush(learner);
        plannedGoals.deleteAll(plannedGoals.findByLearner_SkillpilotId(learnerId));
        plannedGoals.saveAllAndFlush(List.of(new PlannedGoal(learner, U1), new PlannedGoal(learner, U1_OPENING)));
        var cockpit = learnerService.getLearnerState(learnerId);
        assertThat(cockpit.activeGoal()).as("the removed opening is no active goal").isNull();
        assertThat(cockpit.goals().planned()).extracting(com.skillpilot.backend.api.FrontierGoal::id)
                .doesNotContain(U1_OPENING);
        // Without the plan the Cockpit shows the stored focus: the former unit, and nothing for the removed opening.
        plans.deleteAll(plans.findByLearner_SkillpilotIdOrderByLandscapeIdAsc(learnerId));
        cockpit = learnerService.getLearnerState(learnerId);
        assertThat(cockpit.goals().planned()).extracting(com.skillpilot.backend.api.FrontierGoal::id)
                .containsExactly(U1);
        // As for every focus that no longer resolves, the Cockpit's read drops the entry on the removed opening.
        assertThat(plannedGoals.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                .containsExactly(U1);
    }

    /**
     * A backup made before the cut: results with the removed opening, the focus on the former unit, the plan on it and
     * the card states of the removed decks. It restores; the plan is current, the cards are in the deck of Part I, a
     * passed card stays passed, and a client that still names a removed deck reads and writes the deck of Part I.
     */
    @Test
    void aBackupFromBeforeTheCutRestores() throws Exception {
        createLearner(false);
        Learner source = learners.findById(learnerId).orElseThrow();
        Instant at = Instant.parse("2026-12-10T10:00:00Z");
        Map<String, MasteryEntryDTO> mastery = new LinkedHashMap<>();
        for (String id : List.of(COURSE_OPENING, PART_1_OPENING, U1_OPENING, REFRESHER.getFirst(), U1_KEPT.getFirst())) {
            mastery.put(id, new MasteryEntryDTO(1.0, at));
        }
        LocalDate monday = LocalDate.now(ZoneId.of("Europe/Berlin")).with(DayOfWeek.MONDAY);
        var block = new LearnerLearningPlanApi.Block("u1", "learning", U1, "U1 · Lineare Gleichungssysteme", monday,
                monday.plusDays(13), null, U1_CAPTURED, List.of(U1), true);
        var data = new LearnerDataDTO(source, mastery, List.of(U1), Set.of(),
                List.of(new LearnerLearningPlanApi.PortablePlan(COURSE, "Plan von vorher", List.of(block))),
                new PortableSrsData(1, Map.of(U1_DECK, Map.of(U1_CARD, PASSED_CARD), U2_DECK, Map.of(U2_CARD, PRACTICED_CARD))));
        Object service = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learnerService);
        String signature = ReflectionTestUtils.invokeMethod(service, "calculateSignature", data);
        createLearner(false);

        learnerService.importLearner(learnerId, new SignedLearnerDataDTO(data, signature));

        assertThat(plannedGoals.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId).containsExactly(U1);
        assertThat(plans.findByLearner_SkillpilotIdOrderByLandscapeIdAsc(learnerId)).singleElement()
                .satisfies(plan -> assertThat(plan.getCurriculumId()).isEqualTo(COURSE));
        assertThat(planService.getPlan(learnerId, COURSE, null).stale()).isFalse();
        assertThat(masteries.findById(new com.skillpilot.backend.domain.MasteryId(learnerId, U1_KEPT.getFirst())))
                .hasValueSatisfying(row -> assertThat(row.getValue()).isEqualTo(1.0));
        assertPartDeckHolds(Map.of(U1_CARD, PASSED_CARD, U2_CARD, PRACTICED_CARD));
        assertThat(cardStates.loadNode(learnerId, U1_DECK).cards()).as("nothing under the removed deck").isEmpty();

        // A client that still names the removed deck writes to the deck of Part I and loses nothing there.
        var stale = learnerService.getClientState(learnerId, U2_DECK);
        learnerService.upsertClientState(learnerId, U2_DECK, new com.skillpilot.backend.api.ClientStateRequest(null,
                Map.of(U2_CARD, Map.of("interval", 3, "repetition", 2, "ef", 2.5, "nextReview", 42)), stale.updatedAt()));
        assertThat(learnerService.getClientState(learnerId, PART_1_DECK).srsState())
                .containsEntry(U1_CARD, PASSED_CARD).containsKey(U2_CARD);
        assertThat(cardStates.loadNode(learnerId, U2_DECK).cards()).isEmpty();
    }

    /** Change 050 moves the stored card states of a removed deck to the deck of Part I; a passed card stays passed. */
    @Test
    void aPassedCardSurvivesTheMoveOfItsDeck() throws Exception {
        createLearner(false);
        Instant at = Instant.parse("2026-12-10T10:00:00Z");
        cardStates.replaceNode(learnerId, U1_DECK, Map.of(U1_CARD, PASSED_CARD), at);
        cardStates.replaceNode(learnerId, U2_DECK, Map.of(U2_CARD, PRACTICED_CARD), at.plusSeconds(60));

        runCardMove();

        assertPartDeckHolds(Map.of(U1_CARD, PASSED_CARD, U2_CARD, PRACTICED_CARD));
        assertThat(cardStates.loadNode(learnerId, PART_1_DECK).updatedAt()).isEqualTo(at.plusSeconds(60));
        assertThat(cardStates.loadNode(learnerId, U1_DECK).cards()).isEmpty();
    }

    private void assertPartDeckHolds(Map<String, Map<String, Object>> cards) {
        var part = learnerService.getClientState(learnerId, PART_1_DECK);
        cards.forEach((card, state) -> assertThat(part.srsState()).containsEntry(card, state));
        assertThat(learnerService.getClientState(learnerId, U1_DECK)).as("a removed deck reads as its successor")
                .isEqualTo(part);
        assertThat(cardStates.summaries(learnerId, List.of(PART_1_DECK)).get(PART_1_DECK).card(U1_CARD).recallStatus())
                .isEqualTo("passed");
    }

    /** Runs change 050 again on the test database, as a deployment runs it on the stored rows. */
    private void runCardMove() throws Exception {
        try {
            jdbc.update("DELETE FROM DATABASECHANGELOG WHERE ID = ?", "050-move-linear-algebra-card-states-to-part-decks");
        } catch (org.springframework.dao.DataAccessException noChangeLogYet) {
            // Liquibase creates its table on the first update.
        }
        try (Connection connection = dataSource.getConnection()) {
            new Liquibase(CARD_MOVE, new ClassLoaderResourceAccessor(), new JdbcConnection(connection)).update(new Contexts());
        }
    }

    private void complete(JsonNode state, String id) throws Exception {
        var goal = landscapes.getGoalDefinition(id);
        if (goal.getExamData() == null) {
            read(ClaudeV1Contract.TOOL_SET_MASTERY, writeArgs(state, Map.of("goalId", id)));
            return;
        }
        var evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", id));
        read(ClaudeV1Contract.TOOL_SET_MASTERY, writeArgs(state, Map.of("goalId", id,
                "evaluationCapability", evaluation.path("evaluationCapability").asText(),
                "earnedPoints", evaluation.path("scoring").path("passingPoints").asDouble())));
    }

    private String storePlan(Learner learner, List<LearnerLearningPlanApi.Block> blocks) throws Exception {
        var plan = new LearnerLearningPlan();
        plan.setLearner(learner);
        plan.setLandscapeId(COURSE);
        plan.setCurriculumId(COURSE);
        plan.setScopeFingerprint("sha256:" + "0".repeat(64));
        plan.setRevision(1);
        plan.setBlocksJson(mapper.writeValueAsString(blocks));
        plan.setCapturedAt(Instant.parse("2026-12-15T12:00:00Z"));
        plans.saveAndFlush(plan);
        return plan.getBlocksJson();
    }

    private void master(String... ids) {
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(java.util.Arrays.stream(ids).map(id -> new Mastery(learner, id, 1.0)).toList());
    }

    /** The digest the backend binds a parked unit entry to: the selected curriculum and the stored Personal Curriculum. */
    private static String digest(Learner learner) throws Exception {
        byte[] input = (learner.getSelectedCurriculum() + "\n" + learner.getPersonalCurriculum())
                .getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(input));
    }

    private void createLearner(boolean autoPilot) throws Exception {
        learnerId = "linear-algebra-recut-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(COURSE);
        learner.setStrictMode(true);
        learner.setAutoPilot(autoPilot);
        learner.setFollowLearningPlans(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(COURSE, Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", COURSE, "completedOptionIds", List.of(),
                        "migrationCompleted", true))));
        learners.saveAndFlush(learner);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused", List.of(
                new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ), new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        var pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private JsonNode context() throws Exception { return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of()); }

    private JsonNode read(String tool, Map<String, ?> args) throws Exception {
        var request = new LinkedHashMap<String, Object>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var spec = adapter.toolSpecifications().stream().filter(entry -> entry.tool().name().equals(tool)).findFirst().orElseThrow();
        var response = spec.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(tool, request));
        assertThat(response.isError()).as("%s: %s", tool, response.content()).isFalse();
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private Map<String, Object> writeArgs(JsonNode context, Map<String, ?> args) {
        var request = new LinkedHashMap<String, Object>(args);
        request.put("expectedStateVersion", context.path("stateVersion").asLong());
        request.put("clientRequestId", UUID.randomUUID().toString());
        return request;
    }
}
