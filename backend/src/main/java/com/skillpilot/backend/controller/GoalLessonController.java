package com.skillpilot.backend.controller;

import com.skillpilot.backend.service.UnitLearningMaterialService;
import com.skillpilot.backend.service.UnitLearningMaterialService.Lesson;
import com.skillpilot.backend.service.UnitLearningMaterialService.SharedExercise;
import java.time.Duration;
import java.util.Optional;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/**
 * The lesson and the shared exercise of one learning goal, as the coach gets them. The Cockpit asks for them
 * when a goal is opened, so the materials of a whole subject never enter the application bundle.
 */
@RestController
public class GoalLessonController {

    private final UnitLearningMaterialService materials;

    public GoalLessonController(UnitLearningMaterialService materials) {
        this.materials = materials;
    }

    @GetMapping("/api/ui/goal-lessons/{goalId}")
    public ResponseEntity<Lesson> lesson(@PathVariable String goalId) {
        return cached(materials.goalLesson(goalId));
    }

    @GetMapping("/api/ui/goal-exercises/{landscapeId}/{goalId}")
    public ResponseEntity<SharedExercise> exercise(@PathVariable String landscapeId, @PathVariable String goalId) {
        return cached(materials.sharedExercise(landscapeId, goalId));
    }

    private static <T> ResponseEntity<T> cached(Optional<T> material) {
        return material
                .map(body -> ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofMinutes(10))).body(body))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}
