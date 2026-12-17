package com.skillpilot.backend.migration;

import static org.assertj.core.api.Assertions.assertThat;

import com.skillpilot.backend.service.RecutGoalIds;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import liquibase.Contexts;
import liquibase.Liquibase;
import liquibase.database.jvm.JdbcConnection;
import liquibase.resource.ClassLoaderResourceAccessor;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/**
 * Change 050: the card rows of the 16 decks the cut of the Linear Algebra course removed (17 December 2026) move to the
 * deck of their course part, once, without losing a row, and the rollback moves them back.
 */
class LinearAlgebraCardStateMoveMigrationTest {

    private static final String CHANGE = "db/changelog/changes/050-move-linear-algebra-card-states-to-part-decks.yaml";
    private static final String CHANGE_ID = "050-move-linear-algebra-card-states-to-part-decks";
    private static final String PART_1 = "49e5c7c3-a2ba-5e7e-ae76-281ec6289c96";
    private static final String PART_2 = "e9674962-7676-5ad5-8b8e-cb2d3d6e3515";
    private static final String PART_3 = "ed84a79b-571a-50e2-980d-76dde86df192";
    private static final String U1_DECK = "73fa3e31-7e9d-54a0-988e-dd2500e31546";
    private static final String U2_DECK = "e01d5eea-acd6-578e-b5ff-e801554e125e";
    /** The first card of every removed deck, with the part deck that holds it since the cut. */
    private static final Map<String, List<String>> FIRST_CARD = orderedMap(
            U1_DECK, "d257af4c-8956-55ec-840e-5d71ce9e48f5", PART_1,
            U2_DECK, "ba755595-899e-540a-905a-b9eb2c2f626d", PART_1,
            "4107ebd2-cf67-527a-87e0-4cb58e816f2a", "442c7531-b673-5cbf-9774-9d0c5d05346c", PART_1,
            "84936089-32ee-57eb-ab81-5ddb611ea118", "ffc85096-568f-59bb-9ac2-94e86f87cea6", PART_1,
            "3c87ee24-13b8-5a13-993c-99547cc72df8", "9791f308-16ef-5bc4-ad6c-13d1f78dac3c", PART_1,
            "3bd226ed-e0cb-5eb2-876d-c81f2fc46459", "3aff3ec2-edcc-53c8-abff-6232177712d6", PART_1,
            "2ad2e1f8-6779-502d-b6d5-1b7a1e23b93a", "cc8845fe-2ffb-5f77-81f9-30fa6e26e34c", PART_1,
            "b2a01485-3059-54eb-aace-5e07ee228706", "18a8c93d-ba72-5b49-a903-1c486bba890f", PART_2,
            "0bee031b-e738-544c-ba16-bd72092058cb", "313677f9-8e48-5601-afea-6a3cc4166b5b", PART_2,
            "5d38f55f-0b65-5ad1-bc28-dc6579e957f4", "712f1c41-e935-548b-aa5b-45f4cc418c3b", PART_2,
            "9810f6c6-0741-5fbe-bcc3-d1a6a65dfda8", "2640bb33-40d9-5c41-bd95-dd03488c594e", PART_2,
            "896288ff-75d7-56f3-a0a6-274308d202e8", "dcac3d83-b0b9-5006-85c1-60e83107d819", PART_3,
            "1d5f1c02-2307-5230-b051-66083360d465", "a1ea2eaf-ab64-58a4-8e67-9e0d035d98ee", PART_3,
            "25e08572-e74b-5d14-8ee4-4cc42cef1547", "37c2abaa-5a91-539f-9542-11963a64828b", PART_3,
            "db914576-de93-5738-8ed8-6667026976fe", "8366afb8-e2ed-5abe-b8b8-cc4b44d76839", PART_3,
            "0d691091-ec60-5c82-9bab-c3906732c3cd", "a82f7b55-6901-5991-9092-4c7dcd3d6a81", PART_3);
    private static final String PASSED = "{\"interval\":6,\"repetition\":2,\"nextReview\":1700000000000,"
            + "\"verifiedRecall\":{\"status\":\"passed\",\"attempts\":1,\"failures\":0,"
            + "\"lastTestedAt\":\"2026-12-01T10:00:00Z\",\"passedAt\":\"2026-12-01T10:00:00Z\"}}";
    private static final LocalDateTime EARLY = LocalDateTime.parse("2026-12-01T10:00:00.123456");

