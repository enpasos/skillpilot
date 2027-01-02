package com.skillpilot.backend.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.controller.DeckDataController;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.service.CompositionViewService;
import com.skillpilot.backend.service.DeckResourceService;
import com.skillpilot.backend.ui.CompositionViewUiController;
import com.skillpilot.backend.ui.LandscapeUiController;
import jakarta.servlet.http.HttpServletResponse;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.Socket;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import java.util.zip.GZIPInputStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.autoconfigure.context.PropertyPlaceholderAutoConfiguration;
import org.springframework.boot.http.converter.autoconfigure.HttpMessageConvertersAutoConfiguration;
import org.springframework.boot.jackson.autoconfigure.JacksonAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.tomcat.autoconfigure.servlet.TomcatServletWebServerAutoConfiguration;
import org.springframework.boot.webmvc.autoconfigure.DispatcherServletAutoConfiguration;
import org.springframework.boot.webmvc.autoconfigure.WebMvcAutoConfiguration;
import org.springframework.boot.webmvc.autoconfigure.error.ErrorMvcAutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Asks a real server on its own port, with the settings of {@code application.yml}. */
@SpringBootTest(
        classes = CurriculumDataCompressionTest.Application.class,
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "server.address=127.0.0.1")
class CurriculumDataCompressionTest {

    private static final String BROWSER = "gzip, deflate, br, zstd";
    private static final byte[] TEXT = "Die lernende Person kann Größen prüfen. ".repeat(4_000).getBytes(StandardCharsets.UTF_8);

    @LocalServerPort
    private int port;

    @MockitoBean
    private LandscapeService landscapes;
    @MockitoBean
    private CompositionViewService views;
    @MockitoBean
    private DeckResourceService files;

    private final HttpClient http = HttpClient.newHttpClient();

