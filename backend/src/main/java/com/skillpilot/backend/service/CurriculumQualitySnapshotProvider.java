package com.skillpilot.backend.service;

import com.skillpilot.backend.api.BuildingBlockProgress;
import java.util.Collections;
import java.util.Map;

/** Supplies the optional curriculum-quality projection for the active curriculum source mode. */
public interface CurriculumQualitySnapshotProvider {

    CurriculumQualitySnapshot load();

    /** Cheap publication revision used only to invalidate already-derived UI projections. */
    default String revision() { return "unversioned"; }

    record CurriculumQualityEntry(
            String landscapeId,
            String subject,
            String maturity,
            long goals,
            long atomicGoals,
            int warnings,
            int failures,
            int humanTrialBlockingFindings,
            int humanTrialBlockingRuleFailures,
            boolean humanTrialFindingsAvailable,
            Map<String, String> courseLevels) {
        public CurriculumQualityEntry(String landscapeId, String subject, String maturity, long goals,
                long atomicGoals, int warnings, int failures) {
            this(landscapeId, subject, maturity, goals, atomicGoals, warnings, failures, 0, failures, false, Map.of());
        }
    }

    /**
     * {@code wholeCourse}: all blocks have M9, the whole path has been walked and M8 is the current publication.
     * {@code courses}: the same count for each course of a school subject.
     */
    record BuildingBlockQuality(BuildingBlockProgress progress, boolean wholeCourse,
            Map<String, BuildingBlockProgress> courses) {}

    record CurriculumQualitySnapshot(
            Map<String, CurriculumQualityEntry> byLandscapeId,
            Map<String, CurriculumQualityEntry> canonicalSubjects,
            Map<String, LearningUnitQualityAward> standaloneOfferings,
            Map<String, BuildingBlockQuality> buildingBlocks) {
        public CurriculumQualitySnapshot(Map<String, CurriculumQualityEntry> byLandscapeId,
                Map<String, CurriculumQualityEntry> canonicalSubjects) {
            this(byLandscapeId, canonicalSubjects, Map.of(), Map.of());
        }

        public static CurriculumQualitySnapshot empty() {
            return new CurriculumQualitySnapshot(Collections.emptyMap(), Collections.emptyMap());
        }
    }
}
