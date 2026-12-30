package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.LearnerLearningPlanApi;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearnerLearningPlan;
import com.skillpilot.backend.repository.LearnerLearningPlanRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;

/**
 * A stored plan names a section by the ID of its view. The Hessian Physics views got new IDs per duration model
 * on 17 November 2026; a plan captured before that names the view without a duration model. Real catalog, real
 * services: the learner of the production report (Hesse, G9, both stages, Physics basic and advanced course).
 */
@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:plan-former-view-section;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
    "spring.jpa.show-sql=false"
})
@ActiveProfiles("test")
class LearningPlanFormerViewSectionIntegrationTest {
    static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    static final String CHEMISTRY = "c436b994-8f44-5134-b9f8-0c9f5d6a5ba0";
    static final String BIOLOGY = "08a43a1b-d97e-522c-9dfa-c950a493364e";
    static final String ECONOMICS = "605bdaf6-32d5-56fd-8d92-5a80c2fd2901";
    static final String FREE_FALL = "09029573-864f-40ca-bf8a-cee7bf6dcb73";
    static final String CURRENT_VIEW = "merged:de-he-gym-physics-lk-g9+de-he-gym-physics-gk-g9";
    static final String FORMER_VIEW = "merged:de-he-gym-physics-lk+de-he-gym-physics-gk";
    static final String CURRENT_SECTION = "composition:" + CURRENT_VIEW + ":structure:physics-sekii-gk-lk";
    static final String FORMER_SECTION = "composition:" + FORMER_VIEW + ":structure:physics-sekii-gk-lk";
    static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");
    static final String CURRENT_SEMICONDUCTOR = "composition:" + CURRENT_VIEW + ":structure:physics-semiconductor-sekii";
    static final String FORMER_SEMICONDUCTOR = "composition:" + FORMER_VIEW + ":structure:physics-semiconductor-sekii";
    /** The two tasks that moved from the semiconductor section into "Dioden" (6 December 2026). */
    static final List<String> DIODE_TASKS = List.of(
            "a8d99168-62cc-5771-bb5d-9ba833d84193", "8670cff6-fe9c-5f7e-8cba-d170134965a6");
    /** The two preparations with their one learning place in the semiconductor section. */
    static final List<String> SEMICONDUCTOR_PREPARATIONS = List.of(
            "9f265f49-1342-5ba7-9c5d-54e97fdb2f19", "dc55adac-91a5-5cc3-ab47-be008480616f");

    @Autowired LearnerService learners;
    @Autowired LearnerLearningPlanService plans;
    @Autowired LearnerRepository learnerRepository;
    @Autowired LearnerLearningPlanRepository planRepository;
    @Autowired ObjectMapper json;

    @Test
    void aStoredSectionOfTheFormerViewReadsAsTheSameSectionOfTheCurrentView() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        var saved = plans.upsert(id, PHYSICS, request(0L, CURRENT_SECTION, day), day);
        assertThat(saved.stale()).isFalse();
        storeSection(id, CURRENT_SECTION, FORMER_SECTION);

