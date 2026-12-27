package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.SignedLearnerDataDTO;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.LearningPlanCompletionContext;
import com.skillpilot.backend.completion.LearningPlanCompletionProjection;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.repository.VerifiedExamPassRepository;
import com.skillpilot.backend.service.DeckResourceService;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import com.skillpilot.backend.service.srs.SrsDeckCatalog;
import io.modelcontextprotocol.spec.McpSchema;
import java.nio.file.Path;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.TestPropertySource;

/**
 * Revised mathematics and physics exams in ordinary study. Prior knowledge and scores are fixtures.
 * The Claude tools select, present, resume and record the real catalog exams. A scored result
 * stays bound to the material that was graded, including across export and restore.
 */
@TestPropertySource(properties = {"spring.jpa.show-sql=false",
        "skillpilot.security.signing-secret=physics-revision-test-archive-key-de20656f-2c62"})
class MathPhysicsAssessmentRevisionIntegrationTest extends ClaudeV1CompletionRouteTestSupport {
    private static final String Q43_OPENING = "d21d3651-bec2-5511-a63b-379438f8d648";
    private static final String COORDINATES = "b2fab23f-4b80-5f94-97a8-4e821a1bb642";
    private static final String ADDITION = "22b66c1e-50b1-505f-a388-c39131a4e1c3";
    private static final String TRANSLATION = "f198e1c7-2c58-4c41-a444-7b3b4040b07e";
    private static final String TRANSLATION_EXAM = "0908a10d-9b8c-4c09-8e8f-04e236bd2af8";
    private static final String ROOTS_EXAM = "d4c44697-d842-4346-be8f-38c3b9a305a4";
    private static final String RADIANS = "82597dfb-0ec6-4a77-abaf-e1d6bdd12041";
    private static final String POLAR = "4f64f771-20ba-581a-86ba-bcdb1759e4d2";
    private static final String ROOTS = "8e18154d-41d6-592e-ba98-537edad338e8";
    private static final String COMPLEX_CORE = "95445a98-d6c5-53e5-b4d9-b11e8a0ea962";
    private static final String COMPLEX_MATRIX = "29a3514b-f2fa-577f-8888-f0bd6f408194";
    private static final String MATRIX = "eda8580e-1f10-5dbd-9aaf-92367f40a6bd";
    private static final String EQUATION = "5922affd-b1f9-5ad9-963e-25d3734c3b72";
    private static final String MANDELBROT = "34dc8c9b-f61b-50ca-8daa-0d46277c7b32";
    private static final String MODELLING = "281e0c6e-d06d-580f-8443-4369f0ea524b";
    private static final String CUP = "6420e4be-fcb1-537a-8367-206431e5b14e";
    private static final String DECK = "1eb0b286-2dac-5164-8d39-cd36c5704bc4";
    private static final Set<String> MATRIX_SKILLS = Set.of(
            "304111dd-426b-520b-a275-3fa37da1b0e0", "b5062446-332f-4a67-aaf7-3bfa3e5aded9",
            "f378917f-2ca7-4c68-bd66-3f9457095dd5");
    /** Closing tasks of the matrix blocks that also apply in Bavaria. */
    private static final Set<String> MATRIX_EXAMS = Set.of(
            "f2fd0dc1-7e7c-56ad-aadc-856a61c01756", "9fa41c90-055d-5ca9-9b31-876b18e274db",
            "b737e35b-be7c-5c62-a91c-43aee106c9a1");
    private static final Set<String> PREVIOUSLY_WAIVED = Stream.concat(MATRIX_SKILLS.stream(), Stream.of(POLAR, ROOTS))
            .collect(Collectors.toUnmodifiableSet());
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final Path DELTA = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-physics-v1/tasks/catalog-delta.actual.json");
    private static final Path METHODS = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-methods-v1/tasks/catalog-delta.actual.json");
    private static final Path CONDUCTOR_TASKS = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-conductor-v1/tasks/catalog-delta.actual.json");
    private static final Path PILOT_TASKS = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-pilot-exams-v1/tasks/catalog-delta.actual.json");
    private static final Path SINGLE_SLIT_TASK = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-single-slit-232-20261212-v1/tasks/catalog-delta.actual.json");
    private static final Path MATH_TASKS = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-phase1-v1/math/tasks/catalog-delta.actual.json");
    private static final Path COMPLEX_DELTA = Path.of("../curricula/DE/Gymnasium/quality/learning-units/"
            + "math-physics-learning-flow-20261212-complex-v1/view-catalog-delta.actual.json");

    @Autowired private ClaudeV1CapabilityService capabilities;
    @Autowired private CoachStateProjection projection;
    @Autowired private VerifiedExamPassRepository receipts;
    @Autowired private DeckResourceService decks;
    @Autowired private SrsCardStateStore cardStates;

    enum Exam {
        GRAVITATION("8a1d4093-9832-5010-b1ca-9d32d8c05afa", 18, 30, 25, 30),
        COLOURS("2c195204-2e21-5369-8782-7bf4fc41bf9f", 10, 17, 14, 17),
        MATTER_WAVES("2c3f9ee1-fe78-5583-8eb1-fa6369b95905", 18, 30, 25, 30),
        CONDUCTOR("d9d0fc38-14e7-5a81-8ffc-241e77d06aa8", 10, 12, 10, 12),
        SINGLE_SLIT("e1abfda1-f1c4-5b32-a6bd-da605698bf73", 6, 10, 8, 10),
        PENDULUM("1659e056-c7ac-553d-b4d6-467cc5688dd1", 18, 30, 25, 30),
        BRAKE("82feb329-c3bc-58ba-a5b0-6ccdf226dbeb", 18, 30, 25, 30),
        FIBRE("7e2017d0-e76e-559c-bace-d5d7809a241f", 18, 30, 25, 30),
        TRANSFORMER("11c964ff-be82-5d02-8cd7-ccb41cda8f4f", 14, 24, 20, 24),
        TIME_STEPS("3791c574-2194-52fa-846b-ee1d4e2c5877", 11, 12, 51, 60),
        GROWTH("c87597fd-4d54-5e9a-a3d0-9a2943d8153c", 10, 20, 16, 20),
        COMPLEX("a8525adc-fad3-53f5-953f-213bd37b09e8", 10, 20, 17, 20),
        GONDOLA("3b1f0646-fd0e-5d9d-b515-a5a45417a005", 10, 20, 16, 20);

        final String id;
        final double historicalPass;
        final double historicalMaximum;
        final double pass;
        final double maximum;

        Exam(String id, double historicalPass, double historicalMaximum, double pass, double maximum) {
            this.id = id;
            this.historicalPass = historicalPass;
            this.historicalMaximum = historicalMaximum;
            this.pass = pass;
            this.maximum = maximum;
        }
    }

    @Override
    @BeforeEach
    void launchSupportedProfileSession() {
        Learner learner = new Learner();
        learnerId = "exam-revision-" + UUID.randomUUID();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setStrictMode(true);
        learnerRepository.saveAndFlush(learner);
    }

