package com.skillpilot.backend.api;

/**
 * Refusal codes of the Champion role management. Error bodies carry no message text in production,
 * so the role management names a refusal to the user by its code.
 */
public final class ChampionRoleApi {

    /** The account already holds an active role for this curriculum and scope. */
    public static final String ROLE_EXISTS = "CHAMPION_ROLE_EXISTS";
    /** Another active role already counts this learning record for this curriculum and scope. */
    public static final String LEARNER_HOLDS_ROLE = "CHAMPION_LEARNER_HOLDS_ROLE";
    public static final String LEARNER_UNKNOWN = "CHAMPION_LEARNER_UNKNOWN";
    public static final String CURRICULUM_UNKNOWN = "CHAMPION_CURRICULUM_UNKNOWN";
    public static final String SCOPE_OUTSIDE_CURRICULUM = "CHAMPION_SCOPE_OUTSIDE_CURRICULUM";
    /** The role does not exist or belongs to another account; the two are not told apart. */
    public static final String ROLE_NOT_FOUND = "CHAMPION_ROLE_NOT_FOUND";
    public static final String REQUEST_INCOMPLETE = "CHAMPION_REQUEST_INCOMPLETE";

    private ChampionRoleApi() {
    }

    public record ErrorResponse(String errorCode) {
    }
}
