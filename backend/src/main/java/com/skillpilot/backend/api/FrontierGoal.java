package com.skillpilot.backend.api;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.skillpilot.backend.landscape.ExamData;
import java.util.List;

public record FrontierGoal(
                String id,
                String title,
                String description,
                String type, // "atomic" or "cluster"
                String nodeKind, // "exam" | "tutor" | "memory"
                String semanticKind, // authoritative goal semantics, e.g. "orientation"
                String reason,
                java.util.List<String> tags,
                java.util.List<GoalSourceLink> resourceLinks,
                String sourceRef,
                String sourceLicense,
                String sourceLicenseUrl,
                ExamData examData,
                @JsonIgnore boolean examReadyForSelection,
                @JsonIgnore java.util.List<String> selectionGoalIds,
                @JsonInclude(JsonInclude.Include.NON_NULL) StudyGuidance studyGuidance,
                // The goal's authored English text. Only the coach projection reads it, through
                // SessionLanguage, to give an English session the authored English text.
                @JsonIgnore String titleEn,
                @JsonIgnore String descriptionEn,
                @JsonIgnore PreparationTarget preparationTarget) {

        /** One regular course goal that needs this preparation. It is not a navigation choice. */
        public record PreparationTarget(String title, String titleEn) {}

        public FrontierGoal withPreparationTarget(PreparationTarget target) {
                return new FrontierGoal(id, title, description, type, nodeKind, semanticKind, reason, tags, resourceLinks,
                                sourceRef, sourceLicense, sourceLicenseUrl, examData, examReadyForSelection,
                                selectionGoalIds, studyGuidance, titleEn, descriptionEn, target);
        }

        public FrontierGoal(String id, String title, String description, String type, String nodeKind,
                        String semanticKind, String reason, List<String> tags, List<GoalSourceLink> resourceLinks,
                        String sourceRef, String sourceLicense, String sourceLicenseUrl, ExamData examData,
                        boolean examReadyForSelection, List<String> selectionGoalIds, StudyGuidance studyGuidance,
                        String titleEn, String descriptionEn) {
                this(id, title, description, type, nodeKind, semanticKind, reason, tags, resourceLinks, sourceRef,
                                sourceLicense, sourceLicenseUrl, examData, examReadyForSelection, selectionGoalIds,
                                studyGuidance, titleEn, descriptionEn, null);
        }

        public record StudyGuidance(
                        @JsonInclude(JsonInclude.Include.NON_EMPTY) List<String> recommendedPreparationGoalIds,
                        @JsonInclude(JsonInclude.Include.NON_DEFAULT) boolean voluntary) {
                public StudyGuidance {
                        recommendedPreparationGoalIds = List.copyOf(recommendedPreparationGoalIds);
                }
        }

        public FrontierGoal {
                selectionGoalIds = selectionGoalIds == null || selectionGoalIds.isEmpty()
                                ? id == null || id.isBlank() ? java.util.List.of() : java.util.List.of(id)
                                : java.util.List.copyOf(selectionGoalIds);
        }

        /** A goal without authored English text. */
        public FrontierGoal(String id, String title, String description, String type, String nodeKind,
                        String semanticKind, String reason, List<String> tags, List<GoalSourceLink> resourceLinks,
                        String sourceRef, String sourceLicense, String sourceLicenseUrl, ExamData examData,
                        boolean examReadyForSelection, List<String> selectionGoalIds, StudyGuidance studyGuidance) {
                this(id, title, description, type, nodeKind, semanticKind, reason, tags, resourceLinks, sourceRef,
                                sourceLicense, sourceLicenseUrl, examData, examReadyForSelection, selectionGoalIds,
                                studyGuidance, null, null);
        }

        /** The same goal with other description texts, for example with its lesson. */
        public FrontierGoal withDescriptions(String text, String englishText) {
                return new FrontierGoal(id, title, text, type, nodeKind, semanticKind, reason, tags, resourceLinks,
                                sourceRef, sourceLicense, sourceLicenseUrl, examData, examReadyForSelection,
                                selectionGoalIds, studyGuidance, titleEn, englishText, preparationTarget);
        }

        /** The same goal with its authored English title and description. */
        public FrontierGoal withEnglishText(String englishTitle, String englishDescription) {
                return new FrontierGoal(id, title, description, type, nodeKind, semanticKind, reason, tags, resourceLinks,
                                sourceRef, sourceLicense, sourceLicenseUrl, examData, examReadyForSelection,
                                selectionGoalIds, studyGuidance, englishTitle, englishDescription, preparationTarget);
        }

        public FrontierGoal(String id, String title, String description, String type, String nodeKind,
                        String semanticKind, String reason, List<String> tags, List<GoalSourceLink> resourceLinks,
                        String sourceRef, String sourceLicense, String sourceLicenseUrl, ExamData examData,
                        boolean examReadyForSelection, List<String> selectionGoalIds) {
                this(id, title, description, type, nodeKind, semanticKind, reason, tags, resourceLinks, sourceRef,
                                sourceLicense, sourceLicenseUrl, examData, examReadyForSelection, selectionGoalIds, null);
        }

        /**
         * Compatibility constructor for callers without a compound focus
         * selection. Ordinary goals select themselves; a broader-focus option
         * may carry several replacement roots through {@link #selectionGoalIds()}.
         */
        public FrontierGoal(
                        String id,
                        String title,
                        String description,
                        String type,
                        String nodeKind,
                        String semanticKind,
                        String reason,
                        java.util.List<String> tags,
                        java.util.List<GoalSourceLink> resourceLinks,
                        String sourceRef,
                        String sourceLicense,
                        String sourceLicenseUrl,
                        ExamData examData,
                        boolean examReadyForSelection) {
                this(
                                id,
                                title,
                                description,
                                type,
                                nodeKind,
                                semanticKind,
                                reason,
                                tags,
                                resourceLinks,
                                sourceRef,
                                sourceLicense,
                                sourceLicenseUrl,
                                examData,
                                examReadyForSelection,
                                id == null || id.isBlank() ? java.util.List.of() : java.util.List.of(id));
        }

        /**
         * Compatibility constructor for callers without the internal exam
         * readiness proof. Only the learner service may set that proof after
         * validating the canonical exam payload.
         */
        public FrontierGoal(
                        String id,
                        String title,
                        String description,
                        String type,
                        String nodeKind,
                        String semanticKind,
                        String reason,
                        java.util.List<String> tags,
                        java.util.List<GoalSourceLink> resourceLinks,
                        String sourceRef,
                        String sourceLicense,
                        String sourceLicenseUrl,
                        ExamData examData) {
                this(
                                id,
                                title,
                                description,
                                type,
                                nodeKind,
                                semanticKind,
                                reason,
                                tags,
                                resourceLinks,
                                sourceRef,
                                sourceLicense,
                                sourceLicenseUrl,
                                examData,
                                false,
                                id == null || id.isBlank() ? java.util.List.of() : java.util.List.of(id));
        }

        /**
         * Compatibility constructor for callers that do not yet publish semantic
         * classification. Runtime projections should prefer the canonical
         * constructor so an explicit semantic kind cannot be lost and then
         * reconstructed from legacy tags.
         */
        public FrontierGoal(
                        String id,
                        String title,
                        String description,
                        String type,
                        String nodeKind,
                        String reason,
                        java.util.List<String> tags,
                        java.util.List<GoalSourceLink> resourceLinks,
                        String sourceRef,
                        String sourceLicense,
                        String sourceLicenseUrl,
                        ExamData examData) {
                this(
                                id,
                                title,
                                description,
                                type,
                                nodeKind,
                                null,
                                reason,
                                tags,
                                resourceLinks,
                                sourceRef,
                                sourceLicense,
                                sourceLicenseUrl,
                                examData,
                                false,
                                id == null || id.isBlank() ? java.util.List.of() : java.util.List.of(id));
        }

        public FrontierGoal withSelectionGoalIds(java.util.List<String> goalIds) {
                return new FrontierGoal(
                                id,
                                title,
                                description,
                                type,
                                nodeKind,
                                semanticKind,
                                reason,
                                tags,
                                resourceLinks,
                                sourceRef,
                                sourceLicense,
                                sourceLicenseUrl,
                                examData,
                                examReadyForSelection,
                                goalIds,
                                studyGuidance,
                                titleEn,
                                descriptionEn,
                                preparationTarget);
        }

        public FrontierGoal withStudyGuidance(StudyGuidance guidance) {
                return new FrontierGoal(id, title, description, type, nodeKind, semanticKind, reason, tags, resourceLinks,
                                sourceRef, sourceLicense, sourceLicenseUrl, examData, examReadyForSelection,
                                selectionGoalIds, guidance, titleEn, descriptionEn, preparationTarget);
        }

        @JsonIgnore
        public boolean voluntaryStudy() {
                return studyGuidance != null && studyGuidance.voluntary();
        }
}
