package com.skillpilot.backend.curriculumpackage;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.landscape.GoalMappingService;
import com.skillpilot.backend.landscape.LandscapeService;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.Map;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;

/**
 * Loads the real content-addressed Mathematics store produced earlier by the
 * repository-wide conformance lane. Standalone backend jobs skip this test because
 * their checkout intentionally has no 1.7-GB release artifact.
 */
class ProvisionedCurriculumPackageConformanceTest {
    private static final String PACKAGE_ID = "org.skillpilot.curriculum.de.gymnasium.mathematik";
    private static final String PACKAGE_VERSION = "0.1.0-runtime.1";

    @Test
    void loadsTheRealProvisionedMathematicsReleaseWithoutRepositoryDiscovery() {
        String configuredStore = System.getenv("SKILLPILOT_CONFORMANCE_PACKAGE_STORE");
        Assumptions.assumeTrue(
                configuredStore != null && !configuredStore.isBlank(),
                "real package store is supplied only by repository-wide conformance");
        Path store = Path.of(configuredStore).toAbsolutePath().normalize();
        assertThat(store.resolve("locks/active.json")).as("configured package store active lock").isRegularFile();

        CurriculumPackageProperties properties = new CurriculumPackageProperties();
        properties.setSource(CurriculumSourceMode.PACKAGE);
        properties.setConsumerVersion("0.1.0");
        properties.getPackages().setStoreDirectory(store.toString());
        CurriculumPackageFileReader reader = new CurriculumPackageFileReader();
        ObjectMapper mapper = new ObjectMapper();
        CurriculumPackageRepository repository = new FileSystemCurriculumPackageRepository(
                properties, mapper, reader);

        CurriculumRuntimeSnapshot snapshot = new JsonCurriculumPackageLoader(
                properties, repository, reader, mapper).load();

        assertThat(snapshot.packages()).hasSize(1);
        var activePackage = snapshot.packages().getFirst();
        assertThat(activePackage.packageId()).isEqualTo(PACKAGE_ID);
        assertThat(activePackage.packageVersion()).isEqualTo(PACKAGE_VERSION);
        assertThat(activePackage.releaseId()).isEqualTo(PACKAGE_ID + "@" + PACKAGE_VERSION);
        assertThat(activePackage.contentDigest())
                .isEqualTo("sha256:cb9cafae8dfda1a242da6ab1d4b0f6b2cf1e1de6fe640e55ccee6ca71d4b47e4");
        assertThat(activePackage.capabilities()).contains(
                "learningUnitsV1", "assessmentMaterialsV1", "localizedResourceLinksAndRubricsV1");
        assertThat(snapshot.rootLandscapeIds()).hasSize(1);
        assertThat(snapshot.landscapesById()).hasSize(1);
        assertThat(snapshot.viewsById()).hasSize(100);
        assertThat(snapshot.offeringsById()).hasSize(140);
        assertThat(snapshot.decksByKey()).hasSize(14);
        assertThat(snapshot.resourcesById()).hasSize(1311);
        assertThat(snapshot.resourcesByPublicUrl()).hasSize(1235);
        long cardCount = snapshot.decksByKey().values().stream().mapToLong(deck -> {
            try {
                return mapper.readTree(deck.json()).path("cards").size();
            } catch (java.io.IOException error) {
                throw new AssertionError("real package deck is not readable JSON", error);
            }
        }).sum();
        // The renewal script counts the cards of both languages.
        assertThat(cardCount).isEqualTo(778);
        assertThat(snapshot.resourcesById().values())
                .filteredOn(resource -> resource.delivery().equals("embedded"))
                .hasSize(1235);
        // Path B replaces three diagrams, including one JPEG now delivered as a PNG.
        assertThat(snapshot.resourcesById().values().stream()
                        .filter(resource -> resource.delivery().equals("embedded"))
                        .map(CurriculumRuntimeSnapshot.ResourceDescriptor::artifact)
                        .mapToLong(CurriculumRuntimeSnapshot.Artifact::bytes)
                        .sum())
                .isEqualTo(1_088_468_370L);
        assertThat(snapshot.resourcesById().values().stream()
                        .filter(resource -> resource.delivery().equals("embedded"))
                        .filter(resource -> resource.mediaType().equals("image/jpeg"))
                        .count())
                .isEqualTo(735);
        assertThat(snapshot.resourcesById().values().stream()
                        .filter(resource -> resource.delivery().equals("embedded"))
                        .filter(resource -> resource.mediaType().equals("image/png"))
                        .count())
                .isEqualTo(476);
        assertThat(snapshot.resourcesById().values().stream()
                        .filter(resource -> resource.delivery().equals("embedded"))
                        .filter(resource -> resource.mediaType().equals("image/svg+xml"))
                        .count())
                .isEqualTo(24);
        assertThat(snapshot.artifactsByKey()).hasSize(1851);
        assertThat(snapshot.artifactsByRole().get("mapping"))
                .singleElement()
                .satisfies(artifact -> {
                    assertThat(artifact.runtimeRequired()).isFalse();
                    assertThat(artifact.normalizationRole()).isEqualTo("source-to-canonical-mappings");
                });
        assertThat(snapshot.artifactsByRole().get("quality-evidence"))
                .singleElement()
                .satisfies(artifact -> assertThat(artifact.runtimeRequired()).isFalse());
        assertThat(snapshot.definitionCount()).isEqualTo(4262);

        PackageCompositionViewState compositionViews = PackageCompositionViewState.load(snapshot, mapper);
        assertThat(compositionViews.generationSha256()).isEqualTo(snapshot.generationSha256());
        assertThat(compositionViews.viewsById()).hasSize(100);
        assertThat(compositionViews.offeringsById()).hasSize(140);
        assertThat(compositionViews.defaultOfferingsByLandscapeId())
                .containsOnlyKeys("68a8ac50-f5f5-4e24-8aa9-5e408ca01ced");
        snapshot.offeringsById().values().forEach(offering -> {
            PackageCompositionViewState.ResolvedView byId =
                    compositionViews.resolveOffering(offering.offeringId());
            PackageCompositionViewState.ResolvedView byScope =
                    compositionViews.resolve(offering.landscapeId(), offering.scope());
            assertThat(byId).isNotNull().isEqualTo(byScope);
            assertThat(byId.sourceViewIds()).containsExactlyElementsOf(offering.viewIds());
        });
        assertThat(compositionViews.resolve(
                        "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced",
                        java.util.Map.of(
                                "schoolForm", "Gymnasium",
                                "stage", "SekII",
                                "courseProfile", "GK+LK")))
                .isNotNull()
                .satisfies(combined -> assertThat(combined.sourceViewIds())
                        .containsExactly("de-de-gym-sekii-math-gk", "de-de-gym-sekii-math-lk"));
        assertThat(compositionViews.findViewById("merged:de-de-gym-math-gk+de-de-gym-math-lk"))
                .isNull();

        PackageCurriculumDomainState domainState = PackageCurriculumDomainState.load(
                snapshot,
                new CurriculumPackageArtifactReader(reader),
                mapper);
        assertThat(domainState.generationSha256()).isEqualTo(snapshot.generationSha256());
        assertThat(domainState.landscapes()).hasSize(1);
        assertThat(domainState.landscapeIdByGoalId()).hasSize(1690);
        // Reading coordinates precedes arithmetic. Interpreting a translation is a separate goal.
        String coordinates = "b2fab23f-4b80-5f94-97a8-4e821a1bb642";
        String arithmetic = "22b66c1e-50b1-505f-a388-c39131a4e1c3";
        String translation = "f198e1c7-2c58-4c41-a444-7b3b4040b07e";
        var goals = domainState.landscapes().getFirst().getGoals();
        assertThat(domainState.landscapeIdByGoalId()).containsKeys(coordinates, arithmetic, translation);
        assertThat(goals).filteredOn(goal -> coordinates.equals(goal.getId())).singleElement()
                .satisfies(goal -> assertThat(goal.getRequires()).contains("71cec9fb-3751-4d61-8b34-c5adbbf6e5f2"));
        assertThat(goals).filteredOn(goal -> "0908a10d-9b8c-4c09-8e8f-04e236bd2af8".equals(goal.getId()))
                .singleElement().satisfies(goal -> {
                    assertThat(goal.getRequires()).containsExactly(translation);
                    var exam = goal.getExamData();
                    assertThat(exam.getCoveredGoalIds()).containsExactly(translation);
                    assertThat(exam.getScoring().getMaxPoints()).isEqualTo(8.0);
                    assertThat(exam.getScoring().getPassingPoints()).isEqualTo(6.0);
                });
        String harmonicSeries = "565fcd3f-52cd-5402-a0ac-a1069ed9c598";
        assertThat(goals).filteredOn(goal -> "2f4b2db0-c4e6-5229-bc51-6b6f189b21e3".equals(goal.getId()))
                .singleElement().satisfies(goal -> {
                    assertThat(goal.getRequires()).containsExactly(harmonicSeries);
                    var exam = goal.getExamData();
                    assertThat(exam.getCoveredGoalIds()).containsExactly(harmonicSeries);
                    var scoring = exam.getScoring();
                    assertThat(scoring.getMaxPoints()).isEqualTo(12.0);
                    assertThat(scoring.getPassingPoints()).isEqualTo(10.0);
                    assertThat(scoring.getSteps()).extracting(step -> step.getId()).containsExactly("A1", "A2", "B");
                });
        String matrixGoal = "eda8580e-1f10-5dbd-9aaf-92367f40a6bd";
        assertThat(goals).filteredOn(goal -> "95445a98-d6c5-53e5-b4d9-b11e8a0ea962".equals(goal.getId()))
                .singleElement().satisfies(goal -> {
                    assertThat(goal.getRequires()).hasSize(3).doesNotContain(matrixGoal);
                    var exam = goal.getExamData();
                    assertThat(exam.getCoveredGoalIds()).hasSize(4).doesNotContain(matrixGoal);
                    assertThat(exam.getScoring().getMaxPoints()).isEqualTo(16.0);
                    assertThat(exam.getScoring().getPassingPoints()).isEqualTo(13.0);
                });
        assertThat(goals).filteredOn(goal -> "29a3514b-f2fa-577f-8888-f0bd6f408194".equals(goal.getId()))
                .singleElement().satisfies(goal -> {
                    assertThat(goal.getRequires()).containsExactly(matrixGoal);
                    var exam = goal.getExamData();
                    assertThat(exam.getCoveredGoalIds()).containsExactly(matrixGoal);
                    assertThat(exam.getScoring().getMaxPoints()).isEqualTo(4.0);
                    assertThat(exam.getScoring().getPassingPoints()).isEqualTo(3.0);
                });
        // A rate intersection is needed to find the peak. The task only certifies the two stock skills.
        String stock = "ece68088-71a8-466b-874c-09e6baac19fc";
        String netRate = "23c8b5f9-ab35-4071-a3d4-b76a669a0995";
        String intersection = "0b23413e-a334-5dd3-98e5-de067208819e";
        assertThat(goals).filteredOn(goal -> "9cad015d-6dad-5658-bf0e-84529d49dab4".equals(goal.getId()))
                .singleElement().satisfies(goal -> {
                    assertThat(goal.getRequires()).containsExactlyInAnyOrder(stock, netRate, intersection);
                    var exam = goal.getExamData();
                    assertThat(exam.getCoveredGoalIds()).containsExactlyInAnyOrder(stock, netRate);
                    assertThat(exam.getCoveredStrands()).containsExactlyInAnyOrder("L2", "L4");
                    assertThat(exam.getDemandLevels()).containsExactlyInAnyOrder("AB1", "AB2");
                    var scoring = exam.getScoring();
                    assertThat(scoring.getMaxPoints()).isEqualTo(20.0);
                    assertThat(scoring.getPassingPoints()).isEqualTo(17.0);
                    assertThat(scoring.getSteps()).hasSize(5)
                            .allSatisfy(step -> assertThat(step.getPoints()).isEqualTo(4.0));
                });
        String roots = "8e18154d-41d6-592e-ba98-537edad338e8";
        assertThat(goals).filteredOn(goal -> "d4c44697-d842-4346-be8f-38c3b9a305a4".equals(goal.getId()))
                .singleElement().satisfies(goal -> {
                    assertThat(goal.getRequires()).containsExactly(roots);
                    var exam = goal.getExamData();
                    assertThat(exam.getCoveredGoalIds()).containsExactly(roots);
                    assertThat(exam.getScoring().getMaxPoints()).isEqualTo(16.0);
                    assertThat(exam.getScoring().getPassingPoints()).isEqualTo(13.0);
                });
        assertThat(goals).filteredOn(goal -> arithmetic.equals(goal.getId())).singleElement()
                .satisfies(goal -> assertThat(goal.getRequires()).contains(coordinates));
        assertThat(goals).filteredOn(goal -> translation.equals(goal.getId())).singleElement()
                .satisfies(goal -> assertThat(goal.getRequires()).contains(arithmetic));
        assertThat(goals).filteredOn(goal -> "a8525adc-fad3-53f5-953f-213bd37b09e8".equals(goal.getId()))
                .singleElement().satisfies(goal -> {
                    var exam = goal.getExamData();
                    assertThat(exam.getCoveredGoalIds()).hasSize(5)
                            .doesNotContain(coordinates, arithmetic, translation);
                    assertThat(exam.getScoring().getMaxPoints()).isEqualTo(20.0);
                    assertThat(exam.getScoring().getPassingPoints()).isEqualTo(17.0);
                });
        Map.of(
                "49507f95-d079-5113-8aac-1a08299473a3", "Beim Spendenlauf haben vier Klassen ihre Schritte gezählt.",
                "de7e0bb2-262a-50e7-8398-f91ab1b365ca", "Für ein Konzert wurden")
                .forEach((goalId, prompt) -> assertThat(domainState.landscapes().getFirst().getGoals())
                        .filteredOn(goal -> goal.getId().equals(goalId))
                        .singleElement().satisfies(goal -> {
                            var exam = goal.getExamData();
                            assertThat(exam.getTaskContent()).startsWith(prompt);
                            assertThat(exam.getScoring().getMaxPoints()).isEqualTo(12.0);
                            assertThat(exam.getScoring().getPassingPoints()).isEqualTo(10.0);
                        }));
        // A standalone package must carry each English rubric step all the way
        // through the real reader. German-only fallback would conceal a partial export.
        Map.of(
                "c87597fd-4d54-5e9a-a3d0-9a2943d8153c", "e_exp_",
                "3b1f0646-fd0e-5d9d-b515-a5a45417a005", "e_trig_")
                .forEach((goalId, prefix) -> assertThat(domainState.landscapes().getFirst().getGoals())
                        .filteredOn(goal -> goal.getId().equals(goalId))
                        .singleElement().satisfies(goal -> {
                            var scoring = goal.getExamData().getScoring();
                            assertThat(scoring.getPassingPoints()).isEqualTo(16.0);
                            assertThat(scoring.getMaxPoints()).isEqualTo(20.0);
                            assertThat(scoring.getSteps()).extracting(step -> step.getId())
                                    .containsExactly(prefix + "1", prefix + "2", prefix + "3", prefix + "4");
                            assertThat(scoring.getSteps()).allSatisfy(step -> {
                                assertThat(step.getPoints()).isEqualTo(5.0);
                                assertThat(step.getDescription()).isNotBlank();
                                assertThat(step.descriptionEn()).isNotBlank().isNotEqualTo(step.getDescription());
                            });
                        }));
        assertThat(domainState.mappingState().packageStates()).singleElement().satisfies(state -> {
            assertThat(state.mappingCollectionCount()).isEqualTo(31);
            assertThat(state.decisionCount()).isEqualTo(10_022);
            assertThat(state.mappingEdgeCount()).isEqualTo(32_951);
            assertThat(state.sourceCollectionCount()).isEqualTo(31);
            assertThat(state.sourceDocumentCount()).isEqualTo(55);
        });
        assertThat(domainState.mappingState().mappingsBySourceGoalId()).hasSize(9_978);
        assertThat(domainState.mappingState().sourceLandscapesById()).hasSize(31);
        assertThat(domainState.mappingState().mappings())
                .allSatisfy(mapping -> assertThat(mapping.sourceFile())
                        .startsWith("package:org.skillpilot.curriculum.de.gymnasium.mathematik/"));

        PackageSourceEvidenceState sourceEvidence = PackageSourceEvidenceState.load(
                snapshot,
                domainState,
                new CurriculumPackageArtifactReader(reader),
                mapper);
        assertThat(sourceEvidence.generationSha256()).isEqualTo(snapshot.generationSha256());
        assertThat(sourceEvidence.catalogEntries()).singleElement().satisfies(entry -> {
            assertThat(entry.targetLandscapeId())
                    .isEqualTo("68a8ac50-f5f5-4e24-8aa9-5e408ca01ced");
            assertThat(entry.sourceCollectionCount()).isEqualTo(31);
            assertThat(entry.sourceDocumentCount()).isEqualTo(55);
            assertThat(entry.sourceGoalCount()).isEqualTo(9_978);
            assertThat(entry.mappingEdgeCount()).isEqualTo(32_951);
            assertThat(entry.goals()).hasSize(925);
            assertThat(entry.href()).isEqualTo(
                    "/api/ui/curriculum-source-evidence/packages/" + PACKAGE_ID + "/" + PACKAGE_VERSION + "/goals");
        });
        // In Hesse the first source item supports both reading and using the components.
        assertThat(domainState.mappingState().mappingsBySourceGoalId()
                .get("he-math-sekii-q4-3-b01-a01-39e6b52b"))
                .allSatisfy(mapping -> assertThat(mapping.matchType()).isEqualTo("partial"))
                .extracting(mapping -> mapping.canonicalGoalId())
                .containsExactlyInAnyOrder(coordinates, arithmetic);
        // The same translation goal has different source support in the two curricula.
        Map.of("DE-BY", "exact", "DE-HE", "partial").forEach((land, matchType) -> {
            var route = sourceEvidence.lookup(
                    PACKAGE_ID, PACKAGE_VERSION, translation, snapshot.generationSha256(), land);
            assertThat(route.status()).isEqualTo(PackageSourceEvidenceState.LookupStatus.FOUND);
            assertThat(route.evidence().matchType()).isEqualTo(matchType);
        });
        var exactBavarianMapping = domainState.mappingState().mappings().stream()
                .filter(mapping -> "exact".equals(mapping.matchType()))
                .filter(mapping -> "DE-BY".equals(domainState.mappingState()
                        .sourceLandscapesById()
                        .get(mapping.sourceLandscapeId())
                        .jurisdiction()))
                .findFirst()
                .orElseThrow();
        var exactBavarianEvidence = sourceEvidence.lookup(
                PACKAGE_ID,
                PACKAGE_VERSION,
                exactBavarianMapping.canonicalGoalId(),
                snapshot.generationSha256(),
                "DE-BY");
        assertThat(exactBavarianEvidence.status())
                .isEqualTo(PackageSourceEvidenceState.LookupStatus.FOUND);
        assertThat(exactBavarianEvidence.evidence().matchType()).isEqualTo("exact");
        assertThat(exactBavarianEvidence.evidence().jurisdiction()).isEqualTo("DE-BY");
        assertThat(exactBavarianEvidence.evidence().sourceGoal().sourceGoalId()).isNotBlank();
        assertThat(exactBavarianEvidence.evidence().sourceDocument().url()).startsWith("https://");
        assertThat(mapper.valueToTree(exactBavarianEvidence.evidence()).toString())
                .doesNotContain(store.toString())
                .doesNotContain("data/sources/")
                .doesNotContain("data/mappings/");

        PackageCurriculumResourceState resources = PackageCurriculumResourceState.load(
                snapshot,
                domainState,
                new CurriculumPackageArtifactReader(reader));
        assertThat(resources.generationSha256()).isEqualTo(snapshot.generationSha256());
        assertThat(resources.deckHrefs()).hasSize(14);
        assertThat(resources.resourceHrefs()).hasSize(1311);
        var germanDeck = resources.resolveDeck(
                        PACKAGE_ID,
                        PACKAGE_VERSION,
                        "de_gymnasium_math_seki_core",
                        "de-DE")
                .orElseThrow();
        // The route serves the deck exactly as the package holds it. The cards of all decks are counted above.
        assertThat(new String(germanDeck.bytes(), StandardCharsets.UTF_8))
                .isEqualTo(snapshot.decksByKey()
                        .get(new CurriculumRuntimeSnapshot.DeckKey(PACKAGE_ID, "de_gymnasium_math_seki_core", "de-DE"))
                        .json());
        var memoryGoal = domainState.landscapes().getFirst().getGoals().stream()
                .filter(goal -> goal.getTags() != null
                        && goal.getTags().contains("srs-deck:de_gymnasium_math_seki_core"))
                .findFirst()
                .orElseThrow();
        assertThat(resources.resolveGoalDeck(
                        memoryGoal.getId(),
                        String.valueOf(memoryGoal.getExtendedData().get("vocabularySource"))))
                .isPresent();
        assertThat(resources.resolveGoalDeck(
                        memoryGoal.getId(),
                        String.valueOf(memoryGoal.getExtendedData().get("vocabularySourceEn"))))
                .get()
                .extracting(PackageCurriculumResourceState.ResolvedArtifact::filename)
                .isEqualTo("de_gymnasium_math_flashcards_seki_core.en.json");
        assertThat(snapshot.resourcesById().values())
                .filteredOn(resource -> resource.resourceKind().equals("assessment-material"))
                .hasSize(34);
        String opening = "d21d3651-bec2-5511-a63b-379438f8d648";
        var board = snapshot.resourcesByPublicUrl().get(
                "/assets/goal-visualizations/mathematik/" + opening + "/" + opening + ".png");
        assertThat(board).isNotNull();
        assertThat(board.ownerGoalId()).isEqualTo(opening);
        assertThat(board.mediaType()).isEqualTo("image/png");
        assertThat(board.delivery()).isEqualTo("embedded");
        assertThat(board.resourceKind()).isEqualTo("goal-visualization");
        var openingImage = resources.resolveResource(PACKAGE_ID, PACKAGE_VERSION, board.resourceId()).orElseThrow();
        assertThat(CurriculumPackageFileReader.sha256(openingImage.bytes()))
                .isEqualTo("8f795c6838a20e7285f37e02e7ae9f79ee3423c2c9547c50d895ff9c265632c4");

        String diagramGoal = "22842d80-de9d-5dad-9819-6ae6e9ca61be";
        var diagram = snapshot.resourcesByPublicUrl().get(
                "/assets/assessment-materials/mathematik/" + diagramGoal + "/graph-a-antiderivative.svg");
        assertThat(diagram).isNotNull();
        assertThat(diagram.ownerGoalId()).isEqualTo(diagramGoal);
        assertThat(diagram.resourceKind()).isEqualTo("assessment-material");
        var image = resources.resolveResource(PACKAGE_ID, PACKAGE_VERSION, diagram.resourceId()).orElseThrow();
        assertThat(image.bytes()).hasSize(1739);
        assertThat(CurriculumPackageFileReader.sha256(image.bytes()))
                .isEqualTo("862764800fccd62109be522586c67120be5df0e2fe5edc16f7b60c913d0e5a9d");
        assertThat(snapshot.resourcesById().values())
                .filteredOn(resource -> resource.delivery().equals("external"))
                .hasSize(76);

        GoalMappingService mappingService = new GoalMappingService(domainState.mappingState());
        String sourceGoalWithFanout = domainState.mappingState().mappingsBySourceGoalId().entrySet().stream()
                .filter(entry -> entry.getValue().size() > 1)
                .findFirst()
                .orElseThrow()
                .getKey();
        assertThat(mappingService.findByLegacyGoalId(sourceGoalWithFanout)).isEmpty();
        assertThat(mappingService.findAllByLegacyGoalId(sourceGoalWithFanout)).hasSizeGreaterThan(1);

        LandscapeService landscapeService = new LandscapeService(mapper, mappingService, domainState);
        assertThat(landscapeService.getOverview("de", true).getSummaries())
                .extracting(summary -> summary.getCurriculumId())
                .containsExactly("68a8ac50-f5f5-4e24-8aa9-5e408ca01ced");
        assertThat(domainState.mappingState().sourceLandscapesById().values())
                .extracting(metadata -> metadata.jurisdiction())
                .containsOnly(
                        "DE-BB", "DE-BE", "DE-BW", "DE-BY", "DE-HB", "DE-HE", "DE-HH", "DE-MV",
                        "DE-NI", "DE-NW", "DE-RP", "DE-SH", "DE-SL", "DE-SN", "DE-ST", "DE-TH");
        assertThat(landscapeService.getClosure("68a8ac50-f5f5-4e24-8aa9-5e408ca01ced").getFirst()
                .getGoals().stream()
                .filter(goal -> goal.getId().equals("bfc4fe23-bfa4-4836-9bd2-793f4305d682"))
                .findFirst()
                .orElseThrow()
                .getApplicability())
                .isNull();
    }
}
