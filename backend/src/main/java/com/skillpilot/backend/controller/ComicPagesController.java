package com.skillpilot.backend.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the idea comics as complete pages.
 *
 * <p>The pages are generated at build time by {@code scripts/generate_comic_pages.py}: one
 * {@code index.html} per address below {@code /comics}. See {@link GeneratedPageFolder} for what an
 * address answers.
 *
 * <p>Images and printable sheets below {@code /comics} carry a file extension and stay with the
 * static resource handler.
 */
@Controller
public class ComicPagesController {

    static final String DEFAULT_LOCATION = "classpath:/static/comics/";

    private final GeneratedPageFolder pages;

    @Autowired
    public ComicPagesController(ResourceLoader resources) {
        this(resources, DEFAULT_LOCATION);
    }

    ComicPagesController(ResourceLoader resources, String location) {
        this.pages = new GeneratedPageFolder(resources, "/comics", location);
    }

    @GetMapping({
            "/comics",
            "/comics/",
            "/comics/{first:[^\\.]+}",
            "/comics/{first:[^\\.]+}/{second:[^\\.]+}",
            "/comics/{first:[^\\.]+}/{second:[^\\.]+}/{third:[^\\.]+}",
            "/comics/{first:[^\\.]+}/{second:[^\\.]+}/{third:[^\\.]+}/{fourth:[^\\.]+}"
    })
    public ResponseEntity<Resource> page(HttpServletRequest request) {
        return pages.page(request);
    }
}
