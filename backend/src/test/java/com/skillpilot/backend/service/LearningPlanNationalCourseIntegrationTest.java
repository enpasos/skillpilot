package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.curriculumpackage.PackageCompositionViewState;
import com.skillpilot.backend.domain.Mastery;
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
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;
import java.util.zip.GZIPInputStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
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
                        "30ee074b-0e3a-552e-9ffb-11226fd627d0", "380c1c2f-51aa-5df1-8fd5-37f3c8abec81"));
    }

    @ParameterizedTest
    @MethodSource("moves")
    void theSavedPlanKeepsItsSelectionDatesAndNextStep(Move move, @TempDir Path directory) throws Exception {
        CompositionViewService previous = previousCourse(move.subject(), directory);
        String original = move.section(move.formerSection());
        assertThat(previous.findChildScopeOptions(original, Map.of())).isNotEmpty();
        assertThat(views.findChildScopeOptions(original, Map.of())).isEmpty();
        assertThat(views.resolveStructureReference(original)).isEqualTo(previous.resolveStructureReference(original));
        assertThat(views.resolveStructureReference(original + "-unknown")).isNull();
        String combined = original.replace(move.view(), "merged:" + move.view().replace("-gk", "-lk") + "+" + move.view());
        assertThat(views.resolveStructureReference(combined)).isNotNull();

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
            assertThat(creditPrerequisites(id, move.next())).contains(move.done());
            return oldPlans.getPlan(id, move.landscape(), day);
        });
        assertThat(saved.stale()).isFalse();
        assertThat(saved.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(move.next()));
        String stored = stored(id, move);
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(id, move.landscape(), List.of(move.section(move.firstUnit()))))
                .contains(move.done()).doesNotContain(move.next());
        assertThat(learners.getLearningPlanFocusAtomicGoalIds(id, move.landscape(), List.of(move.section(move.secondUnit()))))
                .contains(move.next()).doesNotContain(move.done());

        var read = plans.getPlan(id, move.landscape(), day);
        assertThat(read.stale()).isFalse();
        assertThat(read.planId()).isEqualTo(saved.planId());
        assertThat(read.revision()).isEqualTo(saved.revision());
        assertThat(read.blocks()).containsExactly(block);
        assertThat(read.nextEligibleGoal()).isEqualTo(saved.nextEligibleGoal());
        var resumed = plans.resumeExplicitly(id, new LearnerLearningPlanApi.ReconcileRequest(day));
        assertThat(resumed.planId()).isEqualTo(saved.planId());
        assertThat(resumed.state().activeGoal().id()).isEqualTo(move.next());
        assertThat(learners.getMastery(id)).containsEntry(move.done(), 1.0).doesNotContainKey(move.next());
        assertThat(stored(id, move)).isEqualTo(stored);
        var edit = plans.upsert(id, move.landscape(),
                new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Plan", read.blocks()), day);
        assertThat(edit.revision()).isEqualTo(saved.revision() + 1);
        assertThat(edit.blocks()).containsExactly(block);

        // A reused address still exposes the new root and today's choices for a completely new plan.
        String root = move.section(move.subject().equals("mathematik") ? "math-root" : "physics-root");
        var today = views.resolveStructureReference(root);
        assertThat(today.referencedGoalIds()).isNotEqualTo(previous.resolveStructureReference(root).referencedGoalIds());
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
                        "physics-root", "0c305cf9-3923-51cf-a9ae-5849edc99c9f"));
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
        String section = "composition:" + example.view() + ":structure:" + example.section();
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
            creditPrerequisites(id, goal);
            return oldPlans.getPlan(id, subject, day);
        });
        assertThat(saved.nextEligibleGoal()).isEqualTo(new LearnerLearningPlanApi.NextEligibleGoal(goal));
        var read = plans.getPlan(id, subject, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).containsExactly(block);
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
            var changed = new LearnerLearningPlanApi.Block(block.id(), "learning", root == null ? goal : null,
                    block.title(), block.startDate(), block.endDate(), null, atoms, null, true);
            assertThatThrownBy(() -> plans.upsert(id, subject, new LearnerLearningPlanApi.UpsertRequest(
                    read.revision(), "Plan", List.of(changed)), day)).isInstanceOfSatisfying(ResponseStatusException.class,
                            error -> assertThat(error.getStatusCode().value()).isEqualTo(400));
        }
        if (example.lower()) {
            var backup = learners.exportLearner(id);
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
        assertThat(edit.blocks()).containsExactly(block);
        plans.removePlan(id, subject, edit.revision());
        assertThat(learners.getPlanningScope(id, subject).scopeAtomicGoalIds()).doesNotContain(goal);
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
        var saved = new TransactionTemplate(transactions).execute(status -> oldPlans.upsert(id, subject, request, day));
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

    private CompositionViewService previousCourse(String subject, Path directory) throws Exception {
        var path = Files.createDirectories(directory.resolve("DE/Gymnasium/composition-views").resolve(subject));
        String resource = "/curriculum-compatibility/" + subject + "-20261217.json.gz";
        try (var stream = new GZIPInputStream(getClass().getResourceAsStream(resource))) {
            Map<String, String> files = json.readValue(stream, new TypeReference<>() {});
            assertThat(files).hasSize(5);
            for (var entry : files.entrySet()) Files.writeString(path.resolve(entry.getKey()), entry.getValue());
        }
        var properties = new LandscapeProperties();
        properties.setDirectory(directory.toString());
        return new CompositionViewService(properties, json);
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
        var config = new LinkedHashMap<String, Object>(Map.of(
                ROOT, Map.of("selected", true, "stage", lower ? "SekI" : "CrossStage"),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", true),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", true),
                subject, lower ? Map.of("selected", true) : Map.of("selected", true, "filterId", "GK"),
                "__skillpilotPersonalizationFlow", Map.of(
                        "rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true)));
        if (lower) config.remove("__skillpilot_stage_scope_sek2__");
        learner.setPersonalCurriculum(json.writeValueAsString(config));
        owners.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }
}
