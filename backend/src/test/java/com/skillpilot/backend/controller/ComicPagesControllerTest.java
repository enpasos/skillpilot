package com.skillpilot.backend.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.head;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ComicPagesControllerTest {

    @TempDir
    Path comics;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() throws Exception {
        write("index.html", "all comics");
        write("de/index.html", "alle Comics");
        write("linear-algebra/index.html", "course");
        write("linear-algebra/u1/index.html", "unit");
        write("linear-algebra/u1/row-picture/index.html", "Zeilenbild");
        write("linear-algebra/u1/row-picture/en/index.html", "row picture");
        write("404.html", "no such comic");
        mockMvc = MockMvcBuilders.standaloneSetup(
                        new ComicPagesController(new DefaultResourceLoader(), comics.toUri().toString()),
                        new SpaController(new DefaultResourceLoader()))
                .build();
    }

    private void write(String name, String text) throws Exception {
        Path file = comics.resolve(name);
        Files.createDirectories(file.getParent());
        Files.writeString(file, text);
    }

    @Test
    void everyGeneratedAddressAnswersWithItsOwnCompletePage() throws Exception {
        String[][] pages = {
                {"/comics", "all comics"},
                {"/comics/", "all comics"},
                {"/comics/de", "alle Comics"},
                {"/comics/linear-algebra", "course"},
                {"/comics/linear-algebra/u1", "unit"},
                {"/comics/linear-algebra/u1/row-picture", "Zeilenbild"},
                {"/comics/linear-algebra/u1/row-picture/en", "row picture"},
                {"/comics/linear-algebra/u1/row-picture?via=qr", "Zeilenbild"}
        };
        for (String[] page : pages) {
            mockMvc.perform(get(page[0]))
                    .andExpect(status().isOk())
                    .andExpect(forwardedUrl(null))
                    .andExpect(header().string("Content-Type", "text/html;charset=UTF-8"))
                    .andExpect(header().string("Cache-Control", "no-cache"))
                    .andExpect(content().string(page[1]));
        }
        mockMvc.perform(head("/comics/linear-algebra/u1/row-picture"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "text/html;charset=UTF-8"));
    }

    @Test
    void anAddressThatNamesNoComicAnswersNotFoundAndNeverTheAppShell() throws Exception {
        for (String path : new String[] {
                "/comics/linear-algebra/u1/no-such-comic",
                "/comics/linear-algebra/u1/row-picture/fr",
                "/comics/no-such-course",
                "/comics/Linear-Algebra",
                "/comics/linear-algebra/-u1"
        }) {
            mockMvc.perform(get(path))
                    .andExpect(status().isNotFound())
                    .andExpect(forwardedUrl(null))
                    .andExpect(header().string("X-Robots-Tag", "noindex"))
                    .andExpect(content().string("no such comic"));
        }
    }

    @Test
    void theLookupStaysInsideTheComicsFolder() throws Exception {
        for (String path : new String[] {"/comics/%2e%2e", "/comics/..%2foutside", "/comics/%2e%2e/outside"}) {
            mockMvc.perform(get(path)).andExpect(status().isNotFound());
        }
    }

    @Test
    void imagesAndPrintableSheetsStayWithTheStaticResourceHandler() throws Exception {
        for (String path : new String[] {
                "/comics/linear-algebra/u1/u1-01-row-picture.de.png",
                "/comics/linear-algebra/u1/u1-01-row-picture.de.page.webp",
                "/comics/linear-algebra/u1/u1-01-row-picture.de.oer.pdf",
                "/comics/sitemap.xml",
                "/comics/catalog.json"
        }) {
            // No controller claims a file address; the standalone setup has no resource handler.
            mockMvc.perform(get(path))
                    .andExpect(status().isNotFound())
                    .andExpect(content().string(""));
        }
    }

    @Test
    void aMissingNotFoundPageStillAnswersNotFound() throws Exception {
        Files.delete(comics.resolve("404.html"));
        mockMvc.perform(get("/comics/linear-algebra/u1/no-such-comic"))
                .andExpect(status().isNotFound())
                .andExpect(content().string(""));
    }
}
