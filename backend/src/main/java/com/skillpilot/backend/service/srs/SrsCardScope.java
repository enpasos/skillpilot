package com.skillpilot.backend.service.srs;

import java.util.Arrays;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Supplier;

/** Reviewed additions only. A scope filters the offer, never grants or clears a result. */
public record SrsCardScope(boolean wholeDeck, Set<String> cards, Set<String> jointOrigins, Set<String> countedOrigins,
        Set<String> preparations, Set<String> nationalOrigins, boolean useProbabilityAlternative) {

    public SrsCardScope(boolean wholeDeck, Set<String> cards, Set<String> jointOrigins, Set<String> countedOrigins,
            Set<String> preparations) {
        this(wholeDeck, cards, jointOrigins, countedOrigins, preparations, null, false);
    }

    private record Review(Set<String> views, Set<String> cards, Set<String> jointOrigins) {}

    private static final Map<String, Review> REVIEWED = Map.of(
            "9f2f5ab8-0ae4-5792-b831-82a05af5895c", new Review(
                    Set.of("de-by-gym-seki-physics", "de-by-gym-physics-gk", "de-by-gym-physics-lk"),
                    Set.of("physics_motion_signed_area", "physics_motion_velocity_triangle", "physics_e1_secant_tangent",
                            "physics_e1_drop_log", "physics_e_cov_012"),
                    Set.of("physics_e_cov_020", "physics_e_cov_089")),
            "1eb0b286-2dac-5164-8d39-cd36c5704bc4", new Review(
                    Set.of(), Set.of("math_complex_c11"), Set.of()),
            "ca708087-71f8-5fae-91c5-b80721a4208f", new Review(
                    Set.of("de-by-gym-math-gk", "de-by-gym-math-lk", "de-by-gym-sekii-math-gk", "de-by-gym-sekii-math-lk"),
                    Set.of("math_analysis_c16", "math_analysis_c20", "math_analysis_c21"), Set.of()));

    static final SrsCardScope UNCHANGED = new SrsCardScope(false, Set.of(), Set.of(), Set.of(), Set.of());

    public static SrsCardScope forDeck(String deckId, Collection<String> views, Supplier<Set<String>> origins) {
        return forDeck(deckId, views, origins, Set.of());
    }

    public static SrsCardScope forDeck(String deckId, Collection<String> views, Supplier<Set<String>> origins,
            Set<String> preparations) {
        Review review = deckId == null ? null : REVIEWED.get(deckId);
        if (review == null) return UNCHANGED;
        // The new Sek I references share the existing deck and its results. Only the
        // regular origins of the reviewed motion unit count, never a later preparation.
        boolean stopping = views.contains("de-bw-gym-seki-physics")
                || views.contains("de-bw-gym-physics-gk") || views.contains("de-bw-gym-physics-lk")
                || views.contains("merged:de-bw-gym-physics-gk+de-bw-gym-physics-lk")
                || views.contains("merged:de-bw-gym-physics-lk+de-bw-gym-physics-gk");
        if ("9f2f5ab8-0ae4-5792-b831-82a05af5895c".equals(deckId)
                && (views.contains("de-sl-gym-seki-physics") || views.contains("de-sn-gym-seki-physics")
                        || views.contains("de-st-gym-seki-physics") || stopping)) {
            var motion = new java.util.HashSet<>(origins.get());
            String measurement = "ce431132-dfc4-42c2-aff6-bd72035190f8";
            String traffic = "4a2bf015-052b-4af0-aed7-324259fa1a8a";
            boolean includeTraffic = stopping && motion.contains(traffic);
            motion.retainAll(views.contains("de-sl-gym-seki-physics") ? Set.of(measurement)
                    : Set.of(measurement, "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd", "1e459a1b-4159-5049-84eb-9928129c1610"));
            if (includeTraffic) motion.add(traffic);
            motion.removeAll(preparations);
            return new SrsCardScope(true, Set.of(), review.jointOrigins(), Set.copyOf(motion), preparations);
        }
        boolean whole = views.stream().anyMatch(id -> id.startsWith("merged:")
                ? Arrays.stream(id.substring(7).split("\\+", -1)).allMatch(review.views()::contains)
                : review.views().contains(id));
        if (!whole && review.cards().isEmpty()) return UNCHANGED;
        return new SrsCardScope(whole, review.cards(), review.jointOrigins(), Set.copyOf(origins.get()), preparations);
    }

    private static final String STOCHASTICS = "ffbdd7a9-45c6-54f1-988c-58256ca05eeb";
    private static final String CONDITIONAL_PROBABILITY = "c3b9c561-dd83-5903-9ec6-49c7f51bafd5";
    private static final String TREE_AND_TABLE = "508292f2-671b-4fd3-acbf-53d705e44693";

    /** The national course needs a counted origin even on a mixed deck. Stricter card rules still apply. */
    public SrsCardScope forCourse(String deck, boolean national, Supplier<Set<String>> origins, Set<String> requiredOnly) {
        if (!national && !STOCHASTICS.equals(deck)) return this;
        var basis = origins.get();
        // Both goals teach P(A|B). Keep the authored one whenever it counts, even as a preparation.
        boolean alternative = STOCHASTICS.equals(deck) && !basis.contains(CONDITIONAL_PROBABILITY)
                && basis.contains(TREE_AND_TABLE) && !requiredOnly.contains(TREE_AND_TABLE);
        if (!national && !alternative) return this;
        return new SrsCardScope(wholeDeck, cards, jointOrigins, countedOrigins, preparations,
                national ? Set.copyOf(basis) : null, alternative);
    }

    /** Project only this edition of the question. The shared deck and the learner's card key stay intact. */
    SrsCard project(SrsCard card) {
        if (!useProbabilityAlternative || !"math_stoch_c01".equals(card.id())
                || !card.understandingGoalIds().equals(List.of(CONDITIONAL_PROBABILITY))) return card;
        return new SrsCard(card.id(), card.front(), card.back(), card.category(), card.tags(), List.of(TREE_AND_TABLE));
    }

    boolean includes(SrsCard card) {
        var origins = card.understandingGoalIds();
        if (nationalOrigins != null && Collections.disjoint(nationalOrigins, origins)) return false;
        if (!wholeDeck && !cards.contains(card.id())) return true;
        if (origins.isEmpty()) return false;
        // Working with changes of speed can require a preparation alone. The extra card
        // tests a geometrical tangent, a performance of the full extension.
        if ("physics_e1_secant_tangent".equals(card.id()) && origins.stream().anyMatch(preparations::contains)) {
            return false;
        }
        // E.g. listing all three laws of motion needs all of them. A shared
        // reminder that can be acquired on different routes needs one.
        return jointOrigins.contains(card.id()) ? countedOrigins.containsAll(origins)
                : origins.stream().anyMatch(countedOrigins::contains);
    }
}
