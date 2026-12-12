package com.skillpilot.backend.landscape;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonAlias;
import java.util.List;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
@JsonIgnoreProperties(ignoreUnknown = true)
public class SkillLandscape {
    @JsonProperty("$schema")
    private String schema;
    private String landscapeFormatVersion;
    @JsonProperty("landscapeId")
    @JsonAlias("id")
    private String landscapeId;
    private String locale;
    private String subject;
    private String frameworkId;
    private String title;
    private String titleEn;
    private String description;
    private String descriptionEn;
    private String country;
    private String region;
    private String schoolType;
    private Boolean compatibilityOnly;
    private Boolean legacyHiddenByDefault;
    private List<LandscapeFilter> filters;
    private PersonalizationFlow personalizationFlow;
    private List<ProgramUnit> programUnits;
    private List<GoalPlacement> goalPlacements;
    private List<CompetencyCatalogEntry> competencyCatalog;
    /** Runtime contract 1.2: absent means no claim (partial); "complete" means every atomic goal is owned. */
    private String learningUnitCoverage;
    /** Authoring evidence is projected only by the first-party curriculum directory. */
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private com.fasterxml.jackson.databind.JsonNode courseQualityProfile;
    private List<LearningGoal> goals;

    public com.fasterxml.jackson.databind.JsonNode getCourseQualityProfile() {
        return courseQualityProfile;
    }

    public void setCourseQualityProfile(com.fasterxml.jackson.databind.JsonNode profile) {
        courseQualityProfile = profile;
    }

    // Only the learner response compiler may supply this runtime scope marker.
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private PersonalCurriculumProjection personalCurriculumProjection;

    public record PersonalCurriculumProjection(
            String revision,
            String rootLandscapeId,
            String scopeRevision,
            List<String> seedAtomicGoalIds,
            List<String> targetGoalIds,
            Map<String, List<String>> requiredByPaths) {
        public PersonalCurriculumProjection {
            seedAtomicGoalIds = List.copyOf(seedAtomicGoalIds);
            targetGoalIds = List.copyOf(targetGoalIds);
            Map<String, List<String>> paths = new java.util.LinkedHashMap<>();
            requiredByPaths.forEach((id, path) -> paths.put(id, List.copyOf(path)));
            requiredByPaths = java.util.Collections.unmodifiableMap(paths);
        }
    }

    public PersonalCurriculumProjection getPersonalCurriculumProjection() {
        return personalCurriculumProjection;
    }

    public void setPersonalCurriculumProjection(PersonalCurriculumProjection projection) {
        personalCurriculumProjection = projection;
    }

    @JsonProperty("$schema")
    public String getSchema() {
        return schema;
    }

    @JsonProperty("$schema")
    public void setSchema(String schema) {
        this.schema = schema;
    }

    public String getLandscapeFormatVersion() {
        return landscapeFormatVersion;
    }

    public void setLandscapeFormatVersion(String landscapeFormatVersion) {
        this.landscapeFormatVersion = landscapeFormatVersion;
    }

    public String getLandscapeId() {
        return landscapeId;
    }

    public void setLandscapeId(String landscapeId) {
        this.landscapeId = landscapeId;
    }

    public String getLocale() {
        return locale;
    }

    public void setLocale(String locale) {
        this.locale = locale;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getFrameworkId() {
        return frameworkId;
    }

    public void setFrameworkId(String frameworkId) {
        this.frameworkId = frameworkId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getTitleEn() {
        return titleEn;
    }

    public void setTitleEn(String titleEn) {
        this.titleEn = titleEn;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    // Getter and Setter for descriptionEn
    public String getDescriptionEn() {
        return descriptionEn;
    }

    public void setDescriptionEn(String descriptionEn) {
        this.descriptionEn = descriptionEn;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getSchoolType() {
        return schoolType;
    }

    public void setSchoolType(String schoolType) {
        this.schoolType = schoolType;
    }

    public Boolean getCompatibilityOnly() {
        return compatibilityOnly;
    }

    public void setCompatibilityOnly(Boolean compatibilityOnly) {
        this.compatibilityOnly = compatibilityOnly;
    }

    public Boolean getLegacyHiddenByDefault() {
        return legacyHiddenByDefault;
    }

    public void setLegacyHiddenByDefault(Boolean legacyHiddenByDefault) {
        this.legacyHiddenByDefault = legacyHiddenByDefault;
    }

    public List<LandscapeFilter> getFilters() {
        return filters;
    }

    public void setFilters(List<LandscapeFilter> filters) {
        this.filters = filters;
    }

    public PersonalizationFlow getPersonalizationFlow() {
        return personalizationFlow;
    }

    public void setPersonalizationFlow(PersonalizationFlow personalizationFlow) {
        this.personalizationFlow = personalizationFlow;
    }

    public List<ProgramUnit> getProgramUnits() {
        return programUnits;
    }

    public void setProgramUnits(List<ProgramUnit> programUnits) {
        this.programUnits = programUnits;
    }

    public List<GoalPlacement> getGoalPlacements() {
        return goalPlacements;
    }

    public void setGoalPlacements(List<GoalPlacement> goalPlacements) {
        this.goalPlacements = goalPlacements;
    }

    public List<CompetencyCatalogEntry> getCompetencyCatalog() {
        return competencyCatalog;
    }

    public void setCompetencyCatalog(List<CompetencyCatalogEntry> competencyCatalog) {
        this.competencyCatalog = competencyCatalog;
    }

    public String getLearningUnitCoverage() {
        return learningUnitCoverage;
    }

    public void setLearningUnitCoverage(String learningUnitCoverage) {
        this.learningUnitCoverage = learningUnitCoverage;
    }

    public List<LearningGoal> getGoals() {
        return goals;
    }

    public void setGoals(List<LearningGoal> goals) {
        this.goals = goals;
    }
}
