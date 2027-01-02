package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.KeptCurriculumResponse;
import com.skillpilot.backend.api.LearnerDataDTO;
import com.skillpilot.backend.api.PersonalizationPlan;
import com.skillpilot.backend.api.SignedLearnerDataDTO;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.repository.PlannedGoalRepository;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

/** Going to another curriculum and back costs a learner nothing. Every call has its own transaction, as on the server. */
@SpringBootTest
@ActiveProfiles("test")
class KeptCurriculaIntegrationTest {

    private static final String GYMNASIUM = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATH = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    private static final String LINEAR_ALGEBRA = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    private static final String RADIATION_LAW = "aebed442-a0f3-593b-aaa4-8d8bd48c8218";

    @Autowired private LearnerService service;
    @Autowired private LandscapeService landscapes;
    @Autowired private LearnerRepository learners;
    @Autowired private PlannedGoalRepository plannedGoals;
    @Autowired private MasteryRepository mastery;
    @Autowired private ObjectMapper objectMapper;

    @AfterEach
    void clear() {
        mastery.deleteAll();
        plannedGoals.deleteAll();
        learners.deleteAll();
    }

    @Test
    void theSetupAndTheFocusComeBackAsTheyWere() {
        String id = learnerOf(GYMNASIUM);
        answer(id, "DE-HE", "G9", "SekII", MATH, PHYSICS, MATH + " LK", PHYSICS + " GK");
        String chosenGoal = service.getFrontier(id).getLast();
        service.setPlannedGoals(id, Set.of(chosenGoal));
        service.setActiveGoal(id, chosenGoal);
        change(id, learner -> {
            learner.setPendingUnitEntry("{}");
            learner.setCompletionWorkflow("{}");
        });
        Learner before = learner(id);
        PersonalizationPlan planBefore = service.getPersonalizationPlan(id);
        assertThat(before.getActiveGoalId()).isNotNull();

        service.setCurriculum(id, LINEAR_ALGEBRA);

        Learner there = learner(id);
        assertThat(there.getSelectedCurriculum()).isEqualTo(LINEAR_ALGEBRA);
        assertThat(there.getPersonalCurriculum()).isNull();
        assertThat(there.getCoachStateRevision()).isEqualTo(before.getCoachStateRevision() + 1);
        assertThat(there.getActiveGoalId()).isNull();
        assertThat(there.getPendingUnitEntry()).as("what was under way in the other curriculum has ended").isNull();
        assertThat(there.getCompletionWorkflow()).as("so has an exam").isNull();
        assertThat(focus(id)).as("a course without questions begins with its whole map").hasSize(1).doesNotContain(chosenGoal);
        KeptCurriculumResponse kept = assertKept(id, GYMNASIUM);
        assertThat(kept.title()).isEqualTo("Gymnasium (DE)");
        assertThat(answersOf(kept)).containsExactlyInAnyOrder("DE-HE", "G9", "SekII", MATH, PHYSICS, MATH + " LK", PHYSICS + " GK");

        assertThat(kept.plan()).as("the kept setup says everything that the plan of the selected one says").isEqualTo(planBefore);

        String chapter = service.getFrontier(id).getLast();
        service.setPlannedGoals(id, Set.of(chapter));
        service.setCurriculum(id, GYMNASIUM);

        Learner back = learner(id);
        assertThat(back.getPersonalCurriculum()).isEqualTo(before.getPersonalCurriculum());
        assertThat(back.getActiveGoalId()).as("the coach chooses anew").isNull();
        assertThat(focus(id)).containsExactly(chosenGoal);
        assertThat(service.getPersonalizationPlan(id).stage()).isEqualTo(PersonalizationPlan.Stage.COMPLETE);
        assertKept(id, LINEAR_ALGEBRA);

        service.setCurriculum(id, LINEAR_ALGEBRA);
        assertThat(focus(id)).as("a course without questions keeps its focus, too").containsExactly(chapter);
    }

    @Test
    void anUnfinishedSetupGoesOnWhereItWasLeft() {
        String id = learnerOf(GYMNASIUM);
        answer(id, "DE-HE", "G9");
        service.setCurriculum(id, LINEAR_ALGEBRA);
        assertThat(answersOf(assertKept(id, GYMNASIUM))).containsExactlyInAnyOrder("DE-HE", "G9");

        service.setCurriculum(id, GYMNASIUM);

        assertThat(service.getPersonalizationPlan(id).groupId()).isEqualTo("stage");
        assertThat(focus(id)).isEmpty();
    }

