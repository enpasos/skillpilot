package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.landscape.LandscapeProperties;
import com.skillpilot.backend.landscape.LandscapeService;
import com.skillpilot.backend.landscape.SkillLandscape;
import com.skillpilot.backend.SkillpilotApplication;
import com.skillpilot.backend.controller.CurriculaController;
import com.skillpilot.backend.repository.CurriculumChampionRepository;
import com.skillpilot.backend.repository.LearnerRepository;
import com.skillpilot.backend.repository.MasteryRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class CourseQualityProfileServiceTest {
    @TempDir Path temp;
    private final ObjectMapper mapper = new SkillpilotApplication().objectMapper();
    private DeckResourceService decks;
    private CourseQualityProfileService service;
    private SkillLandscape course;
    private Path image;
    private Path cards;

    @BeforeEach
    void setUp() throws Exception {
        image = temp.resolve("scene.svg");
        cards = temp.resolve("cards.json");
        Files.writeString(image, "<svg>reviewed scene</svg>");
        Files.writeString(cards, "{\"cards\":[{\"id\":\"c1\",\"front\":\"Question\",\"back\":\"Answer\",\"originGoalIds\":[\"goal\"]}]}");
        decks = mock(DeckResourceService.class);
        when(decks.resolveDeckResource("deck", "cards.json")).thenReturn(new FileSystemResource(cards));
        var resources = new DefaultResourceLoader() {
            @Override public Resource getResource(String location) {
                return location.equals("classpath:static/assets/scene.en.svg")
                        ? new FileSystemResource(image) : super.getResource(location);
            }
        };
        service = new CourseQualityProfileService(mapper,
                new ChampionPracticeFingerprint(mapper, decks, resources), decks, mock(LandscapeService.class));
        course = mapper.readValue("""
                {"landscapeId":"course","title":"Course","description":"Edition", "learningUnitCoverage":"complete",
                 "goals":[
                  {"id":"unit","type":"cluster","contains":["goal","deck"],"learningUnit":{"unitId":"u","kind":"study"}},
                  {"id":"goal","type":"atomic","description":"Explain the method","resourceLinks":[
                   {"url":"https://example.org/source","urlEn":"/assets/scene.en.svg"}]},
                  {"id":"deck","type":"atomic","extendedData":{"vocabularySource":"cards.json"}}
                 ]}
                """, SkillLandscape.class);
        ObjectNode profile = mapper.createObjectNode();
        profile.put("schemaVersion", 1).put("profileId", "unit-course-v1").put("scope", "full");
        var levels = profile.putArray("levels");
        for (int i = 1; i <= 8; i++) {
            var level = levels.addObject().put("level", "M" + i)
                    .put("status", i <= 5 ? "verified" : i == 8 ? "planned" : "partial");
            level.putArray("evidence").add("https://example.org/review#M" + i);
        }
        course.setCourseQualityProfile(profile);
        profile.put("contentSha256", service.contentSha256(course));
    }

    @Test
    void projectsOnlyContiguousVerifiedEvidenceAndKeepsPlannedM8Separate() {
        var result = service.project(course);
        assertThat(result.bindingStatus()).isEqualTo("current");
        assertThat(result.highestVerifiedLevel()).isEqualTo("M5");
        assertThat(result.levels()).extracting(level -> level.status())
                .containsExactly("verified", "verified", "verified", "verified", "verified", "partial", "partial", "planned",
                        "planned");
        ((ObjectNode) course.getCourseQualityProfile().path("levels").get(1)).put("status", "partial");
        assertThat(service.project(course).highestVerifiedLevel()).isEqualTo("M1");
        assertThat(mapper.valueToTree(course).has("courseQualityProfile")).isFalse();
    }

    @Test
    void changedGoalOrUnitPlacementCannotKeepItsAward() throws Exception {
        course.getGoals().get(1).setDescription("Different independently performed method");
        assertStale();
        setUp();
        course.getGoals().getFirst().setContains(List.of("goal"));
        assertStale();
    }

    @Test
    void cardOriginMetadataAndEnglishIllustrationBytesAreBound() throws Exception {
        Files.writeString(cards, Files.readString(cards).replace("[\"goal\"]", "[\"other\"]"));
        assertStale();
        setUp();
        Files.writeString(image, "<svg>a different English illustration</svg>");
        assertStale();
        Files.delete(image);
        assertThat(service.project(course).bindingStatus()).isEqualTo("unavailable");
        assertThat(service.project(course).highestVerifiedLevel()).isNull();
    }

    @Test
    void partialScopeAndUnsubstantiatedClaimsCannotAwardFullMaturity() {
        ((ObjectNode) course.getCourseQualityProfile()).put("scope", "partial");
        assertThat(service.project(course).highestVerifiedLevel()).isNull();
        assertThat(service.project(course).levels().getFirst().status()).isEqualTo("partial");
        ((ObjectNode) course.getCourseQualityProfile()).put("scope", "full");
        ((ObjectNode) course.getCourseQualityProfile().path("levels").get(0)).putArray("evidence");
        assertThat(service.project(course).highestVerifiedLevel()).isNull();
        ((ObjectNode) course.getCourseQualityProfile().path("levels").get(7)).put("status", "verified");
        assertThat(service.project(course)).isNull();
    }

    @Test
    void missingProfileDoesNotInventCourseStagesOrReadAnyResources() {
        var unused = mock(ChampionPracticeFingerprint.class);
        var projection = new CourseQualityProfileService(mapper, unused, decks, mock(LandscapeService.class));
        course.setCourseQualityProfile(null);
        assertThat(projection.project(course)).isNull();
        verifyNoInteractions(unused);
    }

    static Stream<Path> publishedUnitCatalogs() throws Exception {
        Path root = Path.of("..").toAbsolutePath().normalize();
        return new ObjectMapper().readTree(root.resolve("scripts/config/unit-courses.json").toFile()).valueStream()
                .map(course -> root.resolve(course.path("directory").asText()).resolve(course.path("catalog").asText()))
                .filter(Files::isRegularFile);
    }

    @ParameterizedTest
    @MethodSource("publishedUnitCatalogs")
    void actualUnitCourseProfileBindsTheServedEditionAndItsRuntimeResources(Path catalog) throws Exception {
        Path root = Path.of("..").toAbsolutePath().normalize();
        Path courseDirectory = catalog.getParent().getParent();
        LandscapeProperties properties = new LandscapeProperties();
        properties.setDirectory(courseDirectory.resolve("json").toString());
        LandscapeService live = new LandscapeService(properties, mapper);
        SkillLandscape actual = live.getById(mapper.readTree(catalog.toFile()).path("landscapeId").asText());
        assertThat(actual).isNotNull();
        boolean linearAlgebra = "3bdc6a37-9468-50ab-aee4-0a6180db477b".equals(actual.getLandscapeId());
        if (linearAlgebra) assertThat(actual.getCourseQualityProfile()).isNotNull();
        if (actual.getCourseQualityProfile() == null) return;
        DeckResourceService actualDecks = new DeckResourceService(properties);
        var resources = new DefaultResourceLoader() {
            @Override public Resource getResource(String location) {
                return location.startsWith("classpath:static/assets/")
                        ? new FileSystemResource(courseDirectory.resolve(location.substring("classpath:".length())))
                        : super.getResource(location);
            }
        };
        var actualService = new CourseQualityProfileService(mapper,
                new ChampionPracticeFingerprint(mapper, actualDecks, resources), actualDecks, live);
        String current = actualService.contentSha256(actual);
        assertThat(current).as("All actual course resources are available").isNotNull();
        assertThat(actual.getCourseQualityProfile().path("contentSha256").asText())
                .as("Reviewed course changed: independently review the changed materials/evidence before updating "
                        + "courseQualityProfile.contentSha256; measured live digest is %s", current)
                .isEqualTo(current);
        var reports = mapper.readTree(root.resolve("docs/qa-ci/status/building-block-quality-status.json").toFile());
        var report = reports.path("courses").valueStream()
                .filter(row -> actual.getLandscapeId().equals(row.path("landscapeId").asText())).findFirst();
        // Keep the existing M9 regression for Linear Algebra. Other courses may still be gathering evidence.
        if (!linearAlgebra && report.filter(row -> row.path("awardedM9").asBoolean()).isEmpty()) return;
        assertThat(actualService.project(actual).highestVerifiedLevel()).isEqualTo("M7");
        assertThat(actualService.project(actual).levels()).extracting(level -> level.status())
                .endsWith("verified", "planned", "planned");
        var publication = new RepositoryCurriculumQualitySnapshotProvider(mapper);
        var curricula = new CurriculaService(live, mock(MasteryRepository.class), mock(LearnerRepository.class),
                mock(CurriculumChampionRepository.class), mock(GitHubStatsService.class), mock(LearnerService.class),
                mock(CompositionViewService.class), mapper, publication);
        ReflectionTestUtils.setField(curricula, "courseQualityProfileService", actualService);
        curricula.refreshMetrics();
        var mvc = MockMvcBuilders.standaloneSetup(new CurriculaController(curricula))
                .setMessageConverters(new MappingJackson2HttpMessageConverter(mapper)).build();
        // The maturity test pins the edition. Check the HTTP counts against the served catalog independently.
        var goals = actual.getGoals();
        int units = Math.toIntExact(goals.stream().filter(g -> g.getLearningUnit() != null).count());
        int understanding = Math.toIntExact(goals.stream().filter(g -> "curricularAtomic".equals(g.getSemanticKind())).count());
        int assessments = Math.toIntExact(goals.stream().filter(g -> g.getExamData() != null).count());
        int blocks = report.orElseThrow().path("buildingBlocks").size();
        var observed = new java.util.ArrayList<com.fasterxml.jackson.databind.JsonNode>();
        for (String endpoint : List.of("/api/ui/curricula", "/api/ui/hall-of-fame")) {
            var result = mvc.perform(get(endpoint))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.bindingStatus").value("current"))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.highestVerifiedLevel").value("M9"))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.levels[7].status").value("verified"))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.levels[8].status").value("verified"))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.buildingBlocks.blocks").value(blocks))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.buildingBlocks.awardedBlocks").value(blocks))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.centralAward.offeringId").value(actual.getLandscapeId()))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.centralAward.units").value(units))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.centralAward.understandingGoals").value(understanding))
                    .andExpect(jsonPath("$.curricula[0].courseQualityProfile.centralAward.assessments").value(assessments))
                    .andExpect(jsonPath("$.curricula[0].title").value(actual.getTitle()))
                    .andExpect(jsonPath("$.curricula[0].titleEn").value(actual.getTitleEn())).andReturn();
            observed.add(mapper.readTree(result.getResponse().getContentAsByteArray()).path("curricula").get(0));
        }
        assertThat(observed.getFirst()).isEqualTo(observed.getLast());
        assertThat(observed.getFirst().path("qualityStatus").asText()).isNotEqualTo("human_trial_completed");
        assertThat(observed.getFirst().path("humanTrial").path("state").asText()).isNotEqualTo("completed");
    }

    private void assertStale() {
        var result = service.project(course);
        assertThat(result.bindingStatus()).isEqualTo("stale");
        assertThat(result.highestVerifiedLevel()).isNull();
        assertThat(result.levels().getFirst().status()).isEqualTo("not_evidenced");
    }
}
