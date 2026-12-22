package com.skillpilot.backend.service.srs;

import java.util.List;
import java.util.Objects;
import java.util.Set;

/**
 * The release rule of issue #85 for one learner and request.
 *
 * <p>A card enters the box only when every one of its understanding goals that
 * counts for the learner is passed. Counted goals are the learner-facing
 * targets of the current projection and extension goals still required as preparations.
 * Passed goals are the learner's own stored mastery at the existing threshold
 * and the evidence-backed unit planning credits (gray check). A learner's
 * extension choice or a reviewed course boundary can exclude a card whose
 * understanding goals were all removed. The course rule of tasks (5 December 2026) excludes a
 * card that names a goal the rule took out and keeps no understanding goal among
 * the goals that count with the rule ({@code courseCountedGoalIds}): its counted
 * understanding goals all left, also when another one was outside the scope
 * before. Cards without understanding goals stay in the deck unless a reviewed scope
 * requires an origin. Excluding a card leaves its stored state unchanged.</p>
 */
public record SrsCardRelease(Set<String> countedGoalIds, Set<String> passedGoalIds,
        Set<String> removedOriginGoalIds, Set<String> courseLeftGoalIds, Set<String> courseCountedGoalIds,
        SrsCardScope scope) {

    private static final SrsCardRelease ALL = new SrsCardRelease(Set.of(), Set.of());

    public SrsCardRelease {
        scope = scope == null ? SrsCardScope.UNCHANGED : scope;
        countedGoalIds = countedGoalIds == null ? Set.of() : countedGoalIds;
        passedGoalIds = passedGoalIds == null ? Set.of() : passedGoalIds;
        removedOriginGoalIds = removedOriginGoalIds == null ? Set.of() : removedOriginGoalIds;
        courseLeftGoalIds = courseLeftGoalIds == null ? Set.of() : courseLeftGoalIds;
        courseCountedGoalIds = courseCountedGoalIds == null ? Set.of() : courseCountedGoalIds;
    }

    public SrsCardRelease(Set<String> countedGoalIds, Set<String> passedGoalIds) {
        this(countedGoalIds, passedGoalIds, Set.of());
    }

    public SrsCardRelease(Set<String> countedGoalIds, Set<String> passedGoalIds, Set<String> removedOriginGoalIds) {
        this(countedGoalIds, passedGoalIds, removedOriginGoalIds, Set.of(), Set.of());
    }

    public SrsCardRelease(Set<String> countedGoalIds, Set<String> passedGoalIds,
            Set<String> removedOriginGoalIds, Set<String> courseLeftGoalIds, Set<String> courseCountedGoalIds) {
        this(countedGoalIds, passedGoalIds, removedOriginGoalIds, courseLeftGoalIds, courseCountedGoalIds, SrsCardScope.UNCHANGED);
    }

    public SrsCardRelease within(SrsCardScope offer) {
        return offer == SrsCardScope.UNCHANGED ? this : new SrsCardRelease(countedGoalIds, passedGoalIds,
                removedOriginGoalIds, courseLeftGoalIds, courseCountedGoalIds, offer);
    }

    /** Releases every card; used where the learner has no curriculum projection. */
    public static SrsCardRelease all() {
        return ALL;
    }

    public SrsCardRelease excludingRemovedOrigins(Set<String> removedGoalIds) {
        return new SrsCardRelease(countedGoalIds, passedGoalIds, removedGoalIds, courseLeftGoalIds, courseCountedGoalIds, scope);
    }

    /**
     * The release without the cards whose counted understanding goals all left with the course rule of tasks:
     * {@code leftGoalIds} are the goals the rule took out, {@code countedWithRule} the goals that count with it.
     */
    public SrsCardRelease excludingCourseLeftOrigins(Set<String> leftGoalIds, Set<String> countedWithRule) {
        return new SrsCardRelease(countedGoalIds, passedGoalIds, removedOriginGoalIds, leftGoalIds, countedWithRule, scope);
    }

    public boolean countsCard(SrsCard card) {
        return card != null && countsProjected(scope.project(card));
    }

    private boolean countsProjected(SrsCard card) {
        if (!scope.includes(card)) return false;
        List<String> origins = card.understandingGoalIds();
        if (origins.isEmpty()) return true;
        if (removedOriginGoalIds.containsAll(origins)) return false;
        return courseLeftGoalIds.isEmpty() || origins.stream().noneMatch(courseLeftGoalIds::contains)
                || origins.stream().anyMatch(courseCountedGoalIds::contains);
    }

    /** Deck order is retained for practice, recall and the derived mastery outcome. */
    public List<SrsCard> countedCards(List<SrsCard> cards) {
        return scope == SrsCardScope.UNCHANGED && removedOriginGoalIds.isEmpty() && courseLeftGoalIds.isEmpty() ? cards
                : cards.stream().filter(Objects::nonNull).map(scope::project).filter(this::countsProjected).toList();
    }

    public boolean isReleased(SrsCard card) {
        if (card == null) return false;
        card = scope.project(card);
        if (!countsProjected(card)) return false;
        for (String goalId : card.understandingGoalIds()) {
            if (countedGoalIds.contains(goalId) && !passedGoalIds.contains(goalId)) {
                return false;
            }
        }
        return true;
    }
}