    @ParameterizedTest
    @ValueSource(strings = {";MODE=PostgreSQL", ""})
    void theCardsOfTheRemovedDecksMoveToTheirPartDeckOnce(String mode) throws Exception {
        try (Connection connection = DriverManager.getConnection("jdbc:h2:mem:" + UUID.randomUUID() + mode)) {
            verifyMove(connection);
        }
    }

    /** The same change on a real PostgreSQL server, in a disposable schema of the loopback test database. */
    @Test
    @EnabledIfEnvironmentVariable(named = "SKILLPILOT_TEST_POSTGRES_URL", matches = "jdbc:postgresql://(localhost|127\\.0\\.0\\.1)(:\\d+)?/skillpilot_completion_test")
    void theCardsOfTheRemovedDecksMoveToTheirPartDeckOnceOnPostgres() throws Exception {
        String schema = "card_state_move_" + UUID.randomUUID().toString().replace("-", "");
        try (Connection connection = DriverManager.getConnection(System.getenv("SKILLPILOT_TEST_POSTGRES_URL"),
                System.getenv().getOrDefault("SKILLPILOT_TEST_POSTGRES_USER", "completion_test"),
                System.getenv().getOrDefault("SKILLPILOT_TEST_POSTGRES_PASSWORD", ""))) {
            try (var sql = connection.createStatement()) {
                sql.execute("CREATE SCHEMA " + schema);
                sql.execute("SET search_path TO " + schema);
            }
            try {
                verifyMove(connection);
            } finally {
                connection.setAutoCommit(true);
                try (var sql = connection.createStatement()) {
                    sql.execute("DROP SCHEMA " + schema + " CASCADE");
                }
            }
        }
    }

