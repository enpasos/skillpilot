package com.skillpilot.backend.service.srs;

import java.util.Arrays;
import java.util.Collection;
import java.util.Map;
import java.util.Set;
import java.util.function.Supplier;

/** Reviewed additions only. A scope filters the offer, never grants or clears a result. */
public record SrsCardScope(boolean wholeDeck, Set<String> cards, Set<String> jointOrigins, Set<String> countedOrigins,
        Set<String> preparations) {
    private record Review(Set<String> views, Set<String> cards, Set<String> jointOrigins) {}

    private static final Map<String, Review> REVIEWED = Map.of(
            "9f2f5ab8-0ae4-5792-b831-82a05af5895c", new Review(
                    Set.of("de-by-gym-seki-physics", "de-by-gym-physics-gk", "de-by-gym-physics-lk"),
                    Set.of("physics_motion_signed_area", "physics_motion_velocity_triangle", "physics_e1_secant_tangent"),
                    Set.of("physics_e_cov_020", "physics_e_cov_089")),
            "ca708087-71f8-5fae-91c5-b80721a4208f", new Review(
                    Set.of("de-by-gym-math-gk", "de-by-gym-math-lk", "de-by-gym-sekii-math-gk", "de-by-gym-sekii-math-lk"),
                    Set.of("math_analysis_c20", "math_analysis_c21"), Set.of()));

    static final SrsCardScope UNCHANGED = new SrsCardScope(false, Set.of(), Set.of(), Set.of(), Set.of());

    public static SrsCardScope forDeck(String deckId, Collection<String> views, Supplier<Set<String>> origins) {
        return forDeck(deckId, views, origins, Set.of());
    }

    public static SrsCardScope forDeck(String deckId, Collection<String> views, Supplier<Set<String>> origins,
            Set<String> preparations) {
        Review review = deckId == null ? null : REVIEWED.get(deckId);
        if (review == null) return UNCHANGED;
        boolean whole = views.stream().anyMatch(id -> id.startsWith("merged:")
                ? Arrays.stream(id.substring(7).split("\\+", -1)).allMatch(review.views()::contains)
                : review.views().contains(id));
        if (!whole && review.cards().isEmpty()) return UNCHANGED;
        return new SrsCardScope(whole, review.cards(), review.jointOrigins(), Set.copyOf(origins.get()), preparations);
    }

    boolean includes(SrsCard card) {
        if (!wholeDeck && !cards.contains(card.id())) return true;
        var origins = card.understandingGoalIds();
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