    @BeforeEach
    void provideCurriculumData() {
        List<SkillLandscape> catalog = IntStream.range(0, 400).mapToObj(number -> {
            SkillLandscape landscape = new SkillLandscape();
            landscape.setLandscapeId("prüfung-" + number);
            return landscape;
        }).toList();
        when(landscapes.getClosure("mathematics", "de")).thenReturn(catalog);
        when(views.findLearnerScopeView(eq("mathematics"), any()))
                .thenReturn(Map.of("title", new String(TEXT, StandardCharsets.UTF_8)));
        when(files.resolveDeckResource("/data/reasons.json")).thenReturn(new ByteArrayResource(TEXT));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "/api/ui/landscapes/mathematics/closure?lang=de",
            "/api/ui/learners/learner/landscapes/mathematics/closure?lang=de",
            "/api/ui/composition-views/match?landscapeId=mathematics",
            "/data/reasons.json",
            "/lernzielbuch/seiten/physics/9.de.json",
            "/lectures/planck/de"
    })
    void curriculumDataTravelsCompressedAndArrivesUnchanged(String path) throws Exception {
        var plain = get(path, null);
        var compressed = get(path, BROWSER);

        assertThat(plain.statusCode()).isEqualTo(200);
        assertThat(plain.headers().firstValue(HttpHeaders.CONTENT_ENCODING)).isEmpty();
        assertThat(plain.body()).hasSizeGreaterThan(10_000);

        assertThat(compressed.statusCode()).isEqualTo(200);
        assertThat(compressed.headers().firstValue(HttpHeaders.CONTENT_ENCODING)).hasValue("gzip");
        assertThat(compressed.headers().firstValue(HttpHeaders.CONTENT_TYPE))
                .isEqualTo(plain.headers().firstValue(HttpHeaders.CONTENT_TYPE));
        assertThat(compressed.body().length).isLessThan(plain.body().length / 5);
        assertThat(unzip(compressed.body())).isEqualTo(plain.body());

        for (var response : List.of(plain, compressed)) {
            assertThat(response.headers().allValues(HttpHeaders.VARY)).contains(HttpHeaders.ACCEPT_ENCODING);
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"br", "identity", "gzip;q=0", "deflate, gzip; q=0.0"})
    void aBrowserThatDoesNotTakeGzipGetsThePlainText(String accepted) throws Exception {
        var response = get("/data/reasons.json", accepted);

        assertThat(response.headers().firstValue(HttpHeaders.CONTENT_ENCODING)).isEmpty();
        assertThat(response.headers().firstValueAsLong(HttpHeaders.CONTENT_LENGTH)).hasValue(TEXT.length);
        assertThat(response.body()).isEqualTo(TEXT);
    }

    @Test
    void aPartOfAFileKeepsTheBytesItsRangeNames() throws Exception {
        var response = http.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/data/reasons.json"))
                .header(HttpHeaders.ACCEPT_ENCODING, BROWSER)
                .header(HttpHeaders.RANGE, "bytes=1000-20999")
                .build(), HttpResponse.BodyHandlers.ofByteArray());

        assertThat(response.statusCode()).isEqualTo(206);
        assertThat(response.headers().firstValue(HttpHeaders.CONTENT_RANGE)).hasValue("bytes 1000-20999/" + TEXT.length);
        assertThat(response.headers().firstValue(HttpHeaders.CONTENT_ENCODING)).isEmpty();
        assertThat(response.body()).isEqualTo(Arrays.copyOfRange(TEXT, 1000, 21_000));
    }

    @ParameterizedTest
    @CsvSource({"/test.js, text/javascript", "/test.css, text/css", "/test.svg, image/svg+xml"})
    void scriptsStylesAndVectorImagesTravelCompressed(String path, String type) throws Exception {
        var response = get(path, BROWSER);

        assertThat(response.headers().firstValue(HttpHeaders.CONTENT_TYPE)).hasValue(type);
        assertThat(response.headers().firstValue(HttpHeaders.CONTENT_ENCODING)).hasValue("gzip");
        assertThat(unzip(response.body())).isEqualTo(TEXT);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "/internal/connectors/claude/v1/mcp",
            "/internal/openai/v1/mcp",
            "/api/ui/learners/learner",
            "/lernzielbuch/pdf/physics-9.de.pdf",
            "/test.html"
    })
    void coachAnswersLearningRecordsAndPagesStayAsTheyAre(String path) throws Exception {
        var response = get(path, BROWSER);

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.headers().firstValue(HttpHeaders.CONTENT_ENCODING)).isEmpty();
        assertThat(response.body()).isEqualTo(TEXT);
    }

    @ParameterizedTest
    @CsvSource({"/api/ui/landscapes/broken/closure, 500", "/data/missing.json, 404", "/data/half/file.json, 500"})
    void anErrorIsReadableWithoutUnpacking(String path, int status) throws Exception {
        when(landscapes.getClosure("broken", "de")).thenThrow(new IllegalStateException("broken"));

        var response = get(path, BROWSER);

        assertThat(response.statusCode()).isEqualTo(status);
        assertThat(response.headers().firstValue(HttpHeaders.CONTENT_ENCODING)).isEmpty();
    }

    /** nginx asks its upstream with HTTP/1.0 unless it is told otherwise. */
    @Test
    void aProxyWithTheOlderProtocolGetsACompleteAnswer() throws Exception {
        try (var socket = new Socket("127.0.0.1", port)) {
            socket.getOutputStream().write(("GET /data/reasons.json HTTP/1.0\r\nHost: skillpilot.com\r\n"
                    + "Accept-Encoding: gzip\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
            byte[] answer = socket.getInputStream().readAllBytes();
            int body = new String(answer, StandardCharsets.ISO_8859_1).indexOf("\r\n\r\n") + 4;

            assertThat(new String(answer, 0, body, StandardCharsets.ISO_8859_1)).contains(" 200", "Content-Encoding: gzip");
            assertThat(unzip(Arrays.copyOfRange(answer, body, answer.length))).isEqualTo(TEXT);
        }
    }

    private HttpResponse<byte[]> get(String path, String acceptedEncoding) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path));
        if (acceptedEncoding != null) {
            request.header(HttpHeaders.ACCEPT_ENCODING, acceptedEncoding);
        }
        return http.send(request.GET().build(), HttpResponse.BodyHandlers.ofByteArray());
    }

    private static byte[] unzip(byte[] body) throws IOException {
        try (var stream = new GZIPInputStream(new ByteArrayInputStream(body))) {
            return stream.readAllBytes();
        }
    }

    @Configuration(proxyBeanMethods = false)
    @ImportAutoConfiguration({
            PropertyPlaceholderAutoConfiguration.class,
            TomcatServletWebServerAutoConfiguration.class,
            DispatcherServletAutoConfiguration.class,
            WebMvcAutoConfiguration.class,
            ErrorMvcAutoConfiguration.class,
            HttpMessageConvertersAutoConfiguration.class,
            JacksonAutoConfiguration.class
    })
    @Import({
            CurriculumDataCompressionFilter.class,
            RequestLoggingFilter.class,
            LandscapeUiController.class,
            CompositionViewUiController.class,
            DeckDataController.class,
            OtherAnswers.class
    })
    static class Application {

        @Bean
        ObjectMapper objectMapper() {
            return new ObjectMapper();
        }
    }

    /** The addresses around the curriculum data; their real controllers need the whole backend. */
    @RestController
    static class OtherAnswers {

        private final LandscapeUiController catalogs;

        OtherAnswers(LandscapeUiController catalogs) {
            this.catalogs = catalogs;
        }

        @GetMapping("/api/ui/learners/learner/landscapes/mathematics/closure")
        List<SkillLandscape> learnerCatalog() {
            return catalogs.getLandscapeClosure("mathematics", "de");
        }

        @GetMapping({"/internal/connectors/claude/v1/mcp", "/internal/openai/v1/mcp", "/api/ui/learners/learner"})
        ResponseEntity<byte[]> privateAnswer() {
            return answer(MediaType.APPLICATION_JSON);
        }

        @GetMapping("/lernzielbuch/seiten/physics/9.de.json")
        ResponseEntity<byte[]> partOfABook() {
            return answer(MediaType.APPLICATION_JSON);
        }

        @GetMapping("/lernzielbuch/pdf/physics-9.de.pdf")
        ResponseEntity<byte[]> printedBook() {
            return answer(MediaType.APPLICATION_PDF);
        }

        @GetMapping({"/test.html", "/lectures/planck/de"})
        ResponseEntity<byte[]> page() {
            return answer(MediaType.TEXT_HTML);
        }

        @GetMapping("/test.js")
        ResponseEntity<byte[]> script() {
            return answer(MediaType.valueOf("text/javascript"));
        }

        @GetMapping("/test.css")
        ResponseEntity<byte[]> style() {
            return answer(MediaType.valueOf("text/css"));
        }

        @GetMapping("/test.svg")
        ResponseEntity<byte[]> image() {
            return answer(MediaType.valueOf("image/svg+xml"));
        }

        @GetMapping("/data/half/file.json")
        void failsAfterTheFirstWords(HttpServletResponse response) throws IOException {
            response.getOutputStream().write(TEXT, 0, 200);
            throw new IllegalStateException("The file ends here.");
        }

        private static ResponseEntity<byte[]> answer(MediaType type) {
            return ResponseEntity.ok().contentType(type).body(TEXT);
        }
    }
}
