package com.skillpilot.backend.connectors.claude.v1.session;

import java.time.Instant;

/**
 * Persisted, HMAC-addressed Claude v1 learning session.
 *
 * <p>{@code lastRenderedGoalId} is the goal whose approved image this session rendered last. It is
 * presentation metadata of the session, never learner state, and is {@code null} for a new session.</p>
 */
public record ClaudeV1LearningSession(
        String tokenHash,
        String learnerId,
        Instant startedAt,
        Instant expiresAt,
        String communicationLocale,
        long stateVersion,
        String completionContract,
        String lastRenderedGoalId) {
    public ClaudeV1LearningSession(String tokenHash, String learnerId, Instant startedAt,
            Instant expiresAt, String communicationLocale, long stateVersion) {
        this(tokenHash, learnerId, startedAt, expiresAt, communicationLocale, stateVersion, null);
    }

    public ClaudeV1LearningSession(String tokenHash, String learnerId, Instant startedAt,
            Instant expiresAt, String communicationLocale, long stateVersion, String completionContract) {
        this(tokenHash, learnerId, startedAt, expiresAt, communicationLocale, stateVersion, completionContract, null);
    }
}