    private static void verifyMove(Connection connection) throws Exception {
        try (var sql = connection.createStatement()) {
            sql.execute("CREATE TABLE learner (skillpilot_id VARCHAR(80) PRIMARY KEY)");
            sql.execute("""
                    CREATE TABLE learner_client_state (
                      skillpilot_id VARCHAR(80) NOT NULL REFERENCES learner(skillpilot_id),
                      node_id VARCHAR(255) NOT NULL, client_state TEXT, client_state_updated_at TIMESTAMP,
                      PRIMARY KEY (skillpilot_id, node_id))""");
            sql.execute("INSERT INTO learner VALUES ('learner-a'), ('learner-b'), ('learner-c')");
        }
        new Liquibase("db/changelog/changes/047-add-learner-card-state.yaml",
                new ClassLoaderResourceAccessor(), new JdbcConnection(connection)).update(new Contexts());
        if (!connection.getAutoCommit()) connection.commit();

        // learner-a: one passed card in every removed deck, each deck with its node record, the node records later.
        int second = 0;
        for (var entry : FIRST_CARD.entrySet()) {
            LocalDateTime at = EARLY.plusSeconds(++second);
            row(connection, "learner-a", entry.getKey(), entry.getValue().getFirst(), PASSED, "passed", at);
            row(connection, "learner-a", entry.getKey(), "", null, null, at.plusMinutes(1));
        }
        // learner-b: the part deck already holds the U1 card and a node record; the U2 card moves next to them.
        String u1Card = FIRST_CARD.get(U1_DECK).getFirst();
        String u2Card = FIRST_CARD.get(U2_DECK).getFirst();
        row(connection, "learner-b", U1_DECK, u1Card, "{\"interval\":1}", null, EARLY);
        row(connection, "learner-b", U2_DECK, u2Card, PASSED, "passed", EARLY.plusHours(1));
        row(connection, "learner-b", PART_1, u1Card, PASSED, "passed", EARLY.plusHours(2));
        row(connection, "learner-b", PART_1, "", null, null, EARLY.minusDays(1));
        // learner-c: a removed deck whose former block could not be migrated, and another deck of the course.
        damaged(connection, "learner-c", U1_DECK, EARLY);
        row(connection, "learner-c", "another-deck", "card", "{\"interval\":1}", null, EARLY);
        List<List<Object>> before = rows(connection);

        update(connection);

        // Every card row of learner-a is in its part deck, unchanged apart from the deck.
        for (var entry : FIRST_CARD.entrySet()) {
            String card = entry.getValue().getFirst();
            String part = entry.getValue().get(1);
            assertThat(RecutGoalIds.deckSuccessor(entry.getKey())).as("the backend reads the same successor").isEqualTo(part);
            assertThat(nodesOf(connection, "learner-a", card)).as("card of %s", entry.getKey()).containsExactly(part);
            assertThat(cardRow(connection, "learner-a", part, card)).containsExactly(PASSED, "passed",
                    EARLY.plusSeconds(new ArrayList<>(FIRST_CARD.keySet()).indexOf(entry.getKey()) + 1));
        }
        // A new node record per part deck with the latest timestamp of the moved rows; the former records stay.
        assertThat(nodeRecordTime(connection, "learner-a", PART_1)).isEqualTo(EARLY.plusSeconds(7).plusMinutes(1));
        assertThat(nodeRecordTime(connection, "learner-a", PART_2)).isEqualTo(EARLY.plusSeconds(11).plusMinutes(1));
        assertThat(nodeRecordTime(connection, "learner-a", PART_3)).isEqualTo(EARLY.plusSeconds(16).plusMinutes(1));
        assertThat(count(connection, "skillpilot_id = 'learner-a' AND card_id = ''")).isEqualTo(16 + 3);
        // learner-b: a card the part deck already holds keeps that row, the other moves, the node record stays.
        assertThat(cardRow(connection, "learner-b", PART_1, u1Card)).containsExactly(PASSED, "passed", EARLY.plusHours(2));
        assertThat(cardRow(connection, "learner-b", U1_DECK, u1Card)).containsExactly("{\"interval\":1}", null, EARLY);
        assertThat(cardRow(connection, "learner-b", PART_1, u2Card)).containsExactly(PASSED, "passed", EARLY.plusHours(1));
        assertThat(nodeRecordTime(connection, "learner-b", PART_1)).isEqualTo(EARLY.minusDays(1));
        // learner-c: the damaged node stays where it is, no part deck node record, the other deck is untouched.
        assertThat(count(connection, "skillpilot_id = 'learner-c' AND node_id = '" + U1_DECK + "' AND invalid_reason = 'invalid'")).isOne();
        assertThat(count(connection, "skillpilot_id = 'learner-c' AND node_id IN ('" + PART_1 + "', '" + PART_2 + "', '"
                + PART_3 + "')")).isZero();
        assertThat(count(connection, "1 = 1")).as("only the three node records are new").isEqualTo(before.size() + 3);

        // Every statement can run again without effect.
        List<List<Object>> moved = rows(connection);
        try (var sql = connection.createStatement()) {
            sql.executeUpdate("DELETE FROM DATABASECHANGELOG WHERE ID = '" + CHANGE_ID + "'");
        }
        if (!connection.getAutoCommit()) connection.commit();
        update(connection);
        assertThat(rows(connection)).isEqualTo(moved);

        // The rollback moves every card back to its former deck; the node records the change added stay.
        new Liquibase(CHANGE, new ClassLoaderResourceAccessor(), new JdbcConnection(connection)).rollback(1, (String) null);
        List<List<Object>> rolledBack = rows(connection);
        rolledBack.removeIf(row -> "".equals(row.get(2)) && List.of(PART_1, PART_2, PART_3).contains(row.get(1))
                && "learner-a".equals(row.get(0)));
        assertThat(rolledBack).isEqualTo(before);
    }

    private static void update(Connection connection) throws Exception {
        new Liquibase(CHANGE, new ClassLoaderResourceAccessor(), new JdbcConnection(connection)).update(new Contexts());
        if (!connection.getAutoCommit()) connection.commit();
    }

