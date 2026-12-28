package com.skillpilot.backend.connectors.claude.v1.mcp;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.skillpilot.backend.landscape.LearningGoal;
import com.skillpilot.backend.service.srs.SrsCard;
import com.skillpilot.backend.service.srs.SrsCardSelection;
import com.skillpilot.backend.service.srs.SrsDeckCatalog;
import java.io.IOException;
import java.nio.file.Path;
import java.time.Instant;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

class ClaudeV1LinearAlgebraWalkthroughIntegrationTest extends ClaudeV1UnitCourseWalkthroughSupport {
    private static final Course COURSE = Course.registered("lineare-algebra");
    @TempDir static Path edition;

    ClaudeV1LinearAlgebraWalkthroughIntegrationTest() {
        super(COURSE, edition, new ExpectedCounts(38, 4, 3, 117, 160), "");
    }

    @DynamicPropertySource
    static void pinCourseEdition(DynamicPropertyRegistry properties) throws IOException {
        pinCourseEdition(properties, COURSE, edition);
    }

    /**
     * Five cards were added to five unit decks after learners had passed the six cards of each. Since the cut into
     * building blocks (17 December 2026) they lie in the decks of the parts, three in Part I and one each in Parts II and
     * III: a learner who passed every other card of a part deck keeps those results, and the deck waits for the addition.
     */
    @Test
    void previousRecallAndPracticeSurviveTheExtendedDecks() throws Exception {
        configureLearner(false);
        Set<String> additions = Set.of("18e90fce-646f-5a38-a87e-03d274639534", "2778e155-ba16-5dd9-a66d-5dcd02cd1f78",
                "569027c7-1c57-57b1-a02a-025c34a3f084", "73eeef96-a044-502b-81d4-fb96d65221f8", "77738142-a362-584e-9fad-c487304ac465");
        Map<String, Integer> additionsPerDeck = Map.of("49e5c7c3-a2ba-5e7e-ae76-281ec6289c96", 3,
                "e9674962-7676-5ad5-8b8e-cb2d3d6e3515", 1, "ed84a79b-571a-50e2-980d-76dde86df192", 1);
        Map<String, Integer> previousPerDeck = Map.of("49e5c7c3-a2ba-5e7e-ae76-281ec6289c96", 46,
                "e9674962-7676-5ad5-8b8e-cb2d3d6e3515", 30, "ed84a79b-571a-50e2-980d-76dde86df192", 36);
        Set<String> visited = new HashSet<>();
        Set<String> extendedDecks = new HashSet<>();
        var catalog = new SrsDeckCatalog(mapper);
        var reviewedAt = Instant.parse("2026-12-10T12:00:00Z");
        String learnerId = learner.getSkillpilotId();
        for (var deck : landscapes.getById(COURSE.landscapeId()).getGoals()) {
            var data = deck.getExtendedData();
            if (data == null || !data.containsKey("vocabularySource")) continue;
            var cards = catalog.deck(resources.resolveDeckResource(deck.getId(), data.get("vocabularySource").toString()), null).cards(true);
            List<SrsCard> newCards = cards.stream().filter(card -> additions.contains(card.id())).toList();
            if (newCards.isEmpty()) continue;
            extendedDecks.add(deck.getId());
            assertThat(newCards).as(deck.getTitle()).hasSize(additionsPerDeck.getOrDefault(deck.getId(), 0));
            newCards.forEach(card -> visited.add(card.id()));
            var oldCards = cards.stream().filter(card -> !additions.contains(card.id())).toList();
            assertThat(oldCards).as(deck.getTitle()).hasSize(previousPerDeck.getOrDefault(deck.getId(), 0));
            Map<String, Object> prior = new LinkedHashMap<>();
            for (var card : oldCards) {
                Instant at = reviewedAt.plusSeconds(prior.size());
                prior.put(card.id(), Map.of("nextReview", at.plusSeconds(86400).toEpochMilli(), "repetition", 2,
                        "interval", 3, "efactor", 2.6, "verifiedRecall", Map.of("status", "passed", "passedAt", at.toString(), "lastTestedAt", at.toString())));
            }
            // Construct a historical checkpoint in H2; use the current runtime for every subsequent read.
            cardStates.replaceNode(learnerId, deck.getId(), prior, reviewedAt);
            var before = cardStates.loadNode(learnerId, deck.getId());
            assertThat(before.readable()).containsExactlyInAnyOrderEntriesOf(prior);
            var summaries = cardStates.summaries(learnerId, List.of(deck.getId())).get(deck.getId()).cards();
            assertThat(SrsCardSelection.deckMastered(oldCards, summaries)).as("every previous card").isTrue();
            assertThat(learners.resolveSrsMasterySnapshot(learnerId, List.of(deck))).containsEntry(deck.getId(), false);
            assertThat(summaries).hasSize(oldCards.size());
            newCards.forEach(card -> assertThat(summaries).doesNotContainKey(card.id()));
            assertThat(cardStates.loadNode(learnerId, deck.getId())).isEqualTo(before);
            assertThat(passes.findForGoal(learnerId, deck.getId())).isEmpty();
        }
        assertThat(visited).isEqualTo(additions);
        assertThat(extendedDecks).isEqualTo(additionsPerDeck.keySet());
    }

