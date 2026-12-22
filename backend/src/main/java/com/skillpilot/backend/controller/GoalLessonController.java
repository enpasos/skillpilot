package com.skillpilot.backend.controller;

import com.skillpilot.backend.service.UnitLearningMaterialService;
import com.skillpilot.backend.service.UnitLearningMaterialService.Lesson;
import java.time.Duration;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/**
 * The lesson of one learning goal, as the coach gets it. The Cockpit asks for it when a goal is opened,
 * so the lessons of a whole subject never enter the application bundle.
 */
@RestController
public class GoalLessonController {

    private final UnitLearningMaterialService materials;

    public GoalLessonController(UnitLearningMaterialService materials) {
        this.materials = materials;
    }

    @GetMapping("/api/ui/goal-lessons/{goalId}")
    public ResponseEntity<Lesson> lesson(@PathVariable String goalId) {
        return materials.goalLesson(goalId)
                .map(lesson -> ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofMinutes(10))).body(lesson))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}
