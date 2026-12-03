package com.skillpilot.backend.repository;

import com.skillpilot.backend.domain.CurriculumChampion;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CurriculumChampionRepository extends JpaRepository<CurriculumChampion, String> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select c from CurriculumChampion c where c.id = :id")
    Optional<CurriculumChampion> findByIdForUpdate(@org.springframework.data.repository.query.Param("id") String id);

    List<CurriculumChampion> findByCurriculumIdOrderByCreatedAtAsc(String curriculumId);

    /** Ended roles stay as records, so one account or learner can have several rows for one scope. */
    List<CurriculumChampion> findAllByCurriculumIdAndTopicIdAndGithubId(String curriculumId, String topicId,
            String githubId);

    List<CurriculumChampion> findAllByCurriculumIdAndTopicIdAndSkillpilotId(String curriculumId, String topicId,
            String skillpilotId);

    List<CurriculumChampion> findByGithubId(String githubId);
}
