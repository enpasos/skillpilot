package com.skillpilot.backend.service;

import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;
import java.util.function.BiPredicate;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Membership for one learner projection. Only foreign targets change catalog membership. */
final class TeachingSubjects {
    private final Function<String, String> owner;
    private final Map<String, Set<String>> targetsBySubject = new LinkedHashMap<>();
    private final Map<String, Set<String>> shared = new LinkedHashMap<>();

    TeachingSubjects(Function<String, String> owner) {
        this.owner = owner;
    }

    /** Called with resolved target roles, after merging profiles and selecting extensions. */
    Set<String> foreignTargets(String subject, Collection<String> targets) {
        Set<String> imported = new LinkedHashSet<>();
        for (String id : targets) {
            String catalog = owner.apply(id);
            if (catalog == null || subject == null || subject.equals(catalog)) continue;
            imported.add(id);
        }
        return imported;
    }

    /** A borrowed goal also counts in its own subject where {@code taughtAtHome} says that this course holds it. */
    void addView(String subject, Set<String> targets, Set<String> imported, BiPredicate<String, String> taughtAtHome) {
        targetsBySubject.put(subject, new LinkedHashSet<>(targets));
        for (String id : imported) {
            String catalog = owner.apply(id);
            var subjects = shared.computeIfAbsent(id, ignored -> new LinkedHashSet<>());
            if (taughtAtHome.test(catalog, id)) subjects.add(catalog);
            subjects.add(subject);
        }
    }

    /** Other selected subjects can place the same targets in a different order. Preserve preparation slots. */
    Set<String> inViewOrder(String subject, Set<String> ids) {
        var targets = targetsBySubject.get(subject);
        if (targets == null || shared.isEmpty() || Collections.disjoint(targets, shared.keySet())) return ids;
        var ordered = targets.stream().filter(ids::contains).iterator();
        var result = new LinkedHashSet<String>();
        for (String id : ids) result.add(targets.contains(id) ? ordered.next() : id);
        return result;
    }

    /** Selecting the catalog as well does not extend a borrowed deck unless its view also names the deck. */
    Set<String> deckSubjects(String deck) {
        if (!shared(deck)) return of(deck);
        return of(deck).stream().filter(subject -> targetsBySubject.getOrDefault(subject, Set.of()).contains(deck))
                .collect(Collectors.toSet());
    }

    Set<String> of(String goalId) {
        var subjects = shared.get(goalId);
        if (subjects != null) return Collections.unmodifiableSet(subjects);
        String catalog = owner.apply(goalId);
        return catalog == null ? Set.of() : Set.of(catalog);
    }

    boolean teaches(String subject, String goalId) {
        return subject != null && of(goalId).contains(subject);
    }

    Set<String> ofAll(Collection<String> goals) {
        return goals.stream().flatMap(id -> of(id).stream()).collect(Collectors.toCollection(LinkedHashSet::new));
    }

    boolean shared(String id) {
        return shared.containsKey(id);
    }

    boolean hasSharedTargets(String subject) {
        return shared.values().stream().anyMatch(subjects -> subjects.contains(subject));
    }

    Set<String> sharedTargets() {
        return Collections.unmodifiableSet(shared.keySet());
    }
}
