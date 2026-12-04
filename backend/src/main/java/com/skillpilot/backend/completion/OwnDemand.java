package com.skillpilot.backend.completion;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Set;
import java.util.TreeSet;

/**
 * The demand of regular targets that no assessment and no card deck of the Personal Curriculum covers (Product Owner,
 * 3 December 2026): each such target is an obligation of its own, and its demand reaches only goals outside the
 * coverage. A covered goal gets demand from the assessments, decks and earlier required goals only, exactly as without
 * the rule, so a passed assessment still credits what it covers. Coverage is closed under prerequisites, so stopping
 * at a covered goal leaves no uncovered goal behind it unreached.
 *
 * @param rootGoalIds the uncovered regular targets of the scope being compiled
 * @param coveredGoalIds the coverage of the whole Personal Curriculum: what its assessments and decks require
 * @param coverageIdentity a digest of the coverage; cache keys hold it instead of the set
 */
public record OwnDemand(Set<String> rootGoalIds, Set<String> coveredGoalIds, String coverageIdentity) {
    public static final OwnDemand NONE = new OwnDemand(Set.of(), Set.of(), "");

    public OwnDemand {
        rootGoalIds = Set.copyOf(rootGoalIds);
        coveredGoalIds = Set.copyOf(coveredGoalIds);
        java.util.Objects.requireNonNull(coverageIdentity, "coverageIdentity");
    }

    /** The coverage of a Personal Curriculum, before any root is known. */
    public static OwnDemand coverage(Set<String> coveredGoalIds) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            for (String id : new TreeSet<>(coveredGoalIds)) {
                digest.update(id.getBytes(StandardCharsets.UTF_8));
                digest.update((byte) '\n');
            }
            return new OwnDemand(Set.of(), coveredGoalIds, HexFormat.of().formatHex(digest.digest()));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    /** These roots against this coverage; without a root there is no own demand at all. */
    public OwnDemand withRoots(Set<String> roots) {
        return roots.isEmpty() ? NONE : new OwnDemand(roots, coveredGoalIds, coverageIdentity);
    }

    /** The roots among these targets, for a scope cut from the Personal Curriculum. */
    public OwnDemand within(Set<String> targets) {
        Set<String> roots = new TreeSet<>(rootGoalIds);
        roots.retainAll(targets);
        return withRoots(roots);
    }
}
