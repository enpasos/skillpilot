package com.skillpilot.backend.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Enumerated;
import java.time.Instant;
import java.util.UUID;
import com.skillpilot.backend.service.learningplan.PeriodBasis;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.DynamicUpdate;

@Entity
@Table(name = "learner")
@DynamicUpdate
public class Learner {

    private static final String DEFAULT_LEARNING_STRATEGY = "SEQUENTIAL";
    private static final boolean DEFAULT_AUTO_PILOT = true;

    @Id
    @Column(name = "skillpilot_id", nullable = false, updatable = false, length = 80)
    private String skillpilotId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    /** Server-authoritative retention timestamp; never restored from backups. */
    @JsonIgnore
    @Column(name = "last_activity_at", nullable = false)
    private Instant lastActivityAt;

    @Column(name = "selected_curriculum")
    private String selectedCurriculum;

    @Column(name = "personal_curriculum", columnDefinition = "TEXT")
    private String personalCurriculum;

    /** The setups of the other root curricula. A backup names them only if there are some, so older signatures stay valid. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    @Column(name = "kept_curricula", columnDefinition = "TEXT")
    private String keptCurricula;

    @Column(name = "client_state", columnDefinition = "TEXT")
    private String clientState;

    @Column(name = "client_state_updated_at")
    private Instant clientStateUpdatedAt;

    @Column(name = "active_goal_id")
    private String activeGoalId;

    @Enumerated(EnumType.STRING)
    @Column(name = "learning_state")
    private LearningState learningState = LearningState.FRONTIER;

    @Column(name = "learning_strategy", nullable = false)
    private String learningStrategy = DEFAULT_LEARNING_STRATEGY;

    @Column(name = "auto_pilot", nullable = false)
    private Boolean autoPilot = DEFAULT_AUTO_PILOT;

    @Column(name = "strict_mode")
    private Boolean strictMode = false;

    @Column(name = "show_goal_visualizations_in_chat", nullable = false)
    private Boolean showGoalVisualizationsInChat = true;

    /** Retained for signed learner backup compatibility. Direct entry is chosen per assessment. */
    @Column(name = "use_assessment_shortcuts", nullable = false)
    private Boolean useAssessmentShortcuts = true;