    @ParameterizedTest
    @ValueSource(strings = {"DE-HE", "DE-BY", "national"})
    void catalogWithoutCourseSeparatesContextualWaiversFromRecordedPasses(String land) throws Exception {
        var root = new HashMap<String, Object>(Map.of("selected", true, "stage", "CrossStage"));
        if (!land.equals("national")) root.put("filterId", land);
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                ROOT, root, MATH, Map.of("selected", true),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learnerRepository.saveAndFlush(learner);
        var context = learners.getLearningPlanCompletionContext(learnerId);
        // The automatic profile evaluates the whole curriculum. Observe only atoms here.
        var observed = new LinkedHashSet<>(Set.of(COORDINATES, ADDITION, TRANSLATION, ROOTS, POLAR));
        if (land.equals("DE-BY")) observed.addAll(PREVIOUSLY_WAIVED);
        var targets = context.level2TargetGoalIds();
        var own = context.ownDemand();
        var passes = new HashMap<String, Double>();
        if (!land.equals("DE-BY")) passes.put(Exam.COMPLEX.id, 1.0);
        if (!land.equals("DE-HE")) passes.put(MANDELBROT, 1.0);
        assertThat(targets).containsAll(observed).contains(DECK, TRANSLATION_EXAM).doesNotContain(Exam.COMPLEX.id);
        assertThat(targets.contains(MANDELBROT)).isEqualTo(passes.containsKey(MANDELBROT));
        assertThat(targets.contains(COMPLEX_CORE)).isEqualTo(!land.equals("DE-BY"));
        assertThat(targets.contains(COMPLEX_MATRIX)).isEqualTo(!land.equals("DE-BY"));
        assertThat(targets.contains(ROOTS_EXAM)).isEqualTo(!land.equals("DE-HE"));
        var projection = new LearningPlanCompletionProjection();
        var waived = projection.waivedGoals(context, observed, ids -> passes);
        assertThat(waived).doesNotContain(COORDINATES, ADDITION, TRANSLATION, ROOTS);
        // Since 27 December 2026 the building block of the roots of unity has a closing task that applies in every Land.
        assertThat(own.rootGoalIds()).doesNotContain(COORDINATES, ADDITION, TRANSLATION, ROOTS);
        assertThat(projection.waivedGoals(context, observed, ids -> Map.of(DECK, 1.0)))
                .doesNotContain(COORDINATES, ADDITION, TRANSLATION);
        if (land.equals("DE-BY")) {
            // Since 23 December 2026 these closing tasks examine the matrix skills, so no skill is an obligation of its own.
            assertThat(targets).containsAll(MATRIX_EXAMS);
            assertThat(own.coveredGoalIds()).containsAll(MATRIX_SKILLS);
            assertThat(own.rootGoalIds()).doesNotContainAnyElementsOf(MATRIX_SKILLS);
            assertThat(waived).doesNotContainAnyElementsOf(PREVIOUSLY_WAIVED);
            var matrixPasses = MATRIX_EXAMS.stream().collect(Collectors.toMap(id -> id, id -> 1.0));
            assertThat(projection.waivedGoals(context, observed, ids -> matrixPasses)).containsAll(MATRIX_SKILLS);
        }
        assertThat(waived).doesNotContain(POLAR);
        // Only current exams can waive their prerequisites. The old paper is historical.
        var allExams = new HashMap<>(passes);
        if (targets.contains(COMPLEX_CORE)) {
            allExams.put(COMPLEX_CORE, 1.0);
            allExams.put(COMPLEX_MATRIX, 1.0);
        }
        allExams.put(TRANSLATION_EXAM, 1.0);
        if (targets.contains(ROOTS_EXAM)) allExams.put(ROOTS_EXAM, 1.0);
        // The closing tasks of the building blocks still ask for these skills, so the older exams alone waive none of them.
        assertThat(projection.waivedGoals(context, observed, ids -> allExams))
                .doesNotContain(COORDINATES, ADDITION, TRANSLATION, ROOTS, POLAR);
        var complexSkills = Set.of(COORDINATES, ADDITION, TRANSLATION, ROOTS, POLAR);
        examsBuildingOn(context, complexSkills).forEach(exam -> allExams.put(exam, 1.0));
        assertThat(projection.waivedGoals(context, observed, ids -> allExams)).containsAll(complexSkills);
        assertThat(projection.waivedGoalsWithCards(context, observed,
                ids -> learners.resolveLearningPlanCompletionMastery(learnerId, allExams, ids), Map.of()))
                .doesNotContain(COORDINATES, ADDITION, POLAR, ROOTS);
        assertThat(recorded()).isEmpty();
        assertThat(examPasses.findForGoal(learnerId, COORDINATES)).isEmpty();

        // The real plan and the coach see the outstanding cards despite the old pass.
        if (passes.containsKey(Exam.COMPLEX.id)) {
            masteryRepository.saveAndFlush(new Mastery(learner, Exam.COMPLEX.id, 1.0));
            var old = previous(Exam.COMPLEX);
            transactions.executeWithoutResult(ignored ->
                    examPasses.record(learnerId, Exam.COMPLEX.id, old, 10.0, 20.0, 10.0));
            assertNoAdditionalCredit();
            var first = learners.getLearnerState(learnerId).levelCompletion();
            assertThat(first.waivedTargetGoalIds()).doesNotContain(COORDINATES, ADDITION);
        }
        if (passes.containsKey(MANDELBROT)) {
            masteryRepository.saveAndFlush(new Mastery(learner, MANDELBROT, 1.0));
            var software = AssessmentMaterialRevision.of(landscapeDefinitions.getGoalDefinition(MANDELBROT).getExamData());
            transactions.executeWithoutResult(ignored ->
                    examPasses.record(learnerId, MANDELBROT, software, 11.0, 12.0, 11.0));
        }
        assertNoAdditionalCredit();
        assertThat(learners.getCoachLearnerState(learnerId).levelCompletion().waivedTargetGoalIds())
                .doesNotContain(COORDINATES, ADDITION, TRANSLATION, ROOTS);
        assertThat(projection.waivedGoalsWithCards(context, observed,
                ids -> learners.resolveLearningPlanCompletionMastery(learnerId, passes, ids), Map.of()))
                .doesNotContain(COORDINATES, ADDITION, TRANSLATION, ROOTS);
        assertThat(recorded()).isEqualTo(passes);
        if (passes.containsKey(Exam.COMPLEX.id)) {
            var old = previous(Exam.COMPLEX);
            assertThat(examPasses.findForGoal(learnerId, Exam.COMPLEX.id)).singleElement().satisfies(receipt -> {
                assertThat(receipt.fingerprint()).isEqualTo(old.fingerprint());
                assertThat(receipt.passingPoints()).isEqualTo(10.);
                assertThat(receipt.planningCreditBindingIds()).isEmpty();
            });
        }
    }

