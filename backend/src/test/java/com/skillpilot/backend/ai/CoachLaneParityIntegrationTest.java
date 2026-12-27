package com.skillpilot.backend.ai;

import static com.skillpilot.backend.service.srs.CardReleaseFixtures.letTheNextDayCome;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.fasterxml.jackson.databind.node.TextNode;
import com.skillpilot.backend.connectors.gemini.v1.mcp.GeminiV1CoachContextProjector;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.openai.mcp.de.OpenAiDeCoachContextProjector;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import com.skillpilot.backend.service.LearnerService;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

/**
 * The ChatGPT and Gemini lanes publish the same contexts as before the AutoPilot choice of the Claude coach
 * (4 December 2026): their contexts for a fixed set of learners on the nested test course equal the contexts recorded
 * on main before the change ({@code cc5c3c5463}), in the review of 4 December 2026. The learners are the states the
 * review names: AutoPilot on with nothing passed, a closing goal next with due cards, a stale active goal, a default
 * focus without stored rows and the same boundary with AutoPilot off.
 *
 * <p>One recorded value moved with the rule that a regular target no exam and no deck covers must be passed itself
 * (Product Owner, 3 December 2026): in the coach state of the learner with nothing passed, the level completion counts
 * the refresher goal, which nothing of the course covers, as pending instead of waived ({@code no_remaining_demand}).
 * The ChatGPT and Gemini contexts of all five learners are unchanged from the recording on main.</p>
 *
 * <p>A second recorded value moved on 9 December 2026: every ChatGPT context carries one more policy, the rule that
 * a formula used in a spoken conversation also stands in the chat ({@code FormulaDisplayGuidance}, Product Owner,
 * 9 December 2026). Nothing else of the five ChatGPT contexts changed, and the Gemini contexts are unchanged.</p>
 *
 * <p>The orientation wording of 9 December 2026 ({@code OrientationPurposeGuidance}, Product Owner, 9 December 2026)
 * moved no recorded value: none of the five learners has an orientation goal active, so all five ChatGPT contexts are
 * in selection mode and carry neither the orientation policies nor the orientation instruction. Recorded anew that
 * day, the file was byte-identical; the Gemini contexts and the coach states are unchanged.</p>
 *
 * <p>Excluded from the comparison: calendar dates (the plan status names today's date and week), which the
 * normalization replaces, and the build-stamped visualization URL of the OpenAI lane ({@code ?v=<build>}): the
 * projector is built here without a server build, as the recording was. To record anew, run with
 * {@code SKILLPILOT_LANE_PARITY_RECORD=<file>} and copy the file to the resource.</p>
 */
