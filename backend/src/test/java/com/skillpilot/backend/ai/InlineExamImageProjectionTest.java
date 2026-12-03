package com.skillpilot.backend.ai;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.LearnerGoals;
import com.skillpilot.backend.api.MasteryUpdateResponse;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.connectors.claude.v1.mcp.ClaudeV1CoachContextProjector;
import com.skillpilot.backend.connectors.gemini.v1.mcp.GeminiV1CoachContextProjector;
import com.skillpilot.backend.landscape.ExamData;
import com.skillpilot.backend.landscape.LandscapeSummary;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;

/** Native connector output, not just the generic AI projection or a raw goal formatter. */
class InlineExamImageProjectionTest {
    private static final String BASE = "https://skillpilot.com";
    private static final String BRIDGE = "68a262fc-43f4-5d23-af30-853870bfd45b";
    private static final String OTHER_FRAME = "bc60e300-96be-599a-89b6-8fcca380803d";
    private static final Set<String> FRAMES = Set.of(BRIDGE, OTHER_FRAME);
    private static final Pattern IMAGE = Pattern.compile("!\\[([^\\]\\r\\n]*)]\\(([^\\r\\n)]*)\\)");

    private final ObjectMapper mapper = new ObjectMapper();
    private final CoachStateProjection projection = new CoachStateProjection(BASE);
    private final CoachToolFacade facade = mock(CoachToolFacade.class);
    private final ClaudeV1CoachContextProjector claude = new ClaudeV1CoachContextProjector(projection, facade, BASE);
    private final GeminiV1CoachContextProjector gemini = new GeminiV1CoachContextProjector(projection, facade, BASE);

    @Test
    void bothPicturesRemainBetweenTheirOriginalSubpartsInBothLanguages() throws Exception {
        checkReal("22842d80-de9d-5dad-9819-6ae6e9ca61be", 2);
    }

    @Test
    void threeRealPolynomialGraphsRemainInOrderInBothLanguages() throws Exception {
        checkReal("3e0017bd-f305-5d25-91fd-62b772c3e757", 3);
    }

    @Test
    void missingAuthoredEnglishUsesGermanWithoutLosingItsSecondPicture() throws Exception {
        FrontierGoal goal = real("632a3837-7381-5701-9cfa-4ae15ccae8ba");
        assertNull(goal.examData().getTaskContentEn());
        assertEquals(2, imageCount(goal.examData().getTaskContent()));
        assertTask(goal, "en");
    }

    @Test
    void bothHistoricalExamFramesAreUnchanged() throws Exception {
        // The first historical exam is no longer in the canonical catalog; exercise
        // its actual reserved ID with the same released fixture.
        for (FrontierGoal goal : List.of(real(BRIDGE), fixture(OTHER_FRAME, "released"))) {
            for (String language : List.of("de", "en")) {
                var raw = state(goal);
                when(facade.getLearnerState("learner")).thenReturn(raw);
                var legacy = projection.project(raw, language).activeGoal().examData().getTaskContent();
                assertTrue(legacy.startsWith("IMAGE_PATH: /ai-assets/"));
                assertTrue(legacy.contains("Prüfungsmodus – Mathematik LK (Analysis)"));
                assertEquals(legacy, task(claude.projectContext("learner", 1, language), "task"));
                var legacyBoth = projection.project(raw).activeGoal().examData();
                assertEquals(legacyBoth.getTaskContent(), task(gemini.projectContext("learner", 1, language), "taskDe"));
                assertEquals(legacyBoth.getTaskContentEn(), task(gemini.projectContext("learner", 1, language), "taskEn"));
            }
        }
    }

    @Test
    void masterySuccessorHasExactlyTheSameInlineExamAsTheNextFreshContext() throws Exception {
        FrontierGoal goal = real("3e0017bd-f305-5d25-91fd-62b772c3e757");
        var raw = state(goal);
        when(facade.getLearnerState("learner")).thenReturn(raw);
        var update = new MasteryUpdateResponse(true, "previous-goal", 1.0, raw.frontier(),
                raw.nextAllowedActions(), raw.learningState(), goal, raw.stateMachine(), raw.goals());
        for (String language : List.of("de", "en")) {
            var c = successor(claude, update, language);
            var g = successor(gemini, update, language);
            assertEquals(claude.projectContext("learner", 2, language).get("activeGoal"), c.get("activeGoal"));
            assertEquals(gemini.projectContext("learner", 2, language).get("activeGoal"), g.get("activeGoal"));
            assertEquals(projection.projectReleasedEvaluationContent(authored(goal, language)), task(c, "task"));
            assertEquals(projection.projectReleasedEvaluationContent(authored(goal, language)),
                    task(g, "en".equals(language) ? "taskEn" : "taskDe"));
        }
    }

