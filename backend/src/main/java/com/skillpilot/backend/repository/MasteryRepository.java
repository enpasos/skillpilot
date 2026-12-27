package com.skillpilot.backend.repository;

import com.skillpilot.backend.domain.Mastery;
import com.skillpilot.backend.domain.MasteryId;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MasteryRepository extends JpaRepository<Mastery, MasteryId> {
    interface LearnerAchievementDate {
        String getSkillpilotId();

        Instant getFirstAchievedAt();
    }

    List<Mastery> findByLearner_SkillpilotId(String skillpilotId);

    @Query("select m.id.goalKey from Mastery m where m.id.skillpilotId = :learnerId "
            + "and m.id.goalKey in :goalIds and m.value >= :threshold")
    Set<String> findMasteredGoalIds(@Param("learnerId") String learnerId,
            @Param("goalIds") List<String> goalIds, @Param("threshold") double threshold);

    interface PassedGoal {
        String getGoalId();

        Instant getPassedAt();
    }

    /** The goals with a passed result stored since the given instant: normally the few of today and yesterday. */
    @Query("select m.id.goalKey as goalId, m.updatedAt as passedAt from Mastery m "
            + "where m.id.skillpilotId = :learnerId and m.value >= :threshold and m.updatedAt >= :since")
    List<PassedGoal> findGoalsPassedSince(@Param("learnerId") String learnerId,
            @Param("threshold") double threshold, @Param("since") Instant since);

    List<Mastery> findAllByValueGreaterThanEqual(double value);

    @Query("select m.learner.skillpilotId as skillpilotId, min(m.updatedAt) as firstAchievedAt " +
            "from Mastery m where m.value >= :threshold group by m.learner.skillpilotId")
    List<LearnerAchievementDate> findFirstAchievementDates(@Param("threshold") double threshold);

    @Query("select m.updatedAt from Mastery m where m.value >= :threshold")
    List<Instant> findAllAchievementDates(@Param("threshold") double threshold);

    @Modifying
    @Query("UPDATE Mastery m SET m.updatedAt = :timestamp WHERE m.id.skillpilotId = :skillpilotId AND m.id.goalKey = :goalKey")
    void updateTimestamp(@Param("skillpilotId") String skillpilotId, @Param("goalKey") String goalKey,
            @Param("timestamp") Instant timestamp);
}
