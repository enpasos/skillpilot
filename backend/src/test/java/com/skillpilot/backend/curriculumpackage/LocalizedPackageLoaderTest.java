package com.skillpilot.backend.curriculumpackage;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.mock;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.skillpilot.backend.ai.CoachStateProjection;
import com.skillpilot.backend.ai.CoachToolFacade;
import com.skillpilot.backend.api.FrontierGoal;
import com.skillpilot.backend.api.GoalSourceLink;
import com.skillpilot.backend.api.UnifiedLearnerStateResponse;
import com.skillpilot.backend.curriculumpackage.CurriculumPackageTestFixture.Fixture;
import com.skillpilot.backend.service.LearnerService;
import com.skillpilot.backend.landscape.LearningGoal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class LocalizedPackageLoaderTest {
    private static final String SCHEMA = "https://skillpilot.com/schemas/curriculum-package/v1.5/";
    private static final String CAPABILITY = "localizedResourceLinksAndRubricsV1";
    private static final String LAND = "data/canonical/landscape.json";
    private static final String INDEX = "data/resources/resource-index.json";
    private static final String CAT = "data/runtime/catalog.json";
    private static final Path INPUT = Path.of("../contracts/curriculum-package/v1.5/fixtures/language-editions");
    private static final String IMAGE_OWNER = "42eba5b2-da61-4d24-8fd1-16a3cd8cca8a";
    private static final String ASSESSMENT = "b329699e-91de-4e31-bb5f-563e41af0c16";
    private static final ObjectMapper MAPPER = new ObjectMapper();
    @TempDir Path temp;

    private static ObjectNode goal(JsonNode landscape, String id) {
        for (JsonNode candidate : landscape.path("goals")) {
            if (id.equals(candidate.path("id").asText())) return (ObjectNode) candidate;
        }
        throw new AssertionError("Missing fixture goal " + id);
    }

    private static LearningGoal goal(PackageCurriculumDomainState domain, String id) {
        return domain.landscapes().getFirst().getGoals().stream().filter(g -> id.equals(g.getId())).findFirst().orElseThrow();
    }

    // Build the three wire documents separately from the producer using its public authored specimen.
    private Fixture fixture(String status) throws Exception {
        var helper = new CurriculumPackageTestFixture(MAPPER);
        var source = MAPPER.readTree(INPUT.resolve("source.json").toFile());
        Fixture f = helper.mutablePackage(temp.resolve(UUID.randomUUID().toString()),
                CurriculumPackageTestFixture.PackageSpec.packageSpec("localized", 'd', source.path("landscapeId").asText()));
        var goal = goal(source, IMAGE_OWNER);
        String owner = goal.path("id").asText();
        ObjectNode image = (ObjectNode) goal.path("resourceLinks").get(0);
        image.put("reviewStatusEn", status);
        JsonNode tool = goal.path("resourceLinks").get(1);
        String primaryId = "goal-resource:" + owner + ":0";
        String englishId = primaryId + ":en";
        String toolId = "goal-resource:" + owner + ":1";

        ObjectNode land = f.read(LAND);
        String landscapeId = land.path("landscapeId").asText();
        land.put("$schema", SCHEMA + "compiled-landscape.schema.json").put("landscapeFormatVersion", "1.5");
        land.withArray("goals").add(goal).add(goal(source, ASSESSMENT));

        ObjectNode index = f.read(INDEX);
        index.put("$schema", SCHEMA + "resource-index.schema.json").put("indexFormatVersion", "1.5");
        var rows = index.putArray("resources");
        var primary = rows.addObject().put("resourceId", primaryId).put("order", 0).put("ownerGoalId", owner)
                .put("landscapeId", landscapeId).put("resourceKind", "goal-visualization").put("delivery", "embedded")
                .put("runtimeRequired", true).put("mediaType", "image/png").put("language", "de");
        for (String key : List.of("role", "title", "description", "altText", "license", "provider", "reviewStatus", "resourceType")) {
            primary.set(key, image.get(key));
        }
        var en = primary.deepCopy();
        for (String key : List.of("title", "description", "altText")) en.set(key, image.get(key + "En"));
        en.put("resourceId", englishId).put("edition", "en").put("language", "en").put("reviewStatus", status);
        rows.add(en);
        for (String key : List.of("titleEn", "descriptionEn", "altTextEn", "urlEn", "reviewStatusEn")) primary.set(key, image.get(key));
        primary.put("englishResourceId", englishId);
        var toolRow = rows.addObject().put("resourceId", toolId).put("order", 1).put("ownerGoalId", owner)
                .put("landscapeId", landscapeId).put("resourceKind", "tool").put("delivery", "external")
                .put("runtimeRequired", false).put("mediaType", "text/html").put("language", "de");
        for (String key : List.of("title", "description", "titleEn", "resourceType", "provider")) toolRow.set(key, tool.get(key));
        toolRow.set("externalUrl", tool.get("url"));
        toolRow.putNull("bytes").putNull("sha256");

        ObjectNode catalog = f.read(CAT);
        catalog.put("$schema", SCHEMA + "runtime-catalog.schema.json").put("catalogVersion", "1.5")
                .put("runtimeContractVersion", "1.5").putArray("learningUnitReviews");
        catalog.withArray("capabilities").add("learningUnitsV1").add("assessmentMaterialsV1").add(CAPABILITY);
        var resources = catalog.putArray("resources");
        var files = f.manifest.withArray("files");
        ObjectNode originalFile = null;
        for (JsonNode file : files) {
            if ("binary-asset".equals(file.path("role").asText())) originalFile = (ObjectNode) file;
        }
        for (var entry : List.of(primary, en, toolRow)) {
            String id = entry.path("resourceId").asText();
            var advertised = resources.addObject().put("resourceId", id).put("landscapeId", landscapeId).put("goalId", owner);
            for (String key : List.of("delivery", "runtimeRequired", "mediaType")) advertised.set(key, entry.get(key));
            if (entry == toolRow) {
                advertised.put("resourceKind", "external-tool").set("externalUrl", tool.get("url"));
                continue;
            }
            String url = image.path(entry == en ? "urlEn" : "url").asText();
            String path = url.substring(1);
            byte[] bytes = Files.readAllBytes(INPUT.resolve(path));
            Files.createDirectories(f.root.resolve(path).getParent());
            Files.write(f.root.resolve(path), bytes);
            ObjectNode file = entry == en ? originalFile.deepCopy() : originalFile;
            file.put("path", path).withObject("/semanticBinding").put("resourceId", id);
            if (entry == en) {
                files.add(file);
                advertised.put("edition", "en");
            }
            entry.put("artifactPath", path).put("publicUrl", url).put("bytes", bytes.length)
                    .put("sha256", CurriculumPackageFileReader.sha256(bytes));
            advertised.put("resourceKind", "goal-visualization").put("artifactPath", path);
        }
        f.write(LAND, land);
        f.write(CAT, catalog);
        f.write(INDEX, index);
        f.manifest.put("runtimeContractVersion", "1.5").put("releaseProfile", "full-standalone-v1.5");
        return f;
    }

    @ParameterizedTest @ValueSource(strings = {"accepted", "pending"})
    void servesExactEditionsAndChoosesCoachLanguagePerFileAndRubricStep(String status) throws Exception {
        var f = fixture(status);
        var snapshot = f.loader().load();
        var reader = new CurriculumPackageArtifactReader(new CurriculumPackageFileReader());
        var domain = PackageCurriculumDomainState.load(snapshot, reader, MAPPER);
        var resources = PackageCurriculumResourceState.load(snapshot, domain, reader);
        var owner = goal(domain, IMAGE_OWNER);
        var exam = goal(domain, ASSESSMENT);
        assertThat(exam.getRequires()).containsExactly(owner.getId());
        var links = owner.getResourceLinks().stream().map(link -> MAPPER.convertValue(link, GoalSourceLink.class)).toList();
        var frontier = new FrontierGoal(owner.getId(), owner.getTitle(), owner.getDescription(), "atomic", "tutor", null, "",
                List.of(), links, null, null, null, null, false);
        var de = CoachStateProjection.inLanguage(frontier, "de").resourceLinks().getFirst();
        var english = CoachStateProjection.inLanguage(frontier, "en").resourceLinks();
        var projected = english.getFirst();
        assertThat(projected.title()).isEqualTo("Mark");
        assertThat(projected.altText()).isEqualTo("A dot on white.");
        assertThat(projected.description()).isEqualTo("Marked grid point.");
        assertThat(english.get(1).title()).isEqualTo("Annotation");
        assertThat(english.get(1).description()).isEqualTo("Ein Rasterpunkt.");
        assertThat(de.title()).isEqualTo("Markierung");
        assertThat(projected.url()).isEqualTo(status.equals("accepted") ? de.urlEn() : de.url());
        assertThat(projected.reviewStatus()).isEqualTo(status.equals("accepted") ? "accepted" : "pilot");
        for (String url : List.of(de.url(), de.urlEn())) {
            var resolved = resources.resolvePublicAsset(url).orElseThrow();
            assertThat(resolved.bytes()).isEqualTo(Files.readAllBytes(INPUT.resolve(url.substring(1))));
            assertThat(resolved.href()).endsWith(url.equals(de.url()) ? ":0" : ":0:en");
        }
        var learner = mock(LearnerService.class);
        var facade = new CoachToolFacade(learner, null, new CoachStateProjection("https://example.org"), null);
        var activeExam = new FrontierGoal(exam.getId(), exam.getTitle(), exam.getDescription(), "atomic", "exam", null, "",
                List.of(), List.of(), null, null, null, exam.getExamData(), true);
        var state = new UnifiedLearnerStateResponse("test", null, List.of(), null, List.of(), List.of(),
                java.util.Set.of(), "exam", activeExam, null);
        var evaluation = facade.getExamEvaluation("test", new CoachToolFacade.ExamEvaluationRequest(exam.getId()), state);
        assertThat(evaluation.scoring().inLanguage("de").steps()).extracting(CoachToolFacade.ExamScoringStep::description)
                .containsExactly("Punkt benannt.", "Form beschrieben.");
        assertThat(evaluation.scoring().inLanguage("en").steps()).extracting(CoachToolFacade.ExamScoringStep::description)
                .containsExactly("The dot is named.", "Form beschrieben.");
        Files.write(f.root.resolve(de.urlEn().substring(1)), new byte[] { 1, 2, 3 });
        assertThatThrownBy(() -> resources.resolvePublicAsset(de.urlEn())).isInstanceOf(CurriculumPackageException.class);
    }

    private static ObjectNode englishBookReview() throws Exception {
        ObjectNode source = (ObjectNode) MAPPER.readTree(INPUT.resolve("image-qa.json").toFile()).path("records").get(1);
        return bookReview(source);
    }

    private static ObjectNode bookReview(ObjectNode source) throws Exception {
        // The published hash binds the entire original source record, including fields omitted from the wire.
        var sorted = new java.util.TreeMap<String, JsonNode>();
        source.properties().forEach(entry -> sorted.put(entry.getKey(), entry.getValue()));
        String hash = CurriculumPackageFileReader.sha256(MAPPER.writeValueAsBytes(sorted));
        var review = MAPPER.createObjectNode().put("sourceRecordSha256", "sha256:" + hash);
        for (String field : List.of("landscapeId", "goalId", "language", "imageUrl", "assetSha256",
                "humanApproved", "humanIssueIdentified")) review.set(field, source.get(field));
        return review;
    }

    @ParameterizedTest @ValueSource(booleans = {false, true})
    void bookRecordForExactEnglishBytesKeepsThePendingCoachImagePending(boolean syntheticBookApproval) throws Exception {
        var f = fixture("pending");
        var index = f.read(INDEX);
        var review = englishBookReview();
        assertThat(review.path("humanApproved").asText()).isEqualTo("no");
        assertThat(review.path("humanIssueIdentified").asText()).isEqualTo("no");
        if (syntheticBookApproval) {
            var source = (ObjectNode) MAPPER.readTree(INPUT.resolve("image-qa.json").toFile()).path("records").get(1);
            review = bookReview(source.put("humanApproved", "yes"));
        }
        ((ObjectNode) index.withArray("resources").get(1)).set("goalBookQa", review);
        f.write(INDEX, index);
        var snapshot = f.loader().load();
        var domain = PackageCurriculumDomainState.load(snapshot,
                new CurriculumPackageArtifactReader(new CurriculumPackageFileReader()), MAPPER);
        var link = MAPPER.convertValue(goal(domain, IMAGE_OWNER).getResourceLinks().getFirst(), GoalSourceLink.class);
        assertThat(link.inLanguage("en").url()).isEqualTo(link.url());
        assertThat(link.reviewStatusEn()).isEqualTo("pending");
    }

    @ParameterizedTest @ValueSource(strings = {"landscapeId", "goalId", "language", "imageUrl", "assetSha256",
            "sourceRecordSha256", "humanApproved", "humanIssueIdentified", "missingStatus", "extraField", "null",
            "primary", "external"})
    void bookEvidenceMustBelongToTheExactEnglishVisualization(String defect) throws Exception {
        var f = fixture("pending");
        var index = f.read(INDEX);
        var row = (ObjectNode) index.withArray("resources").get(1);
        var review = englishBookReview();
        switch (defect) {
            case "landscapeId" -> review.put("landscapeId", "other-landscape");
            case "goalId" -> review.put("goalId", ASSESSMENT);
            case "language" -> review.put("language", "de");
            case "imageUrl" -> review.set("imageUrl", index.at("/resources/0/publicUrl"));
            case "assetSha256" -> review.put("assetSha256", "sha256:" + index.at("/resources/0/sha256").asText());
            case "sourceRecordSha256" -> review.put("sourceRecordSha256", "sha256:" + "G".repeat(64));
            case "humanApproved" -> review.put("humanApproved", true);
            case "humanIssueIdentified" -> review.put("humanIssueIdentified", "unknown");
            case "missingStatus" -> review.remove("humanApproved");
            case "extraField" -> review.put("generatedApproval", "yes");
            case "null" -> review = null;
            case "primary" -> row = (ObjectNode) index.withArray("resources").get(0);
            case "external" -> row = (ObjectNode) index.withArray("resources").get(2);
            default -> throw new AssertionError(defect);
        }
        row.set("goalBookQa", review);
        f.write(INDEX, index);
        assertThatThrownBy(() -> f.loader().load()).isInstanceOf(CurriculumPackageException.class);
    }

    @Test
    void translatedTextCanUseTheSinglePrimaryFile() throws Exception {
        var f = fixture("pending");
        var index = f.read(INDEX);
        var cat = f.read(CAT);
        var land = f.read(LAND);
        var row = (ObjectNode) index.withArray("resources").get(0);
        row.remove(List.of("englishResourceId", "urlEn", "reviewStatusEn"));
        index.withArray("resources").remove(1);
        cat.withArray("resources").remove(1);
        var goal = goal(land, IMAGE_OWNER);
        var link = (ObjectNode) goal.path("resourceLinks").get(0);
        String englishPath = link.path("urlEn").asText().substring(1);
        link.remove(List.of("urlEn", "reviewStatusEn"));
        f.manifest.withArray("files").removeIf(file -> englishPath.equals(file.path("path").asText()));
        f.write(INDEX, index);
        f.write(CAT, cat);
        f.write(LAND, land);
        var snapshot = f.loader().load();
        var domain = PackageCurriculumDomainState.load(snapshot,
                new CurriculumPackageArtifactReader(new CurriculumPackageFileReader()), MAPPER);
        var loaded = goal(domain, IMAGE_OWNER).getResourceLinks().getFirst();
        var en = MAPPER.convertValue(loaded, GoalSourceLink.class).inLanguage("en");
        assertThat(en.title()).isEqualTo("Mark");
        assertThat(en.url()).isEqualTo(link.path("url").asText());
        assertThat(en.reviewStatus()).isEqualTo("pilot");
    }

    @Test
    void englishImageWithBlankTranslationUsesThePrimaryLabel() throws Exception {
        var f = fixture("pending");
        var index = f.read(INDEX);
        var land = f.read(LAND);
        var primary = (ObjectNode) index.withArray("resources").get(0);
        var english = (ObjectNode) index.withArray("resources").get(1);
        var link = (ObjectNode) goal(land, IMAGE_OWNER).path("resourceLinks").get(0);
        primary.put("titleEn", "\u00a0");
        link.put("titleEn", "\u00a0");
        english.set("title", primary.get("title"));
        f.write(INDEX, index);
        f.write(LAND, land);
        var snapshot = f.loader().load();
        var domain = PackageCurriculumDomainState.load(snapshot,
                new CurriculumPackageArtifactReader(new CurriculumPackageFileReader()), MAPPER);
        var loaded = MAPPER.convertValue(goal(domain, IMAGE_OWNER).getResourceLinks().getFirst(), GoalSourceLink.class);
        assertThat(loaded.titleEn()).isEqualTo("\u00a0");
        assertThat(loaded.inLanguage("en").title()).isEqualTo(loaded.title());
    }

    @Test
    void externalEnglishImageAuthoritiesMatchTheProducer() throws Exception {
        JsonNode cases = MAPPER.readTree(INPUT.resolve("external-images.json").toFile());
        for (var entry : cases.path("accepted")) {
            String address = entry.textValue();
            assertThat(PackageLanguageEditions.externalImageEditionUrl(address, "example")).isEqualTo(address);
        }
        for (var entry : cases.path("rejected")) {
            assertThatThrownBy(() -> PackageLanguageEditions.externalImageEditionUrl(entry.textValue(), "example"))
                    .as(entry.textValue()).isInstanceOf(CurriculumPackageException.class);
        }
        assertThat(JsonCurriculumPackageLoader.normalizeExternalUrl("HTTPS://example.org/Größe.png", "legacy"))
                .isEqualTo("HTTPS://example.org/Gr%C3%B6%C3%9Fe.png");
    }

    @ParameterizedTest @ValueSource(strings = {"https://example.org/grid-en.png",
            "https://schule.example:8443/Physik/Größe.png", "http://example.org/grid-en.png"})
    void externalImagesUseTheirOwnHttpsLinkAndReview(String englishUrl) throws Exception {
        var f = fixture("pending");
        var index = f.read(INDEX);
        var land = f.read(LAND);
        var resource = (ObjectNode) index.withArray("resources").get(2);
        var goal = goal(land, IMAGE_OWNER);
        var link = (ObjectNode) goal.path("resourceLinks").get(1);
        for (var node : List.of(resource, link)) {
            node.put("resourceType", "image").put("urlEn", englishUrl).put("reviewStatusEn", "released");
        }
        f.write(INDEX, index);
        f.write(LAND, land);
        if (englishUrl.startsWith("http:")) {
            assertThatThrownBy(() -> f.loader().load()).hasMessageContaining("unsafe externalUrl");
        } else {
            var snapshot = f.loader().load();
            var reader = new CurriculumPackageArtifactReader(new CurriculumPackageFileReader());
            var domain = PackageCurriculumDomainState.load(snapshot, reader, MAPPER);
            var loaded = goal(domain, IMAGE_OWNER).getResourceLinks().get(1);
            assertThat(MAPPER.convertValue(loaded, GoalSourceLink.class).inLanguage("en").url()).isEqualTo(englishUrl);
            var catalog = new CurriculumCatalogService(snapshot, PackageCurriculumResourceState.load(snapshot, domain, reader),
                    PackageSourceEvidenceState.load(snapshot, domain, reader, MAPPER)).getCatalog();
            assertThat(catalog.resources()).anySatisfy(entry -> {
                assertThat(entry.resourceId()).isEqualTo(resource.path("resourceId").textValue() + ":en");
                assertThat(entry.ownerGoalId()).isEqualTo(IMAGE_OWNER);
                assertThat(entry.href()).isEqualTo(englishUrl);
            });
        }
    }

    @ParameterizedTest @ValueSource(booleans = {true, false})
    void localAssessmentImageUsesAnIndependentlyInventoriedStimulus(boolean inventoried) throws Exception {
        var f = fixture("pending");
        var index = f.read(INDEX);
        var cat = f.read(CAT);
        var land = f.read(LAND);
        var goal = goal(land, ASSESSMENT);
        var link = (ObjectNode) goal(land, IMAGE_OWNER).withArray("resourceLinks").remove(1);
        goal.withArray("resourceLinks").add(link);
        String url = "/assets/assessment-materials/test/point.svg";
        String english = "/assets/assessment-materials/test/point-en.svg";
        link.put("type", "assessment-material").put("resourceType", "image").put("url", url)
                .put("urlEn", english).put("reviewStatusEn", "approved");
        ((ObjectNode) goal.path("examData")).put("taskContent", "![](" + url + ")")
                .put("taskContentEn", "![](" + english + ")").put("reviewStatus", "released");
        var row = (ObjectNode) index.withArray("resources").get(2);
        var advertised = (ObjectNode) cat.withArray("resources").get(2);
        for (int i = 0; i < (inventoried ? 2 : 1); i++) {
            var item = i == 0 ? row : index.withArray("resources").addObject();
            var entry = i == 0 ? advertised : cat.withArray("resources").addObject();
            var id = "assessment:test:" + i;
            String address = i == 0 ? url : english;
            String path = address.substring(1);
            byte[] svg = ("<svg xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"" + i
                    + "\" cy=\"0\" r=\"1\"/></svg>").getBytes(java.nio.charset.StandardCharsets.UTF_8);
            for (var node : List.of(entry, item)) {
                node.remove("externalUrl");
                node.put("resourceId", id).put("landscapeId", land.path("landscapeId").asText())
                        .put("resourceKind", "assessment-material").put("delivery", "embedded").put("runtimeRequired", true)
                        .put("artifactPath", path).put("mediaType", "image/svg+xml");
            }
            entry.put("goalId", goal.path("id").asText());
            item.put("order", i).put("ownerGoalId", goal.path("id").asText()).put("resourceType", "image")
                    .put("publicUrl", address).put("bytes", svg.length).put("sha256", CurriculumPackageFileReader.sha256(svg));
            if (i == 0) item.put("urlEn", english).put("reviewStatusEn", "approved");
            Files.createDirectories(f.root.resolve(path).getParent());
            Files.write(f.root.resolve(path), svg);
            ObjectNode binary = null;
            for (JsonNode file : f.manifest.withArray("files")) {
                if ("binary-asset".equals(file.path("role").asText())) { binary = ((ObjectNode) file).deepCopy(); break; }
            }
            binary.put("path", path).put("mediaType", "image/svg+xml").withObject("/semanticBinding").put("resourceId", id);
            f.manifest.withArray("files").add(binary);
        }
        f.write(INDEX, index);
        f.write(CAT, cat);
        f.write(LAND, land);
        if (!inventoried) {
            assertThatThrownBy(() -> f.loader().load()).hasMessageContaining("missing from the embedded assessment materials");
            return;
        }
        var snapshot = f.loader().load();
        var reader = new CurriculumPackageArtifactReader(new CurriculumPackageFileReader());
        var domain = PackageCurriculumDomainState.load(snapshot, reader, MAPPER);
        var state = PackageCurriculumResourceState.load(snapshot, domain, reader);
        var loaded = goal(domain, ASSESSMENT).getResourceLinks().getFirst();
        assertThat(MAPPER.convertValue(loaded, GoalSourceLink.class).inLanguage("en").url()).isEqualTo(english);
        assertThat(state.resolvePublicAsset(english).orElseThrow().bytes()).isEqualTo(Files.readAllBytes(f.root.resolve(english.substring(1))));
        row.set("goalBookQa", englishBookReview());
        f.write(INDEX, index);
        assertThatThrownBy(() -> f.loader().load()).hasMessageContaining("only to the embedded English goal visualization");
    }

    @ParameterizedTest @ValueSource(strings = {"missingEn", "orphan", "owner", "order", "landscape", "url", "status",
            "enSha", "mainBytes", "catalogEdition", "localText", "rubric", "schema", "indexVersion", "capability", "profile"})
    void rejectsEditionDriftEvenWithNewManifestHashes(String defect) throws Exception {
        var f = fixture("pending");
        var index = f.read(INDEX);
        var catalog = f.read(CAT);
        var land = f.read(LAND);
        var rows = index.withArray("resources");
        var main = (ObjectNode) rows.get(0);
        var en = (ObjectNode) rows.get(1);
        var goal = goal(land, IMAGE_OWNER);
        switch (defect) {
            case "missingEn" -> main.put("englishResourceId", "missing");
            case "orphan" -> main.remove(List.of("englishResourceId", "urlEn", "reviewStatusEn"));
            case "owner" -> en.put("ownerGoalId", "another");
            case "order" -> en.put("order", 3);
            case "landscape" -> en.put("landscapeId", "other");
            case "url" -> main.put("urlEn", main.path("publicUrl").asText());
            case "status" -> en.put("reviewStatus", "accepted");
            case "enSha" -> en.put("sha256", "9".repeat(64));
            case "mainBytes" -> main.put("bytes", 1);
            case "catalogEdition" -> ((ObjectNode) catalog.withArray("resources").get(1)).remove("edition");
            case "localText" -> ((ObjectNode) goal.withArray("resourceLinks").get(0)).put("titleEn", "Unbound text");
            case "rubric" -> ((ObjectNode) goal(land, ASSESSMENT).at("/examData/scoring/steps/0")).put("descriptionEn", 7);
            case "schema" -> land.put("$schema", SCHEMA.replace("1.5", "1.3") + "compiled-landscape.schema.json");
            case "indexVersion" -> index.put("indexFormatVersion", "1.3");
            case "capability" -> catalog.withArray("capabilities").remove(catalog.withArray("capabilities").size() - 1);
            case "profile" -> f.manifest.put("releaseProfile", "full-standalone-v1.3");
            default -> throw new AssertionError(defect);
        }
        f.write(INDEX, index);
        f.write(CAT, catalog);
        f.write(LAND, land);
        assertThatThrownBy(() -> f.loader().load()).isInstanceOf(CurriculumPackageException.class);
    }
}
