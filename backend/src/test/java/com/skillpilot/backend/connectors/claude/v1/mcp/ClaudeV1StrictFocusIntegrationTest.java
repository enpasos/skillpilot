package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionService;
import com.skillpilot.backend.connectors.claude.v1.web.ClaudeV1CoachStartRequest;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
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
 * No dead end in a strict focus. Hessian Mathematics, Sek I G9, strict mode, AutoPilot off, no plan: the ordinary focus
 * holds a single goal whose prerequisite "Diagramme lesen" lies outside it, so the focus has nothing to start. Then the
 * coach is led to the broader focus with its choices and the focus stays incomplete; following the broader choices
 * leads to a goal to learn in chat. The goal is "Diagramme deuten", a regular target no exam covers (Product Owner, 3 December
 * 2026), and, as the same class of focus, the exam "Diagramme mit Dezimalskalen und Kategorien lesen".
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
class ClaudeV1StrictFocusIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String INTERPRET_DIAGRAMS = "0c2ddfcd-1399-41ad-aaed-4f061812602a";
    private static final String DIAGRAM_EXAM = "4f265904-c805-57c3-8b40-25a1d32c7e7f";
    /** "Diagramme lesen": the prerequisite of "Diagramme deuten" that the exam above requires and assesses. */
    private static final String READ_DIAGRAMS = "5e7d5ff2-b92c-4989-85bc-8d87ad7edadd";
    /** Mathematics catalog: a cluster with five places, and its first catalog parent, which rule 2 leaves without a goal. */
    private static final String PROPORTIONAL_CLUSTER = "2d055630-0655-4b23-ad2b-972fbb0d05cd";
    private static final String FUNCTION_BASICS = "5c6b7342-0f67-4b4c-894d-fd83a6df64b3";
    /** Hesse's Sek I G9 view of Mathematics, which the learner of the view tests gets. */
    private static final String SEKI_G9_VIEW = "de-he-gym-seki-math-g9";
    private static final Path SEKI_G9_FILE = Path.of("../curricula/DE/Gymnasium/composition-views/mathematik/de-he-seki-g9.view.json");

    @Autowired ClaudeV1McpContractAdapter adapter;
    @Autowired ClaudeV1LearningSessionService sessions;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository plannedGoals;
    @Autowired LearnerService learnerService;
    @Autowired ObjectMapper mapper;
    private String learnerId;
    private String session;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @ParameterizedTest(name = "strict focus on {0}")
    @ValueSource(strings = {INTERPRET_DIAGRAMS, DIAGRAM_EXAM})
    void aStrictFocusWithItsPrerequisiteOutsideLeadsToTheBroaderFocus(String focusGoal) throws Exception {
        Learner learner = createLearner();
        plannedGoals.saveAndFlush(new PlannedGoal(learner, focusGoal));
        newChat();

        JsonNode context = context();
        assertThat(frontierIds(context)).as("the strict focus has nothing to start").isEmpty();
        assertThat(context.path("activeGoal").path("id").asText()).isBlank();
        assertThat(context.path("stateMachine").path("requiredAction").asText())
                .as("the coach is led to the broader focus").isEqualTo("setScope");

        UnifiedLearnerStateResponse cockpit = learnerService.getLearnerState(learnerId);
        assertThat(cockpit.goals().scope_completed()).as("the focus stays incomplete").isFalse();
        assertThat(cockpit.stateMachine().requiredAction()).isEqualTo("setScope");
        List<FrontierGoal> choices = cockpit.stateMachine().goalOptions();
        assertThat(choices).as("the broader focus has choices").isNotEmpty();
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).isEmpty();

        // The coach follows the first broader choice until a goal is on offer; each choice is a strict superset.
        List<String> path = new ArrayList<>();
        for (int round = 0; frontierIds(context).isEmpty(); round++) {
            assertThat(round).as("broader foci chosen %s", path).isLessThan(8);
            assertThat(context.path("stateMachine").path("requiredAction").asText())
                    .as("after the broader foci %s", path).isEqualTo("setScope");
            List<FrontierGoal> offered = learnerService.getLearnerState(learnerId).stateMachine().goalOptions();
            assertThat(offered).as("after the broader foci %s", path).isNotEmpty();
            List<String> broader = offered.getFirst().selectionGoalIds();
            assertThat(published()).as("the first broader choice is a published navigation option").contains(broader);
            assertEveryChoiceIsABroaderOptionTheWriteAccepts(offered.stream().map(FrontierGoal::selectionGoalIds).toList(),
                    focus(), projection(learner));
            write(ClaudeV1Contract.TOOL_SET_FOCUS, context(), Map.of("goalIds", broader));
            path.add(String.join(",", broader));
            context = context();
        }
        assertThat(learnerService.getLearnerState(learnerId).goals().scope_completed()).isFalse();
        System.out.println("StrictFocus: focus " + focusGoal + ", broader choices " + choices.size() + ", chosen " + path
                + ", then frontier " + frontierIds(context).size());
    }

    /**
     * AutoPilot on (pull request #360: a coach read marks the goal the Cockpit read starts) in the strict focus on
     * "Diagramme deuten": the widening and the AutoPilot choice never meet, since the widening needs a focus with nothing
     * to start and the choice an offered goal. While the focus waits for "Diagramme lesen" outside it, the coach is led to
     * the broader focus, nothing is marked and the Cockpit starts nothing. Once the exam on "Diagramme lesen" is passed
     * and every other prerequisite is learned, "Diagramme deuten", which no exam covers, is offered on the exam's credit
     * (Product Owner, 3 December 2026): the widening is gone, the coach read marks this goal and the Cockpit starts it.
     */
    @Test
    void withAutopilotTheWaitingStrictFocusWidensAndTheCreditedTargetIsTheChoice() throws Exception {
        Learner learner = createLearner();
        learner.setAutoPilot(true);
        learner = learners.saveAndFlush(learner);
        plannedGoals.saveAndFlush(new PlannedGoal(learner, INTERPRET_DIAGRAMS));
        newChat();

        JsonNode waiting = context();
        assertThat(frontierIds(waiting)).as("the strict focus has nothing to start").isEmpty();
        assertThat(waiting.path("activeGoal").path("id").asText()).isBlank();
        assertThat(waiting.path("stateMachine").path("requiredAction").asText()).as("the widening").isEqualTo("setScope");
        assertThat(marked(waiting)).as("no AutoPilot choice beside the widening").isEmpty();
        assertThat(guidanceState(waiting)).isNotEqualTo("autopilotChoice");
        UnifiedLearnerStateResponse cockpit = learnerService.getLearnerState(learnerId);
        assertThat(cockpit.activeGoal()).as("AutoPilot starts nothing in the waiting focus").isNull();
        assertThat(cockpit.autopilotChoiceGoalId()).isNull();
        assertThat(cockpit.stateMachine().requiredAction()).isEqualTo("setScope");
        assertThat(cockpit.stateMachine().goalOptions()).as("the broader focus has choices").isNotEmpty();

        // The exam credits "Diagramme lesen"; every other prerequisite of "Diagramme deuten" is learned.
        Map<String, LearningGoal> structural = invoke(projection(learner), "structuralGoals");
        Set<String> learned = prerequisitesOutside(INTERPRET_DIAGRAMS, Set.of(), structural);
        assertThat(learned).contains(READ_DIAGRAMS);
        learned.remove(READ_DIAGRAMS);
        assertThat(learned).as("other prerequisites").isNotEmpty().noneSatisfy(id -> assertThat(
                CompletionProfileCompiler.isAssessment(structural.get(id))
                        || CompletionProfileCompiler.isMemory(structural.get(id))).isTrue());
        Set<String> passed = new TreeSet<>(learned);
        passed.add(DIAGRAM_EXAM);
        credit(learner, passed, structural);

        JsonNode offered = context();
        assertThat(frontierIds(offered)).as("the target is offered on the credit of the exam").containsExactly(INTERPRET_DIAGRAMS);
        assertThat(offered.path("stateMachine").path("requiredAction").asText()).isEqualTo("setActiveGoal");
        assertThat(marked(offered)).as("the backend's choice").containsExactly(INTERPRET_DIAGRAMS);
        assertThat(guidanceState(offered)).isEqualTo("autopilotChoice");
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).as("the coach read starts nothing").isNull();
        cockpit = learnerService.getLearnerState(learnerId);
        assertThat(cockpit.activeGoal()).as("the Cockpit read starts the marked goal").isNotNull();
        assertThat(cockpit.activeGoal().id()).isEqualTo(INTERPRET_DIAGRAMS);
        assertThat(cockpit.stateMachine().requiredAction()).isNotEqualTo("setScope");
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).extracting(Mastery::getGoalKey)
                .as("Diagramme lesen is credited, never passed").doesNotContain(READ_DIAGRAMS);
        System.out.println("StrictFocus AutoPilot: setScope while waiting; after the exam and " + learned.size()
                + " other prerequisites " + INTERPRET_DIAGRAMS + " marked and started, then " + cockpit.stateMachine().requiredAction());
    }

    /**
     * A strict focus on a catalog cluster (3 December 2026: the clusters of a subject without a view are its units)
     * whose open target waits for an open target outside it. Hessian Mathematics, upper stage, no course: the cluster
     * "Proportionale Zuordnungen und Dreisatz" has five places in the catalog; its first catalog parent,
     * "Funktionsgrundlagen", is left without a goal by rule 2, and the learner's placed tree keeps the cluster under
     * another parent. Everything the cluster requires outside it is passed except one regular target, and every goal of
     * the cluster that does not wait for it is passed. The first broader choice is then the nearest cluster above in the
     * placed tree, never the dropped catalog parent, and no emptied cluster is offered. With the child units of the
     * focus in the navigation (pull request #356): every broader choice is a published option the focus write accepts and
     * none is a child unit, and once the learner has passed what waited outside, the learner goes back down to the
     * cluster through the child units offered at each step, where its goals are then on offer.
     */
    @Test
    @SuppressWarnings("unchecked")
    void aStrictFocusOnACatalogClusterWidensToItsParentInThePlacedTree() throws Exception {
        Learner learner = createLearner(Map.of("selected", true, "filterId", "DE-HE", "stage", "SekII"));
        Object projection = projection(learner);
        Set<String> catalogs = invoke(projection, "catalogUnitLandscapeIds");
        assertThat(catalogs).as("the learner gets the Mathematics catalog with its clusters as units").contains(MATHEMATICS);
        Object declared = invoke(projection, "declaredUnits");
        Object unit = ReflectionTestUtils.invokeMethod(declared, "focus", PROPORTIONAL_CLUSTER);
        assertThat(unit).as("the cluster is a unit").isNotNull();
        assertThat((Object) ReflectionTestUtils.invokeMethod(declared, "focus", FUNCTION_BASICS)).as("emptied by rule 2").isNull();
        Set<String> atoms = invoke(unit, "atoms");
        Object trees = invoke(projection, "catalogTrees");
        List<String> above = ReflectionTestUtils.invokeMethod(trees, "ancestors", PROPORTIONAL_CLUSTER);
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        assertThat(structural.get(FUNCTION_BASICS).getContains()).as("the first catalog parent").contains(PROPORTIONAL_CLUSTER);
        assertThat(above).as("the clusters above in the placed tree").isNotEmpty().doesNotContain(FUNCTION_BASICS);
        String parent = above.getFirst();

        // One open regular target outside the cluster that a goal of the cluster requires; everything else it requires
        // outside is passed, and so is every goal of the cluster that does not wait for it.
        Waiting waiting = waiting(atoms, projection);
        assertThat(waiting).as("a goal of the cluster waits for a regular target outside it").isNotNull();
        String open = waiting.open();
        List<Mastery> credited = credit(learner, waiting.passed(), structural);
        plannedGoals.saveAndFlush(new PlannedGoal(learner, PROPORTIONAL_CLUSTER));
        Set<String> waived = ReflectionTestUtils.invokeMethod(target(), "automaticFrontierWaivers", learner, projection,
                learnerService.getMastery(learnerId));
        assertThat(waived).as("the open target outside is no waiver").doesNotContain(open);
        newChat();

        JsonNode context = context();
        System.out.println("StrictFocus catalog: cluster " + PROPORTIONAL_CLUSTER + " of " + atoms.size() + " atoms, "
                + waiting.blocked().size() + " waiting for " + open + " " + structural.get(open).getTitle()
                + ", placed tree above " + above + ", passed " + credited.size() + ", frontier " + frontierIds(context)
                + ", required action " + context.path("stateMachine").path("requiredAction").asText());
        assertThat(frontierIds(context)).as("the strict focus has nothing to start").isEmpty();
        assertThat(context.path("stateMachine").path("requiredAction").asText()).isEqualTo("setScope");
        UnifiedLearnerStateResponse cockpit = learnerService.getLearnerState(learnerId);
        assertThat(cockpit.goals().scope_completed()).as("the focus stays incomplete").isFalse();
        List<FrontierGoal> choices = cockpit.stateMachine().goalOptions();
        List<List<String>> offered = choices.stream().map(FrontierGoal::selectionGoalIds).toList();
        List<List<String>> published = published();
        System.out.println("StrictFocus catalog: broader choices " + offered + ", published navigation " + published.size());
        assertThat(offered).as("the broader choices").isNotEmpty();
        assertThat(offered.getFirst()).as("the first broader choice is the nearest cluster above in the placed tree")
                .containsExactly(parent);
        assertThat(published).as("the first broader choice is published").contains(offered.getFirst());
        assertOnlyUnitsOffered(offered, published, structural, declared);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).hasSize(credited.size());

        // The coach takes the first broader choice, round by round, until a goal is on offer: the open target outside.
        List<String> path = new ArrayList<>();
        while (frontierIds(context).isEmpty()) {
            assertThat(path).as("broader foci chosen").hasSizeLessThan(above.size());
            assertThat(context.path("stateMachine").path("requiredAction").asText()).as("after %s", path).isEqualTo("setScope");
            offered = learnerService.getLearnerState(learnerId).stateMachine().goalOptions().stream()
                    .map(FrontierGoal::selectionGoalIds).toList();
            published = published();
            assertOnlyUnitsOffered(offered, published, structural, declared);
            List<String> broader = offered.getFirst();
            assertThat(broader).as("the next broader choice after %s", path).containsExactly(above.get(path.size()));
            assertEveryChoiceIsABroaderOptionTheWriteAccepts(offered, focus(), projection);
            write(ClaudeV1Contract.TOOL_SET_FOCUS, context(), Map.of("goalIds", broader));
            assertThat(plannedGoals.findByLearner_SkillpilotId(learnerId)).extracting(PlannedGoal::getGoalId)
                    .containsExactlyElementsOf(broader);
            path.add(String.join(",", broader));
            context = context();
        }
        System.out.println("StrictFocus catalog: chosen " + path + ", then frontier " + frontierIds(context));
        // The coach reads at most 20 entries. The broader focus offers more, so the complete offer is asked.
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).as("the open target outside the cluster")
                .extracting(FrontierGoal::id).contains(open).containsAll(frontierIds(context));
        assertThat(learnerService.getLearnerState(learnerId).goals().scope_completed()).isFalse();
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).hasSize(credited.size());

        // Back down: the learner passes what waited outside and returns to the cluster through the offered child units.
        List<String> back = returnToTheUnit(learner, waiting, structural, List.of(PROPORTIONAL_CLUSTER), projection);
        assertThat(back).as("the way back down the clusters of the placed tree").containsExactlyElementsOf(
                wayBack(path, PROPORTIONAL_CLUSTER));
        System.out.println("StrictFocus catalog: back down through " + back + ", then frontier " + frontierIds(context()));
    }

    /**
     * The view counterpart: a strict focus on a section of Hesse's Sek I G9 view of Mathematics, the first section of
     * grade 7 in the view's order whose goals wait for an open regular target outside it (sections with a card deck left
     * out). The coach is led to the broader focus; every broader choice is a published option the focus write accepts and
     * none is a child unit of the focus (pull request #356). Once the learner has passed what waited outside, the learner
     * goes back down to the section through the child units offered at each step, where its goals are then on offer.
     */
    @Test
    void aStrictFocusOnAViewSectionWidensAndTheLearnerReturnsThroughTheChildUnits() throws Exception {
        Learner learner = createLearner();
        Object projection = projection(learner);
        Set<String> views = invoke(projection, "compositionViewIds");
        assertThat(views).as("the learner's view").contains(SEKI_G9_VIEW);
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        String section = null;
        Waiting waiting = null;
        for (String node : childSections(SEKI_G9_FILE, "j7-g9")) {
            String candidate = "composition:" + SEKI_G9_VIEW + ":structure:" + node;
            Set<String> goals;
            try {
                goals = new TreeSet<>(learnerService.resolveLearningPlanGoalIds(learnerId, MATHEMATICS, List.of(candidate)));
            } catch (ResponseStatusException noMathematicsSection) {
                continue; // a section that holds only goals of another subject (Physics' needed content)
            }
            if (goals.isEmpty() || goals.stream().anyMatch(id -> structural.get(id) != null
                    && CompletionProfileCompiler.isMemory(structural.get(id)))) continue;
            waiting = waiting(goals, projection);
            if (waiting != null) {
                section = candidate;
                break;
            }
        }
        assertThat(section).as("a section of grade 7 whose goals wait for a regular target outside it").isNotNull();
        String open = waiting.open();
        List<Mastery> credited = credit(learner, waiting.passed(), structural);
        learnerService.setPlannedGoals(learnerId, Set.of(section));
        newChat();

        JsonNode context = context();
        System.out.println("StrictFocus view: section " + section + ", " + waiting.blocked().size() + " goals waiting for "
                + open + " " + structural.get(open).getTitle() + ", passed " + credited.size() + ", frontier "
                + frontierIds(context) + ", required action " + context.path("stateMachine").path("requiredAction").asText());
        assertThat(frontierIds(context)).as("the strict focus has nothing to start").isEmpty();
        assertThat(context.path("stateMachine").path("requiredAction").asText()).isEqualTo("setScope");
        assertThat(learnerService.getLearnerState(learnerId).goals().scope_completed()).as("the focus stays incomplete").isFalse();

        // The coach takes the first broader choice, round by round, until a goal is on offer.
        List<String> path = new ArrayList<>();
        while (frontierIds(context).isEmpty()) {
            assertThat(path).as("broader foci chosen").hasSizeLessThan(8);
            assertThat(context.path("stateMachine").path("requiredAction").asText()).as("after %s", path).isEqualTo("setScope");
            List<List<String>> offered = learnerService.getLearnerState(learnerId).stateMachine().goalOptions().stream()
                    .map(FrontierGoal::selectionGoalIds).toList();
            assertThat(offered).as("broader choices after %s", path).isNotEmpty();
            assertEveryChoiceIsABroaderOptionTheWriteAccepts(offered, focus(), projection);
            List<String> broader = offered.getFirst();
            write(ClaudeV1Contract.TOOL_SET_FOCUS, context(), Map.of("goalIds", broader));
            path.add(String.join(",", broader));
            context = context();
        }
        System.out.println("StrictFocus view: chosen " + path + ", then frontier " + frontierIds(context).size()
                + " goals, the open target among them: " + frontierIds(context).contains(open));
        assertThat(learnerService.getLearnerState(learnerId).goals().scope_completed()).isFalse();
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).hasSize(credited.size());

        // Back down: the learner passes what waited outside and returns to the section through the offered child units.
        List<String> back = returnToTheUnit(learner, waiting, structural, List.of(section), projection);
        assertThat(back).as("the way back down to %s", section).isNotEmpty().last().isEqualTo(section);
        System.out.println("StrictFocus view: back down through " + back + ", then frontier " + frontierIds(context()));
    }

    /** Every cluster a broader choice or a published navigation option names is a unit, never an emptied cluster. */
    private static void assertOnlyUnitsOffered(List<List<String>> offered, List<List<String>> published,
            Map<String, LearningGoal> structural, Object declared) {
        Set<String> clusters = new TreeSet<>();
        offered.forEach(clusters::addAll);
        published.forEach(clusters::addAll);
        clusters.removeIf(id -> structural.get(id) == null || !"cluster".equals(structural.get(id).getType()));
        assertThat(clusters).as("offered clusters").isNotEmpty().doesNotContain(FUNCTION_BASICS)
                .allSatisfy(id -> assertThat((Object) ReflectionTestUtils.invokeMethod(declared, "focus", id))
                        .as("the offered cluster %s is a unit, not an emptied cluster", id).isNotNull());
    }

    /**
     * Every choice of the widening (setScope) is a published navigation option that holds the focus and adds targets to
     * it, so no child unit of the focus, which the navigation publishes since pull request #356, is among the choices; and
     * the focus write accepts each choice as offered at this step. The focus is set back after each write.
     */
    private void assertEveryChoiceIsABroaderOptionTheWriteAccepts(List<List<String>> choices, List<String> focus,
            Object projection) throws Exception {
        Set<String> focusAtoms = targetAtoms(focus, projection);
        List<List<String>> published = published();
        List<List<String>> children = published.stream().filter(option -> {
            Set<String> atoms = targetAtoms(option, projection);
            return !atoms.isEmpty() && focusAtoms.containsAll(atoms) && !atoms.equals(focusAtoms);
        }).toList();
        for (List<String> choice : choices) {
            assertThat(published).as("the widening choice %s is a published navigation option", choice).contains(choice);
            Set<String> atoms = targetAtoms(choice, projection);
            assertThat(atoms).as("the widening choice %s holds the focus %s", choice, focus).containsAll(focusAtoms);
            assertThat(atoms).as("the widening choice %s adds targets to the focus %s", choice, focus)
                    .hasSizeGreaterThan(focusAtoms.size());
        }
        assertThat(choices.stream().filter(children::contains).toList()).as("child units of %s among the widening choices", focus)
                .isEmpty();
        for (List<String> choice : choices) {
            learnerService.setPlannedGoals(learnerId, new LinkedHashSet<>(focus));
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", choice));
            assertThat(focus()).as("the focus write accepts the widening choice %s", choice).containsExactlyInAnyOrderElementsOf(choice);
        }
        learnerService.setPlannedGoals(learnerId, new LinkedHashSet<>(focus));
        System.out.println("StrictFocus choices: focus " + focus + ", " + choices.size() + " broader choices published and"
                + " accepted, " + children.size() + " child units published, none of them a choice");
    }

    /**
     * The learner passes what waited outside the unit (the open target and what depends on it) and goes back down to the
     * unit from the broader focus, one offered child unit per step (pull request #356), each with the focus write on a
     * published option. Back in the unit, its goals are on offer. Returns the foci chosen on the way down.
     */
    private List<String> returnToTheUnit(Learner learner, Waiting waiting, Map<String, LearningGoal> structural,
            List<String> unit, Object projection) throws Exception {
        Set<String> rest = new TreeSet<>(waiting.outside());
        rest.removeAll(waiting.passed());
        credit(learner, rest, structural);
        Set<String> unitAtoms = targetAtoms(unit, projection);
        List<String> trail = new ArrayList<>();
        while (!focus().equals(unit)) {
            assertThat(trail).as("steps back down to %s", unit).hasSizeLessThan(12);
            List<String> current = focus();
            Set<String> currentAtoms = targetAtoms(current, projection);
            JsonNode navigation = read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of());
            List<String> next = null;
            for (JsonNode option : navigation.path("navigationOptions")) {
                List<String> ids = new ArrayList<>();
                option.path("goalIds").forEach(id -> ids.add(id.asText()));
                Set<String> atoms = targetAtoms(ids, projection);
                if (!atoms.containsAll(unitAtoms) || !currentAtoms.containsAll(atoms) || atoms.equals(currentAtoms)) continue;
                if (ids.equals(unit)) {
                    next = ids;
                    break;
                }
                if (next == null) next = ids;
            }
            assertThat(next).as("a child unit towards %s offered at %s after %s", unit, current, trail).isNotNull();
            write(ClaudeV1Contract.TOOL_SET_FOCUS, navigation, Map.of("goalIds", next));
            trail.add(String.join(",", next));
        }
        List<String> frontier = frontierIds(context());
        Set<String> goals = new HashSet<>(learnerService.resolveLearningPlanGoalIds(learnerId, MATHEMATICS, unit));
        assertThat(frontier).as("the goals of %s on offer once the learner is back", unit).isNotEmpty()
                .allSatisfy(id -> assertThat(goals).as("a frontier goal back in %s", unit).contains(id));
        return trail;
    }

    /** The foci on the way back down from the last broader focus chosen: the earlier ones in reverse order, then the unit. */
    private static List<String> wayBack(List<String> path, String unit) {
        List<String> back = new ArrayList<>(path.subList(0, path.size() - 1).reversed());
        back.add(unit);
        return back;
    }

    /** Goals of a unit that wait for one open regular target outside it, and what is passed so that only they wait. */
    private record Waiting(String open, Set<String> passed, Set<String> blocked, Set<String> outside) { }

    /**
     * The first goal of a unit, in ID order, that requires an open regular target outside the unit; that target; and the
     * goals passed so that nothing else is missing: everything the unit requires outside it except the target and what
     * depends on it, and every goal of the unit that does not wait for it. Null when no goal of the unit waits outside.
     */
    private static Waiting waiting(Set<String> atoms, Object projection) {
        Map<String, LearningGoal> structural = invoke(projection, "structuralGoals");
        Set<String> targets = invoke(projection, "targetGoalIds");
        Set<String> preparations = invoke(projection, "prerequisiteOnlyGoalIds");
        Map<String, Set<String>> outside = new LinkedHashMap<>();
        for (String atom : atoms) outside.put(atom, prerequisitesOutside(atom, atoms, structural));
        String waiting = atoms.stream().sorted().filter(atom -> outside.get(atom).stream()
                .anyMatch(id -> targets.contains(id) && !preparations.contains(id))).findFirst().orElse(null);
        if (waiting == null) return null;
        String open = outside.get(waiting).stream().sorted().filter(id -> targets.contains(id) && !preparations.contains(id))
                .findFirst().orElseThrow();
        Set<String> all = new TreeSet<>();
        outside.values().forEach(all::addAll);
        Set<String> passed = new TreeSet<>(all);
        passed.removeIf(id -> id.equals(open) || prerequisitesOutside(id, Set.of(), structural).contains(open));
        Set<String> blocked = new TreeSet<>();
        for (String atom : atoms) {
            if (atom.equals(open) || prerequisitesOutside(atom, Set.of(), structural).contains(open)) blocked.add(atom);
            else passed.add(atom);
        }
        return new Waiting(open, passed, blocked, all);
    }

    /** Stores a pass for every atomic goal of the set. */
    private List<Mastery> credit(Learner learner, Set<String> ids, Map<String, LearningGoal> structural) {
        List<Mastery> credited = new ArrayList<>();
        for (String id : ids) {
            if (structural.get(id) != null && !"cluster".equals(structural.get(id).getType())) credited.add(new Mastery(learner, id, 1.0));
        }
        masteries.saveAllAndFlush(credited);
        return credited;
    }

    /** The regular targets of a focus, as the backend computes them for broader and child options. */
    private Set<String> targetAtoms(List<String> focus, Object projection) {
        return ReflectionTestUtils.invokeMethod(target(), "projectedAtomicTargetIds", List.copyOf(focus), projection);
    }

    private List<String> focus() {
        return plannedGoals.findByLearner_SkillpilotId(learnerId).stream().map(PlannedGoal::getGoalId).toList();
    }

    /** The structure children of a section of an authored view, in document order. */
    @SuppressWarnings("unchecked")
    private List<String> childSections(Path viewFile, String node) throws Exception {
        Map<String, Object> view = mapper.readValue(viewFile.toFile(), Map.class);
        List<Map<String, Object>> pending = new ArrayList<>((List<Map<String, Object>>) view.get("rootNodes"));
        while (!pending.isEmpty()) {
            Map<String, Object> current = pending.removeFirst();
            List<Map<String, Object>> children = current.get("children") instanceof List<?> list
                    ? (List<Map<String, Object>>) list : List.of();
            if ("structure".equals(current.get("kind")) && node.equals(current.get("id"))) {
                return children.stream().filter(child -> "structure".equals(child.get("kind")))
                        .map(child -> (String) child.get("id")).toList();
            }
            pending.addAll(children);
        }
        throw new AssertionError("no section " + node + " in " + viewFile);
    }

    /** The atomic goals a goal requires outside a set, transitively, a requirement on a cluster counting for its atoms. */
    private static Set<String> prerequisitesOutside(String id, Set<String> inside, Map<String, LearningGoal> structural) {
        Set<String> found = new TreeSet<>();
        Set<String> seen = new HashSet<>();
        List<String> pending = new ArrayList<>(List.of(id));
        while (!pending.isEmpty()) {
            LearningGoal goal = structural.get(pending.removeLast());
            if (goal == null || goal.getRequires() == null || !seen.add(goal.getId())) continue;
            for (String required : goal.getRequires()) {
                for (String atom : atoms(required, structural)) {
                    if (!inside.contains(atom) && found.add(atom)) pending.add(atom);
                }
            }
        }
        return found;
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

    private Object target() {
        return AopTestUtils.getUltimateTargetObject(learnerService);
    }

    private Object projection(Learner learner) {
        return ReflectionTestUtils.invokeMethod(target(), "getGoalProjection", learner.getSelectedCurriculum(),
                learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private List<List<String>> published() throws Exception {
        List<List<String>> published = new ArrayList<>();
        read(ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()).path("navigationOptions").forEach(option -> {
            List<String> goalIds = new ArrayList<>();
            option.path("goalIds").forEach(id -> goalIds.add(id.asText()));
            published.add(goalIds);
        });
        return published;
    }

    private Learner createLearner() throws Exception {
        return createLearner(Map.of("selected", true, "filterId", "DE-HE", "stage", "SekI", "durationModel", "G9"));
    }

    private Learner createLearner(Map<String, Object> scope) throws Exception {
        learnerId = "strict-focus-" + UUID.randomUUID();
        Learner learner = new Learner();
        learner.setSkillpilotId(learnerId);
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, new LinkedHashMap<>(scope));
        config.put(MATHEMATICS, Map.of("selected", true));
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        return learners.saveAndFlush(learner);
    }

    private void newChat() throws Exception {
        session = sessions.createFirstPartyLaunch(learnerId, new ClaudeV1CoachStartRequest("de", "web-start")).learningSessionId();
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(session, "unused",
                List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ),
                        new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_WRITE))));
        JsonNode pending = context().path("completionContract").path("receiptCapability");
        if (pending.isTextual()) read(ClaudeV1CompletionContractRegistry.TOOL_CONFIRM, Map.of("receiptCapability", pending.asText()));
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

    private static List<String> frontierIds(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false).map(entry -> entry.path("id").asText()).toList();
    }

    /** The frontier entries the coach read marks as the backend's AutoPilot choice. */
    private static List<String> marked(JsonNode context) {
        return StreamSupport.stream(context.path("frontier").spliterator(), false)
                .filter(entry -> entry.path("autopilotChoice").asBoolean(false)).map(entry -> entry.path("id").asText()).toList();
    }

    private static String guidanceState(JsonNode context) {
        return context.path("learningPlanToday").path("guidance").path("state").asText();
    }
}
