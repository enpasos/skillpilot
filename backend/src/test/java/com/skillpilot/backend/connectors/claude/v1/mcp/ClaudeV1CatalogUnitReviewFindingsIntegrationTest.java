package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.composition.TaskUnitPlacement;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.LearnerLearningPlanService;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

/**
 * The findings of the independent review of package C (catalog clusters as units, 3 December 2026) on the backend, each
 * with the reviewer's concrete input on the real catalogs: a read never clears an assessment that ordinary navigation
 * started (F1), the foci are stored as the navigation offered them (F2), a cluster that rule 2 or the task rule left
 * without a goal selects nothing new, is never offered and reads as the nearest shown cluster above (F3), an explicit
 * focus that holds the active goal decides the card context before a catalog path (F5), the coach names the catalog path
 * of an active goal (P2), a catalog unit opens through its own first-child orientation goal (P3), and a subject chosen
 * directly with Land and stage unset (P4).
 *
 * <p>Since 4 December 2026 a subject in the upper stage without a stored course reads as both courses, so Mathematics,
 * Physics and Chemistry in Hesse get their views there, as they have a view in every combination of Land and stage. The
 * findings on these subjects keep the catalog path that they examine with a learner without a stage (F2, F3, P3), and F5
 * stores the stage on the Physics entry only, so that Chemistry has none.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:catalog-unit-review;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
class ClaudeV1CatalogUnitReviewFindingsIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String FRENCH = "96a915cc-4fd6-5dc2-8cee-aaf3ab8c2977";
    private static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String CHEMISTRY = "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String ENGLISH = "c8c84073-46ae-57ec-898a-882d08d7a72f";

    /** French: the Abitur offer of the Grundkurs (release kind offer) and its task "Médiation". */
    private static final String FRENCH_GK_OFFER = "1cd6d86f-05c2-562c-948b-c0ca9e12affa";
    private static final String FRENCH_MEDIATION = "8404f67d-8458-5d93-9281-2489a835aa1b";
    /** Economics in Brandenburg: a cluster of exercises and a task whose place in it rule 2 dropped. */
    private static final String ECONOMICS_EXERCISES = "5317d078-413b-58bb-9262-d57387d51655";
    private static final String ECONOMICS_TASK = "38b58eb0-ff40-5209-a872-797910ddab5f";
    private static final String ECONOMICS_TASK_KEPT_PLACE = "ebd44682-7c6e-5b30-9592-8f65ebd0539e";
    /** Mathematics: a cluster under "Daten und Zufall", an atom with a second place there that rule 2 dropped. */
    private static final String MATH_DATA_CLUSTER = "a2fb8b31-4c8d-4b18-9f5a-7e38b8d0af18";
    private static final String MATH_DIAGRAMS = "acbb7e26-f85f-405b-a3e5-affa6add6711";
    private static final String MATH_DATA_AND_CHANCE = "728db43c-cf11-4fb6-b1dc-27e76573bcfc";
    /** Mathematics: a cluster with five places, and "Funktionsgrundlagen", which rule 2 leaves without a goal. */
    private static final String MATH_FIVE_PLACES = "2d055630-0655-4b23-ad2b-972fbb0d05cd";
    private static final String MATH_FUNCTION_BASICS = "5c6b7342-0f67-4b4c-894d-fd83a6df64b3";
    private static final String MATH_ROOT = "c01b1ce9-a667-4a46-b251-ec33ae602b15";
    /** Chemistry: a cluster whose only child keeps its other place ("Protolysereaktionen"). */
    private static final String CHEMISTRY_ROOT = "442c31c5-c561-5c7a-90bb-2335d779175c";
    private static final String CHEMISTRY_EMPTIED = "2a8a13b8-f96a-5ff1-92fa-fe6c19973a0e";
    private static final String CHEMISTRY_ONLY_CHILD = "1c1420c2-a8e2-520f-8015-6df637a973bd";
    /** Bavaria: a section of the Physics LK view, a Chemistry goal in it, and the origin goal of chem_basics_001. */
    private static final String PHYSICS_LK_SECTION = "composition:de-by-gym-sekii-physics-lk:structure:physics-by-ph12-ga-bio-4";
    private static final String CHEMISTRY_IN_PHYSICS = "fcc73fb5-7413-557f-aea3-b9692a66ee75";
    private static final String CHEMISTRY_CARD_ORIGIN = "9e656697-fc05-5aa9-9aca-871af2e89eb7";
    /** English in Hesse: the subject root and its opening. */
    private static final String ENGLISH_ROOT = "c787e8c5-fc6e-5a8b-8482-92a8fe65553f";
    private static final String ENGLISH_OPENING = "8610bd4b-6c16-579e-a741-5f602b3c2ea4";
    /** Physics in Hesse without a stage: a unit whose first child is its one own orientation goal. */
    private static final String PHYSICS_CURVE_UNIT = "287739a3-6143-55d0-abe7-1a08889e9b49";
    private static final String PHYSICS_CURVE_OPENING = "1e587f49-93ac-5142-8f4b-fedb0ad3b255";

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired LearnerService learnerService;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
        rule(true);
    }

    /**
     * F1a: French in Hesse, upper stage, no course. The learner focused the Grundkurs Abitur offer and started its task
     * "Médiation" in chat before the task rule emptied the offer's cluster. The stored explicit offer authorizes the
     * active assessment; the emptied-cluster reading serves navigation, frontier and coach context only.
     */
    @Test
    void f1aAStoredExplicitOfferKeepsTheAssessmentItAuthorized() throws Exception {
        createLearner(FRENCH, "DE-HE", "SekII", null, Map.of());
        rule(false);
        learnerService.setPlannedGoals(learnerId, Set.of(FRENCH_GK_OFFER));
        credit(Set.of(FRENCH_MEDIATION));
        newChat();
        JsonNode before = context();
        System.out.println("F1a before the rule: active '" + activeId(before) + "', frontier " + frontierIds(before));
        assertThat(activeId(activate(before, FRENCH_MEDIATION))).isEqualTo(FRENCH_MEDIATION);

        rule(true);
        assertInProgressSurvivesReads(FRENCH_MEDIATION, FRENCH_GK_OFFER);
    }

    /**
     * F1b: Economics in Brandenburg, upper stage, no course. The task was started in chat while its focus was the
     * exercise cluster that held it on main; rule 2 keeps the task's other place, so the stored focus no longer holds it.
     * The protection of a task in progress covers this regrouping as it covers a task the task rule moved.
     */
    @Test
    void f1bATaskInProgressWhosePlaceRuleTwoDroppedStaysActive() throws Exception {
        createLearner(ECONOMICS, "DE-BB", "SekII", null, Map.of());
        Object declared = invoke(projection(), "declaredUnits");
        Object exercises = ReflectionTestUtils.invokeMethod(declared, "focus", ECONOMICS_EXERCISES);
        Set<String> exerciseAtoms = exercises == null ? Set.of() : invoke(exercises, "atoms");
        assertThat(exerciseAtoms).as("rule 2 dropped the task's place under the exercises").doesNotContain(ECONOMICS_TASK);
        credit(Set.of(ECONOMICS_TASK));
        // The state the learner stored before rule 2 (bef9aaeebe), where the exercises held the task and the task was
        // started in chat: the focus on the exercises and the task active. Rule 2 is no switch, so it is written here.
        Learner learner = learners.findById(learnerId).orElseThrow();
        plannedGoals.saveAndFlush(new PlannedGoal(learner, ECONOMICS_EXERCISES));
        learner.setActiveGoalId(ECONOMICS_TASK);
        learner.setLearningState(com.skillpilot.backend.domain.LearningState.TEACHING);
        learners.saveAndFlush(learner);
        System.out.println("F1b: exercises unit atoms " + exerciseAtoms);

        newChat();
        assertInProgressSurvivesReads(ECONOMICS_TASK, ECONOMICS_EXERCISES);
    }

    /**
     * F2: Mathematics in Hesse, no stage (the catalog path). With the foci a cluster and an atom whose second place under the
     * cluster's parent rule 2 dropped, chat offers widening the cluster to its parent while keeping the atom; the write
     * stores what was offered, because it reads the learner's tree as the offer does.
     */
    @Test
    void f2TheWriteStoresTheFociTheNavigationOffered() throws Exception {
        createLearner(MATHEMATICS, "DE-HE", null, null, Map.of());
        learnerService.setPlannedGoals(learnerId, Set.of(MATH_DATA_CLUSTER, MATH_DIAGRAMS));
        assertThat(focusIds()).containsExactlyInAnyOrder(MATH_DATA_CLUSTER, MATH_DIAGRAMS);
        newChat();
        JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        List<String> offered = null;
        List<List<String>> all = new ArrayList<>();
        for (JsonNode candidate : navigation.path("navigationOptions")) {
            List<String> goalIds = StreamSupport.stream(candidate.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
            all.add(goalIds);
            if (Set.copyOf(goalIds).equals(Set.of(MATH_DATA_AND_CHANCE, MATH_DIAGRAMS))) offered = goalIds;
        }
        System.out.println("F2 navigation options: " + all);
        assertThat(offered).as("the widening that keeps the atom is offered; offered %s", all).isNotNull();
        write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", offered));
        assertThat(focusIds()).as("stored as offered").containsExactlyInAnyOrderElementsOf(offered);
    }

    /**
     * F3, Chemistry in Hesse, no stage (the catalog path): rule 2 keeps the only child of a cluster in its other place. The
     * cluster selects no current atom and is refused as a new focus, and a stored focus on it reads as the nearest shown
     * cluster above (the subject root) and stays stored.
     */
    @Test
    @SuppressWarnings("unchecked")
    void f3AClusterRuleTwoEmptiedSelectsNothingAndReadsAsTheClusterAbove() throws Exception {
        createLearner(CHEMISTRY, "DE-HE", null, null, Map.of());
        Object projection = projection();
        Object declared = invoke(projection, "declaredUnits");
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Set<String> targets = invoke(projection, "targetGoalIds");
        System.out.println("F3 Chemistry: cluster visible " + visible.containsKey(CHEMISTRY_EMPTIED) + ", child visible "
                + visible.containsKey(CHEMISTRY_ONLY_CHILD) + ", child target " + targets.contains(CHEMISTRY_ONLY_CHILD));
        assertThat((Object) ReflectionTestUtils.invokeMethod(declared, "focus", CHEMISTRY_EMPTIED)).as("no unit").isNull();
        // What each reader does with the cluster, printed before any assertion so a run shows them all.
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        System.out.println("F3 Chemistry: focus targets " + ReflectionTestUtils.invokeMethod(target, "resolveProjectedFocusTargetIds",
                CHEMISTRY_EMPTIED, projection));
        try {
            System.out.println("F3 Chemistry: complete selection " + select(CHEMISTRY, CHEMISTRY_EMPTIED));
        } catch (ResponseStatusException refused) {
            System.out.println("F3 Chemistry: complete selection refused " + refused.getReason());
        }
        try {
            System.out.println("F3 Chemistry: new focus stored as " + learnerService.setPlannedGoals(learnerId, Set.of(CHEMISTRY_EMPTIED)));
        } catch (ResponseStatusException refused) {
            System.out.println("F3 Chemistry: new focus refused " + refused.getReason());
        }
        plannedGoals.deleteAll(plannedGoals.findByLearner_SkillpilotId(learnerId));
        List<String> selected = select(CHEMISTRY, CHEMISTRY_EMPTIED);
        System.out.println("F3 Chemistry: complete selection of the emptied cluster " + selected);
        assertThat(selected).as("a new complete selection of the emptied cluster").isEmpty();
        assertThatThrownBy(() -> learnerService.setPlannedGoals(learnerId, Set.of(CHEMISTRY_EMPTIED)))
                .isInstanceOf(ResponseStatusException.class);

        learnerService.setPlannedGoals(learnerId, Set.of(CHEMISTRY_ROOT));
        newChat();
        List<String> rootFrontier = frontierIds(context());
        assertThat(offeredGoalIds()).as("never offered").doesNotContain(CHEMISTRY_EMPTIED);

        // A focus stored on it before (main had no rule 2) reads as the root and stays stored.
        createLearner(CHEMISTRY, "DE-HE", null, null, Map.of());
        Learner learner = learners.findById(learnerId).orElseThrow();
        plannedGoals.saveAndFlush(new PlannedGoal(learner, CHEMISTRY_EMPTIED));
        learnerService.getLearnerState(learnerId);
        long revision = revision();
        learnerService.getLearnerState(learnerId);
        assertThat(focusIds()).containsExactly(CHEMISTRY_EMPTIED);
        assertThat(revision()).isEqualTo(revision);
        newChat();
        List<String> frontier = frontierIds(context());
        System.out.println("F3 Chemistry: frontier of the stored focus " + frontier + ", root frontier " + rootFrontier);
        assertThat(frontier).isEqualTo(rootFrontier);
        // The focus as the frontier and the coach read it is the nearest shown cluster above, the subject root.
        Object service = AopTestUtils.getUltimateTargetObject(learnerService);
        Learner reading = learners.findById(learnerId).orElseThrow();
        assertThat((List<String>) ReflectionTestUtils.invokeMethod(service, "resolveEffectiveProjectedFocusIds", reading, projection()))
                .containsExactly(CHEMISTRY_ROOT);
        assertThat(focusIds()).containsExactly(CHEMISTRY_EMPTIED);
        assertThat(offeredGoalIds()).doesNotContain(CHEMISTRY_EMPTIED);

        // A plan block captured on it is asserted on Mathematics below: a Chemistry plan in this scope is refused on
        // save ("Learning-plan assessment coverage is currently unavailable", 409), so none can have been captured.
    }

    /**
     * F3, Mathematics in Hesse, no stage (the catalog path): "Funktionsgrundlagen" holds no goal once rule 2 kept its children
     * elsewhere; from a focus on a cluster with five places it is never offered as a broader focus, it selects no current
     * atom, and a plan block captured on it before keeps the goals it captured.
     */
    @Test
    void f3AClusterRuleTwoEmptiedIsNeverOfferedAsABroaderFocus() throws Exception {
        createLearner(MATHEMATICS, "DE-HE", null, null, Map.of());
        Object declared = invoke(projection(), "declaredUnits");
        assertThat((Object) ReflectionTestUtils.invokeMethod(declared, "focus", MATH_FUNCTION_BASICS)).as("no unit").isNull();
        assertThat((Object) ReflectionTestUtils.invokeMethod(declared, "focus", MATH_FIVE_PLACES)).as("a unit").isNotNull();
        learnerService.setPlannedGoals(learnerId, Set.of(MATH_FIVE_PLACES));
        newChat();
        List<String> offered = offeredGoalIds();
        System.out.println("F3 Mathematics: offered from " + MATH_FIVE_PLACES + ": " + offered);
        assertThat(offered).doesNotContain(MATH_FUNCTION_BASICS);
        assertThat(select(MATHEMATICS, MATH_FUNCTION_BASICS)).isEmpty();
        assertThatThrownBy(() -> learnerService.setPlannedGoals(learnerId, Set.of(MATH_FUNCTION_BASICS)))
                .isInstanceOf(ResponseStatusException.class);

        // A plan block captured on the cluster when its catalog contains still selected goals (before rule 2) keeps them.
        Map<String, LearningGoal> structural = invoke(projection(), "structuralGoals");
        Set<String> below = atoms(MATH_FUNCTION_BASICS, structural);
        List<String> captured = select(MATHEMATICS, MATH_ROOT).stream().filter(below::contains).toList();
        assertThat(captured).isNotEmpty();
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        learningPlans.upsert(learnerId, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Funktionen", List.of(
                block("functions", MATH_ROOT, monday, captured))), today);
        // The block as it was stored, its section being the cluster (the saved order of its goals is kept).
        var plan = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, MATHEMATICS).orElseThrow();
        var saved = mapper.readValue(plan.getBlocksJson(), LearnerLearningPlanApi.Block[].class)[0];
        plan.setBlocksJson(mapper.writeValueAsString(List.of(new LearnerLearningPlanApi.Block(saved.id(), saved.kind(),
                MATH_FUNCTION_BASICS, saved.title(), saved.startDate(), saved.endDate(), saved.date(), saved.atomicGoalIds(),
                List.of(MATH_FUNCTION_BASICS), saved.active(), saved.unitAssignment()))));
        planRepository.saveAndFlush(plan);
        var read = learningPlans.getPlan(learnerId, MATHEMATICS, today);
        System.out.println("F3 Mathematics: captured " + captured.size() + " goals on the cluster, plan stale " + read.stale());
        assertThat(read.stale()).as("plan detail").isFalse();
        assertThat(read.blocks().getFirst().atomicGoalIds()).containsExactlyInAnyOrderElementsOf(captured);
    }

    /**
     * F5: Bavaria, Physics LK in the upper stage with its view plus Chemistry without a stage, so Chemistry takes its
     * catalog (the stage stored on the Physics entry only; with a stage Chemistry has its view since 4 December 2026).
     * The explicit focus is a section of the Physics view that holds the active Chemistry goal; it decides the card
     * context before the Chemistry catalog unit, so a due Chemistry card of another unit gives no card step (as on
     * bef9aaeebe).
     */
    @Test
    void f5AnExplicitViewFocusHoldingTheActiveGoalDecidesTheCardContext() throws Exception {
        Map<String, Map<String, Object>> subjects = new LinkedHashMap<>();
        subjects.put(PHYSICS, new LinkedHashMap<>(Map.of("selected", true, "filterId", "LK", "stage", "SekII")));
        subjects.put(CHEMISTRY, new LinkedHashMap<>(Map.of("selected", true)));
        createLearner(null, "DE-BY", null, null, subjects);
        Object projection = projection();
        Set<String> views = invoke(projection, "compositionViewIds");
        Set<String> catalogs = invoke(projection, "catalogUnitLandscapeIds");
        assertThat(views).contains("de-by-gym-sekii-physics-lk");
        assertThat(catalogs).containsExactly(CHEMISTRY);
        learnerService.setPlannedGoals(learnerId, Set.of(PHYSICS_LK_SECTION));
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAndFlush(new Mastery(learner, CHEMISTRY_CARD_ORIGIN, 1.0));
        learner = learners.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(CHEMISTRY_IN_PHYSICS);
        learner.setLearningState(com.skillpilot.backend.domain.LearningState.TEACHING);
        learners.saveAndFlush(learner);
        newChat();
        JsonNode context = context();
        System.out.println("F5: active '" + activeId(context) + "', focus " + focusIds() + ", card step " + context.path("cardStep"));
        assertThat(activeId(context)).isEqualTo(CHEMISTRY_IN_PHYSICS);
        assertThat(context.path("cardStep").has("practiceAction")).as("card step %s", context.path("cardStep")).isFalse();
        assertThat(context.path("cardStep").has("checkAction")).isFalse();
        assertThat(context.path("cardStep").path("dueCards").asInt()).isZero();
    }

    /** P2: English in Hesse, upper stage: the coach names the catalog path of the active goal, here the subject root. */
    @Test
    void p2TheCoachNamesTheCatalogPathOfTheActiveGoal() throws Exception {
        createLearner(ENGLISH, "DE-HE", "SekII", null, Map.of());
        newChat();
        JsonNode context = activate(context(), ENGLISH_OPENING);
        JsonNode paths = context.path("activeGoalContext").path("unitPaths");
        System.out.println("P2: activeGoalContext " + context.path("activeGoalContext"));
        assertThat(paths.isArray() && !paths.isEmpty()).as("unitPaths of %s", context.path("activeGoalContext")).isTrue();
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        assertThat(paths.get(0).toString()).contains(visible.get(ENGLISH_ROOT).getTitle());
    }

    /**
     * P3: Physics in Hesse, no stage (the catalog path). The unit's own first-child orientation goal is its opening, as in the
     * app, and guided entry starts there although a learning material binds that goal in another view.
     */
    @Test
    void p3ACatalogUnitOpensThroughItsFirstChildOrientationGoal() throws Exception {
        createLearner(PHYSICS, "DE-HE", null, null, Map.of());
        Object declared = invoke(projection(), "declaredUnits");
        Object unit = ReflectionTestUtils.invokeMethod(declared, "focus", PHYSICS_CURVE_UNIT);
        assertThat(unit).isNotNull();
        Set<String> atoms = invoke(unit, "atoms");
        String opening = invoke(unit, "openingId");
        System.out.println("P3: unit " + PHYSICS_CURVE_UNIT + " atoms " + atoms + ", opening " + opening);
        assertThat(opening).isEqualTo(PHYSICS_CURVE_OPENING);
        credit(atoms);
        learnerService.setPlannedGoals(learnerId, Set.of(PHYSICS_CURVE_UNIT));
        newChat();
        List<String> frontier = frontierIds(context());
        System.out.println("P3: frontier " + frontier);
        assertThat(frontier.stream().filter(atoms::contains).toList()).containsExactly(PHYSICS_CURVE_OPENING);
    }

    /** P4: English chosen directly with Land and stage unset: the subject's catalog clusters are its units. */
    @Test
    void p4ASubjectChosenDirectlyWithoutLandAndStageTakesItsCatalogUnits() throws Exception {
        learnerId = "catalog-review-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ENGLISH);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learners.saveAndFlush(learner);
        Object projection = projection();
        Set<String> catalogs = invoke(projection, "catalogUnitLandscapeIds");
        Set<String> views = invoke(projection, "compositionViewIds");
        Object declared = invoke(projection, "declaredUnits");
        Object root = ReflectionTestUtils.invokeMethod(declared, "focus", ENGLISH_ROOT);
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        System.out.println("P4: views " + views + ", catalogs " + catalogs + ", root unit " + (root != null) + ", visible "
                + visible.size() + ", frontier " + learnerService.getLearnerState(learnerId).frontier().size());
        assertThat(catalogs).containsExactly(ENGLISH);
        assertThat(root).isNotNull();
    }

    /** A coach read still shows the task in progress; a Cockpit read leaves the active goal and the revision unchanged. */
    private void assertInProgressSurvivesReads(String task, String storedFocus) throws Exception {
        long revision = revision();
        JsonNode context = context();
        System.out.println("In progress after the rule: active '" + activeId(context) + "', focus " + focusIds());
        assertThat(activeId(context)).as("a coach read").isEqualTo(task);
        learnerService.getLearnerState(learnerId);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).as("after a Cockpit read").isEqualTo(task);
        assertThat(revision()).as("revision").isEqualTo(revision);
        assertThat(focusIds()).containsExactly(storedFocus);
        newChat();
        assertThat(activeId(context())).as("a coach read in a new chat").isEqualTo(task);
    }

    /** Switches the task rule on the service behind its proxy with the test-only flag for the authored trees. */
    private void rule(boolean enabled) {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        ReflectionTestUtils.setField(target, "authoredTreesForTests", !enabled);
    }

    private long revision() {
        return learners.findById(learnerId).orElseThrow().getCoachStateRevision();
    }

    private List<String> select(String subject, String focus) {
        return learnerService.resolveLearningPlanGoalIds(learnerId, subject, List.of(focus));
    }

    private List<String> offeredGoalIds() throws Exception {
        JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        List<String> offered = new ArrayList<>();
        for (JsonNode candidate : navigation.path("navigationOptions")) {
            candidate.path("goalIds").forEach(id -> offered.add(id.asText()));
        }
        return offered;
    }

    private static LearnerLearningPlanApi.Block block(String id, String focus, LocalDate start, List<String> goals) {
        return new LearnerLearningPlanApi.Block(id, "learning", focus, id, start, start.plusDays(6), null, goals, List.of(focus), true);
    }

    /** Passes every goal the given goals require outside them, directly or transitively, and nothing else. */
    private void credit(Set<String> unit) {
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> before = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(unit);
        Set<String> seen = new HashSet<>();
        while (!pending.isEmpty()) {
            LearningGoal goal = structural.get(pending.removeLast());
            if (goal == null || goal.getRequires() == null || !seen.add(goal.getId())) continue;
            for (String required : goal.getRequires()) {
                for (String atom : atoms(required, structural)) {
                    if (!unit.contains(atom) && before.add(atom)) pending.add(atom);
                }
            }
        }
        Learner learner = learners.findById(learnerId).orElseThrow();
        List<Mastery> credited = new ArrayList<>();
        for (String id : before) {
            LearningGoal goal = visible.get(id);
            if (goal != null && !"cluster".equals(goal.getType())) credited.add(new Mastery(learner, id, 1.0));
        }
        masteries.saveAllAndFlush(credited);
    }

    private static Set<String> atoms(String id, Map<String, LearningGoal> goals) {
        Set<String> result = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(id));
        Set<String> seen = new HashSet<>();
        while (!pending.isEmpty()) {
            String current = pending.removeLast();
            if (!seen.add(current)) continue;
            LearningGoal goal = goals.get(current);
            if (goal == null || goal.getContains() == null || goal.getContains().isEmpty()) result.add(current);
            else pending.addAll(goal.getContains());
        }
        return result;
    }

    private Object projection() {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    /** A learner of the Gymnasium in a Land and stage (none when null) with one subject, or with the given subjects. */
    private void createLearner(String subject, String jurisdiction, String stage, String course,
            Map<String, Map<String, Object>> subjects) throws Exception {
        learnerId = "catalog-review-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        Map<String, Object> root = new LinkedHashMap<>(Map.of("selected", true, "filterId", jurisdiction));
        if (stage != null) root.put("stage", stage);
        config.put(ROOT, root);
        if (subject != null) {
            Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
            if (course != null) entry.put("filterId", course);
            config.put(subject, entry);
        }
        config.putAll(subjects);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        authenticate();
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
    }

    private void authenticate() {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
    }

    private List<String> focusIds() {
        return plannedGoals.findByLearner_SkillpilotId(learnerId).stream().map(PlannedGoal::getGoalId).toList();
    }

    private JsonNode activate(JsonNode context, String goalId) throws Exception {
        if (!goalId.equals(activeId(context))) {
            assertThat(frontierIds(context)).as("frontier offers %s", goalId).contains(goalId);
            write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, context, Map.of("goalId", goalId));
            context = context();
        }
        assertThat(activeId(context)).isEqualTo(goalId);
        return context;
    }

    private JsonNode context() throws Exception {
        return read(ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
    }

    private JsonNode write(String name, JsonNode context, Map<String, ?> extra) throws Exception {
        Map<String, Object> args = new LinkedHashMap<>(extra);
        args.put("expectedStateVersion", context.path("stateVersion").asLong(-1));
        args.put("clientRequestId", UUID.randomUUID().toString());
        return read(name, args);
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        var response = tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
        assertThat(response.isError()).as("%s returned %s", name, response.content()).isFalse();
        if (response.structuredContent() != null) return mapper.valueToTree(response.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) response.content().getFirst()).text());
    }

    private static String activeId(JsonNode context) {
        return context.path("activeGoal").path("id").asText();
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }

    @SuppressWarnings("unused")
    private static boolean isTask(LearningGoal goal) {
        return TaskUnitPlacement.kind(goal) == TaskUnitPlacement.Kind.ASSESSMENT;
    }
}
