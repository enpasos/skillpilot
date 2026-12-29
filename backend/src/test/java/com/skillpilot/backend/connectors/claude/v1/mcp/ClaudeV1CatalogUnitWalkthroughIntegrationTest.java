package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.CompletionAssessmentStart;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.LevelCompletionResponse;
import com.skillpilot.backend.composition.TaskUnitPlacement;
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
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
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
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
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
 * Walkthroughs in coach chat on the real catalog for the rule of 3 December 2026 that a Gymnasium subject delivered
 * without a view takes its catalog clusters as units, with AutoPilot off and on: English in Hesse (upper stage),
 * Biology in Bavaria (upper stage), Spanish and Russian in Bavaria (lower stage), German in Bremen and Italian in
 * Bavaria (upper stage). Russian, German in Bremen and Italian are subjects without a single exam. A learner who has
 * passed what one unit requires outside it focuses the unit through the published navigation options (its focus is the
 * cluster's goal ID) and learns it in chat only, every goal of it up to the last: a regular target that no exam and no
 * deck covers must be passed itself (Product Owner, 3 December 2026), so no goal of a catalog unit is waived, also in
 * a subject without exams. The unit's complete plan selection is its atoms. The subject root is a unit too: its
 * opening, the subject's orientation goal, comes first for a learner who starts there.
 *
 * <p>The task rule of package A runs on the catalog as on every learner tree, the clusters being its sections (rule 3):
 * a unit's atoms hold the tasks moved into it. A cluster the rule leaves without a goal ("Übungen Q1" of English in
 * Hesse, whose two tasks move into the unit of what they examine) behaves as an emptied section of a view, through the
 * same functions (decisions R1 and R3 of 3 December 2026): it is no unit, a stored focus on it stays stored and reads as
 * the cluster above, a plan block on it keeps its captured tasks, and a task in progress stays active, also as a direct
 * assessment. A learner without a view is offered the direct assessment under the automatic completion of the Personal
 * Curriculum only (no cluster is a completion option, on main as well), so the rule never moves the task of an attempt
 * out of its scope.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:catalog-unit-walkthrough;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1CatalogUnitWalkthroughIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String ENGLISH = "c8c84073-46ae-57ec-898a-882d08d7a72f";
    private static final String BIOLOGY = "08a43a1b-d97e-522c-9dfa-c950a493364e";
    private static final String SPANISH = "90eedebf-9ea8-5247-85dd-31c147f907c3";
    private static final String RUSSIAN = "242ba9bd-7ec7-5ec3-a15e-4f0f2b01aa37";
    private static final String GERMAN = "67bd301b-e11a-582d-94ba-4f4b1a4cefff";
    private static final String ITALIAN = "25c6b527-10d6-5d92-9d76-fab23585f29b";
    private static final String ENGLISH_ROOT = "c787e8c5-fc6e-5a8b-8482-92a8fe65553f";
    private static final String ENGLISH_OPENING = "8610bd4b-6c16-579e-a741-5f602b3c2ea4";
    /** "Übungen Q1" of English: its two tasks move into the unit of what they examine; it reads as the subject root. */
    private static final String EXERCISES_Q1 = "f0fc8f07-a8e8-5c5b-87e6-1dccc8273bd9";
    private static final String EXERCISES_Q1_UNIT = "dd148c99-e5a8-5e78-9681-7d560cbc0626";
    private static final List<String> EXERCISES_Q1_TASKS = List.of("e8ee5aa7-0111-585f-a8fd-7b5a3b275db9",
            "6486799b-239f-5417-99fc-662c34e4a413");

    /** One walkthrough: the learner's scope, the cluster that is the unit, and its opening (null: none). */
    record Walk(String name, String subject, String jurisdiction, String stage, String unit, String opening) {
        @Override
        public String toString() {
            return name;
        }
    }

    static Stream<Arguments> walks() {
        List<Walk> walks = List.of(
                // The subject root is a unit; its first child, the subject's orientation goal, is its opening.
                new Walk("Englisch Hessen SekII, the subject root", ENGLISH, "DE-HE", "SekII",
                        "c787e8c5-fc6e-5a8b-8482-92a8fe65553f", "8610bd4b-6c16-579e-a741-5f602b3c2ea4"),
                new Walk("Englisch Hessen SekII, Growing up", ENGLISH, "DE-HE", "SekII",
                        "aefe30a8-cb8e-54dc-b1db-da7634f32584", null),
                new Walk("Biologie Bayern SekII, Q1.1", BIOLOGY, "DE-BY", "SekII",
                        "9eb03a1e-33e2-5a40-9307-7769d5df08e9", null),
                new Walk("Spanisch Bayern SekI, Identidades personales y convivencia", SPANISH, "DE-BY", "SekI",
                        "3c1dd829-980b-595f-b854-d3fc8287f5af", null),
                // A subject without exams in the lower stage: before 3 December 2026 the automatic completion waived all
                // its goals.
                new Walk("Russisch Bayern SekI, the subject root", RUSSIAN, "DE-BY", "SekI",
                        "19432aca-4835-5af0-9424-a1e0cbd5ec13", "90e9542c-d052-5919-b6f7-ab461d155e75"),
                // A subject without exams (its four decks cover five regular targets): a cluster two levels down, and the root.
                new Walk("Deutsch Bremen SekII, E1 Sprache", GERMAN, "DE-HB", "SekII",
                        "53462f11-c368-51df-bb68-c36a83d761b1", null),
                new Walk("Deutsch Bremen SekII, the subject root", GERMAN, "DE-HB", "SekII",
                        "a9154942-479f-54e7-9f65-7312be75686d", "eff86a92-e048-5494-b561-6ecdda1fbf67"),
                // A subject without exams and decks whose root is its only cluster: its opening and six regular targets,
                // learned without a focus, since the overview the learner reads without one stands for the root.
                new Walk("Italienisch Bayern SekII, the subject root", ITALIAN, "DE-BY", "SekII",
                        "cb32eb5a-9a4b-5dd5-80be-73d8fbda172c", "7c89bfc4-b001-59c1-9a19-9c9e4a83fd21"));
        String only = System.getenv().getOrDefault("SKILLPILOT_CATALOG_WALK_ONLY", ".*");
        return walks.stream().filter(walk -> walk.name().matches(only))
                .flatMap(walk -> Stream.of(Arguments.of(walk, false), Arguments.of(walk, true)));
    }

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

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("walks")
    void aCatalogUnitIsLearnedInChat(Walk walk, boolean autoPilot) throws Exception {
        createLearner(walk, autoPilot);
        Object projection = projection();
        // No view serves this scope: the learner gets the subject's catalog, and its clusters are the units.
        Set<String> views = invoke(projection, "compositionViewIds");
        assertThat(views).as("no view serves %s", walk).isEmpty();
        Set<String> catalogs = invoke(projection, "catalogUnitLandscapeIds");
        assertThat(catalogs).containsExactly(walk.subject());
        Object declared = invoke(projection, "declaredUnits");
        Object unit = ReflectionTestUtils.invokeMethod(declared, "focus", walk.unit());
        assertThat(unit).as("the cluster %s is a unit", walk.unit()).isNotNull();
        Set<String> atoms = invoke(unit, "atoms");
        assertThat(atoms).isNotEmpty();
        // Rule 3: the task rule ran on the catalog; the tasks it moved into the unit are atoms of the unit.
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
        TaskUnitPlacement.Result placement = placements.get("catalog-units:" + walk.subject());
        List<String> movedIn = placement == null ? List.of() : placement.moves().stream()
                .filter(move -> walk.unit().equals(move.unit())).map(TaskUnitPlacement.Placement::taskId).toList();
        assertThat(atoms).as("the tasks moved into %s", walk).containsAll(movedIn);
        // The complete selection of a learning plan on the unit is its atoms.
        List<String> plan = learnerService.resolveLearningPlanGoalIds(learnerId, walk.subject(), List.of(walk.unit()));
        assertThat(plan).as("complete plan selection of %s", walk).containsExactlyInAnyOrderElementsOf(atoms);
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Set<String> placed = new LinkedHashSet<>();
        atoms.stream().filter(id -> !isDeck(visible.get(id))).forEach(placed::add);
        credit(placed);
        newChat();

        // The published navigation options name the unit by its cluster's goal ID; the coach reaches it one level per
        // step (4 December 2026) and focuses it with them.
        JsonNode navigation = descendTo(walk.unit(), invoke(projection, "catalogTrees"));
        // Where the subject's root is its only unit, the learner without a focus already reads it (no focus is written).
        List<String> unitFocus = navigation == null ? List.of() : List.of(walk.unit());
        if (navigation == null) navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
        JsonNode option = null;
        List<String> offered = new ArrayList<>();
        for (JsonNode candidate : navigation.path("navigationOptions")) {
            List<String> goalIds = StreamSupport.stream(candidate.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
            offered.addAll(goalIds);
            if (goalIds.equals(List.of(walk.unit()))) option = candidate;
        }
        if (!unitFocus.isEmpty()) {
            assertThat(option).as("the navigation options of %s reach the unit; offered %s", walk, offered).isNotNull();
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", List.of(walk.unit())));
        }
        assertThat(focusIds()).containsExactlyElementsOf(unitFocus);

        // Product Owner, 3 December 2026: a regular target that no exam and no deck covers must be passed itself. The
        // atoms of a catalog unit are regular targets, so none of them is waived for a learner who arrives at the unit
        // in order: each waits for its own pass, its exam or its deck (before, a unit of a subject without exams could
        // read as entirely waived, and the coach offered nothing in it).
        Set<String> waived = waivers();
        assertThat(waived).as("regular targets of %s waived by the automatic completion", walk).doesNotContainAnyElementsOf(placed);
        // The walk passes every goal of the unit in chat, one at a time as the coach offers it, up to the last one. Two
        // offers besides the frontier are followed as a coach follows them: an exam of the final-assessment layer
        // (release kind offer: the Abitur tasks of English in Hesse, which the task rule moved into the subject root)
        // is never in the frontier of an ordinary focus and is attempted directly through the published completion
        // choice; and where a deck's cards fall due, the card step comes before AutoPilot starts anything (decision of
        // 23 November 2026), so the learner names the next goal of the unit, and the deck itself is not walked here.
        List<String> learned = new ArrayList<>();
        List<String> direct = new ArrayList<>();
        int cardStepsFirst = 0;
        JsonNode context = context();
        JsonNode first = context;
        while (!passed().containsAll(placed)) {
            int step = learned.size();
            assertThat(step).as("steps in %s, learned %s", walk, learned).isLessThan(placed.size());
            String active = activeId(context);
            List<String> learnable = learnable(context).stream().filter(placed::contains).toList();
            boolean cardsDue = context.path("cardStep").path("dueCards").asInt() > 0
                    && context.path("cardStep").path("practiceAction").isObject();
            if (autoPilot && step > 0 && active.isBlank()) {
                assertThat(cardsDue || learnable.isEmpty()).as("AutoPilot starts the next goal after step %d: state machine %s,"
                        + " frontier %s, card step %s", step - 1, context.path("stateMachine"), frontierIds(context),
                        context.path("cardStep")).isTrue();
                if (cardsDue && !learnable.isEmpty()) cardStepsFirst++;
            }
            String goal = !active.isBlank() && autoPilot ? active : placed.contains(active) ? active
                    : learnable.isEmpty() ? null : learnable.getFirst();
            if (goal == null) {
                goal = attemptDirectly(context, placed, walk);
                if (goal != null) {
                    direct.add(goal);
                    context = context();
                }
            }
            if (goal == null) diagnose(walk, autoPilot, placed, context);
            assertThat(goal).as("step %d offers a goal of the unit in chat: active '%s', frontier %s", step, active,
                    frontierIds(context)).isNotNull();
            complete(activate(context, goal));
            learned.add(goal);
            // A long walk goes on in a new chat now and then, as a learner's does, within the tool-call rate of one chat.
            if (learned.size() % 30 == 0) newChat();
            context = context();
            // The card step of the coach names the unit or a unit above it, never a section of a view.
            JsonNode cardStep = context.path("cardStep");
            if (cardStep.path("scopeId").isTextual()) {
                assertThat(cardStep.path("scopeId").asText()).as("card scope after %s", goal).doesNotStartWith("composition:");
            }
        }
        assertThat(learned).as("every goal of %s is learned once, in chat", walk).doesNotHaveDuplicates()
                .containsExactlyInAnyOrderElementsOf(placed);
        if (unitFocus.isEmpty()) {
            // Without a chosen focus the backend keeps the overview root as the learner's focus; it holds exactly the
            // targets of the subject's root and stands for it.
            Object service = AopTestUtils.getUltimateTargetObject(learnerService);
            Object current = projection();
            Set<String> rootTargets = ReflectionTestUtils.invokeMethod(service, "projectedAtomicTargetIds", List.of(walk.unit()), current);
            Set<String> focusTargets = ReflectionTestUtils.invokeMethod(service, "projectedAtomicTargetIds", focusIds(), current);
            if (!focusIds().isEmpty()) assertThat(focusTargets).as("the focus %s stands for %s", focusIds(), walk).isEqualTo(rootTargets);
        } else {
            assertThat(focusIds()).as("the focus stays the cluster's goal ID").containsExactlyElementsOf(unitFocus);
        }
        if (walk.opening() != null) {
            // The ordinary orientation rule offers the unit's opening first to a learner who starts there.
            assertThat(learned.getFirst()).isEqualTo(walk.opening());
            if (!autoPilot) assertThat(frontierIds(first).stream().filter(placed::contains).toList()).containsExactly(walk.opening());
        }
        assertThat(learnable(context).stream().filter(placed::contains).toList()).as("nothing of %s is left to learn", walk).isEmpty();
        System.out.println("CatalogWalk: " + walk.name() + ", AutoPilot " + autoPilot + ": unit of " + atoms.size()
                + " atoms (" + movedIn.size() + " tasks moved in, the catalog's tasks " + (placement == null ? Map.of() : placement.counts())
                + ", " + (placement == null ? 0 : placement.emptiedSections().size()) + " clusters emptied)"
                + ", navigation offered " + offered.size() + " options, first context active '" + activeId(first)
                + "' frontier " + frontierIds(first).stream().filter(placed::contains).count() + " of the unit, "
                + placed.size() + " goals to learn (" + (atoms.size() - placed.size()) + " decks), none waived, all "
                + learned.size() + " learned in chat (" + direct.size() + " exams attempted directly through the published"
                + " completion choice, " + cardStepsFirst + " times a due card step came before AutoPilot), first "
                + learned.subList(0, Math.min(3, learned.size())) + ", card step " + context.path("cardStep"));
    }

    /**
     * The direct attempt a coach starts in chat when the frontier offers nothing more of the unit: the published
     * completion choice "Prüfung direkt versuchen" for an open exam of the unit. Returns the exam, now active, or null.
     */
    private String attemptDirectly(JsonNode context, Set<String> placed, Walk walk) throws Exception {
        Map<String, LearningGoal> visible = invoke(projection(), "visibleGoals");
        Set<String> passed = passed();
        for (JsonNode choice : context.path("levelCompletion").path("choices")) {
            String label = choice.asText();
            if (!label.startsWith("Prüfung direkt versuchen: ")) continue;
            String title = label.substring("Prüfung direkt versuchen: ".length());
            List<String> exams = placed.stream().filter(id -> !passed.contains(id) && visible.get(id) != null
                    && title.equals(visible.get(id).getTitle())).toList();
            if (exams.size() != 1) continue;
            write(ClaudeV1McpContractAdapter.TOOL_CHOOSE_COMPLETION_ROUTE, context, Map.of("choice", label));
            JsonNode pending = context().path("completionContract").path("receiptCapability");
            if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
            assertThat(activeId(context())).as("the direct attempt at %s in %s", title, walk).isEqualTo(exams.getFirst());
            return exams.getFirst();
        }
        return null;
    }

    private Set<String> passed() {
        Set<String> passed = new HashSet<>();
        masteries.findByLearner_SkillpilotId(learnerId).forEach(mastery -> {
            if (Mastery.isMastered(mastery.getValue())) passed.add(mastery.getGoalKey());
        });
        return passed;
    }

    /**
     * The navigation that offers the unit, reached in chat one level per step (4 December 2026): while the unit is not
     * offered, the coach focuses the offered cluster of the catalog tree that holds it. The subject root is not offered
     * where the focus already holds exactly its targets (a learner who has chosen no focus); it is offered from each of
     * its child units, so the coach first steps into the first child offered. Null where the root is the subject's only
     * unit and the learner without a focus already reads it.
     */
    @SuppressWarnings("unchecked")
    private JsonNode descendTo(String unit, Object trees) throws Exception {
        List<String> trail = new ArrayList<>();
        for (int step = 0; step < 12; step++) {
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            String towards = null;
            String child = null;
            for (JsonNode candidate : navigation.path("navigationOptions")) {
                List<String> goalIds = StreamSupport.stream(candidate.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
                if (goalIds.equals(List.of(unit))) return navigation;
                if (goalIds.size() != 1 || !Boolean.TRUE.equals(ReflectionTestUtils.invokeMethod(trees, "cluster", goalIds.getFirst()))) continue;
                Set<String> below = ReflectionTestUtils.invokeMethod(trees, "descendants", goalIds.getFirst());
                if (towards == null && below.contains(unit)) towards = goalIds.getFirst();
                if (child == null) child = goalIds.getFirst();
            }
            String next = towards != null ? towards : child;
            // A subject whose root is its only unit (Italian in Bavaria): a learner who has chosen no focus reads the
            // overview root, which holds exactly the root's targets and stands for it, so the root is not offered and no
            // step leads there (pull request #356). The walk learns the unit without a focus.
            if (next == null && step == 0 && focusIds().isEmpty()
                    && !((Map<String, String>) ReflectionTestUtils.invokeMethod(trees, "parents")).containsKey(unit)
                    && ((Set<String>) ReflectionTestUtils.invokeMethod(trees, "descendants", unit)).stream()
                            .noneMatch(id -> Boolean.TRUE.equals(ReflectionTestUtils.invokeMethod(trees, "cluster", id)))) {
                return null;
            }
            assertThat(next).as("a step towards %s after %s", unit, trail).isNotNull();
            trail.add(next);
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", List.of(next)));
        }
        throw new AssertionError("no navigation offers " + unit + " after " + trail);
    }

    /** Rule 3 on the learner's catalog: the emptied cluster is no unit, its tasks are atoms of the unit they moved into. */
    @Test
    void theTasksOfAnEmptiedClusterBelongToTheUnitOfWhatTheyExamine() throws Exception {
        createLearner(englishInHesse(), false);
        Object projection = projection();
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
        TaskUnitPlacement.Result placement = placements.get("catalog-units:" + ENGLISH);
        assertThat(placement.emptiedSections()).containsEntry(EXERCISES_Q1, ENGLISH_ROOT);
        assertThat(placement.moves()).filteredOn(move -> EXERCISES_Q1.equals(move.section()))
                .extracting(TaskUnitPlacement.Placement::taskId, TaskUnitPlacement.Placement::unit)
                .containsExactlyElementsOf(EXERCISES_Q1_TASKS.stream().map(task -> org.assertj.core.groups.Tuple.tuple(task, EXERCISES_Q1_UNIT)).toList());
        Object declared = invoke(projection, "declaredUnits");
        Object emptied = ReflectionTestUtils.invokeMethod(declared, "focus", EXERCISES_Q1);
        assertThat(emptied).as("the emptied cluster is no unit").isNull();
        Object unit = ReflectionTestUtils.invokeMethod(declared, "focus", EXERCISES_Q1_UNIT);
        Set<String> atoms = invoke(unit, "atoms");
        assertThat(atoms).containsAll(EXERCISES_Q1_TASKS);
        assertThat(select(EXERCISES_Q1)).as("a new complete selection of the emptied cluster").isEmpty();
        assertThat(select(EXERCISES_Q1_UNIT)).containsExactlyInAnyOrderElementsOf(atoms);
        // Without the task rule (the authored tree, step 1) the cluster is a unit holding its tasks.
        rule(false);
        assertThat(select(EXERCISES_Q1)).containsExactlyInAnyOrderElementsOf(EXERCISES_Q1_TASKS);
        assertThat(select(EXERCISES_Q1_UNIT)).doesNotContainAnyElementsOf(EXERCISES_Q1_TASKS);
    }

    /**
     * Decision R1 on a catalog: a focus stored on the cluster before the rule emptied it reads for the frontier and the
     * coach as the cluster above that holds a goal (here the subject root); no read deletes or rewrites it, and a backup
     * holds it as stored. A new focus on it meets the check for a focus without targets, as on an emptied view section.
     */
    @Test
    void aStoredFocusOnAnEmptiedClusterReadsAsTheClusterAboveAndStaysStored() throws Exception {
        createLearner(englishInHesse(), false);
        learnerService.setPlannedGoals(learnerId, Set.of(ENGLISH_ROOT));
        newChat();
        List<String> rootFrontier = frontierIds(context());
        assertThat(rootFrontier).isNotEmpty();

        createLearner(englishInHesse(), false);
        rule(false);
        learnerService.setPlannedGoals(learnerId, Set.of(EXERCISES_Q1));
        learnerService.getLearnerState(learnerId);
        rule(true);
        long revision = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        learnerService.getLearnerState(learnerId);
        assertThat(focusIds()).containsExactly(EXERCISES_Q1);
        assertThat(learners.findById(learnerId).orElseThrow().getCoachStateRevision()).isEqualTo(revision);
        newChat();
        assertThat(frontierIds(context())).isEqualTo(rootFrontier);
        assertThat(focusIds()).containsExactly(EXERCISES_Q1);
        var backup = learnerService.exportLearner(learnerId);
        assertThat(backup.data().plannedGoals()).containsExactly(EXERCISES_Q1);
        learnerService.importLearner(learnerId, backup);
        assertThat(focusIds()).containsExactly(EXERCISES_Q1);
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> learnerService.setPlannedGoals(learnerId, Set.of(EXERCISES_Q1)))
                .isInstanceOf(ResponseStatusException.class);
        assertThat(focusIds()).containsExactly(EXERCISES_Q1);
    }

    /**
     * Decision R1 on a catalog: a plan block captured on the cluster before the rule emptied it keeps its tasks through the
     * rule for goals a regrouping moved, in the plan's detail, in the check of continuation and handoff, and after a
     * backup restore; a new selection of the unit takes the moved tasks.
     */
    @Test
    void aPlanBlockOnAnEmptiedClusterKeepsItsCapturedTasks() throws Exception {
        createLearner(englishInHesse(), false);
        rule(false);
        List<String> capturedExercises = select(EXERCISES_Q1);
        List<String> capturedUnit = select(EXERCISES_Q1_UNIT);
        assertThat(capturedExercises).containsExactlyInAnyOrderElementsOf(EXERCISES_Q1_TASKS);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        var captured = learningPlans.upsert(learnerId, ENGLISH, new LearnerLearningPlanApi.UpsertRequest(0L, "Q1", List.of(
                block("unit", EXERCISES_Q1_UNIT, monday, capturedUnit),
                block("exercises", EXERCISES_Q1, monday.plusWeeks(1), capturedExercises))), today);

        rule(true);
        var read = learningPlans.getPlan(learnerId, ENGLISH, today);
        assertThat(read.stale()).as("plan detail").isFalse();
        assertThat(atomic(read)).isEqualTo(atomic(captured));
        var stored = storedBlocks();
        assertThat(stored.get(1).focusGoalIds()).containsExactly(EXERCISES_Q1);
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, ENGLISH, stored))
                .as("the stored blocks as continuation and handoff read them").isTrue();
        var backup = learnerService.exportLearner(learnerId);
        learnerService.importLearner(learnerId, backup);
        var restored = learningPlans.getPlan(learnerId, ENGLISH, today);
        assertThat(restored.stale()).as("restored plan").isFalse();
        assertThat(atomic(restored)).isEqualTo(atomic(captured));
        assertThat(select(EXERCISES_Q1)).isEmpty();
        assertThat(select(EXERCISES_Q1_UNIT)).containsAll(capturedUnit).containsAll(EXERCISES_Q1_TASKS);
    }

    /** A task the learner started in chat on the cluster before the rule moved it stays active and is completed in chat. */
    @Test
    void aMovedTaskInProgressStaysActive() throws Exception {
        String task = EXERCISES_Q1_TASKS.getFirst();
        createLearner(englishInHesse(), false);
        credit(Set.of(task));
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAndFlush(new Mastery(learner, ENGLISH_OPENING, 1.0));
        rule(false);
        learnerService.setPlannedGoals(learnerId, Set.of(EXERCISES_Q1));
        newChat();
        assertThat(activeId(activate(context(), task))).isEqualTo(task);

        rule(true);
        newChat();
        JsonNode after = context();
        assertThat(activeId(after)).isEqualTo(task);
        assertThat(focusIds()).containsExactly(EXERCISES_Q1);
        complete(after);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).anySatisfy(mastery -> {
            assertThat(mastery.getGoalKey()).isEqualTo(task);
            assertThat(mastery.getValue()).isEqualTo(1.0);
        });
    }

    /**
     * Decision R3 on a catalog: a direct assessment of a task of the cluster, started in the Cockpit before the rule,
     * keeps its attempt when the rule moves the task into the unit of what it examines, and the coach completes it. The
     * only completion option offered without a view is the Personal Curriculum, whose scope the rule does not change.
     */
    @Test
    void anAssessmentInProgressKeepsItsAttemptWhenTheRuleMovesItsTask() throws Exception {
        String task = EXERCISES_Q1_TASKS.getFirst();
        createLearner(englishInHesse(), false);
        Learner stored = learners.findById(learnerId).orElseThrow();
        stored.setFollowLearningPlans(false);
        stored.setUseAssessmentShortcuts(false);
        learners.saveAndFlush(stored);
        rule(false);
        learnerService.setPlannedGoals(learnerId, Set.of(EXERCISES_Q1));
        var offered = learnerService.getLearnerState(learnerId).levelCompletion();
        assertThat(offered.profileOptions()).extracting(LevelCompletionResponse.ProfileOption::profileId)
                .containsExactly("automatic:personal-curriculum");
        assertThat(offered.profileOptions().getFirst().assessments()).anySatisfy(assessment -> {
            assertThat(assessment.goalId()).isEqualTo(task);
            assertThat(assessment.startAvailable()).isTrue();
        });
        long version = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start",
                new CompletionAssessmentStart("automatic:personal-curriculum", task, version))).learningSessionId();
        authenticate();
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
        assertThat(activeId(context())).isEqualTo(task);

        rule(true);
        learnerService.getLearnerState(learnerId);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).as("after a Cockpit read").isEqualTo(task);
        JsonNode context = context();
        assertThat(activeId(context)).isEqualTo(task);
        complete(context);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).anySatisfy(mastery -> {
            assertThat(mastery.getGoalKey()).isEqualTo(task);
            assertThat(mastery.getValue()).isEqualTo(1.0);
        });
    }

    private static Walk englishInHesse() {
        return new Walk("Englisch Hessen SekII", ENGLISH, "DE-HE", "SekII", ENGLISH_ROOT, ENGLISH_OPENING);
    }

    /** Switches the task rule on the service behind its proxy with the test-only flag for the authored trees. */
    private void rule(boolean enabled) {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        ReflectionTestUtils.setField(target, "authoredTreesForTests", !enabled);
    }

    private List<String> select(String focus) {
        return learnerService.resolveLearningPlanGoalIds(learnerId, ENGLISH, List.of(focus));
    }

    private static LearnerLearningPlanApi.Block block(String id, String focus, LocalDate start, List<String> goals) {
        return new LearnerLearningPlanApi.Block(id, "learning", focus, id, start, start.plusDays(6), null, goals, List.of(focus), true);
    }

    private static List<Set<String>> atomic(LearnerLearningPlanApi.PlanDetail plan) {
        return plan.blocks().stream().map(block -> (Set<String>) new LinkedHashSet<>(block.atomicGoalIds())).toList();
    }

    private List<LearnerLearningPlanApi.Block> storedBlocks() throws Exception {
        var plan = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, ENGLISH).orElseThrow();
        return List.of(mapper.readValue(plan.getBlocksJson(), LearnerLearningPlanApi.Block[].class));
    }

    /** Why the unit's goals are not offered, written to build/catalog-walk for a failing run. */
    private void diagnose(Walk walk, boolean autoPilot, Set<String> placed, JsonNode context) throws Exception {
        Object projection = projection();
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> targets = invoke(projection, "targetGoalIds");
        Set<String> passed = new HashSet<>();
        masteries.findByLearner_SkillpilotId(learnerId).forEach(m -> { if (m.getValue() >= 1.0) passed.add(m.getGoalKey()); });
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("context", context);
        report.put("navigation", read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()));
        report.put("richFrontier", learnerService.getRichFrontier(learnerId).stream().map(goal -> goal.id() + " " + goal.reason()).toList());
        for (String id : placed) {
            LearningGoal goal = structural.get(id);
            List<String> open = new ArrayList<>();
            for (String required : goal == null || goal.getRequires() == null ? List.<String>of() : goal.getRequires()) {
                for (String atom : atoms(required, structural)) if (!passed.contains(atom)) open.add(atom + (placed.contains(atom) ? " (unit)" : ""));
            }
            report.put(id, Map.of("title", String.valueOf(goal == null ? null : goal.getTitle()), "target", targets.contains(id),
                    "passed", passed.contains(id), "openRequirements", open, "tags", String.valueOf(goal == null ? null : goal.getTags())));
        }
        java.nio.file.Path directory = java.nio.file.Files.createDirectories(java.nio.file.Path.of("build/catalog-walk"));
        mapper.writerWithDefaultPrettyPrinter().writeValue(directory.resolve(walk.name().replaceAll("[^A-Za-z0-9]+", "-")
                + "-" + autoPilot + ".json").toFile(), report);
    }

    @SuppressWarnings("unchecked")
    private Set<String> waivers() {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learnerService);
        Object facts = ReflectionTestUtils.invokeMethod(target, "richFrontierFacts", learner, projection());
        Set<String> waived = (Set<String>) ReflectionTestUtils.invokeMethod(facts, "automaticWaivers");
        assertThat(waived).as("automatic completion is available").isNotNull();
        return waived;
    }

    private static boolean isDeck(LearningGoal goal) {
        return goal != null && ((goal.getExtendedData() != null && goal.getExtendedData().get("vocabularySource") instanceof String)
                || (goal.getTags() != null && goal.getTags().stream().anyMatch(tag -> tag != null
                        && (tag.startsWith("srs-deck") || "memorization".equals(tag)))));
    }

    /**
     * Prior knowledge of a learner who arrives at the unit in order: every goal the unit's goals require outside the unit,
     * directly or transitively (a requirement on a cluster counting for its atoms), is passed, and nothing else.
     */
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
        Object target = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(), learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private void createLearner(Walk walk, boolean autoPilot) throws Exception {
        learnerId = "catalog-walk-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(Map.of("selected", true, "filterId", walk.jurisdiction(), "stage", walk.stage())));
        config.put(walk.subject(), new LinkedHashMap<>(Map.of("selected", true)));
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
            assertThat(frontierIds(context)).contains(goalId);
            write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, context, Map.of("goalId", goalId));
            context = context();
        }
        assertThat(activeId(context)).isEqualTo(goalId);
        return context;
    }

    /** Passes the active goal in chat; a task through its released evaluation with full points, as a coach grades it. */
    private void complete(JsonNode context) throws Exception {
        String goal = activeId(context);
        Map<String, LearningGoal> structural = invoke(projection(), "structuralGoals");
        if (TaskUnitPlacement.kind(structural.get(goal)) != TaskUnitPlacement.Kind.ASSESSMENT) {
            write(ClaudeV1Contract.TOOL_SET_MASTERY, context, Map.of("goalId", goal));
            return;
        }
        JsonNode evaluation = read(ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION, Map.of("goalId", goal));
        write(ClaudeV1Contract.TOOL_SET_MASTERY, context, Map.of("goalId", goal,
                "evaluationCapability", evaluation.path("evaluationCapability").asText(),
                "earnedPoints", evaluation.path("scoring").path("maxPoints").asDouble()));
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

    private static List<String> learnable(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> !"memory".equals(entry.path("nodeKind").asText())).map(entry -> entry.path("id").asText()).toList();
    }

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }
}
