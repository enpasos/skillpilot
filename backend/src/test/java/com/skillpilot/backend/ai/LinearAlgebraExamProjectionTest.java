package com.skillpilot.backend.ai;

import static org.assertj.core.api.Assertions.assertThat;

import com.skillpilot.backend.SkillpilotApplication;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.landscape.SkillLandscape;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class LinearAlgebraExamProjectionTest {

    private final CoachStateProjection projection = new CoachStateProjection("https://skillpilot.test");

    @ParameterizedTest
    @ValueSource(strings = {"de", "en"})
    void allClosingTasksKeepTheirSubjectMatterAndWithholdGradingDetails(String language) throws IOException {
        var path = Path.of("curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json");
        if (!Files.isRegularFile(path)) path = Path.of("..").resolve(path);
        var mapper = new SkillpilotApplication().objectMapper();
        var catalog = mapper.readValue(path.toFile(), SkillLandscape.class);
        var exams = catalog.getGoals().stream().filter(goal -> goal.getExamData() != null).toList();
        assertThat(exams).hasSize(38);
        boolean english = language.equals("en");
        for (var goal : exams) {
            var exam = goal.getExamData();
            var title = english ? goal.getTitleEn() : goal.getTitle();
            var description = english ? goal.getDescriptionEn() : goal.getDescription();
            var task = english ? exam.getTaskContentEn() : exam.getTaskContent();
            // The two blocks on bases and the four subspaces explain what a pass proves before giving the mark.
            var subject = description.split(
                    " (?:Beim|Zum) Bestehen | Passing establishes | Die Bestehensgrenze | The pass mark | You need 8 out of 10 points ", 2)[0];
            assertThat(subject).isNotBlank();
            var summary = frontierGoal(goal, false);
            var active = frontierGoal(goal, true);
            var state = projection.project(new UnifiedLearnerStateResponse(null, null, List.of(summary),
                    null, List.of(), List.of(), Set.of(), "learning", active, null), language);

            var navigation = projection.projectNavigationGoals(List.of(active), language);
            assertThat(state.frontier()).hasSize(1);
            assertThat(navigation).hasSize(1);
            assertThat(state.frontier().getFirst().examData()).isNull();
            assertThat(navigation.getFirst().examData()).isNull();
            for (var visible : List.of(state.frontier().getFirst(), state.activeGoal(), navigation.getFirst())) {
                assertThat(visible.id()).isEqualTo(goal.getId());
                assertThat(authoredMath(visible.title())).isEqualTo(title);
                assertThat(authoredMath(visible.description())).as("%s (%s)", title, language).isEqualTo(subject);
            }
            var shown = state.activeGoal().examData();
            assertThat(authoredMath(shown.getTaskContent())).as("%s (%s)", title, language)
                    .isEqualToNormalizingWhitespace(task);
            assertThat(shown.getScoring().getMaxPoints()).isEqualTo(exam.getScoring().getMaxPoints());
            assertThat(mapper.writeValueAsString(state)).doesNotContain("Bestehensgrenze", "pass mark", "points to pass",
                    "passingPoints", "solutionContent", "\"steps\"");
        }
    }

    private static FrontierGoal frontierGoal(LearningGoal goal, boolean active) {
        return new FrontierGoal(goal.getId(), goal.getTitle(), goal.getDescription(), goal.getType(),
                goal.getNodeKind(), goal.getSemanticKind(), active ? "active" : "frontier", goal.getTags(),
                List.of(), null, null, null, active ? goal.getExamData() : null, !active)
                .withEnglishText(goal.getTitleEn(), goal.getDescriptionEn());
    }

    private static String authoredMath(String chat) {
        return chat.replace("\\(", "$").replace("\\)", "$").replace("\\[", "$$").replace("\\]", "$$");
    }
}
