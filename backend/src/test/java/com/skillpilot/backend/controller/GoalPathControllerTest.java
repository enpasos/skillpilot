package com.skillpilot.backend.controller;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.skillpilot.backend.service.GoalPathService;
import com.skillpilot.backend.service.GoalPathService.GoalPath;
import com.skillpilot.backend.service.GoalPathService.Named;
import com.skillpilot.backend.service.GoalPathService.PathGoal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class GoalPathControllerTest {

    private static final String GOAL = "44444444-0000-4000-8000-000000000001";

    @TempDir
    Path application;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() throws Exception {
        // The head of the real application: a changed tag that no longer takes the path's text fails here.
        Files.copy(Path.of("../app/index.html"), application.resolve("index.html"));
        Files.createDirectories(application.resolve("path-previews"));
        Files.writeString(application.resolve("path-previews/44444444.de.jpg"), "own picture");
        GoalPathService paths = mock(GoalPathService.class);
        when(paths.path(anyString(), anyBoolean())).thenReturn(Optional.empty());
        for (boolean english : List.of(true, false)) {
            when(paths.path("induktion-44444444", english)).thenReturn(Optional.of(new GoalPath(GOAL,
                    english ? "/path/induction-44444444" : "/weg/induktion-44444444", "/explorer/" + GOAL, true,
                    List.of(new Named("physics", "Physik")), List.of(),
                    List.of(new PathGoal(GOAL, english ? "Induction \"$U_\\mathrm{ind}$\" & <more>" : "Induktion \"$U_\\mathrm{ind}$\" & <mehr>", "Text", "physics", null, null, null, null, List.of("before")),
                            new PathGoal("before", "Davor", "Text", "physics", null, null, null, null, List.of())))));
        }
        mockMvc = MockMvcBuilders.standaloneSetup(
                new GoalPathController(paths, new DefaultResourceLoader(), application.toUri().toString()),
                new SpaController(new DefaultResourceLoader())).build();
    }

    @Test
    void aSentLinkShowsTitleDescriptionAndPictureOfItsPath() throws Exception {
        String title = "Der ganze Weg zu: Induktion &quot;U_ind&quot; &amp; &lt;mehr&gt;";
        String html = mockMvc.perform(get("/weg/induktion-44444444")).andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("text/html"))
                .andExpect(content().string(containsString("<html lang=\"de\"")))
                .andExpect(content().string(containsString("<title>" + title + " | SkillPilot</title>")))
                .andExpect(content().string(containsString("<meta property=\"og:title\" content=\"" + title + "\"")))
                .andExpect(content().string(containsString("<meta name=\"twitter:title\" content=\"" + title + "\"")))
                .andExpect(content().string(containsString("<link rel=\"canonical\" href=\"https://skillpilot.com/weg/induktion-44444444\"")))
                .andExpect(content().string(containsString("<meta property=\"og:url\" content=\"https://skillpilot.com/weg/induktion-44444444\"")))
                .andExpect(content().string(containsString("content=\"https://skillpilot.com/path-previews/44444444.de.jpg\"")))
                .andExpect(content().string(not(containsString("web-app-manifest-512x512"))))
                .andExpect(content().string(not(containsString("AI Learning Companion"))))
                .andExpect(content().string(containsString("<div id=\"root\"></div>")))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        org.assertj.core.api.Assertions.assertThat(html.split("1 Lernziel führt hierher", -1)).hasSize(4);
    }

    @Test
    void theEnglishAddressSpeaksEnglishAndAGoalWithoutItsOwnPictureGetsTheGeneralOne() throws Exception {
        mockMvc.perform(get("/path/induktion-44444444")).andExpect(status().isOk())
                .andExpect(content().string(containsString("<html lang=\"en\"")))
                .andExpect(content().string(containsString("The whole path to: Induction")))
                .andExpect(content().string(containsString("1 learning goal leads here")))
                .andExpect(content().string(containsString("https://skillpilot.com/path-previews/path.en.jpg")));
    }

    @Test
    void anUnknownPathIsNoPageForSearchEngines() throws Exception {
        mockMvc.perform(get("/weg/nothing-00000000")).andExpect(status().isNotFound())
                .andExpect(header().string("X-Robots-Tag", "noindex"))
                .andExpect(content().string(containsString("<div id=\"root\"></div>")));
        mockMvc.perform(get("/api/ui/goal-paths/nothing-00000000")).andExpect(status().isNoContent());
    }

    @Test
    void theMapGetsThePathAsData() throws Exception {
        mockMvc.perform(get("/api/ui/goal-paths/induktion-44444444?lang=en")).andExpect(status().isOk())
                .andExpect(jsonPath("$.goalId").value(GOAL))
                .andExpect(jsonPath("$.address").value("/path/induction-44444444"))
                .andExpect(jsonPath("$.goals[0].requires[0]").value("before"))
                .andExpect(jsonPath("$.goals[0].stage").doesNotExist())
                .andExpect(jsonPath("$.goal").doesNotExist());
    }
}
