package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.api.SessionLanguage;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1Contract;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestFixtures;
import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import com.skillpilot.backend.connectors.claude.v1.session.ClaudeV1LearningSessionRepository;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.LearningState;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.service.LearnerService;
import io.modelcontextprotocol.common.McpTransportContext;
import io.modelcontextprotocol.spec.McpSchema;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

/**
 * Real canonical data: the coach gets the authored text of the session language (Product Owner,
 * 30 November 2026). An English session of a Mathematics or Physics learner reads the authored
 * English goal text, task and solution, a German session the German main fields, a missing English
 * text falls back to the main field, and the English-authored Linear Algebra course reads the same
 * in both sessions. No facade, projection, repository or curriculum loader is mocked.
 */
@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED,
        "spring.datasource.url=jdbc:h2:mem:claude-v1-session-language-integration;"
                + "DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE"
})
class ClaudeV1SessionLanguageIntegrationTest {

    private static final String ROOT_ID = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
    private static final String MATH_ID = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
    private static final String PHYSICS_ID = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
    /** "Eine orthogonale Ansicht eines Quaders oder Würfels zeichnen", authored in both languages. */
    private static final String MATH_GOAL_ID = "bce2c2cb-5594-5c19-8ae7-bd8c5e1ada82";
    /** "Pfeile für gerichtete Größen lesen und zeichnen", authored in both languages. */
    private static final String PHYSICS_GOAL_ID = "b77a7e93-22f9-5722-a4cc-f18a149ab030";
    /** Quadratic equations: a released exam with an English task and solution. */
    private static final String BILINGUAL_EXAM_ID = "6224d04c-bc07-4b60-b4c2-a1c7223adc9f";
    /** The cuboid exam: an English title, but its task and solution exist only in German. */
    private static final String GERMAN_TASK_EXAM_ID = "c34c6132-f85d-59be-8b95-032ddfc0d0de";
    private static final String LINEAR_ALGEBRA_ID = "3bdc6a37-9468-50ab-aee4-0a6180db477b";
    private static final String LINEAR_ALGEBRA_EXAM_ID = "4062b43d-e81f-570b-bb2d-cc4268237d25";

    @Autowired private ClaudeV1McpContractAdapter contractAdapter;
    @Autowired private LearnerService learnerService;
    @Autowired private LearnerRepository learnerRepository;
    @Autowired private ClaudeV1LearningSessionRepository sessionRepository;
    @Autowired private LandscapeService landscapeService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private CoachStateProjection stateProjection;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void aMathematicsGoalReadsInTheSessionLanguage() throws Exception {
        LearningGoal goal = landscapeService.getGoalDefinition(MATH_GOAL_ID);
        String learner = learner(MATH_ID, "GK", MATH_GOAL_ID);

        Map<String, Object> german = activeGoal(session(learner, "de"));
        assertThat(german).containsEntry("title", goal.getTitle());
        assertThat(german.get("description").toString()).startsWith("Die lernende Person kann");

        Map<String, Object> english = activeGoal(session(learner, "en"));
        assertThat(english).containsEntry("title", goal.getTitleEn())
                .containsEntry("title", "Draw an orthographic view of a cuboid or cube");
        assertThat(english.get("description").toString()).startsWith("The learner can");
    }

    @Test
    void aPhysicsGoalReadsInTheSessionLanguage() throws Exception {
        String learner = learner(PHYSICS_ID, "GK", PHYSICS_GOAL_ID);

        assertThat(activeGoal(session(learner, "de")))
                .containsEntry("title", "Pfeile für gerichtete Größen lesen und zeichnen");
        Map<String, Object> english = activeGoal(session(learner, "en"));
        assertThat(english).containsEntry("title", "Read and draw arrows for directed quantities");
        assertThat(english.get("description").toString()).startsWith("In a plane sketch, the learner can");
    }

