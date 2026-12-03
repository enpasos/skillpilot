package com.skillpilot.backend.api;

/**
 * A new Champion role. The learning record that counts for it is named by {@code skillpilotId} or
 * taken from one of the account's own roles ({@code learnerFromRoleId}), so that a Champion who
 * already holds a role never has to type the ID again.
 */
public record ChampionRegistrationRequest(
                String curriculumId,
                String skillpilotId,
                String githubId,
                String topicId,
                String learnerFromRoleId) {

        public ChampionRegistrationRequest(String curriculumId, String skillpilotId, String githubId, String topicId) {
                this(curriculumId, skillpilotId, githubId, topicId, null);
        }
}
