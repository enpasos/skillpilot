package com.skillpilot.backend.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the lectures that belong to a course as complete pages.
 *
 * <p>The pages are generated at build time by {@code app/scripts/deployLectures.ts}: one per
 * lecture and language, and one at {@code /lectures/<lecture>} that leads on to the visitor's
 * language. A learning goal links to the address without a language. See {@link GeneratedPageFolder}
 * for what an address answers.
 *
 * <p>Pictures, the stylesheet of the formulas and its fonts carry a file extension and stay with
 * the static resource handler.
 */
@Controller
public class LecturePagesController {

    static final String DEFAULT_LOCATION = "classpath:/static/lectures/";

    private final GeneratedPageFolder pages;

    @Autowired
    public LecturePagesController(ResourceLoader resources) {
        this(resources, DEFAULT_LOCATION);
    }

    LecturePagesController(ResourceLoader resources, String location) {
        this.pages = new GeneratedPageFolder(resources, "/lectures", location);
    }

    @GetMapping({
            "/lectures",
            "/lectures/",
            "/lectures/{lecture:[^\\.]+}",
            "/lectures/{lecture:[^\\.]+}/",
            "/lectures/{lecture:[^\\.]+}/{language:[^\\.]+}",
            "/lectures/{lecture:[^\\.]+}/{language:[^\\.]+}/"
    })
    public ResponseEntity<Resource> page(HttpServletRequest request) {
        return pages.page(request);
    }
}
