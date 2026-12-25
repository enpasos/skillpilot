package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.params.provider.Arguments;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;

/** A separate class per group of long chat walks lets Gradle distribute them across its test JVMs. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:section-unit-walkthrough;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
abstract class ClaudeV1SectionWalkSupport {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    static final String CHEMISTRY = "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0";
    static final Path VIEWS = Path.of("../curricula/DE/Gymnasium/composition-views");
    static final ObjectMapper JSON = new ObjectMapper();

    /** One walkthrough: the learner's scope, the authored view that names the section, and the section's opening (null: none). */
    record Walk(String name, String subject, String jurisdiction, String stage, String course, String viewFile, String node,
            String opening, String durationModel) {
        Walk(String name, String subject, String jurisdiction, String stage, String course, String viewFile,
                String node, String opening) {
            this(name, subject, jurisdiction, stage, course, viewFile, node, opening, null);
        }

        Walk withDuration(String duration) {
            return new Walk(name + " " + duration, subject, jurisdiction, stage, course, viewFile, node, opening, duration);
        }

        @Override
        public String toString() {
            return name;
        }
    }

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired LearnerService learnerService;
    @Autowired com.skillpilot.backend.service.CompositionViewService compositionViews;
    @Autowired ObjectMapper mapper;
    String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    static final String MEASUREMENT_OPENING = "156708d0-605f-5f94-8996-8ffa96e3ad13";
    static final String CART_OPENING = "d848a3f7-b4a8-51f4-8488-709ed645a82e";
    private static final Set<String> CART_CARDS = Set.of("physics_e_cov_008", "physics_e1_ts_diagram_reading",
            "physics_motion_signed_area", "physics_motion_velocity_triangle");

    static final String MECHANICS_DECK = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
    static final String DIAGRAM_CARD = "physics_e1_ts_diagram_reading";
    private static final Set<String> YEAR_NINE_CARDS = Set.of("physics_e_cov_008", "physics_motion_signed_area",
            "physics_motion_velocity_triangle");

    static final String TANGENT = "bf8517a9-142b-5789-826a-767f3b277998";
    static final String TANGENT_EXAM = "235a6d5f-efc1-5c67-8cf4-c7301c82f6de";
    // The course without a Land ends three blocks of this section with a task of their own. It follows the
    // individual check of the same block, which the reviewed walk already contains.
    static final Map<String, String> NATIONAL_CLOSINGS = Map.of(
            "74cc92a7-129c-5ba0-a4cc-96d89b68b458", "4780423d-6e9c-51d3-a7af-c4952b7eb0b1",
            "092df3f3-a556-547b-a9cc-3c50e9bbedc2", "5601b8ca-4ca1-5ea2-884f-0db166b349d2",
            TANGENT_EXAM, "d9b27c8f-22d0-5d5a-90f8-d81c816a2dea");
    private static final String NATIONAL_MEASUREMENT = "71774e62-0942-5c6c-b518-121a0e797c4a";
    private static final String NATIONAL_AREA = "f8e48cda-0bc0-51a9-877f-1602136eb95c";
    private static final String NATIONAL_TANGENT = "8eafd1ce-aec4-5942-bf1f-f0a8a89a31be";
    static final String MOTION_CLOSING = "eb19a416-1df6-5016-b7ef-1f0b99d42c46";
    static final String TANGENT_CARD = "physics_e1_secant_tangent";
    private static final String ACCELERATION = "e4b38061-1f28-43ad-8371-a3e7c0e81856";

    static final String MOTION_MEAN = "19872eeb-cfb0-5251-9a54-faaccb780fe1";
    static final String MOTION_MEAN_DECK = "327d1635-b6fe-546d-a779-3c82b57b6f62";
    private static final String STOPPING = "4a2bf015-052b-4af0-aed7-324259fa1a8a";

    private static final String ROUNDING = "b615830a-e8b0-5754-81e0-99da98343a8d";
    private static final String PREDICTION_EXAM = "13f07a51-71a4-5d5e-aa41-f50efa800590";
    private static final String LIMITS_EXAM = "7837d03e-8ab8-5b59-bb0b-db4eb3f83e91";

    record MotionExtension(String node, String goal, String deck, String card, String exam) {
        @Override public String toString() { return node; }
    }

    static final MotionExtension PREDICTION = new MotionExtension("physics-motion-prediction",
            "ec183d9d-9d14-534c-a106-b788f3c8844a", "c1812ded-4ed2-50af-80ae-7f3e52af9b1a",
            "physics_motion_prediction_check", PREDICTION_EXAM);
    static final MotionExtension LIMITS = new MotionExtension("physics-motion-limits",
            "fb45c7a0-61e2-553b-aeac-5c815b1870b7", "3bf7cf08-daa9-556b-9f02-7c83914be8f6",
            "physics_motion_limits_fit_all", LIMITS_EXAM);

    static Stream<Arguments> upperMotionCourses(String... states) {
        // Saxony, Saarland and Saxony-Anhalt introduce the measurement in Sek I.
        // Their full courses have a different route through these lessons.
        var upper = Stream.of(states).flatMap(land -> motionWalks(land, "SekII"));
        var crossStage = Stream.of(states).filter(land -> !Set.of("ST", "SL", "SN").contains(land))
                .flatMap(land -> motionWalks(land, "CrossStage"));
        return Stream.concat(upper, crossStage)
                .flatMap(walk -> Stream.of(Arguments.of(walk, true), Arguments.of(walk, false)));
    }

    static Stream<Walk> motionWalks(String land, String stage) {
        boolean crossStage = "CrossStage".equals(stage);
        return Stream.of("GK", "LK", "GK+LK").map(course -> {
            boolean national = "DE".equals(land);
            String stagePrefix = crossStage ? "" : "sekii-";
            String view = (national ? "physik/de-de-gym-" + stagePrefix + "physics-"
                    : "physik/de-" + land.toLowerCase(java.util.Locale.ROOT) + "-" + stagePrefix)
                    + ("LK".equals(course) ? "lk" : "gk") + ".view.json";
            String name = land + (crossStage ? " CrossStage " : " ") + course;
            return new Walk(name, PHYSICS, national ? "DE" : "DE-" + land, stage, course, view, "physics-motion-cart", CART_OPENING);
        });
    }

    /** Each course must follow one of the two independently reviewed routes. */
    void walkUpperMotion(Walk walk, boolean autoPilot) throws Exception {
        boolean preparation = switch (walk.jurisdiction()) {
            case "DE", "DE-ST", "DE-SL", "DE-SN", "DE-MV", "DE-SH" -> false;
            case "DE-BB", "DE-HB", "DE-NI", "DE-NW", "DE-RP", "DE-HH", "DE-TH", "DE-BY", "DE-BW", "DE-BE" -> true;
            default -> throw new IllegalArgumentException(walk.name());
        };
        boolean national = "DE".equals(walk.jurisdiction());
        Walk unit = national ? walk : new Walk(walk.name(), PHYSICS, walk.jurisdiction(), walk.stage(), walk.course(), walk.viewFile(),
                "physics-motion-and-acceleration", null);
        Walk speed = new Walk(walk.name(), PHYSICS, walk.jurisdiction(), walk.stage(), walk.course(), walk.viewFile(),
                national ? NATIONAL_TANGENT : "physics-motion-speed", null);
        if (national) assertThat(chain(walk)).endsWith("physics-e1", walk.node());
        else assertThat(chain(walk)).endsWith(unit.node(), walk.node());
        boolean separateYears = Set.of("DE-BY", "DE-BW").contains(walk.jurisdiction());
        if (separateYears) {
            boolean bavaria = "DE-BY".equals(walk.jurisdiction());
            assertThat(chain(unit)).contains(bavaria ? "physics-by-year-8" : "physics-bw-unit-j7-8");
            assertThat(chain(speed)).endsWith(bavaria ? "physics-by-year-10" : "physics-bw-unit-j9-10",
                    bavaria ? "physics-by-ph10-3" : "physics-bw-j9-10-topic-050e9dacf9ec", speed.node());
        } else {
            assertThat(chain(speed)).endsWith(unit.node(), speed.node());
        }
        createLearner(walk, autoPilot);
        // Supply only the external prerequisites for the current visit.
        creditExternalPrerequisites(unit, Set.of(TANGENT));
        newChat();
        var openingMastery = learnerService.getMastery(learnerId);
        for (String id : placedUnder(unit)) assertThat(openingMastery.getOrDefault(id, 0.0)).as(id).isZero();
        assertThat(openingMastery.getOrDefault(TANGENT, 0.0)).isZero();
        assertThat(openingMastery.getOrDefault(ACCELERATION, 0.0)).isZero();
        assertThat(placedUnder(speed)).containsExactlyInAnyOrderElementsOf(preparation ? Set.of(ACCELERATION)
                : national ? Set.of(TANGENT, TANGENT_EXAM, NATIONAL_CLOSINGS.get(TANGENT_EXAM)) : Set.of(TANGENT, TANGENT_EXAM));
        assertThat(placedUnder(speed, true)).contains(TANGENT);
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        PersonalCurriculumLearningScope scope = invoke(projection, "learningScope");
        // The cart is shared across stages and levels. Check the actual selection, including both views for GK+LK.
        verifyCourses(walk, projection);
        assertThat(visible).containsKeys(TANGENT, MECHANICS_DECK);
        // A necessary preparation is in the learning basis. Its path to a course goal distinguishes it from a seed.
        assertThat(scope.requiredByPaths().containsKey(TANGENT)).isEqualTo(preparation);
        assertThat(scope.seedAtomicGoalIds().contains(TANGENT)).isEqualTo(!preparation);
        if (preparation) {
            // The first use is the ramp in this section. A later spreadsheet course goal is also a direct
            // consumer. Its smaller ID wins the scope's shortest-path tie, never the active lesson's caption.
            String spreadsheet = "ac25ffe3-fd42-592d-a937-79cc13460313";
            boolean both = !"DE-BW".equals(walk.jurisdiction()) && !"SekI".equals(walk.stage());
            assertThat(scope.seedAtomicGoalIds().contains(spreadsheet)).isEqualTo(both);
            assertThat(scope.seedAtomicGoalIds()).contains(ACCELERATION);
            var canonical = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
            assertThat(canonical.get(ACCELERATION).getRequires()).contains(TANGENT);
            if (both) assertThat(canonical.get(spreadsheet).getRequires()).contains(TANGENT);
            assertThat(scope.requiredByPaths().get(TANGENT)).containsExactly(both ? spreadsheet : ACCELERATION, TANGENT);
            List<String> placed = invoke(projection, "placedFrontierOrder");
            assertThat(placed).containsSequence(TANGENT, ACCELERATION);
        }
        assertThat(scope.learningAtomicGoalIds().contains(TANGENT_EXAM)).isEqualTo(!preparation);
        assertThat(scope.seedAtomicGoalIds().contains(MOTION_CLOSING)).isEqualTo(!preparation);
        boolean prediction = Set.of("DE-HB", "DE-NI", "DE-NW").contains(walk.jurisdiction());
        boolean limits = "DE-HB".equals(walk.jurisdiction());
        checkMotionExtensionScope(unit, scope, PREDICTION, prediction || national);
        checkMotionExtensionScope(unit, scope, LIMITS, limits || national && !"GK".equals(walk.course()));
        var before = learnerService.getClientState(learnerId, MECHANICS_DECK);
        assertThat(before.excludedCardIds()).doesNotContainAnyElementsOf(CART_CARDS);
        assertThat(before.lockedCardIds()).containsAll(CART_CARDS);
        finishMotionSection(walk, autoPilot, false, true);

        assertThat(learnerService.getMastery(learnerId).getOrDefault(TANGENT, 0.0)).isZero();
        int cartSteps = motionTrace.size();
        String nextAfterCart;
        if (national) {
            // Return from the area block to the shared course, not to the next semester.
            assertThat(descend(chain(unit))).isTrue();
            nextAfterCart = activeId(startOfferedGoal(autoPilot, TANGENT));
        } else {
            nextAfterCart = continueAfterCart(walk, autoPilot);
        }
        if (separateYears) {
            nextAfterCart = returnToSpeed(unit, speed, nextAfterCart, autoPilot);
        }
        if (prediction) {
            assertThat(nextAfterCart).isEqualTo(ROUNDING);
            newChat();
            JsonNode rounding = context();
            assertThat(activeId(rounding)).isEqualTo(ROUNDING);
            assertThat(rounding.at("/activeGoal/description").asText()).contains("Unsicherheit", "runden");
            assertThat(rounding.at("/cardStep/dueCards").asInt(-1)).isZero();
            motionTrace.add(Map.of("step", "learning", "goal", activeId(rounding)));
            complete(rounding);
            assertThat(learnerService.getMastery(learnerId).get(ROUNDING)).isEqualTo(1.0);
            finishMotionExtension(PREDICTION, autoPilot);
            if (limits) finishMotionExtension(LIMITS, autoPilot);
            JsonNode next = startOfferedGoal(autoPilot, TANGENT);
            nextAfterCart = activeId(next);
        }
        int extensionEnd = motionTrace.size();
        assertThat(nextAfterCart).isEqualTo(TANGENT);
        newChat();
        learnTangent(preparation);
        if (preparation) {
            JsonNode offer = context();
            assertThat(frontierIds(offer)).doesNotContain(TANGENT_EXAM);
            assertThat(offer.at("/cardStep/dueCards").asInt(0)).isZero();
            String next = chooseGoal(offer, autoPilot);
            assertThat(next).isEqualTo(ACCELERATION);
            JsonNode accelerated = activate(offer, next);
            assertThat(activeId(accelerated)).isEqualTo(ACCELERATION);
            if (separateYears) assertRampExercise(accelerated);
            motionTrace.add(Map.of("step", "continue", "goal", activeId(accelerated)));
            // The common cart and the later preparation must still reproduce the reviewed run.
            if (prediction) {
                var common = new ArrayList<>(motionTrace.subList(0, cartSteps));
                common.addAll(motionTrace.subList(extensionEnd, motionTrace.size()));
                checkUpperTrace("bb", common);
                Path trace = VIEWS.resolveSibling("quality/learning-units/math-physics-learning-flow-20261215-measurement-uncertainty-v1")
                        .resolve(limits ? "chat-hb.json" : "chat-ni-nw.json");
                assertThat(mapper.<JsonNode>valueToTree(motionTrace)).isEqualTo(mapper.readTree(trace.toFile()));
            } else {
                checkUpperTrace("bb");
            }
            return;
        }

        // The parent offers the joint assessment. Revisit the final child to ask for its
        // individual exam as well. Keep the four independent attempts in the historical trace.
        JsonNode closed = assessTangent(autoPilot, speed);
        var earned = learnerService.getMastery(learnerId);
        int own = national ? 10 + NATIONAL_CLOSINGS.size() : 10;
        assertThat(placedUnder(unit)).hasSize(own).allSatisfy(id -> assertThat(earned).containsEntry(id, 1.0));
        int total = own + (national ? suppliedPreparations(unit) : 0);
        assertThat(closed.at("/progress/totalGoals").asInt(-1)).isEqualTo(total);
        assertThat(closed.at("/progress/masteredGoals").asInt(-1)).isEqualTo(total);
        assertThat(closed.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(closed.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(closed.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        String successor = continueAfterCart(unit, autoPilot);
        assertThat(activeId(context())).isEqualTo(successor);
        checkUpperTrace("st");
    }

    // Keep the four cart cards and the reviewed cart/tangent trace. Verify the extra
    // lesson and its separate recall at their real time, before changing year in chat.
    private String returnToSpeed(Walk unit, Walk speed, String next, boolean autoPilot) throws Exception {
        boolean bavaria = "DE-BY".equals(unit.jurisdiction());
        String lesson = bavaria ? MOTION_MEAN : STOPPING;
        String deck = bavaria ? MOTION_MEAN_DECK : MECHANICS_DECK;
        String card = bavaria ? "physics_motion_mean_acceleration_sign" : "physics_e_cov_012";
        assertThat(placedUnder(unit, true)).contains(lesson).doesNotContain(TANGENT, ACCELERATION);
        assertThat(next).isEqualTo(lesson);
        JsonNode active = context();
        assertThat(activeId(active)).isEqualTo(lesson);
        assertThat(frontierIds(active)).doesNotContain(TANGENT, TANGENT_EXAM, ACCELERATION);
        var pending = learnerService.getClientState(learnerId, deck);
        assertThat(pending.excludedCardIds()).doesNotContain(card);
        assertThat(pending.lockedCardIds()).contains(card);
        var exercise = active.at("/activeGoalContext/practiceExercise");
        if (bavaria) {
            assertThat(exercise.required("prompt").asText()).contains("Aufzug", "−5 m/s", "−2 m/s");
            assertThat(exercise.required("evidenceCriteria").toString()).contains("Zwischenwerte", "Anfangswert");
        } else {
            assertThat(exercise.required("prompt").asText()).contains("0,40 s", "Bremsweg", "3,90 m", "Reaktionszeit");
            assertThat(exercise.required("evidenceCriteria").toString()).contains("Anhaltewegs", "Messwerte", "Reserve");
        }
        complete(active);
        JsonNode due = context();
        assertThat(due.at("/cardStep/practiceAction/arguments/goalId").asText()).isEqualTo(deck);
        var reviewed = new LinkedHashSet<String>();
        JsonNode ready = practiseDueCards(due, reviewed, Set.of(card));
        assertThat(reviewed).containsExactly(card);
        checkCards(ready, Set.of(card), bavaria ? 0 : CART_CARDS.size());
        var earned = learnerService.getMastery(learnerId);
        assertThat(earned).containsEntry(lesson, 1.0);
        for (String id : List.of(TANGENT, TANGENT_EXAM, ACCELERATION)) {
            assertThat(earned.getOrDefault(id, 0.0)).as("before return %s", id).isZero();
        }

        // Same account, later year. Never award the cart, the tangent or any exam.
        var supplied = creditExternalPrerequisites(speed, Set.of(TANGENT));
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        assertThat(supplied).doesNotContainAnyElementsOf(placedUnder(unit))
                .doesNotContain(TANGENT, ACCELERATION).allSatisfy(id -> assertThat(graph.get(id).getExamData()).isNull());
        assertThat(learnerService.getMastery(learnerId)).containsEntry(MOTION_MEAN, 1.0);
        newChat();
        assertThat(descend(chain(speed))).as("return to %s in chat", speed).isTrue();
        return activeId(startOfferedGoal(autoPilot, TANGENT));
    }

    static void assertRampExercise(JsonNode active) {
        assertThat(activeId(active)).isEqualTo(ACCELERATION);
        var exercise = active.at("/activeGoalContext/practiceExercise");
        assertThat(exercise.required("prompt").asText()).contains("Mia", "Tacho", "Rampe", "Beschleunigungsdiagramm");
        assertThat(exercise.required("evidenceCriteria").toString())
                .contains("Umkehr", "Ort und Strecke", "mittlere gerichtete Geschwindigkeit", "Rechtecks");
        assertThat(exercise.toString()).doesNotContain("\"solution\"", "\"hint\"");
    }

    void verifyCourses(Walk walk, Object projection) {
        String prefix = ("DE".equals(walk.jurisdiction()) ? "de-de" : walk.jurisdiction().toLowerCase(java.util.Locale.ROOT))
                + ("CrossStage".equals(walk.stage()) ? "-gym-physics-" : "-gym-sekii-physics-");
        Set<String> resolvedViews = invoke(projection, "compositionViewIds");
        if ("SekI".equals(walk.stage())) {
            assertThat(resolvedViews).contains(walk.jurisdiction().toLowerCase(java.util.Locale.ROOT) + "-gym-seki-physics");
            return;
        }
        var physicsViews = resolvedViews.stream()
                .flatMap(id -> Stream.of(id.replaceFirst("^merged:", "").split("[+]")))
                .filter(id -> id.contains("-physics-")).toList();
        var expectedViews = Stream.of(walk.course().split("[+]"))
                .map(level -> prefix + level.toLowerCase(java.util.Locale.ROOT)).toList();
        assertThat(physicsViews).containsExactlyInAnyOrderElementsOf(expectedViews);
    }

    void learnTangent(boolean preparation) throws Exception {
        JsonNode tangent = context();
        assertTangentExercise(tangent);
        motionTrace.add(Map.of("step", "continue", "goal", activeId(tangent), "preparation", preparation));
        motionTrace.add(Map.of("step", "learning", "goal", activeId(tangent)));
        String description = tangent.at("/activeGoal/description").asText();
        if (preparation) {
            assertThat(description).containsOnlyOnce("Diese Vorbereitung hilft dir")
                    .contains("Gleichmäßig beschleunigte Bewegung und Beschleunigung");
        } else {
            assertThat(description).isNotBlank().doesNotContain("Diese Vorbereitung hilft dir");
        }
        var pending = learnerService.getClientState(learnerId, MECHANICS_DECK);
        assertThat(pending.excludedCardIds().contains(TANGENT_CARD)).isEqualTo(preparation);
        assertThat(pending.lockedCardIds()).contains(TANGENT_CARD);
        complete(tangent);
        newChat();
        assertThat(learnerService.getMastery(learnerId).get(TANGENT)).isEqualTo(1.0);
        var after = learnerService.getClientState(learnerId, MECHANICS_DECK);
        assertThat(after.excludedCardIds().contains(TANGENT_CARD)).isEqualTo(preparation);
        assertThat(after.lockedCardIds().contains(TANGENT_CARD)).isEqualTo(preparation);
    }

    JsonNode assessTangent(boolean autoPilot, Walk individualSection) throws Exception {
        Set<String> reviewed = new LinkedHashSet<>();
        // The next exam would hide the card step. Even with AutoPilot its activation waits for practice.
        JsonNode boundary = context();
        assertThat(activeId(boundary)).isBlank();
        assertThat(autopilotChoice(boundary)).isNull();
        assertThat(boundary.at("/cardStep/dueCards").asInt(-1)).isEqualTo(1);
        assertThat(boundary.at("/cardStep/practiceAction").isObject()).isTrue();
        JsonNode ready = practiseDueCards(boundary, reviewed, Set.of(TANGENT_CARD));
        assertThat(reviewed).containsExactly(TANGENT_CARD);
        checkCards(ready, reviewed, CART_CARDS.size());
        motionTrace.add(Map.of("step", "cards", "checked", reviewed.stream().sorted().toList()));
        newChat();
        boolean national = individualSection != null && "DE".equals(individualSection.jurisdiction());
        if (individualSection != null) {
            var parent = context();
            // The course without a Land closes the block before the joint task, whoever chooses.
            assertThat(chooseGoal(parent, autoPilot))
                    .isEqualTo(national ? NATIONAL_CLOSINGS.get(TANGENT_EXAM) : MOTION_CLOSING);
            if (!autoPilot) assertThat(frontierIds(parent)).contains(MOTION_CLOSING);
            assertThat(frontierIds(parent)).doesNotContain(TANGENT_EXAM);
            assertThat(descend(chain(individualSection))).isTrue();
        }
        // AutoPilot closes the block before the older individual check. The list offers the check first.
        if (national && autoPilot) passNationalClosing(TANGENT_EXAM, true, reviewed, Set.of(TANGENT_CARD));
        JsonNode offer = context();
        String next = chooseGoal(offer, autoPilot);
        assertThat(next).isEqualTo(TANGENT_EXAM);
        JsonNode exam = activate(offer, next);
        assertThat(exam.at("/activeGoal/examData/task").asText()).contains("Messwagen", "Tangente", "Tacho");
        JsonNode retry = retryMotionAssessment(exam, TANGENT_EXAM);
        passMotionAssessment(retry, TANGENT_EXAM, 6);
        newChat();
        if (national && !autoPilot) passNationalClosing(TANGENT_EXAM, false, reviewed, Set.of(TANGENT_CARD));
        var earned = learnerService.getMastery(learnerId);
        assertThat(earned).containsEntry(TANGENT_EXAM, 1.0);
        assertThat(earned.getOrDefault(MOTION_CLOSING, 0.0)).isZero();
        var finished = context();
        assertThat(frontierIds(finished)).doesNotContain(MOTION_CLOSING);
        assertThat(finished.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
        if (individualSection == null) return finished;
        assertThat(finished.at("/progress/totalGoals").asInt(-1)).isEqualTo(national ? 3 : 2);
        assertThat(finished.at("/progress/masteredGoals").asInt(-1)).isEqualTo(national ? 3 : 2);
        // Only the complete parent requires the joint task. Return to it through the chat.
        var path = chain(individualSection);
        assertThat(descend(path.subList(0, path.size() - 1))).isTrue();
        var pending = context();
        assertThat(chooseGoal(pending, autoPilot)).isEqualTo(MOTION_CLOSING);
        var closing = activate(pending, MOTION_CLOSING);
        assertThat(closing.at("/activeGoal/examData/task").asText()).contains("Wo muss sie starten?", "was Pia zählt");
        var evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", MOTION_CLOSING));
        assertThat(evaluation.at("/scoring/passingPoints").asDouble()).isEqualTo(51);
        write(ClaudeV1Contract.TOOL_SET_MASTERY, closing, Map.of("goalId", MOTION_CLOSING, "earnedPoints", 51,
                "evaluationCapability", evaluation.required("evaluationCapability").asText()));
        assertThat(learnerService.getMastery(learnerId)).containsEntry(MOTION_CLOSING, 1.0);
        newChat();
        return context();
    }

    private void checkMotionExtensionScope(Walk unit, PersonalCurriculumLearningScope scope,
            MotionExtension extension, boolean expected) throws Exception {
        for (String id : List.of(extension.goal(), extension.deck(), extension.exam())) {
            assertThat(scope.seedAtomicGoalIds().contains(id)).as("%s target %s", unit, id).isEqualTo(expected);
            assertThat(scope.learningAtomicGoalIds().contains(id)).as("%s basis %s", unit, id).isEqualTo(expected);
        }
        if (!expected || "DE".equals(unit.jurisdiction())) return;
        Walk section = new Walk(unit.name(), PHYSICS, unit.jurisdiction(), unit.stage(), unit.course(),
                unit.viewFile(), extension.node(), null);
        assertThat(chain(section)).endsWith(unit.node(), extension.node());
        var own = new LinkedHashSet<>(List.of(extension.goal(), extension.deck(), extension.exam()));
        if (extension == PREDICTION) own.add(ROUNDING);
        assertThat(placedUnder(section)).containsExactlyInAnyOrderElementsOf(own);
        var mastery = learnerService.getMastery(learnerId);
        for (String id : own) assertThat(mastery.getOrDefault(id, 0.0)).as("%s prior %s", unit, id).isZero();
        var state = learnerService.getClientState(learnerId, extension.deck());
        assertThat(state.excludedCardIds()).isEmpty();
        assertThat(state.lockedCardIds()).containsExactly(extension.card());
    }

    // The assertion may reject an unexpected choice, but it never supplies a choice missing from the chat.
    JsonNode startOfferedGoal(boolean autoPilot, String expected) throws Exception {
        JsonNode offer = context();
        assertThat(offer.at("/cardStep/practiceAction").isObject()).as("before %s", expected).isFalse();
        String id = chooseGoal(offer, autoPilot);
        assertThat(id).as("next after card step, frontier %s", frontierIds(offer)).isEqualTo(expected);
        if (activeId(offer).isBlank()) {
            assertThat(frontierIds(offer)).contains(id);
            assertThat(autopilotChoice(offer)).isEqualTo(autoPilot ? id : null);
        }
        return activate(offer, id);
    }

    private void finishMotionExtension(MotionExtension extension, boolean autoPilot) throws Exception {
        finishMotionExtension(extension, autoPilot, extension.node());
    }

    void finishMotionExtension(MotionExtension extension, boolean autoPilot, String section) throws Exception {
        JsonNode lesson = startOfferedGoal(autoPilot, extension.goal());
        JsonNode practice = lesson.at("/activeGoalContext/practiceExercise");
        String prompt = practice.required("prompt").asText();
        String criteria = practice.required("evidenceCriteria").toString();
        if (extension == PREDICTION) {
            assertThat(prompt).contains("36-cm-Marke", "2,2 s", "$3{,}2\\,\\mathrm{s}$ seit dem Start",
                    "bevor du die Kontrolle aufdeckst");
            assertThat(criteria).contains("inneren Punkt", "Anpassung und Kontrolle");
        } else {
            assertThat(prompt).contains("1,75 cm/s", "2,2 cm/s", "alle vier Bereiche",
                    "jede Geschwindigkeit zwischen den Grenzen");
            assertThat(criteria).contains("Beide Grenzgeraden", "Geschwindigkeitsbereich", "Zwischenwerte");
        }
        motionTrace.add(Map.of("step", "learning", "goal", activeId(lesson), "section", section));
        assertThat(learnerService.getClientState(learnerId, extension.deck()).lockedCardIds())
                .containsExactly(extension.card());
        complete(lesson);
        newChat();
        assertThat(learnerService.getMastery(learnerId).get(extension.goal())).isEqualTo(1.0);
        var unlocked = learnerService.getClientState(learnerId, extension.deck());
        assertThat(unlocked.lockedCardIds()).isEmpty();
        assertThat(unlocked.excludedCardIds()).isEmpty();
        JsonNode boundary = context();
        assertThat(activeId(boundary)).isBlank();
        assertThat(autopilotChoice(boundary)).isNull();
        assertThat(boundary.at("/cardStep/dueCards").asInt(-1)).isEqualTo(1);
        assertThat(boundary.at("/cardStep/practiceAction/arguments/goalId").asText()).isEqualTo(extension.deck());
        Set<String> reviewed = new LinkedHashSet<>();
        JsonNode ready = practiseDueCards(boundary, reviewed, Set.of(extension.card()));
        assertThat(reviewed).containsExactly(extension.card());
        assertThat(ready.at("/cardStep/boxCards").asInt(-1)).isEqualTo(1);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(extension.deck(), 0.0)).isZero();
        checkCards(ready, reviewed, 0);
        motionTrace.add(Map.of("step", "cards", "checked", List.copyOf(reviewed), "deck", extension.deck()));
        newChat();
        var mastery = learnerService.getMastery(learnerId);
        assertThat(mastery.get(extension.deck())).isEqualTo(1.0);
        assertThat(mastery.getOrDefault(extension.exam(), 0.0)).isZero();
        JsonNode exam = startOfferedGoal(autoPilot, extension.exam());
        String task = exam.at("/activeGoal/examData/task").asText();
        if (extension == PREDICTION) assertThat(task).contains("Kontrollzeit", "Vorhersage", "17 von 20 BE");
        else assertThat(task).contains("4,4 cm/s", "Messbereiche", "10 von 12 BE");
        motionTrace.add(Map.of("step", "pause", "goal", activeId(exam)));
        newChat();
        JsonNode resumed = context();
        assertThat(activeId(resumed)).isEqualTo(extension.exam());
        assertThat(resumed.required("stateVersion")).isEqualTo(exam.required("stateVersion"));
        assertThat(resumed.at("/activeGoal/examData/task").asText()).isEqualTo(task);
        motionTrace.add(Map.of("step", "resume", "goal", activeId(resumed)));
        JsonNode retry = retryMotionAssessment(resumed, extension.exam());
        passMotionAssessment(retry, extension.exam(), extension == PREDICTION ? 17 : 10);
        newChat();
        assertThat(learnerService.getMastery(learnerId).get(extension.exam())).isEqualTo(1.0);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(TANGENT, 0.0)).isZero();
    }

    private void checkUpperTrace(String land) throws Exception {
        checkUpperTrace(land, motionTrace);
    }

    private void checkUpperTrace(String land, List<Map<String, Object>> steps) throws Exception {
        Path trace = VIEWS.resolveSibling("quality/learning-units/math-physics-learning-flow-20261214-upper-motion-v1")
                .resolve("chat-" + land + ".json");
        assertThat(mapper.<JsonNode>valueToTree(steps)).isEqualTo(mapper.readTree(trace.toFile()));
    }

    static void assertTangentExercise(JsonNode active) {
        assertThat(activeId(active)).isEqualTo(TANGENT);
        JsonNode practice = active.at("/activeGoalContext/practiceExercise");
        assertThat(practice.required("prompt").asText()).contains("Sekante", "Tangente", "H (2 | 3)",
                "0,81 m", "1,21 m", "Schätzung");
        assertThat(practice.at("/evidenceCriteria/0").asText()).contains("Zeitspanne", "Beweis");
        assertThat(practice.required("evidenceCriteria").toString()).contains("Zeit-Geschwindigkeits-Diagramm");
    }

    private static boolean isMotionUnit(Walk walk) {
        return ("DE".equals(walk.jurisdiction()) ? "physics-motion-cart" : "physics-motion-and-acceleration").equals(walk.node());
    }

    String continueAfterCart(Walk walk, boolean autoPilot) throws Exception {
        List<String> chain = chain(walk);
        Set<String> own = placedUnder(walk);
        String parent = "DE-SL".equals(walk.jurisdiction()) && "SekI".equals(walk.stage())
                ? "physics-sl-unit-j7" : chain.get(chain.size() - 2);
        JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        List<String> broader = StreamSupport.stream(navigation.required("navigationOptions").spliterator(), false)
                .map(item -> StreamSupport.stream(item.required("goalIds").spliterator(), false).map(JsonNode::asText).toList())
                .filter(ids -> ids.stream().anyMatch(id -> id.endsWith(":structure:" + parent))).findFirst().orElseThrow();
        write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", broader));
        JsonNode outside = context();
        String next = chooseGoal(outside, autoPilot);
        if ("DE-SN".equals(walk.jurisdiction()) && "SekI".equals(walk.stage()) && CART_OPENING.equals(walk.opening())) {
            if (!TANGENT.equals(activeId(outside))) assertThat(frontierIds(outside)).contains(TANGENT);
            if (!autoPilot) next = TANGENT;
        }
        if (isMotionUnit(walk) && (!"DE-ST".equals(walk.jurisdiction()) || "CrossStage".equals(walk.stage()))) {
            // After the independent speed task the next lesson must be reachable.
            // Let AutoPilot make its own choice from that same offer.
            if (!ACCELERATION.equals(activeId(outside))) assertThat(frontierIds(outside)).contains(ACCELERATION);
            if (!autoPilot) next = ACCELERATION;
        }
        assertThat(next).isNotBlank().isNotIn(own);
        activate(outside, next);
        return next;
    }

    // A trace contains only public curriculum identifiers and the checked transitions.
    final List<Map<String, Object>> motionTrace = new ArrayList<>();

    void prepareMotionWalk(Walk walk, boolean autoPilot) throws Exception {
        createLearner(walk, autoPilot);
        creditExternalPrerequisites(walk, Set.of());
        newChat();
    }

    Set<String> creditExternalPrerequisites(Walk walk, Set<String> learnedInChat) throws Exception {
        return creditExternalPrerequisites(walk, learnedInChat, placedUnder(walk));
    }

    Set<String> creditExternalPrerequisites(Walk walk, Set<String> learnedInChat, Set<String> own) throws Exception {
        var graph = learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals();
        var deps = new com.skillpilot.backend.completion.CompletionProfileCompiler().normalizePrerequisites(graph);
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        Set<String> prior = new LinkedHashSet<>();
        for (String id : own) prior.addAll(deps.transitivePrerequisites(id));
        if (isMotionUnit(walk) && !own.contains(ACCELERATION)
                && !Set.of("DE-BY", "DE-BW").contains(walk.jurisdiction())
                && (!"DE-ST".equals(walk.jurisdiction()) || "CrossStage".equals(walk.stage()))) {
            // The acceleration lesson is outside these nine goals. Supply its
            // external mathematics, never the cart, the tangent or its exam.
            prior.addAll(deps.transitivePrerequisites(ACCELERATION));
        }
        prior.removeAll(own);
        prior.retainAll(visible.keySet());
        if (MEASUREMENT_OPENING.equals(walk.opening())) assertThat(prior).contains("ae67bcf1-f3ee-50d6-9a12-25a159dff659",
                "80c232f1-8f72-5829-9dbe-5a610ccab3be", "25593605-5e13-55cc-9a05-8f3d737e15e9");
        var learner = learners.findById(learnerId).orElseThrow();
        prior.removeAll(learnedInChat);
        prior.removeAll(learnerService.getMastery(learnerId).keySet());
        masteries.saveAllAndFlush(prior.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        return prior;
    }

    void finishMotionSection(Walk walk, boolean autoPilot, boolean afterMeasurement, boolean retryAssessments)
            throws Exception {
        assertThat(descend(chain(walk))).as("enter %s in chat", walk).isTrue();
        finishOpenedMotion(walk, autoPilot, afterMeasurement, retryAssessments, false);
    }

    JsonNode beforeMotionStep(Walk walk, int step, boolean autoPilot, JsonNode offer) throws Exception {
        return offer;
    }

    int completedPreparations(Walk walk, int step, boolean autoPilot) {
        return 0;
    }

    // The national E1 also counts preparations at their first use. Check every one against
    // the learner's stored prerequisites before counting it in that section's progress.
    private int suppliedPreparations(Walk section) throws Exception {
        var preparations = placedUnder(section, true);
        preparations.removeAll(placedUnder(section));
        var earned = learnerService.getMastery(learnerId);
        assertThat(preparations).allSatisfy(id -> assertThat(earned).containsEntry(id, 1.0));
        return preparations.size();
    }

    void finishOpenedMotion(Walk walk, boolean autoPilot, boolean afterMeasurement, boolean retryAssessments,
            boolean openingCompleted) throws Exception {
        Set<String> own = placedUnder(walk);
        boolean early = MEASUREMENT_OPENING.equals(walk.opening());
        Set<String> cards = early ? Set.of(DIAGRAM_CARD) : afterMeasurement ? YEAR_NINE_CARDS : CART_CARDS;
        List<String> expected = early ? List.of("156708d0", "ce431132", "cd182a3c")
                : afterMeasurement ? List.of("d848a3f7", "971beafa", "74cc92a7", "1e459a1b", "092df3f3")
                : List.of("d848a3f7", "ce431132", "cd182a3c", "971beafa", "74cc92a7", "1e459a1b", "092df3f3");
        boolean national = "DE".equals(walk.jurisdiction());
        int supplied = national ? suppliedPreparations(walk) : 0;
        int sectionStart = 0;
        if (national) {
            assertThat(own).contains(TANGENT, TANGENT_EXAM, MOTION_CLOSING).containsAll(NATIONAL_CLOSINGS.values());
            own.removeAll(Set.of(TANGENT, TANGENT_EXAM, MOTION_CLOSING));
            own.removeAll(NATIONAL_CLOSINGS.values());
        }
        assertThat(own).hasSize(expected.size()).contains(walk.opening());
        Set<String> reviewed = new LinkedHashSet<>();
        for (int step = openingCompleted ? 1 : 0; step < expected.size(); step++) {
            if (national && (step == 1 || step == 5)) {
                if (step == 5) {
                    var first = context();
                    assertThat(first.at("/progress/masteredGoals").asInt(-1)).isEqualTo(supplied + 5);
                    assertThat(first.at("/progress/totalGoals").asInt(-1)).isEqualTo(supplied + 5);
                    checkCards(first, Set.of(DIAGRAM_CARD, "physics_e_cov_008"), 0);
                }
                String chapter = step == 1 ? NATIONAL_MEASUREMENT : NATIONAL_AREA;
                Walk part = new Walk(walk.name(), PHYSICS, walk.jurisdiction(), walk.stage(), walk.course(),
                        walk.viewFile(), chapter, null);
                assertThat(chain(part)).endsWith(walk.node(), chapter);
                supplied = suppliedPreparations(part);
                sectionStart = step;
                assertThat(descend(chain(part))).isTrue();
            }
            JsonNode offer = beforeMotionStep(walk, step, autoPilot, practiseDueCards(context(), reviewed, cards));
            String id = chooseGoal(offer, autoPilot);
            assertThat(id).as("step %d", step).isIn(own).startsWith(expected.get(step));
            if (activeId(offer).isBlank()) {
                var marked = StreamSupport.stream(offer.path("frontier").spliterator(), false)
                        .filter(entry -> entry.path("autopilotChoice").asBoolean())
                        .map(entry -> entry.path("id").asText()).toList();
                assertThat(marked).isEqualTo(autoPilot ? List.of(id) : List.of());
            }
            JsonNode active = practiseDueCards(activate(offer, id), reviewed, cards);
            assertThat(activeId(active)).isEqualTo(id);
            assertThat(active.at("/progress/masteredGoals").asInt(-1))
                    .isEqualTo(supplied + step - sectionStart + completedPreparations(walk, step, autoPilot));
            if (step == 0) {
                JsonNode intro = active.at("/activeGoalContext/unitIntroduction");
                assertThat(intro.required("orientationGoalId").asText()).isEqualTo(walk.opening());
                assertThat(intro.required("question").asText()).isNotBlank();
                assertThat(intro.required("promise").asText()).isNotBlank();
                motionTrace.add(Map.of("step", "entry", "goal", activeId(active), "section", walk.node()));
                complete(active);
            } else if (step % 2 == 1) {
                JsonNode practice = active.at("/activeGoalContext/practiceExercise");
                assertThat(practice.required("prompt").asText()).isNotBlank();
                assertThat(practice.required("evidenceCriteria").isEmpty()).isFalse();
                if (early) {
                    assertThat(practice.required("prompt").asText()).contains("Fahrtbeginn", "Fahrtende", "XY-Punktdiagramm");
                    assertThat(practice.required("evidenceCriteria").toString())
                            .contains("Durchschnittstempo der gesamten Fahrt mit Pause", "Zeitabstände");
                }
                // Only cards for already completed skills may be offered at this point.
                motionTrace.add(Map.of("step", "learning", "goal", activeId(active)));
                if (step == 1) assertThat(reviewed).isEmpty();
                if (step == 3) assertThat(reviewed).containsExactly(afterMeasurement ? "physics_e_cov_008" : DIAGRAM_CARD);
                if (step == 5) assertThat(reviewed).containsExactlyInAnyOrder(DIAGRAM_CARD, "physics_e_cov_008");
                complete(active);
            } else {
                assertThat(active.at("/activeGoal/examData/task").asText()).isNotBlank();
                motionTrace.add(Map.of("step", "pause", "goal", activeId(active)));
                newChat();
                JsonNode back = context();
                assertThat(activeId(back)).isEqualTo(id);
                assertThat(back.required("stateVersion")).isEqualTo(active.required("stateVersion"));
                assertThat(back.at("/activeGoal/examData/task")).isEqualTo(active.at("/activeGoal/examData/task"));
                motionTrace.add(Map.of("step", "resume", "goal", activeId(back)));
                if (retryAssessments) back = retryMotionAssessment(back, id);
                passMotionAssessment(back, id, 10);
                if (national) passNationalClosing(id, autoPilot, reviewed, cards);
            }
        }
        JsonNode ready = practiseDueCards(context(), reviewed, cards);
        assertThat(reviewed).containsExactlyInAnyOrderElementsOf(cards);
        var remaining = national ? Set.of("physics_motion_signed_area", "physics_motion_velocity_triangle") : cards;
        assertThat(ready.at("/cardStep/boxCards").asInt(-1)).isEqualTo(remaining.size());
        assertThat(ready.required("cardStep").required("proposeCheck").asBoolean(true)).isFalse();
        // The learner explicitly asks to verify recall after today's practice.
        checkCards(ready, remaining, national ? 2 : afterMeasurement ? 1 : 0);
        motionTrace.add(Map.of("step", "cards", "checked", reviewed.stream().sorted().toList()));
        newChat();
        JsonNode end = context();
        int total = national ? supplied + 3 : own.size() + completedPreparations(walk, expected.size(), autoPilot);
        assertThat(end.at("/progress/totalGoals").asInt(-1)).isEqualTo(total);
        assertThat(end.at("/progress/masteredGoals").asInt(-1)).isEqualTo(total);
        assertThat(end.at("/cardStep/dueCards").asInt(-1)).isZero();
        assertThat(end.at("/cardStep/boxCards").asInt(-1)).isZero();
        assertThat(end.at("/stateMachine/requiredAction").asText()).isEqualTo("setScope");
    }

    // The reviewed trace ends with the individual checks. The closing task of the block is therefore
    // walked here and stays out of the trace.
    private void passNationalClosing(String check, boolean autoPilot, Set<String> reviewed, Set<String> cards)
            throws Exception {
        String id = NATIONAL_CLOSINGS.get(check);
        if (id == null) return;
        JsonNode offer = practiseDueCards(context(), reviewed, cards);
        assertThat(chooseGoal(offer, autoPilot)).isEqualTo(id);
        passBlockClosing(offer, id);
    }

    void passBlockClosing(JsonNode offer, String id) throws Exception {
        JsonNode attempt = activate(offer, id);
        assertThat(attempt.at("/activeGoal/examData/task").asText()).isNotBlank();
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", id));
        assertThat(evaluation.at("/scoring/passingPoints").asDouble()).isEqualTo(10);
        assertThat(evaluation.at("/scoring/maxPoints").asDouble()).isEqualTo(12);
        write(ClaudeV1Contract.TOOL_SET_MASTERY, attempt, Map.of("goalId", id, "earnedPoints", 10,
                "evaluationCapability", evaluation.required("evaluationCapability").asText()));
        assertThat(learnerService.getMastery(learnerId)).containsEntry(id, 1.0);
        newChat();
    }

    void passMotionAssessment(JsonNode attempt, String id, int points) throws Exception {
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", id));
        write(ClaudeV1Contract.TOOL_SET_MASTERY, attempt, Map.of("goalId", id, "earnedPoints", points,
                "evaluationCapability", evaluation.required("evaluationCapability").asText()));
        motionTrace.add(Map.of("step", "assessment", "goal", id, "acceptedPoints", points));
    }

    JsonNode retryMotionAssessment(JsonNode attempt, String id) throws Exception {
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", id));
        assertThat(evaluation.required("instruction").asText()).contains("begründe jeden Abzug konkret", "fehlende Belege");
        assertThat(evaluation.required("solutionContent").asText()).isNotBlank();
        JsonNode scoring = evaluation.required("scoring");
        // Independent expected contracts. Unknown tasks must not inherit the cart's default score.
        record Rubric(String prefix, int count, int points, int pass, String missing) {}
        Rubric rubric = switch (id) {
            case "cd182a3c-be23-5f5a-87f6-0898ea16cb74" -> new Rubric("position-and-velocity", 3, 4, 10, "Steilheit");
            case "74cc92a7-129c-5ba0-a4cc-96d89b68b458" -> new Rubric("uniform", 3, 4, 10, "gerichtete Ortsänderung");
            case "092df3f3-a556-547b-a9cc-3c50e9bbedc2" -> new Rubric("displacement", 3, 4, 10, "Endort");
            case TANGENT_EXAM -> new Rubric("instant", 2, 4, 6, "Tangentensteigung");
            case PREDICTION_EXAM -> new Rubric("prediction", 5, 4, 17, "zurückgehaltene Messwert");
            case LIMITS_EXAM -> new Rubric("limits", 4, 3, 10, "Urteil zur Anzeige");
            default -> throw new AssertionError(id);
        };
        assertThat(scoring.required("passingPoints").asDouble()).isEqualTo((double) rubric.pass());
        assertThat(scoring.required("maxPoints").asDouble()).isEqualTo((double) rubric.count() * rubric.points());
        JsonNode steps = scoring.required("steps");
        assertThat(steps.size()).isEqualTo(rubric.count());
        for (int i = 0; i < rubric.count(); i++) {
            JsonNode part = steps.get(i);
            assertThat(part.required("id").asText()).isEqualTo(rubric.prefix() + "_" + (i + 1));
            assertThat(part.required("points").asDouble()).isEqualTo((double) rubric.points());
            assertThat(part.required("description").asText()).isNotBlank();
        }
        // The learner omits the last part. The coach must be able to identify what is missing
        // from the delivered rubric. The conversation itself stays outside the write tool.
        JsonNode last = steps.get(steps.size() - 1);
        assertThat(last.required("description").asText()).contains(rubric.missing());
        motionTrace.add(Map.of("step", "feedback", "goal", id, "missingCriterion", last.required("id").asText()));
        // One missing performance and the nearest half point below the pass mark must both leave the task open.
        int withoutLastPart = (rubric.count() - 1) * rubric.points();
        assertThat(withoutLastPart).isLessThan(rubric.pass());
        List<Number> rejected = List.of(withoutLastPart, rubric.pass() - 0.5);
        return retryAfterFeedback(attempt, id, evaluation, rejected);
    }

    JsonNode retryAfterFeedback(JsonNode attempt, String id, JsonNode evaluation, List<Number> rejected) throws Exception {
        assertThat(rejected).isNotEmpty();
        for (Number points : rejected) {
            var failure = callTool(ClaudeV1Contract.TOOL_SET_MASTERY, Map.of("goalId", id, "earnedPoints", points,
                    "evaluationCapability", evaluation.required("evaluationCapability").asText(),
                    "expectedStateVersion", attempt.required("stateVersion").asLong(),
                    "clientRequestId", UUID.randomUUID().toString()));
            assertThat(failure.isError()).isTrue();
            assertThat(failure.content().toString()).contains("not been passed", "same exam goal remains active");
            assertThat(learnerService.getMastery(learnerId).getOrDefault(id, 0.0)).isZero();
        }
        newChat();
        JsonNode retry = context();
        assertThat(activeId(retry)).isEqualTo(id);
        assertThat(retry.required("stateVersion")).isEqualTo(attempt.required("stateVersion"));
        assertThat(retry.at("/activeGoal/examData/task")).isEqualTo(attempt.at("/activeGoal/examData/task"));
        motionTrace.add(Map.of("step", "openAttempt", "goal", activeId(retry), "rejectedPoints", rejected));
        return retry;
    }

    /** With AutoPilot the goal the backend chose, without it the one the backend suggests to the learner. */
    static String chooseGoal(JsonNode offer, boolean autoPilot) {
        if (!activeId(offer).isBlank()) return activeId(offer);
        return autoPilot ? autopilotChoice(offer) : suggested(offer);
    }

    JsonNode practiseDueCards(JsonNode offer, Set<String> reviewed, Set<String> allowed) throws Exception {
        while (offer.at("/cardStep/practiceAction").isObject()) {
            JsonNode action = offer.at("/cardStep/practiceAction");
            assertThat(action.required("tool").asText()).isEqualTo(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE);
            var args = mapper.convertValue(action.required("arguments"), new TypeReference<Map<String, Object>>() {});
            var response = toolResult(ClaudeV1Contract.TOOL_START_MEMORY_PRACTICE, args);
            JsonNode cards = mapper.<JsonNode>valueToTree(response.meta()).at("/skillpilotMemoryCard/cardBatch/cards");
            assertThat(cards.size()).isPositive();
            for (JsonNode card : cards) {
                String id = card.required("id").asText();
                assertThat(id).isIn(allowed);
                assertThat(reviewed.add(id)).isTrue();
                write(ClaudeV1Contract.TOOL_REVIEW_MEMORY_PRACTICE_CARD, offer, Map.of("goalId", args.get("goalId"),
                        "cardId", id, "reviewCapability", card.required("reviewCapability").asText(), "rating", "known"));
                offer = context();
            }
            // Nobody practises a full box within a minute. A new chat has its own limit of calls.
            if (offer.at("/cardStep/practiceAction").isObject()) {
                newChat();
                offer = context();
            }
        }
        return offer;
    }

    void checkCards(JsonNode offer, Set<String> expected, int previous) throws Exception {
        JsonNode check = offer.at("/cardStep/checkAction");
        assertThat(check.required("tool").asText()).isEqualTo(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL);
        JsonNode batch = read(ClaudeV1Contract.TOOL_START_VERIFIED_RECALL,
                mapper.convertValue(check.required("arguments"), new TypeReference<Map<String, Object>>() {}));
        verifyCardBatch(offer, batch, expected, previous);
    }

    void verifyCardBatch(JsonNode offer, JsonNode batch, Set<String> expected, int previous) throws Exception {
        JsonNode answers = read(ClaudeV1Contract.TOOL_GET_VERIFIED_RECALL_ANSWERS,
                Map.of("batchCapability", batch.required("batchCapability").asText()));
        List<String> ids = StreamSupport.stream(batch.required("cards").spliterator(), false)
                .map(card -> card.required("cardId").asText()).toList();
        assertThat(ids).containsExactlyInAnyOrderElementsOf(expected);
        assertThat(batch.required("verifiedCards").asInt(-1)).isEqualTo(previous);
        JsonNode recorded = write(ClaudeV1Contract.TOOL_RECORD_VERIFIED_RECALL_RESULTS, offer,
                Map.of("gradingCapability", answers.required("gradingCapability").asText(),
                        "results", ids.stream().map(id -> Map.of("cardId", id, "passed", true)).toList()));
        assertThat(recorded.required("verifiedCards").asInt(-1)).isEqualTo(previous + expected.size());
    }

    /** The structure nodes from the view root down to the walk's section, from the authored view. */
    @SuppressWarnings("unchecked")
    static List<String> chain(Walk walk) throws Exception {
        Map<String, Object> view = JSON.readValue(VIEWS.resolve(walk.viewFile()).toFile(), new TypeReference<>() {});
        List<String> path = new ArrayList<>();
        if (!find((List<Map<String, Object>>) view.get("rootNodes"), walk.node(), path)) throw new AssertionError("no node " + walk.node());
        return path;
    }

    @SuppressWarnings("unchecked")
    private static boolean find(List<Map<String, Object>> nodes, String id, List<String> path) {
        for (Map<String, Object> node : nodes == null ? List.<Map<String, Object>>of() : nodes) {
            if (!"structure".equals(node.get("kind"))) continue;
            path.add((String) node.get("id"));
            if (id.equals(node.get("id")) || find((List<Map<String, Object>>) node.get("children"), id, path)) return true;
            path.removeLast();
        }
        return false;
    }

    /**
     * Follows the navigation options toward the deepest offered node of the chain until the section is the focus;
     * false when no published option leads further.
     */
    boolean descend(List<String> chain) throws Exception {
        String target = chain.getLast();
        for (int round = 0; round <= chain.size(); round++) {
            if (focusIds().stream().anyMatch(id -> id.endsWith(":structure:" + target))) return true;
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            JsonNode best = null;
            int depth = -1;
            for (JsonNode option : navigation.path("navigationOptions")) {
                for (JsonNode goal : option.path("goalIds")) {
                    for (int index = chain.size() - 1; index > depth; index--) {
                        if (goal.asText().endsWith(":structure:" + chain.get(index))) {
                            best = option;
                            depth = index;
                        }
                    }
                }
            }
            if (best == null) return false;
            List<String> goalIds = StreamSupport.stream(best.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", goalIds));
        }
        throw new AssertionError("The focus did not reach " + target + ": " + focusIds());
    }

    /** The atomic targets placed under the section in the authored view, canonical subtrees expanded. */
    Set<String> placedUnder(Walk walk) throws Exception {
        return placedUnder(walk, false);
    }

    @SuppressWarnings("unchecked")
    Set<String> placedUnder(Walk walk, boolean withPreparation) throws Exception {
        Map<String, Object> view = JSON.readValue(VIEWS.resolve(walk.viewFile()).toFile(), new TypeReference<>() {});
        Map<String, LearningGoal> goals = invoke(projection(), "structuralGoals");
        List<Map<String, Object>> pending = new ArrayList<>((List<Map<String, Object>>) view.get("rootNodes"));
        Map<String, Object> section = null;
        while (!pending.isEmpty() && section == null) {
            Map<String, Object> node = pending.removeLast();
            if ("structure".equals(node.get("kind")) && walk.node().equals(node.get("id"))) section = node;
            else if (node.get("children") instanceof List<?> children) pending.addAll((List<Map<String, Object>>) children);
        }
        Set<String> atoms = new LinkedHashSet<>();
        List<Map<String, Object>> below = new ArrayList<>((List<Map<String, Object>>) section.get("children"));
        while (!below.isEmpty()) {
            Map<String, Object> node = below.removeLast();
            if ("structure".equals(node.get("kind"))) {
                below.addAll((List<Map<String, Object>>) node.get("children"));
            } else if (node.get("goalId") instanceof String goal
                    && (withPreparation || !"prerequisiteOnly".equals(node.get("projectionRole")))) {
                List<String> stack = new ArrayList<>(List.of(goal));
                while (!stack.isEmpty()) {
                    LearningGoal current = goals.get(stack.removeLast());
                    if (current == null) continue;
                    if (current.getContains() == null || current.getContains().isEmpty()) atoms.add(current.getId());
                    else if ("canonicalSubtree".equals(node.get("kind"))) stack.addAll(current.getContains());
                }
            }
        }
        return atoms;
    }

    Object projection() {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    void createLearner(Walk walk, boolean autoPilot) throws Exception {
        learnerId = "section-walk-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> root = new LinkedHashMap<>(Map.of("selected", true, "stage", walk.stage()));
        if (!"DE".equals(walk.jurisdiction())) root.put("filterId", walk.jurisdiction());
        if (walk.durationModel() != null) root.put("durationModel", walk.durationModel());
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, root);
        if ("CrossStage".equals(walk.stage())) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (walk.course() != null) entry.put("filterId", walk.course());
        config.put(walk.subject(), entry);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
    }

    void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    List<String> focusIds() {
        return plannedGoals.findByLearner_SkillpilotId(learnerId).stream().map(PlannedGoal::getGoalId).toList();
    }

    JsonNode activate(JsonNode context, String goalId) throws Exception {
        if (!goalId.equals(activeId(context))) {
            assertThat(frontierIds(context)).contains(goalId);
            write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, context, Map.of("goalId", goalId));
            context = context();
        }
        assertThat(activeId(context)).isEqualTo(goalId);
        return context;
    }

    JsonNode complete(JsonNode context) throws Exception {
        return write(ClaudeV1Contract.TOOL_SET_MASTERY, context, Map.of("goalId", activeId(context)));
    }

    JsonNode context() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    JsonNode write(String name, JsonNode context, Map<String, ?> extra) throws Exception {
        Map<String, Object> args = new LinkedHashMap<>(extra);
        args.put("expectedStateVersion", context.path("stateVersion").asLong(-1));
        args.put("clientRequestId", UUID.randomUUID().toString());
        return read(name, args);
    }

    private McpSchema.CallToolResult callTool(String name, Map<String, ?> args) throws Exception {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private McpSchema.CallToolResult toolResult(String name, Map<String, ?> args) throws Exception {
        var response = callTool(name, args);
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isFalse();
        return response;
    }

    JsonNode read(String name, Map<String, ?> args) throws Exception {
        var response = toolResult(name, args);
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    static String activeId(JsonNode context) {
        return context.path("activeGoal").path("id").asText();
    }

    /** The frontier goal the backend marked as its AutoPilot choice, or null. */
    static String autopilotChoice(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> entry.path("autopilotChoice").asBoolean()).map(entry -> entry.path("id").asText())
                .findFirst().orElse(null);
    }

    /** The frontier goal the backend suggests while the learner chooses, or null. */
    static String suggested(JsonNode context) {
        List<String> marked = StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> entry.path("suggested").asBoolean()).map(entry -> entry.path("id").asText()).toList();
        assertThat(marked).as("suggested goals").hasSizeLessThanOrEqualTo(1);
        return marked.isEmpty() ? null : marked.getFirst();
    }

    static List<String> learnable(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> !"memory".equals(entry.path("nodeKind").asText())).map(entry -> entry.path("id").asText()).toList();
    }

    static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
