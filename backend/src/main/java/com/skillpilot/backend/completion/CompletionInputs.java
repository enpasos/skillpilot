package com.skillpilot.backend.completion;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

/** One read of learner results. Pending card origins belong to this read, never to the compiled graph. */
public record CompletionInputs(Map<String, Double> mastery, Map<String, Set<String>> pendingCardOrigins) {
    public CompletionInputs(Map<String, Double> mastery) {
        this(mastery, Map.of());
    }

    /** Only a real planning credit can release an origin without direct mastery. */
    public Map<String, Set<String>> cardDemand(Set<String> credited) {
        if (credited.isEmpty() || pendingCardOrigins.isEmpty()) return pendingCardOrigins;
        var demand = new LinkedHashMap<String, Set<String>>();
        pendingCardOrigins.forEach((deck, origins) -> {
            if (Collections.disjoint(origins, credited)) {
                demand.put(deck, origins);
                return;
            }
            var remaining = new LinkedHashSet<>(origins);
            remaining.removeAll(credited);
            if (!remaining.isEmpty()) demand.put(deck, Set.copyOf(remaining));
        });
        return Map.copyOf(demand);
    }
}
