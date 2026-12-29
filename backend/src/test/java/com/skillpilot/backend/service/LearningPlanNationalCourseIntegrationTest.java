package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.skillpilot.backend.api.LearnerDataDTO;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.SignedLearnerDataDTO;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.curriculumpackage.PackageCompositionViewState;
import com.skillpilot.backend.domain.LearnerLearningPlan;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Stream;
import java.util.zip.GZIPInputStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

/** Save with the actual national course before the cut. Reopen the same H2 row with the current course. */
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:plan-former-view-section;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
    "spring.jpa.show-sql=false"
})
@ActiveProfiles("test")
class LearningPlanNationalCourseIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String CHEMISTRY = "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0";
    private static final String BIOLOGY = "08a43a1b-d97e-522c-9dfa-c950a493364e";
    private static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    private static final String POLITICS = "51b60137-46e8-5498-973e-ea38bb32f327";
    /** The common course gave two courses of Economics new view IDs. All other courses without a Land kept theirs. */
    private static final Map<String, String> EARLIER_VIEW_IDS = Map.of(
            "de-de-gym-economics-gk", "de-gym-economics-de-de-gym-economics-gk.view-company-finance-consumer-labour48"
                    + "-current597-20261010-author-v1",
            "de-de-gym-economics-lk", "de-gym-economics-de-de-gym-economics-lk.view-company-finance-consumer-labour48"
                    + "-current597-20261010-author-v1");
    private static final String SERIES = "12a8dffc-dea7-5f2c-b490-2a1a2bb6901b";
    private static final String MEAN_RATE = "ae20183e-92b5-5521-b8e0-9a8662cf51f5";
    @Autowired LandscapeProperties curriculum;
    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository owners;
    @Autowired LearnerLearningPlanRepository storedPlans;
    @Autowired LearnerClientStateRepository clientState;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository focus;
    @Autowired PlatformTransactionManager transactions;
    @Autowired LandscapeService catalog;
    @Autowired GoalMappingService mapping;
    @Autowired DeckResourceService decks;
    @Autowired CompositionViewService views;
    @Autowired ObjectMapper json;

    record Move(String subject, String landscape, String view, String formerSection,
            String done, String next, String firstUnit, String secondUnit) {
        String section(String node) { return "composition:" + view + ":structure:" + node; }
    }

    /** The address as a plan from before the cut holds it. */
    private static String earlierAddress(String address) {
        return withViews(address, Map.Entry::getKey, Map.Entry::getValue);
    }

    /** The address as today's course names the same section. */
    private static String todaysAddress(String address) {
        return withViews(address, Map.Entry::getValue, Map.Entry::getKey);
    }

    private static String withViews(String address, Function<Map.Entry<String, String>, String> from,
            Function<Map.Entry<String, String>, String> to) {
        int node = address == null ? -1 : address.indexOf(":structure:");
        if (node < 0) return address;
        String view = address.substring(0, node);
        for (var id : EARLIER_VIEW_IDS.entrySet()) view = view.replace(from.apply(id), to.apply(id));
        return view + address.substring(node);
    }

    /** The block as today's course reads it. */
    private static LearnerLearningPlanApi.Block readToday(LearnerLearningPlanApi.Block block) {
        return LearnerLearningPlanService.withUnitFoci(List.of(block),
                LearningPlanNationalCourseIntegrationTest::todaysAddress).getFirst();
    }

    /** Both courses read the section alike, each under its own ID of the view. */
    private void assertSameSection(CompositionViewService previous, String address) {
        var before = previous.resolveStructureReference(address);
        String current = todaysAddress(before.syntheticGoalId());
        assertThat(views.resolveStructureReference(address)).isEqualTo(views.resolveStructureReference(current))
                .isEqualTo(new CompositionViewService.CompositionStructureResolution(current,
                        views.structureReferenceViewId(current), before.nodeId(), before.label(),
                        before.referencedGoalIds(), before.labelEn()));
    }

    static Stream<Move> moves() {
        return Stream.of(
                // Interpreting a derivative and finding a tangent now lie in different terms.
                new Move("mathematik", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "de-de-gym-math-gk",
                        "analysis-basics-topics-topic-fa273adc-25c0-4ba7-90da-57e68c59390e",
                        "b1dcc191-d046-50de-984a-ee5c17157628", "0264591c-fdd7-41c6-9fb9-7cb3a03f7658",
                        "ead4ee87-f5dc-5707-a0ae-2b2385b48d74", "4d5e034c-513d-59f6-888f-4bd03227ab74"),
                // Dispersion and mixing colours now have separate units.
                new Move("physik", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", "de-de-gym-physics-gk",
                        "physics-seki-colour",
                        "a4681378-ade4-4f20-bf77-fb020469510f", "cdab9fd1-5054-4a7e-8c9a-4474062ddd23",
                        "30ee074b-0e3a-552e-9ffb-11226fd627d0", "380c1c2f-51aa-5df1-8fd5-37f3c8abec81"),
                // Reading a source starts in year 9. Working through a complex one follows in E2.
                new Move("chemie", CHEMISTRY, "de-de-gym-chemistry-gk",
                        "de-de-gym-chemistry-gk-direct-acquisition-foundations-20261016",
                        "5b1bb5d9-07b1-5ba9-b320-cc97be917c60", "ac8b6c0f-98b2-5092-806d-d9498efbfa35",
                        "030fee39-9bb8-584d-9efc-30564b038c34", "6056b435-f6e7-5833-953c-3770a9d708e2"),
                // The gene as a carrier of information opens genetics. Mutagens follow where cells repair their DNA.
                new Move("biologie", BIOLOGY, "de-de-gym-biology-gk",
                        "biology-genetic-information-models",
                        "ac9e824f-003c-50ac-8751-2b8456004c63", "3a0d6c82-f9f0-5ad1-bb0b-b948e4450d04",
                        "0fc49f13-3bc0-5d9b-8b03-c1598883056d", "0b2d18be-5851-559f-96f5-e5526588f333"),
                // How a contract comes about and what a buyer may claim now have units of their own.
                new Move("wirtschaft", ECONOMICS, "de-de-gym-economics-gk", "economics-e-phase",
                        "78eeb8fe-fd5c-5d21-81be-75c3990fc4b5", "a2eda0df-6c5e-5fb5-bc64-8f6127eae50b",
                        "651fc441-6c50-5968-a0e8-31d66c6d45f0", "d53debd1-34fb-5c2b-928e-05ca71b01020"));
    }

    @ParameterizedTest
    @MethodSource("moves")
    void theSavedPlanKeepsItsSelectionDatesAndNextStep(Move move, @TempDir Path directory) throws Exception {
        CompositionViewService previous = previousCourse(move.subject(), directory);
        String original = earlierAddress(move.section(move.formerSection()));
        assertThat(previous.findChildScopeOptions(original, Map.of())).isNotEmpty();
        assertThat(views.findChildScopeOptions(original, Map.of())).isEmpty();
        assertSameSection(previous, original);
        assertThat(views.resolveStructureReference(original + "-unknown")).isNull();
        // Chemistry named this section after each course. The combined course folds the two into one.
        String combined = earlierAddress("composition:merged:" + move.view().replace("-gk", "-lk") + "+" + move.view()
                + ":structure:" + move.formerSection().replace("chemistry-gk-", "chemistry-gk-lk-"));
        // Biology had no advanced course without a Land before 25 December 2026, so no plan names a combined one.
        if (BIOLOGY.equals(move.landscape())) assertThat(views.resolveStructureReference(combined)).isNull();
        else assertSameSection(previous, combined);

        String id = createLearner(move.landscape(), false);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("auswahl", "learning", original, "Mein Lernplan",
                day.minusDays(6), day, null, List.of(move.done(), move.next()), List.of(original), true);
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                previous, json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        var saved = new TransactionTemplate(transactions).execute(status -> {
            assertThat(before.getLearningPlanFocusAtomicGoalIds(id, move.landscape(), List.of(original)))
                    .contains(move.done(), move.next());
            oldPlans.upsert(id, move.landscape(), new LearnerLearningPlanApi.UpsertRequest(
                    0L, "Plan", List.of(block)), day);
            beforeMigration(id, move.landscape());
            assertThat(creditPrerequisites(id, move.next())).contains(move.done());
            return oldPlans.getPlan(id, move.landscape(), day);
        });
        assertThat(saved.stale()).isFalse();
        assertThat(saved.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(move.next()));
        assertThat(saved.blocks()).containsExactly(block);
        String stored = stored(id, move);
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(id, move.landscape(), List.of(move.section(move.firstUnit()))))
                .contains(move.done()).doesNotContain(move.next());
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(id, move.landscape(), List.of(move.section(move.secondUnit()))))
                .contains(move.next()).doesNotContain(move.done());

        var read = plans.getPlan(id, move.landscape(), day);
        assertThat(read.stale()).isFalse();
        assertThat(read.planId()).isEqualTo(saved.planId());
        assertThat(read.revision()).isEqualTo(saved.revision());
        assertThat(read.blocks()).containsExactly(readToday(block));
        assertThat(read.nextEligibleGoal()).isEqualTo(saved.nextEligibleGoal());
        var resumed = plans.resumeExplicitly(id, new LearnerLearningPlanApi.ReconcileRequest(day));
        assertThat(resumed.planId()).isEqualTo(saved.planId());
        assertThat(resumed.state().activeGoal().id()).isEqualTo(move.next());
        assertThat(learners.getMastery(id)).containsEntry(move.done(), 1.0).doesNotContainKey(move.next());
        assertThat(stored(id, move)).isEqualTo(stored);
        var edit = plans.upsert(id, move.landscape(),
                new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Plan", read.blocks()), day);
        assertThat(edit.revision()).isEqualTo(saved.revision() + 1);
        assertThat(edit.blocks()).containsExactly(readToday(block));

        // A reused address still exposes the new root and today's choices for a completely new plan.
        String root = move.section(switch (move.subject()) {
            case "mathematik" -> "math-root";
            case "physik" -> "physics-root";
            case "biologie" -> "biology-root";
            case "wirtschaft" -> "economics-root";
            default -> "chemistry-root";
        });
        var today = views.resolveStructureReference(root);
        assertThat(today.referencedGoalIds())
                .isNotEqualTo(previous.resolveStructureReference(earlierAddress(root)).referencedGoalIds());
        assertThat(views.findRootScopeOptions(move.view())).contains(today);
        String fresh = createLearner(move.landscape(), false);
        var selected = new LearnerLearningPlanApi.Block("neu", "learning", root, "Neuer Plan",
                day.minusDays(6), day, null, List.of(move.next()), List.of(root), true);
        plans.upsert(fresh, move.landscape(), new LearnerLearningPlanApi.UpsertRequest(0L, "Neu", List.of(selected)), day);
        creditPrerequisites(fresh, move.next());
        var current = plans.getPlan(fresh, move.landscape(), day);
        assertThat(current.stale()).isFalse();
        assertThat(current.blocks()).containsExactly(selected);
        assertThat(current.nextEligibleGoal()).isEqualTo(saved.nextEligibleGoal());
    }

    record EarlierTarget(String subject, String landscape, String view, String section, String goal) {
        boolean lower() { return view.contains("-seki-"); }
    }

    static Stream<EarlierTarget> earlierTargets() {
        return Stream.of(
                // Simulation moves to the upper stage. Sequences leave the common course.
                new EarlierTarget("mathematik", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "de-de-gym-seki-math",
                        "j10-multistage-experiments-seki-j10", "e55edcb9-2184-4a24-890e-70cc91028990"),
                // A required preparation in the former lower course was also a plannable goal.
                new EarlierTarget("mathematik", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "de-de-gym-seki-math",
                        "math-acquisition-sekii-e-required-foundations-content-bc68c585-3b1d-4c94-8a2b-c10a4dcdb4e8",
                        MEAN_RATE),
                new EarlierTarget("mathematik", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "de-de-gym-math-gk",
                        "math-root", "67c4d6f8-45fc-53d5-8c95-a4c423e421a6"),
                new EarlierTarget("mathematik", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "de-de-gym-math-gk",
                        SERIES, "74b5a01b-c086-51d0-bc66-046029c92ef7"),
                // Measurement errors and length contraction are no longer targets at those levels.
                new EarlierTarget("physik", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", "de-de-gym-seki-physics",
                        "physics-seki-measurement-foundations", "8aff7aac-321b-5172-ac55-877876bfd2cd"),
                new EarlierTarget("physik", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", "de-de-gym-physics-gk",
                        "physics-root", "0c305cf9-3923-51cf-a9ae-5849edc99c9f"),
                // Oxidation numbers move to E1. The structure of benzene belongs to the advanced course.
                new EarlierTarget("chemie", CHEMISTRY, "de-de-gym-seki-chemistry",
                        "de-de-gym-seki-chemistry-source-backed-acid-redox-acquisition",
                        "4961130b-1ee8-58f2-a319-dff0a864db6a"),
                new EarlierTarget("chemie", CHEMISTRY, "de-de-gym-chemistry-gk",
                        "chemistry-root", "4bdbdf32-3021-5a0a-b412-b611166b2d21"),
                // Preimplantation diagnosis is an extension of the new Biology course.
                new EarlierTarget("biologie", BIOLOGY, "de-de-gym-biology-gk",
                        "biology-root", "10a8dac7-65c8-5f85-a944-3e2a7d2c6028"),
                // The balance sheet moves to Q1. The return of a portfolio belongs to the advanced course.
                new EarlierTarget("wirtschaft", ECONOMICS, "de-de-gym-seki-economics",
                        "economics-seki", "04c17efe-4451-52bd-8116-1042d1501c41"),
                new EarlierTarget("wirtschaft", ECONOMICS, "de-de-gym-economics-gk",
                        "economics-root", "7a2435f2-0ce7-5179-81a5-2ef5c313e3dd"));
    }

    enum Focus { SECTION, DIRECT, MULTIPLE, NONE, CLUSTER }

    static Stream<Arguments> earlierSelections() {
        return earlierTargets().flatMap(example -> {
            if (SERIES.equals(example.section())) return Stream.of(Arguments.of(example, Focus.CLUSTER));
            var forms = example.lower() && !MEAN_RATE.equals(example.goal())
                    ? Stream.of(Focus.SECTION, Focus.DIRECT, Focus.MULTIPLE, Focus.NONE) : Stream.of(Focus.SECTION);
            return forms.map(form -> Arguments.of(example, form));
        });
    }

    @ParameterizedTest
    @MethodSource("earlierSelections")
    void onlyTheLearnerWhoCapturedTheFormerTargetCanContinueIt(EarlierTarget example, Focus form,
            @TempDir Path directory) throws Exception {
        String subject = example.landscape();
        String goal = example.goal();
        String section = earlierAddress("composition:" + example.view() + ":structure:" + example.section());
        List<String> atoms = form == Focus.MULTIPLE
                ? List.of(catalog.getGoalDefinition(goal).getRequires().getFirst(), goal) : List.of(goal);
        String root = switch (form) {
            case SECTION -> section;
            case CLUSTER -> example.section();
            case DIRECT, MULTIPLE -> atoms.getFirst();
            case NONE -> null;
        };
        List<String> roots = switch (form) {
            case SECTION -> List.of(section);
            case MULTIPLE -> atoms;
            case CLUSTER, DIRECT, NONE -> null;
        };
        String id = createLearner(subject, example.lower());
        String other = createLearner(subject, example.lower());
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("auswahl", "learning", root, "Mein Lernplan",
                day.minusDays(6), day, null, atoms, roots, true);
        var previous = previousCourse(example.subject(), directory);
        var priorCatalog = MEAN_RATE.equals(goal) ? formerCardRequirement(directory) : catalog;
        var before = new LearnerService(owners, clientState, masteries, focus, priorCatalog, mapping, decks,
                previous, json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, priorCatalog);
        var saved = new TransactionTemplate(transactions).execute(status -> {
            assertThat(before.getPlanningScope(id, subject).scopeAtomicGoalIds()).contains(goal);
            oldPlans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(block)), day);
            beforeMigration(id, subject);
            creditPrerequisites(id, goal);
            return oldPlans.getPlan(id, subject, day);
        });
        assertThat(saved.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(goal));
        var read = plans.getPlan(id, subject, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(readToday(block));
        assertThat(read.nextEligibleGoal()).isEqualTo(saved.nextEligibleGoal());
        assertThat(learners.getPlanningScope(other, subject).scopeAtomicGoalIds()).doesNotContain(goal);
        assertThatThrownBy(() -> plans.upsert(other, subject, new LearnerLearningPlanApi.UpsertRequest(
                0L, "Neuer Plan", List.of(block)), day)).isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode().is4xxClientError()).isTrue());
        // The saved selection can be kept under its own focus only.
        assertThatThrownBy(() -> learners.validateLearningPlanBlockFoci(id, subject, List.of(block)))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode().value()).isEqualTo(400));
        // An existing plan cannot transfer this permission between an unfocused and a direct selection.
        if (form == Focus.DIRECT || form == Focus.NONE) {
            if (form == Focus.DIRECT && example.subject().equals("mathematik")) {
                // An edit cannot drop the only earlier atom but retain it as an extra root of a new focus.
                String regular = "624764d6-becd-5f9b-ada3-0d4f9d143073";
                assertThat(learners.getPlanningScope(other, subject).scopeAtomicGoalIds()).contains(regular);
                var mixed = new LearnerLearningPlanApi.Block("neu", "learning", goal, "Geändert",
                        block.startDate(), block.endDate(), null, List.of(regular), List.of(goal, regular), true);
                assertThatThrownBy(() -> plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(
                        read.revision(), "Plan", List.of(mixed)), day)).isInstanceOf(ResponseStatusException.class);
            }
            var changed = new LearnerLearningPlanApi.Block(block.id(), "learning", root == null ? goal : null,
                    block.title(), block.startDate(), block.endDate(), null, atoms, null, true);
            assertThatThrownBy(() -> plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(
                    read.revision(), "Plan", List.of(changed)), day)).isInstanceOfSatisfying(ResponseStatusException.class,
                            error -> assertThat(error.getStatusCode().value()).isEqualTo(400));
        }
        if (example.lower()) {
            var backup = backupRoundTrip(id, false);
            learners.importLearner(other, backup);
            var restored = plans.getPlan(other, subject, day);
            assertThat(restored.stale()).isFalse();
            assertThat(restored.blocks()).containsExactly(block);
            assertThat(restored.nextEligibleGoal()).isEqualTo(saved.nextEligibleGoal());
        }
        assertThat(learners.getMastery(id)).doesNotContainKey(goal);
        var resumed = plans.resumeExplicitly(id, new LearnerLearningPlanApi.ReconcileRequest(day));
        assertThat(resumed.planId()).isEqualTo(read.planId());
        assertThat(resumed.state().activeGoal().id()).isEqualTo(goal);
        assertThat(learners.getMastery(id)).doesNotContainKey(goal);
        if (form == Focus.DIRECT) {
            assertThat(learners.getStoredLearningPlanFocus(id, subject)).containsExactly(goal);
            var original = owners.findById(id).orElseThrow().getPersonalCurriculum();
            Map<String, Object> config = json.readValue(original, new TypeReference<>() {});
            config.remove("__skillpilotPersonalizationFlow");
            learners.setPersonalCurriculum(id, config, null, null);
            assertThat(owners.findById(id).orElseThrow().getActiveGoalId()).isEqualTo(goal);
            assertThat(learners.getStoredLearningPlanFocus(id, subject)).containsExactly(goal);
            learners.importLearner(other, learners.exportLearner(id));
            assertThat(learners.getStoredLearningPlanFocus(other, subject)).containsExactly(goal);
        }
        var edit = plans.upsert(id, subject,
                new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Plan", read.blocks()), day);
        assertThat(edit.blocks()).containsExactly(readToday(block));
        assertThat(plans.getPlan(id, subject, day).stale()).isFalse();
        if (form == Focus.DIRECT) {
            var backup = backupRoundTrip(id, true);
            assertThat(backup.data().learningPlans().getFirst().nationalCourseHistory()).isNotEmpty();
            learners.importLearner(other, backup);
            assertThat(plans.getPlan(other, subject, day).stale()).isFalse();
            assertThat(learners.getStoredLearningPlanFocus(other, subject)).containsExactly(goal);
        }
        if (form == Focus.NONE && "mathematik".equals(example.subject())) {
            // Both are regular in the new upper course. Only the simulation was captured in the old lower course.
            selectCourse(other, config(subject, "SekII", "GK"));
            var upper = plans.getPlan(other, subject, day);
            var mixed = new LearnerLearningPlanApi.Block("neu", "learning", null, "Ergänzt",
                    block.startDate(), block.endDate(), null, List.of(MEAN_RATE, goal), null, true);
            plans.upsert(other, subject, new LearnerLearningPlanApi.UpsertRequest(upper.revision(), "Plan", List.of(mixed)), day);
            var backup = backupRoundTrip(other, true);
            assertThat(backup.data().learningPlans().getFirst().nationalCourseHistory())
                    .containsExactly(new LearnerLearningPlanApi.EarlierSelection(List.of(), List.of(goal)));
            String recipient = createLearner(subject, true);
            learners.importLearner(recipient, backup);
            selectCourse(recipient, config(subject, "SekI", "GK"));
            assertThat(learners.getPlanningScope(recipient, subject).scopeAtomicGoalIds())
                    .contains(goal).doesNotContain(MEAN_RATE);
        }
        plans.removePlan(id, subject, edit.revision());
        assertThat(learners.getPlanningScope(id, subject).scopeAtomicGoalIds()).doesNotContain(goal);
    }

    // The writer uses the actual old course. Model the pre-050 database, which has no history column.
    private void beforeMigration(String id, String subject) {
        var row = storedPlans.findByLearner_SkillpilotIdAndLandscapeId(id, subject).orElseThrow();
        row.setNationalCourseHistory(null);
        storedPlans.saveAndFlush(row);
    }

    private SignedLearnerDataDTO backupRoundTrip(String id, boolean withHistory) throws Exception {
        var backup = learners.exportLearner(id);
        var bytes = json.writeValueAsBytes(backup);
        var plan = json.readTree(bytes).path("data").path("learningPlans").get(0);
        assertThat(plan.has("nationalCourseHistory")).isEqualTo(withHistory);
        if (!withHistory) assertThat(plan.size()).isEqualTo(3);
        return json.readValue(bytes, SignedLearnerDataDTO.class);
    }

    private void selectCourse(String id, String config) {
        var learner = owners.findById(id).orElseThrow();
        learner.setPersonalCurriculum(config);
        owners.saveAndFlush(learner);
    }

    @Test
    void aPassiveReferenceInTheSameSectionIsNotEvidenceOfAnEarlierPreparation() {
        String subject = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
        String section = "composition:de-he-gym-math-gk-g9:structure:he-upper-0-e-1";
        String symbols = "9278bc5e-a77f-5f72-8636-0d0d3e3d32ae";
        String tangent = "06bdbecb-53e0-5ac3-992f-d6fd20555b59";
        assertThat(views.resolveStructureReference(section).referencedGoalIds()).contains(symbols, tangent);
        assertThat(views.formerSectionGoals(section, subject)).containsExactly(symbols);
    }

    static Stream<Arguments> regionalChanges() {
        return Stream.of(
                Arguments.of("68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "9278bc5e-a77f-5f72-8636-0d0d3e3d32ae",
                        "DE-HE", "de-he-gym-math-gk-g9", "G9"),
                Arguments.of("7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", "ad62f563-4fee-5399-8d9c-03a214658aa9",
                        "DE-RP", "de-rp-gym-physics-gk", null));
    }

    @ParameterizedTest
    @MethodSource("regionalChanges")
    void aNewNationalPlanCannotReactivateAnEarlierPreparationInALand(
            String subject, String goal, String jurisdiction, String view, String duration) throws Exception {
        String id = createLearner(subject, false);
        String other = createLearner(subject, false);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("neu", "learning", goal, "Auswahl",
                day.minusDays(6), day, null, List.of(goal), null, true);
        var request = new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(block));
        assertThat(plans.upsert(id, subject, request, day).stale()).isFalse();
        learners.importLearner(other, backupRoundTrip(id, true));
        Map<String, Map<String, Object>> config = json.readValue(config(subject, "CrossStage", "GK"), new TypeReference<>() {});
        config.get(ROOT).put("filterId", jurisdiction);
        if (duration != null) config.get(ROOT).put("durationModel", duration);
        assertThat(views.hasPreparationHistory(view)).isTrue();
        assertThat(new CompositionViewService(mock(PackageCompositionViewState.class)).hasPreparationHistory(view)).isFalse();
        for (String learner : List.of(id, other)) {
            selectCourse(learner, json.writeValueAsString(config));
            assertThat(learners.getPlanningScope(learner, subject).scopeAtomicGoalIds()).doesNotContain(goal);
            assertThat(plans.getPlan(learner, subject, day).nextEligibleGoal()).isNull();
        }
    }

    @Test
    void renamingTheEarlierPlanInAnotherCourseKeepsTheOriginalSelection(@TempDir Path directory) throws Exception {
        String subject = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
        String goal = "67c4d6f8-45fc-53d5-8c95-a4c423e421a6";
        String gk = "composition:de-de-gym-math-gk:structure:math-root";
        String lk = "composition:de-de-gym-math-lk:structure:math-root";
        String id = createLearner(subject, false);
        String other = createLearner(subject, false);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("auswahl", "learning", gk, "Reihen",
                day.minusDays(6), day, null, List.of(goal), List.of(gk), true);
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                previousCourse("mathematik", directory), json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            oldPlans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(block)), day);
            beforeMigration(id, subject);
            creditPrerequisites(id, goal);
        });
        var original = plans.getPlan(id, subject, day);
        assertThat(original.stale()).isFalse();
        String basic = config(subject, "CrossStage", "GK");
        String advanced = config(subject, "CrossStage", "LK");
        selectCourse(id, advanced);
        var inAdvanced = plans.getPlan(id, subject, day);
        assertThat(inAdvanced.stale()).isFalse();
        assertThat(inAdvanced.blocks().getFirst().focusGoalIds()).containsExactly(lk);
        var renamed = plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(
                inAdvanced.revision(), "Umbenannt", inAdvanced.blocks()), day);
        assertThat(renamed.stale()).isFalse();
        var backup = backupRoundTrip(id, true);
        learners.importLearner(other, backup);
        for (String learner : List.of(id, other)) {
            selectCourse(learner, basic);
            var returned = plans.getPlan(learner, subject, day);
            assertThat(returned.stale()).isFalse();
            assertThat(returned.blocks()).containsExactly(block);
            assertThat(returned.nextEligibleGoal()).isEqualTo(original.nextEligibleGoal());
            assertThat(plans.upsert(learner, subject,
                    new LearnerLearningPlanApi.UpsertRequest(returned.revision(), "Zurück", returned.blocks()), day)
                    .stale()).isFalse();
        }
        String recent = createLearner(subject, false);
        selectCourse(recent, advanced);
        plans.upsert(recent, subject, new LearnerLearningPlanApi.UpsertRequest(0L, "Neu", inAdvanced.blocks()), day);
        selectCourse(recent, basic);
        assertThat(learners.getPlanningScope(recent, subject).scopeAtomicGoalIds()).doesNotContain(goal);
        assertThat(plans.getPlan(recent, subject, day).nextEligibleGoal()).isNull();
    }

    @Test
    void aFormerUpperStagePlanCannotTurnPassiveReferencesIntoLowerStageGoals(@TempDir Path directory)
            throws Exception {
        String subject = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
        List<String> goals = List.of("0da13365-02c2-44f1-8a81-d524ca0ac3ae", "106417ed-80db-5490-a1ee-bb4160d3f2b4",
                "12260012-cf04-5409-b57d-f5b3a46d9126");
        String id = createLearner(subject, false);
        String lower = createLearner(subject, true);
        String upper = config(subject, "SekII", "LK");
        selectCourse(id, upper);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("auswahl", "learning", goals.getFirst(), "Stöße",
                day.minusDays(6), day, null, goals, goals, true);
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                previousCourse("physik", directory), json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            assertThat(before.getPlanningScope(lower, subject).scopeAtomicGoalIds()).doesNotContainAnyElementsOf(goals);
            assertThat(before.getPlanningScope(id, subject).scopeAtomicGoalIds()).containsAll(goals);
            oldPlans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(block)), day);
            beforeMigration(id, subject);
        });
        selectCourse(id, config(subject, "SekI", "GK"));
        assertThat(learners.getPlanningScope(id, subject).scopeAtomicGoalIds()).doesNotContainAnyElementsOf(goals);
        assertThat(plans.getPlan(id, subject, day).nextEligibleGoal()).isNull();
        selectCourse(id, upper);
        assertThat(plans.getPlan(id, subject, day).stale()).isFalse();
    }

    static Stream<EarlierTarget> changes() {
        return earlierTargets().filter(t -> t.section().endsWith("-root") || t.goal().startsWith("e55edcb9"));
    }

    @ParameterizedTest
    @MethodSource("changes")
    void changingCourseNeverTurnsANewSelectionIntoAnEarlierOne(EarlierTarget example) throws Exception {
        String subject = example.landscape();
        String goal = example.goal();
        String source = example.lower() ? config(subject, "SekII", "GK") : config(subject, "CrossStage", "LK");
        String target = config(subject, example.lower() ? "SekI" : "CrossStage", "GK");
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        for (boolean direct : List.of(true, false)) {
            String id = createLearner(subject, example.lower());
            String other = createLearner(subject, example.lower());
            assertThat(learners.getPlanningScope(id, subject).scopeAtomicGoalIds()).doesNotContain(goal);
            selectCourse(id, source);
            var block = new LearnerLearningPlanApi.Block("neu", "learning", direct ? goal : null, "Aktuell",
                    day.minusDays(6), day, null, List.of(goal), null, true);
            var saved = plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(block)), day);
            assertThat(saved.stale()).isFalse();
            var edit = plans.upsert(id, subject,
                    new LearnerLearningPlanApi.UpsertRequest(saved.revision(), "Neu", saved.blocks()), day);
            assertThat(edit.blocks()).containsExactly(block);
            var backup = backupRoundTrip(id, true);
            assertThat(backup.data().learningPlans().getFirst().nationalCourseHistory()).isEmpty();
            if (direct) {
                var altered = json.valueToTree(backup);
                ((com.fasterxml.jackson.databind.node.ObjectNode) altered.at("/data/learningPlans/0"))
                        .remove("nationalCourseHistory");
                var forged = json.treeToValue(altered, SignedLearnerDataDTO.class);
                assertThatThrownBy(() -> learners.importLearner(other, forged))
                        .isInstanceOf(ResponseStatusException.class).hasMessageContaining("Invalid data signature");
            }
            learners.importLearner(other, backup);
            for (String learner : List.of(id, other)) {
                assertThat(plans.getPlan(learner, subject, day).stale()).isFalse();
                selectCourse(learner, target);
                assertThat(learners.getPlanningScope(learner, subject).scopeAtomicGoalIds()).doesNotContain(goal);
                assertThat(plans.getPlan(learner, subject, day).nextEligibleGoal()).isNull();
                selectCourse(learner, source);
                assertThat(plans.getPlan(learner, subject, day).stale()).isFalse();
            }
        }
    }

    record OlderTask(String subject, String landscape, String view, String term, String collection,
            String goal, String task, String other) {
        String section(String node) { return "composition:" + view + ":structure:" + node; }
    }

    static Stream<OlderTask> olderTasks() {
        return Stream.of(
                new OlderTask("biologie", BIOLOGY, "de-de-gym-biology-gk", "biology-e1", "biology-e1-practice",
                        "11e90f71-a9a4-5a57-b619-ad5d81e81f96", "1b566274-a107-5ade-aee7-602e7413f562",
                        "21bca0dc-27b0-5fe7-8c33-0e1859174f90"),
                new OlderTask("biologie", BIOLOGY, "de-de-gym-biology-gk", "biology-q3", "biology-q3-practice",
                        "a227c96d-182d-5058-8764-30c027b536b6", "3368ad5a-1f5e-534c-aa25-b3b5d1fdceac",
                        "ea940ef2-de7c-5ffd-b43e-70e5c1f3c39a"),
                new OlderTask("chemie", CHEMISTRY, "de-de-gym-chemistry-gk", "chemistry-e2", "chemistry-e2-practice",
                        "ddb76915-4d63-5375-901d-4e659f5e9b09", "c91350bc-7d2e-523c-bd50-0324bccfcf98",
                        "2339b9b1-39c8-59f1-9108-c46966ecf1fd"),
                new OlderTask("chemie", CHEMISTRY, "de-de-gym-chemistry-gk", "chemistry-q3", "chemistry-q3-practice",
                        "07879ea2-b6a1-5eb3-b548-15d45bbcb227", "23fc54ce-3519-5292-af90-71bc869f4ff1",
                        "c31fa777-89c0-52f5-a6d9-d054027aabf5"),
                new OlderTask("mathematik", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "de-de-gym-math-gk",
                        "j9", "j9-practice", "3a69dab2-3fe8-5076-a980-5b7ac1bd1127",
                        "e086671c-9f55-5d8b-8467-b6390dc6a879", "8a360e18-c40f-5e77-a445-1311a8f8430e"),
                new OlderTask("physik", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", "de-de-gym-physics-gk",
                        "physics-j9", "physics-j9-practice", "dc55adac-91a5-5cc3-ab47-be008480616f",
                        "8670cff6-fe9c-5f7e-8cba-d170134965a6", "def74475-7126-5e55-8517-498951118f26"),
                new OlderTask("mathematik", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "de-de-gym-math-gk",
                        "math-e2", "math-e2-practice", "6517427b-cf4e-5ebf-9a76-e1035617687c",
                        "bbb340ed-1009-4966-ae96-bfea4437505a", "296fdd9f-59a4-5d3d-9512-cfc78c8ac3e0"),
                new OlderTask("physik", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", "de-de-gym-physics-gk",
                        "physics-e1", "physics-e1-practice", "19872eeb-cfb0-5251-9a54-faaccb780fe1",
                        "3c5bfda6-7bce-5857-ba47-51e2f367a034", "22561c66-3957-5d55-b07a-25de1f359930"),
                new OlderTask("mathematik", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "de-de-gym-math-gk",
                        "math-q2", "math-q2-practice", "85eda551-cfc1-52c6-a252-4c7394c1f7e6",
                        "22842d80-de9d-5dad-9819-6ae6e9ca61be", "9d59ab5b-3359-5ff6-8ece-c34c4869a608"),
                new OlderTask("physik", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", "de-de-gym-physics-gk",
                        "physics-q2", "physics-q2-practice", "a522c8c0-f3a4-5568-acae-3010ed9feb87",
                        "e0932fef-9e1c-5c95-b00c-7589e76d0e83", "7e2017d0-e76e-559c-bace-d5d7809a241f"),
                // Economics had one collection for all terms, and its ID contains the earlier ID of the view. A task moves
                // to the lowest section that holds every goal it examines. So the tasks in grade 8 examine goals of both
                // stages, those in Q1 goals of several terms of the upper stage.
                new OlderTask("wirtschaft", ECONOMICS, "de-de-gym-economics-gk", "economics-j8",
                        "unique-supplementary-practice-" + EARLIER_VIEW_IDS.get("de-de-gym-economics-gk"),
                        "a2eda0df-6c5e-5fb5-bc64-8f6127eae50b", "75f67cb9-70bf-5035-adff-05b22889916b",
                        "a1341d34-1f48-5985-a22d-27e155d471f7"),
                new OlderTask("wirtschaft", ECONOMICS, "de-de-gym-economics-gk", "economics-q1",
                        "unique-supplementary-practice-" + EARLIER_VIEW_IDS.get("de-de-gym-economics-gk"),
                        "04c17efe-4451-52bd-8116-1042d1501c41", "64276b0c-cc52-5482-bbf8-2412a3f6cde3",
                        "44555f3b-b9c9-5f86-a118-0bb04d37ef8e"));
    }

    static Stream<Arguments> plansWithOlderTasks() {
        return olderTasks().flatMap(example -> Stream.of(Arguments.of(example, true), Arguments.of(example, false)));
    }

    /** Since 25 December 2026 the older tasks of a finished half-year or grade leave the course without a Land. */
    @ParameterizedTest
    @MethodSource("plansWithOlderTasks")
    void aSavedPlanContinuesWithoutTheTasksThatLeftTheCourse(OlderTask example, boolean beforeTheCut,
            @TempDir Path directory) throws Exception {
        String subject = example.landscape();
        String term = example.section(example.term());
        String collection = example.section(example.collection());
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var topic = new LearnerLearningPlanApi.Block("stoff", "learning", term, "Stoff", day.minusDays(6), day, null,
                List.of(example.goal(), example.task()), List.of(term, collection), true);
        var tasks = new LearnerLearningPlanApi.Block("aufgaben", "learning", collection, "Weitere Aufgaben",
                day.plusDays(1), day.plusDays(7), null, List.of(example.other()), List.of(collection), true);
        var target = new LearnerLearningPlanApi.Block("fokus", "milestone", null, "Lernfokus", null, null,
                day.plusDays(9), null, List.of(example.goal(), collection), true);
        var request = new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(topic, tasks, target));
        String id = createLearner(subject, false);
        String other = createLearner(subject, false);
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                courseWithOlderTasks(example, directory), json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            assertThat(oldPlans.upsert(id, subject, request, day).stale()).isFalse();
            if (beforeTheCut) beforeMigration(id, subject);
            creditPrerequisites(id, example.goal());
            masteries.saveAndFlush(new Mastery(owners.findById(id).orElseThrow(), example.other(), 1.0));
        });
        String stored = storedPlans.findByLearner_SkillpilotIdAndLandscapeId(id, subject).orElseThrow().getBlocksJson();
        assertThat(stored).contains(example.task(), example.other(), collection);

        var remaining = new LearnerLearningPlanApi.Block("stoff", "learning", term, "Stoff", day.minusDays(6), day, null,
                List.of(example.goal()), List.of(term), true);
        var remainingTarget = new LearnerLearningPlanApi.Block("fokus", "milestone", null, "Lernfokus", null, null,
                day.plusDays(9), null, List.of(example.goal()), true);
        var read = plans.getPlan(id, subject, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(remaining, remainingTarget);
        assertThat(read.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(example.goal()));
        assertThat(plans.resumeExplicitly(id, new LearnerLearningPlanApi.ReconcileRequest(day)).state().activeGoal().id())
                .isEqualTo(example.goal());
        // Reading writes nothing. The passed task remains a result, although the course no longer offers it.
        assertThat(storedPlans.findByLearner_SkillpilotIdAndLandscapeId(id, subject).orElseThrow().getBlocksJson())
                .isEqualTo(stored);
        assertThat(learners.getMastery(id)).containsEntry(example.other(), 1.0).doesNotContainKey(example.task());
        // Nobody can plan these tasks anew.
        assertThat(learners.getPlanningScope(other, subject).scopeAtomicGoalIds())
                .contains(example.goal()).doesNotContain(example.task(), example.other());
        assertThatThrownBy(() -> plans.upsert(other, subject, request, day)).isInstanceOfSatisfying(
                ResponseStatusException.class, error -> assertThat(error.getStatusCode().is4xxClientError()).isTrue());
        // The same holds for a backup, for both courses at once and for the next edit.
        learners.importLearner(other, backupRoundTrip(id, !beforeTheCut));
        assertThat(plans.getPlan(other, subject, day).stale()).isFalse();
        assertThat(plans.getPlan(other, subject, day).blocks()).containsExactly(remaining, remainingTarget);
        assertThat(learners.getMastery(other)).containsEntry(example.other(), 1.0);
        selectCourse(id, config(subject, "CrossStage", "GK+LK"));
        var combined = plans.getPlan(id, subject, day);
        assertThat(combined.stale()).isFalse();
        assertThat(combined.blocks()).extracting(LearnerLearningPlanApi.Block::id).containsExactly("stoff", "fokus");
        assertThat(combined.blocks().getFirst().atomicGoalIds()).containsExactly(example.goal());
        selectCourse(id, config(subject, "CrossStage", "GK"));
        var edit = plans.upsert(id, subject,
                new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Umbenannt", read.blocks()), day);
        assertThat(edit.stale()).isFalse();
        assertThat(edit.blocks()).containsExactly(remaining, remainingTarget);
    }

    @ParameterizedTest
    @MethodSource("olderTasks")
    void aLandKeepsTheTasksThatLeftTheCourseWithoutALand(OlderTask example) throws Exception {
        String subject = example.landscape();
        String id = createLearner(subject, false);
        assertThat(learners.retiredGoalIds(owners.findById(id).orElseThrow(), subject))
                .contains(example.task(), example.other(), example.section(example.collection()));
        selectCourse(id, config("DE-HE", subject, "CrossStage", "GK"));
        // A Land cuts its course by its own curriculum, so its view says which of these tasks it still offers.
        var offered = new LinkedHashSet<>(NationalPlanHistory.withdrawnTasks(subject));
        offered.retainAll(learners.getPlanningScope(id, subject).scopeAtomicGoalIds());
        var retired = learners.retiredGoalIds(owners.findById(id).orElseThrow(), subject);
        assertThat(retired).doesNotContainAnyElementsOf(offered);
        assertThat(offered).isNotEmpty();
        // Only in Economics every Land took over the blocks of the common course. There most older tasks left it, too.
        if (ECONOMICS.equals(subject)) {
            assertThat(offered).doesNotContain(example.task());
            assertThat(retired).contains(example.task());
            assertThat(retired.contains(example.other())).isNotEqualTo(offered.contains(example.other()));
        } else {
            assertThat(offered).contains(example.other());
            assertThat(retired).doesNotContain(example.task(), example.other(), example.section(example.collection()));
        }
    }

    @ParameterizedTest
    @MethodSource("olderTasks")
    void aStoredFocusOnTheEmptiedCollectionLeadsBackToTheCourse(OlderTask example) throws Exception {
        String id = createLearner(example.landscape(), false);
        var learner = owners.findById(id).orElseThrow();
        learner.setFollowLearningPlans(false);
        learner.setActiveGoalId(example.task());
        owners.saveAndFlush(learner);
        focus.saveAndFlush(new PlannedGoal(learner, example.section(example.collection())));
        var state = learners.getLearnerState(id);
        assertThat(state.activeGoal()).isNull();
        assertThat(state.frontier()).isNotEmpty();
        assertThat(learners.getPlannedGoals(id)).isNotEmpty().doesNotContain(example.section(example.collection()));
    }

    /**
     * A folder of the course without a Land that was dissolved. Its blocks stand on their own in the same section.
     * Two goals lie in the folder, a third one outside it and in both courses.
     */
    record DissolvedFolder(String subject, String landscape, String view, String course, String folder,
            List<String> units, String done, String next, String outside) {
        String section(String node) { return "composition:" + view + ":structure:" + node; }
    }

    static Stream<DissolvedFolder> dissolvedFolders() {
        // Rows for each subject that dissolves a folder. These two held folders, not blocks.
        String mathematics = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
        String derivedAndIntegrated = "b9bbd2a8-1379-5ffb-817f-41467d48abef";
        return Stream.of(
                new DissolvedFolder("mathematik", mathematics, "de-de-gym-math-lk", "LK", "044ad03b-cc5d-52e8-992a-96d7df90f81a",
                        List.of("7b2b3c7c-6143-50e5-951a-412e072ea301", "dcb3e057-57cf-5a87-9e8a-e3e1dcd20fab"),
                        "54541d08-61cc-5a6d-b6d9-d0270a7d1949", "7bb3c312-f714-55e6-a31f-f31605a93760", derivedAndIntegrated),
                new DissolvedFolder("mathematik", mathematics, "de-de-gym-math-lk", "LK", "6d7f1579-aded-5890-a54b-3da0c900baa4",
                        List.of("19f43636-5559-5292-af65-90e4677c8f19", "7b01c59e-4a89-5ba0-bb10-22d80e06f906"),
                        "e7350739-c89f-5c7b-b4d1-717d6a767298", "164921f6-3bf7-5efc-a438-ea4759dca9ef", derivedAndIntegrated),
                // The Nernst equation, Faraday's laws and the overpotential do not need one another.
                new DissolvedFolder("chemie", CHEMISTRY, "de-de-gym-chemistry-lk", "LK",
                        "af3a2fef-fc3b-582a-acce-83a042349567", List.of("d28efb4f-1176-5464-ac8a-3cf26e003e7c",
                                "dded57ab-9641-5d87-82d2-c209930facdb", "78d0d286-27a4-5e80-89ba-224ec9cae32f"),
                        "b781745a-256e-52b2-8d86-c1072845ccdd", "0e3f849b-133d-57da-882c-0d67c3eb05b8",
                        "1dc15fa2-fca4-56b0-b5c1-4d215613dde0"),
                // The success rates of clinics do not need the beginning of development.
                new DissolvedFolder("biologie", BIOLOGY, "de-de-gym-biology-gk", "GK",
                        "cb81dc58-a0f9-5891-b693-e2c69f1ad347", List.of("cd014d61-f7a4-5a8c-a2cb-69a566ec1169",
                                "6794b54a-10f3-5723-b21f-702361052e8e", "7ad1091a-f1da-5583-a4f8-beecde0c63a5"),
                        "2517be3f-e42f-5e41-889d-70f00dc24686", "38c0259a-cba2-5305-a352-20023afc2dfc",
                        "11e90f71-a9a4-5a57-b619-ad5d81e81f96"),
                // Histones and the growth of tumours do not need one another.
                new DissolvedFolder("biologie", BIOLOGY, "de-de-gym-biology-lk", "LK",
                        "cdf75bc3-3dc3-5525-bf57-983cfd5e6c71", List.of("031c461c-b03e-5c5b-9bbf-5679d7ad225e",
                                "a8ed99a5-e03a-535d-8247-228f8a64a4ab"),
                        "99544494-1825-5fc1-8e23-56f0df808e56", "7f76ff0b-218b-568d-91df-20bbe2b156e2",
                        "11e90f71-a9a4-5a57-b619-ad5d81e81f96"));
    }

    /** A folder goes, its sections stay: a plan, a date, a focus and a backup that name the folder read it as them. */
    @ParameterizedTest
    @MethodSource("dissolvedFolders")
    void aSavedPlanReadsADissolvedFolderAsItsSections(DissolvedFolder example, @TempDir Path directory) throws Exception {
        String subject = example.landscape();
        String folder = example.section(example.folder());
        List<String> sections = example.units().stream().map(example::section).toList();
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var topic = new LearnerLearningPlanApi.Block("ordner", "learning", folder, "Ordner", day.minusDays(6), day, null,
                List.of(example.done(), example.next()), List.of(folder), true);
        var target = new LearnerLearningPlanApi.Block("fokus", "milestone", null, "Lernfokus", null, null,
                day.plusDays(9), null, List.of(example.next(), folder), true);
        var date = new LearnerLearningPlanApi.Block("termin", "milestone", null, "Termin", null, null,
                day.plusDays(12), null, List.of(folder), true);
        var request = new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(topic, target, date));
        String id = createLearner(subject, false);
        String other = createLearner(subject, false);
        for (String learner : List.of(id, other)) selectCourse(learner, config(subject, "CrossStage", example.course()));
        var earlier = courseWithFolder(example, directory);
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                earlier, json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            assertThat(oldPlans.upsert(id, subject, request, day).stale()).isFalse();
            creditPrerequisites(id, example.next());
            masteries.saveAndFlush(new Mastery(owners.findById(id).orElseThrow(), example.done(), 1.0));
        });
        String stored = storedPlans.findByLearner_SkillpilotIdAndLandscapeId(id, subject).orElseThrow().getBlocksJson();
        assertThat(stored).contains(folder);

        // The tree no longer shows the folder. Its address names the same goals as before.
        assertThat(earlier.findChildScopeOptions(folder, Map.of())).hasSameSizeAs(sections);
        assertThat(views.findChildScopeOptions(folder, Map.of())).isEmpty();
        assertThat(views.resolveStructureReference(folder).referencedGoalIds())
                .containsExactlyInAnyOrderElementsOf(earlier.resolveStructureReference(folder).referencedGoalIds());
        var state = mock(PackageCompositionViewState.class);
        when(state.findViewDocumentById(example.view())).thenReturn(views.findViewById(example.view()));
        assertThat(new CompositionViewService(state).resolveStructureReference(folder)).isNull();

        learners.importLearner(other, backupRoundTrip(id, true));
        for (String learner : List.of(id, other)) {
            var read = plans.getPlan(learner, subject, day);
            assertThat(read.stale()).isFalse();
            assertThat(read.blocks()).containsExactly(topic, target, date);
            assertThat(read.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(example.next()));
            assertThat(plans.resumeExplicitly(learner, new LearnerLearningPlanApi.ReconcileRequest(day)).state()
                    .activeGoal().id()).isEqualTo(example.next());
        }
        // Reading writes nothing. The next edit and both courses at once keep the plan.
        assertThat(storedPlans.findByLearner_SkillpilotIdAndLandscapeId(id, subject).orElseThrow().getBlocksJson())
                .isEqualTo(stored);
        var edit = plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(
                plans.getPlan(id, subject, day).revision(), "Umbenannt", List.of(topic, target, date)), day);
        assertThat(edit.stale()).isFalse();
        assertThat(edit.blocks()).containsExactly(topic, target, date);
        selectCourse(id, config(subject, "CrossStage", "GK+LK"));
        assertThat(plans.getPlan(id, subject, day).stale()).isFalse();
        selectCourse(id, config(subject, "CrossStage", example.course()));
        // A stored focus stays as well, and the learner sees the sections.
        var learner = owners.findById(id).orElseThrow();
        learner.setFollowLearningPlans(false);
        owners.saveAndFlush(learner);
        focus.deleteAll(focus.findByLearner_SkillpilotId(id));
        focus.saveAndFlush(new PlannedGoal(learner, folder));
        assertThat(learners.getLearnerState(id).frontier()).isNotEmpty();
        assertThat(learners.getPlannedGoals(id)).containsExactlyInAnyOrderElementsOf(sections);
        assertThat(focus.findByLearner_SkillpilotId(id)).extracting(PlannedGoal::getGoalId).containsExactly(folder);
        // A backup names the sections, so whoever restores it has the same focus.
        learners.importLearner(other, backupRoundTrip(id, true));
        assertThat(learners.getPlannedGoals(other)).containsExactlyInAnyOrderElementsOf(sections);
    }

    static Stream<DissolvedFolder> foldersOfTheAdvancedCourse() {
        return dissolvedFolders().filter(folder -> "LK".equals(folder.course()));
    }

    /** The GK holds no section of the folder. A date on the folder and on a goal of both courses keeps that goal. */
    @ParameterizedTest
    @MethodSource("foldersOfTheAdvancedCourse")
    void aCourseWithoutTheSectionsOfTheFolderReadsTheRestOfThePlan(DissolvedFolder example, @TempDir Path directory)
            throws Exception {
        String subject = example.landscape();
        String folder = example.section(example.folder());
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var topic = new LearnerLearningPlanApi.Block("ordner", "learning", folder, "Ordner", day.minusDays(6), day, null,
                List.of(example.done(), example.next()), List.of(folder), true);
        var mixed = new LearnerLearningPlanApi.Block("gemischt", "milestone", null, "Gemischt", null, null,
                day.plusDays(9), null, List.of(folder, example.outside()), true);
        var date = new LearnerLearningPlanApi.Block("termin", "milestone", null, "Termin", null, null,
                day.plusDays(12), null, List.of(folder), true);
        String id = createLearner(subject, false);
        selectCourse(id, config(subject, "CrossStage", "LK"));
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                courseWithFolder(example, directory), json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        var request = new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(topic, mixed, date));
        new TransactionTemplate(transactions).executeWithoutResult(status ->
                assertThat(oldPlans.upsert(id, subject, request, day).stale()).isFalse());

        selectCourse(id, config(subject, "CrossStage", "GK"));
        var read = plans.getPlan(id, subject, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::id).containsExactly("gemischt");
        assertThat(read.blocks().getFirst().focusGoalIds()).containsExactly(example.outside());
        // Nothing is rewritten: back in the LK the plan names the folder again.
        selectCourse(id, config(subject, "CrossStage", "LK"));
        assertThat(plans.getPlan(id, subject, day).stale()).isFalse();
        assertThat(plans.getPlan(id, subject, day).blocks()).containsExactly(topic, mixed, date);
    }

    record Topic(String stage, String section, int size, String cluster, int clusterSize) { }

    static Stream<Arguments> datedTopics() {
        return moves().flatMap(move -> {
            Topic topic = switch (move.subject()) {
                case "mathematik" -> new Topic("SekII", "composition:de-de-gym-sekii-math-gk:structure:"
                        + "math-source-b18ec043-d84d-5b88-a5cf-be01d620c98b-sekii-e", 5, SERIES, 2);
                case "physik" -> new Topic("CrossStage", "composition:de-de-gym-physics-gk:structure:"
                        + "physics-open-eb31f0a7-f6c0-5737-b09a-90ce3eff41b3", 3, "eb31f0a7-f6c0-5737-b09a-90ce3eff41b3", 3);
                // These three card decks left the course without a Land. Its own decks hold their cards.
                case "chemie" -> new Topic("SekII", "composition:de-de-gym-sekii-chemistry-gk:structure:"
                        + "chemistry-split3-compact-recall-9", 3, "4a98bbee-41cb-5aef-91c6-f18d7bf2a214", 10);
                // Each former section keeps a target today. A catalog cluster on genetic engineering does not.
                case "biologie" -> new Topic("CrossStage", null, 0, "ff5405a2-d329-580f-88ed-da184d06375e", 4);
                // The constitution belongs to politics. The upper stage alone had no view, so its topics were clusters.
                case "wirtschaft" -> new Topic("SekII", null, 0, "e6889216-722e-57a8-beba-a389fddd59e2", 0);
                default -> throw new IllegalArgumentException(move.subject());
            };
            var cluster = Arguments.of(move, topic.stage(), topic.cluster(), topic.clusterSize());
            return topic.section() == null ? Stream.of(cluster)
                    : Stream.of(Arguments.of(move, topic.stage(), topic.section(), topic.size()), cluster);
        });
    }

    @ParameterizedTest
    @MethodSource("datedTopics")
    void aDatedSectionWithNoRemainingTargetKeepsJustItsOriginalTopic(Move move,
            String stage, String section, int size, @TempDir Path directory) throws Exception {
        String subject = move.landscape();
        String id = createLearner(subject, false);
        String other = createLearner(subject, false);
        selectCourse(id, config(subject, stage, "GK"));
        selectCourse(other, config(subject, stage, "GK"));
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                previousCourse(move.subject(), directory), json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var topic = new LearnerLearningPlanApi.Block("termin", "milestone", null, "Prüfung",
                null, null, day.plusDays(2), null, List.of(section), true);
        var request = new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(topic));
        var goals = new TransactionTemplate(transactions).execute(status -> {
            var selected = new LinkedHashSet<>(before.getLearningPlanFocusAtomicGoalIds(id, subject, List.of(section)));
            // Tasks that left the course leave the topic as well.
            selected.removeAll(NationalPlanHistory.withdrawnTasks(subject));
            if (size > 0) {
                assertThat(selected).hasSize(size);
            } else {
                // The catalog of this subject is still growing. A task that is new since then was never in the topic.
                selected.retainAll(NationalPlanHistory.formerTargets("SekII".equals(stage)
                        ? move.view().replace("-gym-", "-gym-sekii-") : move.view()));
                assertThat(selected).isNotEmpty();
            }
            assertThat(oldPlans.upsert(id, subject, request, day).stale()).isFalse();
            beforeMigration(id, subject);
            return selected;
        });
        var ordinary = learners.getPlanningScope(other, subject).scopeAtomicGoalIds();
        assertThat(ordinary).doesNotContainAnyElementsOf(goals);
        assertThatThrownBy(() -> plans.upsert(other, subject, request, day)).isInstanceOf(ResponseStatusException.class);
        var read = plans.getPlan(id, subject, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(topic);
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(id, subject, List.of(section))).isEqualTo(goals);
        var edit = plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Termin", read.blocks()), day);
        assertThat(edit.stale()).isFalse();
        learners.importLearner(other, backupRoundTrip(id, true));
        assertThat(plans.getPlan(other, subject, day).stale()).isFalse();
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(other, subject, List.of(section))).isEqualTo(goals);
        // A card deck in the plan always shows its own count. It has to stay at nothing passed.
        var results = learners.getMastery(other);
        assertThat(goals).allSatisfy(goal -> assertThat(results.getOrDefault(goal, 0.0)).isZero());
    }

    // Actual addresses and selections from 8e801440fe. Insert them before the first read, without a history column.
    private static final String AGENDA_SETTING = "a3385cdf-8d2d-5651-a36a-c1425a26f539";
    private static final String ELECTORAL_SYSTEMS = "5d336c20-70ac-5f22-b676-58d3493a4609";
    private static final String SOCIAL_POLICY_DECK = "mem_de_gym_powi_market_social_policy";

    @ParameterizedTest
    @CsvSource({"DE-HE, GK", "DE-HE, LK", "DE-HE, GK+LK", "DE-HE,",
            "DE-NI, GK", "DE-NI, LK", "DE-NI, GK+LK", "DE-NI,"})
    void oneFormerPoliticsSectionReadsInTheLearnersCourse(String land, String course) throws Exception {
        String region = land.toLowerCase(Locale.ROOT);
        String base = region + "-gym-politics-economics";
        String node = ":structure:" + region.substring(3) + "-powi-q1";
        String old = "composition:" + base + "-crossstage" + node;
        String view = course == null || "GK+LK".equals(course) ? "merged:" + base + "-lk+" + base + "-gk"
                : base + "-" + course.toLowerCase(Locale.ROOT);
        String current = "composition:" + view + node;
        String second = "DE-NI".equals(land) ? ELECTORAL_SYSTEMS : "4e205cdf-f7e9-5aa4-9775-1cb24c635aec";
        assertThat(views.formerSectionGoals(current, POLITICS)).contains(AGENDA_SETTING, second);
        checkPoliticsSelection(land, "CrossStage", course, old, current, List.of(AGENDA_SETTING, second));
    }

    @Test
    void lowerStageOfHesseReadsTheRenamedPoliticsViewAndKeepsItsFormerDeck() throws Exception {
        String node = ":structure:de-he-powi-seki-root";
        String old = "composition:de-he-gym-politics-economics-seki" + node;
        String current = "composition:de-he-gym-seki-politics-economics" + node;
        checkPoliticsSelection("DE-HE", "SekI", null, old, current,
                List.of("21575a88-37f1-5b45-bca9-9c7bac3057be", SOCIAL_POLICY_DECK));
    }

    /** No exact stage view meant catalog clusters, including Sek I in Lower Saxony and every upper stage alone. */
    @ParameterizedTest
    @CsvSource({", SekI,", "DE-BY, SekI,", "DE-NI, SekI,",
            ", CrossStage, GK", ", CrossStage, LK", ", CrossStage, GK+LK",
            "DE-BY, CrossStage, GK", "DE-BY, CrossStage, LK", "DE-BY, CrossStage, GK+LK",
            ", SekII, GK", ", SekII, LK", ", SekII, GK+LK",
            "DE-BY, SekII, GK", "DE-BY, SekII, LK", "DE-BY, SekII, GK+LK",
            "DE-HE, SekII, GK", "DE-HE, SekII, LK", "DE-HE, SekII, GK+LK",
            "DE-NI, SekII, GK", "DE-NI, SekII, LK", "DE-NI, SekII, GK+LK"})
    void earlierPoliticsCatalogTopicsRemainPlanAndFocusRoots(String land, String stage, String course) throws Exception {
        boolean lower = "SekI".equals(stage);
        String topic = lower ? "bb341613-10ba-5d25-a331-36831bf766e3" : "bfb89889-8e70-5a5a-839e-9c711fd21940";
        var goals = lower ? List.of("71298797-aec5-5477-99c8-52d659d50bcc", "2356af89-e021-5d64-9525-00ab3de91b7a")
                : List.of(AGENDA_SETTING, ELECTORAL_SYSTEMS);
        checkPoliticsSelection(land, stage, course, topic, topic, goals);
    }

    private void checkPoliticsSelection(String land, String stage, String course, String stored, String current,
            List<String> goals) throws Exception {
        String id = createLearner(POLITICS, false);
        var learner = owners.findById(id).orElseThrow();
        learner.setFollowLearningPlans(false);
        learner.setPersonalCurriculum(config(land, POLITICS, stage, course));
        owners.saveAndFlush(learner);
        focus.saveAndFlush(new PlannedGoal(learner, stored));
        var fresh = learners.getPlanningScope(id, POLITICS).scopeAtomicGoalIds();
        assertThat(fresh).contains(goals.getFirst());
        if (goals.contains(SOCIAL_POLICY_DECK) || goals.contains(ELECTORAL_SYSTEMS) && "DE-BY".equals(land)) {
            assertThat(fresh).doesNotContain(goals.getLast());
        }
        assertThat(learners.getPlannedGoals(id)).containsExactly(current);
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(id, POLITICS, List.of(current))).contains(goals.getFirst());

        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("lernen", "learning", stored, "Lernen",
                day.minusDays(6), day, null, goals, List.of(stored), true);
        var exam = new LearnerLearningPlanApi.Block("termin", "milestone", null, "Prüfung",
                null, null, day.plusDays(3), null, List.of(stored), true);
        storeRow(id, POLITICS, List.of(block, exam));
        var read = plans.getPlan(id, POLITICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::focusGoalIds)
                .containsExactly(List.of(current), List.of(current));
        assertThat(read.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(goals);
        assertThat(learners.getPlanningScope(id, POLITICS).scopeAtomicGoalIds()).containsAll(goals);
        assertThat(focus.findByLearner_SkillpilotId(id)).extracting(PlannedGoal::getGoalId).containsExactly(stored);
        assertThat(storedPlans.findByLearner_SkillpilotIdAndLandscapeId(id, POLITICS).orElseThrow().getBlocksJson())
                .contains(stored);
        var edited = plans.upsert(id, POLITICS,
                new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Umbenannt", read.blocks()), day);
        assertThat(edited.stale()).isFalse();
        assertThat(edited.blocks().getFirst().atomicGoalIds()).containsExactlyInAnyOrderElementsOf(goals);
    }

    @Test
    void anEarlierPoliticsMilestoneLosesOnlyItsEmptiedSectionAlsoInABackup() throws Exception {
        String id = createLearner(POLITICS, false);
        String other = createLearner(POLITICS, false);
        for (String learner : List.of(id, other)) selectCourse(learner, config("DE-HE", POLITICS, "CrossStage", "GK"));
        String old = "composition:de-he-gym-politics-economics-crossstage:structure:he-powi-";
        String current = "composition:de-he-gym-politics-economics-gk:structure:he-powi-q1";
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("lernen", "learning", old + "q1", "Lernen",
                day.minusDays(6), day, null, List.of(AGENDA_SETTING), List.of(old + "q1"), true);
        var exam = new LearnerLearningPlanApi.Block("termin", "milestone", null, "Prüfung",
                null, null, day.plusDays(3), null, List.of(old + "q1", old + "q2"), true);
        storeRow(id, POLITICS, List.of(block, exam));
        learners.importLearner(other, backupRoundTrip(id, false));
        for (String learner : List.of(id, other)) {
            var read = plans.getPlan(learner, POLITICS, day);
            assertThat(read.stale()).isFalse();
            assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::focusGoalIds)
                    .containsExactly(List.of(current), List.of(current));
        }
    }

    @Test
    void retiredPoliticsGoalsAndTasksLeaveThePlanButTheirResultsStay() throws Exception {
        String id = createLearner(POLITICS, false);
        String retired = "65ab1087-a09e-5da38-31a0-3fcb04718ac6"; // No explicit type in the catalog.
        String task = "20930722-b209-51d3-b4a2-5b825fb47fb4";
        String former = "4e205cdf-f7e9-5aa4-9775-1cb24c635aec";
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        assertThat(learners.getPlanningScope(id, POLITICS).scopeAtomicGoalIds()).doesNotContain(former, retired, task);
        var goals = List.of(AGENDA_SETTING, former, retired, task);
        storeRow(id, POLITICS, List.of(new LearnerLearningPlanApi.Block("lernen", "learning", AGENDA_SETTING,
                "Lernen", day.minusDays(6), day, null, goals, goals, true)));
        for (String goal : List.of(retired, task)) {
            masteries.saveAndFlush(new Mastery(owners.findById(id).orElseThrow(), goal, 1.0));
        }
        var read = plans.getPlan(id, POLITICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks().getFirst().atomicGoalIds()).containsExactly(AGENDA_SETTING, former);
        assertThat(read.blocks().getFirst().focusGoalIds()).containsExactly(AGENDA_SETTING, former);
        var edit = plans.upsert(id, POLITICS, new LearnerLearningPlanApi.UpsertRequest(
                read.revision(), "Umbenannt", read.blocks()), day);
        assertThat(edit.stale()).isFalse();
        assertThat(learners.getMastery(id)).containsEntry(retired, 1.0).containsEntry(task, 1.0);
        String other = createLearner(POLITICS, false);
        learners.importLearner(other, backupRoundTrip(id, true));
        assertThat(plans.getPlan(other, POLITICS, day).stale()).isFalse();
        assertThat(learners.getMastery(other)).containsEntry(retired, 1.0).containsEntry(task, 1.0);
    }

    static Stream<Arguments> coursesOfEconomicsThatReadAnEarlierPlan() {
        String gk = "de-de-gym-economics-gk";
        String lk = "de-de-gym-economics-lk";
        return Stream.of(
                Arguments.of("LK", lk, "CrossStage", "LK", lk),
                Arguments.of("GK", gk, "CrossStage", "LK", lk),
                Arguments.of("GK", gk, "CrossStage", "GK+LK", "merged:" + lk + "+" + gk),
                Arguments.of("GK+LK", "merged:" + lk + "+" + gk, "CrossStage", "GK+LK", "merged:" + lk + "+" + gk),
                Arguments.of("GK+LK", "merged:" + lk + "+" + gk, "CrossStage", "GK", gk),
                // The upper stage alone has a view only since the common course. It continues a plan of both stages.
                Arguments.of("GK", gk, "SekII", "GK", "de-de-gym-sekii-economics-gk"),
                Arguments.of("LK", lk, "SekII", "LK", "de-de-gym-sekii-economics-lk"),
                Arguments.of("GK+LK", "merged:" + lk + "+" + gk, "SekII", "GK+LK",
                        "merged:de-de-gym-sekii-economics-lk+de-de-gym-sekii-economics-gk"));
    }

    /**
     * A plan of Economics names a section by the ID its view had from 10 October to 28 December 2026. In both courses
     * together that address was longer than a plan allows, so the earlier course did not accept such a row any more.
     */
    @ParameterizedTest
    @MethodSource("coursesOfEconomicsThatReadAnEarlierPlan")
    void aStoredPlanReadsTheEarlierIdOfItsView(String course, String view, String stage, String currentCourse,
            String currentView, @TempDir Path directory) throws Exception {
        String done = "78eeb8fe-fd5c-5d21-81be-75c3990fc4b5";
        String next = "a2eda0df-6c5e-5fb5-bc64-8f6127eae50b";
        String politics = "49a28d4c-6745-5c18-82c1-f836c2a7c7be";
        String stored = earlierAddress("composition:" + view + ":structure:economics-e-phase");
        String topics = earlierAddress("composition:" + view + ":structure:economics-q1");
        String id = createLearner(ECONOMICS, false);
        String other = createLearner(ECONOMICS, false);
        selectCourse(id, config(ECONOMICS, "CrossStage", course));
        selectCourse(other, config(ECONOMICS, stage, currentCourse));
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var law = new LearnerLearningPlanApi.Block("recht", "learning", stored, "Recht", day.minusDays(6), day, null,
                List.of(done, next), List.of(stored), true);
        var state = new LearnerLearningPlanApi.Block("staat", "learning", topics, "Staat", day.plusDays(1),
                day.plusDays(7), null, List.of(politics), List.of(topics), true);
        var date = new LearnerLearningPlanApi.Block("termin", "milestone", null, "Prüfung", null, null,
                day.plusDays(9), null, List.of(stored, topics), true);
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                previousCourse("wirtschaft", directory), json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        creditPrerequisites(id, next);
        storeAsBefore(oldPlans, id, List.of(law, state, date), day);

        selectCourse(id, config(ECONOMICS, stage, currentCourse));
        learners.importLearner(other, backupRoundTrip(id, false));
        String section = "composition:" + currentView + ":structure:economics-e-phase";
        String today = "composition:" + currentView + ":structure:economics-q1";
        for (String learner : List.of(id, other)) {
            var read = plans.getPlan(learner, ECONOMICS, day);
            assertThat(read.stale()).isFalse();
            assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::focusGoalIds)
                    .containsExactly(List.of(section), List.of(today), List.of(section, today));
            assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::atomicGoalIds)
                    .containsExactly(List.of(done, next), List.of(politics), null);
            assertThat(read.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(next));
            // The Cockpit of a tab that is still open sends the addresses it read before.
            var edit = plans.upsert(learner, ECONOMICS, new LearnerLearningPlanApi.UpsertRequest(
                    read.revision(), "Umbenannt", List.of(law, state, date)), day);
            assertThat(edit.stale()).isFalse();
            assertThat(edit.blocks()).isEqualTo(read.blocks());
            assertThat(storedPlans.findByLearner_SkillpilotIdAndLandscapeId(learner, ECONOMICS).orElseThrow()
                    .getBlocksJson()).contains(section, today).doesNotContain(stored, topics);
        }
    }

    /**
     * All that a plan of Economics could name before 28 December 2026: every section, every topic of the catalog and
     * every goal. Only the older tasks leave the plan, and a date goes with its last goal. The upper stage alone had no
     * view, in no Land, and offered the topics of the catalog. Bremen and Rheinland-Pfalz read the lower stage without a
     * Land.
     */
    @ParameterizedTest
    @CsvSource({", SekI, GK", ", SekII, GK", ", SekII, LK", ", SekII, GK+LK", ", CrossStage, GK", ", CrossStage, LK",
            ", CrossStage, GK+LK", "DE-HE, CrossStage, GK", "DE-BY, CrossStage, LK", "DE-NI, CrossStage, GK+LK",
            "DE-BW, SekI, GK", "DE-HB, SekI, GK", "DE-RP, SekI, GK", "DE-NW, SekII, GK", "DE-SL, SekII, LK",
            "DE-SN, SekII, GK+LK"})
    void everyEarlierPlanOfEconomicsKeepsItsLearningGoals(String land, String stage, String course,
            @TempDir Path directory) throws Exception {
        var previous = previousCourse("wirtschaft", land, directory);
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                previous, json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        String id = createLearner(ECONOMICS, false);
        selectCourse(id, config(land, ECONOMICS, stage, course));
        String view = economicsView(previous, land, stage, course);
        String currentView = economicsView(views, land, stage, course);
        assertThat(view == null).isEqualTo("SekII".equals(stage));
        var offered = learners.getPlanningScope(id, ECONOMICS).scopeAtomicGoalIds();
        var former = NationalPlanHistory.formerTargets(currentView);
        var withdrawn = NationalPlanHistory.withdrawnTasks(ECONOMICS);
        Predicate<String> leaves = goal -> withdrawn.contains(goal) && !offered.contains(goal);
        // The earlier views select from today's catalog here, so they also name goals that this course never offered.
        var topics = new TransactionTemplate(transactions).execute(status -> earlierTopics(before, previous, id, view));
        topics.values().forEach(goals -> goals.removeIf(
                goal -> !offered.contains(goal) && !former.contains(goal) && !leaves.test(goal)));
        topics.values().removeIf(Set::isEmpty);
        var held = topics.values().stream().flatMap(Set::stream).distinct().toList();
        assertThat(held).anyMatch(offered::contains).anyMatch(former::contains);

        var foci = List.copyOf(topics.keySet());
        var blocks = new ArrayList<>(List.of(new LearnerLearningPlanApi.Block("lernen", "learning", foci.getFirst(),
                "Lernen", day.minusDays(6), day, null, held, foci, true)));
        for (String topic : foci) blocks.add(new LearnerLearningPlanApi.Block("termin-" + blocks.size(), "milestone", null,
                "Prüfung", null, null, day.plusDays(9), null, List.of(topic), true));
        storeAsBefore(oldPlans, id, blocks, day);

        var read = plans.getPlan(id, ECONOMICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.nextEligibleGoal()).isNotNull();
        assertThat(read.blocks().getFirst().atomicGoalIds())
                .containsExactlyElementsOf(held.stream().filter(leaves.negate()).toList());
        // A date can name a topic of which today's course has no goal. It goes only when nothing of it is left. A task of
        // the topic that the earlier course did not offer can be in today's.
        Predicate<String> remains = topic -> !topics.get(topic).stream().allMatch(leaves)
                || catalogGoals(previous, topic).stream().anyMatch(offered::contains);
        assertThat(read.blocks().stream().skip(1)).extracting(LearnerLearningPlanApi.Block::focusGoalIds)
                .containsExactlyElementsOf(foci.stream().filter(remains)
                        .map(topic -> List.of(topic.replace(":" + view + ":", ":" + currentView + ":"))).toList());
        var edit = plans.upsert(id, ECONOMICS, new LearnerLearningPlanApi.UpsertRequest(
                read.revision(), "Umbenannt", read.blocks()), day);
        assertThat(edit.stale()).isFalse();
        assertThat(edit.blocks().stream().skip(1)).containsExactlyElementsOf(read.blocks().stream().skip(1).toList());
        assertThat(edit.blocks().getFirst().atomicGoalIds())
                .containsExactlyInAnyOrderElementsOf(read.blocks().getFirst().atomicGoalIds());
    }

    /** Every section and every topic of the catalog that this earlier course could plan, with its goals. */
    private Map<String, Set<String>> earlierTopics(LearnerService before, CompositionViewService previous,
            String learner, String view) {
        var names = new LinkedHashSet<String>();
        if (view != null) {
            var sections = new LinkedHashSet<String>();
            collectSections(json.valueToTree(previous.findViewById(view)), sections);
            assertThat(sections).isNotEmpty();
            sections.forEach(section -> names.add("composition:" + view + ":structure:" + section));
        }
        for (var goal : catalog.getById(ECONOMICS).getGoals()) if (!LearnerService.isAtomicGoal(goal)) names.add(goal.getId());
        var topics = new LinkedHashMap<String, Set<String>>();
        for (String name : names) {
            var held = before.getLearningPlanFocusAtomicGoalIds(learner, ECONOMICS, List.of(name));
            if (held != null && !held.isEmpty()) topics.put(name, held);
        }
        return topics;
    }

    /** Every goal that the catalog has under this topic or under this section of an earlier view. */
    private Set<String> catalogGoals(CompositionViewService earlier, String topic) {
        var section = earlier.resolveStructureReference(topic);
        var goals = new LinkedHashSet<String>();
        var open = new ArrayDeque<>(section == null ? List.of(topic) : section.referencedGoalIds());
        while (!open.isEmpty()) {
            String id = open.removeFirst();
            if (!goals.add(id)) continue;
            for (String child : catalog.getGoalDefinition(id).getContains()) open.add(child.substring(child.lastIndexOf(':') + 1));
        }
        return goals;
    }

    /** The view a learner of this Land, stage and course reads, or null where the catalog is the structure. */
    private static String economicsView(CompositionViewService service, String land, String stage, String course) {
        var scope = new HashMap<>(Map.of("schoolForm", "Gymnasium", "stage", stage));
        if (land != null) scope.putAll(Map.of("jurisdiction", land, "durationModel", "G9"));
        if (!"SekI".equals(stage)) scope.put("courseProfile", course);
        var view = service.findLearnerScopeView(ECONOMICS, scope);
        return view == null ? null : (String) view.get("viewId");
    }

    private static void collectSections(JsonNode node, Set<String> sections) {
        if ("structure".equals(node.path("kind").asText())) sections.add(node.path("id").asText());
        node.forEach(child -> collectSections(child, sections));
    }

    /** Writes the row as the earlier course held it. That course accepts it unless an address exceeds 255 characters. */
    private void storeAsBefore(LearnerLearningPlanService oldPlans, String id,
            List<LearnerLearningPlanApi.Block> blocks, LocalDate day) {
        boolean tooLong = blocks.stream().map(LearnerLearningPlanApi.Block::focusGoalIds)
                .anyMatch(foci -> foci != null && foci.stream().anyMatch(address -> address.length() > 255));
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            storeRow(id, blocks);
            var saved = oldPlans.getPlan(id, ECONOMICS, day);
            assertThat(saved.stale()).isEqualTo(tooLong);
            assertThat(saved.blocks()).extracting(LearnerLearningPlanApi.Block::focusGoalIds)
                    .containsExactlyElementsOf(blocks.stream().map(LearnerLearningPlanApi.Block::focusGoalIds).toList());
        });
    }

    private void storeRow(String id, List<LearnerLearningPlanApi.Block> blocks) {
        storeRow(id, ECONOMICS, blocks);
    }

    private void storeRow(String id, String subject, List<LearnerLearningPlanApi.Block> blocks) {
        var row = new LearnerLearningPlan();
        row.setLearner(owners.findById(id).orElseThrow());
        row.setLandscapeId(subject);
        row.setCurriculumId(ROOT);
        row.setRevision(1);
        row.setPlanLabel("Plan");
        row.setScopeFingerprint("vor dem gemeinsamen Kurs");
        row.setCapturedAt(java.time.Instant.now());
        try {
            row.setBlocksJson(json.writeValueAsString(blocks));
        } catch (com.fasterxml.jackson.core.JsonProcessingException unreadable) {
            throw new IllegalStateException(unreadable);
        }
        storedPlans.saveAndFlush(row);
    }

    /**
     * Every Land lost learning goals with the common course, and some of them no longer apply there at all. The plan that
     * held one keeps it as a target, also in a backup. Nobody else in this Land and course is offered it.
     */
    @ParameterizedTest
    @CsvSource({"DE-NI, CrossStage, GK", "DE-BE, CrossStage, LK", "DE-HB, SekII, LK", "DE-BB, SekI, GK"})
    void aGoalThatNoLongerAppliesInTheLandStaysInThePlanThatHeldIt(String land, String stage, String course)
            throws Exception {
        String goal = NationalPlanHistory.formerTargets(economicsView(views, land, stage, course)).stream().sorted()
                .filter(id -> catalog.getGoalDefinition(id).getApplicability().get("jurisdiction") instanceof List<?> laender
                        && !laender.contains(land)).findFirst().orElseThrow();
        String id = createLearner(ECONOMICS, false);
        String other = createLearner(ECONOMICS, false);
        for (String learner : List.of(id, other)) selectCourse(learner, config(land, ECONOMICS, stage, course));
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("lernen", "learning", goal, "Lernen",
                day.minusDays(6), day, null, List.of(goal), List.of(goal), true);
        storeRow(id, List.of(block));
        creditPrerequisites(id, goal);

        var read = plans.getPlan(id, ECONOMICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(block);
        assertThat(read.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(goal));
        assertThat(plans.resumeExplicitly(id, new LearnerLearningPlanApi.ReconcileRequest(day)).state().activeGoal().id())
                .isEqualTo(goal);
        assertThat(learners.getPlanningScope(id, ECONOMICS).scopeAtomicGoalIds()).contains(goal);
        assertThat(learners.getPlanningScope(other, ECONOMICS).scopeAtomicGoalIds()).doesNotContain(goal);
        assertThatThrownBy(() -> plans.upsert(other, ECONOMICS,
                new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(block)), day))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode().is4xxClientError()).isTrue());
        learners.importLearner(other, backupRoundTrip(id, false));
        assertThat(plans.getPlan(other, ECONOMICS, day).stale()).isFalse();
        assertThat(plans.getPlan(other, ECONOMICS, day).blocks()).containsExactly(block);
    }

    static Stream<Arguments> goalsThatRequireMoreThanTodaysCourse() {
        return Stream.of(
                // A geometric series needs sequences and their limits. All three have left the basic course.
                Arguments.of(null, "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced", "CrossStage",
                        "74b5a01b-c086-51d0-bc66-046029c92ef7"),
                // Length contraction needs the postulates of relativity.
                Arguments.of(null, "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a", "CrossStage",
                        "0c305cf9-3923-51cf-a9ae-5849edc99c9f"),
                // The molar mass needs the mole.
                Arguments.of(null, CHEMISTRY, "SekI", "8a2ad724-df5e-5986-8de9-560ba43caac2"),
                // The expression of a foreign protein needs the change of the DNA.
                Arguments.of(null, BIOLOGY, "CrossStage", "374e6de5-0747-57cb-99e3-e50ccb371124"),
                // A balance sheet needs equity and debt.
                Arguments.of(null, ECONOMICS, "SekI", "04c17efe-4451-52bd-8116-1042d1501c41"),
                Arguments.of("DE-HE", ECONOMICS, "SekI", "04c17efe-4451-52bd-8116-1042d1501c41"));
    }

    /**
     * What a target requires belongs to learning, progress and completion (Product Owner, 10 November 2026). So the goal
     * of an earlier plan counts together with the requirements that have left the course as well, in every subject and in
     * a Land as without one. The plan itself still counts its own goal only, and nobody else gets either of them.
     */
    @ParameterizedTest
    @MethodSource("goalsThatRequireMoreThanTodaysCourse")
    void aKeptGoalCountsWithWhatItRequiresInEverySubject(String land, String subject, String stage, String goal)
            throws Exception {
        String id = createLearner(subject, false);
        String other = createLearner(subject, false);
        for (String learner : List.of(id, other)) selectCourse(learner, config(land, subject, stage, "GK"));
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        storeRow(id, subject, List.of(new LearnerLearningPlanApi.Block("lernen", "learning", goal, "Lernen",
                day.minusDays(6), day, null, List.of(goal), List.of(goal), true)));
        var course = learners.getPlanningScope(other, subject);
        var scope = learners.getPlanningScope(id, subject);
        var added = new LinkedHashSet<>(scope.scopeAtomicGoalIds());
        course.scopeAtomicGoalIds().forEach(added::remove);
        assertThat(added).contains(goal).hasSizeGreaterThan(1);
        assertThat(scope.totalAtomicGoalCount()).isEqualTo(course.totalAtomicGoalCount() + added.size());
        assertThat(scope.openAtomicGoalIds()).containsAll(added);
        var plan = plans.getPlan(id, subject, day);
        assertThat(plan.stale()).isFalse();
        assertThat(plan.learningScope().goalIds()).containsExactly(goal);
        assertThat(plan.learningScope().targetGoalCount()).isEqualTo(1);

        // With one of these requirements open the coach offers it, and then the goal of the plan.
        var required = creditPrerequisites(id, goal);
        assertThat(required).containsAll(added.stream().filter(atom -> !atom.equals(goal)).toList());
        String open = catalog.getGoalDefinition(goal).getRequires().stream().filter(added::contains).findFirst().orElseThrow();
        var learner = owners.findById(id).orElseThrow();
        masteries.saveAndFlush(new Mastery(learner, open, 0.0));
        assertThat(offeredNext(id, subject, day)).contains(open).doesNotContain(goal);
        masteries.saveAndFlush(new Mastery(learner, open, 1.0));
        assertThat(offeredNext(id, subject, day)).contains(goal);
        assertThat(learners.getPlanningScope(id, subject).masteredAtomicGoalCount()).isEqualTo(
                scope.scopeAtomicGoalIds().stream().filter(required::contains).count());
    }

    /** What the learner can start now: the offer of the coach and the next step of the plan. */
    private Set<String> offeredNext(String id, String subject, LocalDate day) {
        var offered = new LinkedHashSet<String>();
        learners.getLearnerState(id).frontier().forEach(offer -> offered.add(offer.id()));
        var next = plans.getPlan(id, subject, day).nextEligibleGoal();
        if (next != null) offered.add(next.goalId());
        return offered;
    }

    /** The basic course of a Land lost goals that its advanced course still has. A new plan never brings them back. */
    @ParameterizedTest
    @ValueSource(strings = {"DE-BB", "DE-RP"})
    void aNewPlanOfTheAdvancedCourseOfALandIsNoEarlierPlanOfTheBasicCourse(String land) throws Exception {
        String id = createLearner(ECONOMICS, false);
        selectCourse(id, config(land, ECONOMICS, "CrossStage", "LK"));
        var advanced = learners.getPlanningScope(id, ECONOMICS).scopeAtomicGoalIds();
        String goal = NationalPlanHistory.formerTargets(economicsView(views, land, "CrossStage", "GK")).stream().sorted()
                .filter(advanced::contains).findFirst().orElseThrow();
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var block = new LearnerLearningPlanApi.Block("neu", "learning", goal, "Aktuell",
                day.minusDays(6), day, null, List.of(goal), null, true);
        assertThat(plans.upsert(id, ECONOMICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", List.of(block)), day)
                .stale()).isFalse();
        selectCourse(id, config(land, ECONOMICS, "CrossStage", "GK"));
        assertThat(learners.getPlanningScope(id, ECONOMICS).scopeAtomicGoalIds()).doesNotContain(goal);
        assertThat(plans.getPlan(id, ECONOMICS, day).nextEligibleGoal()).isNull();
        selectCourse(id, config(land, ECONOMICS, "CrossStage", "LK"));
        assertThat(plans.getPlan(id, ECONOMICS, day).stale()).isFalse();
        assertThat(plans.getPlan(id, ECONOMICS, day).blocks()).containsExactly(block);
    }

    /** The stored focus and the active goal stay. The next choice of a focus writes today's address. */
    @ParameterizedTest
    @CsvSource({"GK,economics-q1", "LK,economics-q1", "GK,economics-e-phase"})
    void aStoredFocusReadsTheEarlierIdOfItsView(String course, String section) throws Exception {
        String goal = "economics-q1".equals(section)
                ? "04c17efe-4451-52bd-8116-1042d1501c41" : "a2eda0df-6c5e-5fb5-bc64-8f6127eae50b";
        String address = "composition:de-de-gym-economics-" + course.toLowerCase() + ":structure:" + section;
        String stored = earlierAddress(address);
        assertThat(stored).isNotEqualTo(address);
        String id = createLearner(ECONOMICS, false);
        String other = createLearner(ECONOMICS, false);
        for (String learner : List.of(id, other)) selectCourse(learner, config(ECONOMICS, "CrossStage", course));
        creditPrerequisites(id, goal);
        var learner = owners.findById(id).orElseThrow();
        learner.setFollowLearningPlans(false);
        learner.setActiveGoalId(goal);
        owners.saveAndFlush(learner);
        focus.saveAndFlush(new PlannedGoal(learner, stored));

        assertThat(learners.getPlannedGoals(id)).containsExactly(address);
        assertThat(learners.getLearnerState(id).activeGoal().id()).isEqualTo(goal);
        assertThat(learners.getLearnerState(id).frontier()).isNotEmpty();
        // Reading writes nothing.
        assertThat(focus.findByLearner_SkillpilotId(id)).extracting(PlannedGoal::getGoalId).containsExactly(stored);
        // A backup from before the common course names the section by the earlier ID, a new one by today's.
        var today = learners.exportLearner(id);
        assertThat(today.data().plannedGoals()).containsExactly(address);
        for (var backup : List.of(withFocus(today, stored), today)) {
            learners.importLearner(other, backup);
            assertThat(focus.findByLearner_SkillpilotId(other)).extracting(PlannedGoal::getGoalId).containsExactly(address);
        }
        learners.setPlannedGoals(id, Set.of(stored));
        assertThat(focus.findByLearner_SkillpilotId(id)).extracting(PlannedGoal::getGoalId).containsExactly(address);
    }

    private SignedLearnerDataDTO withFocus(SignedLearnerDataDTO backup, String address) {
        var data = backup.data();
        var earlier = new LearnerDataDTO(data.learner(), data.mastery(), List.of(address), data.copySources(),
                data.learningPlans(), data.srsData(), data.verifiedExamPasses());
        Object service = AopTestUtils.getUltimateTargetObject(learners);
        String signature = ReflectionTestUtils.invokeMethod(service, "calculateSignature", earlier);
        return new SignedLearnerDataDTO(earlier, signature);
    }

    /**
     * Nearly every section of a Land's earlier view went with the common course. A stored focus on one stays, with the
     * active goal and the parked entry into a unit, and a backup brings it back. Three Länder read the lower stage
     * without a Land before: their learners see the same section of the view the Land has now.
     */
    @ParameterizedTest
    @CsvSource({"DE-HE, CrossStage, GK,", "DE-BY, CrossStage, LK,", "DE-NI, CrossStage, GK+LK,",
            "DE-HB, SekI, GK, de-de-gym-seki-economics", "DE-RP, SekI, GK, de-de-gym-seki-economics",
            "DE-SL, SekI, GK, de-de-gym-seki-economics"})
    void aStoredFocusOnASectionThatALandNoLongerHasStays(String land, String stage, String course, String formerView)
            throws Exception {
        String view = economicsView(views, land, stage, course);
        String id = createLearner(ECONOMICS, false);
        String other = createLearner(ECONOMICS, false);
        for (String learner : List.of(id, other)) selectCourse(learner, config(land, ECONOMICS, stage, course));
        var topic = taughtSection(id, formerView == null ? views.formerLandSections(view).keySet()
                : Set.of("composition:" + view + ":structure:economics-seki"));
        String section = topic.getKey();
        String goal = topic.getValue();
        String stored = formerView == null ? section : section.replace(view, formerView);
        creditPrerequisites(id, goal);
        Object service = AopTestUtils.getUltimateTargetObject(learners);
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            var learner = owners.findById(id).orElseThrow();
            learner.setFollowLearningPlans(false);
            learner.setActiveGoalId(goal);
            focus.saveAndFlush(new PlannedGoal(learner, stored));
            ReflectionTestUtils.invokeMethod(service, "parkUnitEntry", learner, goal, goal);
            owners.saveAndFlush(learner);
        });

        assertThat(learners.getPlannedGoals(id)).containsExactly(section);
        var state = learners.getLearnerState(id);
        assertThat(state.activeGoal().id()).isEqualTo(goal);
        assertThat(state.frontier()).isNotEmpty();
        // Reading writes nothing.
        assertThat(focus.findByLearner_SkillpilotId(id)).extracting(PlannedGoal::getGoalId).containsExactly(stored);
        assertThat((Object) ReflectionTestUtils.invokeMethod(service, "pendingUnitEntry", owners.findById(id).orElseThrow()))
                .isNotNull();
        var today = learners.exportLearner(id);
        assertThat(today.data().plannedGoals()).containsExactly(section);
        for (var backup : List.of(withFocus(today, stored), today)) {
            learners.importLearner(other, backup);
            assertThat(learners.getPlannedGoals(other)).containsExactly(section);
            assertThat(learners.getLearnerState(other).frontier()).isNotEmpty();
        }
        // The learner can choose it again as the Cockpit shows it, or as a tab that is still open sends it.
        for (String choice : List.of(section, stored)) {
            assertThat(learners.setPlannedGoals(id, Set.of(choice))).containsExactly(section);
        }
        if (formerView == null) return;
        // The view of both stages has this section, too. A focus still goes with a change of the stage, as in every subject.
        selectCourse(other, config(land, ECONOMICS, "CrossStage", course));
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            focus.deleteAll(focus.findByLearner_SkillpilotId(other));
            focus.saveAndFlush(new PlannedGoal(owners.findById(other).orElseThrow(), stored));
        });
        assertThat(learners.getPlannedGoals(other)).noneMatch(address -> address.endsWith(":economics-seki"));
    }

    /** Every other Land had a lower stage of its own before, so a focus on the course without a Land goes there as ever. */
    @ParameterizedTest
    @ValueSource(strings = {"DE-HE", "DE-NW"})
    void aStoredFocusOnTheCourseWithoutALandGoesInALandThatHadItsOwn(String land) throws Exception {
        String id = createLearner(ECONOMICS, false);
        selectCourse(id, config(land, ECONOMICS, "SekI", "GK"));
        assertThat(views.resolveStructureReference(
                "composition:" + economicsView(views, land, "SekI", "GK") + ":structure:economics-seki")).isNotNull();
        focus.saveAndFlush(new PlannedGoal(owners.findById(id).orElseThrow(),
                "composition:de-de-gym-seki-economics:structure:economics-seki"));
        assertThat(learners.getPlannedGoals(id)).isNotEmpty().noneMatch(address -> address.endsWith(":economics-seki"));
    }

    /** The first of these sections in which today's course has a learning goal, with the first goal there. */
    private Map.Entry<String, String> taughtSection(String learner, Set<String> sections) {
        var offered = learners.getPlanningScope(learner, ECONOMICS).scopeAtomicGoalIds();
        for (String section : sections) for (String goal : catalogGoals(views, section)) {
            var definition = catalog.getGoalDefinition(goal);
            if (offered.contains(goal) && !CompletionProfileCompiler.isMemory(definition)
                    && !CompletionProfileCompiler.isAssessment(definition)) return Map.entry(section, goal);
        }
        throw new AssertionError("No section with a learning goal of " + learner);
    }

    /**
     * The upper stage alone had no view in a Land before the common course. The plan of a learner who now takes only the
     * upper stage names sections of the view of both stages, and keeps them.
     */
    @ParameterizedTest
    @CsvSource({"DE-HE, GK", "DE-BY, LK", "DE-NI, GK+LK"})
    void aPlanOfBothStagesContinuesInTheUpperStageOfALand(String land, String course) throws Exception {
        String view = economicsView(views, land, "CrossStage", course);
        String upper = economicsView(views, land, "SekII", course);
        String id = createLearner(ECONOMICS, false);
        selectCourse(id, config(land, ECONOMICS, "SekII", course));
        var topic = taughtSection(id, views.formerLandSections(view).keySet());
        String today = topic.getKey().replace(view, upper);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        storeRow(id, List.of(new LearnerLearningPlanApi.Block("lernen", "learning", topic.getKey(), "Lernen",
                day.minusDays(6), day, null, List.of(topic.getValue()), List.of(topic.getKey()), true)));
        var read = plans.getPlan(id, ECONOMICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(new LearnerLearningPlanApi.Block("lernen", "learning", today, "Lernen",
                day.minusDays(6), day, null, List.of(topic.getValue()), List.of(today), true));
    }

    /** Many of these sections held older tasks only. A focus on one leads back to the course, as without a Land. */
    @ParameterizedTest
    @CsvSource({"DE-HE, CrossStage, GK", "DE-BY, CrossStage, LK", "DE-NI, CrossStage, GK+LK"})
    void aStoredFocusOnAnEmptiedSectionOfALandLeadsBackToTheCourse(String land, String stage, String course)
            throws Exception {
        String view = economicsView(views, land, stage, course);
        String id = createLearner(ECONOMICS, false);
        selectCourse(id, config(land, ECONOMICS, stage, course));
        var offered = learners.getPlanningScope(id, ECONOMICS).scopeAtomicGoalIds();
        var withdrawn = NationalPlanHistory.withdrawnTasks(ECONOMICS);
        String section = views.formerLandSections(view).keySet().stream().filter(address -> {
            var goals = catalogGoals(views, address);
            return goals.stream().noneMatch(offered::contains) && goals.stream().anyMatch(withdrawn::contains);
        }).findFirst().orElseThrow();
        var learner = owners.findById(id).orElseThrow();
        learner.setFollowLearningPlans(false);
        learner.setActiveGoalId(catalogGoals(views, section).stream().filter(withdrawn::contains).findFirst().orElseThrow());
        owners.saveAndFlush(learner);
        focus.saveAndFlush(new PlannedGoal(learner, section));
        var state = learners.getLearnerState(id);
        assertThat(state.activeGoal()).isNull();
        assertThat(state.frontier()).isNotEmpty();
        assertThat(learners.getPlannedGoals(id)).isNotEmpty().doesNotContain(section);
    }

    @Test
    void aFormerGoalMayRemainAnExamTopicWithoutBecomingANewLearningBlock(@TempDir Path directory) throws Exception {
        String subject = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
        String goal = "e55edcb9-2184-4a24-890e-70cc91028990";
        String first = "efc3506a-5f35-4d77-9498-d70a091a470b";
        String id = createLearner(subject, true);
        String other = createLearner(subject, true);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        var learning = new LearnerLearningPlanApi.Block("pfad", "learning", first, "Pfadregeln",
                day.minusDays(6), day, null, List.of(first), null, true);
        var topic = new LearnerLearningPlanApi.Block("termin", "milestone", null, "Prüfung",
                null, null, day.plusDays(2), null, List.of(goal), true);
        var blocks = List.of(learning, topic);
        var before = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                previousCourse("mathematik", directory), json, event -> {}, transactions, storedPlans);
        var oldPlans = new LearnerLearningPlanService(storedPlans, before, json, event -> {}, catalog);
        var request = new LearnerLearningPlanApi.UpsertRequest(0L, "Plan", blocks);
        var saved = new TransactionTemplate(transactions).execute(status -> {
            var result = oldPlans.upsert(id, subject, request, day);
            beforeMigration(id, subject);
            return result;
        });
        var read = plans.getPlan(id, subject, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).isEqualTo(saved.blocks()).containsExactly(learning, topic);
        assertThat(learners.getMastery(id)).doesNotContainKey(goal);
        assertThatThrownBy(() -> plans.upsert(other, subject, request, day)).isInstanceOf(ResponseStatusException.class);
        var changed = new LearnerLearningPlanApi.Block("termin", "learning", goal, "Simulationen",
                day.plusDays(1), day.plusDays(7), null, List.of(goal), null, true);
        assertThatThrownBy(() -> plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(
                read.revision(), "Plan", List.of(learning, changed)), day)).isInstanceOf(ResponseStatusException.class);
        assertThat(plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(
                read.revision(), "Plan", blocks), day).blocks()).containsExactly(learning, topic);
    }

    @ParameterizedTest
    @MethodSource("moves")
    void aPackageNeverBorrowsHistoricalSectionsFromTheRepository(Move move) {
        var state = mock(PackageCompositionViewState.class);
        when(state.findViewDocumentById(move.view())).thenReturn(views.findViewById(move.view()));
        var packaged = new CompositionViewService(state);
        assertThat(packaged.resolveStructureReference(move.section(move.firstUnit()))).isNotNull();
        assertThat(packaged.resolveStructureReference(move.section(move.formerSection()))).isNull();
    }

    /**
     * A package brings the course of a Land without its history. A plan from before the common course of Economics then
     * reads as it is stored, with its older tasks and its earlier section, and is outdated as a whole.
     */
    @Test
    void aPackageReadsAnEarlierPlanOfALandAsStored() throws Exception {
        String id = createLearner(ECONOMICS, false);
        selectCourse(id, config("DE-HE", ECONOMICS, "CrossStage", "GK"));
        String view = economicsView(views, "DE-HE", "CrossStage", "GK");
        String section = "composition:" + view + ":structure:economics-e-phase-he-gk";
        String goal = "a60e0541-80e1-5f94-86fd-073f5a00bee8";
        String task = "64276b0c-cc52-5482-bbf8-2412a3f6cde3";
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        Function<List<String>, LearnerLearningPlanApi.Block> block = atoms -> new LearnerLearningPlanApi.Block("lernen",
                "learning", section, "Lernen", day.minusDays(6), day, null, atoms, List.of(section), true);
        storeRow(id, List.of(block.apply(List.of(goal, task))));

        var state = mock(PackageCompositionViewState.class);
        var offering = new PackageCompositionViewState.Offering("paket", "hessen-gk", ECONOMICS,
                Map.of("schoolForm", "Gymnasium", "jurisdiction", "DE-HE", "stage", "CrossStage", "courseProfile", "GK"),
                "single", null, List.of(view));
        when(state.isManagedLandscape(anyString())).thenReturn(true);
        when(state.offeringsByLandscapeId()).thenReturn(Map.of(ECONOMICS, List.of(offering)));
        when(state.resolveOfferingDocument("hessen-gk")).thenReturn(views.findViewById(view));
        when(state.findViewDocumentById(view)).thenReturn(views.findViewById(view));
        var packaged = new LearnerService(owners, clientState, masteries, focus, catalog, mapping, decks,
                new CompositionViewService(state), json, event -> {}, transactions, storedPlans);
        var packagedPlans = new LearnerLearningPlanService(storedPlans, packaged, json, event -> {}, catalog);
        new TransactionTemplate(transactions).executeWithoutResult(status -> {
            assertThat(packaged.getPlanningScope(id, ECONOMICS).scopeAtomicGoalIds()).contains(goal).doesNotContain(task);
            var stored = packagedPlans.getPlan(id, ECONOMICS, day);
            assertThat(stored.stale()).isTrue();
            assertThat(stored.blocks()).containsExactly(block.apply(List.of(goal, task)));
        });
        // The repository has the history: the section still names its goals, and the task has left the plan.
        var read = plans.getPlan(id, ECONOMICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(block.apply(List.of(goal)));
    }

    // Before the cut the statistics deck required elementary derivatives and thereby the mean rate.
    // Reproduce that single former edge in an isolated copy. The current catalog no longer requires it.
    private LandscapeService formerCardRequirement(Path directory) throws Exception {
        Path canonical = Path.of("DE/Gymnasium/canonical");
        Path destination = Files.createDirectories(directory.resolve(canonical));
        // The school overview checks its entire subject list when validating a Personal Curriculum.
        Path source = Path.of(curriculum.getDirectory()).resolve(canonical);
        try (var files = Files.newDirectoryStream(source, "DE_DEU_S_GYM_CANONICAL_*.de.json")) {
            for (Path file : files) Files.copy(file, destination.resolve(file.getFileName()));
        }
        var settings = new LandscapeProperties();
        settings.setDirectory(directory.toString());
        var previous = new LandscapeService(settings, json);
        previous.getGoalDefinition("ffbdd7a9-45c6-54f1-988c-58256ca05eeb")
                .setRequires(List.of("858113c5-e53b-57bb-b01f-ba95c3ddcb6f"));
        return previous;
    }

    private Map<String, String> previousViews(String subject, String land) throws Exception {
        String resource = "/curriculum-compatibility/" + subject + switch (subject) {
            case "chemie" -> "-20261223";
            case "biologie" -> "-20261225";
            case "wirtschaft" -> "-20261228";
            default -> "-20261217";
        } + ".json.gz";
        try (var stream = new GZIPInputStream(getClass().getResourceAsStream(resource))) {
            Map<String, String> files = json.readValue(stream, new TypeReference<>() {});
            // The history of Economics holds the earlier views of every Land, too.
            files.keySet().removeIf(name -> !name.startsWith((land == null ? "de-de" : land.toLowerCase(Locale.ROOT)) + "-"));
            // Biology had one view for the lower stage and one for the whole basic course.
            assertThat(files).hasSize("biologie".equals(subject) ? 2 : 5);
            return files;
        }
    }

    private CompositionViewService previousCourse(String subject, Path directory) throws Exception {
        return previousCourse(subject, null, directory);
    }

    /** The course without a Land, and in Economics that of one Land as well. */
    private CompositionViewService previousCourse(String subject, String land, Path directory) throws Exception {
        var files = previousViews(subject, null);
        if (land != null) files.putAll(previousViews(subject, land));
        // Where the history only names the tree that applied, Economics had no view of its own.
        files.values().removeIf(text -> text.contains("\"rootNodesOf\""));
        return course(subject, files, directory);
    }

    /** The current course with the collection of older tasks that closed the term until late December 2026. */
    private CompositionViewService courseWithOlderTasks(OlderTask example, Path directory) throws Exception {
        Path current = Path.of(curriculum.getDirectory()).resolve("DE/Gymnasium/composition-views").resolve(example.subject());
        var files = new LinkedHashMap<String, String>();
        for (String name : previousViews(example.subject(), null).keySet()) {
            var view = json.readTree(Files.readString(current.resolve(name)));
            addOlderTasks(view, example);
            files.put(name, json.writeValueAsString(view));
        }
        return course(example.subject(), files, directory);
    }

    /** The current course with the folder that held these blocks until late December 2026. */
    private CompositionViewService courseWithFolder(DissolvedFolder example, Path directory) throws Exception {
        Path current = Path.of(curriculum.getDirectory()).resolve("DE/Gymnasium/composition-views").resolve(example.subject());
        // The files of Mathematics leave the subject out of their names.
        String name = example.view().replace("-gym-math-", "-") + ".view.json";
        var view = json.readTree(Files.readString(current.resolve(name)));
        assertThat(wrapInFolder(view, example)).isTrue();
        return course(example.subject(), Map.of(name, json.writeValueAsString(view)), directory);
    }

    private static boolean wrapInFolder(JsonNode node, DissolvedFolder example) {
        if (node.path("children") instanceof ArrayNode children) {
            var held = new java.util.ArrayList<JsonNode>();
            for (var child : children) {
                if (example.units().contains(child.path("id").asText())) held.add(child);
            }
            if (held.size() == example.units().size()) {
                int at = 0;
                while (children.get(at) != held.getFirst()) at++;
                children.insertObject(at).put("kind", "structure").put("id", example.folder()).put("label", "Ordner")
                        .withArray("children").addAll(held);
                for (int i = children.size() - 1; i > at; i--) if (held.contains(children.get(i))) children.remove(i);
                // The order of the section named the blocks. The folder holds them in the earlier course.
                ((com.fasterxml.jackson.databind.node.ObjectNode) node).remove("childOrder");
                return true;
            }
        }
        for (var child : node) if (wrapInFolder(child, example)) return true;
        return false;
    }

    private static void addOlderTasks(JsonNode node, OlderTask example) {
        if (example.term().equals(node.path("id").asText())) {
            var collection = ((ArrayNode) node.get("children")).addObject()
                    .put("kind", "structure").put("id", example.collection()).put("label", "Weitere Aufgaben");
            for (String task : List.of(example.task(), example.other())) {
                collection.withArray("children").addObject().put("kind", "goalEntry").put("goalId", task);
            }
        } else {
            node.forEach(child -> addOlderTasks(child, example));
        }
    }

    private CompositionViewService course(String subject, Map<String, String> files, Path directory) throws Exception {
        var path = Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views").resolve(subject));
        for (var entry : files.entrySet()) Files.writeString(path.resolve(entry.getKey()), entry.getValue());
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        // The application merges a combined course against the catalog: a deck that one course names as a preparation
        // and the other one teaches elsewhere leaves the merged section.
        Map<String, List<String>> contains = new HashMap<>();
        for (var landscape : catalog.getAll()) for (var goal : landscape.getGoals()) {
            contains.put(goal.getId(), goal.getContains() == null ? List.of() : List.copyOf(goal.getContains()));
        }
        return new CompositionViewService(properties, json, () -> contains);
    }

    private Set<String> creditPrerequisites(String id, String next) {
        var done = new LinkedHashSet<String>();
        var pending = new ArrayDeque<>(List.of(next));
        while (!pending.isEmpty()) {
            var requires = catalog.getGoalDefinition(pending.removeFirst()).getRequires();
            if (requires != null) for (String required : requires) if (done.add(required)) pending.addLast(required);
        }
        assertThat(done).doesNotContain(next);
        var learner = owners.findById(id).orElseThrow();
        masteries.saveAllAndFlush(done.stream().map(goal -> new Mastery(learner, goal, 1.0)).toList());
        return done;
    }

    private String stored(String id, Move move) {
        return storedPlans.findByLearner_SkillpilotIdAndLandscapeId(id, move.landscape()).orElseThrow().getBlocksJson();
    }

    private String createLearner(String subject, boolean lower) throws Exception {
        var learner = learners.createLearner();
        learner.setSelectedCurriculum(ROOT);
        learner.setFollowLearningPlans(true);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setPersonalCurriculum(config(subject, lower ? "SekI" : "CrossStage", "GK"));
        owners.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }

    private String config(String subject, String stage, String course) throws Exception {
        return config(null, subject, stage, course);
    }

    private String config(String land, String subject, String stage, String course) throws Exception {
        boolean lower = "SekI".equals(stage);
        var root = new LinkedHashMap<String, Object>(Map.of("selected", true, "stage", stage));
        if (land != null) root.putAll(Map.of("filterId", land, "durationModel", "G9"));
        var config = new LinkedHashMap<String, Object>(Map.of(
                ROOT, root,
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                subject, lower || course == null ? Map.of("selected", true) : Map.of("selected", true, "filterId", course),
                "__skillpilotPersonalizationFlow", Map.of(
                        "rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true)));
        if (lower) config.remove("__skillpilot_stage_scope_sek2__");
        if ("SekII".equals(stage)) config.remove("__skillpilot_stage_scope_sek1__");
        return json.writeValueAsString(config);
    }
}
