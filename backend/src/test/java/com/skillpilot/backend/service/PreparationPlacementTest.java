package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class PreparationPlacementTest {
    private static Map<String, Object> view(List<?> children) {
        return Map.of("rootNodes", List.of(Map.of("kind", "structure", "children", children)));
    }

    private static Map<String, Object> target(String id) {
        return Map.of("kind", "goalEntry", "goalId", id);
    }

    private static Map<String, Object> support(String id, boolean placed) {
        return Map.of("kind", "goalEntry", "goalId", id, "projectionRole", "prerequisiteOnly",
                "acquisitionPlacement", placed);
    }

    @Test
    void firstSupportReferenceDoesNotDisplaceTheActualTeachingLocation() {
        var selected = view(List.of(support("p", false), target("a"), support("q", true),
                support("p", true), support("hidden", true), support("unplaced", false),
                Map.of("kind", "canonicalSubtree", "goalId", "b"), target("c")));
        var targets = new LinkedHashSet<>(List.of("a", "b", "c"));
        assertThat(PreparationPlacement.order(List.of(selected), targets, Set.of("p", "q", "unplaced")))
                .containsExactly("a", "q", "p", "b", "c");
        assertThat(targets).containsExactly("a", "b", "c");
    }

    @Test
    void ignoresAdministrativeRootsAndNeverPromotesATargetOfAnotherSubject() {
        Map<String, Object> root = Map.of("rootNodes", List.of(support("root", true)));
        var first = view(List.of(support("z", true), target("a"), support("p", true)));
        var second = view(List.of(target("b"), target("z")));
        var targets = new LinkedHashSet<>(List.of("a", "b", "z"));
        assertThat(PreparationPlacement.order(List.of(root, first, second), targets, Set.of("root", "p")))
                .containsExactly("a", "b", "z", "p");
        assertThat(PreparationPlacement.order(List.of(root, second), targets, Set.of("root"))).isEmpty();
    }
}