    // The connectors' successor methods are package-private in separate packages.
    // Invoke the actual methods rather than approximating with the generic state projection.
    @SuppressWarnings("unchecked")
    private static Map<String, Object> successor(Object connector, MasteryUpdateResponse update, String language)
            throws Exception {
        var method = connector.getClass().getDeclaredMethod("projectMasteryContext",
                String.class, long.class, String.class, LandscapeSummary.class, MasteryUpdateResponse.class);
        method.setAccessible(true);
        return (Map<String, Object>) method.invoke(connector, "learner", 2L, language, null, update);
    }

    @Test
    void unreleasedTasksAndProtectedScoringRemainHidden() throws Exception {
        assertUnreleased(fixture("not-released", "draft"), "de");
        assertUnreleased(fixture("not-released", "draft"), "en");
        assertTask(fixture("released", "released"), "de");
        assertTask(fixture("released", "released"), "en");
    }

    @Test
    void everyEligibleCatalogImageSurvivesInItsOwnLanguageAndPosition() throws Exception {
        int seenFiles = 0;
        int seenPictures = 0;
        int releasedPictures = 0;
        int framedPictures = 0;
        List<String> failures = new ArrayList<>();
        try (var files = Files.list(canonical())) {
            for (Path file : files.filter(p -> p.getFileName().toString().endsWith(".json")).sorted().toList()) {
                seenFiles++;
                for (JsonNode raw : mapper.readTree(file.toFile()).path("goals")) {
                    if (!raw.hasNonNull("examData")) {
                        continue;
                    }
                    FrontierGoal goal = fromJson(raw);
                    for (String language : List.of("de", "en")) {
                        String authored = authored(goal, language);
                        int count = imageCount(authored);
                        if (count == 0) {
                            continue;
                        }
                        seenPictures += count;
                        if (!projection.isExamReadyForHardCheck(goal)) {
                            assertUnreleased(goal, language);
                            continue;
                        }
                        releasedPictures += count;
                        if (FRAMES.contains(goal.id())) {
                            // Historic single-image frame format is a compatibility exception.
                            framedPictures += count;
                            continue;
                        }
                        try {
                            assertTask(goal, language);
                        } catch (AssertionError e) {
                            failures.add(file.getFileName() + ":" + goal.id() + ":" + language + " " + e.getMessage());
                        }
                    }
                }
            }
        }
        assertTrue(seenFiles > 0, "No canonical Gymnasium catalogs were read");
        assertTrue(seenPictures > 0 && releasedPictures > framedPictures, "Non-empty released image scan");
        System.out.printf("Canonical inline images (DE and EN sessions incl fallback): %d eligible / %d total, %d framed%n",
                releasedPictures, seenPictures, framedPictures);
        assertTrue(failures.isEmpty(), () -> String.join("\n", failures));
    }

    private void assertUnreleased(FrontierGoal goal, String language) {
        when(facade.getLearnerState("learner")).thenReturn(state(goal));
        for (Map<String, Object> context : List.of(claude.projectContext("learner", 1, language),
                gemini.projectContext("learner", 1, language))) {
            assertFalse(((Map<?, ?>) context.get("activeGoal")).containsKey("examData"), goal.id());
        }
    }

    private void checkReal(String id, int count) throws Exception {
        FrontierGoal goal = real(id);
        assertNotNull(goal.examData().getTaskContentEn());
        for (String language : List.of("de", "en")) {
            assertEquals(count, imageCount(authored(goal, language)));
            assertTask(goal, language);
        }
    }