@SpringBootTest(properties = {
        "skillpilot.landscapes.directory=src/test/resources/nested-unit-course",
        "spring.datasource.url=jdbc:h2:mem:coach-lane-parity;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
class CoachLaneParityIntegrationTest {
    static final String RESOURCE = "/coach-lane-parity/nested-unit-course.json";
    private static final String COURSE = "e72074bb-cec2-5ed8-9db9-db676079d797";
    private static final String PART = "5db289b1-b17f-5720-b7a6-b41760901c7f";
    private static final String REFRESHER_OPENING = "6e8a0323-91af-5509-93e4-f417b6b42bf9";
    private static final String REFRESHER_GOAL = "34100ff5-15b7-5bf8-b06d-42a0b7e22b30";
    private static final String PART_OPENING = "f571ff7b-149d-57a2-a15f-541f8efa0c66";
    private static final String A_OPENING = "e51b8543-4ffd-5466-abdb-eccba01c1f43";
    private static final String A_GOAL = "62ccf89f-9d92-5c3d-82fe-b01c2de878d0";
    private static final String B_OPENING = "02208b54-22f7-5ad3-850c-55b4f23b52f4";
    private static final String B_GOAL = "259c61a5-3854-5f5e-99e0-14c1a9c3ed89";
    private static final String INTEGRATING_GOAL = "d2cd9f0a-37d1-5feb-965a-5c9c5c4fd0f4";
    private static final List<String> PART_BOUNDARY = List.of(REFRESHER_OPENING, REFRESHER_GOAL, PART_OPENING,
            A_OPENING, A_GOAL, B_OPENING, B_GOAL, INTEGRATING_GOAL);

    /** A learner of the fixed set: AutoPilot, stored focus (or none), passed goals and a stored active goal. */
    record Fixture(String id, boolean autoPilot, String focus, List<String> passed, String storedActiveGoal) { }

    static List<Fixture> fixtures() {
        return List.of(
                new Fixture("lane-parity-fresh", true, null, List.of(), null),
                new Fixture("lane-parity-part-boundary", true, PART, PART_BOUNDARY, null),
                new Fixture("lane-parity-stale-active", true, PART, PART_BOUNDARY, REFRESHER_GOAL),
                new Fixture("lane-parity-default-focus", true, null,
                        List.of(REFRESHER_OPENING, REFRESHER_GOAL, PART_OPENING, B_OPENING, B_GOAL), null),
                new Fixture("lane-parity-autopilot-off", false, PART, PART_BOUNDARY, null));
    }

    @Autowired LearnerRepository learners;
    @Autowired MasteryRepository masteries;
    @Autowired LearnerService learnerService;
    @Autowired CoachStateProjection coachStateProjection;
    @Autowired CoachToolFacade coachToolFacade;
    @Autowired ObjectMapper mapper;
    @Autowired JdbcTemplate jdbc;

    @Test
    void theChatGptAndGeminiContextsEqualTheContextsRecordedOnMain() throws Exception {
        ObjectNode current = JsonNodeFactory.instance.objectNode();
        for (Fixture fixture : fixtures()) {
            create(fixture);
            // Read back from text, as the recording is, so number node types (int or long) do not differ.
            current.set(fixture.id(), mapper.readTree(mapper.writeValueAsString(lanes(fixture.id()))));
        }
        String record = System.getenv("SKILLPILOT_LANE_PARITY_RECORD");
        if (record != null && !record.isBlank()) {
            Files.writeString(Path.of(record), mapper.copy().enable(SerializationFeature.INDENT_OUTPUT)
                    .enable(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS).writeValueAsString(current) + "\n");
            return;
        }
        JsonNode recorded;
        try (InputStream in = getClass().getResourceAsStream(RESOURCE)) {
            assertThat(in).as("recorded contexts %s", RESOURCE).isNotNull();
            recorded = mapper.readTree(in);
        }
        List<String> recordedIds = new java.util.ArrayList<>();
        recorded.fieldNames().forEachRemaining(recordedIds::add);
        assertThat(fixtures().stream().map(Fixture::id).toList()).containsExactlyInAnyOrderElementsOf(recordedIds);
        for (Fixture fixture : fixtures()) {
            for (String lane : List.of("gemini", "chatgpt", "coachState")) {
                assertThat(current.path(fixture.id()).path(lane))
                        .as("%s context of %s", lane, fixture.id())
                        .isEqualTo(recorded.path(fixture.id()).path(lane));
            }
        }
    }

    /** The Gemini context, the ChatGPT projection of the coach state, and the coach state as JSON. */
    private ObjectNode lanes(String learnerId) {
        long version = learners.findById(learnerId).orElseThrow().getCoachStateRevision();
        GeminiV1CoachContextProjector gemini = new GeminiV1CoachContextProjector(coachStateProjection, coachToolFacade,
                "https://skillpilot.com");
        OpenAiDeCoachContextProjector openAi = new OpenAiDeCoachContextProjector(coachStateProjection,
                "https://skillpilot.com");
        ObjectNode lanes = JsonNodeFactory.instance.objectNode();
        lanes.set("gemini", normalized(mapper.valueToTree(gemini.projectContext(learnerId, version, "en"))));
        var state = coachToolFacade.getLearnerState(learnerId);
        lanes.set("chatgpt", normalized(mapper.valueToTree(
                openAi.project(state, coachToolFacade.getPersonalizationPlan(learnerId), true, "en"))));
        lanes.set("coachState", normalized(mapper.valueToTree(state)));
        return lanes;
    }

    private void create(Fixture fixture) throws Exception {
        Learner learner = new Learner();
        learner.setSkillpilotId(fixture.id());
        learner.setSelectedCurriculum(COURSE);
        learner.setAutoPilot(fixture.autoPilot());
        learner.setStrictMode(true);
        learner.setLearningStrategy("SEQUENTIAL");
        learner.setPersonalCurriculum(mapper.writeValueAsString(Map.of(
                COURSE, Map.of("selected", true, "filterId", "all-test"),
                "__skillpilotPersonalizationFlow", Map.of("rootLandscapeId", COURSE,
                        "completedOptionIds", List.of(), "migrationCompleted", true))));
        learner = learners.saveAndFlush(learner);
        if (fixture.focus() != null) learnerService.setPlannedGoals(fixture.id(), Set.of(fixture.focus()));
        Learner saved = learner;
        masteries.saveAllAndFlush(fixture.passed().stream().map(goal -> new Mastery(saved, goal, 1.0)).toList());
        letTheNextDayCome(jdbc, fixture.id());
        if (fixture.storedActiveGoal() != null) {
            Learner stale = learners.findById(fixture.id()).orElseThrow();
            stale.setActiveGoalId(fixture.storedActiveGoal());
            learners.saveAndFlush(stale);
        }
    }

    /** Calendar dates replaced; object keys sorted, so the comparison and the file do not depend on map order. */
    static JsonNode normalized(JsonNode node) {
        if (node == null || node.isNull() || node.isMissingNode()) return node;
        if (node.isObject()) {
            TreeMap<String, JsonNode> sorted = new TreeMap<>();
            Iterator<Map.Entry<String, JsonNode>> fields = node.fields();
            while (fields.hasNext()) {
                var field = fields.next();
                sorted.put(field.getKey(), normalized(field.getValue()));
            }
            ObjectNode result = JsonNodeFactory.instance.objectNode();
            sorted.forEach(result::set);
            return result;
        }
        if (node.isArray()) {
            ArrayNode result = JsonNodeFactory.instance.arrayNode();
            node.forEach(item -> result.add(normalized(item)));
            return result;
        }
        if (node.isTextual()) {
            return new TextNode(node.asText()
                    .replaceAll("\\d{4}-\\d{2}-\\d{2}T[0-9:.]+Z?", "<instant>")
                    .replaceAll("\\d{4}-\\d{2}-\\d{2}", "<date>"));
        }
        return node;
    }
}
