package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LandscapeSummary;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerClientStateRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

class MitOcwFrontierWalkthroughTest {

    private static final String LEARNER_ID = "mit-ocw-frontier-learner";
    private static final String MIT_OCW_FOUNDATIONS_CURRICULUM_ID = "25df82ae-f6ab-518b-98f2-dc72bcdf2fcf";

    private static final String LANDSCAPE_18_01SC = "d9b5522f-50af-5f3d-8996-49fa5e818d62";
    private static final String LANDSCAPE_18_02SC = "d97e6cd9-34cf-5ac5-86c7-4fbe1f686b02";
    private static final String LANDSCAPE_18_05 = "76615ce1-8d87-5504-bc55-a6e6818f4ed4";
    private static final String RETIRED_18_06_ID = "2735b190-d8f0-5122-98a3-2e876447b4f2";
    private static final String LINEAR_ALGEBRA_CURRICULUM_ID = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    private static final String LANDSCAPE_6_100L = "157803a5-e13c-5ab9-9d9d-fd6a060e6023";
    private static final String LINEAR_ALGEBRA_COURSE_OPENING_ID = "836fcf37-e661-5eeb-926c-b53ae0227ef4";
    /** The first goal of the refresher U0, which opens without an orientation goal, and the openings of the three parts. */
    private static final List<String> LINEAR_ALGEBRA_AFTER_OPENING = List.of(
            "b8e742fe-ead8-519e-aa79-847b9fae6c71",
            "d2cb1af4-0945-5ff1-a568-7b58aa23e9bd",
            "aafe5810-dc5f-502d-8532-bf36bca29308",
            "40278126-380a-503d-b33d-69461ef8415b");

    private static final String MODULE_18_01SC_ID = "f9b9191b-5623-571b-a742-a628bc4b1f75";
    private static final String MODULE_18_02SC_ID = "2c4a2a63-d3ff-5660-8e8e-d0fa245925cf";
    private static final String MODULE_18_05_ID = "b9c6db12-600e-5f2b-993c-a1cb37c94122";
    private static final String RETIRED_18_06_MODULE_ID = "086d223e-6e8c-46aa-a2c5-a0f6004e37a4";
    private static final String MODULE_6_100L_ID = "ec426731-189b-5d35-b053-9b0c5417d069";
    private static final String MODULE_6_0002_ID = "502f3476-c8e1-5f70-9b6c-c1757cb6eb8b";
    private static final String MODULE_6_006_ID = "e005ee72-bf4e-5d18-8cbc-569a0ae753d8";

    private static final String ENTRY_18_01SC_ID = "2474b833-a0e0-5b5d-8839-e444510f6222";
    private static final String ENTRY_18_02SC_ID = "da8f126a-e675-5270-9f97-ca9cd1aec86d";
    private static final String ENTRY_18_05_ID = "aea67ca0-ed08-5dd2-a350-a19b3f468320";
    private static final String RETIRED_18_06_ENTRY_ID = "13994b93-bac9-4be7-b728-db2efa5f35fd";
    private static final String ENTRY_6_100L_ID = "3ec331f0-86de-550f-866f-7fa34d6e6dd6";
    private static final String ENTRY_6_0002_ID = "d44953c6-bc2b-580d-b67a-82ff71a4424f";
    private static final String ENTRY_6_006_ID = "6acd4dfe-d488-57d3-8c1d-e96cdce84a7a";

    private static ObjectMapper objectMapper;
    private static LandscapeService landscapeService;
    private static GoalMappingService goalMappingService;

    private LearnerService learnerService;
    private LearnerRepository learnerRepository;
    private LearnerClientStateRepository learnerClientStateRepository;
    private MasteryRepository masteryRepository;
    private PlannedGoalRepository plannedGoalRepository;
    private DeckResourceService deckResourceService;
    private ApplicationEventPublisher eventPublisher;
    private Learner learner;

