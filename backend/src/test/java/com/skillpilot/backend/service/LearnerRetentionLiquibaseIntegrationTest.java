package com.skillpilot.backend.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.skillpilot.backend.domain.Learner;
import com.skillpilot.backend.repository.LearnerRepository;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.dao.DataIntegrityViolationException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

/** Executes the real Liquibase schema, native retention query and DB cascades. */
@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:learner-retention-liquibase;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE;NON_KEYWORDS=VALUE",
        // The production schema is validated against PostgreSQL. H2 reports
        // TEXT as CLOB, so this portability gate runs Liquibase and the real
        // queries/cascades without Hibernate's type-name comparison.
        "spring.jpa.hibernate.ddl-auto=none",
        "spring.liquibase.enabled=true",
        "spring.liquibase.change-log=classpath:db/changelog/db.changelog-master.yaml",
        "spring.security.oauth2.client.registration.github.client-id=retention-test-client",
        "spring.security.oauth2.client.registration.github.client-secret=retention-test-secret",
        "skillpilot.security.signing-secret=retention-test-signing-secret",
        "skillpilot.learner-retention.enabled=false",
        "skillpilot.claude.enabled=false",
        "skillpilot.openai.coach.v1.enabled=false"
})
class LearnerRetentionLiquibaseIntegrationTest {

    private static final String DUE_ID = "retention-due";
    private static final String ACTIVE_ID = "retention-active";
    private static final String REJECTED_ID = "retention-rejected";
    private static final String CLAUDE_SUBJECT = "retention-claude-subject";
    private static final String APP_OAUTH_PRINCIPAL = "openai-v1-app-principal";
    private static final String CLAUDE_V1_DELETED_ID = "claude-v1-deleted-learner";
    private static final String CLAUDE_V1_OTHER_ID = "claude-v1-other-learner";

    @Autowired
    private LearnerRepository learners;

