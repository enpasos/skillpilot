package com.skillpilot.backend.api;

import java.util.List;

/** Evidence inventory for one served unit course; separate from school QA and human trials. */
public record CourseQualityProfile(
        String profileId,
        String scope,
        String bindingStatus,
        String highestVerifiedLevel,
        List<Level> levels) {
    public record Level(String level, String status, List<String> evidence) {}
}
