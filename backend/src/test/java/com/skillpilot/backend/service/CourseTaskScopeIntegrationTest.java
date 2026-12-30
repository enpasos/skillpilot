package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.ClientStateRequest;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import com.skillpilot.backend.completion.CompletionProfileCompiler;
import com.skillpilot.backend.completion.PersonalCurriculumLearningScope;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.PlannedGoal;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import com.skillpilot.backend.service.srs.SrsCard;
import com.skillpilot.backend.service.srs.SrsCardRelease;
import com.skillpilot.backend.service.srs.SrsCardStateStore;
import com.skillpilot.backend.service.srs.SrsDeckCatalog;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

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
    private static final String CHEMISTRY = "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0";
    private static final String BIOLOGY = "08a43a1b-d97e-522c-9dfa-c950a493364e";
    private static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    private static final String MATHEMATICS = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final List<String> LAENDER = List.of("DE-BB", "DE-BE", "DE-BW", "DE-BY", "DE-HB", "DE-HE", "DE-HH",
            "DE-MV", "DE-NI", "DE-NW", "DE-RP", "DE-SH", "DE-SL", "DE-SN", "DE-ST", "DE-TH");
    /**
     * "Q2-Klausuraufgaben Physik selbstständig lösen" (GK, LK), a task of "Übungen Q2": requires the Leistungskurs goal
     * WAVE_EQUATION and ten further Leistungskurs goals.
     */
    private static final String Q2_EXAM_TASK = "50328a4f-91e8-5c8b-8d61-8f9c98a5cddf";
    /**
     * "Wellenphänomene, Ultraschall und Wellengleichung" (GK, LK): until #428 (8 December 2026) it required the
     * Leistungskurs goal WAVE_EQUATION, which none of its parts examines; since then the Grundkurs offers it.
     */
    private static final String WAVES_TASK = "eecb0af8-a45a-51fc-8987-2acb6292ca7f";
    /**
     * "Interferenz, stehende Wellen und Musikinstrumente" (GK, LK): until #428 it required two Leistungskurs goals, which
     * none of its parts examines; since then the Grundkurs offers it.
     */
    private static final String WAVE_APPLICATION_TASK = "ab2b9c0f-db98-5d20-adee-e46eafe037b4";
    /**
     * "Quantenobjekte, Unbestimmtheit und Messproblem" (LK): its parts examine Leistungskurs content of the Hessian
     * Kerncurriculum (Q4.1), so since #428 (8 December 2026) its own tags name the Leistungskurs only.
     */
    private static final String QUANTUM_TASK = "b585ff81-6332-5d11-ae63-ee6a9928c00d";
    /** "Wellengleichung formulieren" (LK only). */
    private static final String WAVE_EQUATION = "e160acb4-5b88-509e-8055-2653df420c65";
    /** "Schwingungsanalyse und Energiebilanz" (GK): a task of the same group whose requirements all belong to the Grundkurs. */
    private static final String OSCILLATION_TASK = "1659e056-c7ac-553d-b4d6-467cc5688dd1";
    /** Two further tasks of "Übungen Q2" that both courses offer. */
    private static final List<String> SHARED_Q2_TASKS = List.of("82feb329-c3bc-58ba-a5b0-6ccdf226dbeb",
            "b15f3e47-6051-5382-aa86-1e4f09e245d5");
    /** The Hessian Q2 topic "Induktion", a section of the Grundkurs view. */
    private static final String INDUCTION_SECTION = "he-physics-topic-b2b74d0a-575c-5c6b-8e24-b0b0f32c1126";
    /** The catalog cluster "Übungen Q2". */
    private static final String EXERCISES_Q2 = "9dd7c596-a751-523c-acba-916f73e900a5";
    /** The catalog cluster "Übungen Q3" ("Übungen Q3 und Q4" in the Hessian views). */
    private static final String EXERCISES_Q3 = "b47a2a23-b56d-5433-9036-075d6bb7c782";
    /**
     * Two tasks of "Übungen Q3" (GK, LK) the Grundkurs does not offer: "Q3-Klausuraufgaben Physik selbstständig lösen"
     * requires ten Leistungskurs goals, "Photonenmodell und Fotoeffekt" the Leistungskurs goal "Fotoeffekt-Daten
     * auswerten".
     */
    private static final List<String> Q3_TASKS_OUTSIDE_GRUNDKURS = List.of("a94f9b05-ecb1-5a13-8364-44c1c98be8e4",
            "22bdd29e-00d3-5d43-97d6-8b442b8bfc8c");
    /** The parts A to D of the Hessian E.1 unit assignment. */
    private static final List<String> E1_PARTS = List.of("ee7d5f3d-858f-59d6-89b0-e5a7f437f458",
            "39f52dcb-ff1d-5cad-9ccb-30da803cfa85", "c933b7d2-edcb-5747-9378-9762659f260a",
            "f13ca187-b680-5f47-b4ad-76bd474bd8a2");
    /** The shared matrix assessment of Mathematics (GK, LK): requires two Leistungskurs goals. */
    private static final String MATRIX_TASK = "81823f27-0c92-5444-ac4e-32b83169f318";
    /** The Physics card deck "Lernkarten - Q2". */
    private static final String Q2_DECK = "0ceb4400-3e8f-586c-a669-a8877906bd8d";
    private static final String GERMAN = "67bd301b-e11a-582d-94ba-4f4b1a4cefff";
    private static final String INFORMATICS = "7d51b38c-a149-5407-bddc-d2ce7878b020";
    /** The German card deck "Lernkarten - Rhetorik, Medien und Sprachmodelle". */
    private static final String RHETORIC_DECK = "d44c70eb-2cfb-5fc0-9a0c-64902ce1f1f6";
    /** Its card "Was unterscheidet Stil und Register?": one origin leaves the Grundkurs, the other is outside its scope. */
    private static final String STYLE_AND_REGISTER_CARD = "german_rhetoric_media_language_007";
    /** "Normalenform und Hessesche Normalenform einer Ebene anwenden (LK)": the goal of Mathematics case 9. */
    private static final String NORMAL_FORM = "36e0de23-1e3b-5c69-888f-e5e19e79cbbe";
    /** "Ebenen durch verschiedene Gleichungsformen beschreiben", NORMAL_FORM's section in Saarland and Thuringia before case 9. */
    private static final String PLANE_FORMS = "math-source-ed62ab23-4991-52e2-93fc-a1052fd0063a-sekii-e";
    /**
     * The goals that case 9 moved out of PLANE_FORMS in Saarland and Thuringia: NORMAL_FORM, and the angle of
     * intersection, the relative position of a line and a plane and the choice of a distance method, which moved
     * before the goals that need them in "Körper, Flächen und Volumen im Raum".
     */
    private static final List<String> MOVED_FROM_PLANE_FORMS = List.of(NORMAL_FORM,
            "57b11e9a-4acf-5ebe-b2b6-c9f99d2b5bb5", "24174bba-a654-5f81-8de3-ca5bd09d9b6f",
            "fac75b4a-4ec2-5d38-bbce-9b002c8a4904");

    @Autowired LearnerService learnerService;
    @Autowired SrsCardStateStore cardStates;
    @Autowired VerifiedExamPassService examPasses;
    @Autowired TransactionTemplate transactions;
    @Autowired LearnerLearningPlanService learningPlans;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired PlannedGoalRepository focus;
    @Autowired LandscapeService landscapes;
    @Autowired DeckResourceService decks;
    @Autowired ObjectMapper mapper;

    @ParameterizedTest
    @CsvSource({
        PHYSICS + ",GK,2",
        PHYSICS + ",LK,9"
    })
    void nationalBlocksAdmitOnlyTheirReviewedTeachingTargets(String subject, String course, int count) throws Exception {
        var review = NationalCourseTargets.forCourse(subject, course);
        var ids = review.blockByGoal().keySet();
        assertThat(ids).hasSize(count);
        for (String stage : List.of("SekII", "CrossStage")) {
            String id = learner(subject, null, stage, null, course);
            Set<String> views = invoke(projection(id), "compositionViewIds");
            assertThat(views).contains(review.views().get(stage));
            var other = "GK".equals(course) ? "LK" : "GK";
            var targetExceptions = learningScope(id).seedAtomicGoalIds().stream().filter(key -> {
                var goal = landscapes.getGoalDefinition(key);
                return goal.getTags() != null && goal.getTags().contains(other) && !goal.getTags().contains(course)
                        && (goal.getRelease() == null || !course.equals(goal.getRelease().getCourseLevel()));
            }).toList();
            assertThat(targetExceptions).containsExactlyInAnyOrderElementsOf(ids);
            assertThat(learnerService.getPlanningScope(id, subject).scopeAtomicGoalIds()).containsAll(ids);
            if (PHYSICS.equals(subject) && "GK".equals(course)) {
                // The reviewed target belongs to this block's closing exam only. The older shared task stays out.
                String closingExam = "2b778a39-b404-55d4-a242-6e7db3c693d2";
                String oldTask = "22bdd29e-00d3-5d43-97d6-8b442b8bfc8c";
                String block = "composition:" + review.views().get(stage) + ":structure:83fd32ac-0985-51ac-aec0-028d0d65df31";
                assertThat(learningScope(id).seedAtomicGoalIds()).contains(closingExam);
                assertThat(targets(id)).contains(closingExam).doesNotContain(oldTask);
                assertThat(learnerService.resolveLearningPlanGoalIds(id, subject, List.of(block)))
                        .contains(closingExam, "5476480f-7ff2-529f-aade-968198c782a9").doesNotContain(oldTask);
            } else if (PHYSICS.equals(subject) && "LK".equals(course)) {
                String closingExam = "f1033521-8bff-5fbc-8a83-1f985f7eac96";
                String block = "composition:" + review.views().get(stage) + ":structure:a204357f-627b-5886-b05f-fe1f649714ae";
                // This closing exam also builds on a goal of an earlier block that belongs to both courses.
                String unequalStars = "306c6c2f-8a81-5968-82b9-4ccf08d5609d";
                assertThat(learningScope(id).seedAtomicGoalIds()).contains(closingExam, unequalStars);
                assertThat(targets(id)).contains(closingExam, unequalStars)
                        .doesNotContain("dfeda6e5-3256-557c-a706-bec0d0c89ff4", "092017a7-1ce1-54b7-a14c-1658b72d70a7");
                assertThat(learnerService.resolveLearningPlanGoalIds(id, subject, List.of(block)))
                        .contains(closingExam, "6a73cacc-e86d-5248-a180-fd3da8454b0f", "3a4b2f86-5c59-5429-8fb4-75d9b2589cb5");
            }
        }
        String land = learner(subject, "DE-HE", "SekII", null, course);
        assertThat(learningScope(land).seedAtomicGoalIds()).doesNotContainAnyElementsOf(ids);
    }

    @Test
    void theNationalAdvancedChemistryCourseOffersTheClosingTaskOfTheFilmBlock() throws Exception {
        // Fixing a film belongs to the basic course in Saxony and to the national advanced course. The older task on the
        // same goal left the national course, whose block closes with its own task, and stays in Saxony.
        String goal = "f4f7f028-10db-53f9-bdae-456e0c6d0896";
        String closingTask = "7a1c71f2-a0a1-5a45-a8b5-89573e2e403b";
        String olderTask = "61c1d898-07b3-53a0-b8a0-a7c49006eff9";
        for (String stage : List.of("SekII", "CrossStage")) {
            assertThat(targets(learner(CHEMISTRY, null, stage, null, "LK"))).as(stage)
                    .contains(goal, closingTask).doesNotContain(olderTask);
        }
        assertThat(targets(learner(CHEMISTRY, "DE-SN", "CrossStage", null, "GK"))).contains(goal, closingTask, olderTask);
    }

    @ParameterizedTest
    @CsvSource({MATHEMATICS, PHYSICS, CHEMISTRY, BIOLOGY, ECONOMICS})
    void eachNationalDeckKeepsCardsThatWaitForTheirLearningBasis(String subject) throws Exception {
        var target = AopTestUtils.getUltimateTargetObject(learnerService);
        for (String stage : List.of("SekI", "SekII", "CrossStage")) {
            for (String course : "SekI".equals(stage) ? List.of("") : List.of("GK", "LK", "GK+LK")) {
                String id = learner(subject, null, stage, null, course.isEmpty() ? null : course);
                Object projection = projection(id);
                var scope = learningScope(id);
                var basis = scope.learningAtomicGoalIds();
                var decks = scope.seedAtomicGoalIds().stream().map(landscapes::getGoalDefinition)
                        .filter(CompletionProfileCompiler::isMemory).toList();
                assertThat(decks).as("%s %s %s", subject, stage, course).isNotEmpty();
                for (var deck : decks) {
                    var before = deckCardRelease(target, projection, deck, new SrsCardRelease(basis, Set.of()));
                    var after = deckCardRelease(target, projection, deck, new SrsCardRelease(basis, basis));
                    var cards = before.countedCards(deckCards(target, deck));
                    assertThat(cards).as("%s %s %s", deck.getId(), stage, course).isNotEmpty()
                            .noneMatch(before::isReleased).allMatch(after::isReleased);
                }
            }
        }
    }

    @Test
    void onlyOneStoredCourseTakesOutTheTasksThatRequireAGoalOfTheOtherCourse() throws Exception {
        String grundkurs = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        Set<String> excluded = excluded(grundkurs);
        assertThat(excluded).contains(Q2_EXAM_TASK, WAVE_EQUATION).doesNotContain(OSCILLATION_TASK)
                .doesNotContainAnyElementsOf(SHARED_Q2_TASKS);
        // Measured on 5 December 2026: fourteen tasks of the Hessian Physics Grundkurs (Sek II). Since #428 (8 December
        // 2026) ten: the two wave tasks and the relativity task f532c772 no longer require a Leistungskurs goal that
        // none of their parts examines, and the quantum task b585ff81 belongs to the Leistungskurs only by its own tags,
        // so the course filter leaves it out before the rule.
        assertThat(excluded.stream().filter(id -> CourseTaskScope.isTask(landscapes.getGoalDefinition(id)))).hasSize(10);
        assertThat(excluded).doesNotContain(WAVES_TASK, WAVE_APPLICATION_TASK, QUANTUM_TASK);
        assertThat(targets(grundkurs)).doesNotContainAnyElementsOf(excluded).doesNotContain(QUANTUM_TASK)
                .contains(OSCILLATION_TASK, WAVES_TASK, WAVE_APPLICATION_TASK);
        assertThat(learningScope(grundkurs).learningAtomicGoalIds()).doesNotContainAnyElementsOf(excluded);
        assertThat(learnerService.getPlanningScope(grundkurs, PHYSICS).scopeAtomicGoalIds())
                .doesNotContain(Q2_EXAM_TASK, WAVE_EQUATION).contains(OSCILLATION_TASK, WAVES_TASK, WAVE_APPLICATION_TASK);

        String leistungskurs = learner(PHYSICS, "DE-HE", "SekII", null, "LK");
        assertThat(excluded(leistungskurs)).doesNotContain(Q2_EXAM_TASK, WAVE_EQUATION);
        assertThat(learnerService.getPlanningScope(leistungskurs, PHYSICS).scopeAtomicGoalIds())
                .contains(Q2_EXAM_TASK, WAVES_TASK, WAVE_APPLICATION_TASK);
        // Both courses, or no stored course: every task stays.
        for (String course : java.util.Arrays.asList("GK+LK", null)) {
            String learner = learner(PHYSICS, "DE-HE", "SekII", null, course);
            assertThat(excluded(learner)).as("course %s", course).isEmpty();
            assertThat(learnerService.getPlanningScope(learner, PHYSICS).scopeAtomicGoalIds()).as("course %s", course)
                    .contains(Q2_EXAM_TASK, WAVES_TASK, WAVE_APPLICATION_TASK);
        }
    }

    @Test
    void aTaskTheCourseDoesNotOfferDoesNotComeBackAsAPrerequisiteOfAnotherGoal() throws Exception {
        // The national Informatics Grundkurs view (decision of 5 December 2026 on finding 3): before, four tasks the
        // Grundkurs does not offer came back into the learning basis as prerequisites of goals that stay.
        String grundkurs = learner(INFORMATICS, null, "CrossStage", null, "GK");
        Object projection = projection(grundkurs);
        Set<String> excluded = invoke(projection, "courseExcludedGoalIds");
        Set<String> basis = learningScope(grundkurs).learningAtomicGoalIds();
        List<String> tasks = excluded.stream().filter(id -> CourseTaskScope.isTask(landscapes.getGoalDefinition(id))).toList();
        // Measured on 5 December 2026: sixteen tasks, as the progress dashboard counts them.
        assertThat(tasks).hasSize(16);
        assertThat(basis).doesNotContainAnyElementsOf(excluded);
        assertThat(targets(grundkurs)).doesNotContainAnyElementsOf(excluded);
        // An understanding goal that requires such a task stays, and its requirement is cut in the learner's graph, so
        // it does not wait for the task.
        Map<String, LearningGoal> graph = invoke(projection, "canonicalPrerequisiteGoals");
        List<String> staying = basis.stream().filter(id -> !CourseTaskScope.isTask(landscapes.getGoalDefinition(id)))
                .filter(id -> landscapes.getGoalDefinition(id).getRequires() != null
                        && landscapes.getGoalDefinition(id).getRequires().stream().anyMatch(tasks::contains)).toList();
        assertThat(staying).isNotEmpty();
        for (String id : staying) {
            assertThat(graph.get(id).getRequires()).as("requirements of %s", id).doesNotContainAnyElementsOf(tasks);
        }
        // The Leistungskurs offers them.
        assertThat(excluded(learner(INFORMATICS, null, "CrossStage", null, "LK"))).doesNotContainAnyElementsOf(tasks);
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
        masteries.saveAndFlush(new Mastery(learner, Q2_EXAM_TASK, 1.0));
        assertThat(learnerService.getMastery(learnerId)).containsEntry(Q2_EXAM_TASK, 1.0);
        var backup = learnerService.exportLearner(learnerId);
        assertThat(backup.data().mastery()).containsKey(Q2_EXAM_TASK);
        learnerService.importLearner(learnerId, backup);
        assertThat(learnerService.getMastery(learnerId)).containsEntry(Q2_EXAM_TASK, 1.0);
        assertThat(masteries.findByLearner_SkillpilotId(learnerId)).anySatisfy(mastery -> {
            assertThat(mastery.getGoalKey()).isEqualTo(Q2_EXAM_TASK);
            assertThat(mastery.getValue()).isEqualTo(1.0);
        });
    }

    @Test
    void aStoredActiveTaskStaysThroughAChangeOfCourseAndReadsNotActiveUntilTheCourseOffersItAgain() throws Exception {
        String learnerId = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "LK");
        Learner learner = learners.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(Q2_EXAM_TASK);
        learner.setLearningState(LearningState.TEACHING);
        learners.saveAndFlush(learner);
        assertThat(activeGoalId(learnerService.getLearnerState(learnerId))).isEqualTo(Q2_EXAM_TASK);

        // Decision E2, through the learner's own change of course: the personalization keeps the active task, the
        // Grundkurs reads it as not active, in the Cockpit's read as in the coach's, and no read clears it.
        changeCourse(learnerId, PHYSICS, "GK");
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(Q2_EXAM_TASK);
        var cockpit = learnerService.getLearnerState(learnerId);
        assertThat(activeGoalId(cockpit)).isNull();
        assertThat(cockpit.learningState()).isEqualTo(LearningState.FRONTIER.name());
        assertThat(activeGoalId(learnerService.getCoachLearnerState(learnerId))).isNull();
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).extracting(FrontierGoal::id)
                .doesNotContain(Q2_EXAM_TASK);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).as("nothing stored is rewritten")
                .isEqualTo(Q2_EXAM_TASK);

        changeCourse(learnerId, PHYSICS, "LK");
        assertThat(activeGoalId(learnerService.getLearnerState(learnerId))).isEqualTo(Q2_EXAM_TASK);
    }

    @Test
    void aStoredFocusOnATaskTheCourseDoesNotOfferStaysAndReadsAsTheSectionAboveIt() throws Exception {
        String learnerId = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "LK");
        learnerService.setPlannedGoals(learnerId, Set.of(Q2_EXAM_TASK));
        assertThat(focusAsRead(learnerId)).containsExactly(Q2_EXAM_TASK);

        // The change of course and the Cockpit's read keep the stored focus; it reads like a focus on a section the
        // tree left without a goal: as the nearest section above it that the Grundkurs shows.
        changeCourse(learnerId, PHYSICS, "GK");
        learnerService.getLearnerState(learnerId);
        assertThat(storedFocus(learnerId)).containsExactly(Q2_EXAM_TASK);
        List<String> read = focusAsRead(learnerId);
        assertThat(read).isNotEmpty().doesNotContain(Q2_EXAM_TASK);
        // The frontier is the one of that section as a focus (in strict mode only goals under it whose
        // prerequisites are met, so none for this new learner); it never offers the task.
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).extracting(FrontierGoal::id)
                .doesNotContain(Q2_EXAM_TASK)
                .containsExactlyInAnyOrderElementsOf(learnerService.getUncompactedRichFrontierForFocus(learnerId, read)
                        .stream().map(FrontierGoal::id).toList());
        // A backup holds the focus as stored, and its restore keeps it so.
        var backup = learnerService.exportLearner(learnerId);
        assertThat(backup.data().plannedGoals()).containsExactly(Q2_EXAM_TASK);
        learnerService.importLearner(learnerId, backup);
        assertThat(storedFocus(learnerId)).containsExactly(Q2_EXAM_TASK);
        assertThat(focusAsRead(learnerId)).isEqualTo(read);

        changeCourse(learnerId, PHYSICS, "LK");
        assertThat(focusAsRead(learnerId)).containsExactly(Q2_EXAM_TASK);
    }

    @Test
    void aStoredActiveTaskTheCourseDoesNotOfferIsSkippedByTheLearnersChoicesAndAnExplicitContinuation() throws Exception {
        String learnerId = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "LK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", today.with(DayOfWeek.MONDAY), SHARED_Q2_TASKS))), today);
        Learner learner = learners.findById(learnerId).orElseThrow();
        learner.setFollowLearningPlans(true);
        learner.setActiveGoalId(Q2_EXAM_TASK);
        learner.setLearningState(LearningState.TEACHING);
        learners.saveAndFlush(learner);
        // The Leistungskurs waits for the active task.
        assertThat(learningPlans.getManualCoachPlanGoals(learnerId, "de")).isEmpty();

        changeCourse(learnerId, PHYSICS, "GK");
        // The learner's choices skip the hidden task instead of waiting for it.
        var choices = learningPlans.getManualCoachPlanGoals(learnerId, "de");
        assertThat(choices).isPresent();
        assertThat(choices.get()).isNotEmpty().extracting(LearnerLearningPlanService.CoachPlanGoal::goalId)
                .doesNotContain(Q2_EXAM_TASK);
        // The automatic reconciliation starts nothing and leaves the task stored.
        var automatic = learningPlans.reconcile(learnerId, new LearnerLearningPlanApi.ReconcileRequest(today));
        assertThat(automatic.changed()).isFalse();
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(Q2_EXAM_TASK);
        // An explicit continuation skips it and starts the next goal.
        var resumed = learningPlans.resumeExplicitly(learnerId, new LearnerLearningPlanApi.ReconcileRequest(today));
        assertThat(resumed.changed()).isTrue();
        assertThat(resumed.activeGoalId()).isNotNull().isNotEqualTo(Q2_EXAM_TASK);
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(resumed.activeGoalId());
    }

    @Test
    void aStoredPlanReadsWithoutTheTasksAndKeepsThemInStorageAndInABackup() throws Exception {
        String learnerId = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "LK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        List<String> captured = List.of(SHARED_Q2_TASKS.get(0), SHARED_Q2_TASKS.get(1), Q2_EXAM_TASK);
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, captured))), today);
        String storedBefore = storedBlocksJson(learnerId);

        changeCourse(learnerId, PHYSICS, "GK");
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(SHARED_Q2_TASKS);
        assertThat(storedBlocksJson(learnerId)).isEqualTo(storedBefore).contains(Q2_EXAM_TASK);
        // A backup holds the block as stored, and its restore keeps it so.
        var backup = learnerService.exportLearner(learnerId);
        assertThat(mapper.writeValueAsString(backup.data().learningPlans())).contains(Q2_EXAM_TASK);
        learnerService.importLearner(learnerId, backup);
        assertThat(storedBlocks(learnerId).getFirst().atomicGoalIds()).containsExactlyElementsOf(captured);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).blocks().getFirst().atomicGoalIds())
                .containsExactlyElementsOf(SHARED_Q2_TASKS);
        // The course that offers the task reads it again.
        changeCourse(learnerId, PHYSICS, "LK");
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).blocks().getFirst().atomicGoalIds())
                .containsExactlyElementsOf(captured);

        // A plan with nothing left reads as outdated; ordinary learning stays open.
        String other = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "LK");
        learningPlans.upsert(other, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q3", List.of(
                block("q3", monday, EXERCISES_Q3, Q3_TASKS_OUTSIDE_GRUNDKURS))), today);
        changeCourse(other, PHYSICS, "GK");
        assertThat(learningPlans.getPlan(other, PHYSICS, today).stale()).isTrue();
        assertThat(storedBlocks(other).getFirst().atomicGoalIds()).containsExactlyElementsOf(Q3_TASKS_OUTSIDE_GRUNDKURS);
        assertThat(learnerService.getUncompactedRichFrontier(other)).isNotEmpty();
    }

    @Test
    void aBackupIsRestoredWithoutTheCourseRuleAndReadWithItAfterwards() throws Exception {
        // Decision E3: a block of "Übungen Q3" that names only two tasks the Grundkurs does not offer has nothing left
        // in the Grundkurs.
        String learnerId = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "LK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        List<String> q3Tasks = Q3_TASKS_OUTSIDE_GRUNDKURS;
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q3", List.of(
                block("q3", today.with(DayOfWeek.MONDAY), EXERCISES_Q3, q3Tasks))), today);
        changeCourse(learnerId, PHYSICS, "GK");
        var backup = learnerService.exportLearner(learnerId);

        // The import in the Grundkurs checks and stores the plan as the backup held it, not as outdated.
        learnerService.importLearner(learnerId, backup);
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow();
        assertThat(row.getCurriculumId()).isEqualTo(ROOT).isNotEqualTo(
                com.skillpilot.backend.domain.LearnerLearningPlan.RESTORED_OUTDATED_CURRICULUM_ID);
        assertThat(storedBlocks(learnerId).getFirst().atomicGoalIds()).containsExactlyElementsOf(q3Tasks);
        // The Grundkurs reads it without the tasks: nothing is left, so it is not evaluable; ordinary learning stays open.
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isTrue();
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).isNotEmpty();
        // The Leistungskurs reads it as an ordinary plan.
        changeCourse(learnerId, PHYSICS, "LK");
        var advanced = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(advanced.stale()).isFalse();
        assertThat(advanced.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(q3Tasks);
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
            assertThat(selection).as(node).isNotEmpty().doesNotContain(Q2_EXAM_TASK, WAVE_EQUATION);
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

    // Product Owner, 7 December 2026, with the frame of the review of the same day: a stored plan reads without every
    // goal that has left the learner's learning scope of the plan's subject but lies within the widest scope of the
    // learner's Land and stage (both courses, every extension), like a retired goal, whatever the cause (the course
    // rule, the learner's own course or extension choice). Blocks, receipts, results and fingerprints stay as stored. A
    // goal outside that widest scope, as after a change of Land or stage, still makes the plan outdated, and so does a
    // goal the catalog does not know; a deselected subject keeps its plan as history, and a new selection must still lie
    // in the scope. The tests below hold a Leistungskurs goal in a Grundkurs plan: an understanding goal that lies
    // outside the Grundkurs and that neither the catalog retires nor the course rule takes out, as a plan captured in
    // the Leistungskurs holds it.

    @Test
    void aStoredPlanReadsWithoutAGoalThatLeftTheLearnersScopeAndStaysValid() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String left = goalsOutsideTheGrundkurs(learnerId, 1).getFirst();
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, SHARED_Q2_TASKS))), today);
        // The week's target and progress of the plan with its two goals.
        assertThat(physicsPeriod(learnerId)).as("target and progress before").containsExactly(2, 0);
        List<String> captured = List.of(SHARED_Q2_TASKS.get(0), left, SHARED_Q2_TASKS.get(1));
        storeCapturedBlocks(learnerId, List.of(block("q2", monday, captured)));
        List<Object> stored = storedRow(learnerId);

        // The plan view, the compatibility check, the plan list, the status and the frontier read it without the goal.
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block ->
                assertThat(block.atomicGoalIds()).containsExactlyElementsOf(SHARED_Q2_TASKS));
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, storedBlocks(learnerId))).isTrue();
        assertThat(learningPlans.getPlans(learnerId, today).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isFalse());
        // The status counts the same two goals: the goal read away adds nothing to the target, and passing it adds
        // nothing to the progress.
        assertThat(physicsPeriod(learnerId)).as("target and progress after").containsExactly(2, 0);
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).extracting(FrontierGoal::id).doesNotContain(left);
        Learner owner = learners.findById(learnerId).orElseThrow();
        masteries.saveAndFlush(new Mastery(owner, left, 1.0));
        assertThat(physicsPeriod(learnerId)).as("passing the goal read away").containsExactly(2, 0);
        assertThat(storedRow(learnerId)).as("no read writes the plan").isEqualTo(stored);

        // A backup holds the block as stored, and its restore keeps it so and reads it without the goal.
        var backup = learnerService.exportLearner(learnerId);
        assertThat(mapper.writeValueAsString(backup.data().learningPlans())).contains(left);
        learnerService.importLearner(learnerId, backup);
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow();
        assertThat(row.getCurriculumId()).isEqualTo(ROOT);
        assertThat(storedBlocks(learnerId).getFirst().atomicGoalIds()).containsExactlyElementsOf(captured);
        var restored = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(restored.stale()).isFalse();
        assertThat(restored.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(SHARED_Q2_TASKS);

        // Editing saves what the plan reads; a new selection of the goal is still refused.
        var edited = learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(
                restored.revision(), "Q2", restored.blocks()), today);
        assertThat(edited.stale()).isFalse();
        assertThat(edited.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(SHARED_Q2_TASKS);
        assertThatThrownBy(() -> learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(
                edited.revision(), "Q2", List.of(block("q2", monday, captured))), today))
                .isInstanceOfSatisfying(ResponseStatusException.class, failure -> {
                    assertThat(failure.getStatusCode().value()).isEqualTo(400);
                    assertThat(failure.getReason()).contains("Unknown atomicGoalIds").contains(left);
                });
        // Passing a planned goal counts.
        masteries.saveAndFlush(new Mastery(owner, SHARED_Q2_TASKS.getFirst(), 1.0));
        assertThat(physicsPeriod(learnerId)).as("passing a planned goal").containsExactly(2, 1);
    }

    // The frame of the review of 7 December 2026: a goal that lies outside every course of the learner's new stage or
    // Land is not read away, so the plan reads outdated as before; the plan reads again once the goal is back.

    @Test
    void aChangeOfStageLeavesAPlanWithAGoalOfTheFormerStageOutdated() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "CrossStage", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        Set<String> upperStage = new java.util.HashSet<>();
        for (String course : List.of("GK", "LK")) {
            upperStage.addAll(learnerService.getPlanningScope(learner(PHYSICS, "DE-HE", "SekII", null, course), PHYSICS)
                    .scopeAtomicGoalIds());
        }
        List<String> crossStage = learnerService.getPlanningScope(learnerId, PHYSICS).openAtomicGoalIds();
        String lowerStage = understandingGoals(crossStage).filter(id -> !upperStage.contains(id)).findFirst().orElseThrow();
        String shared = understandingGoals(crossStage).filter(upperStage::contains).findFirst().orElseThrow();
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Beide Stufen", List.of(
                unfocusedBlock("both", monday, List.of(lowerStage, shared)))), today);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isFalse();
        List<Object> stored = storedRow(learnerId);

        changeLandAndStage(learnerId, "DE-HE", "SekII");
        assertThat(goalsReadAway(learnerId)).doesNotContain(lowerStage);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isTrue();
        assertThat(learningPlans.getPlans(learnerId, today).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isTrue());
        assertThat(storedRow(learnerId)).isEqualTo(stored);

        changeLandAndStage(learnerId, "DE-HE", "CrossStage");
        var back = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(back.stale()).isFalse();
        assertThat(back.blocks()).flatExtracting(LearnerLearningPlanApi.Block::atomicGoalIds)
                .containsExactlyInAnyOrder(lowerStage, shared);
    }

    @Test
    void aChangeOfLandLeavesAPlanWithAGoalOfTheFormerLandOutdated() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        Set<String> lowerSaxony = new java.util.HashSet<>();
        for (String course : List.of("GK", "LK")) {
            lowerSaxony.addAll(learnerService.getPlanningScope(learner(PHYSICS, "DE-NI", "SekII", null, course), PHYSICS)
                    .scopeAtomicGoalIds());
        }
        List<String> hesse = learnerService.getPlanningScope(learnerId, PHYSICS).openAtomicGoalIds();
        String hessianOnly = understandingGoals(hesse).filter(id -> !lowerSaxony.contains(id)).findFirst().orElseThrow();
        String shared = understandingGoals(hesse).filter(lowerSaxony::contains).findFirst().orElseThrow();
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Hessen", List.of(
                unfocusedBlock("hesse", monday, List.of(hessianOnly, shared)))), today);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isFalse();

        changeLandAndStage(learnerId, "DE-NI", "SekII");
        assertThat(goalsReadAway(learnerId)).doesNotContain(hessianOnly);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isTrue();

        changeLandAndStage(learnerId, "DE-HE", "SekII");
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isFalse();
    }

    @Test
    void aChangeFromBothCoursesToTheGrundkursReadsTheLeistungskursGoalsAwayUntilBothComeBack() throws Exception {
        String learnerId = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "GK+LK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String advanced = goalsOutsideTheGrundkurs(learner(PHYSICS, "DE-HE", "SekII", null, "GK"), 1).getFirst();
        List<String> captured = List.of(SHARED_Q2_TASKS.getFirst(), advanced);
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Beide Kurse", List.of(
                unfocusedBlock("both", monday, captured))), today);
        List<String> held = storedBlocks(learnerId).getFirst().atomicGoalIds();
        assertThat(held).containsExactlyInAnyOrderElementsOf(captured);

        changeCourse(learnerId, PHYSICS, "GK");
        var grundkurs = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(grundkurs.stale()).isFalse();
        assertThat(grundkurs.blocks().getFirst().atomicGoalIds()).containsExactly(SHARED_Q2_TASKS.getFirst());
        assertThat(storedBlocks(learnerId).getFirst().atomicGoalIds()).containsExactlyElementsOf(held);

        changeCourse(learnerId, PHYSICS, "GK+LK");
        var both = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(both.stale()).isFalse();
        assertThat(both.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(held);
    }

    @Test
    void aPlanThatReadsValidWithAGoalMovedOutOfItsSectionSavesUnchanged() throws Exception {
        // The review of 7 December 2026: a block names the section S and the goal A and holds the goals B and A. B has
        // since left S and is still a regular target, A has left the learner's scope. The plan reads as [S] with [B]
        // and is valid; saving that reading unchanged keeps B, because the captured selections are those of the
        // plan as it reads.
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String left = goalsOutsideTheGrundkurs(learnerId, 1).getFirst();
        String induction = "composition:de-he-gym-sekii-physics-gk:structure:" + INDUCTION_SECTION;
        List<String> inductionGoals = learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(induction));
        String moved = understandingGoals(learnerService.getPlanningScope(learnerId, PHYSICS).openAtomicGoalIds())
                .filter(id -> !inductionGoals.contains(id)).findFirst().orElseThrow();
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, SHARED_Q2_TASKS))), today);
        storeCapturedBlocks(learnerId, List.of(new LearnerLearningPlanApi.Block("mixed", "learning", induction,
                "Induktion", monday, monday.plusDays(6), null, List.of(moved, left), List.of(induction, left), true)));

        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.focusGoalIds()).containsExactly(induction);
            assertThat(block.atomicGoalIds()).containsExactly(moved);
        });
        var saved = learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(
                read.revision(), "Q2", read.blocks()), today);
        assertThat(saved.stale()).isFalse();
        assertThat(saved.blocks()).singleElement().satisfies(block ->
                assertThat(block.atomicGoalIds()).containsExactly(moved));
    }

    @Test
    void aSectionOfTheFormerCourseReadsTheSameInThePlanViewTheHandoffAndTheImport() throws Exception {
        // The review of 7 December 2026: every path reads a stored plan alike. After a change of course a section of
        // the former course's view reads as the section with the same node in the new view.
        String learnerId = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String grundkursQ2 = "composition:de-he-gym-sekii-physics-gk:structure:physics-q2";
        String leistungskursQ2 = "composition:de-he-gym-sekii-physics-lk:structure:physics-q2";
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(grundkursQ2)))
                .containsAll(SHARED_Q2_TASKS);
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, grundkursQ2, SHARED_Q2_TASKS))), today);
        String storedBefore = storedBlocksJson(learnerId);
        Learner learner = learners.findById(learnerId).orElseThrow();
        var prerequisites = new CompletionProfileCompiler().normalizePrerequisites(
                learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals());
        Set<String> passed = new java.util.LinkedHashSet<>();
        SHARED_Q2_TASKS.forEach(task -> passed.addAll(prerequisites.transitivePrerequisites(task)));
        SHARED_Q2_TASKS.forEach(passed::remove);
        masteries.saveAllAndFlush(passed.stream().map(id -> new Mastery(learner, id, 1.0)).toList());

        changeCourse(learnerId, PHYSICS, "LK");
        // The plan view.
        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.focusGoalIds()).containsExactly(leistungskursQ2);
            assertThat(block.atomicGoalIds()).containsExactlyElementsOf(SHARED_Q2_TASKS);
        });
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, storedBlocks(learnerId))).isTrue();
        // The handoff: with AutoPilot on, passing the first planned goal hands over to the second.
        Learner following = learners.findById(learnerId).orElseThrow();
        following.setFollowLearningPlans(true);
        learners.saveAndFlush(following);
        var resumed = learningPlans.resumeExplicitly(learnerId, new LearnerLearningPlanApi.ReconcileRequest(today));
        assertThat(resumed.activeGoalId()).isEqualTo(SHARED_Q2_TASKS.getFirst());
        learnerService.setPreferences(learnerId, null, true, true);
        learnerService.setMastery(learnerId, new com.skillpilot.backend.api.MasteryUpdateRequest(
                Map.of(SHARED_Q2_TASKS.getFirst(), 1.0), SHARED_Q2_TASKS.getFirst()));
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(SHARED_Q2_TASKS.get(1));
        assertThat(storedBlocksJson(learnerId)).as("no read writes the plan").isEqualTo(storedBefore);
        // The import keeps the plan as the backup held it, valid and read alike.
        var backup = learnerService.exportLearner(learnerId);
        assertThat(mapper.writeValueAsString(backup.data().learningPlans())).contains(grundkursQ2);
        learnerService.importLearner(learnerId, backup);
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow();
        assertThat(row.getCurriculumId()).isEqualTo(ROOT);
        assertThat(storedBlocks(learnerId)).isEqualTo(
                mapper.readValue(storedBefore, new TypeReference<List<LearnerLearningPlanApi.Block>>() { }));
        var restored = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(restored.stale()).isFalse();
        assertThat(restored.blocks()).isEqualTo(read.blocks());
    }

    @Test
    void aBackupWhosePlanHoldsOnlyGoalsThatLeftTheScopeIsKeptAsHeldAndReadsAgainInItsCourse() throws Exception {
        // The review of 7 December 2026: a plan that is not evaluable only because all its goals are read away is
        // restored as held under the learner's curriculum, not marked as an outdated restore, so it reads again once
        // its goals are back in the scope.
        String learnerId = courseChangingLearner(PHYSICS, "DE-HE", "SekII", "LK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        List<String> advanced = goalsOutsideTheGrundkurs(learner(PHYSICS, "DE-HE", "SekII", null, "GK"), 2);
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "LK", List.of(
                unfocusedBlock("lk", monday, advanced))), today);
        List<String> held = storedBlocks(learnerId).getFirst().atomicGoalIds();
        changeCourse(learnerId, PHYSICS, "GK");
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isTrue();
        var backup = learnerService.exportLearner(learnerId);

        learnerService.importLearner(learnerId, backup);
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow();
        assertThat(row.getCurriculumId()).isEqualTo(ROOT);
        assertThat(storedBlocks(learnerId).getFirst().atomicGoalIds()).containsExactlyElementsOf(held);
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isTrue();
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).isNotEmpty();

        changeCourse(learnerId, PHYSICS, "LK");
        var advancedPlan = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(advancedPlan.stale()).isFalse();
        assertThat(advancedPlan.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(held);
    }

    @Test
    void aPlanWhoseBlockHeldOnlyGoalsThatLeftTheScopeStaysValidAndContinuesWithTheNextPlannedGoal() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        List<String> left = goalsOutsideTheGrundkurs(learnerId, 2);
        String induction = "composition:de-he-gym-sekii-physics-gk:structure:" + INDUCTION_SECTION;
        List<String> inductionGoals = learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(induction));
        assertThat(inductionGoals).isNotEmpty().doesNotContainAnyElementsOf(left);
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("induction", monday, induction, List.of(inductionGoals.getFirst())),
                block("q2", monday, SHARED_Q2_TASKS))), today);
        // The block under "Induktion" had captured only goals that a later correction took out of the Grundkurs.
        storeCapturedBlocks(learnerId, List.of(block("induction", monday, induction, left),
                block("q2", monday, SHARED_Q2_TASKS)));
        List<Object> stored = storedRow(learnerId);
        // The learner has passed what the two tasks require, so both are open, planned and can be started.
        Learner learner = learners.findById(learnerId).orElseThrow();
        var prerequisites = new CompletionProfileCompiler().normalizePrerequisites(
                learnerService.getLearningPlanCompletionContext(learnerId).canonicalGoals());
        Set<String> passed = new java.util.LinkedHashSet<>();
        SHARED_Q2_TASKS.forEach(task -> passed.addAll(prerequisites.transitivePrerequisites(task)));
        SHARED_Q2_TASKS.forEach(passed::remove);
        masteries.saveAllAndFlush(passed.stream().map(id -> new Mastery(learner, id, 1.0)).toList());
        learner.setFollowLearningPlans(true);
        learners.saveAndFlush(learner);

        var read = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).flatExtracting(LearnerLearningPlanApi.Block::atomicGoalIds)
                .containsExactlyElementsOf(SHARED_Q2_TASKS);
        // Its section still exists, so the block stays with its section and without the goals (unlike the next test).
        assertThat(read.blocks()).anySatisfy(entry -> {
            assertThat(entry.id()).isEqualTo("induction");
            assertThat(entry.focusGoalIds()).containsExactly(induction);
            assertThat(entry.atomicGoalIds()).isEmpty();
        });
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, storedBlocks(learnerId))).isTrue();
        // "weiter": the plan's next goal is the first open planned goal, and the explicit continuation starts it.
        assertThat(read.nextEligibleGoal()).isNotNull();
        assertThat(read.nextEligibleGoal().goalId()).isEqualTo(SHARED_Q2_TASKS.getFirst());
        var resumed = learningPlans.resumeExplicitly(learnerId, new LearnerLearningPlanApi.ReconcileRequest(today));
        assertThat(resumed.activeGoalId()).isEqualTo(SHARED_Q2_TASKS.getFirst());
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(SHARED_Q2_TASKS.getFirst());
        // With AutoPilot on, passing it hands over to the next planned goal.
        learnerService.setPreferences(learnerId, null, true, true);
        learnerService.setMastery(learnerId, new com.skillpilot.backend.api.MasteryUpdateRequest(
                Map.of(SHARED_Q2_TASKS.getFirst(), 1.0), SHARED_Q2_TASKS.getFirst()));
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(SHARED_Q2_TASKS.get(1));
        assertThat(storedRow(learnerId)).as("nothing reads the plan into storage").isEqualTo(stored);
    }

    @Test
    void aBlockWhoseGoalsAllLeftAndWhoseSectionNoLongerResolvesIsNotReadInEitherOrder() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        List<String> left = goalsOutsideTheGrundkurs(learnerId, 2);
        // A section that does not resolve for this learner, like one a catalog correction removed: "Notwendige
        // Grundlagen" under "Induktion" exists in the cross-stage Grundkurs views only, not in this learner's view.
        String vanished = "composition:de-he-gym-physics-gk:structure:physics-required-preparation-" + INDUCTION_SECTION;
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, List.of(
                block("check", monday, List.of(SHARED_Q2_TASKS.getFirst()))))).isTrue();
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, List.of(
                block("check", monday, vanished, List.of(SHARED_Q2_TASKS.getFirst()))))).isFalse();
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, SHARED_Q2_TASKS))), today);

        // The block had captured only goals that a later correction took out of the Grundkurs. It names nothing any
        // more and is not read, before or after the other block; the plan stays valid, and nothing is written.
        for (List<LearnerLearningPlanApi.Block> captured : List.of(
                List.of(block("vanished", monday, vanished, left), block("q2", monday, SHARED_Q2_TASKS)),
                List.of(block("q2", monday, SHARED_Q2_TASKS), block("vanished", monday, vanished, left)))) {
            storeCapturedBlocks(learnerId, captured);
            List<Object> stored = storedRow(learnerId);
            var read = learningPlans.getPlan(learnerId, PHYSICS, today);
            assertThat(read.stale()).isFalse();
            assertThat(read.blocks()).singleElement().satisfies(entry -> {
                assertThat(entry.id()).isEqualTo("q2");
                assertThat(entry.atomicGoalIds()).containsExactlyElementsOf(SHARED_Q2_TASKS);
            });
            assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, storedBlocks(learnerId))).isTrue();
            assertThat(storedRow(learnerId)).as("no read writes the plan").isEqualTo(stored);
        }

        // A backup restores the plan as it held it and reads it the same way.
        learnerService.importLearner(learnerId, learnerService.exportLearner(learnerId));
        assertThat(storedBlocks(learnerId)).extracting(LearnerLearningPlanApi.Block::id).containsExactly("q2", "vanished");
        var restored = learningPlans.getPlan(learnerId, PHYSICS, today);
        assertThat(restored.stale()).isFalse();
        assertThat(restored.blocks()).extracting(LearnerLearningPlanApi.Block::id).containsExactly("q2");

        // Of a plan that held only this block nothing is left: it is outdated as before.
        storeCapturedBlocks(learnerId, List.of(block("vanished", monday, vanished, left)));
        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isTrue();
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, storedBlocks(learnerId))).isFalse();
    }

    @Test
    void singleSlitVectorPlanKeepsItsPhysicsPreparationFocus() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        Learner learner = learners.findById(learnerId).orElseThrow();
        Map<String, Object> config = mapper.readValue(learner.getPersonalCurriculum(), new TypeReference<>() { });
        config.put(MATHEMATICS, Map.of("selected", true, "filterId", "GK"));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String maths = "composition:de-he-gym-sekii-math-gk:structure:he-preparation-vector-basics";
        String former = "composition:de-he-gym-sekii-physics-gk:structure:physics-required-preparation-physics-q3";
        List<String> vectors = List.of("c63bbffd-8d1c-5fe2-a428-db194e6fe592", "571793bd-34f1-539e-969c-dfcc2dfa96b3");
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, MATHEMATICS, List.of(maths)))
                .containsAll(vectors);
        assertThat(learnerService.getLearningPlanFocusAtomicGoalIds(learnerId, PHYSICS, List.of(former))).isNull();
        var captured = block("vectors", monday, former, vectors);
        // A Mathematics plan could capture these two goals through this Q3 preparation section.
        // Its stable focus now names the same four vector goals at the interferometer in Q4.
        assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, MATHEMATICS, List.of(former)))
                .containsExactlyInAnyOrder(vectors.get(0), vectors.get(1),
                        "19f170e4-b88f-4c06-b72a-ce6923748bb4", "94b48b93-473f-4bc5-8c93-8c1a5e2cd1a6");
        learningPlans.upsert(learnerId, MATHEMATICS,
                new LearnerLearningPlanApi.UpsertRequest(0L, "Vektoren", List.of(captured)), today);
        var stored = storedRow(learnerId, MATHEMATICS);
        var read = learningPlans.getPlan(learnerId, MATHEMATICS, today);
        assertThat(read.stale()).as("both vector goals are still regular Mathematics targets").isFalse();
        assertThat(read.blocks()).singleElement().satisfies(entry ->
                assertThat(entry.atomicGoalIds()).containsExactlyInAnyOrderElementsOf(vectors));
        assertThat(storedRow(learnerId, MATHEMATICS)).isEqualTo(stored);
        learnerService.importLearner(learnerId, learnerService.exportLearner(learnerId));
        assertThat(storedBlocks(learnerId, MATHEMATICS)).singleElement().satisfies(entry -> {
            assertThat(entry.focusGoalIds()).containsExactly(former);
            assertThat(entry.atomicGoalIds()).containsExactlyInAnyOrderElementsOf(vectors);
        });
        assertThat(learningPlans.getPlan(learnerId, MATHEMATICS, today).stale()).isFalse();
    }

    @Test
    void aGoalTheCatalogDoesNotKnowStillMakesAStoredPlanOutdated() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String unknown = "00000000-0000-4000-8000-000000071207";
        assertThat(landscapes.getGoalDefinition(unknown)).isNull();
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, SHARED_Q2_TASKS))), today);
        storeCapturedBlocks(learnerId, List.of(block("q2", monday,
                List.of(SHARED_Q2_TASKS.get(0), unknown, SHARED_Q2_TASKS.get(1)))));
        List<Object> stored = storedRow(learnerId);

        assertThat(learningPlans.getPlan(learnerId, PHYSICS, today).stale()).isTrue();
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, storedBlocks(learnerId))).isFalse();
        assertThat(storedRow(learnerId)).isEqualTo(stored);
    }

    @Test
    void aPlanOfADeselectedSubjectStaysHistory() throws Exception {
        String learnerId = learner(PHYSICS, "DE-HE", "SekII", null, "GK");
        Learner learner = learners.findById(learnerId).orElseThrow();
        Map<String, Object> config = mapper.readValue(learner.getPersonalCurriculum(), new TypeReference<>() { });
        config.put(MATHEMATICS, new LinkedHashMap<>(Map.of("selected", true, "filterId", "GK")));
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String left = goalsOutsideTheGrundkurs(learnerId, 1).getFirst();
        learningPlans.upsert(learnerId, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, SHARED_Q2_TASKS))), today);
        List<String> captured = List.of(SHARED_Q2_TASKS.get(0), left, SHARED_Q2_TASKS.get(1));
        storeCapturedBlocks(learnerId, List.of(block("q2", monday, captured)));
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, storedBlocks(learnerId))).isTrue();

        // The learner deselects Physics: the plan is history, and it reads as stored, not without the goal.
        Learner deselecting = learners.findById(learnerId).orElseThrow();
        Map<String, Object> withoutPhysics = mapper.readValue(deselecting.getPersonalCurriculum(), new TypeReference<>() { });
        withoutPhysics.put(PHYSICS, new LinkedHashMap<>(Map.of("selected", false, "filterId", "GK")));
        deselecting.setPersonalCurriculum(mapper.writeValueAsString(withoutPhysics));
        learners.saveAndFlush(deselecting);
        List<Object> stored = storedRow(learnerId);
        assertThat(learnerService.getPersonalCurriculumSubjectIds(learnerId)).contains(MATHEMATICS).doesNotContain(PHYSICS);
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, PHYSICS, storedBlocks(learnerId))).isFalse();
        Object service = AopTestUtils.getUltimateTargetObject(learnerService);
        Set<String> readAway = ReflectionTestUtils.invokeMethod(service, "retiredGoalIds",
                learners.findById(learnerId).orElseThrow(), PHYSICS);
        assertThat(readAway).doesNotContain(left);
        assertThat(storedRow(learnerId)).isEqualTo(stored);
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
        // Counted against the Hessian views on 28 December 2026: 20 of the deck's 46 cards count for the Grundkurs; the deck
        // stays completable. Fourteen cards belong to goals outside the Hessian course, so they are neither asked nor counted.
        Set<String> outsideHesse = Set.of("physics_q2_c17", "physics_q2_c18", "physics_q2_c19", "physics_q2_c22",
                "physics_q2_c24", "physics_q2_c25", "physics_q2_c35", "physics_q2_c38", "physics_q2_c39", "physics_q2_c40",
                "physics_q2_c42", "physics_q2_c49", "physics_q2_c50", "physics_q2_c51");
        assertThat(cards).hasSize(46);
        assertThat(counted).hasSize(20);
        Set<String> countedOrigins = ReflectionTestUtils.invokeMethod(target, "countedCardOriginGoals", projection);
        for (SrsCard card : cards) {
            if (counted.contains(card) || outsideHesse.contains(card.id())) continue;
            assertThat(card.understandingGoalIds()).as("origins of %s", card.id()).anyMatch(excluded::contains)
                    .noneMatch(countedOrigins::contains);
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
        // The Leistungskurs counts every card of a goal that Hesse teaches.
        Object advanced = projection(learner(PHYSICS, "DE-HE", "SekII", null, "LK"));
        SrsCardRelease all = ReflectionTestUtils.invokeMethod(target, "deckCardRelease", advanced, deck, SrsCardRelease.all());
        assertThat(all.countedCards(cards)).hasSize(32);
    }

    @Test
    void aDeckAsksOnlyCardsWhoseGoalTheCourseTeaches() throws Exception {
        // 27 December 2026: many views still list the preparations of a task that is no target of their course, for
        // example the final stages of stars. Such a goal is never learned there, so its cards were released untaught.
        String stars = "69280706-5af6-5788-85b7-93287c2ffe74";
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        Map<String, List<String>> decksOf = Map.of(
                PHYSICS, List.of("d01eab0c-35d5-5b3f-b683-4e591dc19b00", "9f2f5ab8-0ae4-5792-b831-82a05af5895c",
                        "69f0038a-6e2b-55b5-8ff0-d2ea8852e793", Q2_DECK, "341ec911-6624-529c-8799-b5a5113ee907",
                        "266b6cf8-d49d-5197-862c-9998fcf179a5"),
                MATHEMATICS, List.of("4eefbd04-9e49-41ea-a087-9ad6ac71ec5a", "77259806-add7-5fcb-b89c-376e1b0c88d6",
                        "ca708087-71f8-5fae-91c5-b80721a4208f", "bd55594a-3e06-5097-8324-4f2f1349fd2a",
                        "ffbdd7a9-45c6-54f1-988c-58256ca05eeb"),
                ECONOMICS, landscapes.getById(ECONOMICS).getGoals().stream().filter(CompletionProfileCompiler::isMemory)
                        .map(LearningGoal::getId).toList());
        List<String> untaught = new java.util.ArrayList<>();
        for (String subject : List.of(PHYSICS, MATHEMATICS, ECONOMICS)) {
            for (String land : List.of("DE-NW", "DE-HE", "DE-BY", "DE-SN")) {
                for (String course : List.of("GK", "LK")) {
                    Object projection = projection(learner(subject, land, "CrossStage", null, course));
                    Set<String> targets = invoke(projection, "targetGoalIds");
                    Set<String> taught = ReflectionTestUtils.invokeMethod(target, "countedCardOriginGoals", projection);
                    assertThat(taught.contains(stars)).as("%s %s", land, course)
                            .isEqualTo(subject.equals(PHYSICS) && land.equals("DE-BY") && course.equals("GK"));
                    for (String id : decksOf.get(subject)) {
                        if (!targets.contains(id)) continue;
                        LearningGoal deck = landscapes.getGoalDefinition(id);
                        deckCardRelease(target, projection, deck, SrsCardRelease.all()).countedCards(deckCards(target, deck))
                                .stream().filter(card -> card.understandingGoalIds().stream().noneMatch(taught::contains))
                                .forEach(card -> untaught.add(land + " " + course + " " + card.id()));
                    }
                }
            }
        }
        assertThat(untaught).isEmpty();
    }

    @Test
    void everyDeckOfferedInALandKeepsACardThatCounts() throws Exception {
        // A deck without a counted card could never be passed, and one that was passed before would open again.
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        List<String> empty = new java.util.ArrayList<>();
        int measured = 0;
        for (String subject : List.of(PHYSICS, MATHEMATICS, ECONOMICS)) {
            // Economics has a view for each stage in every Land.
            for (String stage : subject.equals(ECONOMICS) ? List.of("SekI", "SekII", "CrossStage") : List.of("CrossStage")) {
                for (String land : LAENDER) {
                    for (String course : List.of("GK", "LK")) {
                        Object projection = projection(learner(subject, land, stage, null, course));
                        Set<String> targets = invoke(projection, "targetGoalIds");
                        for (String id : targets) {
                            LearningGoal deck = landscapes.getGoalDefinition(id);
                            if (deck == null || !CompletionProfileCompiler.isMemory(deck)) continue;
                            measured++;
                            if (deckCardRelease(target, projection, deck, SrsCardRelease.all())
                                    .countedCards(deckCards(target, deck)).isEmpty()) {
                                empty.add(String.join(" ", land, stage, course, id));
                            }
                        }
                    }
                }
            }
        }
        assertThat(measured).isGreaterThan(200);
        assertThat(empty).isEmpty();
    }

    /**
     * Since 28 December 2026 a deck of Economics asks a learner of a Land only about goals of their own curriculum. The
     * state of a card that no longer counts stays stored, and the learner who had passed the deck keeps it passed.
     */
    @Test
    void theStoredStateOfACardOfEconomicsStaysWhenItsGoalIsNotTaughtInTheLand() throws Exception {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        Instant time = Instant.parse("2026-12-01T10:00:00Z");
        int measured = 0;
        for (String land : LAENDER) {
            String id = learner(ECONOMICS, land, "CrossStage", "G9", "GK");
            Set<String> targets = targets(id);
            for (LearningGoal deck : landscapes.getById(ECONOMICS).getGoals()) {
                if (!CompletionProfileCompiler.isMemory(deck) || !targets.contains(deck.getId())) continue;
                List<String> cards = deckCards(target, deck).stream().map(SrsCard::id).toList();
                var left = learnerService.getClientState(id, deck.getId()).excludedCardIds();
                if (left.isEmpty()) continue;
                measured++;
                assertThat(cards).as("%s %s", land, deck.getId()).containsAll(left).hasSizeGreaterThan(left.size());
                Map<String, Object> passed = new LinkedHashMap<>();
                for (String card : cards) {
                    passed.put(card, Map.of("id", card, "nextReview", time.toEpochMilli(), "verifiedRecall",
                            Map.of("status", "passed", "passedAt", time.toString())));
                }
                transactions.executeWithoutResult(status -> cardStates.replaceNode(id, deck.getId(), passed, time));
                var state = learnerService.getClientState(id, deck.getId());
                assertThat(state.srsState()).as("%s %s", land, deck.getId()).isEqualTo(passed);
                assertThat(state.excludedCardIds()).isEqualTo(left);
                assertThat(learnerService.getMastery(id)).containsEntry(deck.getId(), 1.0);
            }
        }
        assertThat(measured).isPositive();
    }

    @Test
    void aCardWhoseCountedOriginsAllLeftTheCourseIsNotCountedAlsoWithAnOriginOutsideTheScope() throws Exception {
        // Lücke 2 of the review: the card's one counted origin leaves the Hessian German Grundkurs with a task the course
        // does not offer, its other origin was outside the scope before. It is neither counted nor released.
        String grundkurs = learner(GERMAN, "DE-HE", "SekII", null, "GK");
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        Object projection = projection(grundkurs);
        Set<String> excluded = invoke(projection, "courseExcludedGoalIds");
        Set<String> countedOrigins = ReflectionTestUtils.invokeMethod(target, "countedCardOriginGoals", projection);
        LearningGoal deck = landscapes.getGoalDefinition(RHETORIC_DECK);
        List<SrsCard> cards = deckCards(target, deck);
        SrsCard card = cards.stream().filter(entry -> STYLE_AND_REGISTER_CARD.equals(entry.id())).findFirst().orElseThrow();
        assertThat(card.understandingGoalIds()).hasSize(2).anyMatch(excluded::contains).noneMatch(countedOrigins::contains);
        assertThat(card.understandingGoalIds()).as("one origin outside the scope before the rule")
                .anyMatch(id -> !excluded.contains(id));
        Learner learner = learners.findById(grundkurs).orElseThrow();
        SrsCardRelease release = deckCardRelease(target, projection, deck,
                ReflectionTestUtils.invokeMethod(target, "cardRelease", learner, projection));
        assertThat(release.countsCard(card)).isFalse();
        assertThat(release.isReleased(card)).as("no card is released without learning").isFalse();
        // The deck stays completable: it is a target of the Grundkurs and keeps cards to learn. Measured on 5 December
        // 2026: 11 of its 14 cards count for the Grundkurs; every card that leaves names a goal that left with the rule
        // and keeps no counted one.
        assertThat(targets(grundkurs)).contains(RHETORIC_DECK);
        SrsCardRelease counting = deckCardRelease(target, projection, deck, SrsCardRelease.all());
        List<SrsCard> counted = counting.countedCards(cards);
        assertThat(cards).hasSize(14);
        assertThat(counted).hasSize(11).doesNotContain(card);
        for (SrsCard left : cards) {
            if (counted.contains(left)) continue;
            assertThat(left.understandingGoalIds()).as("origins of %s", left.id()).anyMatch(excluded::contains)
                    .noneMatch(countedOrigins::contains);
        }
        // The Leistungskurs counts the card.
        Object advanced = projection(learner(GERMAN, "DE-HE", "SekII", null, "LK"));
        assertThat(deckCardRelease(target, advanced, deck, SrsCardRelease.all()).countsCard(card)).isTrue();
    }

    @Test
    void savedMotionPlansKeepTheirCapturedTasksWhenTheMeasurementMoves() throws Exception {
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String measurement = "cd182a3c-be23-5f5a-87f6-0898ea16cb74";
        String uniform = "74cc92a7-129c-5ba0-a4cc-96d89b68b458";
        String displacement = "092df3f3-a556-547b-a9cc-3c50e9bbedc2";
        String instant = "235a6d5f-efc1-5c67-8cf4-c7301c82f6de";
        String tangentCard = "physics_e1_secant_tangent";
        String deck = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
        Instant time = Instant.parse("2026-12-01T10:00:00Z");
        for (String land : List.of("DE-BB", "DE-ST", "DE-HB", "DE-NI", "DE-NW")) {
            boolean preparation = !land.equals("DE-ST");
            String id = courseChangingLearner(PHYSICS, land, "SekII", "LK");
            String code = land.substring(3).toLowerCase(java.util.Locale.ROOT);
            String view = "de-" + code + "-gym-sekii-physics-lk";
            String base = "composition:" + view + ":structure:";
            String previous = base + switch (land) {
                case "DE-ST" -> "physics-acquisition-262f807a-30d0-503e-986f-856cbd048e8e";
                case "DE-BB" -> "physics-bb-unit-q-practice";
                default -> "physics-" + code + "-unit-e-practice";
            };
            List<String> moved = preparation ? List.of(measurement) : List.of(uniform, displacement, instant);
            List<String> section = learnerService.resolveLearningPlanGoalIds(id, PHYSICS, List.of(previous));
            assertThat(section).isNotEmpty().doesNotContainAnyElementsOf(moved);
            assertThat(learnerService.resolveLearningPlanGoalIds(id, PHYSICS, List.of(base + "physics-motion-cart")))
                    .contains(measurement, uniform, displacement).doesNotContain(instant);
            learningPlans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Fahrt", List.of(
                    block("fahrt", monday, previous, section))), today);
            var captured = new java.util.ArrayList<>(section);
            captured.addAll(moved);
            storeCapturedBlocks(id, PHYSICS, List.of(block("fahrt", monday, previous, captured)));
            var stored = storedRow(id, PHYSICS);
            Map<String, Object> recall = Map.of(tangentCard, Map.of("id", tangentCard, "nextReview", time.toEpochMilli(),
                    "verifiedRecall", Map.of("status", "passed", "passedAt", time.toString())));
            transactions.executeWithoutResult(status -> cardStates.replaceNode(id, deck, recall, time));
            for (String course : List.of("GK", "LK")) {
                changeCourse(id, PHYSICS, course);
                var state = learnerService.getClientState(id, deck);
                assertThat(state.excludedCardIds().contains(tangentCard)).isEqualTo(preparation);
                assertThat(state.srsState()).isEqualTo(recall);
                assertThat(storedRow(id, PHYSICS)).isEqualTo(stored);
            }
            var restored = learningPlans.getPlan(id, PHYSICS, today);
            assertThat(restored.stale()).isFalse();
            assertThat(restored.blocks()).singleElement().satisfies(block -> {
                assertThat(block.focusGoalIds()).containsExactly(previous);
                assertThat(block.atomicGoalIds()).containsExactlyElementsOf(captured);
            });
            assertThat(storedRow(id, PHYSICS)).isEqualTo(stored);
        }
    }

    @Test
    void earlyMotionDeckKeepsRecallWhenSwitchingStagesAndCourses() throws Exception {
        String deckId = "9f2f5ab8-0ae4-5792-b831-82a05af5895c";
        String graph = "physics_e1_ts_diagram_reading";
        String speed = "physics_e_cov_008";
        String signed = "physics_motion_signed_area";
        String triangle = "physics_motion_velocity_triangle";
        var target = AopTestUtils.getUltimateTargetObject(learnerService);
        var deck = landscapes.getGoalDefinition(deckId);
        var cards = deckCards(target, deck);
        Instant time = Instant.parse("2026-12-01T10:00:00Z");
        for (String land : List.of("DE-SL", "DE-SN", "DE-ST")) {
            String forces = land.equals("DE-ST") ? "physics_e2_forces_g" : "physics_e2_forces_b";
            String id = courseChangingLearner(PHYSICS, land, "CrossStage", "LK");
            var before = learnerService.getClientState(id, deckId);
            assertThat(before.excludedCardIds()).doesNotContain(graph, speed, signed, triangle, forces);
            String tangent = "physics_e1_secant_tangent";
            if ("DE-ST".equals(land)) assertThat(before.excludedCardIds()).doesNotContain(tangent);
            var expected = land.equals("DE-SL") ? Set.of(graph) : Set.of(graph, speed, signed, triangle);
            Map<String, Object> stored = new LinkedHashMap<>();
            for (String card : List.of(graph, speed, signed, triangle, forces, tangent)) {
                stored.put(card, Map.of("id", card, "nextReview", time.toEpochMilli(), "verifiedRecall",
                        Map.of("status", "passed", "passedAt", time.toString())));
            }
            transactions.executeWithoutResult(status -> cardStates.replaceNode(id, deckId, stored, time));
            assertThat(learnerService.getMastery(id).get(deckId)).isZero();

            Map<String, Object> full = mapper.readValue(learners.findById(id).orElseThrow().getPersonalCurriculum(),
                    new TypeReference<>() { });
            full.remove(CurriculumPersonalizationPlanner.FLOW_STATE_CONFIG_KEY);
            learnerService.setPersonalCurriculum(id, Map.of(ROOT, Map.of("selected", true, "filterId", land, "stage", "SekI"),
                    PHYSICS, Map.of("selected", true, SubjectExtensionScope.KEY,
                            SubjectExtensionScope.storedValue(SubjectExtensionScope.MAXIMUM))), null, null);
            var first = learnerService.getClientState(id, deckId);
            assertThat(deckCardRelease(target, projection(id), deck, SrsCardRelease.all()).countedCards(cards))
                    .extracting(SrsCard::id).containsExactlyInAnyOrderElementsOf(expected);
            assertThat(cards.stream().map(SrsCard::id).filter(card -> !first.excludedCardIds().contains(card)))
                    .containsExactlyInAnyOrderElementsOf(expected);
            assertThat(first.srsState()).isEqualTo(stored);
            assertThat(learnerService.getMastery(id).get(deckId)).isEqualTo(1.0);
            Map<String, Object> practice = new LinkedHashMap<>(stored);
            practice.keySet().retainAll(expected);
            learnerService.upsertClientState(id, deckId, new ClientStateRequest(time, practice, first.updatedAt()));

            learnerService.setPersonalCurriculum(id, full, null, null);
            changeCourse(id, PHYSICS, "GK");
            if ("DE-ST".equals(land)) {
                var basic = learnerService.getClientState(id, deckId);
                assertThat(basic.excludedCardIds()).doesNotContain(graph, speed, signed, triangle, tangent);
                assertThat(basic.srsState()).isEqualTo(stored);
            }
            changeCourse(id, PHYSICS, "GK+LK");
            var after = learnerService.getClientState(id, deckId);
            assertThat(after.excludedCardIds()).isEqualTo(before.excludedCardIds());
            assertThat(after.srsState()).isEqualTo(stored);
            assertThat(learnerService.getMastery(id).get(deckId)).isZero();
        }
    }

    private static final String MEAN_RATE = "ae20183e-92b5-5521-b8e0-9a8662cf51f5";
    private static final String COMPLEX_DECK = "1eb0b286-2dac-5164-8d39-cd36c5704bc4";
    private static final String COMPLEX_CORE = "95445a98-d6c5-53e5-b4d9-b11e8a0ea962";
    private static final String COMPLEX_MATRIX = "eda8580e-1f10-5dbd-9aaf-92367f40a6bd";
    private static final String COMPLEX_MATRIX_TASK = "29a3514b-f2fa-577f-8888-f0bd6f408194";
    private static final String ROOTS_OF_UNITY = "8e18154d-41d6-592e-ba98-537edad338e8";
    private static final String ROOTS_TASK = "d4c44697-d842-4346-be8f-38c3b9a305a4";
    private static final String ROOTS_CARD = "math_complex_c14";
    private static final String MATRIX_CARD = "math_complex_c11";
    /** The cards of the Grundkurse that teach complex numbers. Two joined them on 27 December 2026. */
    private static final List<String> COMPLEX_BASIC_CARDS = List.of("math_complex_c01", "math_complex_c02",
            "math_complex_c03", "math_complex_c04", "math_complex_c05", "math_complex_c06", "math_complex_c07",
            "math_complex_c13", "math_complex_c16");
    /** What a Leistungskurs adds: the matrix, the roots of unity and the history of the complex numbers. */
    private static final List<String> COMPLEX_ADVANCED_CARDS = List.of(MATRIX_CARD, ROOTS_CARD, "math_complex_c18");
    /** Only Bavaria and the course without a Land teach iterated complex sequences. */
    private static final List<String> COMPLEX_ITERATION_CARDS = List.of("math_complex_c15", "math_complex_c17");
    /** Two closing tasks of the course without a Land. They replaced the older exams there on 27 December 2026. */
    private static final String NATIONAL_EQUATION_TASK = "b0690f85-3733-58fa-9936-00d2f5a46c21";
    private static final String NATIONAL_MATRIX_TASK = "4e682e72-f830-5fc2-9f63-c20f4dc2a90c";

    @SafeVarargs
    private static List<String> union(List<String>... parts) {
        return java.util.Arrays.stream(parts).flatMap(List::stream).toList();
    }

    @Test
    void theReviewedExtensionCardsWaitForTheirOwnOriginAndStayOutsideTheGrundkurs() throws Exception {
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        LearningGoal deck = landscapes.getGoalDefinition(COMPLEX_DECK);
        List<SrsCard> cards = deckCards(target, deck);
        assertThat(cards).extracting(SrsCard::id).containsExactlyInAnyOrderElementsOf(
                union(COMPLEX_BASIC_CARDS, COMPLEX_ADVANCED_CARDS, COMPLEX_ITERATION_CARDS));
        assertThat(cards).filteredOn(card -> ROOTS_CARD.equals(card.id())).singleElement()
                .satisfies(card -> assertThat(card.understandingGoalIds()).containsExactly(ROOTS_OF_UNITY));
        assertThat(cards).filteredOn(card -> MATRIX_CARD.equals(card.id())).singleElement()
                .satisfies(card -> assertThat(card.understandingGoalIds()).containsExactly(COMPLEX_MATRIX));
        for (String course : List.of("GK", "LK", "GK+LK")) {
            String id = learner(MATHEMATICS, "DE-HE", "SekII", null, course);
            Object projection = projection(id);
            assertThat(targets(id)).contains(COMPLEX_DECK);
            Set<String> removedTasks = invoke(projection, "courseExcludedGoalIds");
            assertThat(removedTasks).doesNotContain(ROOTS_OF_UNITY);
            var counting = deckCardRelease(target, projection, deck, SrsCardRelease.all());
            boolean basic = "GK".equals(course);
            assertThat(counting.countedCards(cards)).extracting(SrsCard::id).containsExactlyInAnyOrderElementsOf(
                    basic ? COMPLEX_BASIC_CARDS : union(COMPLEX_BASIC_CARDS, COMPLEX_ADVANCED_CARDS));
            var initial = learnerService.getClientState(id, COMPLEX_DECK);
            assertThat(initial.excludedCardIds()).containsExactlyInAnyOrderElementsOf(
                    basic ? union(COMPLEX_ADVANCED_CARDS, COMPLEX_ITERATION_CARDS) : COMPLEX_ITERATION_CARDS);
            assertThat(initial.lockedCardIds()).contains(ROOTS_CARD, MATRIX_CARD);
            Learner owner = learners.findById(id).orElseThrow();
            masteries.saveAndFlush(new Mastery(owner, ROOTS_OF_UNITY, 1.0));
            var rootsOnly = learnerService.getClientState(id, COMPLEX_DECK);
            assertThat(rootsOnly.lockedCardIds()).contains(MATRIX_CARD);
            assertThat(rootsOnly.lockedCardIds().contains(ROOTS_CARD)).isEqualTo(basic);
            masteries.saveAndFlush(new Mastery(owner, COMPLEX_MATRIX, 1.0));
            var both = learnerService.getClientState(id, COMPLEX_DECK);
            assertThat(both.lockedCardIds().contains(MATRIX_CARD)).isEqualTo(basic);
            assertThat(both.lockedCardIds().contains(ROOTS_CARD)).isEqualTo(basic);
            assertThat(both.excludedCardIds()).isEqualTo(initial.excludedCardIds());
        }
    }

    @Test
    void switchingBerlinCourseReusesMasteryWithoutPassingTheNewlyOfferedExam() throws Exception {
        String criterion = "d2b8f4e7-2418-412b-881f-917f04d26fca";
        String exam = "65cfab82-2269-4a28-880b-5d702e8cfe7a";
        String id = courseChangingLearner(MATHEMATICS, "DE-BE", "SekII", "GK");
        assertThat(learningScope(id).requiredByPaths()).containsKey(criterion);
        assertThat(targets(id)).doesNotContain(exam);
        masteries.saveAndFlush(new Mastery(learners.findById(id).orElseThrow(), criterion, 1.0));
        changeCourse(id, MATHEMATICS, "LK");
        assertThat(learningScope(id).seedAtomicGoalIds()).contains(criterion, exam);
        assertThat(learningScope(id).requiredByPaths()).doesNotContainKey(criterion);
        assertThat(learnerService.getMastery(id)).containsEntry(criterion, 1.0).doesNotContainKey(exam);
        changeCourse(id, MATHEMATICS, "GK");
        assertThat(learningScope(id).requiredByPaths()).containsKey(criterion);
        assertThat(targets(id)).doesNotContain(exam);
        assertThat(learnerService.getMastery(id)).containsEntry(criterion, 1.0).doesNotContainKey(exam);
    }

    @ParameterizedTest
    @CsvSource({"DE-HE,GK", "DE-HE,LK", ",GK", ",LK", "DE-BE,GK", "DE-BE,LK"})
    void switchingCourseRecountsTheDeckAndKeepsTheExcludedRecallAndSchedule(String land, String first)
            throws Exception {
        String id = courseChangingLearner(MATHEMATICS, land, "SekII", first);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        // The national GK has no complex numbers. Keep a shared goal in the plan across both switches.
        // The national LK examines them with closing tasks of its own, the Länder still with the two older exams.
        String coreTask = land == null ? NATIONAL_EQUATION_TASK : COMPLEX_CORE;
        String matrixTask = land == null ? NATIONAL_MATRIX_TASK : COMPLEX_MATRIX_TASK;
        List<String> shared = land == null ? List.of(MEAN_RATE) : List.of(coreTask);
        List<String> captured = first.equals("GK") ? shared : land == null
                ? List.of(MEAN_RATE, coreTask, matrixTask) : List.of(coreTask, matrixTask);
        learningPlans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q4", List.of(
                unfocusedBlock("complex", day.with(DayOfWeek.MONDAY), captured))), day);
        List<Object> row = storedRow(id, MATHEMATICS);
        String old = CourseTaskScopeTestData.HISTORICAL_COMPLEX_TASK;
        var revision = AssessmentMaterialRevision.of(landscapes.getGoalDefinition(old).getExamData());
        masteries.saveAndFlush(new Mastery(learners.findById(id).orElseThrow(), old, 1.0));
        // Fail just one extension card. Each must prevent an LK pass even when all other cards passed.
        String failed = first.equals("GK") ? MATRIX_CARD : ROOTS_CARD;
        Instant time = Instant.parse("2026-12-01T10:00:00Z");
        var target = AopTestUtils.getUltimateTargetObject(learnerService);
        var deck = landscapes.getGoalDefinition(COMPLEX_DECK);
        var cards = deckCards(target, deck);
        Map<String, Object> stored = new LinkedHashMap<>();
        for (SrsCard card : cards) {
            stored.put(card.id(), Map.of("id", card.id(), "nextReview", time.toEpochMilli(), "verifiedRecall",
                    failed.equals(card.id()) ? Map.of("status", "failed", "lastTestedAt", time.toString())
                            : Map.of("status", "passed", "passedAt", time.toString())));
        }
        transactions.executeWithoutResult(status -> {
            examPasses.record(id, old, revision, 17., 20., 17.);
            cardStates.replaceNode(id, COMPLEX_DECK, stored, time);
        });
        var receipt = examPasses.findForGoal(id, old).getFirst();
        List<String> courses = List.of(first, first.equals("GK") ? "LK" : "GK", first);
        for (int step = 0; step < courses.size(); step++) {
            String course = courses.get(step);
            if (step > 0) changeCourse(id, MATHEMATICS, course);
            boolean basic = course.equals("GK");
            boolean outsideCourse = basic && land == null;
            transactions.executeWithoutResult(status -> {
                var open = learnerService.getPlanningScope(id, MATHEMATICS).openAtomicGoalIds();
                assertThat(open).containsAll(shared).doesNotContain(old);
                assertThat(targets(id)).doesNotContain(old);
                assertThat(learningScope(id).learningAtomicGoalIds()).doesNotContain(old);
                if (outsideCourse) {
                    assertThat(open).doesNotContain(coreTask, COMPLEX_DECK);
                    assertThat(targets(id)).doesNotContain(coreTask, COMPLEX_DECK);
                    assertThat(learningScope(id).learningAtomicGoalIds()).doesNotContain(coreTask, COMPLEX_DECK);
                } else {
                    assertThat(open).contains(coreTask);
                    assertThat(targets(id)).contains(coreTask, COMPLEX_DECK);
                }
                if (land == null) assertThat(open).doesNotContain(COMPLEX_CORE, COMPLEX_MATRIX_TASK, ROOTS_TASK);
                if (basic) {
                    assertThat(open).doesNotContain(matrixTask, COMPLEX_MATRIX, ROOTS_OF_UNITY, ROOTS_TASK);
                } else {
                    assertThat(open).contains(matrixTask, COMPLEX_MATRIX, ROOTS_OF_UNITY);
                }
                var read = learningPlans.getPlan(id, MATHEMATICS, day);
                assertThat(read.stale()).isFalse();
                assertThat(read.blocks()).singleElement().satisfies(block ->
                        assertThat(block.atomicGoalIds()).containsExactlyInAnyOrderElementsOf(
                                basic ? shared : captured));
                assertThat(storedRow(id, MATHEMATICS)).isEqualTo(row);
                var mastery = learnerService.getMastery(id);
                assertThat(mastery).containsEntry(old, 1.0).doesNotContainKeys(coreTask, matrixTask);
                if (outsideCourse) assertThat(mastery).doesNotContainKey(COMPLEX_DECK);
                else assertThat(mastery).containsEntry(COMPLEX_DECK, basic ? 1.0 : 0.0);
                assertThat(examPasses.findForGoal(id, old)).containsExactly(receipt);
                assertThat(examPasses.findForGoal(id, coreTask)).isEmpty();
                assertThat(examPasses.findForGoal(id, matrixTask)).isEmpty();
                var counted = deckCardRelease(target, projection(id), deck, SrsCardRelease.all()).countedCards(cards);
                var state = learnerService.getClientState(id, COMPLEX_DECK);
                assertThat(state.srsState()).isEqualTo(stored);
                if (outsideCourse) {
                    assertThat(counted).isEmpty();
                    assertThat(state.lockedCardIds()).containsExactlyInAnyOrderElementsOf(stored.keySet());
                    assertThat(state.excludedCardIds()).containsExactlyInAnyOrderElementsOf(stored.keySet());
                } else {
                    // Every card counts in the course without a Land, the iterated sequences in no other one here.
                    List<String> counting = basic ? COMPLEX_BASIC_CARDS : union(COMPLEX_BASIC_CARDS,
                            COMPLEX_ADVANCED_CARDS, land == null ? COMPLEX_ITERATION_CARDS : List.of());
                    assertThat(counted).extracting(SrsCard::id).containsExactlyInAnyOrderElementsOf(counting);
                    assertThat(state.excludedCardIds()).containsExactlyInAnyOrderElementsOf(
                            stored.keySet().stream().filter(card -> !counting.contains(card)).toList());
                    assertThat(state.lockedCardIds()).contains(ROOTS_CARD, MATRIX_CARD);
                }
                if (basic) {
                    Map<String, Object> practice = new LinkedHashMap<>(stored);
                    practice.keySet().retainAll(COMPLEX_BASIC_CARDS);
                    learnerService.upsertClientState(id, COMPLEX_DECK, new ClientStateRequest(time, practice, state.updatedAt()));
                }
            });
        }
        assertThat(learnerService.getClientState(id, COMPLEX_DECK).srsState()).isEqualTo(stored);
    }

    @Test
    void theOtherVerifiedCardsDoNotProveTheMatrixCard() throws Exception {
        String id = courseChangingLearner(MATHEMATICS, "DE-HE", "SekII", "LK");
        Instant time = Instant.parse("2026-12-01T10:00:00Z");
        var old = new LinkedHashMap<String, Object>();
        for (String card : union(COMPLEX_BASIC_CARDS, COMPLEX_ADVANCED_CARDS)) {
            if (MATRIX_CARD.equals(card)) continue;
            old.put(card, Map.of("id", card, "nextReview", time.toEpochMilli(), "verifiedRecall",
                    Map.of("status", "passed", "passedAt", time.toString())));
        }
        transactions.executeWithoutResult(status -> cardStates.replaceNode(id, COMPLEX_DECK, old, time));
        masteries.saveAndFlush(new Mastery(learners.findById(id).orElseThrow(), COMPLEX_DECK, 1.0));
        assertThat(learnerService.getMastery(id).get(COMPLEX_DECK)).isZero();
        changeCourse(id, MATHEMATICS, "GK");
        assertThat(learnerService.getMastery(id).get(COMPLEX_DECK)).isEqualTo(1.0);
        changeCourse(id, MATHEMATICS, "LK");
        assertThat(learnerService.getMastery(id).get(COMPLEX_DECK)).isZero();
        var locked = learnerService.getClientState(id, COMPLEX_DECK);
        assertThat(locked.srsState()).isEqualTo(old);
        assertThat(locked.lockedCardIds()).contains(MATRIX_CARD);
        masteries.saveAndFlush(new Mastery(learners.findById(id).orElseThrow(), COMPLEX_MATRIX, 1.0));
        var unlocked = learnerService.getClientState(id, COMPLEX_DECK);
        assertThat(unlocked.lockedCardIds()).doesNotContain(MATRIX_CARD);
        assertThat(unlocked.srsState()).isEqualTo(old);
        assertThat(learnerService.getMastery(id).get(COMPLEX_DECK)).isZero();
        var all = new LinkedHashMap<>(old);
        all.put(MATRIX_CARD, Map.of("id", MATRIX_CARD, "verifiedRecall",
                Map.of("status", "passed", "passedAt", time.plusSeconds(60).toString())));
        transactions.executeWithoutResult(status -> cardStates.replaceNode(id, COMPLEX_DECK, all, time.plusSeconds(60)));
        assertThat(learnerService.getMastery(id).get(COMPLEX_DECK)).isEqualTo(1.0);
    }

    @Test
    void theCatalogFallbackOffersTheSplitTasksAndKeepsTheOldDefinitionOnlyForHistory() throws Exception {
        var old = List.of(CourseTaskScopeTestData.HISTORICAL_COMPLEX_TASK,
                CourseTaskScopeTestData.HISTORICAL_HYPOTHESIS_TASK, CourseTaskScopeTestData.HISTORICAL_DATA_TASK);
        for (String id : old) assertThat(landscapes.getGoalDefinition(id).getExamData()).isNotNull();
        for (String land : java.util.Arrays.asList(null, "DE-HE", "DE-BE")) {
            String id = learner(MATHEMATICS, land, "SekII", null, null);
            Object p = projection(id);
            Set<String> views = invoke(p, "compositionViewIds");
            Set<String> offered = invoke(p, "targetGoalIds");
            PersonalCurriculumLearningScope scope = invoke(p, "learningScope");
            assertThat(views).as("catalog fallback for %s", land).isEmpty();
            assertThat(offered).contains(COMPLEX_CORE, COMPLEX_MATRIX_TASK).doesNotContainAnyElementsOf(old);
            assertThat(scope.learningAtomicGoalIds()).contains(COMPLEX_CORE, COMPLEX_MATRIX_TASK).doesNotContainAnyElementsOf(old);
            String archive = "72c22362-17b9-5b6a-804e-286819e380ef";
            if ("DE-HE".equals(land)) assertThat(offered).doesNotContain(archive);
            if (land == null) assertThat(offered).contains(archive, "567e352a-af31-53b0-ac9d-cbcafa0622b7");
            assertThat(offered).contains(CourseTaskScopeTestData.HYPOTHESIS_TASK, CourseTaskScopeTestData.DATA_TASK);
            assertThat(scope.learningAtomicGoalIds()).contains(CourseTaskScopeTestData.HYPOTHESIS_TASK,
                    CourseTaskScopeTestData.DATA_TASK);
        }
    }

    @Test
    void q3CorrectionsKeepThePlanAndExamPassesOnTheirOriginalEditions() throws Exception {
        String id = courseChangingLearner(MATHEMATICS, "DE-HE", "SekII", "LK");
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = day.with(DayOfWeek.MONDAY);
        String shared = "77940875-ad1e-5272-9002-3ca9db810a18";
        var old = List.of(CourseTaskScopeTestData.HISTORICAL_HYPOTHESIS_TASK, CourseTaskScopeTestData.HISTORICAL_DATA_TASK);
        var current = List.of(CourseTaskScopeTestData.HYPOTHESIS_TASK, CourseTaskScopeTestData.DATA_TASK);
        learningPlans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q3",
                List.of(unfocusedBlock("q3", monday, List.of(shared)))), day);
        storeCapturedBlocks(id, MATHEMATICS, List.of(unfocusedBlock("q3", monday, List.of(shared, old.get(0), old.get(1)))));
        var row = storedRow(id, MATHEMATICS);
        var owner = learners.findById(id).orElseThrow();
        for (String task : old) {
            var revision = AssessmentMaterialRevision.of(landscapes.getGoalDefinition(task).getExamData());
            masteries.saveAndFlush(new Mastery(owner, task, 1.0));
            transactions.executeWithoutResult(status -> examPasses.record(id, task, revision, 10., 20., 10.));
        }
        var receipts = old.stream().map(task -> examPasses.findForGoal(id, task).getFirst()).toList();
        for (String course : List.of("GK", "LK")) {
            changeCourse(id, MATHEMATICS, course);
            var plan = learningPlans.getPlan(id, MATHEMATICS, day);
            assertThat(plan.stale()).isFalse();
            assertThat(plan.blocks()).singleElement().satisfies(block -> assertThat(block.atomicGoalIds()).containsExactly(shared));
            assertThat(storedRow(id, MATHEMATICS)).isEqualTo(row);
            var open = learnerService.getPlanningScope(id, MATHEMATICS).openAtomicGoalIds();
            assertThat(open).doesNotContainAnyElementsOf(old);
            if (course.equals("LK")) assertThat(open).containsAll(current);
            else assertThat(open).doesNotContainAnyElementsOf(current);
            var mastery = learnerService.getMastery(id);
            for (int i = 0; i < old.size(); i++) {
                assertThat(mastery).containsEntry(old.get(i), 1.0).doesNotContainKey(current.get(i));
                assertThat(examPasses.findForGoal(id, old.get(i))).containsExactly(receipts.get(i));
                assertThat(examPasses.findForGoal(id, current.get(i))).isEmpty();
            }
        }
    }

    @ParameterizedTest
    @CsvSource({"DE-HE,LK", ",GK", "DE-BE,LK"})
    void historicalComplexPlansRetainTheCapturedTaskWithoutOfferingOrSubstitutingIt(String land, String first)
            throws Exception {
        String old = CourseTaskScopeTestData.HISTORICAL_COMPLEX_TASK;
        String division = "5ba7b5aa-7ad5-5605-bcb5-f4aa4b4c6b2d";
        String id = courseChangingLearner(MATHEMATICS, land, "SekII", first);
        LocalDate day = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = day.with(DayOfWeek.MONDAY);
        if (land == null) {
            assertThatThrownBy(() -> learningPlans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(
                    0L, "Q4", List.of(unfocusedBlock("q4", monday, List.of(division)))), day))
                    .isInstanceOfSatisfying(ResponseStatusException.class, failure -> {
                        assertThat(failure.getStatusCode().value()).isEqualTo(400);
                        assertThat(failure.getReason()).contains("Unknown atomicGoalIds", division);
                    });
        }
        learningPlans.upsert(id, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q4", List.of(
                unfocusedBlock("q4", monday, List.of(land == null ? MEAN_RATE : division)))), day);
        // Model the pre-050 row. Only a previously captured selection can keep division in the national GK.
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, MATHEMATICS).orElseThrow();
        row.setBlocksJson(mapper.writeValueAsString(List.of(unfocusedBlock("q4", monday, List.of(division, old)))));
        row.setNationalCourseHistory(null);
        planRepository.saveAndFlush(row);
        List<Object> mixed = storedRow(id, MATHEMATICS);
        for (String course : List.of(first, first.equals("GK") ? "LK" : "GK", first)) {
            changeCourse(id, MATHEMATICS, course);
            var read = learningPlans.getPlan(id, MATHEMATICS, day);
            assertThat(read.stale()).isFalse();
            assertThat(read.blocks()).singleElement().satisfies(block ->
                    assertThat(block.atomicGoalIds()).containsExactly(division));
            assertThat(storedRow(id, MATHEMATICS)).isEqualTo(mixed);
        }
        // Without any usable objective the plan cannot continue. Its saved block is still intact.
        storeCapturedBlocks(id, MATHEMATICS, List.of(unfocusedBlock("q4", monday, List.of(old))));
        List<Object> single = storedRow(id, MATHEMATICS);
        var read = learningPlans.getPlan(id, MATHEMATICS, day);
        assertThat(read.stale()).isTrue();
        assertThat(read.canContinue()).isFalse();
        assertThat(read.nextEligibleGoal()).isNull();
        assertThat(storedRow(id, MATHEMATICS)).isEqualTo(single);
        var open = learnerService.getPlanningScope(id, MATHEMATICS).openAtomicGoalIds();
        assertThat(open).doesNotContain(old);
        if (land == null) assertThat(open).doesNotContain(COMPLEX_CORE, division);
        else assertThat(open).contains(COMPLEX_CORE, division);
    }

    // Case 9 of Mathematics (8 December 2026): the Leistungskurs goal NORMAL_FORM is no longer a direct prerequisite of
    // the goals 79c4cd21 (Lotfußpunktverfahren) and baf7276f (Schnittpunkte von Geraden mit Ebenen), which both courses
    // learn; the exam task 2f8a3a90 requires it instead. It left the learning scope of every Grundkurs view, where it
    // was a preparation, and in the Leistungskurs views of Saarland and Thuringia it moved from the section PLANE_FORMS
    // to the section of distances and angles, while three goals of its chain moved to an earlier section of the
    // Einführungsphase. The three tests measure what a learner's stored state reads after it.

    @Test
    void singleSlitPreparationChangesKeepThePhysicsBlocksAndTheirFocus() throws Exception {
        // Sections and captured atoms from before #232 relocated the vector preparations.
        record Capture(String land, String course, String view, String section, String atom) {}
        var captures = List.of(
                new Capture("DE-BW", "LK", "de-bw-gym-sekii-physics-lk", "physics-bw-q11-12-topic-12e13f935dbe",
                        "f6a3a602-1e45-5018-b0ff-3d49933cf634"),
                new Capture("DE-BY", "GK", "de-by-gym-sekii-physics-gk", "physics-by-ph12-ga-3",
                        "2c6af966-7703-4176-a117-5ddb8295bedf"),
                new Capture("DE-HE", "GK", "de-he-gym-sekii-physics-gk", "physics-q3",
                        "4a7cbe83-b694-57d3-85ce-1eeca418daaf"),
                new Capture(null, "LK", "de-de-gym-sekii-physics-lk",
                        "physics-canonical-board-topic-physics-open-ab636b78-6031-5a5b-afa2-9ffefbdd5dda-"
                                + "ab636b78-6031-5a5b-afa2-9ffefbdd5dda-ff023f1faa",
                        "52b6722a-b3b2-5d2d-a507-0215532b0422"));
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        for (var capture : captures) {
            String learnerId = learner(PHYSICS, capture.land(), "SekII", null, capture.course());
            String section = "composition:" + capture.view() + ":structure:" + capture.section();
            assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, PHYSICS, List.of(section)))
                    .as(capture.view()).contains(capture.atom())
                    .allSatisfy(goal -> assertThat(landscapes.getLandscapeIdForGoal(goal)).isEqualTo(PHYSICS));
            var captured = block("optics", monday, section, List.of(capture.atom()));
            learningPlans.upsert(learnerId, PHYSICS,
                    new LearnerLearningPlanApi.UpsertRequest(0L, "Physik", List.of(captured)), today);
            var stored = storedRow(learnerId);
            var read = learningPlans.getPlan(learnerId, PHYSICS, today);
            assertThat(read.stale()).as(capture.view()).isFalse();
            assertThat(read.blocks()).singleElement().satisfies(entry -> {
                assertThat(entry.focusGoalIds()).containsExactly(section);
                assertThat(entry.atomicGoalIds()).containsExactly(capture.atom());
            });
            assertThat(storedRow(learnerId)).isEqualTo(stored);
        }
    }

    @Test
    void aGrundkursPlanThatCapturedTheNormalFormReadsWithoutItAndStaysValid() throws Exception {
        String learnerId = learner(MATHEMATICS, "DE-HE", "SekII", null, "GK");
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        String distances = "composition:de-he-gym-sekii-math-gk:structure:he-upper-2-q2-3-distances-reflection";
        List<String> section = learnerService.resolveLearningPlanGoalIds(learnerId, MATHEMATICS, List.of(distances));
        assertThat(section).as("the section of the Grundkurs no longer holds it").isNotEmpty().doesNotContain(NORMAL_FORM);
        assertThat(learnerService.getPlanningScope(learnerId, MATHEMATICS).scopeAtomicGoalIds()).doesNotContain(NORMAL_FORM);
        learningPlans.upsert(learnerId, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Q2", List.of(
                block("q2", monday, distances, section))), today);
        List<String> captured = new java.util.ArrayList<>(section);
        captured.add(NORMAL_FORM);
        storeCapturedBlocks(learnerId, MATHEMATICS, List.of(block("q2", monday, distances, captured)));
        Learner owner = learners.findById(learnerId).orElseThrow();
        masteries.saveAndFlush(new Mastery(owner, NORMAL_FORM, 1.0));
        List<Object> stored = storedRow(learnerId, MATHEMATICS);

        // Rule E (7 December 2026): the goal lies within the widest scope of Hesse's upper stage (the Leistungskurs), so
        // the plan reads without it and stays valid; nothing stored is rewritten.
        assertThat(goalsReadAway(learnerId, MATHEMATICS)).contains(NORMAL_FORM);
        var read = learningPlans.getPlan(learnerId, MATHEMATICS, today);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.focusGoalIds()).containsExactly(distances);
            assertThat(block.atomicGoalIds()).containsExactlyElementsOf(section);
        });
        assertThat(learnerService.isLearningPlanCompatible(learnerId, ROOT, MATHEMATICS,
                storedBlocks(learnerId, MATHEMATICS))).isTrue();
        assertThat(learningPlans.getPlans(learnerId, today).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isFalse());
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).extracting(FrontierGoal::id)
                .doesNotContain(NORMAL_FORM);
        assertThat(storedRow(learnerId, MATHEMATICS)).as("no read writes the plan").isEqualTo(stored);
        // The own result stays stored, is shown and goes into a backup, and the backup restores the plan as held.
        assertThat(learnerService.getMastery(learnerId)).containsEntry(NORMAL_FORM, 1.0);
        var backup = learnerService.exportLearner(learnerId);
        assertThat(backup.data().mastery()).containsKey(NORMAL_FORM);
        learnerService.importLearner(learnerId, backup);
        assertThat(learnerService.getMastery(learnerId)).containsEntry(NORMAL_FORM, 1.0);
        assertThat(storedBlocks(learnerId, MATHEMATICS).getFirst().atomicGoalIds()).containsExactlyElementsOf(captured);
        var restored = learningPlans.getPlan(learnerId, MATHEMATICS, today);
        assertThat(restored.stale()).isFalse();
        assertThat(restored.blocks().getFirst().atomicGoalIds()).containsExactlyElementsOf(section);
    }

    @Test
    void aLeistungskursPlanInSaarlandAndThuringiaKeepsTheNormalFormAfterItsSectionChanged() throws Exception {
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Berlin"));
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        Map<String, List<String>> lands = new LinkedHashMap<>();
        lands.put("DE-SL", List.of("de-sl-gym-sekii-math-lk",
                "math-layout-sekii-q-required-foundations-content-1a84cea4-d2a2-4527-b914-1a03e56e0814"));
        lands.put("DE-TH", List.of("de-th-gym-sekii-math-lk",
                "math-layout-sekii-j11-12-required-foundations-content-1a84cea4-d2a2-4527-b914-1a03e56e0814"));
        for (var land : lands.entrySet()) {
            String learnerId = learner(MATHEMATICS, land.getKey(), "SekII", null, "LK");
            String planeForms = "composition:" + land.getValue().get(0) + ":structure:" + PLANE_FORMS;
            String distances = "composition:" + land.getValue().get(0) + ":structure:" + land.getValue().get(1);
            List<String> section = learnerService.resolveLearningPlanGoalIds(learnerId, MATHEMATICS, List.of(planeForms));
            assertThat(section).as("%s: the former section", land.getKey()).isNotEmpty()
                    .doesNotContainAnyElementsOf(MOVED_FROM_PLANE_FORMS);
            assertThat(learnerService.resolveLearningPlanGoalIds(learnerId, MATHEMATICS, List.of(distances)))
                    .as("%s: the new section", land.getKey()).contains(NORMAL_FORM);
            learningPlans.upsert(learnerId, MATHEMATICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Ebenen", List.of(
                    block("planes", monday, planeForms, section))), today);
            List<String> captured = new java.util.ArrayList<>(section);
            captured.addAll(MOVED_FROM_PLANE_FORMS);
            storeCapturedBlocks(learnerId, MATHEMATICS, List.of(block("planes", monday, planeForms, captured)));
            List<Object> stored = storedRow(learnerId, MATHEMATICS);

            // The regrouping rule of 25 November 2026: a block keeps the goals it captured, all four moved ones included.
            var read = learningPlans.getPlan(learnerId, MATHEMATICS, today);
            assertThat(read.stale()).as("%s", land.getKey()).isFalse();
            assertThat(read.blocks()).singleElement().satisfies(block -> {
                assertThat(block.focusGoalIds()).containsExactly(planeForms);
                assertThat(block.atomicGoalIds()).containsExactlyElementsOf(captured);
            });
            assertThat(goalsReadAway(learnerId, MATHEMATICS)).doesNotContainAnyElementsOf(MOVED_FROM_PLANE_FORMS);
            assertThat(storedRow(learnerId, MATHEMATICS)).as("no read writes the plan").isEqualTo(stored);
        }
    }

    @Test
    void aStoredActiveNormalFormOfAGrundkursLearnerReadsNotActive() throws Exception {
        String learnerId = learner(MATHEMATICS, "DE-HE", "SekII", null, "GK");
        Learner learner = learners.findById(learnerId).orElseThrow();
        learner.setActiveGoalId(NORMAL_FORM);
        learner.setLearningState(LearningState.TEACHING);
        learners.saveAndFlush(learner);
        // Measured on 8 December 2026: the Leistungskurs goal left the Grundkurs scope and is read like a goal of the
        // other course; the coach and the Cockpit read no active goal, and neither read rewrites the stored one.
        assertThat(excluded(learnerId)).contains(NORMAL_FORM);
        assertThat(goalsReadAway(learnerId, MATHEMATICS)).contains(NORMAL_FORM);
        var coach = learnerService.getCoachLearnerState(learnerId);
        assertThat(activeGoalId(coach)).isNull();
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(NORMAL_FORM);
        var cockpit = learnerService.getLearnerState(learnerId);
        assertThat(activeGoalId(cockpit)).isNull();
        assertThat(String.valueOf(cockpit.learningState())).isEqualTo("FRONTIER");
        assertThat(learners.findById(learnerId).orElseThrow().getActiveGoalId()).isEqualTo(NORMAL_FORM);
        assertThat(learnerService.getUncompactedRichFrontier(learnerId)).extracting(FrontierGoal::id)
                .doesNotContain(NORMAL_FORM);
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
        return block(id, start, EXERCISES_Q2, goals);
    }

    private static LearnerLearningPlanApi.Block block(String id, LocalDate start, String focus, List<String> goals) {
        return new LearnerLearningPlanApi.Block(id, "learning", focus, id, start, start.plusDays(6), null, goals,
                List.of(focus), true);
    }

    /**
     * Understanding goals of the Hessian Physics catalog that the Leistungskurs plans and the Grundkurs does not, and that
     * neither the catalog retires nor the course rule of tasks takes out of the Grundkurs, in ID order.
     */
    private List<String> goalsOutsideTheGrundkurs(String grundkurs, int count) throws Exception {
        Set<String> inGrundkurs = Set.copyOf(learnerService.getPlanningScope(grundkurs, PHYSICS).scopeAtomicGoalIds());
        Set<String> courseRule = excluded(grundkurs);
        String leistungskurs = learner(PHYSICS, "DE-HE", "SekII", null, "LK");
        List<String> chosen = learnerService.getPlanningScope(leistungskurs, PHYSICS).scopeAtomicGoalIds().stream()
                .filter(id -> !inGrundkurs.contains(id) && !courseRule.contains(id))
                .filter(id -> {
                    LearningGoal goal = landscapes.getGoalDefinition(id);
                    return goal != null && !CourseTaskScope.isTask(goal) && !CompletionProfileCompiler.isMemory(goal)
                            && (goal.getExtendedData() == null
                                    || !"excluded".equals(goal.getExtendedData().get("applicabilityProjection")));
                })
                .sorted().limit(count).toList();
        assertThat(chosen).hasSize(count);
        return chosen;
    }

    private static LearnerLearningPlanApi.Block unfocusedBlock(String id, LocalDate start, List<String> goals) {
        return new LearnerLearningPlanApi.Block(id, "learning", null, id, start, start.plusDays(6), null, goals, null,
                true);
    }

    /** The understanding goals among the given ones, in ID order: no task, no card deck, not retired. */
    private java.util.stream.Stream<String> understandingGoals(java.util.Collection<String> ids) {
        return ids.stream().sorted().filter(id -> {
            LearningGoal goal = landscapes.getGoalDefinition(id);
            return goal != null && !CourseTaskScope.isTask(goal) && !CompletionProfileCompiler.isMemory(goal)
                    && (goal.getExtendedData() == null
                            || !"excluded".equals(goal.getExtendedData().get("applicabilityProjection")));
        });
    }

    /** The goals a stored Physics plan of the learner reads away ({@code LearnerService#goalsOutsideLearningScope}). */
    private Set<String> goalsReadAway(String learnerId) {
        return goalsReadAway(learnerId, PHYSICS);
    }

    private Set<String> goalsReadAway(String learnerId, String landscapeId) {
        Learner learner = learners.findById(learnerId).orElseThrow();
        LearnerService target = AopTestUtils.getUltimateTargetObject(learnerService);
        return target.goalsOutsideLearningScope(learner, landscapeId);
    }

    /** The week's target and progress of the learner's Physics plan: {@code [target, completed]}. */
    private List<Integer> physicsPeriod(String learnerId) {
        var subject = learningPlans.getCoachTodayStatus(learnerId, "de").subjects().stream()
                .filter(status -> status.landscapeIds() != null && status.landscapeIds().contains(PHYSICS))
                .findFirst().orElseThrow();
        assertThat(subject.evaluable()).isTrue();
        return List.of(subject.periodGauge().target(), subject.periodGauge().completed());
    }

    /** A change of Land or stage written as the learner() helper writes a Personal Curriculum. */
    @SuppressWarnings("unchecked")
    private void changeLandAndStage(String learnerId, String jurisdiction, String stage) throws Exception {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Map<String, Object> config = mapper.readValue(learner.getPersonalCurriculum(), new TypeReference<>() { });
        Map<String, Object> root = new LinkedHashMap<>((Map<String, Object>) config.get(ROOT));
        root.put("filterId", jurisdiction);
        root.put("stage", stage);
        config.put(ROOT, root);
        if ("CrossStage".equals(stage)) {
            config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
            config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        } else {
            config.remove("__skillpilot_stage_scope_sek1__");
            config.remove("__skillpilot_stage_scope_sek2__");
        }
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
    }

    /** Writes blocks into the stored row as a plan captured before its learner's scope changed holds them. */
    private void storeCapturedBlocks(String learnerId, List<LearnerLearningPlanApi.Block> blocks) throws Exception {
        storeCapturedBlocks(learnerId, PHYSICS, blocks);
    }

    private void storeCapturedBlocks(String learnerId, String landscapeId, List<LearnerLearningPlanApi.Block> blocks)
            throws Exception {
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, landscapeId).orElseThrow();
        row.setBlocksJson(mapper.writeValueAsString(blocks));
        planRepository.saveAndFlush(row);
    }

    /** Everything the stored plan row holds that a read must not change. */
    private List<Object> storedRow(String learnerId) {
        return storedRow(learnerId, PHYSICS);
    }

    private List<Object> storedRow(String learnerId, String landscapeId) {
        var row = planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, landscapeId).orElseThrow();
        return java.util.Arrays.asList(row.getId(), row.getBlocksJson(), row.getRevision(), row.getScopeFingerprint(),
                row.getCurriculumId(), row.getCapturedAt(), row.getPlanLabel(), row.getNationalCourseHistory());
    }

    private String storedBlocksJson(String learnerId) {
        return storedBlocksJson(learnerId, PHYSICS);
    }

    private String storedBlocksJson(String learnerId, String landscapeId) {
        return planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, landscapeId).orElseThrow()
                .getBlocksJson();
    }

    private List<LearnerLearningPlanApi.Block> storedBlocks(String learnerId) throws Exception {
        return storedBlocks(learnerId, PHYSICS);
    }

    private List<LearnerLearningPlanApi.Block> storedBlocks(String learnerId, String landscapeId) throws Exception {
        return mapper.readValue(storedBlocksJson(learnerId, landscapeId), new TypeReference<>() { });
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

    /**
     * The learner's own change of course as the Cockpit saves it (decision E2): the whole Personal Curriculum with the
     * subject's new course, without the server-managed flow state, through the personalization write and its revalidation.
     * The learner keeps a completed personalization through it because the subject holds a saved scope choice, as a
     * learner of a subject whose views offer elective extensions does (`SubjectExtensionScope`). Without one the write
     * opens the personalization again, and so does the guided way back to the course decision; an open personalization
     * removes the active goal and the focus whatever the course offers (existing rule, outside the course rule).
     */
    @SuppressWarnings("unchecked")
    private void changeCourse(String learnerId, String subject, String course) throws Exception {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Map<String, Object> config = mapper.readValue(learner.getPersonalCurriculum(), new TypeReference<>() { });
        config.remove(CurriculumPersonalizationPlanner.FLOW_STATE_CONFIG_KEY);
        Map<String, Object> entry = new LinkedHashMap<>((Map<String, Object>) config.get(subject));
        entry.put("filterId", course);
        config.put(subject, entry);
        learnerService.setPersonalCurriculum(learnerId, config, null, null);
        assertThat(learnerService.getPersonalizationPlan(learnerId).stage()).as("the personalization stays complete")
                .isEqualTo(com.skillpilot.backend.api.PersonalizationPlan.Stage.COMPLETE);
    }

    /** A learner whose subject holds the saved scope choice "maximum", which keeps every elective extension. */
    private String courseChangingLearner(String subject, String jurisdiction, String stage, String course) throws Exception {
        String learnerId = learner(subject, jurisdiction, stage, null, course);
        Learner learner = learners.findById(learnerId).orElseThrow();
        Map<String, Object> config = mapper.readValue(learner.getPersonalCurriculum(), new TypeReference<>() { });
        @SuppressWarnings("unchecked")
        Map<String, Object> entry = new LinkedHashMap<>((Map<String, Object>) config.get(subject));
        entry.put(SubjectExtensionScope.KEY, SubjectExtensionScope.storedValue(SubjectExtensionScope.MAXIMUM));
        config.put(subject, entry);
        learner.setPersonalCurriculum(mapper.writeValueAsString(config));
        learners.saveAndFlush(learner);
        return learnerId;
    }

    private List<String> storedFocus(String learnerId) {
        return focus.findByLearner_SkillpilotId(learnerId).stream().map(PlannedGoal::getGoalId).toList();
    }

    private List<String> focusAsRead(String learnerId) {
        Learner learner = learners.findById(learnerId).orElseThrow();
        Object target = AopTestUtils.getUltimateTargetObject(learnerService);
        return ReflectionTestUtils.invokeMethod(target, "resolveEffectiveProjectedFocusIds", learner, projection(learnerId));
    }

    private String learner(String subject, String jurisdiction, String stage, String duration, String course) throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId("course-task-scope-" + UUID.randomUUID());
        learner.setSelectedCurriculum(ROOT);
        learner.setAutoPilot(false);
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        Map<String, Object> scope = new LinkedHashMap<>(Map.of("selected", true, "stage", stage));
        if (jurisdiction != null) scope.put("filterId", jurisdiction);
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