    @Autowired
    private LearnerLifecycleService lifecycle;

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void cleanupExecutesNativeLockingQueryAndDeletesOnlyTheCompleteDueLearnerGraph() {
        Instant now = Instant.now();
        learners.saveAndFlush(learner(DUE_ID, now.minus(LearnerLifecycleService.RETENTION_PERIOD).minusSeconds(60)));
        learners.saveAndFlush(learner(ACTIVE_ID, now.minus(LearnerLifecycleService.RETENTION_PERIOD).plusSeconds(60)));

        jdbc.update(
                "INSERT INTO mastery (skillpilot_id, goal_key, value, updated_at) VALUES (?, ?, ?, ?)",
                DUE_ID, "goal-due", 0.5, Timestamp.from(now));
        jdbc.update(
                "INSERT INTO planned_goal (skillpilot_id, goal_id, created_at) VALUES (?, ?, ?)",
                DUE_ID, "focus-due", Timestamp.from(now));
        jdbc.update(
                "INSERT INTO learner_client_state (skillpilot_id, node_id, client_state, client_state_updated_at) VALUES (?, ?, ?, ?)",
                DUE_ID, "node-due", "{}", Timestamp.from(now));
        jdbc.update(
                "INSERT INTO learner_card_state (skillpilot_id, node_id, card_id, card_state, practice_repetition, updated_at) "
                        + "VALUES (?, ?, ?, ?, ?, ?)",
                DUE_ID, "node-due", "card-due", "{\"interval\":1}", 1, Timestamp.from(now));
        jdbc.update(
                "INSERT INTO learner_card_state (skillpilot_id, node_id, card_id, card_state, practice_repetition, updated_at) "
                        + "VALUES (?, ?, ?, ?, ?, ?)",
                ACTIVE_ID, "node-active", "card-active", "{\"interval\":1}", 1, Timestamp.from(now));
        jdbc.update(
                "INSERT INTO curriculum_champion "
                        + "(id, curriculum_id, skillpilot_id, github_id, issues_count, pull_requests_count, created_at) "
                        + "VALUES (?, ?, ?, ?, ?, ?, ?)",
                "champion-due", "curriculum-due", DUE_ID, "github-due", 1, 2, Timestamp.from(now));
        jdbc.update(
                "INSERT INTO chat_start_code (code_hash, learner_skillpilot_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
                "due-start-code", DUE_ID, Timestamp.from(now), Timestamp.from(now.plusSeconds(300)));
        jdbc.update(
                "INSERT INTO chat_session (token_hash, learner_skillpilot_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
                "due-chat-session", DUE_ID, Timestamp.from(now), Timestamp.from(now.plusSeconds(300)));
        jdbc.update(
                "INSERT INTO openai_de_learning_session "
                        + "(token_hash, learner_id, started_at, expires_at, contract_major, state_version, "
                        + "state_schema_version, workflow_version, curriculum_revision, communication_locale, "
                        + "verified_recall_batch_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                "due-openai-session", DUE_ID, Timestamp.from(now), Timestamp.from(now.plusSeconds(300)),
                1, 0, 1, "coach@1.0", "repository@test", "de", 10);
        jdbc.update(
                "INSERT INTO claude_connection (subject, learner_skillpilot_id, created_at) VALUES (?, ?, ?)",
                CLAUDE_SUBJECT, DUE_ID, Timestamp.from(now));

        // A different learner currently records the due ID as import provenance.
        jdbc.update(
                "INSERT INTO learner_copy_sources (learner_id, source_id, copied_at) VALUES (?, ?, ?)",
                ACTIVE_ID, DUE_ID, Timestamp.from(now));

        insertAuthorization("learner-oauth", CLAUDE_SUBJECT);
        insertConsent("learner-client", CLAUDE_SUBJECT);
        insertAuthorization("app-oauth", APP_OAUTH_PRINCIPAL);
        insertConsent("app-client", APP_OAUTH_PRINCIPAL);

        assertThat(lifecycle.deleteInactiveBatch(10)).isEqualTo(1);

        assertThat(learners.existsById(DUE_ID)).isFalse();
        assertThat(learners.existsById(ACTIVE_ID)).isTrue();
        assertThat(count("mastery", "skillpilot_id", DUE_ID)).isZero();
        assertThat(count("planned_goal", "skillpilot_id", DUE_ID)).isZero();
        assertThat(count("learner_client_state", "skillpilot_id", DUE_ID)).isZero();
        assertThat(count("learner_card_state", "skillpilot_id", DUE_ID)).isZero();
        assertThat(count("learner_card_state", "skillpilot_id", ACTIVE_ID)).isOne();
        assertThat(count("curriculum_champion", "skillpilot_id", DUE_ID)).isZero();
        assertThat(count("chat_start_code", "learner_skillpilot_id", DUE_ID)).isZero();
        assertThat(count("chat_session", "learner_skillpilot_id", DUE_ID)).isZero();
        assertThat(count("openai_de_learning_session", "learner_id", DUE_ID)).isZero();
        assertThat(count("claude_connection", "learner_skillpilot_id", DUE_ID)).isZero();
        assertThat(count("learner_copy_sources", "source_id", DUE_ID)).isZero();
        assertThat(count("oauth2_authorization", "principal_name", CLAUDE_SUBJECT)).isZero();
        assertThat(count("oauth2_authorization_consent", "principal_name", CLAUDE_SUBJECT)).isZero();

        // OpenAI V1 OAuth is application-wide and has no learner subject link.
        assertThat(count("oauth2_authorization", "principal_name", APP_OAUTH_PRINCIPAL)).isOne();
        assertThat(count("oauth2_authorization_consent", "principal_name", APP_OAUTH_PRINCIPAL)).isOne();

        // The database prevents a concurrent or later import from recreating
        // the deleted raw ID as provenance. An import can still restore the
        // learning data while omitting a source ID that no longer exists.
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> jdbc.update(
                        "INSERT INTO learner_copy_sources (learner_id, source_id, copied_at) VALUES (?, ?, ?)",
                        ACTIVE_ID, DUE_ID, Timestamp.from(now)))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    /**
     * The learner deletion behind {@code DELETE /api/ui/learners/{skillpilotId}} removes every
     * Claude v1 learning session of that learner, with its exact-once receipts, through the
     * foreign keys of migration 024 ({@code ON DELETE CASCADE}); another learner's session stays.
     */
    @Test
    void confirmedDeletionRemovesTheLearnersClaudeV1LearningSessionsAndKeepsAnotherLearners() {
        Instant now = Instant.now();
        learners.saveAndFlush(learner(CLAUDE_V1_DELETED_ID, now));
        learners.saveAndFlush(learner(CLAUDE_V1_OTHER_ID, now));
        insertClaudeV1Session("claude-v1-deleted-live", CLAUDE_V1_DELETED_ID, now, now.plusSeconds(86_400));
        insertClaudeV1Session("claude-v1-deleted-expired", CLAUDE_V1_DELETED_ID,
                now.minusSeconds(90_000), now.minusSeconds(3_600));
        insertClaudeV1Session("claude-v1-other-live", CLAUDE_V1_OTHER_ID, now, now.plusSeconds(86_400));
        insertClaudeV1Receipt("claude-v1-deleted-live", now);
        insertClaudeV1Receipt("claude-v1-other-live", now);

        lifecycle.deleteConfirmed(CLAUDE_V1_DELETED_ID, CLAUDE_V1_DELETED_ID);

        assertThat(learners.existsById(CLAUDE_V1_DELETED_ID)).isFalse();
        assertThat(count("claude_v1_learning_session", "learner_id", CLAUDE_V1_DELETED_ID)).isZero();
        assertThat(count("claude_v1_session_idempotency", "token_hash", "claude-v1-deleted-live")).isZero();

        assertThat(learners.existsById(CLAUDE_V1_OTHER_ID)).isTrue();
        assertThat(count("claude_v1_learning_session", "learner_id", CLAUDE_V1_OTHER_ID)).isOne();
        assertThat(count("claude_v1_learning_session", "token_hash", "claude-v1-other-live")).isOne();
        assertThat(count("claude_v1_session_idempotency", "token_hash", "claude-v1-other-live")).isOne();
    }