    private static void row(Connection connection, String learner, String node, String card, String state,
            String recall, LocalDateTime updatedAt) throws SQLException {
        try (PreparedStatement insert = connection.prepareStatement("INSERT INTO learner_card_state (skillpilot_id, node_id,"
                + " card_id, card_state, recall_status, practice_repetition, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?)")) {
            insert.setString(1, learner);
            insert.setString(2, node);
            insert.setString(3, card);
            insert.setString(4, state);
            insert.setString(5, recall);
            insert.setObject(6, updatedAt);
            insert.executeUpdate();
        }
        if (!connection.getAutoCommit()) connection.commit();
    }

    private static void damaged(Connection connection, String learner, String node, LocalDateTime updatedAt) throws SQLException {
        try (PreparedStatement insert = connection.prepareStatement("INSERT INTO learner_card_state (skillpilot_id, node_id,"
                + " card_id, practice_repetition, invalid_reason, invalid_state, updated_at) VALUES (?, ?, '', 0, 'invalid', 'not-json', ?)")) {
            insert.setString(1, learner);
            insert.setString(2, node);
            insert.setObject(3, updatedAt);
            insert.executeUpdate();
        }
        if (!connection.getAutoCommit()) connection.commit();
    }

    private static List<String> nodesOf(Connection connection, String learner, String card) throws SQLException {
        List<String> nodes = new ArrayList<>();
        try (PreparedStatement select = connection.prepareStatement(
                "SELECT node_id FROM learner_card_state WHERE skillpilot_id = ? AND card_id = ? ORDER BY node_id")) {
            select.setString(1, learner);
            select.setString(2, card);
            try (ResultSet result = select.executeQuery()) {
                while (result.next()) nodes.add(result.getString(1));
            }
        }
        return nodes;
    }

    private static List<Object> cardRow(Connection connection, String learner, String node, String card) throws SQLException {
        try (PreparedStatement select = connection.prepareStatement("SELECT card_state, recall_status, updated_at"
                + " FROM learner_card_state WHERE skillpilot_id = ? AND node_id = ? AND card_id = ?")) {
            select.setString(1, learner);
            select.setString(2, node);
            select.setString(3, card);
            try (ResultSet result = select.executeQuery()) {
                assertThat(result.next()).as("row of card %s in %s", card, node).isTrue();
                List<Object> values = new ArrayList<>();
                values.add(result.getString(1));
                values.add(result.getString(2));
                values.add(result.getObject(3, LocalDateTime.class));
                return values;
            }
        }
    }

    private static LocalDateTime nodeRecordTime(Connection connection, String learner, String node) throws SQLException {
        try (PreparedStatement select = connection.prepareStatement("SELECT updated_at FROM learner_card_state"
                + " WHERE skillpilot_id = ? AND node_id = ? AND card_id = '' AND invalid_reason IS NULL")) {
            select.setString(1, learner);
            select.setString(2, node);
            try (ResultSet result = select.executeQuery()) {
                assertThat(result.next()).as("node record of %s", node).isTrue();
                return result.getObject(1, LocalDateTime.class);
            }
        }
    }

    private static long count(Connection connection, String condition) throws SQLException {
        try (var statement = connection.createStatement();
                var result = statement.executeQuery("SELECT COUNT(*) FROM learner_card_state WHERE " + condition)) {
            result.next();
            return result.getLong(1);
        }
    }

    private static List<List<Object>> rows(Connection connection) throws SQLException {
        List<List<Object>> rows = new ArrayList<>();
        try (var statement = connection.createStatement(); var result = statement.executeQuery(
                "SELECT skillpilot_id, node_id, card_id, card_state, recall_status, invalid_reason, invalid_state, updated_at"
                        + " FROM learner_card_state ORDER BY skillpilot_id, node_id, card_id")) {
            while (result.next()) {
                List<Object> row = new ArrayList<>();
                for (int column = 1; column <= 7; column++) row.add(result.getString(column));
                row.add(result.getObject(8, LocalDateTime.class));
                rows.add(row);
            }
        }
        return rows;
    }

    private static Map<String, List<String>> orderedMap(String... values) {
        Map<String, List<String>> result = new LinkedHashMap<>();
        for (int index = 0; index < values.length; index += 3) {
            result.put(values[index], List.of(values[index + 1], values[index + 2]));
        }
        return result;
    }
}
