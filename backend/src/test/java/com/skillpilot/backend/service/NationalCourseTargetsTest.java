package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.landscape.LearningGoal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class NationalCourseTargetsTest {

    private final NationalCourseTargets review = new NationalCourseTargets("subject", "GK",
            Map.of("SekII", "national"), Map.of("reviewed", "block"));
    private final Map<String, String> scope = Map.of("schoolForm", "Gymnasium", "stage", "SekII", "courseProfile", "GK");
    private final LearningGoal exam = goal("closing");
    private final ExamData data = new ExamData();
    private final List<Map<String, String>> entries = new ArrayList<>(List.of(
            entry("shared"), Map.of("kind", "goalEntry", "goalId", "prep", "projectionRole", "prerequisiteOnly"),
            entry("reviewed"), entry("closing")));

    NationalCourseTargetsTest() {
        exam.setNodeKind("exam");
        exam.setRequires(List.of("reviewed"));
        data.setReviewStatus("released");
        data.setCoveredGoalIds(List.of("reviewed", "shared"));
        exam.setExamData(data);
    }

    private static LearningGoal goal(String id) {
        LearningGoal goal = new LearningGoal();
        goal.setId(id);
        goal.setType("atomic");
        return goal;
    }

    private static Map<String, String> entry(String id) {
        return Map.of("kind", "goalEntry", "goalId", id);
    }

    private boolean offered(Map<String, String> requested, String block, String missing) {
        LearningGoal shared = goal("shared");
        LearningGoal reviewed = goal("reviewed");
        LearningGoal older = goal("older");
        older.setNodeKind("exam");
        older.setRequires(List.of("reviewed"));
        LearningGoal dependent = goal("dependent");
        dependent.setNodeKind("exam");
        dependent.setRequires(List.of("closing"));
        LearningGoal elsewhere = goal("elsewhere");
        LearningGoal tagged = goal("tagged");
        LearningGoal listed = goal("listed");
        var definitions = Map.of("reviewed", reviewed, "shared", shared, "closing", exam, "elsewhere", elsewhere,
                "older", older, "dependent", dependent, "prep", goal("prep"), "foreign", goal("foreign"),
                "tagged", tagged, "listed", listed);
        var kept = new ArrayList<>(List.of(shared, elsewhere, tagged, listed, exam, older, dependent));
        kept.removeIf(goal -> goal.getId().equals(missing));
        var blocks = review.admit(requested, Map.of("landscapeId", "subject", "viewId", "national", "scope", scope,
                        "rootNodes", List.of(Map.of("kind", "structure", "id", block, "children", entries),
                                Map.of("kind", "structure", "id", "another", "children", List.of(entry("elsewhere"),
                                        Map.of("kind", "goalEntry", "goalId", "listed", "projectionRole", "prerequisiteOnly"))))),
                "reviewed".equals(missing) ? Map.of() : Map.of("reviewed", reviewed), kept);
        var excluded = CourseTaskScope.notOffered(kept, "GK", definitions::get, goal -> true,
                (goal, course) -> goal != reviewed, blocks);
        assertThat(excluded).contains("older");
        if (kept.contains(exam)) assertThat(excluded).contains("dependent");
        return kept.contains(exam) && !excluded.contains("closing");
    }

    private boolean offered() {
        return offered(scope, "block", null);
    }

    @Test
    void onlyTheSelectedNationalBlockCanAdmitItsOwnClosingExam() {
        assertThat(offered()).isTrue();
        for (var other : Map.of("jurisdiction", "DE-HE", "courseProfile", "LK", "stage", "CrossStage").entrySet()) {
            var requested = new HashMap<>(scope);
            requested.put(other.getKey(), other.getValue());
            assertThat(offered(requested, "block", null)).isFalse();
        }
        assertThat(offered(scope, "other", null)).isFalse();
        for (var missing : List.of("shared", "reviewed", "closing")) {
            assertThat(offered(scope, "block", missing)).isFalse();
        }
    }

    @Test
    void coverageMustMatchTheRegularTeachingGoalsAndRequirementsMustBelongToTheCourse() {
        for (var coverage : List.of(List.of("reviewed"), List.of("shared", "reviewed", "prep"),
                List.of("reviewed", "reviewed"), List.of("shared", "other"))) {
            data.setCoveredGoalIds(coverage);
            assertThat(offered()).isFalse();
        }
        data.setCoveredGoalIds(List.of("shared", "reviewed"));
        for (var required : List.of(List.of("reviewed", "foreign"),
                List.of("reviewed", "prep"), List.of("reviewed", "older"), List.of("reviewed", "reviewed"))) {
            exam.setRequires(required);
            assertThat(offered()).isFalse();
        }
        exam.setRequires(List.of("reviewed", "elsewhere"));
        assertThat(offered()).as("a goal of another block that belongs to the course").isTrue();
        // The tag of the course alone is not enough: a goal of both courses can be taught in the other one only.
        for (String untaught : List.of("tagged", "listed")) {
            exam.setRequires(List.of("reviewed", untaught));
            assertThat(offered()).as(untaught).isFalse();
        }
    }

    @Test
    void theLastRegularEntryMustBeAReleasedExam() {
        data.setReviewStatus("draft");
        assertThat(offered()).isFalse();
        data.setReviewStatus("released");
        entries.addFirst(entry("shared"));
        assertThat(offered()).isFalse();
        entries.removeFirst();
        entries.addFirst(entries.removeLast());
        assertThat(offered()).isFalse();
        entries.removeFirst();
        entries.add(Map.of("kind", "goalEntry", "goalId", "closing", "projectionRole", "prerequisiteOnly"));
        assertThat(offered()).isFalse();
    }
}
