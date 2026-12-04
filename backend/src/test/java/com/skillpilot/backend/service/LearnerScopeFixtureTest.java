package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.ui.CompositionViewUiController;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.AopTestUtils;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * What a learner's Cockpit asks the view lookup for and what the backend delivers, for one stored Personal Curriculum
 * (decision of 4 December 2026, by Claude under the Product Owner's standing approval after the independent review: the
 * backend's delivery is unchanged, the learner's Cockpit reads the stored Personal Curriculum as the backend does). Asserts
 * the shared fixture {@code contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json}, which
 * the Cockpit asserts through its request plan, dispatch and catalog-unit admission ({@code
 * app/scripts/testLearnerScopeFixture.ts}), on the real catalogs and views: the learner's closure (the landscapes the
 * Cockpit gets), the backend's scope for every landscape it looks a view up for, the views and catalog units of the
 * learner's projection, and the answer of the match endpoint to the query the Cockpit sends. The matrix measures every
 * Gymnasium subject, Land and stage with the stored course unset, GK, LK and GK+LK.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:learner-scope-fixture;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE;LOCK_TIMEOUT=30000",
        "spring.jpa.show-sql=false",
        "logging.level.com.skillpilot.backend=WARN"
})
@ActiveProfiles("test")
class LearnerScopeFixtureTest {
    private static final Path FIXTURE =
            Path.of("../contracts/composition-view/v1.4/examples/learner-scope/expected-learner-scopes.json");
    private static final String ROOT = "a0e13c56-c25f-4742-9272-3a1a603ee52e";

    @Autowired LearnerService learnerService;
    @Autowired CurriculaService curriculaService;
    @Autowired CompositionViewService compositionViewService;
    @Autowired LandscapeService landscapeService;
    @Autowired LearnerRepository learners;
    @Autowired ObjectMapper mapper;