    @Test
    void anExamGivesTheTaskSolutionAndRubricOfTheSessionLanguage() throws Exception {
        String learner = learner(MATH_ID, "GK", BILINGUAL_EXAM_ID);

        String german = session(learner, "de");
        Map<String, Object> germanTask = examData(activeGoal(german));
        assertThat(germanTask.get("task").toString()).startsWith("Löse die vier gegebenen Gleichungen");
        assertThat(germanTask).doesNotContainKeys("taskDe", "taskEn");
        Map<String, Object> germanEvaluation = call(german, ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION,
                Map.of("goalId", BILINGUAL_EXAM_ID));
        assertThat(germanEvaluation).doesNotContainKey("solutionContentEn");
        String germanSolution = germanEvaluation.get("solutionContent").toString();

        String english = session(learner, "en");
        Map<String, Object> englishTask = examData(activeGoal(english));
        assertThat(englishTask.get("task").toString()).startsWith("Solve the four given equations");
        assertThat(englishTask).doesNotContainKeys("taskDe", "taskEn");
        Map<String, Object> englishEvaluation = call(english, ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION,
                Map.of("goalId", BILINGUAL_EXAM_ID, "language", "en"));
        assertThat(englishEvaluation).doesNotContainKey("solutionContentEn");
        assertThat(englishEvaluation.get("solutionContent").toString())
                .startsWith("1.").contains("so x = 2 or x = 3").isNotEqualTo(germanSolution);
        // No rubric step of this exam has English text yet: each step falls back to its main text.
        assertThat(steps(englishEvaluation)).isEqualTo(steps(germanEvaluation));
        assertThat(objectMapper.writeValueAsString(englishEvaluation)).doesNotContain("descriptionEn");
    }

    @Test
    void anEnglishSessionFallsBackToTheGermanTaskWhereNoEnglishTaskIsAuthored() throws Exception {
        String learner = learner(MATH_ID, "GK", GERMAN_TASK_EXAM_ID);

        Map<String, Object> english = activeGoal(session(learner, "en"));
        assertThat(english).containsEntry("title", "Draw and connect representations of a cuboid");
        assertThat(examData(english).get("task").toString()).contains("Ein Quader", "Schrägbild");
        Map<String, Object> evaluation = call(session(learner, "en"), ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION,
                Map.of("goalId", GERMAN_TASK_EXAM_ID, "language", "en"));
        assertThat(evaluation.get("solutionContent").toString()).contains("Das Netz besteht");
    }

    @Test
    void theLinearAlgebraCourseGivesEachSessionTheAuthoredTextOfItsLanguage() throws Exception {
        // Compared with the live course: German-first since 1 December 2026 (locale de-DE), German in the
        // main fields and English in the *En fields. The fixed English-only fallback is
        // CoachSessionLanguageTest.anEnglishAuthoredCourseReadsTheSameInBothSessions.
        LearningGoal exam = landscapeService.getGoalDefinition(LINEAR_ALGEBRA_EXAM_ID);
        assertThat(landscapeService.getById(LINEAR_ALGEBRA_ID).getLocale()).isEqualTo("de-DE");
        assertThat(exam.getTitleEn()).isNotBlank().isNotEqualTo(exam.getTitle());
        assertThat(exam.getExamData().getTaskContentEn()).isNotBlank()
                .isNotEqualTo(exam.getExamData().getTaskContent());
        String learner = linearAlgebraLearner(LINEAR_ALGEBRA_EXAM_ID);

        for (String language : List.of("de", "en")) {
            String session = session(learner, language);
            Map<String, Object> active = activeGoal(session);
            assertThat(active.get("title")).as(language).isEqualTo(stateProjection.projectReleasedEvaluationContent(
                    SessionLanguage.authoredText(language, exam.getTitle(), exam.getTitleEn())));
            assertThat(plain(examData(active).get("task").toString())).as(language).isEqualTo(plain(
                    SessionLanguage.authoredText(language, exam.getExamData().getTaskContent(),
                            exam.getExamData().getTaskContentEn())));

            Map<String, Object> evaluation = call(session, ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION,
                    Map.of("goalId", LINEAR_ALGEBRA_EXAM_ID));
            assertThat(evaluation.get("solutionContent")).as(language).isEqualTo(
                    stateProjection.projectReleasedEvaluationContent(SessionLanguage.authoredText(language,
                            exam.getExamData().getSolutionContent(), exam.getExamData().getSolutionContentEn())));
            List<?> steps = steps(evaluation);
            for (int index = 0; index < steps.size(); index++) {
                var step = exam.getExamData().getScoring().getSteps().get(index);
                assertThat(((Map<?, ?>) steps.get(index)).get("description")).as(language)
                        .isEqualTo(SessionLanguage.authoredText(language, step.getDescription(), step.descriptionEn()));
            }
        }
    }

