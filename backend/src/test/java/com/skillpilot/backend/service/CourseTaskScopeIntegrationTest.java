package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.srs.SrsCard;
import com.skillpilot.backend.service.srs.SrsCardRelease;
import com.skillpilot.backend.service.srs.SrsDeckCatalog;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * The course rule for tasks (Product Owner, 5 December 2026) on the real catalog: a course offers a task only when
 * everything it requires belongs to the course ({@link CourseTaskScope}). The shared fixture checks the decision itself
 * ({@code CourseTaskScopeFixtureTest}); this class checks what it means for a learner: who is affected, which tasks stay,
 * and that nothing stored is rewritten (results, the active goal, plans, backups and cards).
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:course-task-scope;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
class CourseTaskScopeIntegrationTest {
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    /** "Wellenphänomene, Ultraschall und Wellengleichung" (GK, LK): requires the Leistungskurs goal WAVE_EQUATION. */
    private static final String WAVES_TASK = "eecb0af8-a45a-51fc-8987-2acb6292ca7f";
    /** "Interferenz, stehende Wellen und Musikinstrumente" (GK, LK): requires two Leistungskurs goals. */
    private static final String WAVE_APPLICATION_TASK = "ab2b9c0f-db98-5d20-adee-e46eafe037b4";
    /** "Wellengleichung formulieren" (LK only). */
    private static final String WAVE_EQUATION = "e160acb4-5b88-509e-8055-2653df420c65";
    /** "Schwingungsanalyse und Energiebilanz" (GK): a task of the same group whose requirements all belong to the Grundkurs. */
    private static final String OSCILLATION_TASK = "1659e056-c7ac-553d-b4d6-467cc5688dd1";
    /** Two further tasks of "Übungen Q2" that both courses offer. */
    private static final List<String> SHARED_Q2_TASKS = List.of("82feb329-c3bc-58ba-a5b0-6ccdf226dbeb",
            "b15f3e47-6051-5382-aa86-1e4f09e245d5");
    /** The catalog cluster "Übungen Q2". */
    private static final String EXERCISES_Q2 = "9dd7c596-a751-523c-acba-916f73e900a5";
    /** The parts A to D of the Hessian E.1 unit assignment. */
    private static final List<String> E1_PARTS = List.of("ee7d5f3d-858f-59d6-89b0-e5a7f437f458",
            "39f52dcb-ff1d-5cad-9ccb-30da803cfa85", "c933b7d2-edcb-5747-9378-9762659f260a",
            "f13ca187-b680-5f47-b4ad-76bd474bd8a2");
    /** The shared matrix assessment of Mathematics (GK, LK): requires two Leistungskurs goals. */
    private static final String MATRIX_TASK = "81823f27-0c92-5444-ac4e-32b83169f318";
    /** The Physics card deck "Lernkarten - Q2". */
    private static final String Q2_DECK = "0ceb4400-3e8f-586c-a669-a8877906bd8d";

    @Autowired LearnerService learnerService;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired LandscapeService landscapes;
    @Autowired DeckResourceService decks;
    @Autowired ObjectMapper mapper;

    @Test
    void onlyOneStoredCourseTakesOutTheTasksThatRequireAGoalOfTheOtherCourse() throws Exception {
        String grundkurs = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        Set<String> excluded = excluded(grundkurs);
        assertThat(excluded).contains(WAVES_TASK, WAVE_APPLICATION_TASK, WAVE_EQUATION).doesNotContain(OSCILLATION_TASK)
                .doesNotContainAnyElementsOf(SHARED_Q2_TASKS);
        // Measured on 5 December 2026: fourteen tasks of the Hessian Physics Grundkurs (Sek II).
        assertThat(excluded.stream().filter(id -> CourseTaskScope.isTask(landscapes.getGoalDefinition(id)))).hasSize(14);
        assertThat(targets(grundkurs)).doesNotContainAnyElementsOf(excluded).contains(OSCILLATION_TASK);
        assertThat(learningScope(grundkurs).learningAtomicGoalIds()).doesNotContainAnyElementsOf(excluded);
        assertThat(learnerService.getPlanningScope(grundkurs, PHYSICS).scopeAtomicGoalIds())
                .doesNotContain(WAVES_TASK, WAVE_APPLICATION_TASK, WAVE_EQUATION).contains(OSCILLATION_TASK);

        String leistungskurs = learner(PHYSICS, "DE-HE", "SekII", null, "LK");
        assertThat(excluded(leistungskurs)).doesNotContain(WAVES_TASK, WAVE_APPLICATION_TASK, WAVE_EQUATION);
        assertThat(learnerService.getPlanningScope(leistungskurs, PHYSICS).scopeAtomicGoalIds())
                .contains(WAVES_TASK, WAVE_APPLICATION_TASK);
        // Both courses, or no stored course: every task stays.
        for (String course : java.util.Arrays.asList("GK+LK", null)) {
            String learner = learner(PHYSICS, "DE-HE", "SekII", null, course);
            assertThat(excluded(learner)).as("course %s", course).isEmpty();
            assertThat(learnerService.getPlanningScope(learner, PHYSICS).scopeAtomicGoalIds()).as("course %s", course)
                    .contains(WAVES_TASK, WAVE_APPLICATION_TASK);
        }
    }

