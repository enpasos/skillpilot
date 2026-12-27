package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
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
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Supplier;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * The rule of 3 December 2026 (a task belongs to the unit of what it examines) in coach chat on the real catalog. A
 * learner who focuses a unit in chat through the published navigation options learns its goals and then the tasks the
 * rule moved into it, which the coach's progress of the unit counts, with AutoPilot off and on: a Hessian Physics Q2
 * topic (Leistungskurs), a Berlin Mathematics Sek II unit, a merged Grundkurs and Leistungskurs learner (Hessian Mathematics) and a
 * Hessian Economics learner. The complete selection of the unit in a new learning plan includes the moved tasks. Nothing
 * stored breaks: a plan captured before the rule keeps its goals and can be edited, a stored focus on a section the rule
 * emptied reads as the nearest section above that still holds a goal (nothing is written), a moved task in progress stays
 * active, and the sections of the Hessian E.1 to E.3 cut select what they selected before.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:task-unit-placement;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
class ClaudeV1TaskUnitPlacementIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    private static final String HE_PHYSICS_VIEW = "de-he-gym-sekii-physics-gk";
    private static final String SCALING_CARD = "math_linalg_planar_scaling";
    private static final String VECTOR_TASK = "4f85d29a-bd52-5f21-8b57-55def4440e1b";
    /** "Übungen Q2" of the Hessian Physics Grundkurs (Sek II view): its tasks move into the Q2 topics, one closes Q2. */
    private static final String EXERCISES_Q2 = "he-physics-topic-9dd7c596-a751-523c-acba-916f73e900a5";
    /**
     * "Mechanische Wellen" (Q2): in the Leistungskurs both its tasks move into it. From the course rule of 5 December 2026
     * (a course offers a task only when everything it requires belongs to the course) until #428 (8 December 2026) the
     * Grundkurs offered neither: they required the Leistungskurs goals "Wellengleichung formulieren", "Phasensprünge bei
     * Reflexion" and "Wellenpakete", which none of their parts examines.
     */
    private static final String WAVES = "he-physics-topic-dc38c943-11f6-5f4f-945b-67e330814727";
    private static final String WAVES_TASK = "eecb0af8-a45a-51fc-8987-2acb6292ca7f";
    private static final String WAVE_APPLICATION_TASK = "ab2b9c0f-db98-5d20-adee-e46eafe037b4";
    /** "Harmonische Schwingungen" (Q2): in the Grundkurs the task OSCILLATION_TASK moves into it from EXERCISES_Q2. */
    private static final String OSCILLATIONS = "physics-q2-harmonic-oscillations";
    /** "Schwingungsanalyse und Energiebilanz", a task of EXERCISES_Q2 that the Grundkurs offers. */
    private static final String OSCILLATION_TASK = "1659e056-c7ac-553d-b4d6-467cc5688dd1";
    /** "Aufgaben zu Magnetfeldern und Induktion" under Q2: its one task moves into "Magnetisches Feld" (Q1), it is removed. */
    private static final String EMPTIED_Q2 = "physics-current-magnetic-fields-1969c687";
    private static final String EMPTIED_Q2_TASK = "e0932fef-9e1c-5c95-b00c-7589e76d0e83";
    /** Two task groups under Q1 that the rule empties: their tasks move into Q1 topics. */
    private static final String EMPTIED_Q1_MAGNET = "physics-current-magnetic-fields-0bd4a459";
    private static final String EMPTIED_Q1_MAGNET_TASK = "b4175564-4397-5c08-90ba-4f13231a75ec";
    private static final String EMPTIED_Q1_PATH = "existing-assessment-path-549a427d-f10a-5537-990e-6fdd7466848b";

    /** One walkthrough: the learner's scope and the unit (a section of the learner's tree) the rule moves tasks into. */
    record Walk(String name, String subject, String jurisdiction, String stage, String course, String node) {
        @Override
        public String toString() {
            return name;
        }
    }

    static Stream<Arguments> walks() {
        List<Walk> walks = List.of(
                new Walk("Hessian Physics Q2 Mechanische Wellen", PHYSICS, "DE-HE", "SekII", "LK", WAVES),
                new Walk("Berlin Mathematics Sek II vector operations", MATHEMATICS, "DE-BE", "SekII", "GK",
                        "shared-vector-operations-q2-6b3e75b2-fbfd-51c1-9e02-e9b9f7080d44-sekii-q2"),
                new Walk("Hessian Mathematics Sek II GK+LK E.5", MATHEMATICS, "DE-HE", "SekII", "GK+LK", "he-upper-0-e-5"),
                new Walk("Hessian Economics", ECONOMICS, "DE-HE", "CrossStage", "GK",
                        "explicit-he-gk-8-78e1c6b3-06c1-54b6-ae94-a61ab598bf4a"));
        String only = System.getenv().getOrDefault("SKILLPILOT_TASK_WALK_ONLY", ".*");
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
    @Autowired ObjectMapper mapper;
    @Autowired com.skillpilot.backend.repository.LearnerLearningPlanRepository planRepository;
    @Autowired TransactionTemplate transactions;
    private String learnerId;
    private String session;
    private Map<String, LearningGoal> structural;
    private Boolean pilotBefore;

    @AfterEach
    void restore() {
        SecurityContextHolder.clearContext();
        rule(true);
        if (pilotBefore != null) {
            Object target = AopTestUtils.getUltimateTargetObject(learnerService);
            ReflectionTestUtils.setField(target, "unitAssessmentPilotEnabled", pilotBefore);
            pilotBefore = null;
        }
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("walks")
    void aFocusedUnitOffersItsGoalsAndThenTheTasksThatMovedIntoIt(Walk walk, boolean autoPilot) throws Exception {
        createLearner(walk.subject(), walk.jurisdiction(), walk.stage(), walk.course(), autoPilot);
        Object projection = projection();
        Map<String, TaskUnitPlacement.Result> placements = invoke(projection, "taskPlacements");
        String viewId = placements.entrySet().stream()
                .filter(entry -> entry.getValue().moves().stream().anyMatch(move -> walk.node().equals(move.unit())))
                .map(Map.Entry::getKey).findFirst().orElseThrow(() -> new AssertionError("no task moves into " + walk.node()));
        TaskUnitPlacement.Result result = placements.get(viewId);
        List<String> directMoves = result.moves().stream().filter(move -> walk.node().equals(move.unit()))
                .map(TaskUnitPlacement.Placement::taskId).toList();
        // In the learner's tree the moved tasks are the unit's last children, in their order.
        List<String> children = childGoalIds(result.view(), walk.node());
        assertThat(children.subList(children.size() - directMoves.size(), children.size())).isEqualTo(directMoves);

        // The complete selection of the unit in a new learning plan includes them.
        String focus = "composition:" + viewId + ":structure:" + walk.node();
        Set<String> selection = new LinkedHashSet<>(learnerService.resolveLearningPlanGoalIds(learnerId, walk.subject(), List.of(focus)));
        // The coach counts the entire focused subtree, including tasks moved to a child section.
        List<String> moved = result.moves().stream()
                .filter(move -> chain(result.view(), move.unit()).contains(walk.node()))
                .map(TaskUnitPlacement.Placement::taskId).toList();
        if (WAVES.equals(walk.node())) {
            assertThat(directMoves).containsExactly(WAVES_TASK, WAVE_APPLICATION_TASK);
            assertThat(moved).containsExactlyInAnyOrder(WAVES_TASK, WAVE_APPLICATION_TASK);
        }
        assertThat(selection).as("complete selection of %s", walk.node()).containsAll(moved);

        structural = invoke(projection, "structuralGoals");
        Set<String> understanding = new LinkedHashSet<>();
        for (String goal : selection) {
            var kind = TaskUnitPlacement.kind(structural.get(goal));
            if (kind == TaskUnitPlacement.Kind.ORDINARY || kind == TaskUnitPlacement.Kind.ORIENTATION) understanding.add(goal);
        }
        Set<String> work = new LinkedHashSet<>(understanding);
        work.addAll(moved);
        credit(selection);
        newChat();

        // Review finding 15 (decision R7) and its fix: the published navigation options offer the child units of the
        // focus, so the coach reaches each of the four units in chat through set_skillpilot_focus alone, with no focus
        // written as the Cockpit's focus picker writes it.
        boolean navigated = descend(chain(result.view(), walk.node()));
        assertThat(navigated).as("chat navigation reaches %s", walk.node()).isTrue();
        assertThat(focusIds()).containsExactly(focus);
        // The coach's progress of the focused unit counts the tasks that moved into it.
        int withRule = context().path("progress").path("totalGoals").asInt();
        rule(false);
        int withoutRule = context().path("progress").path("totalGoals").asInt();
        rule(true);
        assertThat(withRule - withoutRule).as("goals of %s in the coach's progress", walk.node()).isEqualTo(moved.size());

        List<String> learned = new ArrayList<>();
        Set<String> offeredTasks = new LinkedHashSet<>();
        Set<String> practised = new LinkedHashSet<>();
        for (int step = 0; step < work.size() + 6 && !learned.containsAll(work); step++) {
            JsonNode context = context();
            if (autoPilot && activeId(context).isBlank()) {
                var practice = ClaudeV1PublishedActions.practiseDueCards(mapper, this::call, context);
                if (practice.reviewed().contains(SCALING_CARD)) {
                    assertThat(frontierIds(context)).contains(VECTOR_TASK);
                    assertThat(autoPilotChoices(context)).isEmpty();
                    assertThat(autoPilotChoices(practice.context())).containsExactly(VECTOR_TASK);
                }
                practised.addAll(practice.reviewed());
                context = practice.context();
            }
            String active = activeId(context);
            List<String> frontier = frontierIds(context);
            // A moved task is offered only when what it examines is passed.
            for (String task : moved) {
                if (!frontier.contains(task) && !task.equals(active)) continue;
                offeredTasks.add(task);
                Set<String> examined = new LinkedHashSet<>(directAtoms(task, structural));
                examined.retainAll(understanding);
                assertThat(learned).as("%s offered after what it examines", task).containsAll(examined);
            }
            List<String> open = frontier.stream().filter(work::contains).filter(goal -> !learned.contains(goal)).toList();
            List<String> goals = open.stream().filter(understanding::contains).toList();
            String goal = autoPilot ? autoPilotGoal(context)
                    : work.contains(active) && !learned.contains(active) ? active
                    : !goals.isEmpty() ? goals.getFirst() : open.isEmpty() ? null : open.getFirst();
            assertThat(goal).as("step %d of %s offers a goal of the unit (frontier %s, active %s)", step, walk, frontier, active)
                    .isNotNull();
            complete(activate(context, goal));
            learned.add(goal);
        }
        System.out.println("TaskUnitWalk: " + walk.name() + ", AutoPilot " + autoPilot + ", focused through navigation "
                + navigated + ", progress total " + withoutRule + " -> " + withRule + ": unit " + understanding.size()
                + " goals and " + moved.size() + " moved tasks, learned " + learned.stream().map(id -> moved.contains(id) ? "T:" + id.substring(0, 8)
                : id.substring(0, 8)).toList());
        assertThat(learned).as("learned in %s", walk).containsAll(work);
        assertThat(offeredTasks).containsExactlyInAnyOrderElementsOf(moved);
        // A moved task closes its own unit. AutoPilot completes a child section, its tasks included, before the next one.
        for (var move : result.moves()) {
            if (!moved.contains(move.taskId())) continue;
            List<String> unitGoals = new ArrayList<>(learnerService.resolveLearningPlanGoalIds(learnerId, walk.subject(),
                    List.of("composition:" + viewId + ":structure:" + move.unit())));
            unitGoals.retainAll(understanding);
            int first = unitGoals.stream().mapToInt(learned::indexOf).min().orElseThrow();
            int last = unitGoals.stream().mapToInt(learned::indexOf).max().orElseThrow();
            assertThat(learned.indexOf(move.taskId())).as("%s after the goals of its unit in %s", move.taskId(), learned)
                    .isGreaterThan(last);
            if (autoPilot) {
                assertThat(learned.subList(first, last + 1)).as("the unit of %s in one go", move.taskId())
                        .filteredOn(understanding::contains).containsExactlyInAnyOrderElementsOf(unitGoals);
            }
        }
        if (autoPilot && "DE-BE".equals(walk.jurisdiction())) assertThat(practised).contains(SCALING_CARD);
        assertThat(focusIds()).containsExactly(focus);
    }

    @Test
    void aPlanCapturedBeforeTheRuleKeepsItsGoalsAndANewSelectionTakesTheMovedTasks() throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false);
        String exercises = section(EXERCISES_Q2);
        String oscillations = section(OSCILLATIONS);
        String emptied = section(EMPTIED_Q2);
        rule(false);
        List<String> capturedExercises = select(exercises);
        List<String> capturedOscillations = select(oscillations);
        List<String> capturedEmptied = select(emptied);
        assertThat(capturedExercises).contains(OSCILLATION_TASK);
        assertThat(capturedOscillations).doesNotContain(OSCILLATION_TASK);
        assertThat(capturedEmptied).isNotEmpty();
        Map<String, List<String>> e1Before = new LinkedHashMap<>();
        for (String node : List.of("physics-e1-motion", "physics-e2-newton-and-conservation",
                "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49")) e1Before.put(node, select(section(node)));
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        var captured = learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("oscillations", oscillations, monday, capturedOscillations),
                block("exercises", exercises, monday.plusWeeks(1), capturedExercises),
                block("emptied", emptied, monday.plusWeeks(2), capturedEmptied))), today);

        rule(true);
        // The stored plan reads with every goal it captured, in the blocks that captured them.
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(atomic(read)).isEqualTo(atomic(captured));
        assertThat(atomic(read).get(1)).containsExactlyInAnyOrderElementsOf(capturedExercises);
        // Editing it with what it holds works, and the goals stay.
        var edited = learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Q2",
                read.blocks()), today);
        assertThat(atomic(edited)).isEqualTo(atomic(captured));
        // A new selection of the unit takes the tasks that moved into it; the task group keeps its closing task only.
        List<String> newOscillations = select(oscillations);
        assertThat(newOscillations).containsAll(capturedOscillations).contains(OSCILLATION_TASK);
        assertThat(select(exercises)).doesNotContain(OSCILLATION_TASK).isNotEmpty();
        var renewed = learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(edited.revision(), "Q2",
                List.of(block("oscillations", oscillations, monday, newOscillations))), today);
        assertThat(atomic(renewed).getFirst()).containsExactlyInAnyOrderElementsOf(newOscillations);
        // The reviewed cut of E.1 to E.3 selects what it selected before.
        e1Before.forEach((node, goals) -> assertThat(select(section(node))).as(node).containsExactlyInAnyOrderElementsOf(goals));
    }

    @Test
    void aStoredFocusOnAnEmptiedSectionReadsForTheFrontierAsTheNearestSectionAboveThatHoldsAGoal() throws Exception {
        // A learner focused on Q2 itself, for comparison; both have passed everything outside Q2 except what builds on it.
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false);
        Set<String> q2 = new LinkedHashSet<>(select(section("physics-q2")));
        credit(q2);
        learnerService.setPlannedGoals(learnerId, Set.of(section("physics-q2")));
        newChat();
        List<String> q2Frontier = frontierIds(context());
        String q2Learner = learnerId;
        assertThat(q2Frontier).isNotEmpty();

        // A learner whose focus on the section was stored before the rule emptied it.
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false);
        credit(q2);
        rule(false);
        learnerService.setPlannedGoals(learnerId, Set.of(section(EMPTIED_Q2)));
        rule(true);
        newChat();
        assertThat(frontierIds(context())).isEqualTo(q2Frontier);
        // Nothing is written: the stored focus stays the section's own id.
        assertThat(focusIds()).containsExactly(section(EMPTIED_Q2));
        assertThat(q2Learner).isNotEqualTo(learnerId);
        // A plan block naming the section is not reinterpreted (decision R1): it keeps its captured goals through the
        // rule for goals a regrouping moved (reviewFinding2 below).
    }

    @Test
    void aMovedTaskInProgressStaysActive() throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false);
        rule(false);
        // Everything the task needs is passed; the learner focuses the task group and starts the task there.
        structural = invoke(projection(), "structuralGoals");
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(prerequisites(OSCILLATION_TASK, structural).stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        learnerService.setPlannedGoals(learnerId, Set.of(section(EXERCISES_Q2)));
        newChat();
        JsonNode before = activate(context(), OSCILLATION_TASK);
        assertThat(activeId(before)).isEqualTo(OSCILLATION_TASK);

        rule(true);
        newChat();
        JsonNode after = context();
        assertThat(activeId(after)).isEqualTo(OSCILLATION_TASK);
        assertThat(focusIds()).containsExactly(section(EXERCISES_Q2));
        complete(after);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).anySatisfy(mastery -> {
            assertThat(mastery.getGoalKey()).isEqualTo(OSCILLATION_TASK);
            assertThat(mastery.getValue()).isEqualTo(1.0);
        });
    }

    // Findings of the independent review of 3 December 2026, each first run against the commit under review (0992d97662).

    /** Finding 1 (decision R1): no read deletes or rewrites a stored focus on an emptied section; a backup holds it as stored. */
    @Test
    void reviewFinding1_aStoredFocusOnAnEmptiedSectionStaysStoredThroughACockpitReadAnExportAndAnImport() throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false);
        rule(false);
        learnerService.setPlannedGoals(learnerId, Set.of(section(EMPTIED_Q2)));
        learnerService.getLearnerState(learnerId);
        rule(true);
        long revision = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        learnerService.getLearnerState(learnerId);
        assertThat(focusIds()).containsExactly(section(EMPTIED_Q2));
        assertThat(learners.findById(learnerId).orElseThrow().getCoachStateRevision()).isEqualTo(revision);
        var backup = learnerService.exportLearner(learnerId);
        assertThat(backup.data().plannedGoals()).containsExactly(section(EMPTIED_Q2));
        learnerService.importLearner(learnerId, backup);
        assertThat(focusIds()).containsExactly(section(EMPTIED_Q2));
    }

    static Stream<Arguments> emptiedBlocks() {
        return Stream.of(
                Arguments.of("GK", HE_PHYSICS_VIEW, EMPTIED_Q2, 1),
                // Q1 LK keeps the field-vector task near the angle preparation. The other 26 move.
                Arguments.of("LK", "de-he-gym-sekii-physics-lk", PRACTICE_Q1, 27),
                Arguments.of("LK", "de-he-gym-sekii-physics-lk", EMPTIED_Q2, 1),
                Arguments.of("GK", HE_PHYSICS_VIEW, PRACTICE_Q1, 15));
    }

    /**
     * Finding 2 (decision R1): a plan block that names an emptied section keeps its captured task through the existing
     * rule for goals a regrouping moved, alike in the plan's detail, in the check the continuation and the handoff read
     * on the stored blocks, and after a backup restore. Also for an LK section that retains one task.
     */
    @ParameterizedTest(name = "{1} {2}")
    @MethodSource("emptiedBlocks")
    void reviewFinding2_aPlanBlockOnAnEmptiedSectionKeepsItsCapturedTaskInDetailContinuationAndRestore(
            String course, String view, String node, int tasks) throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", course, false);
        String emptied = section(view, node);
        String waves = section(view, WAVES);
        rule(false);
        List<String> capturedEmptied = select(emptied);
        assertThat(capturedEmptied).hasSize(tasks);
        if (tasks == 1) assertThat(capturedEmptied).containsExactly(EMPTIED_Q2_TASK);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        var captured = learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("waves", waves, monday, select(waves)),
                block("emptied", emptied, monday.plusWeeks(1), capturedEmptied))), today);

        rule(true);
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).as("plan detail").isFalse();
        assertThat(atomic(read)).isEqualTo(atomic(captured));
        var stored = storedBlocks();
        assertThat(stored.get(1).focusGoalIds()).containsExactly(emptied);
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, stored))
                .as("the stored blocks as continuation and handoff read them").isTrue();
        var backup = learnerService.exportLearner(learnerId);
        learnerService.importLearner(learnerId, backup);
        var restored = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(restored.stale()).as("restored plan").isFalse();
        assertThat(atomic(restored)).isEqualTo(atomic(captured));
        assertThat(planRepository.findByLearner_SkillpilotIdOrderByLandscapeIdAsc(learnerId)).singleElement()
                .satisfies(plan -> assertThat(plan.getCurriculumId()).isEqualTo(ROOT));
        if (PRACTICE_Q1.equals(node)) {
            assertCurrentPracticeSelection(course, capturedEmptied, select(emptied));
        } else {
            assertThat(select(emptied)).as("a new complete selection of the emptied section").isEmpty();
        }
    }

    /**
     * Finding 7 (decision R1, AGENTS.md §10.2): a stored section is compared as stored. A label-only save keeps it, and a
     * block that names another emptied section with the same goals is a new selection that cannot take them along.
     */
    @Test
    void reviewFinding7_aBlockKeepsItsSectionOnALabelOnlySaveAndCannotHandItsCapturedTaskToAnotherSection() throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false);
        String first = section(EMPTIED_Q1_MAGNET);
        String second = section(EMPTIED_Q1_PATH);
        rule(false);
        List<String> capturedFirst = select(first);
        assertThat(capturedFirst).containsExactly(EMPTIED_Q1_MAGNET_TASK);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q1", List.of(
                block("magnet", first, monday, capturedFirst))), today);

        rule(true);
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        var relabelled = learningPlans.upsert(learnerId, PHYSICS,
                new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Q1 neu", read.blocks()), today);
        assertThat(storedBlocks().getFirst().focusGoalIds()).containsExactly(first);
        assertThat(atomic(relabelled).getFirst()).containsExactly(EMPTIED_Q1_MAGNET_TASK);
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> learningPlans.upsert(learnerId, PHYSICS,
                new LearnerLearningPlanApi.UpsertRequest(relabelled.revision(), "Q1 neu", List.of(
                        block("magnet", second, monday, capturedFirst))), today))
                .isInstanceOf(org.springframework.web.server.ResponseStatusException.class);
        assertThat(storedBlocks().getFirst().focusGoalIds()).containsExactly(first);
    }

    /** A review task of Q4 in the national Physics course that examines a goal of Q3. */
    private static final String SPECTRUM_TASK = "93cdaa49-88e8-5e26-8506-656366d9ce3c";
    private static final String NATIONAL_PHYSICS_GK = "composition:de-de-gym-sekii-physics-gk:structure:";

    @Test
    void aSpectrumTaskInProgressKeepsTheEarlierQ3Focus() throws Exception {
        createLearner(PHYSICS, "DE", "SekII", "GK", false);
        String task = SPECTRUM_TASK;
        String q3 = NATIONAL_PHYSICS_GK + "physics-q3";
        learnerService.setPlannedGoals(learnerId, Set.of(q3));
        structural = invoke(projection(), "structuralGoals");
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(prerequisites(task, structural).stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        // This review task could also be active without a direct-assessment workflow.
        learner.setFollowLearningPlans(false);
        learner.setActiveGoalId(task);
        learners.saveAndFlush(learner);
        newChat();
        assertThat(activeId(context())).isEqualTo(task);
        assertThat(focusIds()).containsExactly(q3);
    }

    @Test
    void aSpectrumAttemptStartedInTheFormerQ3UnitSurvivesItsReturnToQ4() throws Exception {
        createLearner(PHYSICS, "DE", "SekII", "GK", false);
        Learner stored = learners.findById(learnerId).orElseThrow();
        stored.setFollowLearningPlans(false);
        stored.setUseAssessmentShortcuts(false);
        learners.saveAndFlush(stored);
        String q3 = NATIONAL_PHYSICS_GK + "physics-q3";
        String q4 = NATIONAL_PHYSICS_GK + "physics-q4-review";
        learnerService.setPlannedGoals(learnerId, Set.of(q4));
        learnerService.getLearnerState(learnerId);
        long version = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start",
                new com.skillpilot.backend.api.CompletionAssessmentStart("automatic:" + q4, SPECTRUM_TASK, version)))
                .learningSessionId();
        authenticate();
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
        assertThat(activeId(context())).isEqualTo(SPECTRUM_TASK);

        // Recreate the saved focus and profile of the former placement, with the original session and attempt.
        Learner owner = learners.findById(learnerId).orElseThrow();
        var workflow = (com.fasterxml.jackson.databind.node.ObjectNode) mapper.readTree(owner.getCompletionWorkflow());
        assertThat(workflow.required("profileId").asText()).isEqualTo("automatic:" + q4);
        JsonNode attempt = workflow.required("directAssessment");
        transactions.executeWithoutResult(status -> {
            Learner learner = learners.findById(learnerId).orElseThrow();
            plannedGoals.deleteByLearner_SkillpilotId(learnerId);
            plannedGoals.save(new PlannedGoal(learner, q3));
            learner.setCompletionWorkflow(workflow.put("profileId", "automatic:" + q3).toString());
        });

        learnerService.getLearnerState(learnerId);
        JsonNode resumed = context();
        assertThat(activeId(resumed)).isEqualTo(SPECTRUM_TASK);
        String persisted = learners.findById(learnerId).orElseThrow().getCompletionWorkflow();
        assertThat(mapper.readTree(persisted).required("directAssessment")).isEqualTo(attempt);
        assertThat(learnerService.getMastery(learnerId).getOrDefault(SPECTRUM_TASK, 0.0)).isZero();
        complete(resumed);
        assertThat(learnerService.getMastery(learnerId)).containsEntry(SPECTRUM_TASK, 1.0);
    }

    static Stream<Arguments> attempts() {
        return Stream.of(Arguments.of(EMPTIED_Q2, EMPTIED_Q2_TASK), Arguments.of(EXERCISES_Q2, OSCILLATION_TASK));
    }

    /**
     * Finding 3 (decision R3): a direct assessment started under the automatic completion of a task group keeps its
     * attempt when the rule empties the group or moves the task out of it, and the coach completes it.
     */
    @ParameterizedTest(name = "{0}")
    @MethodSource("attempts")
    void reviewFinding3_anAssessmentInProgressKeepsItsAttemptWhenTheRuleMovesItsTask(String group, String task) throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false);
        Learner stored = learners.findById(learnerId).orElseThrow();
        stored.setFollowLearningPlans(false);
        stored.setUseAssessmentShortcuts(false);
        learners.saveAndFlush(stored);
        rule(false);
        // As in the Cockpit: the learner focuses the section that holds the task and chooses its assessment there.
        learnerService.setPlannedGoals(learnerId, Set.of(section(group)));
        learnerService.getLearnerState(learnerId);
        long version = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start",
                new com.skillpilot.backend.api.CompletionAssessmentStart("automatic:" + section(group), task, version)))
                .learningSessionId();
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

    // Plan continuation after the rule (finding of 4 December 2026): a block whose only section the rule emptied still
    // holds its captured tasks, and its open, startable task is offered and started under the task's own focus, as the
    // rule for goals a regrouping moved requires (Product Owner, 24 and 25 November 2026), instead of the subject's first
    // goal. On the base 086884aed1 the plan offered the subject's first goal instead and activation dropped the task.

    /** New Q1 selections are empty in GK. In LK the direction angle must precede the field-vector task. */
    private static final String PRACTICE_Q1 = "physics-he-practice-physics-q1";
    /** "Prüfungsaufgabe: Radialfelder zeichnen und überlagern": a task a block on PRACTICE_Q1 captured, in both courses. */
    private static final String RADIAL_TASK = "908a7f3d-0e2e-56e3-b04e-bff50c899309";

    private static void assertCurrentPracticeSelection(String course, List<String> captured, List<String> current) {
        if ("LK".equals(course)) {
            String fieldVectors = "5307fc57-f913-5e44-893d-b9130f656cf5";
            assertThat(captured).contains(fieldVectors);
            assertThat(current).containsExactly(fieldVectors);
        } else {
            assertThat(course).isEqualTo("GK");
            assertThat(current).isEmpty();
        }
    }

    /** A block on PRACTICE_Q1 saved while the section held its tasks (before the rule), read with the rule. */
    private record HistoricBlock(String section, List<String> captured, LocalDate today) { }

    /** What a transition returned and what it stored: the active goal and the learner's focus. */
    private record Started(String activeGoalId, String focusGoalId, String persistedActiveGoalId, List<String> storedFocus) {
        static Started of(String goalId) {
            return new Started(goalId, goalId, goalId, List.of(goalId));
        }
    }

    static Stream<Arguments> historicBlocks() {
        return Stream.of("GK", "LK").flatMap(course -> Stream.of(false, true).flatMap(pilot -> Stream.of(false, true)
                .map(autoPilot -> Arguments.of(course, pilot, autoPilot))));
    }

    static Stream<Arguments> historicCourses() {
        return Stream.of("GK", "LK").flatMap(course -> Stream.of(false, true).map(pilot -> Arguments.of(course, pilot)));
    }

    /**
     * Plan view, Cockpit continuation, reconciliation, explicit continuation and the published coach path agree: the open
     * task of the block, startable under its own focus, is the plan's next goal and starts under that focus.
     */
    @ParameterizedTest(name = "{0}, unit pilot {1}, AutoPilot {2}")
    @MethodSource("historicBlocks")
    void planContinuation_aBlockOnAnEmptiedSectionContinuesWithItsOpenTaskUnderTheTasksOwnFocus(
            String course, boolean pilot, boolean autoPilot) throws Exception {
        HistoricBlock historic = historicBlock(course, pilot, autoPilot);
        pass(historic, Set.of(RADIAL_TASK), true);
        startableAndNotFirstInTheSubject(RADIAL_TASK);
        LocalDate today = historic.today();

        // The plan view names the task.
        var plan = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(plan.stale()).isFalse();
        assertThat(plan.canContinue()).isTrue();
        assertThat(plan.nextEligibleGoal()).isNotNull();
        assertThat(plan.nextEligibleGoal().goalId()).isEqualTo(RADIAL_TASK);

        // The Cockpit's continuation, the coach's explicit continuation and the automatic reconciliation (which starts a
        // goal only with AutoPilot on, issue #230) start it under its own focus. Each runs on the same stored state.
        assertThat(rolledBack(() -> transition(learningPlans.continuePlan(learnerId, plan.planId(),
                new LearnerLearningPlanApi.ContinueRequest(plan.revision(), today))))).isEqualTo(Started.of(RADIAL_TASK));
        assertThat(rolledBack(() -> transition(learningPlans.resumeExplicitly(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(today))))).isEqualTo(Started.of(RADIAL_TASK));
        assertThat(rolledBack(() -> transition(learningPlans.reconcile(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(today))))).isEqualTo(autoPilot ? Started.of(RADIAL_TASK)
                : new Started(null, null, null, List.of(historic.section())));

        // The published coach path: the context offers the task, the coach's writes accept it, and "weiter" starts it.
        newChat();
        JsonNode entry = context();
        assertThat(entry.path("learningPlanToday").path("resumeAvailable").asBoolean()).isTrue();
        if (!autoPilot) {
            assertThat(entry.path("learningPlanToday").path("guidance").path("state").asText()).isEqualTo("chooseGoal");
            assertThat(entry.path("frontier").path(0).path("id").asText()).isEqualTo(RADIAL_TASK);
            assertThat(entry.path("frontier").path(0).path("planProposal").asBoolean()).isTrue();
            json(published().callAndRollBack(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL,
                    Map.of("goalId", RADIAL_TASK, "expectedStateVersion", entry.path("stateVersion").asLong())));
        }
        JsonNode wouldResume = json(published().callAndRollBack(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN,
                Map.of("expectedStateVersion", entry.path("stateVersion").asLong())));
        assertThat(activeId(wouldResume.path("context"))).isEqualTo(RADIAL_TASK);
        JsonNode resumed = write(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, entry, Map.of());
        assertThat(activeId(resumed.path("context"))).isEqualTo(RADIAL_TASK);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(RADIAL_TASK);
        assertThat(focusIds()).containsExactly(RADIAL_TASK);
        assertThat(activeId(context())).isEqualTo(RADIAL_TASK);
    }

    /** The handoff after a passed goal (a real setMastery in chat) reads the block like the continuation. */
    @ParameterizedTest(name = "{0}, unit pilot {1}, AutoPilot {2}")
    @MethodSource("historicBlocks")
    void planContinuation_passingTheTaskOfABlockOnAnEmptiedSectionLeadsToItsNextOpenTask(
            String course, boolean pilot, boolean autoPilot) throws Exception {
        HistoricBlock historic = historicBlock(course, pilot, autoPilot);
        String second = independentGoalAfter(historic, RADIAL_TASK);
        pass(historic, Set.of(RADIAL_TASK, second), true);
        startableAndNotFirstInTheSubject(RADIAL_TASK);
        startableAndNotFirstInTheSubject(second);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, historic.today()).nextEligibleGoal().goalId()).isEqualTo(RADIAL_TASK);

        newChat();
        assertThat(activeId(write(ClaudeV1Contract.TOOL_RESUME_LEARNING_PLAN, context(), Map.of()).path("context")))
                .isEqualTo(RADIAL_TASK);
        complete(context());
        assertThat(learnerService.getMastery(learnerId)).containsEntry(RADIAL_TASK, 1.0);
        if (autoPilot) {
            // With AutoPilot on the backend hands over to the block's next task, under that task's own focus.
            assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(second);
            assertThat(focusIds()).containsExactly(second);
            assertThat(activeId(context())).isEqualTo(second);
        } else {
            // With AutoPilot off nothing starts by itself; the plan's next goal leads the learner's choices.
            assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isNull();
            assertThat(learningPlans.getPlan(learnerId, PHYSICS, historic.today()).nextEligibleGoal().goalId()).isEqualTo(second);
            JsonNode next = context();
            assertThat(next.path("frontier").path(0).path("id").asText()).isEqualTo(second);
            assertThat(next.path("frontier").path(0).path("planProposal").asBoolean()).isTrue();
        }
    }

    /** Activating the plan keeps the task of the block in progress, under its own focus. */
    @ParameterizedTest(name = "{0}, unit pilot {1}")
    @MethodSource("historicCourses")
    void planContinuation_activatingThePlanKeepsTheTaskOfABlockOnAnEmptiedSectionInProgress(String course, boolean pilot)
            throws Exception {
        HistoricBlock historic = historicBlock(course, pilot, false);
        pass(historic, Set.of(RADIAL_TASK), true);
        startableAndNotFirstInTheSubject(RADIAL_TASK);
        // The learner had started the task under the section before the rule; the Cockpit stored it so.
        Learner learner = learners.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(RADIAL_TASK);
        learners.saveAndFlush(learner);
        var plan = learningPlans.getPlan(learnerId, PHYSICS, historic.today());
        var activated = learningPlans.activatePlans(learnerId, new LearnerLearningPlanApi.ActivateRequest(historic.today(),
                List.of(new LearnerLearningPlanApi.ActivationPlan(PHYSICS, plan.revision(), plan.planLabel(), plan.blocks()))));
        assertThat(activated.activeGoalId()).isEqualTo(RADIAL_TASK);
        assertThat(activated.focusGoalId()).isEqualTo(RADIAL_TASK);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(RADIAL_TASK);
        assertThat(focusIds()).containsExactly(RADIAL_TASK);
        assertThat(atomic(activated.plans().getFirst())).isEqualTo(atomic(plan));
    }

    /**
     * Activation keeps the task in progress, not merely the task the schedule would choose: with two open, startable tasks
     * of the block the plan names the earlier one, and a later one stored as in progress stays in progress.
     */
    @ParameterizedTest(name = "{0}, unit pilot {1}")
    @MethodSource("historicCourses")
    void planContinuation_activatingThePlanKeepsALaterTaskInProgressAheadOfTheEarlierPlannedOne(String course, boolean pilot)
            throws Exception {
        HistoricBlock historic = historicBlock(course, pilot, false);
        String later = independentGoalAfter(historic, RADIAL_TASK);
        pass(historic, Set.of(RADIAL_TASK, later), true);
        startableAndNotFirstInTheSubject(RADIAL_TASK);
        startableAndNotFirstInTheSubject(later);
        var plan = learningPlans.getPlan(learnerId, PHYSICS, historic.today());
        // Precondition: ordinary scheduling chooses the earlier task, so only preservation can keep the later one.
        assertThat(plan.nextEligibleGoal().goalId()).isEqualTo(RADIAL_TASK);
        Learner learner = learners.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(later);
        learners.saveAndFlush(learner);
        var activated = learningPlans.activatePlans(learnerId, new LearnerLearningPlanApi.ActivateRequest(historic.today(),
                List.of(new LearnerLearningPlanApi.ActivationPlan(PHYSICS, plan.revision(), plan.planLabel(), plan.blocks()))));
        assertThat(activated.activeGoalId()).isEqualTo(later);
        assertThat(activated.focusGoalId()).isEqualTo(later);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(later);
        assertThat(focusIds()).containsExactly(later);
        assertThat(atomic(activated.plans().getFirst())).isEqualTo(atomic(plan));
    }

    /**
     * The committed state, read after the transition's own transaction: the Cockpit's continuation (AutoPilot off), the
     * automatic reconciliation (AutoPilot on) and the coach's choice of the plan's proposal (AutoPilot off) store the task
     * as the active goal and as the learner's only focus.
     */
    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"continuePlan", "reconcile", "set_skillpilot_active_goal"})
    void planContinuation_theCockpitPathsAndTheCoachChoiceCommitTheTaskUnderItsOwnFocus(String path) throws Exception {
        boolean autoPilot = "reconcile".equals(path);
        HistoricBlock historic = historicBlock("GK", false, autoPilot);
        pass(historic, Set.of(RADIAL_TASK), true);
        startableAndNotFirstInTheSubject(RADIAL_TASK);
        LocalDate today = historic.today();
        switch (path) {
            case "continuePlan" -> {
                var plan = learningPlans.getPlan(learnerId, PHYSICS, today);
                var continued = learningPlans.continuePlan(learnerId, plan.planId(),
                        new LearnerLearningPlanApi.ContinueRequest(plan.revision(), today));
                assertThat(continued.activeGoalId()).isEqualTo(RADIAL_TASK);
            }
            case "reconcile" -> assertThat(learningPlans.reconcile(learnerId,
                    new LearnerLearningPlanApi.ReconcileRequest(today)).activeGoalId()).isEqualTo(RADIAL_TASK);
            default -> {
                newChat();
                JsonNode entry = context();
                assertThat(entry.path("frontier").path(0).path("id").asText()).isEqualTo(RADIAL_TASK);
                write(ClaudeV1Contract.TOOL_SET_ACTIVE_GOAL, entry, Map.of("goalId", RADIAL_TASK));
            }
        }
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(RADIAL_TASK);
        assertThat(focusIds()).containsExactly(RADIAL_TASK);
    }

    /** Counter-test: a block whose section does not resolve makes the plan outdated; nothing is offered from it. */
    @Test
    void planContinuation_aBlockWhoseSectionDoesNotResolveStaysOutdated() throws Exception {
        HistoricBlock historic = historicBlock("GK", false, false);
        pass(historic, Set.of(RADIAL_TASK), true);
        String subjectFirst = startableAndNotFirstInTheSubject(RADIAL_TASK);
        String gone = section(HE_PHYSICS_VIEW, "no-such-section");
        var stored = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow();
        stored.setBlocksJson(stored.getBlocksJson().replace(historic.section(), gone));
        planRepository.saveAndFlush(stored);
        assertThat(learnerService.getLearningPlanFocusAtomicGoalIds(learnerId, PHYSICS, List.of(gone))).isNull();
        var plan = learningPlans.getPlan(learnerId, PHYSICS, historic.today());
        assertThat(plan.stale()).isTrue();
        assertThat(plan.nextEligibleGoal()).isNull();
        // Explicit continuation stays open and takes the subject's first goal, never the task of the outdated plan.
        assertThat(rolledBack(() -> transition(learningPlans.resumeExplicitly(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(historic.today()))))).isEqualTo(Started.of(subjectFirst));
    }

    /** Counter-test: a unit assignment continues as before. */
    @Test
    void planContinuation_aUnitAssignmentContinuesAsBefore() throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false, "G9");
        pilot(true);
        String unit = section(HE_PHYSICS_VIEW, "physics-e1-motion");
        var option = learnerService.getUnitAssignmentOptions(learnerId, PHYSICS).stream()
                .filter(candidate -> unit.equals(candidate.sectionGoalId())).findFirst().orElseThrow();
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "E.1", List.of(
                new LearnerLearningPlanApi.Block("unit", "learning", null, "E.1", today, today, null,
                        option.parts().stream().map(LearnerLearningPlanApi.UnitAssignmentPart::goalId).toList(),
                        List.of(unit), true, option.binding()))), today);
        learnerService.setPreferences(learnerId, null, null, true, null, true);
        var plan = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(plan.stale()).isFalse();
        assertThat(plan.nextEligibleGoal()).isNull();
        // The assignment publishes its parts for the learner to choose; continuation starts nothing.
        assertThat(rolledBack(() -> transition(learningPlans.resumeExplicitly(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(today))))).isEqualTo(new Started(null, null, null, List.of()));
    }

    /** Counter-test: a goal of a regular section that still holds it is judged under the section, as before. */
    @Test
    void planContinuation_aGoalOfARegularSectionIsStillJudgedUnderTheSection() throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false, "G9");
        String waves = section(WAVES);
        List<String> selection = select(waves);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                new LearnerLearningPlanApi.Block("waves", "learning", waves, WAVES, monday, monday, null, selection,
                        List.of(waves), true))), today);
        credit(new LinkedHashSet<>(selection));
        learnerService.setPreferences(learnerId, null, null, true, null, true);
        assertThat(learnerService.getLearningPlanFocusAtomicGoalIds(learnerId, PHYSICS, List.of(waves))).containsAll(selection);
        var plan = learningPlans.getPlan(learnerId, PHYSICS, today);
        String next = plan.nextEligibleGoal().goalId();
        assertThat(selection).contains(next);
        assertThat(atomicIds(learnerService.getUncompactedRichFrontierForFocus(learnerId, List.of(waves)))).contains(next);
        assertThat(rolledBack(() -> transition(learningPlans.resumeExplicitly(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(today))))).isEqualTo(new Started(next, waves, next, List.of(waves)));
    }

    /** Counter-test: a block with the emptied section and a regular section judged its moved task under its own focus already. */
    @Test
    void planContinuation_aBlockWithTheEmptiedAndARegularSectionContinuesAsBefore() throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", "GK", false, "G9");
        String practice = section(PRACTICE_Q1);
        String waves = section(WAVES);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        LinkedHashSet<String> captured = new LinkedHashSet<>();
        rule(false);
        try {
            captured.addAll(select(practice));
            captured.addAll(select(waves));
            learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q1 und Q2", List.of(
                    new LearnerLearningPlanApi.Block("both", "learning", practice, "Q1 und Q2", monday, monday, null,
                            List.copyOf(captured), List.of(practice, waves), true))), today);
        } finally {
            rule(true);
        }
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks().getFirst().atomicGoalIds()).containsExactlyInAnyOrderElementsOf(captured);
        pass(new HistoricBlock(practice, read.blocks().getFirst().atomicGoalIds(), today), Set.of(RADIAL_TASK), true);
        startableAndNotFirstInTheSubject(RADIAL_TASK);
        assertThat(learnerService.getLearningPlanFocusAtomicGoalIds(learnerId, PHYSICS, List.of(practice, waves)))
                .isNotEmpty().doesNotContain(RADIAL_TASK);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).nextEligibleGoal().goalId()).isEqualTo(RADIAL_TASK);
        assertThat(rolledBack(() -> transition(learningPlans.resumeExplicitly(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(today))))).isEqualTo(Started.of(RADIAL_TASK));
    }

    /** A stored task with open prerequisites resumes at its first eligible preparation, even
     * when another preparation comes first in the subject. The task itself stays closed. */
    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"GK", "LK"})
    void planContinuation_measured_aBlockOnAnEmptiedSectionWhoseTaskIsNotYetStartable(String course) throws Exception {
        HistoricBlock historic = historicBlock(course, false, false);
        pass(historic, Set.of(RADIAL_TASK), false);
        List<String> taskFrontier = atomicIds(learnerService.getUncompactedRichFrontierForFocus(learnerId, List.of(RADIAL_TASK)));
        var available = learnerService.getPersonalCurriculumSubjectFrontier(learnerId, PHYSICS).stream()
                .filter(entry -> "atomic".equals(entry.type()) && !entry.voluntaryStudy()).map(FrontierGoal::id)
                .toList();
        String lower = "65365dce-f33f-49d8-9516-42f75883aa86";
        String upper = "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2";
        var prerequisites = topology().transitivePrerequisites(RADIAL_TASK);
        assertThat(prerequisites).contains(lower).doesNotContain(upper);
        assertThat(available.stream().filter(prerequisites::contains).findFirst()).contains(lower);
        var plan = learningPlans.getPlan(learnerId, PHYSICS, historic.today());
        Started resumed = rolledBack(() -> transition(learningPlans.resumeExplicitly(learnerId,
                new LearnerLearningPlanApi.ReconcileRequest(historic.today()))));
        assertThat(taskFrontier).doesNotContain(RADIAL_TASK);
        assertThat(plan.nextEligibleGoal().goalId()).isEqualTo(lower);
        assertThat(resumed).isEqualTo(Started.of(lower));
    }

    /**
     * Saves a block on PRACTICE_Q1 with the authored tree, as before the rule, and the section as the learner's focus, as
     * the focus picker of that time wrote it; then reads it with the rule.
     */
    private HistoricBlock historicBlock(String course, boolean pilot, boolean autoPilot) throws Exception {
        createLearner(PHYSICS, "DE-HE", "SekII", course, autoPilot, "G9");
        pilot(pilot);
        String section = section("de-he-gym-sekii-physics-" + course.toLowerCase(Locale.ROOT), PRACTICE_Q1);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        List<String> captured;
        rule(false);
        try {
            captured = select(section);
            learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q1", List.of(
                    new LearnerLearningPlanApi.Block("historical", "learning", section, PRACTICE_Q1, monday, monday, null,
                            captured, List.of(section), true))), today);
            learnerService.setPlannedGoals(learnerId, Set.of(section));
        } finally {
            rule(true);
        }
        assertThat(captured).hasSize("GK".equals(course) ? 15 : 27).contains(RADIAL_TASK);
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.focusGoalIds()).containsExactly(section);
            assertThat(block.atomicGoalIds()).containsExactlyInAnyOrderElementsOf(captured);
        });
        // A new selection and its focus agree, while the stored block keeps all the original tasks.
        var current = select(section);
        assertCurrentPracticeSelection(course, captured, current);
        assertThat(learnerService.getLearningPlanFocusAtomicGoalIds(learnerId, PHYSICS, List.of(section)))
                .containsExactlyElementsOf(current);
        assertThat(focusIds()).containsExactly(section);
        return new HistoricBlock(section, read.blocks().getFirst().atomicGoalIds(), today);
    }

    /** Passes every goal of the block except {@code open}, with {@code ready} also their prerequisites; follows plans. */
    private void pass(HistoricBlock historic, Set<String> open, boolean ready) {
        var topology = topology();
        Set<String> passed = new LinkedHashSet<>(historic.captured());
        if (ready) open.forEach(goal -> passed.addAll(topology.transitivePrerequisites(goal)));
        passed.removeAll(open);
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAllAndFlush(passed.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        learnerService.setPreferences(learnerId, null, null, true, null, true);
    }

    /** The first goal the block captured after {@code goal} that neither requires it nor is required by it. */
    private String independentGoalAfter(HistoricBlock historic, String goal) {
        var topology = topology();
        List<String> after = historic.captured().subList(historic.captured().indexOf(goal) + 1, historic.captured().size());
        return after.stream()
                .filter(candidate -> !topology.transitivePrerequisites(candidate).contains(goal)
                        && !topology.transitivePrerequisites(goal).contains(candidate))
                .findFirst().orElseThrow(() -> new AssertionError("no independent task after " + goal));
    }

    private CompletionProfileCompiler.PrerequisiteTopology topology() {
        return new CompletionProfileCompiler().normalizePrerequisites(
                learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals());
    }

    /** The goal is open and startable under its own focus, and the subject frontier offers another goal first. */
    private String startableAndNotFirstInTheSubject(String goal) {
        assertThat(learnerService.getMastery(learnerId).getOrDefault(goal, 0.0)).isZero();
        assertThat(atomicIds(learnerService.getUncompactedRichFrontierForFocus(learnerId, List.of(goal)))).containsExactly(goal);
        String subjectFirst = learnerService.getPersonalCurriculumSubjectFrontier(learnerId, PHYSICS).stream()
                .filter(entry -> "atomic".equals(entry.type()) && !entry.voluntaryStudy()).map(FrontierGoal::id)
                .findFirst().orElseThrow();
        assertThat(subjectFirst).as("the subject's first goal").isNotEqualTo(goal);
        return subjectFirst;
    }

    private static List<String> atomicIds(List<FrontierGoal> frontier) {
        return frontier.stream().filter(goal -> "atomic".equals(goal.type())).map(FrontierGoal::id).toList();
    }

    private static Started transition(LearnerLearningPlanApi.TransitionResponse response) {
        return new Started(response.activeGoalId(), response.focusGoalId(), null, null);
    }

    private static Started transition(LearnerLearningPlanApi.ContinueResponse response) {
        return new Started(response.activeGoalId(), response.focusGoalId(), null, null);
    }

    /** Runs a transition on the stored state and reads what it stored, then rolls everything back. */
    private Started rolledBack(Supplier<Started> transition) {
        return transactions.execute(status -> {
            status.setRollbackOnly();
            Started returned = transition.get();
            return new Started(returned.activeGoalId(), returned.focusGoalId(),
                    learners.findById(learnerId).orElseThrow().getActiveGoalId(), focusIds());
        });
    }

    private void pilot(boolean enabled) {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        if (pilotBefore == null) pilotBefore = (Boolean) ReflectionTestUtils.getField(target, "unitAssessmentPilotEnabled");
        ReflectionTestUtils.setField(target, "unitAssessmentPilotEnabled", enabled);
    }

    private ClaudeV1PublishedActions published() {
        return new ClaudeV1PublishedActions(mapper, transactions, this::call);
    }

    private JsonNode json(McpSchema.CallToolResult result) throws Exception {
        assertThat(result.isError()).as("%s", result.content()).isNotEqualTo(Boolean.TRUE);
        if (result.structuredContent() != null) return mapper.valueToTree(result.structuredContent());
        return mapper.readTree(((McpSchema.TextContent) result.content().getFirst()).text());
    }

    private List<LearnerLearningPlanApi.Block> storedBlocks() throws Exception {
        var plan = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow();
        return List.of(mapper.readValue(plan.getBlocksJson(), LearnerLearningPlanApi.Block[].class));
    }

    private static String section(String node) {
        return section(HE_PHYSICS_VIEW, node);
    }

    private static String section(String view, String node) {
        return "composition:" + view + ":structure:" + node;
    }

    private List<String> select(String focus) {
        return learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(focus));
    }

    private static LearnerLearningPlanApi.Block block(String id, String focus, LocalDate start, List<String> goals) {
        return new LearnerLearningPlanApi.Block(id, "learning", focus, id, start, start.plusDays(6), null, goals, List.of(focus), true);
    }

    private static List<Set<String>> atomic(LearnerLearningPlanApi.PlanDetail plan) {
        return plan.blocks().stream().map(block -> (Set<String>) new LinkedHashSet<>(block.atomicGoalIds())).toList();
    }

    /**
     * Switches the rule on the service behind its proxy (the projection cache lives per transaction only) with the
     * test-only flag for the authored trees. The findings first ran against the commit under review (0992d97662), whose
     * production switch this helper then set.
     */
    private void rule(boolean enabled) {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        ReflectionTestUtils.setField(target, "authoredTreesForTests", !enabled);
    }

    /** Every atom the goal needs, transitively, through its own requires and those of its catalog ancestors. */
    private static Set<String> prerequisites(String goal, Map<String, LearningGoal> goals) {
        Set<String> result = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(directAtoms(goal, goals));
        while (!pending.isEmpty()) {
            String next = pending.removeLast();
            if (result.add(next)) pending.addAll(directAtoms(next, goals));
        }
        return result;
    }

    /** One step of the atomically expanded prerequisite relation: own and inherited requires, clusters expanded. */
    private static Set<String> directAtoms(String goal, Map<String, LearningGoal> goals) {
        Map<String, List<String>> parents = new LinkedHashMap<>();
        goals.values().forEach(candidate -> {
            if (candidate.getContains() != null) candidate.getContains().forEach(child -> parents.computeIfAbsent(child, k -> new ArrayList<>())
                    .add(candidate.getId()));
        });
        Set<String> sources = new LinkedHashSet<>();
        List<String> pending = new ArrayList<>(List.of(goal));
        while (!pending.isEmpty()) {
            String next = pending.removeFirst();
            if (sources.add(next)) pending.addAll(parents.getOrDefault(next, List.of()));
        }
        Set<String> atoms = new LinkedHashSet<>();
        for (String source : sources) {
            LearningGoal entry = goals.get(source);
            if (entry == null || entry.getRequires() == null) continue;
            for (String required : entry.getRequires()) atoms.addAll(atoms(required, goals));
        }
        return atoms;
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

    /**
     * Prior knowledge of a learner who arrives at the unit in order: every atomic goal of the learner outside the unit
     * is passed, except what builds on the unit (directly or transitively, a cluster counting for its atoms).
     */
    private void credit(Set<String> unit) {
        Object projection = projection();
        Map<String, LearningGoal> visible = invoke(projection, "visibleGoals");
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> after = new HashSet<>(unit);
        boolean grown = true;
        while (grown) {
            grown = false;
            for (LearningGoal goal : structural.values()) {
                if (after.contains(goal.getId()) || goal.getRequires() == null) continue;
                boolean buildsOn = goal.getRequires().stream().anyMatch(required -> after.contains(required)
                        || atoms(required, structural).stream().anyMatch(after::contains));
                if (buildsOn) grown |= after.add(goal.getId());
            }
        }
        Learner learner = learners.findById(learnerId).orElseThrow();
        List<Mastery> credited = new ArrayList<>();
        for (LearningGoal goal : visible.values()) {
            if (goal.getContains() != null && !goal.getContains().isEmpty()) continue;
            if (!after.contains(goal.getId())) credited.add(new Mastery(learner, goal.getId(), 1.0));
        }
        masteries.saveAllAndFlush(credited);
    }

    /** The structure nodes from the root of the learner's tree down to the node. */
    @SuppressWarnings("unchecked")
    private static List<String> chain(Map<String, Object> tree, String node) {
        List<String> path = new ArrayList<>();
        if (!find((List<Object>) tree.get("rootNodes"), node, path)) throw new AssertionError("no node " + node);
        return path;
    }

    @SuppressWarnings("unchecked")
    private static boolean find(List<Object> nodes, String id, List<String> path) {
        for (Object raw : nodes == null ? List.of() : nodes) {
            Map<String, Object> node = (Map<String, Object>) raw;
            if (!"structure".equals(node.get("kind"))) continue;
            path.add((String) node.get("id"));
            if (id.equals(node.get("id")) || find((List<Object>) node.get("children"), id, path)) return true;
            path.removeLast();
        }
        return false;
    }

    @SuppressWarnings("unchecked")
    private static List<String> childGoalIds(Map<String, Object> tree, String node) {
        List<Object> pending = new ArrayList<>((List<Object>) tree.get("rootNodes"));
        while (!pending.isEmpty()) {
            Map<String, Object> current = (Map<String, Object>) pending.removeFirst();
            if (!"structure".equals(current.get("kind"))) continue;
            List<Object> children = (List<Object>) current.get("children");
            if (node.equals(current.get("id"))) {
                return children.stream().map(child -> (Map<String, Object>) child).filter(child -> child.get("goalId") != null)
                        .map(child -> (String) child.get("goalId")).toList();
            }
            pending.addAll(children);
        }
        throw new AssertionError("no node " + node);
    }

    /** Follows the navigation options toward the deepest offered node of the chain until it is the focus. */
    private boolean descend(List<String> chain) throws Exception {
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
            if (best == null) {
                System.out.println("TaskUnitWalk navigation without " + chain + " at focus " + focusIds() + ": " + navigation.path("navigationOptions"));
                return false;
            }
            List<String> goalIds = StreamSupport.stream(best.path("goalIds").spliterator(), false).map(JsonNode::asText).toList();
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", goalIds));
        }
        return false;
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

    private void createLearner(String subject, String jurisdiction, String stage, String course, boolean autoPilot) throws Exception {
        createLearner(subject, jurisdiction, stage, course, autoPilot, null);
    }

    private void createLearner(String subject, String jurisdiction, String stage, String course, boolean autoPilot,
            String duration) throws Exception {
        learnerId = "task-unit-" + UUID.randomUUID();
        structural = null;
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(autoPilot);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        Map<String, Object> scope = new LinkedHashMap<>(Map.of("selected", true, "filterId", jurisdiction, "stage", stage));
        if (duration != null) scope.put("durationModel", duration);
        config.put(ROOT, scope);
        if ("CrossStage".equals(stage)) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (course != null) entry.put("filterId", course);
        config.put(subject, entry);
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

    private static List<String> autoPilotChoices(JsonNode context) {
        return StreamSupport.stream(context.required("frontier").spliterator(), false)
                .filter(entry -> entry.path("autopilotChoice").asBoolean())
                .map(entry -> entry.required("id").asText()).toList();
    }

    private static String autoPilotGoal(JsonNode context) {
        if (!activeId(context).isBlank()) return activeId(context);
        List<String> selected = autoPilotChoices(context);
        assertThat(selected).as("AutoPilot chooses after unit practice").hasSize(1);
        return selected.getFirst();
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
        if (structural == null) structural = invoke(projection(), "structuralGoals");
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

    private McpSchema.CallToolResult call(String name, Map<String, ?> args) {
        Map<String, Object> request = new LinkedHashMap<>(args);
        request.put("learningSessionId", session);
        request.put("language", "de");
        var tool = adapter.toolSpecifications().stream().filter(spec -> name.equals(spec.tool().name())).findFirst().orElseThrow();
        return tool.callHandler().apply(McpTransportContext.EMPTY, new McpSchema.CallToolRequest(name, request));
    }

    private JsonNode read(String name, Map<String, ?> args) throws Exception {
        var response = call(name, args);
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
}
