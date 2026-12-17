package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.completion.CompiledCompletionProfile;
import com.skillpilot.backend.completion.CompletionApplicationService;
import com.skillpilot.backend.completion.CompletionCompilationException;
import com.skillpilot.backend.completion.CompletionEvaluation;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.CompletionProfileDefinition;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Product Owner, 3 December 2026: a regular target that no assessment and no card deck of the learner's scope covers must
 * be passed itself; for a covered target everything stays as it was. On real projections: the demand of an uncovered
 * target never enters a covered goal, so every covered goal keeps exactly the status the evaluation without the new
 * obligations gives it, and the frontier offers an uncovered target on the credit of its covered prerequisites.
 * The Spring configuration is that of the regular-target walk, so both share one application context.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:regular-target-walk;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "skillpilot.claude.connector.v1.max-tool-calls-per-connection-per-minute=600"
})
@ActiveProfiles("test")
@ExtendWith(OutputCaptureExtension.class)
class RegularTargetCreditIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PERSONAL = "automatic:personal-curriculum";
    /** Exam "Diagramme mit Dezimalskalen und Kategorien lesen": it requires and assesses "Diagramme lesen". */
    private static final String DIAGRAM_EXAM = "4f265904-c805-57c3-8b40-25a1d32c7e7f";
    private static final String READ_DIAGRAMS = "5e7d5ff2-b92c-4989-85bc-8d87ad7edadd";
    /** "Diagramme deuten": in Hessian G9 no exam and no deck covers it, and it requires "Diagramme lesen". */
    private static final String INTERPRET_DIAGRAMS = "0c2ddfcd-1399-41ad-aaed-4f061812602a";
    /** Hessian Sek II GK: E.4 exponential functions, its four closing assessments, and an integration goal of the Q phase with its cluster. */
    private static final String EXPONENTIAL_UNIT = "automatic:composition:de-he-gym-sekii-math-gk:structure:he-upper-0-e-4";
    private static final String EXPONENTIAL_MODEL_EXAM = "c87597fd-4d54-5e9a-a3d0-9a2943d8153c";
    private static final String EXPONENTIAL_EXAM = "9634bfe1-39ea-5428-a042-c3f970f811a3";
    private static final String AFTERGLOW_EXAM = "9c63daa7-f20b-5434-8a48-6b3caa06719c";
    private static final String LIGHT_PULSE_EXAM = "c6ed91ff-81e9-5945-a40f-2febf34be21d";
    private static final String INTEGRATION_GOAL = "23589682-2028-54cb-9034-b468b42688f1";
    private static final String INTEGRATION_CLUSTER = "460b3df5-5d18-43c0-b29a-1c347a0a27f6";

    @Autowired LearnerService learnerService;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired CompletionApplicationService completion;
    @Autowired ObjectMapper mapper;

    /**
     * The reviewer's case. With only the exam on "Diagramme lesen" passed, that goal is credited exactly as without the
     * rule, while "Diagramme deuten", which no exam covers, stays pending. Its other prerequisites (rational numbers)
     * are demanded by open exams and a deck of their own, as before; once the learner has learned them,
     * "Diagramme deuten" is offered on the credit of "Diagramme lesen", which the learner never learned itself.
     */
    @Test
    void theDirectPassOfAnExamCreditsItsPrerequisiteAndTheUncoveredTargetIsOffered() throws Exception {
        Learner learner = learner("DE-HE", "SekI", "G9", MATHEMATICS, null, false);
        Shape shape = shape(learner);
        assertThat(shape.covered()).contains(READ_DIAGRAMS).doesNotContain(INTERPRET_DIAGRAMS);
        assertThat(shape.uncovered()).contains(INTERPRET_DIAGRAMS);

        masteries.saveAndFlush(new Mastery(learner, DIAGRAM_EXAM, 1.0));
        Map<String, Double> mastery = learnerService.getMastery(learner.getSkillpilotId());
        assertThat(passed(mastery)).containsExactly(DIAGRAM_EXAM);
        CompletionEvaluation base = completion.evaluate(shape.base(), mastery);
        CompletionEvaluation rule = completion.evaluate(shape.rule(), mastery);
        assertThat(base.waivedGoalIds()).contains(READ_DIAGRAMS);
        assertThat(rule.waivedGoalIds()).as("the exam pass credits its prerequisite as before the rule").contains(READ_DIAGRAMS);
        assertThat(rule.pendingTargetGoalIds()).contains(INTERPRET_DIAGRAMS);
        Set<String> waived = ReflectionTestUtils.invokeMethod(target(), "automaticFrontierWaivers", learner,
                shape.projection(), mastery);
        assertThat(waived).contains(READ_DIAGRAMS).doesNotContain(INTERPRET_DIAGRAMS);

        // The learner learns every other prerequisite of "Diagramme deuten" (rational numbers, which open exams and
        // decks of their own still demand); "Diagramme lesen" itself is never learned, only credited by the exam.
        Set<String> learned = transitivePrerequisites(shape.rule(), INTERPRET_DIAGRAMS);
        learned.remove(READ_DIAGRAMS);
        assertThat(learned).as("other prerequisites").isNotEmpty().noneSatisfy(id -> assertThat(
                CompletionProfileCompiler.isAssessment(shape.graph().get(id))
                        || CompletionProfileCompiler.isMemory(shape.graph().get(id))).isTrue());
        for (String id : learned) masteries.save(new Mastery(learner, id, 1.0));
        masteries.flush();
        mastery = learnerService.getMastery(learner.getSkillpilotId());
        Set<String> expected = new TreeSet<>(learned);
        expected.add(DIAGRAM_EXAM);
        assertThat(passed(mastery)).isEqualTo(expected);
        base = completion.evaluate(shape.base(), mastery);
        rule = completion.evaluate(shape.rule(), mastery);
        assertThat(rule.waivedGoalIds()).contains(READ_DIAGRAMS);
        assertThat(status(rule, READ_DIAGRAMS)).isEqualTo(status(base, READ_DIAGRAMS));
        assertThat(rule.pendingTargetGoalIds()).contains(INTERPRET_DIAGRAMS);
        assertThat(ids(learnerService.getRichFrontier(learner.getSkillpilotId())))
                .as("the uncovered target is offered on the credit of Diagramme lesen").contains(INTERPRET_DIAGRAMS)
                .doesNotContain(READ_DIAGRAMS);
        assertThat(learnerService.getFrontier(learner.getSkillpilotId())).contains(INTERPRET_DIAGRAMS);
        assertThat(passed(learnerService.getMastery(learner.getSkillpilotId()))).isEqualTo(expected);
        System.out.println("RegularTargetCredit: Diagramme deuten offered with Diagramme lesen credited and "
                + learned.size() + " other prerequisites learned");
    }

    private static Set<String> passed(Map<String, Double> mastery) {
        Set<String> passed = new TreeSet<>();
        mastery.forEach((id, value) -> { if (Mastery.isMastered(value)) passed.add(id); });
        return passed;
    }

    /**
     * Property on real projections, for the mastery states "nothing passed", "one exam passed alone" (every exam of the
     * scope in turn) and "every exam and deck passed": every covered goal has the status (mastered, waived, pending) of
     * the evaluation without the new obligations, and every uncovered regular target is pending until it is passed.
     * With nothing passed every regular target is pending, none is waived. With every exam and deck passed the pending regular targets are exactly the uncovered ones and the covered ones an
     * unchanged obligation of another kind still demands, as without the rule.
     */
    @ParameterizedTest(name = "{0}")
    @CsvSource(delimiter = '|', nullValues = "-", value = {
            "Mathematik Hessen Sek I G9 | DE-HE | SekI | G9 | 68a8ac50-f5f5-4e24-8aa9-5e408ca01ced | -",
            "Physik Hessen Sek II GK | DE-HE | SekII | - | 7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a | GK",
            "Biologie Bayern Sek II (catalog) | DE-BY | SekII | - | 08a43a1b-d97e-522c-9dfa-c950a493364e | -",
            // Catalog subjects without a single exam, delivered with their clusters as units (3 December 2026).
            "Deutsch Bremen Sek II (catalog, decks only) | DE-HB | SekII | - | 67bd301b-e11a-582d-94ba-4f4b1a4cefff | -",
            "Italienisch Bayern Sek II (catalog, no exam, no deck) | DE-BY | SekII | - | 25c6b527-10d6-5d92-9d76-fab23585f29b | -"})
    void everyCoveredGoalKeepsItsStatusAndEveryUncoveredTargetWaitsForItsOwnPass(String name, String land, String stage,
            String duration, String subject, String course) throws Exception {
        Shape shape = shape(learner(land, stage, duration, subject, course, false));
        assertThat(shape.regular()).as("regular targets of %s", name).isNotEmpty();
        assertThat(shape.uncovered()).as("uncovered regular targets of %s", name).isNotEmpty();
        List<Map<String, Double>> states = new ArrayList<>();
        states.add(Map.of());
        List<String> exams = shape.base().requiredAssessmentGoalIds().stream().sorted().toList();
        for (String exam : exams) states.add(Map.of(exam, 1.0));
        Map<String, Double> everyExamAndDeck = new LinkedHashMap<>();
        for (String id : shape.rule().contextGoalIds()) {
            LearningGoal goal = shape.graph().get(id);
            if (CompletionProfileCompiler.isAssessment(goal) || CompletionProfileCompiler.isMemory(goal)) everyExamAndDeck.put(id, 1.0);
        }
        states.add(everyExamAndDeck);

        Set<String> coveredInContext = new TreeSet<>(shape.covered());
        coveredInContext.retainAll(shape.rule().contextGoalIds());
        List<String> differences = new ArrayList<>();
        List<String> uncoveredNotPending = new ArrayList<>();
        int comparisons = 0;
        for (int i = 0; i < states.size(); i++) {
            Map<String, Double> state = states.get(i);
            String label = i == 0 ? "nothing passed" : i == states.size() - 1 ? "every exam and deck passed"
                    : "only " + exams.get(i - 1) + " passed";
            CompletionEvaluation base = completion.evaluate(shape.base(), state);
            CompletionEvaluation rule = completion.evaluate(shape.rule(), state);
            for (String id : coveredInContext) {
                comparisons++;
                if (!status(base, id).equals(status(rule, id)) && differences.size() < 20) {
                    differences.add(label + ": " + id + " " + status(base, id) + " -> " + status(rule, id));
                }
            }
            for (String id : shape.uncovered()) {
                if (!state.containsKey(id) && !rule.pendingTargetGoalIds().contains(id) && uncoveredNotPending.size() < 20) {
                    uncoveredNotPending.add(label + ": " + id + " " + status(rule, id));
                }
            }
        }
        Set<String> pendingAtStart = new TreeSet<>(completion.evaluate(shape.rule(), Map.of()).pendingTargetGoalIds());
        pendingAtStart.retainAll(shape.regular());
        CompletionEvaluation everything = completion.evaluate(shape.rule(), everyExamAndDeck);
        Set<String> pendingRegular = new TreeSet<>(everything.pendingTargetGoalIds());
        pendingRegular.retainAll(shape.regular());
        // Covered regular targets an unchanged obligation of another kind (a material-bound unit opening, an exercise
        // required for regular learning) still demands; the evaluation without the new obligations leaves them pending too.
        Set<String> unchangedDemand = new TreeSet<>(completion.evaluate(shape.base(), everyExamAndDeck).pendingTargetGoalIds());
        unchangedDemand.retainAll(shape.regular());
        Map<String, String> surplus = new LinkedHashMap<>();
        for (String id : pendingRegular) {
            if (shape.uncovered().contains(id)) continue;
            String obligation = shape.rule().protectedGoalIds().contains(id) ? id : everything.blockedByGoalIds().get(id);
            LearningGoal goal = obligation == null ? null : shape.graph().get(obligation);
            surplus.put(id, obligation + (goal == null ? "" : " " + goal.getSemanticKind() + " " + goal.getTitle()));
        }
        System.out.println("RegularTargetCredit: " + name + ", regular targets " + shape.regular().size() + ", covered "
                + (shape.regular().size() - shape.uncovered().size()) + ", uncovered " + shape.uncovered().size()
                + ", pending with nothing passed " + pendingAtStart.size()
                + ", covered goals in context " + coveredInContext.size() + ", exams " + exams.size() + ", states "
                + states.size() + ", status comparisons " + comparisons + ", pending regular with every exam and deck "
                + pendingRegular.size() + " (" + surplus.size() + " covered ones demanded by " + surplus + ")");
        assertThat(differences).as("covered goals whose status differs from the evaluation without the new obligations").isEmpty();
        assertThat(uncoveredNotPending).as("uncovered regular targets that are not pending before their own pass").isEmpty();
        assertThat(pendingAtStart).as("regular targets pending with nothing passed").isEqualTo(shape.regular());
        Set<String> expected = new TreeSet<>(shape.uncovered());
        expected.addAll(unchangedDemand);
        assertThat(pendingRegular).as("pending regular targets with every exam and deck passed").isEqualTo(expected);
    }

    /**
     * The reviewer's fault injection: in memory only, an integration goal of the Q phase requires its own cluster, so the
     * coverage of the whole Personal Curriculum cannot be compiled. The independent E.4 unit reads as without the rule:
     * none of its seventeen regular targets becomes an obligation, its four exams are necessary and sufficient, and one
     * warning names the scope. (Eighteen before the course rule of 5 December 2026: "Exponential- und Potenzfunktionen
     * asymptotisch vergleichen", 49f9059a, a Leistungskurs goal, was in the Grundkurs basis only as a prerequisite of the
     * practice task "Funktionenscharen und Ortskurven untersuchen", 1969d4dc, which the Grundkurs no longer offers.)
     */
    @Test
    void aCoverageThatCannotBeCompiledAddsNoObligationToAnIndependentUnit(CapturedOutput output) throws Exception {
        Learner learner = learner("DE-HE", "SekII", null, MATHEMATICS, "GK", false);
        Object target = target();
        Object projection = projection(learner);
        Map<String, LearningGoal> graph = ReflectionTestUtils.invokeMethod(target, "completionGraph", learner, projection);
        Map<String, LearningGoal> broken = new LinkedHashMap<>(graph);
        LearningGoal integration = mapper.convertValue(graph.get(INTEGRATION_GOAL), LearningGoal.class);
        List<String> requires = new ArrayList<>(integration.getRequires());
        requires.add(INTEGRATION_CLUSTER);
        integration.setRequires(requires);
        broken.put(INTEGRATION_GOAL, integration);
        String identity = learner.getSelectedCurriculum() + ":" + ReflectionTestUtils.invokeMethod(target, "completionScopeDigest", learner);

        // A fresh cache: the shared one already holds the coverage of the intact graph under the same scope identity.
        CompletionApplicationService fresh = new CompletionApplicationService(completion.catalog());
        Object previous = ReflectionTestUtils.getField(target, "completionApplicationService");
        ReflectionTestUtils.setField(target, "completionApplicationService", fresh);
        try {
            assertThatThrownBy(() -> ReflectionTestUtils.invokeMethod(target, "compileCompletionScope", learner, PERSONAL,
                    projection, broken)).isInstanceOfSatisfying(CompletionCompilationException.class,
                            error -> assertThat(error.code()).isEqualTo("ATOMIC_CYCLE"));
            int before = output.getAll().length();
            CompiledCompletionProfile unit = ReflectionTestUtils.invokeMethod(target, "compileCompletionScope", learner,
                    EXPONENTIAL_UNIT, projection, broken);
            String log = output.getAll().substring(before);
            CompletionProfileDefinition definition = ReflectionTestUtils.invokeMethod(target, "automaticCompletionDefinition",
                    EXPONENTIAL_UNIT, projection);
            Set<String> targets = ReflectionTestUtils.invokeMethod(target, "automaticCompletionTargets", EXPONENTIAL_UNIT, projection);
            Set<String> voluntary = ReflectionTestUtils.invokeMethod(target, "voluntaryAssessments", EXPONENTIAL_UNIT,
                    projection, broken, targets);
            Set<String> required = ReflectionTestUtils.invokeMethod(target, "requiredRegularGoals", projection, targets);
            Set<String> level2 = ReflectionTestUtils.invokeMethod(projection, "targetGoalIds");
            CompiledCompletionProfile control = fresh.compileAutomatic(definition, identity, broken, targets, level2,
                    voluntary, required);

            Set<String> regularTargets = new TreeSet<>(unit.targetGoalIds());
            regularTargets.removeIf(id -> CompletionProfileCompiler.isAssessment(broken.get(id))
                    || CompletionProfileCompiler.isMemory(broken.get(id)));
            assertThat(regularTargets).hasSize(17).doesNotContain("49f9059a-876c-5051-8146-d008b5cc691c");
            assertThat(unit.protectedGoalIds()).as("obligations of the unit").isEqualTo(control.protectedGoalIds())
                    .doesNotContainAnyElementsOf(regularTargets);
            assertThat(unit.requiredAssessmentGoalIds()).containsExactlyInAnyOrder(
                    EXPONENTIAL_MODEL_EXAM, EXPONENTIAL_EXAM, AFTERGLOW_EXAM, LIGHT_PULSE_EXAM);
            assertThat(fresh.evaluate(unit, Map.of(EXPONENTIAL_MODEL_EXAM, 1.0)).complete()).isFalse();
            assertThat(fresh.evaluate(unit, Map.of(EXPONENTIAL_EXAM, 1.0)).complete()).isFalse();
            assertThat(fresh.evaluate(unit, Map.of(EXPONENTIAL_MODEL_EXAM, 1.0, EXPONENTIAL_EXAM, 1.0)).complete()).isFalse();
            Map<String, Double> examsPassed = Map.of(EXPONENTIAL_MODEL_EXAM, 1.0, EXPONENTIAL_EXAM, 1.0,
                    AFTERGLOW_EXAM, 1.0, LIGHT_PULSE_EXAM, 1.0);
            for (String exam : examsPassed.keySet()) {
                Map<String, Double> partial = new LinkedHashMap<>(examsPassed);
                partial.remove(exam);
                assertThat(fresh.evaluate(unit, partial).complete()).as("missing exam %s", exam).isFalse();
            }
            CompletionEvaluation evaluation = fresh.evaluate(unit, examsPassed);
            assertThat(evaluation.complete()).isTrue();
            assertThat(evaluation.masteredAssessmentGoalIds()).isEqualTo(examsPassed.keySet());
            assertThat(evaluation.waivedGoalIds()).containsAll(regularTargets)
                    .isEqualTo(fresh.evaluate(control, examsPassed).waivedGoalIds());
            assertThat(log.lines().filter(line -> line.contains("WARN") && line.contains(identity)).count())
                    .as("one warning names the scope whose coverage cannot be compiled: %s", log).isEqualTo(1);
        } finally {
            ReflectionTestUtils.setField(target, "completionApplicationService", previous);
        }
    }

    /** What the test reads of a shape: the compiled scope with the rule and without the new obligations, and coverage. */
    private record Shape(Learner learner, Object projection, Map<String, LearningGoal> graph,
            CompiledCompletionProfile rule, CompiledCompletionProfile base, Set<String> regular, Set<String> covered,
            Set<String> uncovered) { }

    private Shape shape(Learner learner) {
        Object target = target();
        Object projection = projection(learner);
        Map<String, LearningGoal> graph = ReflectionTestUtils.invokeMethod(target, "completionGraph", learner, projection);
        CompiledCompletionProfile rule = ReflectionTestUtils.invokeMethod(target, "compileCompletionScope", learner, PERSONAL,
                projection, graph);
        CompletionProfileDefinition definition = ReflectionTestUtils.invokeMethod(target, "automaticCompletionDefinition",
                PERSONAL, projection);
        Set<String> targets = ReflectionTestUtils.invokeMethod(target, "automaticCompletionTargets", PERSONAL, projection);
        Set<String> voluntary = ReflectionTestUtils.invokeMethod(target, "voluntaryAssessments", PERSONAL, projection, graph, targets);
        Set<String> required = ReflectionTestUtils.invokeMethod(target, "requiredRegularGoals", projection, targets);
        Set<String> level2 = ReflectionTestUtils.invokeMethod(projection, "targetGoalIds");
        String identity = learner.getSelectedCurriculum() + ":" + ReflectionTestUtils.invokeMethod(target, "completionScopeDigest", learner);
        // The evaluation without the new obligations: the scope's assessments, decks, unit entries and earlier required set.
        CompiledCompletionProfile base = completion.compileAutomatic(definition, identity, graph, targets, level2, voluntary, required);
        Set<String> covered = new HashSet<>();
        ArrayDeque<String> pending = new ArrayDeque<>();
        for (String id : base.protectedGoalIds()) {
            LearningGoal goal = graph.get(id);
            if (CompletionProfileCompiler.isAssessment(goal) || CompletionProfileCompiler.isMemory(goal)) {
                pending.addAll(base.directPrerequisites(id));
            }
        }
        while (!pending.isEmpty()) {
            String id = pending.removeFirst();
            if (covered.add(id)) pending.addAll(base.directPrerequisites(id));
        }
        Object scope = ReflectionTestUtils.invokeMethod(projection, "learningScope");
        Set<String> seeds;
        if (scope != null) {
            seeds = ReflectionTestUtils.invokeMethod(scope, "seedAtomicGoalIds");
        } else {
            seeds = new LinkedHashSet<>(level2);
            seeds.removeAll(ReflectionTestUtils.<Set<String>>invokeMethod(projection, "prerequisiteOnlyGoalIds"));
        }
        Set<String> regular = new TreeSet<>();
        for (String id : seeds) {
            LearningGoal goal = graph.get(id);
            if (goal != null && targets.contains(id) && !CompletionProfileCompiler.isAssessment(goal)
                    && !CompletionProfileCompiler.isMemory(goal) && !CompletionProfileCompiler.isOrientation(goal)) {
                regular.add(id);
            }
        }
        Set<String> uncovered = new TreeSet<>(regular);
        uncovered.removeAll(covered);
        return new Shape(learner, projection, graph, rule, base, regular, Set.copyOf(covered), uncovered);
    }

    /** Transitive prerequisites through the compiled scope's direct edges. */
    private static Set<String> transitivePrerequisites(CompiledCompletionProfile scope, String id) {
        Set<String> found = new TreeSet<>();
        ArrayDeque<String> pending = new ArrayDeque<>(scope.directPrerequisites(id));
        while (!pending.isEmpty()) {
            String next = pending.removeFirst();
            if (found.add(next)) pending.addAll(scope.directPrerequisites(next));
        }
        return found;
    }

    private static String status(CompletionEvaluation evaluation, String id) {
        return evaluation.masteredGoalIds().contains(id) ? "mastered" : evaluation.waivedGoalIds().contains(id) ? "waived" : "pending";
    }

    private static List<String> ids(List<FrontierGoal> goals) {
        return goals.stream().map(FrontierGoal::id).toList();
    }

    private Object target() {
        return AopTestUtils.getUltimateTargetObject(learnerService);
    }

    private Object projection(Learner learner) {
        return ReflectionTestUtils.invokeMethod(target(), "getGoalProjection", learner.getSelectedCurriculum(),
                learner.getPersonalCurriculum());
    }

    private Learner learner(String land, String stage, String duration, String subject, String course, boolean strict)
            throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("regular-target-credit-" + UUID.randomUUID());
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(strict);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> root = new LinkedHashMap<>(Map.of("selected", true, "filterId", land, "stage", stage));
        if (duration != null) root.put("durationModel", duration);
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (course != null) entry.put("filterId", course);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, root);
        config.put(subject, entry);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        return learners.saveAndFlush(learner);
    }
}