    @Test
    void bavarianMathematicsAndTheHessianE1PartsKeepTheirTasks() throws Exception {
        // The Bavarian Mathematics view switches the course filter off, and with it the rule.
        assertThat(excluded(learner(MATHEMATICS, "DE-BY", "CrossStage", "G9", "GK"))).isEmpty();
        assertThat(excluded(learner(MATHEMATICS, "DE-HE", "CrossStage", "G9", "GK"))).contains(MATRIX_TASK);
        // The parts A to D of the Hessian E.1 unit assignment stay targets in all eight Hessian Physics views.
        int views = 0;
        for (String course : List.of("GK", "LK")) {
            for (String[] scope : new String[][] {{"SekII", null}, {"CrossStage", null}, {"CrossStage", "G8"},
                    {"CrossStage", "G9"}}) {
                String learner = learner(PHYSICS, "DE-HE", scope[0], scope[1], course);
                assertThat(excluded(learner)).as("%s %s %s", course, scope[0], scope[1]).doesNotContainAnyElementsOf(E1_PARTS);
                assertThat(targets(learner)).as("%s %s %s", course, scope[0], scope[1]).containsAll(E1_PARTS);
                views++;
            }
        }
        assertThat(views).isEqualTo(8);
    }

    @Test
    void aPassedResultOfATaskTheCourseDoesNotOfferStaysAndIsShown() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        Learner learner = learners.findById(learnerId).orElseThrow();
        masteries.saveAndFlush(new Mastery(learner, WAVES_TASK, 1.0));
        assertThat(learnerService.getMastery(learnerId)).containsEntry(WAVES_TASK, 1.0);
        var backup = learnerService.exportLearner(learnerId);
        assertThat(backup.data().mastery()).containsKey(WAVES_TASK);
        learnerService.importLearner(learnerId, backup);
        assertThat(learnerService.getMastery(learnerId)).containsEntry(WAVES_TASK, 1.0);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).anySatisfy(mastery -> {
            assertThat(mastery.getGoalKey()).isEqualTo(WAVES_TASK);
            assertThat(mastery.getValue()).isEqualTo(1.0);
        });
    }

    @Test
    void aStoredActiveTaskTheCourseDoesNotOfferReadsNotActiveUntilTheCourseOffersItAgain() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "LK");
        Learner learner = learners.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(WAVES_TASK);
        learner.setLearningState(LearningState.TEACHING);
        learners.saveAndFlush(learner);
        assertThat(activeGoalId(learnerService.getLearnerState(learnerId))).isEqualTo(WAVES_TASK);

        // Decision E2: the Grundkurs reads it as not active, in the Cockpit's read as in the coach's, and no read clears it.
        setCourse(learnerId, PHYSICS, "GK");
        var cockpit = learnerService.getLearnerState(learnerId);
        assertThat(activeGoalId(cockpit)).isNull();
        assertThat(cockpit.learningState()).isEqualTo(LearningState.FRONTIER.name());
        assertThat(activeGoalId(learnerService.getCoachLearnerState(learnerId))).isNull();
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).extracting(FrontierGoal::id).doesNotContain(WAVES_TASK);
        Learner stored = learners.findById(learnerId).orElseThrow();
        assertThat(stored.getActiveGoalId()).as("nothing stored is rewritten").isEqualTo(WAVES_TASK);
        assertThat(stored.getLearningState()).isEqualTo(LearningState.TEACHING);

        setCourse(learnerId, PHYSICS, "LK");
        assertThat(activeGoalId(learnerService.getLearnerState(learnerId))).isEqualTo(WAVES_TASK);
    }

    @Test
    void aStoredPlanReadsWithoutTheTasksAndKeepsThemInStorageAndInABackup() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "LK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        List<String> captured = List.of(SHARED_Q2_TASKS.get(0), SHARED_Q2_TASKS.get(1), WAVES_TASK);
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, captured))), today);
        String storedBefore = storedBlocksJson(learnerId);

        setCourse(learnerId, PHYSICS, "GK");
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(SHARED_Q2_TASKS);
        assertThat(storedBlocksJson(learnerId)).isEqualTo(storedBefore).contains(WAVES_TASK);
        // A backup holds the block as stored, and its restore keeps it so.
        var backup = learnerService.exportLearner(learnerId);
        assertThat(mapper.writeValueAsString(backup.data().learningPlans())).contains(WAVES_TASK);
        learnerService.importLearner(learnerId, backup);
        assertThat(storedBlocks(learnerId).getFirst().atomicGoalIds()).containsExactlyElementsOf(captured);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).blocks().getFirst().atomicGoalIds())
                .containsExactlyElementsOf(SHARED_Q2_TASKS);
        // The course that offers the task reads it again.
        setCourse(learnerId, PHYSICS, "LK");
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).blocks().getFirst().atomicGoalIds())
                .containsExactlyElementsOf(captured);

        // A plan with nothing left reads as outdated; ordinary learning stays open.
        String other = learner(PHYSICS, "DE-HE", "SekII", null, "LK");
        learningPlans.upsert(other, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Wellen", List.of(
                block("waves", monday, List.of(WAVES_TASK, WAVE_APPLICATION_TASK)))), today);
        setCourse(other, PHYSICS, "GK");
        assertThat(learningPlans.getPlan(other, PHYSICS, today).stale()).isTrue();
        assertThat(storedBlocks(other).getFirst().atomicGoalIds()).containsExactly(WAVES_TASK, WAVE_APPLICATION_TASK);
        assertThat(learnerService.getUncompactedRichFrontier(other)).isNotEmpty();
    }

    @Test
    void aNewPlanInTheHessianPhysicsGrundkursCanBeSaved() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String view = "de-he-gym-sekii-physics-gk";
        List<LearnerLearningPlanApi.Block> blocks = new java.util.ArrayList<>();
        int week = 0;
        for (String node : List.of("physics-e1-motion", "physics-q2", "physics-q4")) {
            String focus = "composition:" + view + ":structure:" + node;
            List<String> selection = learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(focus));
            assertThat(selection).as(node).isNotEmpty().doesNotContain(WAVES_TASK, WAVE_APPLICATION_TASK, WAVE_EQUATION);
            blocks.add(new LearnerLearningPlanApi.Block(node, "learning", focus, node, monday.plusWeeks(week),
                    monday.plusWeeks(week).plusDays(6), null, selection, List.of(focus), true));
            week++;
        }
        var saved = learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Physik", blocks), today);
        assertThat(saved.stale()).isFalse();
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).hasSize(3);
    }

    @Test
    void theCardsOfGoalsThatLeftTheCourseAreNotCountedAndNoCardIsReleasedWithoutLearning() throws Exception {
        String grundkurs = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        Object projection = projection(grundkurs);
        Set<String> excluded = invoke(projection, "courseExcludedGoalIds");
        Set<String> targets = invoke(projection, "targetGoalIds");
        LearningGoal deck = landscapes.getGoalDefinition(Q2_DECK);
        List<SrsCard> cards = deckCards(target, deck);
        SrsCardRelease counting = ReflectionTestUtils.invokeMethod(target, "deckCardRelease", projection, deck, SrsCardRelease.all());
        List<SrsCard> counted = counting.countedCards(cards);
        // Measured on 5 December 2026: 12 of the deck's 16 cards count for the Grundkurs; the deck stays completable.
        assertThat(cards).hasSize(16);
        assertThat(counted).hasSize(12);
        for (SrsCard card : cards) {
            if (counted.contains(card)) continue;
            assertThat(excluded).as("origins of %s", card.id()).containsAll(card.understandingGoalIds());
        }
        // A counted card that names an origin the course left keeps an origin among the targets, so the learner earns it.
        Learner learner = learners.findById(grundkurs).orElseThrow();
        SrsCardRelease release = deckCardRelease(target, projection, deck,
                ReflectionTestUtils.invokeMethod(target, "cardRelease", learner, projection));
        for (SrsCard card : counted) {
            if (card.understandingGoalIds().stream().noneMatch(excluded::contains)) continue;
            assertThat(card.understandingGoalIds()).as("origins of %s", card.id()).anyMatch(targets::contains);
            assertThat(release.isReleased(card)).as("%s without learning", card.id()).isFalse();
        }
        // The Leistungskurs counts every card.
        Object advanced = projection(learner(PHYSICS, "DE-HE", "SekII", null, "LK"));
        SrsCardRelease all = ReflectionTestUtils.invokeMethod(target, "deckCardRelease", advanced, deck, SrsCardRelease.all());
        assertThat(all.countedCards(cards)).hasSize(16);
    }

    private SrsCardRelease deckCardRelease(Object target, Object projection, LearningGoal deck, SrsCardRelease release) {
        return ReflectionTestUtils.invokeMethod(target, "deckCardRelease", projection, deck, release);
    }

    private List<SrsCard> deckCards(Object target, LearningGoal deck) {
        assertThat(CompletionProfileCompiler.isMemory(deck)).isTrue();
        String source = ReflectionTestUtils.invokeMethod(target, "getVocabularySource", deck);
        var resource = decks.resolveDeckResource(deck.getId(), source);
        SrsDeckCatalog catalog = (SrsDeckCatalog) ReflectionTestUtils.getField(target, "deckCatalog");
        return ReflectionTestUtils.invokeMethod(target, "filterSrsCards", deck, catalog.deck(resource, new HashMap<>()), true);
    }

    private static String activeGoalId(UnifiedLearnerStateResponse state) {
        return state.activeGoal() == null ? null : state.activeGoal().id();
    }

    private static LearnerLearningPlanApi.Block block(String id, LocalDate start, List<String> goals) {
        String focus = EXERCISES_Q2;
        return new LearnerLearningPlanApi.Block(id, "learning", focus, id, start, start.plusDays(6), null, goals,
                List.of(focus), true);
    }

    private String storedBlocksJson(String learnerId) {
        return planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow().getBlocksJson();
    }

    private List<LearnerLearningPlanApi.Block> storedBlocks(String learnerId) throws Exception {
        return mapper.readValue(storedBlocksJson(learnerId), new TypeReference<>() { });
    }

    private Set<String> excluded(String learnerId) {
        return invoke(projection(learnerId), "courseExcludedGoalIds");
    }

    private Set<String> targets(String learnerId) {
        return invoke(projection(learnerId), "targetGoalIds");
    }

    private PersonalCurriculumLearningScope learningScope(String learnerId) {
        return invoke(projection(learnerId), "learningScope");
    }

    private Object projection(String learnerId) {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "getGoalProjection", learner.getSelectedCurriculum(),
                learner.getPersonalCurriculum());
    }

    @SuppressWarnings("unchecked")
    private static <T> T invoke(Object target, String method) {
        return (T) ReflectionTestUtils.invokeMethod(target, method);
    }

    private void setCourse(String learnerId, String subject, String course) throws Exception {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Map<String, Object> config = mapper.readValue(learner.getPersonalCurriculum(), new TypeReference<>() { });
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (course != null) entry.put("filterId", course);
        config.put(subject, entry);
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
    }

    private String learner(String subject, String jurisdiction, String stage, String duration, String course) throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("course-task-scope-" + UUID.randomUUID());
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> scope = new LinkedHashMap<>(Map.of("selected", true, "filterId", jurisdiction, "stage", stage));
        if (duration != null) scope.put("durationModel", duration);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, scope);
        if ("CrossStage".equals(stage)) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        }
        Map<String, Object> entry = new LinkedHashMap<>(Map.of("selected", true));
        if (course != null) entry.put("filterId", course);
        config.put(subject, entry);
        config.put("__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(),
                "migrationCompleted", true));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }
}