    /** Score concrete response states against the released step IDs, independently of the threshold. */
    @Override
    double incompleteSubmissionScore(LearningGoal goal, JsonNode scoring, boolean autoPilot) {
        final Set<String> missing;
        Map<String, Double> partialCredits = Map.of();
        final double expected;
        switch (goal.getShortKey()) {
            case "linear-algebra-u0-check" -> {
                // The first three tasks are completely correct. The learner leaves the dot product blank.
                missing = Set.of("coordinate-products", "dot-product-sum", "dot-product-unknown");
                expected = 9;
            }
            case "linear-algebra-u1-closing-task" -> {
                missing = Set.of("product-row-setup", "product-column-setup", "product-row-values", "product-column-values", "product-method-check");
                expected = 12;
            }
            case "linear-algebra-u1-closing-task-elimination" -> {
                if (autoPilot) {
                    // For s = 5, only the row picture is justified. Only the other case
                    // earns its share of the interpretation of the reduced equation.
                    missing = Set.of("classification-consistent", "classification-elimination-cases");
                    partialCredits = Map.of("classification-consistent", 0.5, "classification-elimination-cases", 0.75);
                    expected = 11.75;
                } else {
                    // Only the count is given for s != 5. The reduced equation is
                    // interpreted in both pictures for s = 5 alone.
                    missing = Set.of("classification-inconsistent", "classification-elimination-cases");
                    partialCredits = Map.of("classification-inconsistent", 0.25, "classification-elimination-cases", 0.75);
                    expected = 11.5;
                }
            }
            case "linear-algebra-u2-closing-task-products" -> {
                missing = Set.of("blocks-cut", "blocks-square", "blocks-values", "blocks-backward");
                expected = 12;
            }
            case "linear-algebra-u2-closing-task-inverses" -> {
                if (autoPilot) {
                    // Gives both products without comparing them and all three sizes. For s = 0,
                    // verifies B = (5I - FC)/2 in both equations for every admissible C and F.
                    // No argument excludes other values of s.
                    missing = Set.of("order-products", "order-condition", "order-construction", "order-shapes");
                    partialCredits = Map.of("order-products", 0.25, "order-construction", 0.25, "order-shapes", 0.25);
                    expected = 11.75;
                } else {
                    missing = Set.of("gauss-jordan-start", "gauss-jordan-down", "gauss-jordan-up",
                            "gauss-jordan-result", "gauss-jordan-check");
                    expected = 10;
                }
            }
            case "linear-algebra-u3-closing-task-lu" -> {
                // In the cost question only scaling the dimension was answered (20 points, pass mark 17 since 18 December 2026).
                missing = Set.of("cost-matrix", "cost-right-side", "cost-reuse");
                expected = 16.25;
            }
            case "linear-algebra-u3-closing-task-permutations" -> {
                // The exchanges and the lower factor are correct. The upper factor and reconstruction are absent.
                missing = Set.of("palu-upper");
                expected = 12.75;
            }
            case "linear-algebra-u4-closing-task-subspaces" -> {
                // Both columns are stated, but the submission proves neither inclusion for the proposed plane.
                missing = Set.of("column-construct");
                partialCredits = Map.of("column-construct", 0.25);
                expected = 11.5;
            }
            case "linear-algebra-u4-closing-task-nullspace" -> {
                // For an arbitrary M the submission checks only M0=0, without proving closure.
                missing = Set.of("nullspace-proof");
                partialCredits = Map.of("nullspace-proof", 0.25);
                expected = 9.25;
            }
            case "linear-algebra-u5-closing-task-special-solutions" -> {
                // Gives the reverse example but omits the forward reduction and free-column calculation.
                missing = Set.of("reduced-divide", "reduced-r", "reduced-nullspace",
                        "reduced-pivots", "reduced-backward");
                partialCredits = Map.of("reduced-pivots", 0.25, "reduced-backward", 0.25);
                expected = 10.5;
            }
            case "linear-algebra-u5-closing-task-complete-solution" -> {
                // Lists the solutions of the unseen system and checks v, but neither shows that no other
                // solutions exist nor decides w.
                missing = Set.of("structure-solves", "structure-all", "structure-nonmember");
                partialCredits = Map.of("structure-solves", 0.25);
                expected = 10.25;
            }
            case "linear-algebra-u6-closing-task-independence" -> {
                // Gives a valid independent original pair and asserts that it spans the column space (rescored 19 December 2026).
                missing = Set.of("colbasis-spanning");
                partialCredits = Map.of("colbasis-spanning", 0.25);
                expected = 16.75;
            }
            case "linear-algebra-u6-closing-task-four-subspaces" -> {
                // Deduces the necessary condition from the left kernel and omits the converse (rescored 19 December 2026).
                missing = Set.of("left-condition");
                partialCredits = Map.of("left-condition", 0.75);
                expected = 16.75;
            }
            case "linear-algebra-u6b-closing-task-matrix-spaces" -> {
                // Only the guessed value of t and the two nullities are given for K.
                missing = Set.of("rank-backward", "rank-spaces");
                partialCredits = Map.of("rank-backward", 0.25, "rank-spaces", 0.25);
                expected = 9.75;
            }
            case "linear-algebra-u6b-closing-task-graph" -> {
                // Counts both networks separately but gives no derivation of the added edges.
                missing = Set.of("tree-euler");
                partialCredits = Map.of("tree-euler", 0.5);
                expected = 9.75;
            }
            case "linear-algebra-u7-closing-task-orthogonality" -> {
                if (autoPilot) {
                    // Names both pairs and checks a row, but proves the general relationship only for columns.
                    missing = Set.of("perp-row", "perp-pairs");
                    partialCredits = Map.of("perp-row", 0.25, "perp-pairs", 0.25);
                } else {
                    // Gives the defining equation and candidate directions without establishing a basis.
                    missing = Set.of("comp-basis");
                    partialCredits = Map.of("comp-basis", 1.25);
                }
                expected = 16.75;
            }
            case "linear-algebra-u7-closing-task-projections" -> {
                if (autoPilot) {
                    // Solves the normal equations for both coefficients and gives both decompositions.
                    // Neither numerical residual is checked against its direction or columns.
                    missing = Set.of("line-error", "plane-error");
                    partialCredits = Map.of("line-error", 2.0, "plane-error", 1.5);
                    expected = 16.5;
                } else {
                    // Uses the correct projection formula without deriving it for arbitrary input.
                    missing = Set.of("pmat-derive");
                    partialCredits = Map.of("pmat-derive", 0.75);
                    expected = 16.75;
                }
            }
            case "linear-algebra-u8-closing-task-least-squares-trial" -> {
                if (autoPilot) {
                    // Computes the solution, p and e, but compares only sample vectors instead of arguing for an arbitrary x,
                    // so neither the minimum value nor where it is reached follows.
                    missing = Set.of("ls-split", "ls-inequality", "ls-minimum", "ls-equality");
                    expected = 8.25;
                } else {
                    // States both residual conditions without interpreting them or checking either on the fitted data.
                    missing = Set.of("fit-sums");
                    partialCredits = Map.of("fit-sums", 0.25);
                    expected = 8.5;
                }
            }
            case "linear-algebra-u8-closing-task-orthonormal-directions-trial" -> {
                if (autoPilot) {
                    // Gives a projector formula and the correct first column without computing the components.
                    missing = Set.of("onp-column");
                    partialCredits = Map.of("onp-column", 0.5);
                    expected = 7.75;
                } else {
                    // Finds x and the weight by elimination instead of with the transpose, and checks lengths on one example.
                    missing = Set.of("onc-inverse", "onc-length", "onc-weight");
                    partialCredits = Map.of("onc-inverse", 0.25);
                    expected = 7.5;
                }
            }
            case "linear-algebra-u8-closing-task-gram-schmidt-trial" -> {
                missing = Set.of("qr-derive", "qr-least");
                if (autoPilot) {
                    // Derives the symbolic system but never carries out a triangular step on the data.
                    partialCredits = Map.of("qr-derive", 0.5);
                    expected = 7.75;
                } else {
                    // Correct factors and scaling, with no least squares derivation or solve.
                    expected = 7.25;
                }
            }
            case "linear-algebra-u9-closing-task-properties" -> {
                if (autoPilot) {
                    // Constructs only one triangular form and has no independent second pivot product to compare.
                    missing = Set.of("elim-value", "elim-second");
                    partialCredits = Map.of("elim-value", 0.25);
                    expected = 16.5;
                } else {
                    // Gives the permutations and their signs but never assembles the determinant polynomial or obtains its root.
                    missing = Set.of("big-value", "big-backward");
                    partialCredits = Map.of("big-value", 0.5);
                    expected = 16.25;
                }
            }
            case "linear-algebra-u9-closing-task-cofactors" -> {
                if (autoPilot) {
                    // Correct cofactors and both sample checks, but no argument for all entries of the product.
                    missing = Set.of("inv-offdiag");
                    partialCredits = Map.of("inv-offdiag", 0.25);
                    expected = 16.75;
                } else {
                    // Only the perturbed inverse entry, its domain and zero are determined.
                    missing = Set.of("inv-inverse", "inv-diagonal", "inv-offdiag");
                    expected = 13;
                }
            }
            case "linear-algebra-u10-closing-task-eigenvalues" -> {
                if (autoPilot) {
                    // Only the shared-direction argument is given; two equal-input spectra with distinct sums are never verified.
                    missing = Set.of("shift-reason");
                    partialCredits = Map.of("shift-reason", 0.25);
                    expected = 16.75;
                } else {
                    // The characteristic equation is found, but no nonzero direction in a shifted nullspace is substantiated.
                    missing = Set.of("char-poly", "char-vectors");
                    partialCredits = Map.of("char-poly", 0.25);
                    expected = 16.75;
                }
            }
            case "linear-algebra-u10-closing-task-diagonalization" -> {
                if (autoPilot) {
                    // A recurrence term or setup alone never connects the two initial modes to the general solution.
                    missing = Set.of("de-formula");
                    partialCredits = Map.of("de-formula", 0.25);
                    expected = 16.75;
                } else {
                    // Gives the eigenvalues and decay threshold but no general concrete power, fifth entry or boundary matrix.
                    missing = Set.of("pow-formula", "pow-entry", "pow-steady");
                    expected = 15.75;
                }
            }
            case "linear-algebra-u11-closing-task-differential-equations" -> {
                if (autoPilot) {
                    // A particular time sample or one column does not determine the full time-dependent matrix.
                    missing = Set.of("mexp-build");
                    partialCredits = Map.of("mexp-build", 0.5);
                    expected = 16.75;
                } else {
                    // Only the symbolic and parameter follow-ups are supplied for the second-order equation.
                    missing = Set.of("ode-system", "ode-eigen", "ode-solution");
                    expected = 15.5;
                }
            }
            case "linear-algebra-u11-closing-task-markov" -> {
                if (autoPilot) {
                    // The upper bound and its attainment on a determined right fixed direction are not both shown.
                    missing = Set.of("markov-size");
                    partialCredits = Map.of("markov-size", 0.5);
                    expected = 9.75;
                } else {
                    // The initial deviation and finite iterates are worked, but no trajectory for general k is derived.
                    missing = Set.of("chain-uk");
                    partialCredits = Map.of("chain-uk", 1.25);
                    expected = 9.75;
                }
            }
            case "linear-algebra-u12-closing-task-symmetric" -> {
                if (autoPilot) {
                    // There is no complete concrete orthonormal basis with its associated two projectors.
                    missing = Set.of("spec-pieces");
                    partialCredits = Map.of("spec-pieces", 0.5);
                    expected = 11.75;
                } else {
                    // One threshold or a bare interval result lacks the data-based comparison of both inertias.
                    missing = Set.of("piv-between");
                    partialCredits = Map.of("piv-between", 0.25);
                    expected = 11.75;
                }
            }
            case "linear-algebra-u12-closing-task-positive-definite" -> {
                if (autoPilot) {
                    // Expresses the quadratic form as a sum of two squared norms, but never proves
                    // that the two kernels have only the zero vector in common.
                    missing = Set.of("build-two");
                    partialCredits = Map.of("build-two", 0.25);
                    expected = 16.75;
                } else {
                    // The forward numerical geometry is entirely blank; the reverse ellipse and general answers are correct.
                    missing = Set.of("ell-axes", "ell-ends", "ell-scale");
                    expected = 15.75;
                }
            }
            case "linear-algebra-u13-closing-task-similar" -> {
                if (autoPilot) {
                    // Checks PM = MR for M with columns (2, -5) and (10, -25).
                    // These columns are dependent and no invertible choice is shown.
                    missing = Set.of("sim-connect", "sim-check");
                    partialCredits = Map.of("sim-connect", 0.25, "sim-check", 0.25);
                    expected = 11.75;
                } else {
                    // The G-to-Jordan computation and its two-column product check are blank.
                    missing = Set.of("jor-chain", "jor-check");
                    expected = 11.25;
                }
            }
            case "linear-algebra-u13-closing-task-svd" -> {
                if (autoPilot) {
                    // Both numerical SVDs are correct. Nothing justifies the free choice
                    // of an orthonormal basis for the right nullspace of R.
                    missing = Set.of("fs-shapes");
                    partialCredits = Map.of("fs-shapes", 0.25);
                    expected = 11.75;
                } else {
                    // All work on A, S, G and R is right; the reverse rank-two C problem is blank.
                    missing = Set.of("fs-build", "fs-free");
                    expected = 11;
                }
            }
            case "linear-algebra-part-3-exam" -> {
                if (autoPilot) {
                    // The range and one verified witness are given, but no family is shown to attain every allowed value.
                    missing = Set.of("cmp-range");
                    partialCredits = Map.of("cmp-range", 1.0);
                    expected = 16.75;
                } else {
                    // Square inverse, paired bases and dynamics are complete; the entire rectangular measurement is absent.
                    missing = Set.of("bas-pinv");
                    expected = 16;
                }
            }
            case "linear-algebra-part-2-exam" -> {
                if (autoPilot) {
                    // The recurrence follows from the last row, but there is no derivation
                    // of the corner-dependent weights. Its credit is capped with the other two steps.
                    missing = Set.of("rec-corner", "rec-corner-split", "rec-corner-growth");
                    partialCredits = Map.of("rec-corner", 0.25);
                    expected = 16;
                } else {
                    // The plane and its Gram area are solved. The missing three-dimensional
                    // argument also limits the combined credit for the two QR connections.
                    missing = Set.of("vol-gram", "vol-height", "vol-qr");
                    partialCredits = Map.of("vol-gram", 0.5);
                    expected = 15;
                }
            }
            case "linear-algebra-part-1-exam" -> {
                if (autoPilot) {
                    // The learner proves the true claims and omits both counterexamples and the even-order construction.
                    missing = Set.of("judge-column", "judge-four", "judge-even");
                    expected = 14.25;
                } else {
                    // Proves the right-hand side and exact solution set for the whole family of
                    // admissible third columns without selecting a concrete matrix B.
                    missing = Set.of("rebuild-choose");
                    partialCredits = Map.of("rebuild-choose", 0.25);
                    expected = 16.5;
                }
            }
            case "linear-algebra-u14-closing-task-transformations" -> {
                if (autoPilot) {
                    // States the correct matrix and uses it later, but never derives all four
                    // columns in the required output basis. The basis images earn no credit.
                    missing = Set.of("mat-matrix", "mat-outputs");
                    partialCredits = Map.of("mat-matrix", 0.75);
                    expected = 16.5;
                } else {
                    // Derives T(2, 7) from both given images but never derives the full action of T.
                    missing = Set.of("lin-standard");
                    partialCredits = Map.of("lin-standard", 0.75);
                    expected = 16.75;
                }
            }
            case "linear-algebra-u14-closing-task-compression" -> {
                if (autoPilot) {
                    // Explains both error formulas but gives the skew-basis single piece and
                    // its squared error without comparing that choice with the alternatives.
                    missing = Set.of("comp-single");
                    partialCredits = Map.of("comp-single", 0.25);
                } else {
                    // Compares all pairs by their error vectors and calculates the cross term
                    // in the skew basis, but never explains why it vanishes in the orthogonal basis.
                    missing = Set.of("comp-single", "comp-why");
                    partialCredits = Map.of("comp-single", 0.75, "comp-why", 0.5);
                }
                expected = 7.75;
            }
            case "linear-algebra-u14-closing-task-compression-pseudoinverse" -> {
                if (autoPilot) {
                    // The operator and its two projectors are given, but the measured fit and minimum norm are blank.
                    missing = Set.of("pinv-solve", "pinv-shortest");
                    expected = 15;
                } else {
                    // The least-squares operator is an unevaluated formula; everything else is correct.
                    missing = Set.of("pinv-left");
                    partialCredits = Map.of("pinv-left", 0.25);
                    expected = 15.75;
                }
            }
            case "linear-algebra-u15-closing-task-complex" -> {
                if (autoPilot) {
                    // One general Hermitian claim has no derivation, though the other argument is present.
                    missing = Set.of("he-orth");
                    partialCredits = Map.of("he-orth", 0.5);
                } else {
                    // An inverse is written down, but the adjoint rows never act on the measurement.
                    missing = Set.of("un-inverse");
                    partialCredits = Map.of("un-inverse", 0.25);
                }
                expected = 16.75;
            }
            case "linear-algebra-u15-closing-task-fourier" -> {
                if (autoPilot) {
                    // The factorization and row check are complete, but neither numerical half is evaluated or combined.
                    missing = Set.of("fft-split", "fft-combine");
                    expected = 16;
                } else {
                    // The general inverse and easier coefficients appear, without weighting the nontrivial measured mode.
                    missing = Set.of("fm-coeff");
                    partialCredits = Map.of("fm-coeff", 0.25);
                    expected = 16.75;
                }
            }
            default -> throw new AssertionError("Missing omission case for " + goal.getShortKey());
        }
        double score = 0;
        Set<String> omitted = new HashSet<>();
        for (var step : scoring.path("steps")) {
            String id = step.path("id").asText();
            if (missing.contains(id)) {
                omitted.add(id);
                double retained = partialCredits.getOrDefault(id, 0.0);
                assertThat(retained).isGreaterThanOrEqualTo(0.0).isLessThan(step.path("points").asDouble());
                score += retained;
            } else {
                score += step.path("points").asDouble();
            }
        }
        assertThat(omitted).containsAll(partialCredits.keySet()).isEqualTo(missing);
        assertThat(score).as("score for the specific omitted performance").isEqualTo(expected);
        assertThat(score).isLessThan(scoring.path("passingPoints").asDouble());
        return score;
    }

}
