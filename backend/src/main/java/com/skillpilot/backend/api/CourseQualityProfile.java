package com.skillpilot.backend.api;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

/** Evidence inventory for one served unit course; separate from school QA and human trials. */
public record CourseQualityProfile(
        String profileId,
        String scope,
        String bindingStatus,
        String highestVerifiedLevel,
        List<Level> levels,
        @JsonInclude(JsonInclude.Include.NON_NULL) CentralAward centralAward,
        @JsonInclude(JsonInclude.Include.NON_NULL) BuildingBlockProgress buildingBlocks) {
    public CourseQualityProfile(String profileId, String scope, String bindingStatus, String highestVerifiedLevel,
            List<Level> levels) {
        this(profileId, scope, bindingStatus, highestVerifiedLevel, levels, null, null);
    }

    /** Attestation of the separately published, current standalone offering. */
    public record CentralAward(String rulesVersion, String offeringId, String contentSha256, String projectionSha256,
            String evidenceSha256, int units, int understandingGoals, int assessments) {}

    public record Level(String level, String status, List<String> evidence) {}
}