    @Test
    void anOmittedLanguageArgumentFollowsTheSessionLanguage() throws Exception {
        String learner = learner(MATH_ID, "GK", BILINGUAL_EXAM_ID);

        Map<String, Object> english = call(session(learner, "en"), ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION,
                Map.of("goalId", BILINGUAL_EXAM_ID));
        assertThat(english.get("instruction").toString()).contains("whole submission");
        assertThat(english.get("solutionContent").toString()).startsWith("1.").contains("so x = 2 or x = 3");
        Map<String, Object> german = call(session(learner, "de"), ClaudeV1Contract.TOOL_GET_EXAM_EVALUATION,
                Map.of("goalId", BILINGUAL_EXAM_ID));
        assertThat(german.get("instruction").toString()).contains("gesamten Abgabe");
    }

    @Test
    @SuppressWarnings("unchecked")
    void viewStructureLabelsOfTheNavigationReadInTheSessionLanguage() throws Exception {
        // Hesse Physics: the composition view carries labelEn for its structures ("Uniform motion").
        Map<String, String> englishByLabel = new java.util.HashMap<>();
        try (var views = java.nio.file.Files.list(java.nio.file.Path.of(
                "../curricula/DE/Gymnasium/composition-views/physik"))) {
            for (var path : views.filter(file -> file.getFileName().toString().startsWith("de-he-")).toList()) {
                collectLabels(objectMapper.readTree(path.toFile()), englishByLabel);
            }
        }
        String learner = learnerIn("DE-HE", "SekII", PHYSICS_ID, "GK", PHYSICS_GOAL_ID);

        List<Map<String, Object>> german = (List<Map<String, Object>>) call(session(learner, "de"),
                ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()).get("navigationOptions");
        List<Map<String, Object>> english = (List<Map<String, Object>>) call(session(learner, "en"),
                ClaudeV1Contract.TOOL_GET_NAVIGATION_OPTIONS, Map.of()).get("navigationOptions");
        assertThat(english).hasSameSizeAs(german);
        int labelled = 0;
        for (int index = 0; index < german.size(); index++) {
            String label = german.get(index).get("title").toString();
            if (!englishByLabel.containsKey(label)) continue;
            labelled++;
            assertThat(english.get(index)).containsEntry("id", german.get(index).get("id"))
                    .containsEntry("title", englishByLabel.get(label));
        }
        assertThat(labelled).as("navigation options with a view label: %s", german).isPositive();
    }

    private static void collectLabels(com.fasterxml.jackson.databind.JsonNode node, Map<String, String> target) {
        if (node.isObject()) {
            if (node.path("label").isTextual() && node.path("labelEn").isTextual()) {
                target.putIfAbsent(node.path("label").asText(), node.path("labelEn").asText());
            }
            node.forEach(child -> collectLabels(child, target));
        } else if (node.isArray()) {
            node.forEach(child -> collectLabels(child, target));
        }
    }

    /** A task as text, without images, formula delimiters and line layout. */
    private static String plain(String text) {
        return text.replaceAll("(?m)^IMAGE_PATH: .*$", "").replaceAll("!\\[[^\\]]*\\]\\([^)]+\\)", "")
                .replaceAll("\\\\[()\\[\\]]|\\$", "").replaceAll("\\s+", " ").trim();
    }