    @Column(name = "follow_learning_plans", nullable = false)
    private Boolean followLearningPlans = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "learning_plan_period_basis", nullable = false)
    private PeriodBasis learningPlanPeriodBasis = PeriodBasis.WEEK;

    @Column(name = "learning_plan_count_only_explicit_goals", nullable = false)
    private Boolean learningPlanCountOnlyExplicitGoals = false;

    /**
     * Monotone revision of the learner state shared by the cockpit and all
     * coach transports. This is deliberately learner-scoped rather than
     * learning-session-scoped so stale writes are detected across browser and
     * MCP sessions.
     */
    @Column(name = "coach_state_revision", nullable = false)
    private long coachStateRevision;

    /** Server-private, ephemeral completion navigation; excluded from portable backups. */
    @JsonIgnore
    @Column(name = "completion_workflow", columnDefinition = "TEXT")
    private String completionWorkflow;

    @JsonIgnore
    public String getCompletionWorkflow() {
        return completionWorkflow;
    }

    @JsonIgnore
    public void setCompletionWorkflow(String completionWorkflow) {
        this.completionWorkflow = completionWorkflow;
    }

    /** Exact learner-selected destination parked behind a unit opening, never a learning result. */
    @JsonIgnore
    @Column(name = "pending_unit_entry", columnDefinition = "TEXT")
    private String pendingUnitEntry;

    @JsonIgnore
    public String getPendingUnitEntry() { return pendingUnitEntry; }

    @JsonIgnore
    public void setPendingUnitEntry(String pendingUnitEntry) { this.pendingUnitEntry = pendingUnitEntry; }

    @jakarta.persistence.ElementCollection(fetch = jakarta.persistence.FetchType.EAGER)
    @jakarta.persistence.CollectionTable(name = "learner_copy_sources", joinColumns = @jakarta.persistence.JoinColumn(name = "learner_id"))
    private java.util.Set<CopySource> copySources = new java.util.HashSet<>();

    public String getSkillpilotId() {
        return skillpilotId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getLastActivityAt() {
        return lastActivityAt;
    }

    public void setLastActivityAt(Instant lastActivityAt) {
        this.lastActivityAt = lastActivityAt;
    }

    public String getSelectedCurriculum() {
        return selectedCurriculum;
    }

    public void setSelectedCurriculum(String selectedCurriculum) {
        this.selectedCurriculum = selectedCurriculum;
    }

    public String getPersonalCurriculum() {
        return personalCurriculum;
    }

    public void setPersonalCurriculum(String personalCurriculum) {
        this.personalCurriculum = personalCurriculum;
    }

    public String getKeptCurricula() {
        return keptCurricula;
    }

    public void setKeptCurricula(String keptCurricula) {
        this.keptCurricula = keptCurricula;
    }

    public String getClientState() {
        return clientState;
    }

    public void setClientState(String clientState) {
        this.clientState = clientState;
    }

    public Instant getClientStateUpdatedAt() {
        return clientStateUpdatedAt;
    }

    public void setClientStateUpdatedAt(Instant clientStateUpdatedAt) {
        this.clientStateUpdatedAt = clientStateUpdatedAt;
    }

    public java.util.Set<CopySource> getCopySources() {
        return copySources;
    }

    public void setCopySources(java.util.Set<CopySource> copySources) {
        this.copySources = copySources;
    }

    public String getActiveGoalId() {
        return activeGoalId;
    }

    public void setActiveGoalId(String activeGoalId) {
        this.activeGoalId = activeGoalId;
    }

    public LearningState getLearningState() {
        return learningState;
    }

    public void setLearningState(LearningState learningState) {
        this.learningState = learningState;
    }

    public String getLearningStrategy() {
        return learningStrategy != null ? learningStrategy : DEFAULT_LEARNING_STRATEGY;
    }

    public void setLearningStrategy(String learningStrategy) {
        this.learningStrategy = learningStrategy;
    }

    public Boolean getAutoPilot() {
        return autoPilot != null ? autoPilot : DEFAULT_AUTO_PILOT;
    }

    public void setAutoPilot(Boolean autoPilot) {
        this.autoPilot = autoPilot;
    }

    public Boolean getStrictMode() {
        return strictMode;
    }

    public void setStrictMode(Boolean strictMode) {
        this.strictMode = strictMode;
    }

    public Boolean getShowGoalVisualizationsInChat() {
        return showGoalVisualizationsInChat;
    }

    public void setShowGoalVisualizationsInChat(Boolean showGoalVisualizationsInChat) {
        this.showGoalVisualizationsInChat = showGoalVisualizationsInChat;
    }

    // Omit the enabled default so signed learner archives predating this preference
    // retain their exact serialized shape. An explicit opt-out is always included.
    @com.fasterxml.jackson.annotation.JsonInclude(
            value = com.fasterxml.jackson.annotation.JsonInclude.Include.CUSTOM,
            valueFilter = AssessmentShortcutsEnabledFilter.class)
    public Boolean getUseAssessmentShortcuts() {
        return !Boolean.FALSE.equals(useAssessmentShortcuts);
    }

    public void setUseAssessmentShortcuts(Boolean useAssessmentShortcuts) {
        this.useAssessmentShortcuts = useAssessmentShortcuts;
    }

    public static final class AssessmentShortcutsEnabledFilter {
        @Override public boolean equals(Object value) { return Boolean.TRUE.equals(value); }
        @Override public int hashCode() { return Boolean.TRUE.hashCode(); }
    }

    @com.fasterxml.jackson.annotation.JsonInclude(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_DEFAULT)
    public Boolean getFollowLearningPlans() {
        return Boolean.TRUE.equals(followLearningPlans);
    }

    public void setFollowLearningPlans(Boolean followLearningPlans) {
        this.followLearningPlans = followLearningPlans;
    }

    public PeriodBasis getLearningPlanPeriodBasis() {
        return learningPlanPeriodBasis != null ? learningPlanPeriodBasis : PeriodBasis.WEEK;
    }

    public void setLearningPlanPeriodBasis(PeriodBasis learningPlanPeriodBasis) {
        this.learningPlanPeriodBasis = learningPlanPeriodBasis != null ? learningPlanPeriodBasis : PeriodBasis.WEEK;
    }

    // Keep signed archives from before this preference byte-compatible by omitting
    // its inclusive default. This is a counting preference, never a goal result.
    @com.fasterxml.jackson.annotation.JsonInclude(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_DEFAULT)
    public Boolean getLearningPlanCountOnlyExplicitGoals() {
        return Boolean.TRUE.equals(learningPlanCountOnlyExplicitGoals);
    }

    public void setLearningPlanCountOnlyExplicitGoals(Boolean learningPlanCountOnlyExplicitGoals) {
        this.learningPlanCountOnlyExplicitGoals = learningPlanCountOnlyExplicitGoals;
    }

    public long getCoachStateRevision() {
        return coachStateRevision;
    }

    public void setCoachStateRevision(long coachStateRevision) {
        this.coachStateRevision = coachStateRevision;
    }

    // Needed for JPA toolchain to set generated ID
    public void setSkillpilotId(String skillpilotId) {
        this.skillpilotId = skillpilotId;
    }

    @PrePersist
    @PreUpdate
    void ensureId() {
        if (this.skillpilotId == null || this.skillpilotId.isBlank()) {
            this.skillpilotId = UUID.randomUUID().toString();
        }
        if (this.lastActivityAt == null) {
            this.lastActivityAt = Instant.now();
        }
        if (this.learningState == null) {
            this.learningState = LearningState.FRONTIER;
        }
        if (this.learningStrategy == null) {
            this.learningStrategy = DEFAULT_LEARNING_STRATEGY;
        }
        if (this.autoPilot == null) {
            this.autoPilot = DEFAULT_AUTO_PILOT;
        }
        if (this.strictMode == null) {
            this.strictMode = false;
        }
        if (this.showGoalVisualizationsInChat == null) {
            this.showGoalVisualizationsInChat = true;
        }
        if (this.useAssessmentShortcuts == null) {
            this.useAssessmentShortcuts = true;
        }
        if (this.followLearningPlans == null) {
            this.followLearningPlans = false;
        }
        if (this.learningPlanPeriodBasis == null) {
            this.learningPlanPeriodBasis = PeriodBasis.WEEK;
        }
        if (this.learningPlanCountOnlyExplicitGoals == null) {
            this.learningPlanCountOnlyExplicitGoals = false;
        }
    }
}
