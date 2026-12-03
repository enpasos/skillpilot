package com.skillpilot.backend.controller;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.InputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import javax.imageio.ImageIO;
import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.servlet.HandlerMapping;

class ExamAssetDeliveryTest {

    private static final Pattern IMAGE = Pattern.compile("!\\[([^\\]\\r\\n]*)]\\(([^\\r\\n)]*)\\)");
    private static final String CLASSPATH_ASSETS = "classpath:/static/assets/";

    @Test
    void servesLocalExamImagesFromThePublicDeploymentSource() throws Exception {
        Path root = Path.of("..").toAbsolutePath().normalize();
        Path catalogs = root.resolve("curricula/DE/Gymnasium/canonical");
        Path publicAssets = root.resolve("app/public/assets");
        Map<String, List<String>> references = new LinkedHashMap<>();

        try (var files = Files.list(catalogs)) {
            for (Path file : files.filter(p -> p.toString().endsWith(".json")).sorted().toList()) {
                JsonNode goals = new ObjectMapper().readTree(file.toFile()).path("goals");
                for (JsonNode goal : goals) {
                    JsonNode exam = goal.path("examData");
                    for (String field : List.of("taskContent", "taskContentEn", "solutionContent", "solutionContentEn")) {
                        var images = IMAGE.matcher(exam.path(field).asText(""));
                        while (images.find()) {
                            String path = images.group(2);
                            if (path.startsWith("/") && !path.startsWith("//")) {
                                references.computeIfAbsent(path, ignored -> new ArrayList<>())
                                        .add(file.getFileName() + ":" + goal.path("id").asText() + ":" + field);
                            }
                        }
                    }
                }
            }
        }
        assertThat(references).as("canonical authored local exam image references").isNotEmpty();

        // Vite copies app/public to backend/src/main/resources/static on deployment.
        // Resolve the actual public sources at the production classpath location so that
        // a stale frontend build or a test fixture cannot conceal a missing public file.
        var loader = new DefaultResourceLoader() {
            @Override
            public Resource getResource(String location) {
                if (location.startsWith(CLASSPATH_ASSETS)) {
                    return new FileSystemResource(publicAssets.resolve(location.substring(CLASSPATH_ASSETS.length())));
                }
                return super.getResource(location);
            }
        };
        var controller = new AssetController(loader, "");
        List<String> failures = new ArrayList<>();
        for (var reference : references.entrySet()) {
            String url = reference.getKey();
            try {
                checkImage(controller, url);
            } catch (Exception | AssertionError e) {
                failures.add(url + " [" + reference.getValue() + "]: " + e.getMessage());
            }
        }
        assertThat(failures).as("local exam images must be deliverable as images").isEmpty();
    }

    private static void checkImage(AssetController controller, String authoredUrl) throws Exception {
        String path = URI.create(authoredUrl).getPath();
        if (path.startsWith("/assets/")) {
            path = "/ai-assets/" + path.substring("/assets/".length());
        }
        assertThat(path).startsWith("/ai-assets/");
        var request = new MockHttpServletRequest("GET", path);
        request.setAttribute(HandlerMapping.PATH_WITHIN_HANDLER_MAPPING_ATTRIBUTE, path);
        request.setAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE, "/ai-assets/**");
        ResponseEntity<Resource> response = controller.getAsset(request);
        assertThat(response.getStatusCode().value()).as("HTTP status").isEqualTo(200);
        assertThat(response.getHeaders().getContentType()).isNotNull();
        assertThat(response.getHeaders().getContentType().getType()).isEqualTo("image");
        assertThat(response.getBody()).isNotNull();
        try (InputStream bytes = response.getBody().getInputStream()) {
            String subtype = response.getHeaders().getContentType().getSubtype();
            if ("svg+xml".equals(subtype)) {
                var xml = DocumentBuilderFactory.newInstance();
                xml.setNamespaceAware(true);
                xml.setAttribute(XMLConstants.ACCESS_EXTERNAL_DTD, "");
                xml.setAttribute(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "");
                var element = xml.newDocumentBuilder().parse(bytes).getDocumentElement();
                assertThat(element.getLocalName()).isEqualTo("svg");
                assertThat(element.getNamespaceURI()).isEqualTo("http://www.w3.org/2000/svg");
            } else if ("webp".equals(subtype)) {
                byte[] signature = bytes.readNBytes(12);
                assertThat(signature).hasSize(12);
                assertThat(new String(signature, 0, 4, StandardCharsets.US_ASCII)).isEqualTo("RIFF");
                assertThat(new String(signature, 8, 4, StandardCharsets.US_ASCII)).isEqualTo("WEBP");
            } else {
                assertThat(ImageIO.read(bytes)).as("decodable image bytes").isNotNull();
            }
        }
    }
}
