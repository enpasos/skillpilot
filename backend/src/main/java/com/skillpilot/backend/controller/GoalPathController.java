package com.skillpilot.backend.controller;

import com.skillpilot.backend.service.GoalPathService;
import com.skillpilot.backend.service.GoalPathService.GoalPath;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Optional;
import java.util.regex.Matcher;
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
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.util.HtmlUtils;

/**
 * The whole path to a learning goal, as data for the learning map and as a page of its own. The page is the application
 * with the path's title, description and picture in its head, so that a sent link shows them before anyone opens it.
 */
@Controller
public class GoalPathController {

    private static final String ORIGIN = "https://skillpilot.com";
    private static final String STATIC = "classpath:/static/";
    private static final Pattern TITLE = Pattern.compile("<title>[^<]*</title>");
    private static final Pattern LANGUAGE = Pattern.compile("<html lang=\"[^\"]*\"");

    private final GoalPathService paths;
    private final ResourceLoader resources;
    private final String location;

    @Autowired
    public GoalPathController(GoalPathService paths, ResourceLoader resources) {
        this(paths, resources, STATIC);
    }

    GoalPathController(GoalPathService paths, ResourceLoader resources, String location) {
        this.paths = paths;
        this.resources = resources;
        this.location = location;
    }

    @GetMapping(value = "/api/ui/goal-paths/{name}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<GoalPath> path(@PathVariable String name, @RequestParam(defaultValue = "de") String lang) {
        return paths.path(name, "en".equals(lang))
                .map(path -> ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofMinutes(10)).cachePublic()).body(path))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping({"/weg/{name}", "/weg/{name}/"})
    public ResponseEntity<String> germanPage(@PathVariable String name) throws IOException {
        return page(name, false);
    }

    @GetMapping({"/path/{name}", "/path/{name}/"})
    public ResponseEntity<String> englishPage(@PathVariable String name) throws IOException {
        return page(name, true);
    }

    private ResponseEntity<String> page(String name, boolean english) throws IOException {
        Resource application = resources.getResource(location + "index.html");
        if (!application.exists() || !application.isReadable()) return ResponseEntity.notFound().build();
        String html = application.getContentAsString(StandardCharsets.UTF_8);
        Optional<GoalPath> path = paths.path(name, english);
        ResponseEntity.BodyBuilder response = ResponseEntity.status(path.isPresent() ? HttpStatus.OK : HttpStatus.NOT_FOUND)
                .contentType(new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8)).cacheControl(CacheControl.noCache());
        // The application itself says that there is no such path.
        return path.map(found -> response.body(describe(html, found, english)))
                .orElseGet(() -> response.header("X-Robots-Tag", "noindex").body(html));
    }

    private String describe(String html, GoalPath path, boolean english) {
        String goal = plain(path.goal().title());
        int leading = path.goals().size() - 1;
        String title = (english ? "The whole path to: " : "Der ganze Weg zu: ") + goal;
        String description = leading == 0
                ? english ? "This learning goal needs no other one. Have a look, without an account." : "Dieses Lernziel braucht kein anderes. Sieh es dir an, ohne Anmeldung."
                : english ? leading + (leading == 1 ? " learning goal leads" : " learning goals lead") + " here, from the first foundations to the goal. See the whole path, without an account."
                        : leading + (leading == 1 ? " Lernziel führt" : " Lernziele führen") + " hierher, von den ersten Grundlagen bis zum Ziel. Sieh dir den ganzen Weg an, ohne Anmeldung.";
        String address = ORIGIN + path.address(), picture = ORIGIN + "/" + picture(path.goalId(), english ? "en" : "de");
        html = LANGUAGE.matcher(html).replaceFirst("<html lang=\"" + (english ? "en" : "de") + "\"");
        html = TITLE.matcher(html).replaceFirst(Matcher.quoteReplacement("<title>" + escape(title) + " | SkillPilot</title>"));
        html = attribute(html, "name", "description", description);
        html = attribute(html, "property", "og:title", title);
        html = attribute(html, "property", "og:description", description);
        html = attribute(html, "property", "og:url", address);
        html = attribute(html, "property", "og:image", picture);
        html = attribute(html, "name", "twitter:title", title);
        html = attribute(html, "name", "twitter:description", description);
        html = attribute(html, "name", "twitter:image", picture);
        return html.replaceFirst("(<link rel=\"canonical\" href=\")[^\"]*", "$1" + Matcher.quoteReplacement(address));
    }

    /** A path has a picture of its own where one was made for it, otherwise the general one. */
    private String picture(String goalId, String language) {
        String own = "path-previews/" + goalId.substring(0, 8) + "." + language + ".jpg";
        return resources.getResource(location + own).exists() ? own : "path-previews/path." + language + ".jpg";
    }

    private static String attribute(String html, String kind, String name, String value) {
        return Pattern.compile("(<meta\\s+" + kind + "=\"" + Pattern.quote(name) + "\"\\s+content=\")[^\"]*").matcher(html)
                .replaceFirst("$1" + Matcher.quoteReplacement(escape(value)));
    }

    private static String escape(String text) {
        return HtmlUtils.htmlEscape(text, StandardCharsets.UTF_8.name());
    }

    /** A page title shows no formulas: the TeX source keeps its letters and loses its marks. */
    static String plain(String title) {
        return title.replaceAll("\\\\(?:mathrm|mathbf|text|operatorname|vec)\\s*", "").replaceAll("[${}\\\\]", "").replaceAll("\\s+", " ").trim();
    }
}