    /** The exams of the learner's curriculum whose own prerequisites lead to one of these goals. */
    private static Set<String> examsBuildingOn(LearningPlanCompletionContext context, Set<String> goals) {
        var exams = new LinkedHashSet<String>();
        for (String id : context.level2TargetGoalIds()) {
            var goal = context.canonicalGoals().get(id);
            if (goal == null || goal.getExamData() == null) continue;
            var seen = new LinkedHashSet<>(goal.getRequires());
            for (var queue = new java.util.ArrayDeque<>(seen); !queue.isEmpty();) {
                var prerequisite = context.canonicalGoals().get(queue.remove());
                if (prerequisite == null || prerequisite.getRequires() == null) continue;
                prerequisite.getRequires().stream().filter(seen::add).forEach(queue::add);
            }
            if (goals.stream().anyMatch(seen::contains)) exams.add(id);
        }
        return exams;
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void anOldExamPassCannotStrandTheLastLockedCardsInChat(boolean autoPilot) throws Exception {
        configureSubjectTestCurriculum(null, "SekII", "LK", "DE-HE", MATH);
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(learner);
        // Since 27 December 2026 the equations have a card too, so a card needs every goal the old exam covered.
        var chain = Set.of(COORDINATES, ADDITION, POLAR, RADIANS, MATRIX, EQUATION,
                "9a0987cd-1e6e-5c09-a602-9fda43b8f655", "5ba7b5aa-7ad5-5605-bcb5-f4aa4b4c6b2d",
                "a7fb1a7a-8315-5bcb-842e-48293293dfcc");
        var time = Instant.parse("2026-12-01T10:00:00Z");
        var state = fillOtherResults(learner, chain, time);
        var old = previous(Exam.COMPLEX);
        masteryRepository.saveAndFlush(new Mastery(learner, Exam.COMPLEX.id, 1.0));
        transactions.executeWithoutResult(status ->
                examPasses.record(learnerId, Exam.COMPLEX.id, old, 10., 20., 10.));
        var raw = recorded();
        var historical = examPasses.export(learnerId);
        assertThat(raw).containsEntry(Exam.COMPLEX.id, 1.0);
        assertThat(raw.keySet()).doesNotContainAnyElementsOf(chain);
        // The cards of the roots of unity and of the history of the complex numbers follow goals outside the chain.
        var early = Set.of("math_complex_c14", "math_complex_c18");
        assertThat(state.get(DECK)).containsKeys("math_complex_c11", "math_complex_c13").containsKeys(early.toArray(String[]::new));
        var locked = new LinkedHashSet<>(state.get(DECK).keySet());
        locked.removeAll(early);
        for (boolean done : List.of(false, true, false)) {
            Map<String, Object> saved = new HashMap<>(state.get(DECK));
            if (!done) saved.keySet().retainAll(early);
            transactions.executeWithoutResult(status -> cardStates.replaceNode(learnerId, DECK, saved, time));
            var level = learners.getCoachLearnerState(learnerId).levelCompletion();
            assertThat(level.complete()).isEqualTo(done);
            assertThat(level.planningCreditGoalIds()).isEmpty();
            if (done) {
                assertThat(level.pendingTargetCount()).isZero();
                assertThat(level.waivedTargetGoalIds()).containsAll(chain);
            } else {
                assertThat(learners.getClientState(learnerId, DECK).lockedCardIds()).containsExactlyInAnyOrderElementsOf(locked);
                assertThat(level.pendingTargetCount()).isEqualTo(chain.size() + 1);
                assertThat(level.waivedTargetGoalIds()).doesNotContainAnyElementsOf(chain);
                JsonNode chat = openSession("de");
                var offers = StreamSupport.stream(chat.required("frontier").spliterator(), false).toList();
                assertThat(offers).extracting(item -> item.required("id").asText())
                        .containsExactlyInAnyOrder(COORDINATES, RADIANS);
                assertThat(offers).filteredOn(item -> item.path("autopilotChoice").asBoolean())
                        .hasSize(autoPilot ? 1 : 0);
                assertThat(chat.at("/stateMachine/requiredAction").asText()).isEqualTo("setActiveGoal");
            }
            assertThat(recorded()).isEqualTo(raw);
            assertThat(examPasses.export(learnerId)).isEqualTo(historical);
            assertThat(cardStates.loadNode(learnerId, DECK).readable()).isEqualTo(saved);
        }
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void lastCardInStrictFocusLeadsToItsEarlierOriginInChat(boolean autoPilot) throws Exception {
        String q1 = "composition:de-he-gym-sekii-math-lk:structure:q1";
        String deck = "ca708087-71f8-5fae-91c5-b80721a4208f";
        String criterion = "d2b8f4e7-2418-412b-881f-917f04d26fca";
        String exam = "65cfab82-2269-4a28-880b-5d702e8cfe7a";
        configureSubjectTestCurriculum(null, "SekII", "LK", "DE-HE", MATH);
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(learner);
        var time = Instant.parse("2026-12-01T10:00:00Z");
        var cards = fillOtherResults(learner, Set.of(criterion), time).get(deck);
        assertThat(cards.remove("math_analysis_c19")).isNotNull();
        var revision = AssessmentMaterialRevision.of(landscapeDefinitions.getGoalDefinition(exam).getExamData());
        transactions.executeWithoutResult(status -> {
            cardStates.replaceNode(learnerId, deck, cards, time);
            examPasses.record(learnerId, exam, revision, 19., 20., 17.);
        });
        var before = recorded();
        var receipts = examPasses.export(learnerId);
        learners.setPlannedGoals(learnerId, Set.of(q1));
        JsonNode chat = openSession("de");
        assertThat(chat.required("frontier").size()).isZero();
        assertThat(chat.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        var narrow = learners.getCoachLearnerState(learnerId);
        assertThat(narrow.goals().scope_completed()).isFalse();
        var broader = narrow.stateMachine().goalOptions().getFirst().selectionGoalIds();
        assertThat(broader).containsExactly("composition:de-he-gym-sekii-math-lk:structure:sek2-lk");
        successful(ClaudeV1Contract.TOOL_SET_FOCUS, Map.of("goalIds", broader,
                "expectedStateVersion", version(), "clientRequestId", UUID.randomUUID().toString()));
        chat = mapper.valueToTree(context());
        if (!autoPilot) {
            assertThat(chat.at("/frontier/0/id").asText()).isEqualTo(criterion);
            successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", criterion,
                    "expectedStateVersion", version(), "clientRequestId", UUID.randomUUID().toString()));
            chat = mapper.valueToTree(context());
        }
        assertThat(chat.at("/activeGoal/id").asText()).isEqualTo(criterion);
        assertThat(recorded()).isEqualTo(before);
        assertThat(learners.getClientState(learnerId, deck).lockedCardIds()).contains("math_analysis_c19");
        successful(ClaudeV1Contract.TOOL_SET_MASTERY, Map.of("goalId", criterion,
                "expectedStateVersion", version(), "clientRequestId", UUID.randomUUID().toString()));
        assertThat(learners.getClientState(learnerId, deck).lockedCardIds()).isEmpty();
        assertThat(recorded()).containsAllEntriesOf(before).containsEntry(criterion, 1.).hasSize(before.size() + 1);
        assertThat(cardStates.loadNode(learnerId, deck).readable()).isEqualTo(cards);
        assertThat(examPasses.export(learnerId)).isEqualTo(receipts);
    }

    private Map<String, Map<String, Object>> fillOtherResults(Learner learner, Set<String> missing, Instant time) {
        var scope = learners.getLearningPlanCompletionContext(learnerId);
        var catalog = new SrsDeckCatalog(mapper);
        var passed = Map.of("verifiedRecall", Map.of("status", "passed", "passedAt", time.toString()));
        var state = new HashMap<String, Map<String, Object>>();
        var rows = new java.util.ArrayList<Mastery>();
        for (String id : scope.level2TargetGoalIds()) {
            var goal = scope.canonicalGoals().get(id);
            if (goal == null || goal.getContains() != null && !goal.getContains().isEmpty()
                    || missing.contains(id)) continue;
            if (CompletionProfileCompiler.isMemory(goal)) {
                var resource = decks.resolveDeckResource(id, (String) goal.getExtendedData().get("vocabularySource"));
                var saved = new HashMap<String, Object>();
                catalog.deck(resource, new HashMap<>()).cards(true).forEach(card -> saved.put(card.id(), passed));
                state.put(id, saved);
            } else {
                rows.add(new Mastery(learner, id, 1.0));
            }
        }
        masteryRepository.saveAllAndFlush(rows);
        transactions.executeWithoutResult(status ->
                state.forEach((id, values) -> cardStates.replaceNode(learnerId, id, values, time)));
        return state;
    }

    private void assertNoAdditionalCredit() {
        var before = recorded();
        var state = learners.getLearnerState(learnerId).levelCompletion();
        assertThat(state.calculationStatus()).isEqualTo("valid");
        String[] newWork = {Q43_OPENING, COORDINATES, RADIANS, TRANSLATION, TRANSLATION_EXAM, ROOTS_EXAM,
                COMPLEX_CORE, COMPLEX_MATRIX};
        assertThat(state.waivedTargetGoalIds()).doesNotContain(COMPLEX_CORE, COMPLEX_MATRIX, EQUATION, MATRIX);
        assertThat(state.planningCreditGoalIds()).doesNotContain(newWork);
        assertThat(learners.getUnitPlanningCredits(learnerId)).doesNotContainKeys(newWork);
        assertThat(recorded()).isEqualTo(before).doesNotContainKeys(newWork);
        for (String id : newWork) {
            assertThat(examPasses.findForGoal(learnerId, id)).isEmpty();
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"SekII", "CrossStage"})
    void mandelbrotPassPreservesItsReceiptAndGrantsNoMatrixCredit(String stage) throws Exception {
        configureSubjectTestCurriculum(null, stage, "LK", "DE-BY", MATH);
        String exam = MANDELBROT;
        String coordinates = COORDINATES;
        // Matrix product and both table skills, polar form and roots of unity.
        var outside = PREVIOUSLY_WAIVED;
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, exam, 1.0));
        transactions.executeWithoutResult(ignored -> {
            var scope = learners.getLearnerLandscapeClosure(learnerId, ROOT, "de").stream()
                    .filter(row -> MATH.equals(row.getLandscapeId()))
                    .findFirst().orElseThrow().getPersonalCurriculumProjection();
            assertThat(scope.seedAtomicGoalIds()).contains(exam).containsAll(outside).doesNotContain(coordinates);
            assertThat(scope.requiredByPaths()).containsKey(coordinates);
            var context = learners.getLearningPlanCompletionContext(learnerId);
            var demand = context.ownDemand();
            var credits = new LearningPlanCompletionProjection()
                .waivedGoals(context, context.level2TargetGoalIds(), ids -> Map.of(exam, 1.0));
            assertThat(demand.rootGoalIds()).containsAll(MATRIX_SKILLS).doesNotContain(coordinates, POLAR, ROOTS);
            assertThat(demand.coveredGoalIds()).contains(coordinates, POLAR, ROOTS, TRANSLATION);
            assertThat(demand.coveredGoalIds()).doesNotContainAnyElementsOf(MATRIX_SKILLS);
            assertThat(credits).doesNotContainAnyElementsOf(outside);
            assertThat(learners.getMastery(learnerId)).containsEntry(exam, 1.0).doesNotContainKeys(outside.toArray(String[]::new));
        });
        assertThat(masteryRepository.findByLearner_SkillpilotId(learnerId)).extracting(Mastery::getGoalKey).containsExactly(exam);
        var revision = AssessmentMaterialRevision.of(landscapeDefinitions.getGoalDefinition(exam).getExamData());
        transactions.executeWithoutResult(ignored -> examPasses.record(learnerId, exam, revision, 11.0, 12.0, 11.0));
        var receipt = examPasses.findForGoal(learnerId, exam).getFirst();
        assertThat(receipt.fingerprint()).isEqualTo(revision.fingerprint());
        assertThat(receipt.passingPoints()).isEqualTo(11.);
        var passOnly = mapper.readValue(mapper.writeValueAsBytes(learners.exportLearner(learnerId)), SignedLearnerDataDTO.class);
        learners.importLearner(learnerId, passOnly);
        assertNoAdditionalCredit();
        assertThat(learners.getMastery(learnerId)).containsEntry(exam, 1.0).doesNotContainKeys(outside.toArray(String[]::new));
        // A genuine pass on one matrix goal must not fill in any of the other four.
        String first = "b5062446-332f-4a67-aaf7-3bfa3e5aded9";
        var restored = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(restored, first, 1.0));
        var oneMatrixPass = mapper.readValue(mapper.writeValueAsBytes(learners.exportLearner(learnerId)), SignedLearnerDataDTO.class);
        learners.importLearner(learnerId, oneMatrixPass);
        learners.importLearner(learnerId, oneMatrixPass);
        assertThat(examPasses.findForGoal(learnerId, exam)).containsExactly(receipt);
        var results = learners.getMastery(learnerId);
        assertThat(results).containsEntry(exam, 1.0).containsEntry(first, 1.0);
        for (String id : outside) if (!id.equals(first)) assertThat(results).doesNotContainKey(id);
    }

    private static Stream<Arguments> matrixPracticeCases() {
        return Stream.of(false, true).flatMap(auto -> Stream.of(
                Arguments.of("DE-HE", "LK", auto),
                Arguments.of("DE-NW", "LK", auto), // same skill without the Hessian assessment
                Arguments.of("DE-HE", "GK", auto)));
    }

    @ParameterizedTest
    @MethodSource("matrixPracticeCases")
    void reconstructFirstColumnOnlyAtTheMatrixGoal(String land, String course, boolean autoPilot) throws Exception {
        configureSubjectTestCurriculum(null, "SekII", course, land, MATH);
        boolean advanced = course.equals("LK");
        var goal = advanced ? MATRIX : EQUATION;
        var targets = learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds();
        assertThat(targets).contains(goal);
        assertThat(targets.contains(MATRIX)).isEqualTo(advanced);
        assertThat(targets.contains(COMPLEX_MATRIX)).isEqualTo(advanced && land.equals("DE-HE"));
        transactions.executeWithoutResult(ignored -> prepare(goal, autoPilot));
        var before = recorded();
        var offer = openSession("de");
        var choice = StreamSupport.stream(offer.required("frontier").spliterator(), false)
                .filter(row -> goal.equals(row.path("id").asText())).findFirst().orElseThrow();
        assertThat(choice.path("autopilotChoice").asBoolean()).isEqualTo(autoPilot);
        assertThat(offer.toString()).doesNotContain("Das Heft mit dem Tintenfleck");
        if (!advanced) {
            assertThat(call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", MATRIX,
                    "expectedStateVersion", version(), "clientRequestId", UUID.randomUUID().toString())).isError()).isTrue();
        }
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", goal,
                "expectedStateVersion", offer.required("stateVersion").asLong(),
                "clientRequestId", UUID.randomUUID().toString()));
        JsonNode start = mapper.valueToTree(context());
        checkMatrixPractice(start, goal, false);
        var resumed = openSession("en");
        assertThat(resumed.required("stateVersion")).isEqualTo(start.required("stateVersion"));
        checkMatrixPractice(resumed, goal, true);
        assertThat(recorded()).isEqualTo(before).doesNotContainKeys(goal, COMPLEX_MATRIX);
        if (advanced && land.equals("DE-HE")) {
            assertThat(learners.getClientState(learnerId, DECK).lockedCardIds()).contains("math_complex_c11");
        }
    }

    private void checkMatrixPractice(JsonNode chat, String goal, boolean english) {
        assertThat(chat.at("/activeGoal/id").asText()).isEqualTo(goal);
        if (!MATRIX.equals(goal)) {
            assertThat(chat.toString()).doesNotContain("Das Heft mit dem Tintenfleck", "The notebook with the ink blot");
            return;
        }
        var practice = chat.at("/activeGoalContext/practiceExercise");
        assertThat(practice.path("title").asText())
                .isEqualTo(english ? "The notebook with the ink blot" : "Das Heft mit dem Tintenfleck");
        // The ink blot hides the first column, and only the second one can be read.
        assertThat(practice.path("prompt").asText())
                .contains(english ? "second column" : "zweite Spalte", "$\\begin{pmatrix}3\\\\-2\\end{pmatrix}$", "$x+yi$");
        assertThat(practice.path("evidenceCriteria").size()).isEqualTo(4);
        assertThat(practice.toString()).doesNotContain("solution", "hint", "-2-3i", "−2−3i");
        var render = call(ClaudeV1Contract.TOOL_RENDER_GOAL_VISUALIZATION, Map.of(
                "goalId", MATRIX, "expectedStateVersion", chat.required("stateVersion").asLong()));
        assertThat(render.isError()).isFalse();
        assertThat(mapper.<JsonNode>valueToTree(render.structuredContent()).required("goalVisualization"))
                .isEqualTo(chat.required("goalVisualization"));
        assertThat(chat.at("/goalVisualization/imageUrl").asText()).contains("/" + MATRIX + "/");
    }

    private static Stream<Arguments> cylinderPracticeCases() {
        return Stream.of("DE-HE", "DE-BE").flatMap(land -> Stream.of(
                Arguments.of(land, "LK", MODELLING),
                Arguments.of(land, "LK", CUP),
                Arguments.of(land, "LK", "19481f5d-94de-4a74-b765-cbebd1525994"), // solids of revolution
                Arguments.of(land, "GK", "23c8b5f9-ab35-4071-a3d4-b76a669a0995"))); // net change
    }

    @ParameterizedTest(name = "{0}, {1}, goal {2}")
    @MethodSource("cylinderPracticeCases")
    void practiseMeanCrossSectionOnlyWhileModelling(String land, String course, String goal) throws Exception {
        configureSubjectTestCurriculum(null, "SekII", course, land, MATH);
        var targets = learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds();
        assertThat(targets).contains(goal);
        assertThat(targets.contains(MODELLING)).isEqualTo(course.equals("LK"));
        assertThat(targets.contains(CUP)).isEqualTo(course.equals("LK"));
        // The modelling step must work in Berlin without the separate goal for general function means.
        assertThat(targets.contains("c1c80b80-733f-599d-a2fc-f4dc50eabde2")).isEqualTo(land.equals("DE-HE"));
        transactions.executeWithoutResult(ignored -> prepare(goal, false));
        var before = recorded();
        assertThat(before).doesNotContainKey(goal);
        var offer = openSession("de");
        assertThat(offer.required("frontier").findValuesAsText("id")).contains(goal);
        assertThat(offer.toString()).doesNotContain("Wie viel passt in die Vase?");
        if (course.equals("GK")) {
            assertThat(call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", MODELLING,
                    "expectedStateVersion", version(), "clientRequestId", UUID.randomUUID().toString())).isError()).isTrue();
        }
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", goal,
                "expectedStateVersion", offer.required("stateVersion").asLong(),
                "clientRequestId", UUID.randomUUID().toString()));
        JsonNode start = mapper.valueToTree(context());
        checkCylinderPractice(start, goal, false);
        var resumed = openSession("en");
        assertThat(resumed.required("stateVersion")).isEqualTo(start.required("stateVersion"));
        checkCylinderPractice(resumed, goal, true);
        assertThat(recorded()).isEqualTo(before).doesNotContainKey(goal);
    }

    private static void checkCylinderPractice(JsonNode chat, String goal, boolean english) {
        assertThat(chat.at("/activeGoal/id").asText()).isEqualTo(goal);
        JsonNode practice = chat.at("/activeGoalContext/practiceExercise");
        if (MODELLING.equals(goal)) {
            assertThat(practice.path("title").asText())
                    .isEqualTo(english ? "How much does the vase hold?" : "Wie viel passt in die Vase?");
            // The last question asks for the cylinder of the same height and capacity.
            assertThat(practice.path("prompt").asText())
                    .contains("$20\\,\\mathrm{cm}$", "$r(x)=\\sqrt{p+qx}$", english ? "What base area does it need?"
                            : "Wie groß muss seine Grundfläche sein?");
            assertThat(practice.path("evidenceCriteria").size()).isEqualTo(4);
            assertThat(practice.toString()).doesNotContain("solution", "hint", "680", "34\\\\pi");
        } else {
            assertThat(chat.toString()).doesNotContain("Wie viel passt in die Vase?", "How much does the vase hold?");
            if (CUP.equals(goal)) {
                assertThat(chat.at("/activeGoal/examData/task").asText()).isNotBlank();
                assertThat(chat.toString()).doesNotContain("practiceExercise", "solutionContent", "passingPoints");
            }
        }
    }

    @Test
    void savedCupPassLeavesTheCisternAndItsTwoSkillsOpenAcrossCourseChanges() throws Exception {
        String cup = CUP;
        String balance = "23c8b5f9-ab35-4071-a3d4-b76a669a0995";
        String stock = "ece68088-71a8-466b-874c-09e6baac19fc";
        String cistern = "9cad015d-6dad-5658-bf0e-84529d49dab4";
        var task = landscapeDefinitions.getGoalDefinition(cup);
        var revision = AssessmentMaterialRevision.of(task.getExamData());
        // The old 10/20 receipt binds the scored material. A change of coverage must not change its identity.
        assertThat(revision.fingerprint()).isEqualTo("sha256:285a6d13991289599a7d44d63680393bb252de9f6f955e740d1004885e62ecdd");
        assertThat(task.getExamData().getCoveredGoalIds()).doesNotContain(balance, stock);
        var water = landscapeDefinitions.getGoalDefinition(cistern);
        assertThat(water.getRequires()).contains(balance, stock);
        assertThat(water.getExamData().getCoveredGoalIds()).containsExactlyInAnyOrder(balance, stock);

        // A saved scope choice keeps personalization complete through a course change.
        var root = Map.of("selected", true, "filterId", "DE-HE", "stage", "SekII");
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(ROOT, root,
                MATH, Map.of("selected", true, "filterId", "LK", "extensionSelection", "maximum"),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learnerRepository.saveAndFlush(learner);
        var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        assertThat(new CompletionProfileCompiler().normalizePrerequisites(graph).transitivePrerequisites(cup))
                .doesNotContain(balance, stock);
        var day = LocalDate.now(java.time.ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("water", "learning", null, "Integral", day, day.plusDays(6),
                null, List.of(balance, stock, cup, cistern));
        var saved = learningPlans.upsert(learnerId, MATH, new LearnerLearningPlanApi.UpsertRequest(
                0L, "Integral", List.of(block)), day);
        // All other work, including cards and the basin exam, is complete. Only the cistern needs both skills.
        fillOtherResults(learner, Set.of(balance, stock, cistern), Instant.parse("2026-12-01T10:00:00Z"));
        transactions.executeWithoutResult(ignored -> examPasses.record(learnerId, cup, revision, 10., 20., 10.));
        var previous = recorded();
        var receipt = examPasses.findForGoal(learnerId, cup).getFirst();
        assertThat(previous).containsEntry(cup, 1.).doesNotContainKeys(balance, stock, cistern);
        for (String course : List.of("LK", "GK", "LK")) {
            learners.setPersonalCurriculum(learnerId, Map.of(ROOT, root, MATH, Map.of("selected", true, "filterId", course)),
                    null, null);
            var plan = learningPlans.getPlan(learnerId, MATH, day);
            assertThat(plan.stale()).isFalse();
            assertThat(plan.planId()).isEqualTo(saved.planId());
            assertThat(plan.revision()).isEqualTo(saved.revision());
            assertThat(plan.blocks().getFirst().atomicGoalIds().contains(cup)).isEqualTo(course.equals("LK"));
            assertThat(plan.nextEligibleGoal().goalId()).isIn(balance, stock);
            var level = learners.getCoachLearnerState(learnerId).levelCompletion();
            assertThat(level.waivedTargetGoalIds()).doesNotContain(balance, stock, cistern);
            assertThat(level.planningCreditGoalIds()).isEmpty();
            assertThat(learners.getPlanningScope(learnerId, MATH).openAtomicGoalIds()).contains(balance, stock, cistern);
            assertThat(recorded()).isEqualTo(previous);
            assertThat(examPasses.findForGoal(learnerId, cup)).containsExactly(receipt);
        }
    }

    static Stream<Arguments> exams() {
        return Stream.of(Exam.values()).flatMap(exam -> Stream.of(false, true).map(auto -> Arguments.of(exam, auto)));
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("exams")
    void resumeInAnotherLanguageAndGradeOnlyTheCurrentExam(Exam exam, boolean autoPilot) throws Exception {
        configure(exam);
        if (exam == Exam.COMPLEX) {
            // Neither edition of the combined task can be started again, even with its skills in place.
            transactions.executeWithoutResult(ignored -> prepare(COMPLEX_CORE, autoPilot, MATRIX));
            var before = recorded();
            assertThat(before.keySet()).containsAll(landscapeDefinitions.getGoalDefinition(exam.id).getRequires());
            assertThat(learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds())
                    .contains(COMPLEX_CORE, COMPLEX_MATRIX).doesNotContain(exam.id);
            var offer = openSession(autoPilot ? "en" : "de");
            assertThat(StreamSupport.stream(offer.required("frontier").spliterator(), false)
                    .map(row -> row.required("id").asText())).contains(COMPLEX_CORE).doesNotContain(exam.id);
            var attempt = call(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", exam.id,
                    "expectedStateVersion", offer.required("stateVersion").asLong(),
                    "clientRequestId", UUID.randomUUID().toString()));
            assertThat(attempt.isError()).isTrue();
            var error = mapper.readTree(((McpSchema.TextContent) attempt.content().getFirst()).text());
            assertThat(error.required("errorCode").asText()).isEqualTo("CONFLICT");
            assertThat(error.required("message").asText()).contains("not offered");
            assertThat(version()).isEqualTo(offer.required("stateVersion").asLong());
            assertThat(recorded()).isEqualTo(before);
            assertThat(examPasses.findForGoal(learnerId, exam.id)).isEmpty();
            return;
        }
        resumeAndGrade(new CurrentExam(exam.id, exam.pass, exam.maximum), autoPilot, previous(exam));
    }

    private record CurrentExam(String id, double pass, double maximum) {}

    private static Stream<Arguments> splitComplexExams() {
        return Stream.of(false, true).flatMap(auto -> Stream.of(
                Arguments.of("GK", COMPLEX_CORE, auto),
                Arguments.of("LK", COMPLEX_CORE, auto),
                Arguments.of("LK", COMPLEX_MATRIX, auto)));
    }

    @ParameterizedTest
    @MethodSource("splitComplexExams")
    void resumeSplitComplexExams(String course, String id, boolean autoPilot) throws Exception {
        configureSubjectTestCurriculum("G9", "SekII", course, "DE-HE", MATH);
        boolean core = id.equals(COMPLEX_CORE);
        boolean advanced = course.equals("LK");
        var other = core ? COMPLEX_MATRIX : COMPLEX_CORE;
        var targets = learners.getLearningPlanCompletionContext(learnerId).level2TargetGoalIds();
        assertThat(targets).contains(COMPLEX_CORE).doesNotContain(Exam.COMPLEX.id);
        assertThat(targets.contains(COMPLEX_MATRIX)).isEqualTo(advanced);
        var task = landscapeDefinitions.getGoalDefinition(id);
        if (core) {
            assertThat(task.getExamData().getCoveredGoalIds()).containsExactlyInAnyOrder(
                    EQUATION, "9a0987cd-1e6e-5c09-a602-9fda43b8f655",
                    "5ba7b5aa-7ad5-5605-bcb5-f4aa4b4c6b2d", "a7fb1a7a-8315-5bcb-842e-48293293dfcc");
        } else {
            assertThat(task.getRequires()).containsExactly(MATRIX);
            assertThat(task.getExamData().getCoveredGoalIds()).containsExactly(MATRIX);
        }

        // A genuine pass on the combined paper must survive both new exams without satisfying either.
        var old = Exam.COMPLEX;
        var oldMaterial = AssessmentMaterialRevision.of(landscapeDefinitions.getGoalDefinition(old.id).getExamData());
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, old.id, 1.0));
        transactions.executeWithoutResult(ignored ->
                examPasses.record(learnerId, old.id, oldMaterial, old.pass, old.maximum, old.pass));
        var receipt = examPasses.findForGoal(learnerId, old.id).getFirst();
        var open = learners.getPlanningScope(learnerId, MATH).openAtomicGoalIds();
        assertThat(open).contains(COMPLEX_CORE).doesNotContain(old.id);
        assertThat(open.contains(COMPLEX_MATRIX)).isEqualTo(advanced);
        var exam = core ? new CurrentExam(id, 13, 16) : new CurrentExam(id, 3, 4);
        resumeAndGrade(exam, autoPilot, oldMaterial);

        assertThat(recorded()).containsEntry(old.id, 1.0).doesNotContainKey(other);
        assertThat(examPasses.findForGoal(learnerId, old.id)).containsExactly(receipt);
        assertThat(examPasses.findForGoal(learnerId, other)).isEmpty();
        var level = learners.getCoachLearnerState(learnerId).levelCompletion();
        assertThat(level.waivedTargetGoalIds()).doesNotContain(other);
        assertThat(level.planningCreditGoalIds()).doesNotContain(other);
        var remaining = learners.getPlanningScope(learnerId, MATH).openAtomicGoalIds();
        assertThat(remaining).doesNotContain(old.id, id);
        assertThat(remaining.contains(other)).isEqualTo(advanced);
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void resumeHessianTranslationAndRecordItsOwnPass(boolean autoPilot) throws Exception {
        configureSubjectTestCurriculum(null, "SekII", "GK", "DE-HE", MATH);
        checkComplexApplication(new CurrentExam(TRANSLATION_EXAM, 6, 8),
                TRANSLATION, "composition:de-he-gym-sekii-math-gk:structure:he-upper-4-q4-3-forms-arithmetic-equations",
                autoPilot);
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void resumeBavarianRootsOfUnityAndRecordTheirOwnPass(boolean autoPilot) throws Exception {
        configureSubjectTestCurriculum(null, "SekII", "LK", "DE-BY", MATH);
        checkComplexApplication(new CurrentExam(ROOTS_EXAM, 13, 16),
                ROOTS, "composition:de-by-gym-sekii-math-lk:structure:lk-sek-ii-only-q4-weitere-kompetenzen-"
                        + "sekii-j12-subject-content-248d7dc3-6d85-55b3-8859-584c79869d75", autoPilot);
    }

    private void checkComplexApplication(CurrentExam exam, String target, String section, boolean autoPilot)
            throws Exception {
        var definition = landscapeDefinitions.getGoalDefinition(exam.id);
        assertThat(definition.getRequires()).containsExactly(target);
        assertThat(definition.getExamData().getCoveredGoalIds()).containsExactly(target);
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(learnerId, MATH, List.of(section)))
                .contains(target, exam.id);
        // Both applications have new identities. There is no historical edition to restore.
        resumeAndGrade(exam, autoPilot, null);
    }

    private void resumeAndGrade(CurrentExam exam, boolean autoPilot, AssessmentMaterialRevision old) throws Exception {
        transactions.executeWithoutResult(ignored -> prepare(exam.id, autoPilot));
        var before = recorded();
        assertThat(before).doesNotContainKey(exam.id);
        var material = landscapeDefinitions.getGoalDefinition(exam.id).getExamData();
        var current = AssessmentMaterialRevision.of(material);
        var offer = openSession(autoPilot ? "en" : "de");
        var choice = StreamSupport.stream(offer.required("frontier").spliterator(), false)
                .filter(row -> exam.id.equals(row.path("id").asText())).findFirst().orElseThrow();
        assertThat(choice.path("autopilotChoice").asBoolean()).isEqualTo(autoPilot);
        successful(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, Map.of("goalId", exam.id,
                "expectedStateVersion", offer.required("stateVersion").asLong(),
                "clientRequestId", UUID.randomUUID().toString()));
        var started = mapper.<JsonNode>valueToTree(context());
        checkTaskAndEvaluation(exam, material, started);

        // No conversation or tool result is replayed. A new launch has only the stored learner state.
        var resumed = openSession(autoPilot ? "de" : "en");
        assertThat(resumed.required("stateVersion")).isEqualTo(started.required("stateVersion"));
        assertThat(recorded()).isEqualTo(before);
        String evaluation = checkTaskAndEvaluation(exam, material, resumed);
        assertThat(capabilities.verifyExamEvaluationCapability(evaluation, session, exam.id, version()).materialFingerprint())
                .isEqualTo(current.fingerprint());

        if (old != null) {
            // Hold the session and state version fixed. The previous material alone must prevent a write.
            String stale = capabilities.mintExamEvaluationCapability(session, exam.id, version(), old.fingerprint());
            reject(exam, stale, material.getScoring().getMaxPoints(), "materials have changed");
        }
        // Zero for a core explanation, full marks on all other steps. The upstream
        // grader chooses the marks. The backend must enforce the current threshold.
        if (exam.id.equals(COMPLEX_CORE)) reject(exam, evaluation, 12, "not been passed");
        if (exam.id.equals(COMPLEX_MATRIX)) reject(exam, evaluation, 2, "not been passed");
        if (exam.id.equals(Exam.SINGLE_SLIT.id)) {
            reject(exam, evaluation, 6, "not been passed");
            reject(exam, evaluation, 7, "not been passed");
        }
        if (exam.id.equals(Exam.PENDULUM.id)) reject(exam, evaluation, 20, "not been passed");
        if (exam.id.equals(Exam.BRAKE.id)) reject(exam, evaluation, 22, "not been passed");
        if (exam.id.equals(Exam.FIBRE.id)) reject(exam, evaluation, 24, "not been passed");
        if (exam.id.equals(Exam.TRANSFORMER.id)) reject(exam, evaluation, 19, "not been passed");
        reject(exam, evaluation, exam.pass - 0.5, "not been passed");
        assertThat(recorded()).isEqualTo(before);
        assertThat(examPasses.findForGoal(learnerId, exam.id)).isEmpty();

        var saved = successful(ClaudeV1Contract.TOOL_SET_MASTERY, grade(exam, evaluation, exam.pass));
        assertThat(saved).containsEntry("savedGoalId", exam.id);
        assertThat(learners.getMastery(learnerId)).containsEntry(exam.id, 1.0);
        assertThat(recorded()).containsAllEntriesOf(before).containsEntry(exam.id, 1.0)
                .hasSize(before.size() + 1);
        assertThat(examPasses.findForGoal(learnerId, exam.id)).singleElement().satisfies(receipt -> {
            assertThat(receipt.fingerprint()).isEqualTo(current.fingerprint());
            assertThat(receipt.passingPoints()).isEqualTo(exam.pass);
            assertThat(receipt.maxPoints()).isEqualTo(exam.maximum);
            assertThat(receipt.earnedPoints()).isEqualTo(exam.pass);
            assertThat(receipt.planningCreditBindingIds()).isEmpty();
        });
    }

    @ParameterizedTest
    @EnumSource(Exam.class)
    void restoringAnOldPassKeepsItsOwnMaterialAndThreshold(Exam exam) throws Exception {
        configure(exam);
        var current = AssessmentMaterialRevision.of(landscapeDefinitions.getGoalDefinition(exam.id).getExamData());
        var old = previous(exam);
        assertThat(old.taskRevision()).isNotEqualTo(current.taskRevision());
        assertThat(old.rubricRevision()).isNotEqualTo(current.rubricRevision());
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        masteryRepository.saveAndFlush(new Mastery(learner, exam.id, 1.0));
        assertThat(examPasses.findForGoal(learnerId, exam.id)).isEmpty();
        double maximum = landscapeDefinitions.getGoalDefinition(exam.id).getExamData().getScoring().getMaxPoints();
        assertThat(maximum).isEqualTo(exam.maximum);
        transactions.executeWithoutResult(ignored ->
                examPasses.record(learnerId, exam.id, old, exam.historicalPass, exam.historicalMaximum, exam.historicalPass));
        var prior = examPasses.findForGoal(learnerId, exam.id).getFirst();
        assertThat(prior.fingerprint()).isEqualTo(old.fingerprint()).isNotEqualTo(current.fingerprint());
        assertThat(prior.earnedPoints()).isEqualTo(exam.historicalPass);
        // The conductor exam changes both task and rubric while keeping its scale. Its two passes
        // must remain distinct even if the score and the threshold are numerically identical.
        if (exam == Exam.CONDUCTOR) {
            assertThat(prior.earnedPoints()).isEqualTo(exam.pass);
            assertThat(prior.maxPoints()).isEqualTo(exam.maximum);
        } else {
            assertThat(prior.earnedPoints()).isLessThan(exam.pass);
        }
        assertThat(prior.passingPoints()).isEqualTo(exam.historicalPass);
        assertThat(prior.maxPoints()).isEqualTo(exam.historicalMaximum);
        if (exam == Exam.COMPLEX) {
            // The retained 17/20 edition cannot be retaken. Its own threshold still governs receipts.
            assertThat(current.fingerprint()).isEqualTo("sha256:975fe61f6fea4818379e0697da1873424b8f801e76c7d4b941445fc715a2e20d");
            assertThat(landscapeDefinitions.getGoalDefinition(exam.id).getExamData().getScoring().getPassingPoints())
                    .isEqualTo(exam.pass);
            for (double score : List.of(exam.historicalPass, 16., exam.pass - 0.5)) {
                assertThatIllegalArgumentException().isThrownBy(() -> transactions.executeWithoutResult(ignored ->
                        examPasses.record(learnerId, exam.id, current, score, maximum, exam.pass)))
                        .withMessageContaining("passing score");
            }
            assertThat(examPasses.findForGoal(learnerId, exam.id)).containsExactly(prior);
            assertNoAdditionalCredit();
        }
        var archive = mapper.readValue(
                mapper.writeValueAsBytes(learners.exportLearner(learnerId)), SignedLearnerDataDTO.class);

        // Simulate restoring this test learner's lost receipt into a database with a later pass.
        receipts.delete(receipts.findByLearner_SkillpilotIdAndGoalIdAndFingerprint(
                learnerId, exam.id, old.fingerprint()).orElseThrow());
        transactions.executeWithoutResult(ignored ->
                examPasses.record(learnerId, exam.id, current, exam.pass, maximum, exam.pass));
        var later = examPasses.findForGoal(learnerId, exam.id).getFirst();
        assertThat(later.fingerprint()).isEqualTo(current.fingerprint());
        assertThat(later.maxPoints()).isEqualTo(exam.maximum);
        learners.importLearner(learnerId, archive);
        learners.importLearner(learnerId, archive);
        assertThat(examPasses.findForGoal(learnerId, exam.id)).containsExactlyInAnyOrder(prior, later);
        if (exam == Exam.COMPLEX) {
            assertNoAdditionalCredit();
            var history = learners.exportLearner(learnerId).data().verifiedExamPasses();
            assertThat(history).doesNotContainKeys(COMPLEX_CORE, COMPLEX_MATRIX);
            assertThat(history.get(exam.id)).containsExactlyInAnyOrder(prior, later);
            assertThat(learners.getPlanningScope(learnerId, MATH).openAtomicGoalIds())
                    .contains(COMPLEX_CORE, COMPLEX_MATRIX).doesNotContain(exam.id);
        }
        assertThat(learners.getMastery(learnerId)).containsEntry(exam.id, 1.0);
        // The signed export also includes unstarted card decks. Import restores those zeroes as rows.
        var exported = archive.data().mastery().entrySet().stream()
                .collect(Collectors.toMap(Map.Entry::getKey, entry -> entry.getValue().value()));
        assertThat(recorded()).isEqualTo(exported).containsEntry(exam.id, 1.0);
        exported.forEach((id, value) -> {
            if (!id.equals(exam.id)) {
                assertThat(value).isZero();
                assertThat(landscapeDefinitions.getGoalDefinition(id).getTags()).contains("memorization");
            }
        });
    }

    // Inspect the persisted values independently of the card overlay in the learner projection.
    private Map<String, Double> recorded() {
        return masteryRepository.findByLearner_SkillpilotId(learnerId).stream()
                .collect(Collectors.toMap(Mastery::getGoalKey, Mastery::getValue));
    }

    private void configure(Exam exam) throws Exception {
        switch (exam) {
            case GROWTH, GONDOLA -> configureSubjectTestCurriculum("G9", "SekII", "GK", "DE-HE", MATH);
            case COMPLEX -> configureSubjectTestCurriculum("G9", "SekII", "LK", "DE-HE", MATH);
            case COLOURS -> configureSubjectTestCurriculum(null, "SekI", "GK", "DE-BW", PHYSICS);
            case CONDUCTOR -> configureSubjectTestCurriculum(null, "SekII", "GK", "DE-SN", PHYSICS);
            case TRANSFORMER -> configureSubjectTestCurriculum(null, "SekI", "GK", "DE-BY", PHYSICS);
            case FIBRE, SINGLE_SLIT -> configureSubjectTestCurriculum("G9", "SekII", "LK", "DE-HE", PHYSICS);
            case PENDULUM, BRAKE, TIME_STEPS -> configureSubjectTestCurriculum("G9", "SekII", "GK", "DE-HE", PHYSICS);
            case GRAVITATION, MATTER_WAVES -> configureSubjectTestCurriculum("G9", "SekII", "LK", "DE-HE", PHYSICS);
        }
    }

    private AssessmentMaterialRevision previous(Exam exam) throws Exception {
        Path source = switch (exam) {
            case GROWTH, GONDOLA -> MATH_TASKS;
            case COMPLEX -> COMPLEX_DELTA;
            case CONDUCTOR -> CONDUCTOR_TASKS;
            case PENDULUM, BRAKE, FIBRE, TRANSFORMER -> PILOT_TASKS;
            case SINGLE_SLIT -> SINGLE_SLIT_TASK;
            case TIME_STEPS -> METHODS;
            case GRAVITATION, MATTER_WAVES, COLOURS -> DELTA;
        };
        JsonNode changes = mapper.readTree(source.toFile()).required("changes");
        JsonNode change = StreamSupport.stream(changes.spliterator(), false)
                .filter(row -> exam.id.equals(row.required("goalId").asText())).findFirst().orElseThrow();
        JsonNode historical = exam == Exam.COMPLEX
                ? change.required("previous").required("examData") : change.required("previousExamData");
        ExamData prior = mapper.treeToValue(historical, ExamData.class);
        assertThat(prior.getScoring().getPassingPoints()).isEqualTo(exam.historicalPass);
        assertThat(prior.getScoring().getMaxPoints()).isEqualTo(exam.historicalMaximum);
        return AssessmentMaterialRevision.of(prior);
    }

    private void prepare(String goal, boolean autoPilot, String... extraSkills) {
        var learner = learnerRepository.findById(learnerId).orElseThrow();
        learner.setAutoPilot(autoPilot);
        learnerRepository.saveAndFlush(learner);
        var graph = learners.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var topology = new CompletionProfileCompiler().normalizePrerequisites(graph);
        var prior = new LinkedHashSet<>(topology.transitivePrerequisites(goal));
        for (String id : extraSkills) {
            prior.add(id);
            prior.addAll(topology.transitivePrerequisites(id));
        }
        masteryRepository.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        learners.setPlannedGoals(learnerId, Set.of(goal));
        String opening;
        while ((opening = learners.getRequiredUnitOrientationGoalId(learnerId, goal)) != null) {
            assertThat(prior.add(opening)).isTrue();
            masteryRepository.saveAndFlush(new Mastery(learner, opening, 1.0));
        }
    }

    private JsonNode openSession(String language) throws Exception {
        SecurityContextHolder.clearContext();
        toolLanguage = language;
        String previous = session;
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest(language, "web-start"))
                .learningSessionId();
        assertThat(session).isNotBlank().isNotEqualTo(previous);
        authenticate();
        JsonNode first = mapper.valueToTree(context());
        JsonNode receipt = first.at("/completionContract/receiptCapability");
        if (!receipt.isTextual()) return first;
        successful(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", receipt.asText()));
        return mapper.valueToTree(context());
    }

    private String checkTaskAndEvaluation(CurrentExam exam, ExamData material, JsonNode context) throws Exception {
        boolean english = "en".equals(toolLanguage);
        assertThat(context.at("/activeGoal/id").asText()).isEqualTo(exam.id);
        if (exam.id.equals(COMPLEX_CORE) || exam.id.equals(COMPLEX_MATRIX)) {
            assertThat(context.toString()).doesNotContain("practiceExercise", "Die fehlende erste Spalte", "The missing first column");
        }
        String task = english ? material.getTaskContentEn() : material.getTaskContent();
        assertThat(task).isNotBlank();
        // The chat projection removes empty lines from a task, but preserves them in the evaluation.
        assertThat(context.at("/activeGoal/examData/task").asText())
                .isEqualTo(projection.projectReleasedEvaluationContent(task).replace("\n\n", "\n"));
        assertThat(context.toString())
                .doesNotContain("solutionContent", "passingPoints", "evaluationCapability", "descriptionEn");
        JsonNode evaluation = mapper.valueToTree(successful(
                ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", exam.id)));
        String solution = english ? material.getSolutionContentEn() : material.getSolutionContent();
        assertThat(solution).isNotBlank();
        assertThat(evaluation.required("solutionContent").asText())
                .isEqualTo(projection.projectReleasedEvaluationContent(solution));
        var scoring = evaluation.required("scoring");
        assertThat(scoring.required("passingPoints").asDouble()).isEqualTo(exam.pass);
        var steps = material.getScoring().getSteps();
        assertThat(scoring.required("steps").size()).isEqualTo(steps.size());
        for (int i = 0; i < steps.size(); i++) {
            var step = steps.get(i);
            String wording = english ? step.descriptionEn() : step.getDescription();
            assertThat(wording).isNotBlank();
            assertThat(scoring.required("steps").get(i).required("description").asText()).isEqualTo(wording);
        }
        return evaluation.required("evaluationCapability").asText();
    }

    private Map<String, Object> grade(CurrentExam exam, String evaluation, double points) {
        return Map.of("goalId", exam.id, "evaluationCapability", evaluation, "earnedPoints", points,
                "expectedStateVersion", version(), "clientRequestId", UUID.randomUUID().toString());
    }

    private void reject(CurrentExam exam, String evaluation, double points, String reason) throws Exception {
        long initial = version();
        var response = call(ClaudeV1Contract.TOOL_SET_MASTERY, grade(exam, evaluation, points));
        assertThat(response.isError()).isTrue();
        var payload = mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
        assertThat(payload.required("errorCode").asText()).isEqualTo("CONFLICT");
        assertThat(payload.required("message").asText()).contains(reason);
        assertThat(version()).isEqualTo(initial);
    }
}
