package com.skillpilot.backend.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillpilot.backend.domain.Learner;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Objects;
import java.util.SequencedMap;

/**
 * What a learner has set up in the root curricula that are not selected now. A learner works in one root at a time. A
 * change of the root keeps the present setup here and brings back the one of the new root, so nobody answers the same
 * questions twice (Product Owner, 1 January 2027). The last one that was left stands last.
 */
final class KeptCurricula {

    static final Setup NONE = new Setup(null, List.of());

    /** The Personal Curriculum as the learner row held it, and the learning focus. A later version may add more. */
    @JsonIgnoreProperties(ignoreUnknown = true)
    record Setup(String personalCurriculum, List<String> plannedGoals) {
        Setup {
            plannedGoals = plannedGoals == null ? List.of() : List.copyOf(plannedGoals);
        }
    }

    private KeptCurricula() { }

    /** The kept setups by the ID of their root. A text that cannot be read holds none. */
    static SequencedMap<String, Setup> read(Learner learner, ObjectMapper objectMapper) {
        LinkedHashMap<String, Setup> kept = null;
        try {
            if (learner.getKeptCurricula() != null) {
                kept = objectMapper.readValue(learner.getKeptCurricula(), new TypeReference<LinkedHashMap<String, Setup>>() { });
            }
        } catch (JsonProcessingException unreadable) {
            // The learner goes on without the ones that were kept.
        }
        if (kept == null) return new LinkedHashMap<>();
        kept.values().removeIf(Objects::isNull);
        return kept;
    }

    /** Adds the setup of the selected root, if there is one. */
    static void keepSelected(SequencedMap<String, Setup> kept, Learner learner, List<String> plannedGoals) {
        String curriculumId = learner.getSelectedCurriculum();
        if (curriculumId == null || (learner.getPersonalCurriculum() == null && plannedGoals.isEmpty())) return;
        kept.putLast(curriculumId, new Setup(learner.getPersonalCurriculum(), plannedGoals));
    }

    /** Without a kept setup the column stays empty, and a backup looks as it did before there were any. */
    static void store(Learner learner, SequencedMap<String, Setup> kept, ObjectMapper objectMapper) {
        try {
            learner.setKeptCurricula(kept.isEmpty() ? null : objectMapper.writeValueAsString(kept));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Cannot keep the setup of a curriculum", e);
        }
    }
}
