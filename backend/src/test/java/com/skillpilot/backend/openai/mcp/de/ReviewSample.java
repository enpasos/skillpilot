package com.skillpilot.backend.openai.mcp.de;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;

/** Drives the browser's first-party endpoints from the recipes bundled with the review entrance. */
public record ReviewSample(String learnerId, String language, String curriculumId, RestClient api, ObjectMapper mapper) {
    public static ReviewSample prepare(String caseId, int port, ObjectMapper mapper) throws Exception {
        JsonNode recipe;
        try (var source = ReviewSample.class.getResourceAsStream("/review/review-recipes.json")) {
            recipe = mapper.readTree(source).required(caseId);
        }
        RestClient learners = RestClient.create("http://127.0.0.1:" + port + "/api/ui/learners");
        String created = learners.post().retrieve().body(String.class);
        String id = mapper.readTree(created).required("state").required("skillpilotId").asText();
        RestClient api = learners.mutate().baseUrl("http://127.0.0.1:" + port + "/api/ui/learners/" + id).build();
        String curriculumId = recipe.required("curriculumId").asText();
        var sample = new ReviewSample(id, recipe.required("language").asText(), curriculumId, api, mapper);
        api.put().uri("/curriculum").contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("curriculumId", curriculumId)).retrieve().toBodilessEntity();
        api.put().uri("/preferences").contentType(MediaType.APPLICATION_JSON)
                .body(recipe.required("preferences").toString()).retrieve().toBodilessEntity();
        sample.personalize(curriculumId, recipe.required("personalization"));
        JsonNode scope = recipe.required("scopeGoalIds");
        if (!scope.isEmpty()) {
            sample.post("/scope", mapper.createObjectNode().set("goalIds", scope));
        }
        JsonNode active = recipe.required("activeGoalId");
        if (!active.isNull()) {
            sample.post("/active-goal", Map.of("goalId", active.asText()));
        }

        // Reading the learner directly mirrors the review page. GET /state could advance AutoPilot.
        JsonNode learner = mapper.readTree(api.get().retrieve().body(String.class));
        assertThat(learner.required("selectedCurriculum")).isEqualTo(recipe.required("curriculumId"));
        assertThat(learner.path("activeGoalId").asText("")).isEqualTo(active.asText(""));
        for (String field : List.of("autoPilot", "learningStrategy", "showGoalVisualizationsInChat")) {
            assertThat(learner.required(field)).isEqualTo(recipe.required("preferences").required(field));
        }
        // The raw profile omits followLearningPlans=false (NON_DEFAULT). The plan collection
        // exposes the effective boolean explicitly and shows that no plans have been created.
        JsonNode plans = mapper.readTree(api.get().uri("/learning-plans").retrieve().body(String.class));
        assertThat(plans.required("followLearningPlans")).isEqualTo(recipe.at("/preferences/followLearningPlans"));
        assertThat(plans.required("plans")).isEmpty();
        JsonNode planned = mapper.readTree(api.get().uri("/planned").retrieve().body(String.class)).required("goals");
        if (!scope.isEmpty()) {
            assertThat(planned).isEqualTo(scope);
        } else if (recipe.required("personalization").isNull()) {
            // A standalone course such as P1 has its ordinary default focus. Its ID must
            // resolve to a localized goal that the browser can display before the start.
            JsonNode catalog = mapper.readTree(api.get().uri("/landscapes/{id}/closure?lang={lang}",
                    curriculumId, sample.language()).retrieve().body(String.class));
            assertThat(planned).isNotEmpty();
            assertThat(catalog.findValuesAsText("id")).containsAll(planned.valueStream().map(JsonNode::asText).toList());
        }
        return sample;
    }

    private void personalize(String root, JsonNode choices) throws Exception {
        JsonNode plan = mapper.readTree(api.get().uri("/personalization-plan").retrieve().body(String.class));
        if (!choices.isNull()) {
            String subject = choices.required("subjectId").asText();
            for (Map<String, String> match : List.of(
                    Map.of("kind", "VALUE", "landscapeId", root, "filterId", choices.required("jurisdiction").asText()),
                    Map.of("kind", "SCOPE_VALUE", "scopeKey", "durationModel", "scopeValue", choices.required("durationModel").asText()),
                    Map.of("kind", "SCOPE_VALUE", "scopeKey", "stage", "scopeValue", choices.required("stage").asText()),
                    Map.of("kind", "VALUE", "landscapeId", subject, "filterId", ""),
                    Map.of("kind", "COMPLETE_GROUP"),
                    Map.of("kind", "VALUE", "landscapeId", subject, "filterId", choices.required("course").asText()))) {
                List<JsonNode> options = plan.required("options").valueStream().filter(option ->
                        match.entrySet().stream().allMatch(entry -> entry.getValue().equals(
                                option.path(entry.getKey()).asText("")))).toList();
                assertThat(options).as("Current personalization option %s", match).hasSize(1);
                plan = post("/personalization-options", Map.of("optionId", options.getFirst().required("optionId").asText(),
                        "config", Map.of(), "filters", List.of(), "goalIds", List.of()));
            }
        }
        assertThat(plan.required("stage").asText()).isEqualTo("COMPLETE");
    }

    public String startLearning() throws Exception {
        return post("/openai/v1/launch", Map.of("communicationLocale", language, "client", "chatgpt-desktop-beta",
                "selectedCurriculum", curriculumId, "providerEligibilityConfirmed", true)).required("learningSessionId").asText();
    }

    private JsonNode post(String path, Object body) throws Exception {
        String response = api.post().uri(path).contentType(MediaType.APPLICATION_JSON)
                .body(mapper.writeValueAsString(body)).retrieve().body(String.class);
        return mapper.readTree(response);
    }
}
