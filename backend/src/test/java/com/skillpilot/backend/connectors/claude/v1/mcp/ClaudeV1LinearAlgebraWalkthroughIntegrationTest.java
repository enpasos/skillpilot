package com.skillpilot.backend.connectors.claude.v1.mcp;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.completion.CompletionReviewBindings;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.ChampionPracticeFingerprint;
import com.skillpilot.backend.service.CourseQualityProfileService;
import com.skillpilot.backend.service.DeckResourceService;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.service.VerifiedExamPassService;
import com.skillpilot.backend.service.srs.SrsCardRelease;
import com.skillpilot.backend.service.srs.SrsCardScope;
import com.skillpilot.backend.service.srs.SrsCard;
import com.skillpilot.backend.service.srs.SrsCardSelection;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import com.skillpilot.backend.service.srs.SrsDeckCatalog;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.TreeMap;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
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
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/** A local test of the served course and published Claude tool handlers, using H2 and no external coach account. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:linear-algebra-walkthrough;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        "logging.level.com.skillpilot.backend=WARN", "spring.jpa.show-sql=false",
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600",
        ClaudeV1TestProperties.ENABLED, ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET, ClaudeV1TestProperties.BETA_DISABLED })
@ActiveProfiles("test")
class ClaudeV1LinearAlgebraWalkthroughIntegrationTest {
    private static final String COURSE = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    @TempDir static Path edition;

    @DynamicPropertySource
    static void pinCourseEdition(DynamicPropertyRegistry properties) throws IOException {
        // A running backend deliberately invalidates its generation after a repository edit. Each run
        // exercises one copy of the actual course files even when an author is working on the next edition.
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
    @Autowired LearnerRepository learnerRepository;
    @Autowired MasteryRepository masteries;
    @Autowired VerifiedExamPassService passes;
    @Autowired CoachStateProjection chatText;
    @Autowired LearnerService learners;
    @Autowired SrsCardStateStore cardStates;
    @Autowired LandscapeService landscapes;
    @Autowired DeckResourceService resources;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcTemplate jdbc;
    private Learner learner;
    private String session;

    @AfterEach void close() { SecurityContextHolder.clearContext(); }

    @Test
    void bothDeckEditionsReleaseEachCardOnlyAfterEveryOriginIsMastered() throws Exception {
        configureLearner(false);
        var catalog = new SrsDeckCatalog(mapper);
        int decks = 0;
        Set<String> allCards = new HashSet<>();
        for (LearningGoal goal : landscapes.getById(COURSE).getGoals()) {
            var data = goal.getExtendedData();
            if (data == null || !data.containsKey("vocabularySource")) continue;
            ++decks;
            var de = catalog.deck(resources.resolveDeckResource(goal.getId(), data.get("vocabularySource").toString()), null).cards(true);
            var en = catalog.deck(resources.resolveDeckResource(goal.getId(), data.get("vocabularySourceEn").toString()), null).cards(true);
            assertThat(en).extracting(SrsCard::id).containsExactlyElementsOf(de.stream().map(SrsCard::id).toList());
            Set<String> origins = new LinkedHashSet<>();
            for (int i = 0; i < de.size(); i++) {
                var german = de.get(i);
                var english = en.get(i);
                assertThat(allCards.add(german.id())).as("unique card %s", german.id()).isTrue();
                assertThat(english.understandingGoalIds()).isNotEmpty().isEqualTo(german.understandingGoalIds());
                assertThat(List.of(english.front(), english.back(), german.front(), german.back())).allSatisfy(text -> assertThat(text).isNotBlank());
                for (String id : german.understandingGoalIds()) {
                    assertThat(landscapes.getGoalDefinition(id)).isNotNull();
                    origins.add(id);
                }
            }
            // Every deck starts with exactly its own origins open, even if a future deck shares one.
            setOriginMastery(origins, 0.0);
            assertLocks(goal, de.stream().map(SrsCard::id).toList());
            setOriginMastery(origins, 1.0);
            assertLocks(goal, List.of());
            for (String missing : origins) {
                setOriginMastery(Set.of(missing), 0.0);
                assertLocks(goal, de.stream().filter(card -> card.understandingGoalIds().contains(missing)).map(SrsCard::id).toList());
                setOriginMastery(Set.of(missing), 1.0);
            }
        }
        assertThat(decks).isEqualTo(3);
        assertThat(allCards).hasSize(117);
    }

    /**
     * Five cards were added to five unit decks after learners had passed the six cards of each. Since the cut into
     * building blocks (17 December 2026) they lie in the decks of the parts, three in Part I and one each in Parts II and
     * III: a learner who passed every other card of a part deck keeps those results, and the deck waits for the addition.
     */
    @Test
    void previousRecallAndPracticeSurviveTheExtendedDecks() throws Exception {
        configureLearner(false);
        Set<String> additions = Set.of("18e90fce-646f-5a38-a87e-03d274639534", "2778e155-ba16-5dd9-a66d-5dcd02cd1f78",
                "569027c7-1c57-57b1-a02a-025c34a3f084", "73eeef96-a044-502b-81d4-fb96d65221f8", "77738142-a362-584e-9fad-c487304ac465");
        Map<String, Integer> additionsPerDeck = Map.of("49e5c7c3-a2ba-5e7e-ae76-281ec6289c96", 3,
                "e9674962-7676-5ad5-8b8e-cb2d3d6e3515", 1, "ed84a79b-571a-50e2-980d-76dde86df192", 1);
        Map<String, Integer> previousPerDeck = Map.of("49e5c7c3-a2ba-5e7e-ae76-281ec6289c96", 46,
                "e9674962-7676-5ad5-8b8e-cb2d3d6e3515", 30, "ed84a79b-571a-50e2-980d-76dde86df192", 36);
        Set<String> visited = new HashSet<>();
        Set<String> extendedDecks = new HashSet<>();
        var catalog = new SrsDeckCatalog(mapper);
        var reviewedAt = Instant.parse("2026-12-10T12:00:00Z");
        String learnerId = learner.getSkillpilotId();
        for (var deck : landscapes.getById(COURSE).getGoals()) {
            var data = deck.getExtendedData();
            if (data == null || !data.containsKey("vocabularySource")) continue;
            var cards = catalog.deck(resources.resolveDeckResource(deck.getId(), data.get("vocabularySource").toString()), null).cards(true);
            List<SrsCard> newCards = cards.stream().filter(card -> additions.contains(card.id())).toList();
            if (newCards.isEmpty()) continue;
            extendedDecks.add(deck.getId());
            assertThat(newCards).as(deck.getTitle()).hasSize(additionsPerDeck.getOrDefault(deck.getId(), 0));
            newCards.forEach(card -> visited.add(card.id()));
            var oldCards = cards.stream().filter(card -> !additions.contains(card.id())).toList();
            assertThat(oldCards).as(deck.getTitle()).hasSize(previousPerDeck.getOrDefault(deck.getId(), 0));
            Map<String, Object> prior = new LinkedHashMap<>();
            for (var card : oldCards) {
                Instant at = reviewedAt.plusSeconds(prior.size());
                prior.put(card.id(), Map.of("nextReview", at.plusSeconds(86400).toEpochMilli(), "repetition", 2,
                        "interval", 3, "efactor", 2.6, "verifiedRecall", Map.of("status", "passed", "passedAt", at.toString(), "lastTestedAt", at.toString())));
            }
            // Construct a historical checkpoint in H2; use the current runtime for every subsequent read.
            cardStates.replaceNode(learnerId, deck.getId(), prior, reviewedAt);
            var before = cardStates.loadNode(learnerId, deck.getId());
            assertThat(before.readable()).containsExactlyInAnyOrderEntriesOf(prior);
            var summaries = cardStates.summaries(learnerId, List.of(deck.getId())).get(deck.getId()).cards();
            assertThat(SrsCardSelection.deckMastered(oldCards, summaries)).as("every previous card").isTrue();
            assertThat(learners.resolveSrsMasterySnapshot(learnerId, List.of(deck))).containsEntry(deck.getId(), false);
            assertThat(summaries).hasSize(oldCards.size());
            newCards.forEach(card -> assertThat(summaries).doesNotContainKey(card.id()));
            assertThat(cardStates.loadNode(learnerId, deck.getId())).isEqualTo(before);
            assertThat(passes.findForGoal(learnerId, deck.getId())).isEmpty();
        }
        assertThat(visited).isEqualTo(additions);
        assertThat(extendedDecks).isEqualTo(additionsPerDeck.keySet());
    }

    @ParameterizedTest(name = "AutoPilot {0}")
    @ValueSource(booleans = {false, true})
    void courseCanBeStudiedAndAssessedThroughThePublishedTools(boolean autoPilot) throws Exception {
        String destination = System.getenv("SKILLPILOT_M8_WALKTHROUGH_OUTPUT");
        boolean record = destination != null && !destination.isBlank();
        var backendAtStart = record ? backendSources() : Map.of();
        String materialAtStart = record ? measuredCourseMaterial() : null;
        configureLearner(autoPilot);
        newChat();
        var catalog = landscapes.getById(COURSE).getGoals();
        var goals = catalog.stream().collect(Collectors.toMap(LearningGoal::getId, goal -> goal));
        var expected = catalog.stream().filter(goal -> "atomic".equals(goal.getType()) && !"memory".equals(goal.getNodeKind()))
                .map(LearningGoal::getId).collect(Collectors.toSet());
        Set<String> learned = new LinkedHashSet<>();
        Set<String> recalled = new HashSet<>();
        Set<String> practiced = new HashSet<>();
        var observedExams = new LinkedHashMap<String, Map<String, Object>>();
        int examCount = 0;
        int openings = 0;
        JsonNode state = context();
        while (learned.size() < expected.size() || recalled.size() < 117) {
            if (takeOfferedCardStep(state, practiced, recalled)) {
                state = context();
                continue;
            }
            if (learned.size() == expected.size() && !state.path("activeGoal").isObject() && state.path("frontier").isEmpty()) {
                // Everything was learned in one day. No waiting card ever stopped the learner; the checks follow tomorrow.
                assertThat(recalled).as("no card is checked on the day its goal was passed").isEmpty();
                assertThat(state.path("cardStep").path("instruction").asText()).contains("the check opens tomorrow");
                letTheNextDayCome(jdbc, learner.getSkillpilotId());
                state = context();
            }
            state = activateOfferedGoal(state, autoPilot);
            var active = state.path("activeGoal");
            String id = active.path("id").asText();
            LearningGoal goal = goals.get(id);
            assertThat(goal).as("all active goals belong to this course").isNotNull();
            if ("memory".equals(goal.getNodeKind())) {
                verifyRecall(state, ClaudeV1Contract.TOOL_START_VERIFIED_RECALL, Map.of(), recalled);
                state = context();
                continue;
            }
            assertThat(learned.add(id)).as("ordinary goal %s is offered only once", goal.getTitle()).isTrue();
            String subject = goal.getDescription();
            if (goal.getExamData() != null) {
                // In the German catalog, some blocks describe what passing proves before naming the mark.
                subject = subject.split(" (?:Beim|Zum) Bestehen | Die Bestehensgrenze ", 2)[0];
                assertThat(subject).isNotBlank();
            }
            assertThat(active.path("description").asText()).as("teaching material for %s", goal.getShortKey())
                    .isEqualTo(chatText.projectReleasedEvaluationContent(subject));
            if (learned.size() == 1) assertThat(goal.getShortKey()).isEqualTo("linear-algebra-course-opening");
            if ("orientation".equals(goal.getSemanticKind())) ++openings;
            if (goal.getExamData() != null) {
                ++examCount;
                observedExams.put(id, pauseEvaluateAndRetry(state, goal, autoPilot));
            } else {
                var saved = read(ClaudeV1Contract.TOOL_SET_MASTERY, writeArgs(state, Map.of("goalId", id)));
                assertThat(saved.path("savedGoalId").asText()).isEqualTo(id);
            }
            state = context();
        }
        assertThat(learned).containsExactlyInAnyOrderElementsOf(expected);
        assertThat(examCount).isEqualTo(38);
        // The openings of the course and its three parts; a building block and the refresher U0 open without one.
        assertThat(openings).isEqualTo(4);
        assertThat(recalled).hasSize(117);
        assertThat(state.path("levelCompletion").path("complete").asBoolean()).as("whole course completion").isTrue();
        // Every ordinary goal and the three part decks.
        assertThat(state.path("progress").path("masteredGoals").asInt()).isEqualTo(expected.size() + 3).isEqualTo(160);
        if (record) {
            assertThat(backendSources()).as("same backend sources throughout the run").isEqualTo(backendAtStart);
            var files = new TreeMap<String, String>();
            try (var paths = Files.walk(edition)) {
                for (Path file : paths.filter(Files::isRegularFile).toList()) {
                    String digest = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(file)));
                    files.put(edition.relativize(file).toString().replace('\\', '/'), digest);
                }
            }
            Path directory = Files.createDirectories(Path.of(destination));
            var goalBindings = new TreeMap<String, String>();
            Path snapshot = edition.resolve("json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json");
            for (var goal : mapper.readTree(snapshot.toFile()).path("goals")) {
                goalBindings.put(goal.path("id").asText(), CompletionReviewBindings.canonicalHash(goal, mapper));
            }
            var evidence = new LinkedHashMap<String, Object>();
            evidence.put("schemaVersion", 2);
            assertThat(measuredCourseMaterial()).isEqualTo(materialAtStart);
            evidence.put("courseContentSha256", materialAtStart);
            evidence.put("backendSources", backendAtStart);
            evidence.put("autoPilot", autoPilot);
            evidence.put("completedAt", Instant.now().toString());
            evidence.put("sourceFiles", files);
            evidence.put("goalBindings", goalBindings);
            evidence.put("goalOrder", learned);
            evidence.put("assessments", observedExams);
            evidence.put("practicedCards", practiced.stream().sorted().toList());
            evidence.put("verifiedCards", recalled.stream().sorted().toList());
            evidence.put("masteredGoals", state.path("progress").path("masteredGoals").asInt());
            evidence.put("courseComplete", state.path("levelCompletion").path("complete").asBoolean());
            mapper.writerWithDefaultPrettyPrinter().writeValue(directory.resolve(autoPilot ? "autopilot.json" : "manual.json").toFile(), evidence);
        }
    }

    private String measuredCourseMaterial() {
        var images = new DefaultResourceLoader() {
            @Override public Resource getResource(String location) {
                if (location.startsWith("classpath:static/assets/")) {
                    return new FileSystemResource(Path.of("../curricula/US/MIT_OCW/18.06-aligned")
                            .resolve(location.substring("classpath:".length())));
                }
                return super.getResource(location);
            }
        };
        var service = new CourseQualityProfileService(mapper,
                new ChampionPracticeFingerprint(mapper, resources, images), resources, landscapes);
        var actual = service.contentSha256(landscapes.getById(COURSE));
        assertThat(actual).as("The typed course, its decks and its published illustrations").matches("sha256:[0-9a-f]{64}");
        return actual;
    }

    private static Map<String, String> backendSources() throws Exception {
        var result = new TreeMap<String, String>();
        for (Class<?> type : List.of(CoachStateProjection.class, ClaudeV1CoachContextProjector.class,
                ClaudeV1McpContractAdapter.class, ClaudeV1SessionCoordinator.class, LearnerService.class,
                VerifiedExamPassService.class, SrsCardScope.class, SrsCardRelease.class)) {
            String name = type.getName().substring("com.skillpilot.backend.".length()).replace('.', '/') + ".java";
            byte[] bytes = Files.readAllBytes(Path.of("src/main/java/com/skillpilot/backend").resolve(name));
            result.put(name, "sha256:" + HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes)));
        }
        return result;
    }

    private boolean takeOfferedCardStep(JsonNode state, Set<String> practiced, Set<String> recalled) throws Exception {
        var step = state.path("cardStep");
        var practice = step.path("practiceAction");
        if (practice.isObject()) {
            var args = mapper.convertValue(practice.path("arguments"), new TypeReference<Map<String, Object>>() {});
            var response = call(practice.path("tool").asText(), args);
            assertThat(response.isError()).as("open the offered card batch %s", response.content()).isFalse();
            var cards = mapper.valueToTree(response.meta().get("skillpilotMemoryCard")).path("cardBatch").path("cards");
            assertThat(cards.size()).as("the offered card practice supplies a question").isPositive();
            var card = cards.get(0);
            String id = card.path("id").asText();
            assertThat(practiced.add(id)).as("the known card %s leaves today's due cards", id).isTrue();
            read(ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD, writeArgs(state, Map.of(
                    "goalId", args.get("goalId"), "cardId", id, "rating", "known",
                    "reviewCapability", card.path("reviewCapability").asText())));
            return true;
        }
        var check = step.path("checkAction");
        if (!check.isObject()) return false;
        // The modeled learner requests a same-day check explicitly. The connector also supports accepting
        // its own proposal after successful practice on multiple days.
        if (!step.path("proposeCheck").asBoolean()) {
            assertThat(step.path("instruction").asText()).contains("learner explicitly asks");
        }
        verifyRecall(state, check.path("tool").asText(), mapper.convertValue(check.path("arguments"), new TypeReference<>() {}), recalled);
        return true;
    }

    private JsonNode activateOfferedGoal(JsonNode state, boolean autoPilot) throws Exception {
        if (state.path("activeGoal").isObject()) return state;
        var offered = new ArrayList<JsonNode>();
        state.path("frontier").forEach(offered::add);
        assertThat(offered).as("unfinished course, current progress %s", state.path("progress")).isNotEmpty();
        // Up to 17 goals are on offer at once; with their whole lesson texts the host could not show the context.
        assertThat(state.path("frontier").toString().length()).as("goals on offer, for the choice only").isLessThan(20_000);
        var choice = autoPilot ? offered.stream().filter(option -> option.path("autopilotChoice").asBoolean()).findFirst()
                .orElseThrow(() -> new AssertionError("AutoPilot choice missing: " + stateSummary(offered))) : offered.getFirst();
        String id = choice.path("id").asText();
        read(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, writeArgs(state, Map.of("goalId", id)));
        var activated = context();
        assertThat(activated.path("activeGoal").path("id").asText()).isEqualTo(id);
        return activated;
    }

    private Map<String, Object> pauseEvaluateAndRetry(JsonNode state, LearningGoal goal, boolean autoPilot) throws Exception {
        String id = goal.getId();
        var active = state.path("activeGoal");
        var exam = active.path("examData");
        assertThat(exam.path("task").asText())
                .isEqualToIgnoringWhitespace(chatText.projectReleasedEvaluationContent(goal.getExamData().getTaskContent()));
        assertThat(exam.path("maxPoints").asDouble()).isEqualTo(goal.getExamData().getScoring().getMaxPoints());
        assertThat(active.toString()).doesNotContain("Bestehensgrenze", "Beim Bestehen", "pass mark",
                "passingPoints", "solutionContent", "\"scoring\"");
        assertThat(exam.has("solutionContent")).isFalse();
        String previousSession = session;
        newChat();
        assertThat(session).isNotEqualTo(previousSession);
        state = context();
        assertThat(state.path("activeGoal").path("id").asText()).isEqualTo(id);
        assertThat(state.path("activeGoal").path("description")).isEqualTo(active.path("description"));
        assertThat(state.path("activeGoal").path("examData")).isEqualTo(exam);
        var evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", id));
        assertThat(evaluation.path("solutionContent").asText())
                .isEqualTo(chatText.projectReleasedEvaluationContent(goal.getExamData().getSolutionContent()));
        assertThat(evaluation.path("instruction").asText()).contains("begründe jeden Abzug konkret", "fehlende Belege");
        var scores = evaluation.path("scoring");
        assertThat(scores.path("steps").size()).isPositive();
        var submission = new LinkedHashMap<String, Object>();
        submission.put("goalId", id);
        submission.put("evaluationCapability", evaluation.path("evaluationCapability").asText());
        double incompleteScore = incompleteSubmissionScore(goal, scores, autoPilot);
        submission.put("earnedPoints", incompleteScore);
        // A failed attempt receives conversational feedback without a write. This negative probe
        // separately verifies that an accidental below-threshold write cannot create a pass.
        var rejection = call(ClaudeV1Contract.TOOL_SET_MASTERY, writeArgs(state, submission));
        assertThat(rejection.isError()).as("under-threshold score for %s", goal.getShortKey()).isTrue();
        assertThat(((McpSchema.TextContent) rejection.content().getFirst()).text())
                .contains("not been passed", "same exam goal remains active");
        assertThat(passes.findForGoal(learner.getSkillpilotId(), id)).isEmpty();
        var retry = context().path("activeGoal");
        assertThat(retry.path("description")).isEqualTo(active.path("description"));
        assertThat(retry.path("examData")).isEqualTo(exam);
        String retryGoal = retry.path("id").asText();
        assertThat(retryGoal).isEqualTo(id);
        submission.put("earnedPoints", scores.path("passingPoints").asDouble());
        var saved = read(ClaudeV1Contract.TOOL_SET_MASTERY, writeArgs(state, submission));
        assertThat(saved.path("savedGoalId").asText()).isEqualTo(id);
        assertThat(passes.findForGoal(learner.getSkillpilotId(), id)).singleElement().satisfies(pass -> {
            assertThat(pass.earnedPoints()).isEqualTo(pass.passingPoints());
            assertThat(pass.fingerprint()).isNotBlank();
        });
        var pass = passes.findForGoal(learner.getSkillpilotId(), id).getFirst();
        return Map.of("resumedGoalId", state.path("activeGoal").path("id").asText(),
                "incompleteScore", incompleteScore, "retryGoalId", retryGoal,
                "feedbackGuidanceReturned", evaluation.path("instruction").asText().contains("begründe jeden Abzug konkret"),
                "savedGoalId", saved.path("savedGoalId").asText(), "earnedPoints", pass.earnedPoints(),
                "passingPoints", pass.passingPoints(), "fingerprint", pass.fingerprint());
    }

    /** Score concrete response states against the released step IDs, independently of the threshold. */
    private double incompleteSubmissionScore(LearningGoal goal, JsonNode scoring, boolean autoPilot) {
        final Set<String> missing;
        Map<String, Double> partialCredits = Map.of();
        final double expected;
        switch (goal.getShortKey()) {
            case "linear-algebra-u0-check" -> {
                // The first three tasks are completely correct. The learner leaves the dot product blank.
                missing = Set.of("coordinate-products", "dot-product-sum", "dot-product-unknown");
                expected = 9;
            }
            case "linear-algebra-u1-closing-task" -> {
                missing = Set.of("product-row-setup", "product-column-setup", "product-row-values", "product-column-values", "product-method-check");
                expected = 12;
            }
            case "linear-algebra-u1-closing-task-elimination" -> {
                if (autoPilot) {
                    // For s = 5, only the row picture is justified. Only the other case
                    // earns its share of the interpretation of the reduced equation.
                    missing = Set.of("classification-consistent", "classification-elimination-cases");
                    partialCredits = Map.of("classification-consistent", 0.5, "classification-elimination-cases", 0.75);
                    expected = 11.75;
                } else {
                    // Only the count is given for s != 5. The reduced equation is
                    // interpreted in both pictures for s = 5 alone.
                    missing = Set.of("classification-inconsistent", "classification-elimination-cases");
                    partialCredits = Map.of("classification-inconsistent", 0.25, "classification-elimination-cases", 0.75);
                    expected = 11.5;
                }
            }
            case "linear-algebra-u2-closing-task-products" -> {
                missing = Set.of("blocks-cut", "blocks-square", "blocks-values", "blocks-backward");
                expected = 12;
            }
            case "linear-algebra-u2-closing-task-inverses" -> {
                if (autoPilot) {
                    // Gives both products without comparing them and all three sizes. For s = 0,
                    // verifies B = (5I - FC)/2 in both equations for every admissible C and F.
                    // No argument excludes other values of s.
                    missing = Set.of("order-products", "order-condition", "order-construction", "order-shapes");
                    partialCredits = Map.of("order-products", 0.25, "order-construction", 0.25, "order-shapes", 0.25);
                    expected = 11.75;
                } else {
                    missing = Set.of("gauss-jordan-start", "gauss-jordan-down", "gauss-jordan-up",
                            "gauss-jordan-result", "gauss-jordan-check");
                    expected = 10;
                }
            }
            case "linear-algebra-u3-closing-task-lu" -> {
                // In the cost question only scaling the dimension was answered (20 points, pass mark 17 since 18 December 2026).
                missing = Set.of("cost-matrix", "cost-right-side", "cost-reuse");
                expected = 16.25;
            }
            case "linear-algebra-u3-closing-task-permutations" -> {
                // The exchanges and the lower factor are correct. The upper factor and reconstruction are absent.
                missing = Set.of("palu-upper");
                expected = 12.75;
            }
            case "linear-algebra-u4-closing-task-subspaces" -> {
                // Both columns are stated, but the submission proves neither inclusion for the proposed plane.
                missing = Set.of("column-construct");
                partialCredits = Map.of("column-construct", 0.25);
                expected = 11.5;
            }
            case "linear-algebra-u4-closing-task-nullspace" -> {
                // For an arbitrary M the submission checks only M0=0, without proving closure.
                missing = Set.of("nullspace-proof");
                partialCredits = Map.of("nullspace-proof", 0.25);
                expected = 9.25;
            }
            case "linear-algebra-u5-closing-task-special-solutions" -> {
                // Gives the reverse example but omits the forward reduction and free-column calculation.
                missing = Set.of("reduced-divide", "reduced-r", "reduced-nullspace",
                        "reduced-pivots", "reduced-backward");
                partialCredits = Map.of("reduced-pivots", 0.25, "reduced-backward", 0.25);
                expected = 10.5;
            }
            case "linear-algebra-u5-closing-task-complete-solution" -> {
                // Lists the solutions of the unseen system and checks v, but neither shows that no other
                // solutions exist nor decides w.
                missing = Set.of("structure-solves", "structure-all", "structure-nonmember");
                partialCredits = Map.of("structure-solves", 0.25);
                expected = 10.25;
            }
            case "linear-algebra-u6-closing-task-independence" -> {
                // Gives a valid independent original pair and asserts that it spans the column space (rescored 19 December 2026).
                missing = Set.of("colbasis-spanning");
                partialCredits = Map.of("colbasis-spanning", 0.25);
                expected = 16.75;
            }
            case "linear-algebra-u6-closing-task-four-subspaces" -> {
                // Deduces the necessary condition from the left kernel and omits the converse (rescored 19 December 2026).
                missing = Set.of("left-condition");
                partialCredits = Map.of("left-condition", 0.75);
                expected = 16.75;
            }
            case "linear-algebra-u6b-closing-task-matrix-spaces" -> {
                // Only the guessed value of t and the two nullities are given for K.
                missing = Set.of("rank-backward", "rank-spaces");
                partialCredits = Map.of("rank-backward", 0.25, "rank-spaces", 0.25);
                expected = 9.75;
            }
            case "linear-algebra-u6b-closing-task-graph" -> {
                // Counts both networks separately but gives no derivation of the added edges.
                missing = Set.of("tree-euler");
                partialCredits = Map.of("tree-euler", 0.5);
                expected = 9.75;
            }
            case "linear-algebra-u7-closing-task-orthogonality" -> {
                if (autoPilot) {
                    // Names both pairs and checks a row, but proves the general relationship only for columns.
                    missing = Set.of("perp-row", "perp-pairs");
                    partialCredits = Map.of("perp-row", 0.25, "perp-pairs", 0.25);
                } else {
                    // Gives the defining equation and candidate directions without establishing a basis.
                    missing = Set.of("comp-basis");
                    partialCredits = Map.of("comp-basis", 1.25);
                }
                expected = 16.75;
            }
            case "linear-algebra-u7-closing-task-projections" -> {
                if (autoPilot) {
                    // Solves the normal equations for both coefficients and gives both decompositions.
                    // Neither numerical residual is checked against its direction or columns.
                    missing = Set.of("line-error", "plane-error");
                    partialCredits = Map.of("line-error", 2.0, "plane-error", 1.5);
                    expected = 16.5;
                } else {
                    // Uses the correct projection formula without deriving it for arbitrary input.
                    missing = Set.of("pmat-derive");
                    partialCredits = Map.of("pmat-derive", 0.75);
                    expected = 16.75;
                }
            }
            case "linear-algebra-u8-closing-task-least-squares-trial" -> {
                if (autoPilot) {
                    // Computes the solution, p and e, but compares only sample vectors instead of arguing for an arbitrary x,
                    // so neither the minimum value nor where it is reached follows.
                    missing = Set.of("ls-split", "ls-inequality", "ls-minimum", "ls-equality");
                    expected = 8.25;
                } else {
                    // States both residual conditions without interpreting them or checking either on the fitted data.
                    missing = Set.of("fit-sums");
                    partialCredits = Map.of("fit-sums", 0.25);
                    expected = 8.5;
                }
            }
            case "linear-algebra-u8-closing-task-orthonormal-directions-trial" -> {
                if (autoPilot) {
                    // Gives a projector formula and the correct first column without computing the components.
                    missing = Set.of("onp-column");
                    partialCredits = Map.of("onp-column", 0.5);
                    expected = 7.75;
                } else {
                    // Finds x and the weight by elimination instead of with the transpose, and checks lengths on one example.
                    missing = Set.of("onc-inverse", "onc-length", "onc-weight");
                    partialCredits = Map.of("onc-inverse", 0.25);
                    expected = 7.5;
                }
            }
            case "linear-algebra-u8-closing-task-gram-schmidt-trial" -> {
                missing = Set.of("qr-derive", "qr-least");
                if (autoPilot) {
                    // Derives the symbolic system but never carries out a triangular step on the data.
                    partialCredits = Map.of("qr-derive", 0.5);
                    expected = 7.75;
                } else {
                    // Correct factors and scaling, with no least squares derivation or solve.
                    expected = 7.25;
                }
            }
            case "linear-algebra-u9-closing-task-properties" -> {
                if (autoPilot) {
                    // Constructs only one triangular form and has no independent second pivot product to compare.
                    missing = Set.of("elim-value", "elim-second");
                    partialCredits = Map.of("elim-value", 0.25);
                    expected = 16.5;
                } else {
                    // Gives the permutations and their signs but never assembles the determinant polynomial or obtains its root.
                    missing = Set.of("big-value", "big-backward");
                    partialCredits = Map.of("big-value", 0.5);
                    expected = 16.25;
                }
            }
            case "linear-algebra-u9-closing-task-cofactors" -> {
                if (autoPilot) {
                    // Correct cofactors and both sample checks, but no argument for all entries of the product.
                    missing = Set.of("inv-offdiag");
                    partialCredits = Map.of("inv-offdiag", 0.25);
                    expected = 16.75;
                } else {
                    // Only the perturbed inverse entry, its domain and zero are determined.
                    missing = Set.of("inv-inverse", "inv-diagonal", "inv-offdiag");
                    expected = 13;
                }
            }
            case "linear-algebra-u10-closing-task-eigenvalues" -> {
                if (autoPilot) {
                    // Only the shared-direction argument is given; two equal-input spectra with distinct sums are never verified.
                    missing = Set.of("shift-reason");
                    partialCredits = Map.of("shift-reason", 0.25);
                    expected = 16.75;
                } else {
                    // The characteristic equation is found, but no nonzero direction in a shifted nullspace is substantiated.
                    missing = Set.of("char-poly", "char-vectors");
                    partialCredits = Map.of("char-poly", 0.25);
                    expected = 16.75;
                }
            }
            case "linear-algebra-u10-closing-task-diagonalization" -> {
                if (autoPilot) {
                    // A recurrence term or setup alone never connects the two initial modes to the general solution.
                    missing = Set.of("de-formula");
                    partialCredits = Map.of("de-formula", 0.25);
                    expected = 16.75;
                } else {
                    // Gives the eigenvalues and decay threshold but no general concrete power, fifth entry or boundary matrix.
                    missing = Set.of("pow-formula", "pow-entry", "pow-steady");
                    expected = 15.75;
                }
            }
            case "linear-algebra-u11-closing-task-differential-equations" -> {
                if (autoPilot) {
                    // A particular time sample or one column does not determine the full time-dependent matrix.
                    missing = Set.of("mexp-build");
                    partialCredits = Map.of("mexp-build", 0.5);
                    expected = 16.75;
                } else {
                    // Only the symbolic and parameter follow-ups are supplied for the second-order equation.
                    missing = Set.of("ode-system", "ode-eigen", "ode-solution");
                    expected = 15.5;
                }
            }
            case "linear-algebra-u11-closing-task-markov" -> {
                if (autoPilot) {
                    // The upper bound and its attainment on a determined right fixed direction are not both shown.
                    missing = Set.of("markov-size");
                    partialCredits = Map.of("markov-size", 0.5);
                    expected = 9.75;
                } else {
                    // The initial deviation and finite iterates are worked, but no trajectory for general k is derived.
                    missing = Set.of("chain-uk");
                    partialCredits = Map.of("chain-uk", 1.25);
                    expected = 9.75;
                }
            }
            case "linear-algebra-u12-closing-task-symmetric" -> {
                if (autoPilot) {
                    // There is no complete concrete orthonormal basis with its associated two projectors.
                    missing = Set.of("spec-pieces");
                    partialCredits = Map.of("spec-pieces", 0.5);
                    expected = 11.75;
                } else {
                    // One threshold or a bare interval result lacks the data-based comparison of both inertias.
                    missing = Set.of("piv-between");
                    partialCredits = Map.of("piv-between", 0.25);
                    expected = 11.75;
                }
            }
            case "linear-algebra-u12-closing-task-positive-definite" -> {
                if (autoPilot) {
                    // Expresses the quadratic form as a sum of two squared norms, but never proves
                    // that the two kernels have only the zero vector in common.
                    missing = Set.of("build-two");
                    partialCredits = Map.of("build-two", 0.25);
                    expected = 16.75;
                } else {
                    // The forward numerical geometry is entirely blank; the reverse ellipse and general answers are correct.
                    missing = Set.of("ell-axes", "ell-ends", "ell-scale");
                    expected = 15.75;
                }
            }
            case "linear-algebra-u13-closing-task-similar" -> {
                if (autoPilot) {
                    // Checks PM = MR for M with columns (2, -5) and (10, -25).
                    // These columns are dependent and no invertible choice is shown.
                    missing = Set.of("sim-connect", "sim-check");
                    partialCredits = Map.of("sim-connect", 0.25, "sim-check", 0.25);
                    expected = 11.75;
                } else {
                    // The G-to-Jordan computation and its two-column product check are blank.
                    missing = Set.of("jor-chain", "jor-check");
                    expected = 11.25;
                }
            }
            case "linear-algebra-u13-closing-task-svd" -> {
                if (autoPilot) {
                    // Both numerical SVDs are correct. Nothing justifies the free choice
                    // of an orthonormal basis for the right nullspace of R.
                    missing = Set.of("fs-shapes");
                    partialCredits = Map.of("fs-shapes", 0.25);
                    expected = 11.75;
                } else {
                    // All work on A, S, G and R is right; the reverse rank-two C problem is blank.
                    missing = Set.of("fs-build", "fs-free");
                    expected = 11;
                }
            }
            case "linear-algebra-part-3-exam" -> {
                if (autoPilot) {
                    // The range and one verified witness are given, but no family is shown to attain every allowed value.
                    missing = Set.of("cmp-range");
                    partialCredits = Map.of("cmp-range", 1.0);
                    expected = 16.75;
                } else {
                    // Square inverse, paired bases and dynamics are complete; the entire rectangular measurement is absent.
                    missing = Set.of("bas-pinv");
                    expected = 16;
                }
            }
            case "linear-algebra-part-2-exam" -> {
                if (autoPilot) {
                    // The recurrence follows from the last row, but there is no derivation
                    // of the corner-dependent weights. Its credit is capped with the other two steps.
                    missing = Set.of("rec-corner", "rec-corner-split", "rec-corner-growth");
                    partialCredits = Map.of("rec-corner", 0.25);
                    expected = 16;
                } else {
                    // The plane and its Gram area are solved. The missing three-dimensional
                    // argument also limits the combined credit for the two QR connections.
                    missing = Set.of("vol-gram", "vol-height", "vol-qr");
                    partialCredits = Map.of("vol-gram", 0.5);
                    expected = 15;
                }
            }
            case "linear-algebra-part-1-exam" -> {
                if (autoPilot) {
                    // The learner proves the true claims and omits both counterexamples and the even-order construction.
                    missing = Set.of("judge-column", "judge-four", "judge-even");
                    expected = 14.25;
                } else {
                    // Proves the right-hand side and exact solution set for the whole family of
                    // admissible third columns without selecting a concrete matrix B.
                    missing = Set.of("rebuild-choose");
                    partialCredits = Map.of("rebuild-choose", 0.25);
                    expected = 16.5;
                }
            }
            case "linear-algebra-u14-closing-task-transformations" -> {
                if (autoPilot) {
                    // States the correct matrix and uses it later, but never derives all four
                    // columns in the required output basis. The basis images earn no credit.
                    missing = Set.of("mat-matrix", "mat-outputs");
                    partialCredits = Map.of("mat-matrix", 0.75);
                    expected = 16.5;
                } else {
                    // Derives T(2, 7) from both given images but never derives the full action of T.
                    missing = Set.of("lin-standard");
                    partialCredits = Map.of("lin-standard", 0.75);
                    expected = 16.75;
                }
            }
            case "linear-algebra-u14-closing-task-compression" -> {
                if (autoPilot) {
                    // Explains both error formulas but gives the skew-basis single piece and
                    // its squared error without comparing that choice with the alternatives.
                    missing = Set.of("comp-single");
                    partialCredits = Map.of("comp-single", 0.25);
                } else {
                    // Compares all pairs by their error vectors and calculates the cross term
                    // in the skew basis, but never explains why it vanishes in the orthogonal basis.
                    missing = Set.of("comp-single", "comp-why");
                    partialCredits = Map.of("comp-single", 0.75, "comp-why", 0.5);
                }
                expected = 7.75;
            }
            case "linear-algebra-u14-closing-task-compression-pseudoinverse" -> {
                if (autoPilot) {
                    // The operator and its two projectors are given, but the measured fit and minimum norm are blank.
                    missing = Set.of("pinv-solve", "pinv-shortest");
                    expected = 15;
                } else {
                    // The least-squares operator is an unevaluated formula; everything else is correct.
                    missing = Set.of("pinv-left");
                    partialCredits = Map.of("pinv-left", 0.25);
                    expected = 15.75;
                }
            }
            case "linear-algebra-u15-closing-task-complex" -> {
                if (autoPilot) {
                    // One general Hermitian claim has no derivation, though the other argument is present.
                    missing = Set.of("he-orth");
                    partialCredits = Map.of("he-orth", 0.5);
                } else {
                    // An inverse is written down, but the adjoint rows never act on the measurement.
                    missing = Set.of("un-inverse");
                    partialCredits = Map.of("un-inverse", 0.25);
                }
                expected = 16.75;
            }
            case "linear-algebra-u15-closing-task-fourier" -> {
                if (autoPilot) {
                    // The factorization and row check are complete, but neither numerical half is evaluated or combined.
                    missing = Set.of("fft-split", "fft-combine");
                    expected = 16;
                } else {
                    // The general inverse and easier coefficients appear, without weighting the nontrivial measured mode.
                    missing = Set.of("fm-coeff");
                    partialCredits = Map.of("fm-coeff", 0.25);
                    expected = 16.75;
                }
            }
            default -> throw new AssertionError("Missing omission case for " + goal.getShortKey());
        }
        double score = 0;
        Set<String> omitted = new HashSet<>();
        for (var step : scoring.path("steps")) {
            String id = step.path("id").asText();
            if (missing.contains(id)) {
                omitted.add(id);
                double retained = partialCredits.getOrDefault(id, 0.0);
                assertThat(retained).isGreaterThanOrEqualTo(0.0).isLessThan(step.path("points").asDouble());
                score += retained;
            } else {
                score += step.path("points").asDouble();
            }
        }
        assertThat(omitted).containsAll(partialCredits.keySet()).isEqualTo(missing);
        assertThat(score).as("score for the specific omitted performance").isEqualTo(expected);
        assertThat(score).isLessThan(scoring.path("passingPoints").asDouble());
        return score;
    }

    private static String stateSummary(List<JsonNode> goals) {
        return goals.stream().map(entry -> entry.path("title").asText()).collect(Collectors.joining(", "));
    }

    private void verifyRecall(JsonNode state, String tool, Map<String, ?> args, Set<String> recalled) throws Exception {
        var batch = read(tool, args);
        var cards = batch.path("cards");
        assertThat(cards.size()).as("offered recall batch %s", batch.path("status")).isPositive();
        var answers = read(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS, Map.of("batchCapability", batch.path("batchCapability").asText()));
        var results = new ArrayList<Map<String, Object>>();
        for (var card : cards) {
            String id = card.path("cardId").asText();
            assertThat(recalled.add(id)).as("one verified result per distinct card %s", id).isTrue();
            results.add(Map.of("cardId", id, "passed", true));
        }
        read(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS, writeArgs(state, Map.of(
                "gradingCapability", answers.path("gradingCapability").asText(), "results", results)));
    }

    private void setOriginMastery(Set<String> ids, double value) {
        masteries.saveAllAndFlush(ids.stream().map(id -> new Mastery(learner, id, value)).toList());
    }

    private void assertLocks(LearningGoal deck, List<String> expected) {
        var state = learners.getClientState(learner.getSkillpilotId(), deck.getId());
        assertThat(state.excludedCardIds()).as(deck.getTitle()).isEmpty();
        assertThat(state.lockedCardIds()).as(deck.getTitle()).containsExactlyElementsOf(expected);
    }

    private void configureLearner(boolean autoPilot) throws Exception {
        learner = new Learner();
        learner.setSkillpilotId("linear-algebra-walk-" + UUID.randomUUID());
        learner.setSelectedCurriculum(COURSE);
        learner.setStrictMode(true);
        learner.setAutoPilot(autoPilot);
        learner.setFollowLearningPlans(false);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(COURSE, Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", COURSE, "completedOptionIds", List.of(), "migrationCompleted", true))));
        learner = learnerRepository.saveAndFlush(learner);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learner.getSkillpilotId(), new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused", List.of(
                new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ), new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        var pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private JsonNode context() throws Exception { return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of()); }

    private JsonNode read(String tool, Map<String, ?> args) throws Exception {
        var response = call(tool, args);
        assertThat(response.isError()).as("%s: %s", tool, response.content()).isFalse();
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private McpSchema.CallToolResult call(String tool, Map<String, ?> args) {
        var request = new LinkedHashMap<String, Object>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var spec = adapter.toolSpecifications().stream().filter(entry -> entry.tool().name().equals(tool)).findFirst().orElseThrow();
        return spec.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(tool, request));
    }

    private Map<String, Object> writeArgs(JsonNode context, Map<String, ?> args) {
        var request = new LinkedHashMap<String, Object>(args);
        request.put("expectedStateVersion", context.path("stateVersion").asLong());
        request.put("clientRequestId", UUID.randomUUID().toString());
        return request;
    }
}