    @Test
    void theLastOneThatWasLeftStandsFirstAndEachOnlyOnce() {
        String id = learnerOf(GYMNASIUM);
        assertThat(service.getKeptCurricula(id)).isEmpty();
        // Nothing has been said about the Gymnasium yet, so there is nothing to go back to.
        service.setCurriculum(id, LINEAR_ALGEBRA);
        assertThat(service.getKeptCurricula(id)).isEmpty();

        service.setCurriculum(id, GYMNASIUM);
        answer(id, "DE-HE");
        service.setCurriculum(id, RADIATION_LAW);
        assertThat(keptIds(id)).containsExactly(GYMNASIUM, LINEAR_ALGEBRA);
        service.setCurriculum(id, LINEAR_ALGEBRA);
        assertThat(keptIds(id)).containsExactly(RADIATION_LAW, GYMNASIUM);
        service.setCurriculum(id, LINEAR_ALGEBRA);
        assertThat(keptIds(id)).as("the same curriculum again changes nothing").containsExactly(RADIATION_LAW, GYMNASIUM);
    }

    @Test
    void onlyWhatCanBeChosenIsOffered() {
        String id = learnerOf(LINEAR_ALGEBRA);
        String retired = landscapes.getAll().stream().map(SkillLandscape::getLandscapeId)
                .filter(landscapes::isCompatibilityOnlyLandscape).findFirst().orElseThrow();
        for (String curriculumId : List.of("no-such-curriculum", retired, LINEAR_ALGEBRA)) {
            keep(id, "{\"" + curriculumId + "\":{\"personalCurriculum\":null,\"plannedGoals\":[]}}");
            assertThat(service.getKeptCurricula(id)).as(curriculumId).isEmpty();
        }
    }

    @Test
    void aKeptTextThatIsDamagedBlocksNothing() {
        String id = learnerOf(LINEAR_ALGEBRA);
        for (String text : List.of("no setup", "null", "[]", "{\"" + GYMNASIUM + "\":null}", "{\"" + GYMNASIUM + "\":\"?\"}")) {
            keep(id, text);
            assertThat(service.getKeptCurricula(id)).as(text).isEmpty();
            service.setCurriculum(id, GYMNASIUM);
            assertKept(id, LINEAR_ALGEBRA);
            service.setCurriculum(id, LINEAR_ALGEBRA);
        }
        // A later version may say more about a setup. What this one knows still counts.
        keep(id, "{\"" + GYMNASIUM + "\":{\"plannedGoals\":null,\"since\":\"2027\"}}");
        assertKept(id, GYMNASIUM);
    }

    @Test
    void aBackupCarriesEverySetupAndTakesNoneAway() throws Exception {
        String source = learnerOf(GYMNASIUM);
        answer(source, "DE-HE", "G9", "SekI", MATH);
        String school = learner(source).getPersonalCurriculum();
        service.setCurriculum(source, LINEAR_ALGEBRA);
        String file = objectMapper.writeValueAsString(service.exportLearner(source));

        // The learner who reads it has a setup of their own in a third curriculum and another one in the same school.
        String target = learnerOf(GYMNASIUM);
        answer(target, "DE-BY");
        service.setCurriculum(target, RADIATION_LAW);
        service.importLearner(target, objectMapper.readValue(file, SignedLearnerDataDTO.class));

        assertThat(learner(target).getSelectedCurriculum()).isEqualTo(LINEAR_ALGEBRA);
        assertThat(keptIds(target)).as("what the backup brings was left last").containsExactly(GYMNASIUM, RADIATION_LAW);
        service.setCurriculum(target, GYMNASIUM);
        assertThat(learner(target).getPersonalCurriculum()).as("of a curriculum that both know the backup counts").isEqualTo(school);

        // The curriculum that the backup selects was kept here with another setup, which ends.
        String second = learnerOf(GYMNASIUM);
        answer(second, "DE-HE", "G9", "SekI", MATH);
        String selected = objectMapper.writeValueAsString(service.exportLearner(second));
        service.setCurriculum(target, RADIATION_LAW);
        service.importLearner(target, objectMapper.readValue(selected, SignedLearnerDataDTO.class));
        assertThat(learner(target).getKeptCurricula()).contains(RADIATION_LAW, LINEAR_ALGEBRA).doesNotContain(GYMNASIUM);

        SignedLearnerDataDTO changed = objectMapper.readValue(file.replace("DE-HE", "DE-BW"), SignedLearnerDataDTO.class);
        assertThatThrownBy(() -> service.importLearner(target, changed))
                .isInstanceOf(ResponseStatusException.class).hasMessageContaining("Invalid data signature");
    }

