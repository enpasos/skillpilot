package com.skillpilot.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.head;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class LecturePagesControllerTest {

    @TempDir
    Path files;

    private Path lectures;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() throws Exception {
        lectures = files.resolve("lectures");
        write("planck/index.html", "choose a language");
        write("planck/de/index.html", "Vorlesung");
        write("planck/en/index.html", "lecture");
        write("404.html", "no such lecture");
        mockMvc = MockMvcBuilders.standaloneSetup(
                        new LecturePagesController(new DefaultResourceLoader(), lectures.toUri().toString()),
                        new SpaController(new DefaultResourceLoader()))
                .build();
    }

    private void write(String name, String text) throws Exception {
        Path file = lectures.resolve(name);
        Files.createDirectories(file.getParent());
        Files.writeString(file, text);
    }

    @Test
    void everyLectureAnswersWithItsOwnCompletePage() throws Exception {
        String[][] pages = {
                {"/lectures/planck", "choose a language"},
                {"/lectures/planck/", "choose a language"},
                {"/lectures/planck?via=course", "choose a language"},
                {"/lectures/planck/de", "Vorlesung"},
                {"/lectures/planck/de/", "Vorlesung"},
                {"/lectures/planck/en", "lecture"}
        };
        for (String[] page : pages) {
            mockMvc.perform(get(page[0]))
                    .andExpect(status().isOk())
                    .andExpect(forwardedUrl(null))
                    .andExpect(header().string("Content-Type", "text/html;charset=UTF-8"))
                    .andExpect(header().string("Cache-Control", "no-cache"))
                    .andExpect(content().string(page[1]));
        }
        mockMvc.perform(head("/lectures/planck/de"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "text/html;charset=UTF-8"));
    }

    @Test
    void anAddressThatNamesNoLectureAnswersNotFoundAndNeverTheAppShell() throws Exception {
        for (String path : new String[] {
                "/lectures",
                "/lectures/",
                "/lectures/no-such-lecture",
                "/lectures/no-such-lecture/",
                "/lectures/planck/fr",
                "/lectures/Planck/de"
        }) {
            mockMvc.perform(get(path))
                    .andExpect(status().isNotFound())
                    .andExpect(forwardedUrl(null))
                    .andExpect(header().string("X-Robots-Tag", "noindex"))
                    .andExpect(content().string("no such lecture"));
        }
    }

    @Test
    void anAddressCannotLeaveTheFolder() throws Exception {
        write("../outside/index.html", "not a lecture");
        var folder = new GeneratedPageFolder(new DefaultResourceLoader(), "/lectures", lectures.toUri().toString());
        for (String path : new String[] {
                "/lectures/../outside",
                "/lectures/%2e%2e/outside",
                "/lectures/planck/../../outside/",
                "/lectures//outside",
                "/lecturesoutside"
        }) {
            assertThat(folder.page(new MockHttpServletRequest("GET", path)).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
            // A URI, because the method that takes a text would encode the percent sign once more.
            mockMvc.perform(get(URI.create(path))).andExpect(status().isNotFound());
        }
    }

    @Test
    void picturesAndFormulaFilesStayWithTheStaticResourceHandler() throws Exception {
        for (String path : new String[] {
                "/lectures/planck/figures/two-roads.de.svg",
                "/lectures/katex/katex.min.css",
                "/lectures/katex/fonts/KaTeX_Main-Regular.woff2"
        }) {
            // No controller claims a file address; the standalone setup has no resource handler.
            mockMvc.perform(get(path))
                    .andExpect(status().isNotFound())
                    .andExpect(content().string(""));
        }
    }
}