    private void assertTask(FrontierGoal goal, String language) {
        assertTrue(projection.isExamReadyForHardCheck(goal), goal.id());
        when(facade.getLearnerState("learner")).thenReturn(state(goal));
        Map<String, Object> c = claude.projectContext("learner", 1, language);
        Map<String, Object> g = gemini.projectContext("learner", 1, language);
        String expected = projection.projectReleasedEvaluationContent(authored(goal, language));
        String cTask = task(c, "task");
        String gTask = task(g, "en".equals(language) && hasEnglish(goal) ? "taskEn" : "taskDe");
        assertAll(goal.id() + " " + language,
                () -> assertEquals(expected, cTask, "Claude: complete task with exact image/subpart ordering"),
                () -> assertEquals(expected, gTask, "Gemini: complete task with exact image/subpart ordering"),
                () -> assertProtected(c, goal),
                () -> assertProtected(g, goal));
    }

    private static void assertProtected(Map<String, Object> context, FrontierGoal goal) {
        Map<?, ?> exam = (Map<?, ?>) ((Map<?, ?>) context.get("activeGoal")).get("examData");
        assertEquals(goal.examData().getScoring().getMaxPoints(), exam.get("maxPoints"));
        for (String protectedField : List.of("solutionContent", "solutionContentEn", "passingPoints", "scoring", "steps")) {
            assertFalse(exam.containsKey(protectedField), protectedField);
        }
        assertFalse(exam.toString().contains("PRIVATE SOLUTION"));
        assertFalse(exam.toString().contains("PRIVATE RUBRIC"));
    }

    private static String task(Map<String, Object> context, String key) {
        return (String) ((Map<?, ?>) ((Map<?, ?>) context.get("activeGoal")).get("examData")).get(key);
    }

    private static int imageCount(String text) {
        return text == null ? 0 : Math.toIntExact(IMAGE.matcher(text).results().count());
    }

    private static boolean hasEnglish(FrontierGoal goal) {
        String en = goal.examData().getTaskContentEn();
        return en != null && !en.isBlank();
    }

    private static String authored(FrontierGoal goal, String language) {
        return "en".equals(language) && hasEnglish(goal) ? goal.examData().getTaskContentEn() : goal.examData().getTaskContent();
    }

    private static UnifiedLearnerStateResponse state(FrontierGoal goal) {
        return new UnifiedLearnerStateResponse(null, null, List.of(goal),
                new LearnerGoals(List.of(goal), 1, 1, null, null, false),
                List.of("setMastery"), List.of(), Set.of(), "TEACHING", goal, null);
    }

    private static Path canonical() {
        for (Path p = Path.of("").toAbsolutePath(); p != null; p = p.getParent()) {
            Path candidate = p.resolve("curricula/DE/Gymnasium/canonical");
            if (Files.isDirectory(candidate)) return candidate;
        }
        throw new IllegalStateException("Cannot locate canonical catalogs");
    }

    private FrontierGoal real(String id) throws Exception {
        Path math = canonical().resolve("DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json");
        for (JsonNode raw : mapper.readTree(math.toFile()).path("goals")) {
            if (id.equals(raw.path("id").asText())) return fromJson(raw);
        }
        throw new AssertionError("Missing canonical fixture " + id);
    }

    private FrontierGoal fromJson(JsonNode raw) throws Exception {
        return frontier(raw.path("id").asText(), raw.path("title").asText(),
                mapper.treeToValue(raw.path("examData"), ExamData.class));
    }

    private static FrontierGoal fixture(String id, String status) {
        var exam = new ExamData();
        exam.setReviewStatus(status);
        exam.setTaskContent("1. Erste Frage\n\n![Erste](/assets/assessment-materials/example/first.svg)\n\n2. Zweite Frage");
        exam.setTaskContentEn("1. First question\n\n![First](/assets/assessment-materials/example/first.svg)\n\n2. Second question");
        exam.setSolutionContent("PRIVATE SOLUTION");
        var scoring = new ExamData.Scoring();
        scoring.setMaxPoints(10);
        scoring.setPassingPoints(6);
        var step = new ExamData.Step();
        step.setPoints(10);
        step.setDescription("PRIVATE RUBRIC");
        scoring.setSteps(List.of(step));
        exam.setScoring(scoring);
        return frontier(id, "Example exam", exam);
    }

    private static FrontierGoal frontier(String id, String title, ExamData exam) {
        return new FrontierGoal(id, title, "Exam", "atomic", "exam", "exam", null,
                List.of(), List.of(), null, null, null, exam, true);
    }
}