    private String learner(String subjectId, String filterId, String activeGoalId) {
        return learnerIn("DE-BW", "SekI", subjectId, filterId, activeGoalId);
    }

    private String learnerIn(String land, String stage, String subjectId, String filterId, String activeGoalId) {
        var bound = ClaudeV1TestFixtures.createBoundLearner(learnerRepository, sessionRepository, 0L);
        Learner learner = learnerRepository.findById(bound.learnerId()).orElseThrow();
        learner.setSelectedCurriculum(ROOT_ID);
        learner.setPersonalCurriculum("""
                {
                  "%s": {"selected": true, "filterId": "%s", "durationModel": "G9", "stage": "%s"},
                  "%s": {"selected": true, "filterId": "%s"},
                  "__skillpilotPersonalizationFlow": {
                    "rootLandscapeId": "%s", "completedOptionIds": [], "migrationCompleted": true
                  }
                }
                """.formatted(ROOT_ID, land, stage, subjectId, filterId, ROOT_ID));
        return activate(learner, activeGoalId);
    }

    private String linearAlgebraLearner(String activeGoalId) {
        var bound = ClaudeV1TestFixtures.createBoundLearner(learnerRepository, sessionRepository, 0L);
        Learner learner = learnerRepository.findById(bound.learnerId()).orElseThrow();
        learner.setSelectedCurriculum(LINEAR_ALGEBRA_ID);
        return activate(learner, activeGoalId);
    }

    private String activate(Learner learner, String activeGoalId) {
        learner.setAutoPilot(false);
        learnerRepository.saveAndFlush(learner);
        learnerService.setPlannedGoals(learner.getSkillpilotId(), Set.of(activeGoalId));
        learner = learnerRepository.findById(learner.getSkillpilotId()).orElseThrow();
        learner.setActiveGoalId(activeGoalId);
        learner.setLearningState(LearningState.TEACHING);
        learnerRepository.saveAndFlush(learner);
        return learner.getSkillpilotId();
    }

    /** A fresh session of the learner in the given language, authorized for reading. */
    private String session(String learnerId, String language) {
        long revision = learnerRepository.findById(learnerId).orElseThrow().getCoachStateRevision();
        String session = ClaudeV1TestFixtures.bindSession(sessionRepository, learnerId, revision, language);
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                session, "unused", List.of(new SimpleGrantedAuthority("SCOPE_" + ClaudeV1Contract.SCOPE_READ))));
        return session;
    }

    private Map<String, Object> activeGoal(String session) throws Exception {
        Map<String, Object> context = call(session, ClaudeV1Contract.TOOL_GET_COACH_CONTEXT, Map.of());
        return nestedMap(context, "activeGoal");
    }

    private Map<String, Object> examData(Map<String, Object> goal) {
        return nestedMap(goal, "examData");
    }

    private List<?> steps(Map<String, Object> evaluation) {
        return (List<?>) nestedMap(evaluation, "scoring").get("steps");
    }

    private Map<String, Object> call(String sessionId, String tool, Map<String, Object> arguments) throws Exception {
        Map<String, Object> request = new LinkedHashMap<>(arguments);
        request.put("learningSessionId", sessionId);
        var specification = contractAdapter.toolSpecifications().stream()
                .filter(candidate -> tool.equals(candidate.tool().name())).findFirst().orElseThrow();
        McpSchema.CallToolResult result = specification.callHandler().apply(McpTransportContext.EMPTY,
                new McpSchema.CallToolRequest(tool, request));
        assertThat(result.isError()).as("%s: %s", tool, result.content()).isFalse();
        return objectMapper.readValue(((McpSchema.TextContent) result.content().getFirst()).text(),
                new TypeReference<>() {});
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> nestedMap(Map<String, Object> parent, String key) {
        assertThat(parent.get(key)).as(key).isInstanceOf(Map.class);
        return (Map<String, Object>) parent.get(key);
    }
}