        var read = plans.getPlan(id, PHYSICS, day);

        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::goalId).containsExactly(CURRENT_SECTION);
        assertThat(plans.getPlans(id, day).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isFalse());
        // Reading writes nothing: the stored document stays as it was captured.
        assertThat(storedBlocks(id)).contains(FORMER_SECTION).doesNotContain(CURRENT_SECTION);
    }

    @Test
    void aCockpitThatStillSendsTheFormerSectionCanPreviewAndSave() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        long revision = plans.upsert(id, PHYSICS, request(0L, CURRENT_SECTION, day), day).revision();
        storeSection(id, CURRENT_SECTION, FORMER_SECTION);
        var former = request(revision, FORMER_SECTION, day);

        var preview = plans.previewPlans(id, new LearnerLearningPlanApi.ActivateRequest(day, List.of(
                new LearnerLearningPlanApi.ActivationPlan(PHYSICS, revision, "Physik", former.blocks()))));
        var updated = plans.upsert(id, PHYSICS, former, day);

        assertThat(preview.days()).hasSize(7);
        assertThat(updated.stale()).isFalse();
        assertThat(updated.blocks()).extracting(LearnerLearningPlanApi.Block::goalId).containsExactly(CURRENT_SECTION);
        // The save writes the current reference.
        assertThat(storedBlocks(id)).contains(CURRENT_SECTION).doesNotContain(FORMER_SECTION);
    }

    @Test
    void aSectionThatTheCurrentViewDoesNotHoldStaysAsItIsAndThePlanOutdated() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        plans.upsert(id, PHYSICS, request(0L, CURRENT_SECTION, day), day);
        String unknown = "composition:" + FORMER_VIEW + ":structure:no-such-section";
        storeSection(id, CURRENT_SECTION, unknown);

        var read = plans.getPlan(id, PHYSICS, day);

        assertThat(read.stale()).isTrue();
        assertThat(read.blocks()).extracting(LearnerLearningPlanApi.Block::goalId).containsExactly(unknown);
    }

    /**
     * Package "Diodenaufgaben" (6 December 2026, corrected after the review): a block on "Halbleiter und Dioden: notwendige
     * Vorbereitung" captured under the former view without a duration model, holding the two tasks that section held
     * then, reads as the same section of today's G9 view. The merged view keeps the section with its two preparations,
     * so the plan is not outdated and the block keeps what it captured; reading writes nothing.
     */
    @Test
    void aSemiconductorBlockOfTheFormerViewReadsAsTheSameSectionAfterTheDiodeMove() throws Exception {
        String id = learner();
        LocalDate day = LocalDate.now(BERLIN);
        var saved = plans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Physik", List.of(
                new LearnerLearningPlanApi.Block("halbleiter", "learning", CURRENT_SEMICONDUCTOR, "Halbleiter und Dioden",
                        day, day.plusDays(6), null, SEMICONDUCTOR_PREPARATIONS, List.of(CURRENT_SEMICONDUCTOR), true))), day);
        assertThat(saved.stale()).isFalse();
        // The block as captured before the move: the former view and the two tasks.
        LearnerLearningPlan stored = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, PHYSICS).orElseThrow();
        String captured = stored.getBlocksJson().replace(CURRENT_SEMICONDUCTOR, FORMER_SEMICONDUCTOR)
                .replace(json.writeValueAsString(SEMICONDUCTOR_PREPARATIONS), json.writeValueAsString(DIODE_TASKS));
        assertThat(captured).doesNotContain(CURRENT_SEMICONDUCTOR).contains(DIODE_TASKS.getFirst())
                .doesNotContain(SEMICONDUCTOR_PREPARATIONS.getFirst());
        stored.setBlocksJson(captured);
        planRepository.saveAndFlush(stored);

        var read = plans.getPlan(id, PHYSICS, day);

        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.goalId()).isEqualTo(CURRENT_SEMICONDUCTOR);
            assertThat(block.focusGoalIds()).containsExactly(CURRENT_SEMICONDUCTOR);
            assertThat(block.atomicGoalIds()).containsExactlyElementsOf(DIODE_TASKS);
        });
        assertThat(plans.getPlans(id, day).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isFalse());
        assertThat(storedBlocks(id)).isEqualTo(captured);
    }

    @Test
    void aNationalMethodsBlockKeepsTheOpeningNowShownAtTheStartOfLowerPhysics() throws Exception {
        String id = learner(true);
        LocalDate day = LocalDate.now(BERLIN);
        String section = "composition:de-de-gym-physics-gk:structure:physics-seki-methods";
        String observation = "5355fee0-0477-5570-a234-561477bf77ba";
        String opening = "5c44b9ba-9b05-4774-95d5-073230d3fc4f";
        var saved = plans.upsert(id, PHYSICS, new LearnerLearningPlanApi.UpsertRequest(0L, "Physik", List.of(
                new LearnerLearningPlanApi.Block("methoden", "learning", section, "Denk- und Arbeitsweisen",
                        day, day.plusDays(6), null, List.of(observation), List.of(section), true))), day);
        assertThat(saved.stale()).isFalse();
        // Recreate the captured selection before the opening moved to the parent section.
        LearnerLearningPlan stored = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, PHYSICS).orElseThrow();
        var former = List.of(opening, observation);
        String captured = stored.getBlocksJson().replace(
                json.writeValueAsString(List.of(observation)), json.writeValueAsString(former));
        assertThat(captured).contains(opening);
        stored.setBlocksJson(captured);
        planRepository.saveAndFlush(stored);

        var read = plans.getPlan(id, PHYSICS, day);
        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.goalId()).isEqualTo(section);
            assertThat(block.focusGoalIds()).containsExactly(section);
            assertThat(block.atomicGoalIds()).containsExactlyElementsOf(former);
        });
        assertThat(plans.getPlans(id, day).plans()).singleElement()
                .satisfies(summary -> assertThat(summary.stale()).isFalse());
        assertThat(storedBlocks(id)).isEqualTo(captured);
    }

    /**
     * The Chemistry course without a Land was cut anew on 23 December 2026 and no longer teaches buffers in the basic
     * course. Bavaria does. Its learners had read that course and have a view of their own since: the plan keeps the
     * section it names, the goal it captured and its place in the learner's scope.
     */
    @Test
    void aChemistryPlanOfALandKeepsItsSectionAndGoalWhenTheCourseWithoutALandChanges() throws Exception {
        String buffer = "25729c34-33d5-553a-a723-046113a7da47";
        String current = chemistrySection("de-by", "GK");
        String former = chemistrySection("de-de", "GK");
        String id = chemistryLearner("DE-BY", "GK");
        LocalDate day = LocalDate.now(BERLIN);
        assertThat(plans.upsert(id, CHEMISTRY, chemistryPlan(0L, current, List.of(buffer), day), day).stale()).isFalse();
        LearnerLearningPlan stored = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, CHEMISTRY).orElseThrow();
        String captured = stored.getBlocksJson().replace(current, former);
        assertThat(captured).contains(former).doesNotContain(current);
        stored.setBlocksJson(captured);
        planRepository.saveAndFlush(stored);

        var read = plans.getPlan(id, CHEMISTRY, day);

        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.goalId()).isEqualTo(current);
            assertThat(block.atomicGoalIds()).containsExactly(buffer);
        });
        assertThat(planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, CHEMISTRY).orElseThrow().getBlocksJson())
                .isEqualTo(captured);
    }

    /**
     * The curriculum of Schleswig-Holstein names neither the lithium-ion battery nor the detection of aldehydes. The
     * course without a Land offered both there. The Land's own view teaches them only as preparation and leaves their
     * task out. A plan from before keeps what it captured. A new plan can hold only what the course still needs.
     */
    @ParameterizedTest
    @ValueSource(strings = {"GK", "LK", "GK+LK"})
    void aChemistryPlanOfALandKeepsGoalsThatAreOnlyPreparationsToday(String course) throws Exception {
        List<String> goals = List.of("6b82f80e-f493-5e6b-9709-2d4eca98c137",
                "973c12d9-d863-5292-8c68-9c80cdacf9e2", "27045f71-10ed-57d3-ac99-cfbe5d6b515a");
        String current = chemistrySection("de-sh", course);
        String id = chemistryLearner("DE-SH", course);
        LocalDate day = LocalDate.now(BERLIN);
        String offered = learners.getLearningPlanFocusAtomicGoalIds(id, CHEMISTRY, List.of(current)).iterator().next();
        assertThat(plans.upsert(id, CHEMISTRY, chemistryPlan(0L, current, List.of(offered), day), day).stale()).isFalse();
        LearnerLearningPlan stored = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, CHEMISTRY).orElseThrow();
        String captured = stored.getBlocksJson().replace(current, chemistrySection("de-de", course))
                .replace("\"" + offered + "\"", json.writeValueAsString(goals).replace("[", "").replace("]", ""));
        assertThat(captured).contains(goals).doesNotContain(current);
        stored.setBlocksJson(captured);
        stored.setNationalCourseHistory(null);
        planRepository.saveAndFlush(stored);

        var read = plans.getPlan(id, CHEMISTRY, day);

        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.goalId()).isEqualTo(current);
            assertThat(block.atomicGoalIds()).containsExactlyInAnyOrderElementsOf(goals);
        });
        assertThat(learners.getPlanningScope(id, CHEMISTRY).scopeAtomicGoalIds()).containsAll(goals);
        var saved = plans.upsert(id, CHEMISTRY,
                new LearnerLearningPlanApi.UpsertRequest(read.revision(), "Chemie im Herbst", read.blocks()), day);
        assertThat(saved.stale()).isFalse();
        assertThat(saved.blocks()).isEqualTo(read.blocks());

        // A new learner gets a preparation only where another goal of the course needs it: the detection of aldehydes in
        // every course, the battery only for a learner of both courses. Nothing needs the task.
        String other = chemistryLearner("DE-SH", course);
        List<String> unavailable = "GK+LK".equals(course) ? List.of(goals.get(2)) : List.of(goals.get(0), goals.get(2));
        assertThat(learners.getPlanningScope(other, CHEMISTRY).scopeAtomicGoalIds())
                .containsAll(goals.stream().filter(goal -> !unavailable.contains(goal)).toList())
                .doesNotContainAnyElementsOf(unavailable);
        for (String goal : unavailable) {
            assertThatThrownBy(() -> plans.upsert(other, CHEMISTRY, chemistryPlan(0L, current, List.of(goal), day), day))
                    .isInstanceOf(ResponseStatusException.class);
        }
    }

    /**
     * What else an older plan of a Land can hold: two tasks of the Bavarian advanced course that the learner's tree
     * showed under the whole upper stage, and a goal and a card deck of three Länder that no goal of the course needs
     * today. The replay of all 119 offerings on 23 and 24 December 2026 found these cases.
     */
    @ParameterizedTest
    @CsvSource({
        "DE-BY, SekII, LK, de-by-gym-sekii-chemistry-lk:structure:chemistry-sekii-lk, b0ebce3a-eeed-5bf6-ae5e-e0cba5628e43, fbd8d2c6-343d-55f4-839d-427ec712b389",
        "DE-BW, CrossStage, GK+LK, merged:de-bw-gym-chemistry-lk+de-bw-gym-chemistry-gk:structure:chemistry-root, f71a2c0a-3a6a-5b23-9fb4-1b57cfb68528, 1e519951-9850-5a07-ac82-d9f0075e3d05",
        "DE-HB, CrossStage, GK, '', 7964cb36-e9b1-5176-9426-a82041a5b72f, 1e519951-9850-5a07-ac82-d9f0075e3d05",
        "DE-NI, CrossStage, LK, '', 7964cb36-e9b1-5176-9426-a82041a5b72f, 1e519951-9850-5a07-ac82-d9f0075e3d05"
    })
    void aChemistryPlanOfALandKeepsWhatItsFormerTreeHeld(
            String land, String stage, String course, String section, String first, String second) throws Exception {
        String id = chemistryLearner(land, stage, course);
        LocalDate day = LocalDate.now(BERLIN);
        String offered = learners.getPlanningScope(id, CHEMISTRY).scopeAtomicGoalIds().iterator().next();
        assertThat(plans.upsert(id, CHEMISTRY, chemistryPlan(0L, offered, List.of(offered), day), day).stale()).isFalse();
        LearnerLearningPlan stored = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, CHEMISTRY).orElseThrow();
        // Outside every section a goal was chosen on its own.
        List<String> foci = section.isEmpty() ? List.of(first, second) : List.of("composition:" + section);
        stored.setBlocksJson(json.writeValueAsString(List.of(new LearnerLearningPlanApi.Block("frueher", "learning",
                foci.getFirst(), "Chemie", day, day.plusDays(27), null, List.of(first, second), foci, true))));
        stored.setNationalCourseHistory(null);
        planRepository.saveAndFlush(stored);

        var read = plans.getPlan(id, CHEMISTRY, day);

        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement()
                .satisfies(kept -> assertThat(kept.atomicGoalIds()).containsExactlyInAnyOrder(first, second));
        assertThat(learners.getPlanningScope(id, CHEMISTRY).scopeAtomicGoalIds()).contains(first, second);
        // A new learner of the same course is not offered them.
        assertThat(learners.getPlanningScope(chemistryLearner(land, stage, course), CHEMISTRY).scopeAtomicGoalIds())
                .doesNotContain(first, second);
    }

    /**
     * In eight Länder the basic course offers no task of "Übungen Q4", and a view can name every task of a collection
     * as a preparation. A collection without a task is no target. It once was one: the completion of a plan could not
     * resolve it, and no Chemistry plan of these Länder could be saved.
     */
    @ParameterizedTest
    @ValueSource(strings = {"GK", "LK", "GK+LK"})
    void everyTargetOfALandResolvesInTheCompletionOfItsPlans(String course) throws Exception {
        for (String land : List.of("BB", "BE", "BW", "BY", "HB", "HE", "HH", "MV", "NI", "NW", "RP", "SH", "SL", "SN", "ST", "TH")) {
            var context = learners.getLearningPlanCompletionContext(chemistryLearner("DE-" + land, course));
            assertThat(context.level2TargetGoalIds()).as(land).isNotEmpty();
            assertThat(context.canonicalGoals().keySet()).as(land).containsAll(context.level2TargetGoalIds());
        }
    }

    /**
     * Twelve Länder read the Biology course without a Land for the lower stage and every Land read it for the basic
     * course. Each has views of its own with the same sections since 25 December 2026. A plan from before keeps the
     * section it names and a goal that no curriculum row of the Land carries or that belongs to the advanced course.
     */
    @ParameterizedTest
    @CsvSource({
        "DE-NI, SekI, seki-biology, biology-seki, 9263ee6c-bf62-531c-bb09-78a4a51b8ed7",
        "DE-HB, SekI, seki-biology, biology-seki, 8a56672b-b662-5bcd-9f43-8ffc4abc4f01",
        "DE-HE, CrossStage, biology-gk, biology-root, 49dbe8fa-7c4a-5ef5-9cd7-a40b60bf88dd",
        "DE-TH, CrossStage, biology-gk, biology-root, 031fd4f3-906e-5919-ae7f-a2b0b9220604"
    })
    void aBiologyPlanOfALandKeepsItsSectionAndGoalInTheViewOfTheLand(
            String land, String stage, String view, String node, String goal) throws Exception {
        String current = "composition:" + land.toLowerCase(Locale.ROOT) + "-gym-" + view + ":structure:" + node;
        String former = "composition:de-de-gym-" + view + ":structure:" + node;
        String id = subjectLearner(BIOLOGY, land, stage, "GK");
        LocalDate day = LocalDate.now(BERLIN);
        String offered = learners.getLearningPlanFocusAtomicGoalIds(id, BIOLOGY, List.of(current)).iterator().next();
        assertThat(plans.upsert(id, BIOLOGY, chemistryPlan(0L, current, List.of(offered), day), day).stale()).isFalse();
        LearnerLearningPlan stored = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, BIOLOGY).orElseThrow();
        String captured = stored.getBlocksJson().replace(current, former).replace(offered, goal);
        assertThat(captured).contains(former, goal).doesNotContain(current, offered);
        stored.setBlocksJson(captured);
        stored.setNationalCourseHistory(null);
        planRepository.saveAndFlush(stored);

        var read = plans.getPlan(id, BIOLOGY, day);

        assertThat(read.stale()).isFalse();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.goalId()).isEqualTo(current);
            assertThat(block.atomicGoalIds()).containsExactly(goal);
        });
        assertThat(learners.getPlanningScope(id, BIOLOGY).scopeAtomicGoalIds()).contains(goal);
        assertThat(planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, BIOLOGY).orElseThrow().getBlocksJson())
                .isEqualTo(captured);
        // A new learner of the same course is not offered it.
        assertThat(learners.getPlanningScope(subjectLearner(BIOLOGY, land, stage, "GK"), BIOLOGY).scopeAtomicGoalIds())
                .doesNotContain(goal);
    }

    /**
     * Three Länder had no Economics view of their own for the lower stage and read the course without a Land there. Each
     * has one since 28 December 2026. A plan from before keeps the section it names, in the Land's own view, and every
     * goal the Land teaches in it.
     */
    @ParameterizedTest
    @CsvSource({"DE-HB, economics-seki-root", "DE-HB, economics-seki", "DE-HB, de-de-gym-seki-economics-memory",
            "DE-RP, economics-seki-root", "DE-RP, economics-seki", "DE-RP, de-de-gym-seki-economics-memory",
            "DE-SL, economics-seki-root", "DE-SL, economics-seki", "DE-SL, de-de-gym-seki-economics-memory"})
    void anEconomicsPlanOfALandKeepsItsSectionOfTheCourseWithoutALand(String land, String node) throws Exception {
        String section = "composition:de-de-gym-seki-economics:structure:" + node;
        String current = "composition:" + land.toLowerCase(Locale.ROOT) + "-gym-seki-economics:structure:" + node;
        String id = subjectLearner(ECONOMICS, land, "SekI", "GK");
        LocalDate day = LocalDate.now(BERLIN);
        List<String> goals = List.copyOf(learners.getLearningPlanFocusAtomicGoalIds(id, ECONOMICS, List.of(current)));
        String offered = goals.getFirst();
        assertThat(plans.upsert(id, ECONOMICS, chemistryPlan(0L, section, List.of(offered), day), day).stale()).isFalse();
        LearnerLearningPlan stored = planRepository.findByLearner_SkillpilotIdAndLandscapeId(id, ECONOMICS).orElseThrow();
        stored.setBlocksJson(stored.getBlocksJson().replace(current, section)
                .replace("\"" + offered + "\"", json.writeValueAsString(goals).replace("[", "").replace("]", "")));
        stored.setNationalCourseHistory(null);
        planRepository.saveAndFlush(stored);

        var read = plans.getPlan(id, ECONOMICS, day);

        assertThat(read.stale()).isFalse();
        assertThat(read.nextEligibleGoal()).isNotNull();
        assertThat(read.blocks()).singleElement().satisfies(block -> {
            assertThat(block.goalId()).isEqualTo(current);
            assertThat(block.atomicGoalIds()).containsExactlyInAnyOrderElementsOf(goals);
        });
    }

    private static String chemistrySection(String land, String course) {
        String view = land + "-gym-sekii-chemistry-";
        return "composition:" + ("GK+LK".equals(course) ? "merged:" + view + "lk+" + view + "gk" : view + course.toLowerCase(Locale.ROOT))
                + ":structure:chemistry-sekii-" + ("GK+LK".equals(course) ? "gk-lk" : course.toLowerCase(Locale.ROOT));
    }

    private static LearnerLearningPlanApi.UpsertRequest chemistryPlan(
            long revision, String section, List<String> goals, LocalDate day) {
        return new LearnerLearningPlanApi.UpsertRequest(revision, "Chemie", List.of(
                new LearnerLearningPlanApi.Block("auswahl", "learning", section, "Oberstufe Chemie",
                        day, day.plusDays(27), null, goals, null, true)));
    }

    private String chemistryLearner(String land, String course) throws Exception {
        return chemistryLearner(land, "SekII", course);
    }

    private String chemistryLearner(String land, String stage, String course) throws Exception {
        return subjectLearner(CHEMISTRY, land, stage, course);
    }

    private String subjectLearner(String subject, String land, String stage, String course) throws Exception {
        boolean lower = "SekI".equals(stage);
        Learner learner = learners.createLearner();
        learner.setSelectedCurriculum(ROOT);
        learner.setPersonalCurriculum(json.writeValueAsString(Map.of(
                ROOT, Map.of("selected", true, "filterId", land, "stage", stage, "durationModel", "G9"),
                "__skillpilot_stage_scope_sek1__", Map.of("selected", !"SekII".equals(stage)),
                "__skillpilot_stage_scope_sek2__", Map.of("selected", !lower),
                subject, lower ? Map.of("selected", true) : Map.of("selected", true, "filterId", course),
                "__skillpilotPersonalizationFlow",
                Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true))));
        return learnerRepository.saveAndFlush(learner).getSkillpilotId();
    }

    private LearnerLearningPlanApi.UpsertRequest request(long expectedRevision, String section, LocalDate day) {
        return new LearnerLearningPlanApi.UpsertRequest(expectedRevision, "Physik", List.of(
                new LearnerLearningPlanApi.Block("oberstufe", "learning", section, "Oberstufe Physik",
                        day, day.plusDays(27), null, List.of(FREE_FALL), null, true)));
    }

    private void storeSection(String learnerId, String from, String to) {
        LearnerLearningPlan stored = planRepository
                .findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow();
        assertThat(stored.getBlocksJson()).contains(from);
        stored.setBlocksJson(stored.getBlocksJson().replace(from, to));
        planRepository.saveAndFlush(stored);
    }

    private String storedBlocks(String learnerId) {
        return planRepository.findByLearner_SkillpilotIdAndLandscapeId(learnerId, PHYSICS).orElseThrow().getBlocksJson();
    }

    private String learner() throws Exception {
        return learner(false);
    }

    private String learner(boolean nationalBasicCourse) throws Exception {
        Learner learner = learners.createLearner();
        learner.setSelectedCurriculum(ROOT);
        Map<String, Object> config = new LinkedHashMap<>();
        config.put(ROOT, nationalBasicCourse ? Map.of("selected", true, "stage", "CrossStage")
                : Map.of("selected", true, "filterId", "DE-HE", "stage", "CrossStage", "durationModel", "G9"));
        config.put("__skillpilot_stage_scope_sek1__", Map.of("selected", true));
        config.put("__skillpilot_stage_scope_sek2__", Map.of("selected", true));
        config.put(PHYSICS, Map.of("selected", true, "filterId", nationalBasicCourse ? "GK" : "GK+LK"));
        config.put("__skillpilotPersonalizationFlow",
                Map.of("rootLandscapeId", ROOT, "completedOptionIds", List.of(), "migrationCompleted", true));
        learner.setPersonalCurriculum(json.writeValueAsString(config));
        learnerRepository.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }
}