    /** Every case: closure, scopes, projection and the match endpoint, each as the fixture says. */
    @Test
    void everyCaseDeliversWhatTheCockpitAsksFor() throws Exception {
        JsonNode fixture = fixture();
        CompositionViewUiController endpoint = new CompositionViewUiController(compositionViewService);
        Object service = AopTestUtils.getUltimateTargetObject(learnerService);
        List<String> failures = new ArrayList<>();
        int cases = 0;
        for (JsonNode item : fixture.path("cases")) {
            JsonNode resolved = replace(item, fixture.path("landscapes"));
            String id = resolved.path("id").asText();
            String curriculumId = resolved.path("curriculumId").asText();
            String personalCurriculum = mapper.writeValueAsString(resolved.path("personalCurriculum"));
            String learnerId = "learner-scope-" + UUID.randomUUID();
            Learner learner = new Learner();
            learner.setSkillpilotId(learnerId);
            learner.setSelectedCurriculum(curriculumId);
            learner.setPersonalCurriculum(personalCurriculum);
            learners.saveAndFlush(learner);

            JsonNode expected = resolved.path("landscapes");
            Set<String> delivered = new LinkedHashSet<>(learnerService.getLearnerLandscapeClosure(learnerId, curriculumId, "de")
                    .stream().map(SkillLandscape::getLandscapeId).toList());
            check(failures, id + ": the landscapes the Cockpit gets", delivered, fieldNames(expected));

            Object projection = ReflectionTestUtils.invokeMethod(service, "getGoalProjection", curriculumId, personalCurriculum);
            Set<String> views = new LinkedHashSet<>(ReflectionTestUtils.<Set<String>>invokeMethod(projection, "compositionViewIds"));
            Set<String> catalogUnits = new LinkedHashSet<>(ReflectionTestUtils.<Set<String>>invokeMethod(projection, "catalogUnitLandscapeIds"));
            Set<String> expectedViews = new LinkedHashSet<>();
            Set<String> expectedCatalogUnits = new LinkedHashSet<>();
            Map<String, Map<String, Object>> config = ReflectionTestUtils.invokeMethod(service, "parsePersonalCurriculumConfig", personalCurriculum);
            for (Iterator<Map.Entry<String, JsonNode>> it = expected.fields(); it.hasNext(); ) {
                var entry = it.next();
                String landscapeId = entry.getKey();
                JsonNode landscape = entry.getValue();
                landscape.path("backendViews").forEach(view -> expectedViews.add(view.asText()));
                if (landscape.path("catalogUnits").asBoolean()) expectedCatalogUnits.add(landscapeId);
                JsonNode request = landscape.path("request");
                SkillLandscape source = landscapeService.getById(landscapeId);
                boolean candidate = Boolean.TRUE.equals(ReflectionTestUtils.invokeMethod(service, "isCompositionViewCandidate",
                        curriculumId, source, config));
                if (request.isNull()) {
                    // No lookup: the backend looks up no view for it, or its scope is empty (it then finds none either).
                    Map<String, String> scope = ReflectionTestUtils.invokeMethod(service, "deriveCompositionScope", landscapeId, config);
                    check(failures, id + " " + landscapeId + ": no lookup, as the backend looks up none or has no scope",
                            !candidate || scope.isEmpty(), true);
                    continue;
                }
                Map<String, String> query = mapper.convertValue(request, new TypeReference<LinkedHashMap<String, String>>() { });
                if (candidate) {
                    Map<String, String> scope = ReflectionTestUtils.invokeMethod(service, "deriveCompositionScope", landscapeId, config);
                    Map<String, String> sent = new TreeMap<>(query);
                    sent.remove("landscapeId");
                    sent.values().removeIf(String::isEmpty);
                    check(failures, id + " " + landscapeId + ": the backend's scope is the Cockpit's query", new TreeMap<>(scope), sent);
                    check(failures, id + " " + landscapeId + ": the champion counts read the same scope",
                            new TreeMap<>(ReflectionTestUtils.<Map<String, String>>invokeMethod(curriculaService,
                                    "deriveRuntimeCompositionScope", landscapeId, personalCurriculum)), sent);
                }
                ResponseEntity<Map<String, Object>> answer = endpoint.matchCompositionView(landscapeId, query);
                String match = answer.getStatusCode().value() == 204 ? null : String.valueOf(answer.getBody().get("viewId"));
                check(failures, id + " " + landscapeId + ": the view the Cockpit's query finds", match,
                        landscape.path("match").isNull() ? null : landscape.path("match").asText());
            }
            check(failures, id + ": the views of the backend's projection", views, expectedViews);
            check(failures, id + ": the subjects delivered as their catalog with its units", catalogUnits, expectedCatalogUnits);
            cases++;
        }
        assertThat(failures).as("fixture cases").isEmpty();
        assertThat(cases).isEqualTo(fixture.path("cases").size()).isGreaterThanOrEqualTo(20);
    }

