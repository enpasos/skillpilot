package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.skillpilot.backend.api.VerifiedExamPassResponse;
import com.skillpilot.backend.completion.AssessmentMaterialRevision;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.MasteryId;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest
@ActiveProfiles("test")
class VerifiedExamPassIntegrationTest {
    private static final String EXAM = "exam";
    private static final AssessmentMaterialRevision ORIGINAL = new AssessmentMaterialRevision(
            hash("a"), hash("b"), hash("c"));
    private static final AssessmentMaterialRevision REVISED = new AssessmentMaterialRevision(
            hash("a"), hash("d"), hash("e"));

    @Autowired private VerifiedExamPassService passes;
    @Autowired private LearnerRepository learners;
    @Autowired private MasteryRepository mastery;
    @Autowired private LandscapeService landscapes;
    @Autowired private PlatformTransactionManager transactionManager;
    private TransactionTemplate transactions;

    private final String learnerId = "exam-pass-" + UUID.randomUUID();
    private final String otherLearnerId = "exam-pass-" + UUID.randomUUID();

    @BeforeEach
    void createLearners() {
        transactions = new TransactionTemplate(transactionManager);
        for (String id : List.of(learnerId, otherLearnerId)) {
            Learner learner = new Learner();
            learner.setSkillpilotId(id);
            learners.saveAndFlush(learner);
        }
    }

    @Test
    void concurrentPassingSubmissionsForTheSameMaterialAreIdempotent() throws Exception {
        var start = new CyclicBarrier(2);
        try (var workers = Executors.newFixedThreadPool(2)) {
            var first = workers.submit(passingAttempt(start, hash("1")));
            var second = workers.submit(passingAttempt(start, hash("2")));
            first.get(40, TimeUnit.SECONDS);
            second.get(40, TimeUnit.SECONDS);
        }
        assertThat(passes.findForGoal(learnerId, EXAM)).singleElement().satisfies(pass ->
                assertThat(pass.planningCreditBindingIds()).containsExactly(hash("1"), hash("2")));
    }

    private Callable<Void> passingAttempt(CyclicBarrier start, String bindingId) {
        return () -> {
            start.await(10, TimeUnit.SECONDS);
            transactions.executeWithoutResult(status -> passes.record(learnerId, EXAM, ORIGINAL, 8, 10, 7,
                    List.of(bindingId)));
            return null;
        };
    }

    @AfterEach
    void removeLearners() {
        for (String id : List.of(learnerId, otherLearnerId)) {
            mastery.deleteAllInBatch(mastery.findByLearner_SkillpilotId(id));
        }
        learners.deleteAllById(List.of(learnerId, otherLearnerId));
    }

    @Test
    void retainsFirstPassingScoreForEachRevisionAcrossTransactionsAndCurriculumChanges() {
        record(learnerId, ORIGINAL, 7.5, 10, 7);
        var firstPass = passes.findForGoal(learnerId, EXAM).getFirst();
        assertThat(firstPass.earnedPoints()).isEqualTo(7.5);
        assertThat(firstPass.maxPoints()).isEqualTo(10);
        assertThat(firstPass.passingPoints()).isEqualTo(7);
        assertThat(firstPass.taskRevision()).isEqualTo(ORIGINAL.taskRevision());
        assertThat(firstPass.rubricRevision()).isEqualTo(ORIGINAL.rubricRevision());
        assertThat(firstPass.fingerprint()).isEqualTo(ORIGINAL.fingerprint());
        assertThat(firstPass.planningCreditBindingIds()).isEmpty();
        assertThat(firstPass.passedAt()).isNotNull();

        record(learnerId, ORIGINAL, 10, 10, 7);
        transactions.executeWithoutResult(status ->
                learners.findById(learnerId).orElseThrow().setSelectedCurriculum("new-curriculum"));
        record(learnerId, REVISED, 18, 20, 15);
        var results = passes.findForGoal(learnerId, EXAM);
        assertThat(results).hasSize(2).contains(firstPass);
        assertThat(results).filteredOn(pass -> pass.fingerprint().equals(REVISED.fingerprint())).singleElement()
                .satisfies(pass -> {
                    assertThat(pass.earnedPoints()).isEqualTo(18);
                    assertThat(pass.rubricRevision()).isEqualTo(REVISED.rubricRevision());
                });
        assertThat(mastery.findById(new MasteryId(learnerId, EXAM))).isEmpty();
    }

