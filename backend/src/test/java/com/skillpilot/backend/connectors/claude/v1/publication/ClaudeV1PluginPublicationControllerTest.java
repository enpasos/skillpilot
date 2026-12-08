package com.skillpilot.backend.connectors.claude.v1.publication;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ClaudeV1PluginPublicationControllerTest {

    private static final String PLUGIN_ID = "skillpilot-coach";
    private static final String VERSION = "1.2.0";
    private static final String FILENAME = "skillpilot-coach-1.2.0.plugin";
    private static final String EARLIER_PLUGIN_ID = "skillpilot-coach-v1";
    private static final String EARLIER_VERSION = "1.1.16";
    private static final byte[] PLUGIN_BYTES = "deterministic-plugin-fixture\n"
            .getBytes(StandardCharsets.UTF_8);

    @TempDir
    Path temporaryDirectory;

    @Test
    void servesTheCurrentPluginFromGeneratedClasspathResources() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        var manifest = mapper.readTree(Files.readString(Path.of(
                "../ai/claude/plugin/skillpilot-coach-v1/.claude-plugin/plugin.json")));
        var baseline = mapper.readTree(Files.readString(Path.of(
                "../ai/claude/plugin/skillpilot-coach-v1/release/contract-baseline.json")));
        DefaultResourceLoader loader = new DefaultResourceLoader();
        byte[] indexBytes = loader.getResource(ClaudeV1PluginPublicationController.DEFAULT_INDEX_LOCATION)
                .getContentAsByteArray();
        var plugin = mapper.readTree(indexBytes).path("plugins").get(0);
        assertEquals(manifest.path("version").asText(), plugin.path("version").asText());
        assertEquals(baseline.path("archive").path("sha256").asText(), plugin.path("sha256").asText());
        assertEquals(baseline.path("archive").path("bytes").asInt(), plugin.path("bytes").asInt());

        MockMvc mvc = MockMvcBuilders.standaloneSetup(
                new ClaudeV1PluginPublicationController(loader, mapper)).build();
        mvc.perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/index.json"))
                .andExpect(status().isOk())
                .andExpect(content().bytes(indexBytes))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("no-store")));
        byte[] artifactBytes = mvc.perform(get(plugin.path("downloadUrl").asText()))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("immutable")))
                .andReturn().getResponse().getContentAsByteArray();
        assertEquals(plugin.path("sha256").asText(), sha256(artifactBytes));
        assertEquals(plugin.path("bytes").asInt(), artifactBytes.length);
    }

    /**
     * The build keeps the published 1.2.0 and 1.2.1 archives beside the current candidate, so a
     * version cannot be bound to other bytes; the backend serves only the archive its index names.
     */
    @Test
    void retainsThePublishedArchiveInTheGeneratedClasspathWithoutServingIt() throws Exception {
        String[][] publishedArchives = {
            {"1.2.0", "01dda76db9e6fa64a1e95154208321febb6869ef5c86d9a1a94721ee33a64f2f", "51740"},
            {"1.2.1", "f98e76f6e195b5222711a27016e5a211aec543ff2a5f2755bfe5ddacad55142b", "144770"},
        };
        DefaultResourceLoader loader = new DefaultResourceLoader();
        ObjectMapper mapper = new ObjectMapper();
        var plugin = mapper.readTree(loader.getResource(ClaudeV1PluginPublicationController.DEFAULT_INDEX_LOCATION)
                .getContentAsByteArray()).path("plugins").get(0);
        MockMvc mvc = MockMvcBuilders.standaloneSetup(
                new ClaudeV1PluginPublicationController(loader, mapper)).build();
        for (String[] published : publishedArchives) {
            String version = published[0];
            String publishedDigest = published[1];
            String publishedPath = PLUGIN_ID + "/" + version + "/sha256-" + publishedDigest + "/"
                    + PLUGIN_ID + "-" + version + ".plugin";
            byte[] retained = loader.getResource(ClaudeV1PluginPublicationController.DEFAULT_RESOURCE_ROOT + publishedPath)
                    .getContentAsByteArray();
            assertEquals(Integer.parseInt(published[2]), retained.length);
            assertEquals(publishedDigest, sha256(retained));
            assertNotEquals(version, plugin.path("version").asText());
            mvc.perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/" + publishedPath))
                    .andExpect(status().isNotFound());
        }
    }

    @Test
    void servesValidatedIndexWithoutCachingOrSniffing() throws Exception {
        Fixture fixture = fixture();

        fixture.mockMvc().perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/index.json"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(content().json(fixture.indexJson()))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("no-store")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string(HttpHeaders.CONTENT_LENGTH,
                        Integer.toString(fixture.indexJson().getBytes(StandardCharsets.UTF_8).length)));
    }

    @Test
    void servesOnlyRegisteredVersionedArtifactWithImmutableHeaders() throws Exception {
        Fixture fixture = fixture();

        fixture.mockMvc().perform(get(fixture.downloadUrl()))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_OCTET_STREAM))
                .andExpect(content().bytes(PLUGIN_BYTES))
                .andExpect(header().string(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + FILENAME + "\""))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("max-age=31536000")))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("public")))
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("immutable")))
                .andExpect(header().string(HttpHeaders.ETAG, "\"sha256-" + fixture.sha256() + "\""))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string(HttpHeaders.CONTENT_LENGTH,
                        Integer.toString(PLUGIN_BYTES.length)));
    }

    @Test
    void rejectsUnknownVersionHashAndFilename() throws Exception {
        Fixture fixture = fixture();
        String base = ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/" + PLUGIN_ID;

        fixture.mockMvc().perform(get(base + "/1.0.1/sha256-" + fixture.sha256() + "/" + FILENAME))
                .andExpect(status().isNotFound());
        fixture.mockMvc().perform(get(base + "/" + VERSION + "/sha256-"
                        + "0".repeat(64) + "/" + FILENAME))
                .andExpect(status().isNotFound());
        fixture.mockMvc().perform(get(base + "/" + VERSION + "/sha256-"
                        + fixture.sha256() + "/another.plugin"))
                .andExpect(status().isNotFound());
    }

    @Test
    void failsClosedWhenRegisteredArtifactBytesDoNotMatchIndex() throws Exception {
        Fixture fixture = fixture();
        Files.writeString(fixture.artifactPath(), "tampered\n", StandardCharsets.UTF_8);

        fixture.mockMvc().perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/index.json"))
                .andExpect(status().isServiceUnavailable());
        fixture.mockMvc().perform(get(fixture.downloadUrl()))
                .andExpect(status().isServiceUnavailable());
    }

    @Test
    void failsClosedForUnknownIndexFields() throws Exception {
        Fixture fixture = fixture();
        Files.writeString(
                fixture.indexPath(),
                fixture.indexJson().replace("\"channel\": \"beta\",",
                        "\"channel\": \"beta\",\n  \"unexpected\": true,"),
                StandardCharsets.UTF_8);

        fixture.mockMvc().perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/index.json"))
                .andExpect(status().isServiceUnavailable());
    }

    @Test
    void failsClosedForNonCanonicalBetaRequirements() throws Exception {
        Fixture fixture = fixture();
        Files.writeString(
                fixture.indexPath(),
                fixture.indexJson().replace("\"plan\": \"claude-pro\"", "\"plan\": \"Claude Pro\""),
                StandardCharsets.UTF_8);

        fixture.mockMvc().perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/index.json"))
                .andExpect(status().isServiceUnavailable());
    }

    /**
     * The plugin's earlier name is history: an index that names it is never served. Its archive
     * lies at its own path with the bytes the index names, and with a version from 1.2.0 on the
     * name alone is the reason.
     */
    @Test
    void failsClosedForTheEarlierPluginName() throws Exception {
        for (String version : new String[] {EARLIER_VERSION, VERSION}) {
            Fixture fixture = fixture(EARLIER_PLUGIN_ID, version);

            fixture.mockMvc().perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/index.json"))
                    .andExpect(status().isServiceUnavailable());
            fixture.mockMvc().perform(get(fixture.downloadUrl()))
                    .andExpect(status().isServiceUnavailable());
        }
    }

    /** An archive of the earlier name that lies beside a valid current catalog is not served. */
    @Test
    void servesNoArchiveOfTheEarlierPluginNameBesideTheCurrentCatalog() throws Exception {
        Fixture fixture = fixture();
        String earlierFilename = EARLIER_PLUGIN_ID + "-" + EARLIER_VERSION + ".plugin";
        Path earlierArtifact = fixture.indexPath().getParent()
                .resolve(EARLIER_PLUGIN_ID)
                .resolve(EARLIER_VERSION)
                .resolve("sha256-" + fixture.sha256())
                .resolve(earlierFilename);
        Files.createDirectories(earlierArtifact.getParent());
        Files.write(earlierArtifact, PLUGIN_BYTES);

        fixture.mockMvc().perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/index.json"))
                .andExpect(status().isOk());
        fixture.mockMvc().perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH
                        + "/" + EARLIER_PLUGIN_ID + "/" + EARLIER_VERSION
                        + "/sha256-" + fixture.sha256() + "/" + earlierFilename))
                .andExpect(status().isNotFound());
    }

    /**
     * A version below 1.2.0 under the current name is a release of the earlier name with a new
     * label. Its paths and hashes agree with each other; the version alone refuses it.
     */
    @Test
    void failsClosedForAVersionBelowTheFirstOneOfTheCurrentName() throws Exception {
        for (String version : new String[] {"1.1.16", "1.1.99", "0.9.0", "1.2.0"}) {
            Fixture fixture = fixture(PLUGIN_ID, version);
            var expected = version.equals("1.2.0") ? status().isOk() : status().isServiceUnavailable();
            fixture.mockMvc().perform(get(ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH + "/index.json"))
                    .andExpect(expected);
            fixture.mockMvc().perform(get(fixture.downloadUrl())).andExpect(expected);
        }
    }

    private Fixture fixture() throws IOException {
        return fixture(PLUGIN_ID, VERSION);
    }

    private Fixture fixture(String pluginId, String version) throws IOException {
        String digest = sha256(PLUGIN_BYTES);
        String filename = pluginId + "-" + version + ".plugin";
        String downloadUrl = ClaudeV1PluginPublicationController.PUBLIC_BASE_PATH
                + "/" + pluginId + "/" + version + "/sha256-" + digest + "/" + filename;
        Path root = temporaryDirectory.resolve(pluginId + "-" + version).resolve("claude-plugin-publication");
        Path artifactPath = root
                .resolve(pluginId)
                .resolve(version)
                .resolve("sha256-" + digest)
                .resolve(filename);
        Files.createDirectories(artifactPath.getParent());
        Files.write(artifactPath, PLUGIN_BYTES);

        String indexJson = """
                {
                  "schemaVersion": 1,
                  "channel": "beta",
                  "preparedAt": "2026-08-25T06:30:00.000Z",
                  "plugins": [
                    {
                      "id": "%s",
                      "name": "SkillPilot Coach",
                      "version": "%s",
                      "status": "beta",
                      "filename": "%s",
                      "bytes": %d,
                      "sha256": "%s",
                      "downloadUrl": "%s",
                      "sourceUrl": "https://github.com/enpasos/skillpilot",
                      "privacyUrl": "https://mcp-claude.skillpilot.com/privacy",
                      "termsUrl": "https://skillpilot.com/legal",
                      "supportEmail": "support@skillpilot.com",
                      "requirements": {
                        "minimumAge": 18,
                        "plan": "claude-pro",
                        "installSurface": "claude-web",
                        "testedSurfaces": [],
                        "voiceMode": false
                      }
                    }
                  ]
                }
                """.formatted(
                        pluginId,
                        version,
                        filename,
                        PLUGIN_BYTES.length,
                        digest,
                        downloadUrl);
        Path indexPath = root.resolve("index.json");
        Files.writeString(indexPath, indexJson, StandardCharsets.UTF_8);

        ClaudeV1PluginPublicationController controller = new ClaudeV1PluginPublicationController(
                new DefaultResourceLoader(),
                new ObjectMapper(),
                indexPath.toUri().toString(),
                root.toUri().toString());
        return new Fixture(
                MockMvcBuilders.standaloneSetup(controller).build(),
                indexJson,
                downloadUrl,
                digest,
                indexPath,
                artifactPath);
    }

    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(exception);
        }
    }

    private record Fixture(
            MockMvc mockMvc,
            String indexJson,
            String downloadUrl,
            String sha256,
            Path indexPath,
            Path artifactPath) {
    }
}