    @BeforeAll
    static void initLandscapeService() {
        objectMapper = new ObjectMapper();
        LandscapeProperties properties = new LandscapeProperties();
        properties.setDirectory(resolveCurriculaDir().toString());
        landscapeService = new LandscapeService(properties, objectMapper);
        goalMappingService = new GoalMappingService(properties, objectMapper);
    }

    @AfterAll
    static void releaseLandscapeServices() {
        landscapeService = null;
        goalMappingService = null;
        objectMapper = null;
    }

    @BeforeEach
    void setUp() {
        learnerRepository = mock(LearnerRepository.class);
        learnerClientStateRepository = mock(LearnerClientStateRepository.class);
        masteryRepository = mock(MasteryRepository.class);
        plannedGoalRepository = mock(PlannedGoalRepository.class);
        deckResourceService = mock(DeckResourceService.class);
        eventPublisher = mock(ApplicationEventPublisher.class);

        learnerService = new LearnerService(
                learnerRepository,
                learnerClientStateRepository,
                masteryRepository,
                plannedGoalRepository,
                landscapeService,
                goalMappingService,
                deckResourceService,
                objectMapper,
                eventPublisher);

        learner = new Learner();
        learner.setSkillpilotId(LEARNER_ID);
        learner.setSelectedCurriculum(MIT_OCW_FOUNDATIONS_CURRICULUM_ID);
        learner.setLearningState(LearningState.FRONTIER);
        learner.setPersonalCurriculum(null);

        when(learnerRepository.findById(LEARNER_ID)).thenReturn(Optional.of(learner));
        when(learnerRepository.existsById(LEARNER_ID)).thenReturn(true);
        when(learnerRepository.save(any(Learner.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(plannedGoalRepository.findByLearner_SkillpilotId(LEARNER_ID)).thenReturn(List.of());
    }

    @Test
    void onlyUnitBasedLinearAlgebraIsOffered() {
        assertThat(landscapeService.getBaseCurricula(false))
                .extracting(LandscapeSummary::getCurriculumId)
                .containsOnlyOnce(LINEAR_ALGEBRA_CURRICULUM_ID)
                .contains(MIT_OCW_FOUNDATIONS_CURRICULUM_ID)
                .doesNotContain(RETIRED_18_06_ID);
        assertThat(landscapeService.getById(RETIRED_18_06_ID)).isNull();
        assertThat(landscapeService.getClosure(MIT_OCW_FOUNDATIONS_CURRICULUM_ID))
                .extracting(SkillLandscape::getLandscapeId)
                .doesNotContain(RETIRED_18_06_ID, LINEAR_ALGEBRA_CURRICULUM_ID);

        learner.setSelectedCurriculum(LINEAR_ALGEBRA_CURRICULUM_ID);
        setMasteredGoals(Set.of());
        assertThat(frontierIds())
                .isNotEmpty()
                .isSubsetOf(landscapeService.getById(LINEAR_ALGEBRA_CURRICULUM_ID).getGoals().stream()
                        .map(LearningGoal::getId)
                        .toList());
    }

    /**
     * The learning start presets automated QA. Courses with complete unit coverage reach
     * it by their unit gates; the degree programmes are experimental (Product Owner, 3 December 2026).
     */
    @Test
    void unitCoursesAreMachineCheckedAndDegreeProgrammesAreExperimental() {
        GitHubStatsService github = mock(GitHubStatsService.class);
        when(github.getStats(any())).thenReturn(new GitHubStatsService.GitHubStats(0, 0));
        CurriculaService curricula = new CurriculaService(
                landscapeService,
                masteryRepository,
                learnerRepository,
                mock(com.skillpilot.backend.repository.CurriculumChampionRepository.class),
                github,
                learnerService,
                mock(CompositionViewService.class),
                objectMapper,
                new RepositoryCurriculumQualitySnapshotProvider(objectMapper));

        var statusById = curricula.getSnapshot().curricula().stream()
                .filter(curriculum -> curriculum.qualityStatus() != null)
                .collect(Collectors.toMap(curriculum -> curriculum.curriculumId(), curriculum -> curriculum.qualityStatus()));

        assertThat(landscapeService.getById(LINEAR_ALGEBRA_CURRICULUM_ID).getLearningUnitCoverage()).isEqualTo("complete");
        assertThat(statusById).containsEntry(LINEAR_ALGEBRA_CURRICULUM_ID, "machine_qa");
        assertThat(statusById).containsEntry(MIT_OCW_FOUNDATIONS_CURRICULUM_ID, "experimental");
        landscapeService.getAll().stream().filter(CurriculaService::heldByUnitGates)
                .forEach(course -> assertThat(statusById).containsEntry(course.getLandscapeId(), "machine_qa"));
        // Degree programmes carry no machine QA.
        assertThat(landscapeService.getBaseCurricula(false).stream()
                .filter(summary -> summary.getTitle().startsWith("Bachelor ") || summary.getTitle().startsWith("Master "))
                .map(LandscapeSummary::getCurriculumId))
                .isNotEmpty()
                .allSatisfy(id -> assertThat(statusById).containsEntry(id, "experimental"));
    }

    /**
     * Since 30 November 2026 the linear algebra course is a learning unit of its own: the start offers
     * exactly its opening, and after it, since the cut into building blocks (17 December 2026), the first
     * goal of U0 and the openings of the three parts.
     */
    @Test
    void linearAlgebraStartsAtTheCourseOpeningAndThenOffersTheOpeningsOfItsParts() {
        learner.setSelectedCurriculum(LINEAR_ALGEBRA_CURRICULUM_ID);
        setMasteredGoals(Set.of());
        assertThat(frontierIds()).containsExactly(LINEAR_ALGEBRA_COURSE_OPENING_ID);

        setMasteredGoals(Set.of(LINEAR_ALGEBRA_COURSE_OPENING_ID));
        assertThat(frontierIds()).containsExactlyInAnyOrderElementsOf(LINEAR_ALGEBRA_AFTER_OPENING);
    }

    /**
     * Since 1 December 2026 the course is German-first: each deck goal names its German deck in
     * {@code vocabularySource} and its English deck in {@code vocabularySourceEn}, and the repository
     * resolves both, so a German and an English session each find the deck of their language.
     */
    @Test
    void linearAlgebraDecksResolveInBothLanguages() throws Exception {
        SkillLandscape course = landscapeService.getById(LINEAR_ALGEBRA_CURRICULUM_ID);
        assertThat(course.getLocale()).isEqualTo("de-DE");
        LandscapeProperties properties = new LandscapeProperties();
        properties.setDirectory(resolveCurriculaDir().toString());
        DeckResourceService decks = new DeckResourceService(properties);
        int deckGoals = 0;
        for (LearningGoal goal : course.getGoals()) {
            Object german = goal.getExtendedData() == null ? null : goal.getExtendedData().get("vocabularySource");
            Object english = goal.getExtendedData() == null ? null : goal.getExtendedData().get("vocabularySourceEn");
            if (german == null && english == null) continue;
            deckGoals++;
            assertThat(german).as(goal.getId()).asString().endsWith("_deck.de.json");
            assertThat(english).as(goal.getId()).asString().endsWith("_deck.en.json");
            for (Object source : List.of(german, english)) {
                var resource = decks.resolveDeckResource(goal.getId(), source.toString());
                assertThat(resource).as("%s %s", goal.getId(), source).isNotNull();
                var deck = objectMapper.readTree(resource.getInputStream());
                assertThat(deck.path("landscapeId").asText()).isEqualTo(LINEAR_ALGEBRA_CURRICULUM_ID);
                assertThat(deck.path("cards").size()).as("%s %s", goal.getId(), source).isPositive();
            }
        }
        // One deck per part since the cut into building blocks (17 December 2026).
        assertThat(deckGoals).isEqualTo(3);
    }

    @Test
    void frontierStartsWithCourseEntryGoals() {
        setMasteredGoals(Set.of());
        Set<String> frontierBeforeFoundation = frontierIds();

        assertThat(frontierBeforeFoundation)
                .doesNotContain(RETIRED_18_06_ENTRY_ID)
                .containsExactlyInAnyOrder(
                        ENTRY_18_01SC_ID,
                        ENTRY_18_02SC_ID,
                        ENTRY_18_05_ID,
                        ENTRY_6_100L_ID,
                        ENTRY_6_0002_ID,
                        ENTRY_6_006_ID);
    }

    @Test
    void mastering1801ModuleRemovesItFromFrontierWhileKeepingOtherMathModules() {
        Set<String> masteryAfter1801 = new HashSet<>();
        masteryAfter1801.add(MODULE_18_01SC_ID);
        masteryAfter1801.addAll(atomicGoalIdsForLandscape(LANDSCAPE_18_01SC));

        setMasteredGoals(masteryAfter1801);
        Set<String> frontierAfter1801 = frontierIds();

        assertThat(frontierAfter1801).doesNotContain(MODULE_18_01SC_ID);
        assertThat(frontierAfter1801)
                .contains(MODULE_18_02SC_ID, MODULE_18_05_ID)
                .doesNotContain(RETIRED_18_06_MODULE_ID);
    }

    @Test
    void mastering6100lModuleKeepsAdvancedCsModulesAvailable() {
        setMasteredGoals(Set.of());
        Set<String> frontierAfterFoundation = frontierIds();

        assertThat(frontierAfterFoundation).contains(ENTRY_6_0002_ID, ENTRY_6_006_ID);

        Set<String> masteryAfter6100l = new HashSet<>();
        masteryAfter6100l.add(MODULE_6_100L_ID);
        masteryAfter6100l.addAll(atomicGoalIdsForLandscape(LANDSCAPE_6_100L));
        setMasteredGoals(masteryAfter6100l);

        Set<String> frontierAfter6100l = frontierIds();
        assertThat(frontierAfter6100l).doesNotContain(MODULE_6_100L_ID);
        assertThat(frontierAfter6100l).contains(MODULE_6_0002_ID, MODULE_6_006_ID);
    }

    private void setMasteredGoals(Set<String> goalIds) {
        List<Mastery> entries = goalIds.stream()
                .map(goalId -> new Mastery(learner, goalId, 1.0))
                .toList();
        when(masteryRepository.findByLearner_SkillpilotId(LEARNER_ID)).thenReturn(entries);
    }

    private Set<String> frontierIds() {
        return new HashSet<>(learnerService.getFrontier(LEARNER_ID));
    }

    private static Set<String> atomicGoalIdsForLandscape(String landscapeId) {
        SkillLandscape landscape = landscapeService.getById(landscapeId);
        if (landscape == null || landscape.getGoals() == null) {
            throw new IllegalStateException("Landscape not found or without goals: " + landscapeId);
        }
        return landscape.getGoals().stream()
                .filter(MitOcwFrontierWalkthroughTest::isAtomicGoal)
                .map(LearningGoal::getId)
                .collect(Collectors.toSet());
    }

    private static boolean isAtomicGoal(LearningGoal goal) {
        if (goal == null) {
            return false;
        }
        if ("atomic".equalsIgnoreCase(goal.getType())) {
            return true;
        }
        return goal.getContains() == null || goal.getContains().isEmpty();
    }

    private static Path resolveCurriculaDir() {
        Path[] candidates = new Path[] { Path.of("..", "curricula"), Path.of("curricula") };
        for (Path candidate : candidates) {
            if (Files.isDirectory(candidate)) {
                return candidate.toAbsolutePath().normalize();
            }
        }
        throw new IllegalStateException("Could not locate curricula directory from test execution path.");
    }
}