    @Test
    void linearAlgebraKeepsEveryEarlierScoredEditionWhenTheCourseChanges() throws Exception {
        record HistoricalEdition(String commit, AssessmentMaterialRevision revision, double passMark, double maximum) {}
        Map<String, List<HistoricalEdition>> histories = new LinkedHashMap<>();
        try (var source = new BufferedReader(new InputStreamReader(Objects.requireNonNull(
                getClass().getResourceAsStream("/linear-algebra-assessment-editions.csv")), StandardCharsets.UTF_8))) {
            for (String line : source.lines().skip(1).toList()) {
                var fields = line.split(",");
                var revision = new AssessmentMaterialRevision(fields[2], fields[3], fields[4]);
                histories.computeIfAbsent(fields[1], ignored -> new ArrayList<>()).add(
                        new HistoricalEdition(fields[0], revision, Double.parseDouble(fields[5]), Double.parseDouble(fields[6])));
            }
        }
        assertThat(histories).hasSize(40);
        assertThat(histories.values().stream().mapToInt(List::size).sum()).isEqualTo(267);
        assertThat(histories.values().stream().flatMap(List::stream)
                .filter(edition -> edition.commit().equals("0cbfe52568")).count()).isEqualTo(38);
        // Four rubrics were made unambiguous after the first readings and chats for M9 (21 December 2026).
        assertThat(histories.values().stream().flatMap(List::stream)
                .filter(edition -> edition.commit().equals("6c2dae14f4")).count()).isEqualTo(4);
        assertThat(histories.values().stream().flatMap(List::stream)
                .filter(edition -> edition.commit().equals("dfa23e03d5")).count()).isEqualTo(33);
        assertThat(histories.values().stream().flatMap(List::stream)
                .filter(edition -> edition.commit().equals("be1e27610b")).count()).isEqualTo(33);
        // Both December corrections reached main. Keep the superseded editions from each merge.
        assertThat(histories.values().stream().flatMap(List::stream)
                .filter(edition -> edition.commit().equals("77eb8cee90")).count()).isEqualTo(27);
        assertThat(histories.values().stream().flatMap(List::stream)
                .filter(edition -> edition.commit().equals("6aca99b095")).count()).isEqualTo(29);
        // All 38 assessments changed. Retain the last served edition of each, including LU on its new scale.
        assertThat(histories.values().stream().flatMap(List::stream)
                .filter(edition -> edition.commit().equals("1070146ce7")).count()).isEqualTo(38);
        // The rescoring of both U6 closing tasks (19 December 2026) keeps 17 of 20 points; their earlier editions stay receipts.
        // The findings fix (18 December 2026) rescored the LU closing task from 13 of 16 to 17 of 20 points.
        assertThat(histories.get("fe8293ee-9cc5-59d9-af13-26694e631bc8")).extracting(HistoricalEdition::maximum)
                .containsExactly(16.0, 16.0, 16.0, 20.0, 20.0, 20.0, 20.0, 20.0, 20.0);
        // The cut into building blocks (17 December 2026) removed two exams of U8; their editions stay receipts.
        var removed = RecutGoalIds.removedGoalIds("3bdc6a37-9468-50ab-aee4-0a6180db477b");
        assertThat(histories.keySet().stream().filter(removed::contains))
                .containsExactlyInAnyOrder("526ab6b8-71d3-51f2-b09e-f6d4fd8d57cb", "cc6d81c1-b8d2-511c-8de0-27173501d28f");
        var learner = learners.findById(learnerId).orElseThrow();
        for (var entry : histories.entrySet()) {
            var examId = entry.getKey();
            mastery.saveAndFlush(new Mastery(learner, examId, 1.0));
            List<VerifiedExamPassResponse> originals = new ArrayList<>();
            for (var edition : entry.getValue()) {
                transactions.executeWithoutResult(status -> passes.record(learnerId, examId, edition.revision(),
                        edition.passMark(), edition.maximum(), edition.passMark()));
                var stored = passes.findForGoal(learnerId, examId);
                assertThat(stored).as("%s at %s", examId, edition.commit()).hasSize(originals.size() + 1)
                        .containsAll(originals);
                var receipt = stored.stream().filter(pass -> pass.fingerprint().equals(edition.revision().fingerprint()))
                        .findFirst().orElseThrow();
                assertThat(receipt.earnedPoints()).isEqualTo(edition.passMark());
                assertThat(receipt.taskRevision()).isEqualTo(edition.revision().taskRevision());
                assertThat(receipt.rubricRevision()).isEqualTo(edition.revision().rubricRevision());
                originals.add(receipt);
            }

            if (removed.contains(examId)) {
                assertThat(landscapes.getGoalDefinition(examId)).as(examId).isNull();
                assertThat(passes.findForGoal(learnerId, examId)).containsExactlyInAnyOrderElementsOf(originals);
                assertThat(mastery.findById(new MasteryId(learnerId, examId)).orElseThrow().getValue()).isEqualTo(1.0);
                continue;
            }
            var material = landscapes.getGoalDefinition(examId).getExamData();
            var current = AssessmentMaterialRevision.of(material);
            double maximum = material.getScoring().getMaxPoints();
            double passMark = material.getScoring().getPassingPoints();
            // Each earlier receipt keeps the scale of its own edition, also where the current edition rescored the task.
            for (int i = 0; i < originals.size(); i++) {
                var pass = originals.get(i);
                var edition = entry.getValue().get(i);
                assertThat(pass.fingerprint()).as("%s at %s", examId, edition.commit()).isNotEqualTo(current.fingerprint());
                assertThat(pass.maxPoints()).as("%s at %s", examId, edition.commit()).isEqualTo(edition.maximum());
                assertThat(pass.passingPoints()).as("%s at %s", examId, edition.commit()).isEqualTo(edition.passMark());
            }
            assertThat(passes.findForGoal(learnerId, examId)).containsExactlyInAnyOrderElementsOf(originals);

            transactions.executeWithoutResult(status ->
                    passes.record(learnerId, examId, current, maximum - 0.5, maximum, passMark));
            var receipts = passes.findForGoal(learnerId, examId);
            assertThat(receipts).hasSize(originals.size() + 1).containsAll(originals);
            assertThat(receipts).filteredOn(pass -> pass.fingerprint().equals(current.fingerprint()))
                    .singleElement().satisfies(pass -> assertThat(pass.earnedPoints()).isEqualTo(maximum - 0.5));
            assertThat(mastery.findById(new MasteryId(learnerId, examId)).orElseThrow().getValue()).isEqualTo(1.0);
        }
    }