    /**
     * 960 combinations of subject, Land and stage, each with the stored course unset, GK, LK and GK+LK: the backend's scope
     * is the fixture's request (which the Cockpit asserts as its own), and the view the request finds through the match
     * endpoint is the view the backend's reader and matcher deliver. The counts are the fixture's.
     */
    @Test
    void theMatrixCountsAreTheFixturesAndTheCockpitNeverShowsAViewTheBackendDoesNotDeliver() throws Exception {
        JsonNode fixture = fixture();
        JsonNode matrix = fixture.path("matrix");
        CompositionViewUiController endpoint = new CompositionViewUiController(compositionViewService);
        Object service = AopTestUtils.getUltimateTargetObject(learnerService);
        List<String> subjects = new ArrayList<>();
        try (var files = Files.list(Path.of("../curricula/DE/Gymnasium/canonical"))) {
            for (Path file : files.filter(path -> path.toString().endsWith(".json")).sorted().toList()) {
                String landscapeId = (String) mapper.readValue(file.toFile(), new TypeReference<Map<String, Object>>() { }).get("landscapeId");
                if (!ROOT.equals(landscapeId)) subjects.add(landscapeId);
            }
        }
        assertThat(subjects).hasSize(20);
        Map<String, Map<String, Integer>> counts = new LinkedHashMap<>();
        List<String> failures = new ArrayList<>();
        int combinations = 0;
        for (String subject : subjects) {
            for (JsonNode land : matrix.path("jurisdictions")) {
                for (JsonNode stage : matrix.path("stages")) {
                    for (JsonNode course : matrix.path("courses")) {
                        String courseKey = course.isNull() ? "unset" : course.asText();
                        Map<String, String> values = Map.of("$SUBJECT", subject, "$ROOT", ROOT, "$LAND", land.asText(),
                                "$STAGE", stage.asText(), "$COURSE", courseKey,
                                "$COURSE_UNLESS_SEKI", course.isNull() || "SekI".equals(stage.asText()) ? "" : course.asText());
                        Map<String, Map<String, Object>> config = mapper.convertValue(substitute(matrix.path("personalCurriculum"), values),
                                new TypeReference<LinkedHashMap<String, Map<String, Object>>>() { });
                        if (course.isNull()) config.get(subject).remove("filterId");
                        Map<String, String> query = mapper.convertValue(substitute(matrix.path("request"), values),
                                new TypeReference<LinkedHashMap<String, String>>() { });
                        Map<String, String> scope = ReflectionTestUtils.invokeMethod(service, "deriveCompositionScope", subject, config);
                        Map<String, String> sent = new TreeMap<>(query);
                        sent.remove("landscapeId");
                        sent.values().removeIf(String::isEmpty);
                        if (!new TreeMap<>(scope).equals(sent)) {
                            failures.add(subject + " " + land.asText() + " " + stage.asText() + " " + courseKey + ": backend " + scope
                                    + ", request " + sent);
                        }
                        Map<String, Object> delivered = scope.isEmpty() ? null : compositionViewService.findLearnerScopeView(subject, scope);
                        String backendView = CompositionViewService.noMatchingView(delivered) ? null : String.valueOf(delivered.get("viewId"));
                        ResponseEntity<Map<String, Object>> answer = endpoint.matchCompositionView(subject, query);
                        String cockpitView = answer.getStatusCode().value() == 204 ? null : String.valueOf(answer.getBody().get("viewId"));
                        String cell = backendView != null && backendView.equals(cockpitView) ? "sameView"
                                : cockpitView != null && backendView == null ? "cockpitViewBackendCatalog"
                                : backendView != null && cockpitView == null ? "backendViewCockpitCatalog"
                                : backendView != null ? "differentViews" : "bothCatalog";
                        counts.computeIfAbsent(courseKey, key -> new LinkedHashMap<>(Map.of("sameView", 0, "cockpitViewBackendCatalog", 0,
                                "backendViewCockpitCatalog", 0, "differentViews", 0, "bothCatalog", 0))).merge(cell, 1, Integer::sum);
                        combinations++;
                    }
                }
            }
        }
        counts.forEach((course, row) -> System.out.println("LearnerScopeFixtureTest: " + course + " " + row));
        assertThat(combinations).isEqualTo(960 * 4);
        assertThat(failures).as("combinations where the backend's scope is not the request").isEmpty();
        Map<String, Map<String, Integer>> expected = mapper.convertValue(matrix.path("counts"),
                new TypeReference<LinkedHashMap<String, Map<String, Integer>>>() { });
        assertThat(counts).isEqualTo(expected);
    }

    private static void check(List<String> failures, String what, Object actual, Object expected) {
        if (!Objects.equals(actual, expected)) failures.add(what + ": expected " + expected + " but was " + actual);
    }

    private static Set<String> fieldNames(JsonNode node) {
        Set<String> names = new LinkedHashSet<>();
        node.fieldNames().forEachRemaining(names::add);
        return names;
    }

    private JsonNode fixture() throws IOException {
        return mapper.readTree(FIXTURE.toFile());
    }

    /** The case with $ROOT, $MATH, ... replaced by their landscape IDs, in keys and values. */
    private JsonNode replace(JsonNode item, JsonNode landscapes) throws IOException {
        Map<String, String> values = new LinkedHashMap<>();
        landscapes.fields().forEachRemaining(entry -> values.put(entry.getKey(), entry.getValue().asText()));
        return substitute(item, values);
    }

    private JsonNode substitute(JsonNode node, Map<String, String> values) {
        try {
            String text = mapper.writeValueAsString(node);
            for (var entry : values.entrySet().stream().sorted((a, b) -> b.getKey().length() - a.getKey().length()).toList()) {
                text = text.replace(entry.getKey(), entry.getValue());
            }
            return mapper.readTree(text);
        } catch (IOException exception) {
            throw new IllegalStateException(exception);
        }
    }
}