    abstract static class LearnerBeforeKeptCurricula {
        @JsonIgnore
        abstract String getKeptCurricula();
    }

    @Test
    void anOlderBackupStaysValidAndLeavesTheKeptSetupsAlone() throws Exception {
        String source = learnerOf(LINEAR_ALGEBRA);
        SignedLearnerDataDTO exported = service.exportLearner(source);
        // The format of before: the property did not exist at all.
        ObjectMapper before = objectMapper.copy().addMixIn(Learner.class, LearnerBeforeKeptCurricula.class);
        String data = before.writeValueAsString(exported.data());
        assertThat(data).doesNotContain("keptCurricula").isEqualTo(objectMapper.writeValueAsString(exported.data()));
        Mac mac = Mac.getInstance("HmacSHA256");
        String secret = (String) ReflectionTestUtils.getField(service, "signingSecret");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        String signature = HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));

        String target = learnerOf(GYMNASIUM);
        answer(target, "DE-HE");
        service.setCurriculum(target, RADIATION_LAW);
        service.importLearner(target, new SignedLearnerDataDTO(objectMapper.readValue(data, LearnerDataDTO.class), signature));

        assertThat(learner(target).getSelectedCurriculum()).isEqualTo(LINEAR_ALGEBRA);
        assertThat(keptIds(target)).containsExactlyInAnyOrder(GYMNASIUM, RADIATION_LAW);
    }

    private String learnerOf(String curriculumId) {
        String id = service.createLearner().getSkillpilotId();
        service.setCurriculum(id, curriculumId);
        return id;
    }

    /** Answers the questions of the setup until one comes that `answers` does not know. */
    private void answer(String id, String... answers) {
        Set<String> wanted = Set.of(answers);
        for (int question = 0; question < 20; question++) {
            PersonalizationPlan plan = service.getPersonalizationPlan(id);
            if (!plan.required()) return;
            var next = plan.options().stream().filter(option -> wanted.contains(answerOf(option))).findFirst()
                    .or(() -> plan.options().stream().filter(option -> plan.selectedCount() > 0
                            && option.kind() == PersonalizationPlan.OptionKind.COMPLETE_GROUP).findFirst());
            if (next.isEmpty()) return;
            service.patchPersonalCurriculum(id, Map.of(), List.of(), List.of(), next.get().optionId());
        }
        throw new AssertionError("The setup does not end");
    }

    private static String answerOf(PersonalizationPlan.Option option) {
        if (option.kind() == PersonalizationPlan.OptionKind.COMPLETE_GROUP) return "";
        return switch (option.groupId()) {
            case "subject" -> option.landscapeId();
            case "subjectProfile" -> option.landscapeId() + " " + option.filterId();
            case "jurisdiction" -> option.filterId();
            default -> option.scopeValue();
        };
    }

    private static List<String> answersOf(KeptCurriculumResponse kept) {
        return Stream.concat(
                        kept.plan().completedDecisions().stream().flatMap(decision -> decision.selectedOptions().stream()),
                        kept.plan().preservedDecisions().stream().flatMap(decision -> decision.selectedOptions().stream()))
                .map(KeptCurriculaIntegrationTest::answerOf).toList();
    }

    private void keep(String id, String text) {
        change(id, learner -> learner.setKeptCurricula(text));
    }

    private KeptCurriculumResponse assertKept(String id, String curriculumId) {
        assertThat(keptIds(id)).containsExactly(curriculumId);
        return service.getKeptCurricula(id).getFirst();
    }

    private List<String> keptIds(String id) {
        return service.getKeptCurricula(id).stream().map(KeptCurriculumResponse::curriculumId).toList();
    }

    private List<String> focus(String id) {
        return plannedGoals.findByLearner_SkillpilotId(id).stream().map(goal -> goal.getGoalId()).toList();
    }

    private Learner learner(String id) {
        return learners.findById(id).orElseThrow();
    }

    private void change(String id, java.util.function.Consumer<Learner> change) {
        Learner learner = learner(id);
        change.accept(learner);
        learners.saveAndFlush(learner);
    }
}