    @Test
    void rejectsUnqualifiedScoresAndMissingRevisions() {
        for (double[] scores : List.of(new double[] {6, 10, 7}, new double[] {11, 10, 7},
                new double[] {0, 10, 0}, new double[] {1, 0, 1}, new double[] {7, 10, 11},
                new double[] {Double.NaN, 10, 7}, new double[] {7, Double.POSITIVE_INFINITY, 7},
                new double[] {7, 10, Double.NaN})) {
            assertThatThrownBy(() -> record(learnerId, ORIGINAL, scores[0], scores[1], scores[2]))
                    .isInstanceOf(IllegalArgumentException.class);
        }
        assertThatThrownBy(() -> record(learnerId, null, 8, 10, 7)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> record(learnerId, new AssessmentMaterialRevision(
                "unknown", ORIGINAL.rubricRevision(), ORIGINAL.fingerprint()), 8, 10, 7))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> transactions.executeWithoutResult(status -> passes.record(
                learnerId, EXAM, ORIGINAL, 7, 10, 7, List.of("unversioned"))))
                .isInstanceOf(IllegalArgumentException.class);
        assertThat(passes.findForGoal(learnerId, EXAM)).isEmpty();
    }

    @Test
    void deletingOneLearnerErasesOnlyTheirPasses() {
        record(learnerId, ORIGINAL, 10, 10, 7);
        assertThat(passes.findForGoal(otherLearnerId, EXAM)).isEmpty();
        assertThat(passes.findForGoal(learnerId, "different-exam")).isEmpty();
        record(otherLearnerId, ORIGINAL, 7, 10, 7);
        learners.deleteById(learnerId);
        assertThat(passes.findForGoal(learnerId, EXAM)).isEmpty();
        assertThat(passes.findForGoal(otherLearnerId, EXAM)).singleElement()
                .extracting(VerifiedExamPassResponse::earnedPoints).isEqualTo(7.0);
    }

    @Test
    void requiresTheCallerTransactionAndRollsBackAlongsideTheMasteryWrite() {
        assertThatThrownBy(() -> passes.record(learnerId, EXAM, ORIGINAL, 8, 10, 7))
                .isInstanceOf(IllegalTransactionStateException.class);
        transactions.executeWithoutResult(status -> {
            var learner = learners.findBySkillpilotIdForUpdate(learnerId).orElseThrow();
            mastery.saveAndFlush(new Mastery(learner, EXAM, 1.0));
            passes.record(learnerId, EXAM, ORIGINAL, 8, 10, 7, List.of(hash("1")));
            assertThat(passes.findForGoal(learnerId, EXAM)).singleElement().satisfies(pass ->
                    assertThat(pass.planningCreditBindingIds()).containsExactly(hash("1")));
            status.setRollbackOnly();
        });
        assertThat(passes.findForGoal(learnerId, EXAM)).isEmpty();
        assertThat(mastery.findById(new MasteryId(learnerId, EXAM))).isEmpty();
        assertThat(learners.existsById(learnerId)).isTrue();
    }

    private void record(String learner, AssessmentMaterialRevision revision,
            double earnedPoints, double maxPoints, double passingPoints) {
        transactions.executeWithoutResult(status ->
                passes.record(learner, EXAM, revision, earnedPoints, maxPoints, passingPoints));
    }

    private static String hash(String digit) {
        return "sha256:" + digit.repeat(64);
    }
}
