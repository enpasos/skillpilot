package com.skillpilot.backend.api;

import java.util.List;

public record CurriculumQualityOverview(
                String landscapeId,
                String subject,
                String maturity,
                long goals,
                long atomicGoals,
                int warnings,
                int failures,
                String qualityStatus,
                HumanTrialSummary humanTrial,
                BuildingBlockProgress buildingBlocks,
                List<SchoolCourseQuality> courses) {
}