    @Test
    void rejectedDomainResultRollsBackStateMutationAndRetentionActivity() {
        // This learner stays in the database that the tests of this class share. A fixed date would be older than
        // the retention period one day, and the cleanup test would then count one deletion too many.
        Instant lastActivityAt = Instant.now().minus(Duration.ofDays(30)).truncatedTo(ChronoUnit.SECONDS);
        Learner learner = learner(REJECTED_ID, lastActivityAt);
        learner.setActiveGoalId("goal-before");
        learners.saveAndFlush(learner);

        String result = lifecycle.withActivity(
                REJECTED_ID,
                () -> {
                    jdbc.update(
                            "UPDATE learner SET active_goal_id = ? WHERE skillpilot_id = ?",
                            "goal-after",
                            REJECTED_ID);
                    return "conflict";
                },
                "updated"::equals);

        assertThat(result).isEqualTo("conflict");
        assertThat(jdbc.queryForObject(
                        "SELECT active_goal_id FROM learner WHERE skillpilot_id = ?",
                        String.class,
                        REJECTED_ID))
                .isEqualTo("goal-before");
        assertThat(jdbc.queryForObject(
                                "SELECT last_activity_at FROM learner WHERE skillpilot_id = ?",
                                Timestamp.class,
                                REJECTED_ID)
                        .toInstant())
                .isEqualTo(lastActivityAt);
    }

    private Learner learner(String id, Instant lastActivityAt) {
        Learner learner = new Learner();
        learner.setSkillpilotId(id);
        learner.setLastActivityAt(lastActivityAt);
        return learner;
    }

    private void insertClaudeV1Session(String tokenHash, String learnerId, Instant startedAt, Instant expiresAt) {
        jdbc.update(
                "INSERT INTO claude_v1_learning_session "
                        + "(token_hash, learner_id, started_at, expires_at, communication_locale, state_version) "
                        + "VALUES (?, ?, ?, ?, ?, ?)",
                tokenHash, learnerId, Timestamp.from(startedAt), Timestamp.from(expiresAt), "de", 0L);
    }

    private void insertClaudeV1Receipt(String tokenHash, Instant now) {
        jdbc.update(
                "INSERT INTO claude_v1_session_idempotency "
                        + "(token_hash, client_request_id, tool_name, request_hash, response_payload, "
                        + "state_version, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                tokenHash, "00000000-0000-4000-8000-000000000001", "set_skillpilot_focus",
                "0".repeat(64), "{}", 1L, Timestamp.from(now), Timestamp.from(now.plusSeconds(600)));
    }

    private void insertAuthorization(String id, String principal) {
        jdbc.update(
                "INSERT INTO oauth2_authorization "
                        + "(id, registered_client_id, principal_name, authorization_grant_type) "
                        + "VALUES (?, ?, ?, ?)",
                id, "retention-client", principal, "authorization_code");
    }

    private void insertConsent(String clientId, String principal) {
        jdbc.update(
                "INSERT INTO oauth2_authorization_consent "
                        + "(registered_client_id, principal_name, authorities) VALUES (?, ?, ?)",
                clientId, principal, "SCOPE_read");
    }

    private long count(String table, String column, String value) {
        Long count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM " + table + " WHERE " + column + " = ?",
                Long.class,
                value);
        return count == null ? 0L : count;
    }
}
