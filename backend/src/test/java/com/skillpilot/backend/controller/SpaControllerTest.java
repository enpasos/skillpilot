package com.skillpilot.backend.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class SpaControllerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new SpaController(new DefaultResourceLoader())).build();
    }

    @Test
    void reviewLoginAndCaseLinksAreUnindexedSpaRoutes() throws Exception {
        for (String path : new String[]{"/review", "/review/P3"}) {
            mockMvc.perform(get(path))
                    .andExpect(status().isOk())
                    .andExpect(header().string("X-Robots-Tag", "noindex"))
                    .andExpect(forwardedUrl("/index.html"));
        }
    }

    @Test
    void faqDeepLinkForwardsToSpaIndex() throws Exception {
        mockMvc.perform(get("/faq"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
    }

    @Test
    void otherPrivacyDeepLinksStillForwardToSpaIndex() throws Exception {
        mockMvc.perform(get("/privacy/archive"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
    }

    @Test
    void pluginCatalogForwardsToSpaIndex() throws Exception {
        mockMvc.perform(get("/plugins"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
    }

    @Test
    void learningGoalBookForwardsToSpaIndex() throws Exception {
        mockMvc.perform(get("/lernzielbuch"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
    }

    @Test
    void publicFilmLinksForwardToSpaIndex() throws Exception {
        for (String film : new String[] {"/learning-map", "/coaching", "/presentation"}) {
            for (String language : new String[] {"", "/de", "/en", "/en/"}) {
                mockMvc.perform(get(film + language))
                        .andExpect(status().isOk())
                        .andExpect(forwardedUrl("/index.html"));
            }
        }
    }

    @Test
    void learningGoalFeedbackPilotForwardsToSpaIndex() throws Exception {
        mockMvc.perform(get("/lernziel-feedback?goalId=example"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
    }

    @Test
    void ideaComicRoutesForwardToSpaIndexWithoutInterceptingStaticPngAssets() throws Exception {
        for (String path : new String[] {
                "/comics",
                "/comics/linear-algebra/u1",
                "/comics/linear-algebra/u1/row-picture",
                "/comics/linear-algebra/u1/row-picture/en"
        }) {
            mockMvc.perform(get(path))
                    .andExpect(status().isOk())
                    .andExpect(forwardedUrl("/index.html"));
        }

        mockMvc.perform(get("/comics/linear-algebra/u1/u1-01-row-picture.de.png"))
                .andExpect(status().isNotFound());
    }

}
