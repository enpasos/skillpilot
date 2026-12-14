package com.skillpilot.backend.controller;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serves the idea comics as complete pages.
 *
 * <p>The pages are generated at build time by {@code scripts/generate_comic_pages.py}: one
 * {@code index.html} per address below {@code /comics}. A search engine, a directory of open
 * educational resources or an AI assistant reads title, description, licence and structured data
 * from the first response, without running a script. An address that names no generated page
 * answers 404 with the comics' own page, so it never looks like an existing comic.
 *
 * <p>Images and printable sheets below {@code /comics} carry a file extension and stay with the
 * static resource handler.
 */
@Controller
public class ComicPagesController {

    static final String DEFAULT_LOCATION = "classpath:/static/comics/";

    private static final Pattern SEGMENT = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");
    private static final MediaType HTML = new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8);

    private final ResourceLoader resources;
    private final String location;

    @Autowired
    public ComicPagesController(ResourceLoader resources) {
        this(resources, DEFAULT_LOCATION);
    }

    ComicPagesController(ResourceLoader resources, String location) {
        this.resources = resources;
        this.location = location.endsWith("/") ? location : location + "/";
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
        String path = request.getRequestURI().substring(request.getContextPath().length());
        if (!path.startsWith("/comics")) {
            return notFound();
        }
        String below = path.substring("/comics".length());
        if (below.equals("/")) {
            below = "";
        }
        if (!below.isEmpty() && !below.startsWith("/")) {
            return notFound();
        }
        StringBuilder file = new StringBuilder();
        if (!below.isEmpty()) {
            for (String segment : below.substring(1).split("/", -1)) {
                // Only the letters a generated address can have; this also keeps the lookup
                // inside the comics folder.
                if (!SEGMENT.matcher(segment).matches()) {
                    return notFound();
                }
                file.append(segment).append('/');
            }
        }
        Resource page = resources.getResource(location + file + "index.html");
        if (!page.exists() || !page.isReadable()) {
            return notFound();
        }
        return ResponseEntity.ok()
                .contentType(HTML)
                .cacheControl(CacheControl.noCache())
                .body(page);
    }

    private ResponseEntity<Resource> notFound() {
        Resource page = resources.getResource(location + "404.html");
        ResponseEntity.BodyBuilder response = ResponseEntity.status(HttpStatus.NOT_FOUND)
                .cacheControl(CacheControl.noCache())
                .header("X-Robots-Tag", "noindex");
        if (!page.exists() || !page.isReadable()) {
            return response.build();
        }
        return response.contentType(HTML).body(page);
    }
}
