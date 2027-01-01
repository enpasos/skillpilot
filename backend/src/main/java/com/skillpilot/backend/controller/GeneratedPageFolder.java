package com.skillpilot.backend.controller;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

/**
 * Serves one folder of pages that were written at build time: one {@code index.html} per address
 * below the address of the folder. A slash at the end of an address changes nothing.
 *
 * <p>A search engine, a directory of open educational resources or an AI assistant reads title,
 * description, licence and structured data from the first response, without running a script. An
 * address that names no generated page answers 404 with the folder's own {@code 404.html}, so it
 * never looks like an existing page.
 *
 * <p>A file with an extension is no page. Its address stays with the static resource handler; the
 * controller that uses this class must not map it.
 */
final class GeneratedPageFolder {

    private static final Pattern SEGMENT = Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");
    private static final MediaType HTML = new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8);

    private final ResourceLoader resources;
    private final String address;
    private final String location;

    /**
     * @param address the address of the folder without a slash at its end, for example {@code /comics}
     * @param location the place of the generated files, for example {@code classpath:/static/comics/}
     */
    GeneratedPageFolder(ResourceLoader resources, String address, String location) {
        this.resources = resources;
        this.address = address;
        this.location = location.endsWith("/") ? location : location + "/";
    }

    ResponseEntity<Resource> page(HttpServletRequest request) {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        if (!path.startsWith(address)) {
            return notFound();
        }
        String below = path.substring(address.length());
        if (below.endsWith("/")) {
            below = below.substring(0, below.length() - 1);
        }
        if (!below.isEmpty() && !below.startsWith("/")) {
            return notFound();
        }
        StringBuilder file = new StringBuilder();
        if (!below.isEmpty()) {
            for (String segment : below.substring(1).split("/", -1)) {
                // Only the letters a generated address can have; this also keeps the lookup
                // inside the folder.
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
