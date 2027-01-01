package com.skillpilot.backend.api;

/** A curriculum that the learner has set up and can go back to, with its setup as the plan of the selected one names it. */
public record KeptCurriculumResponse(String curriculumId, String title, String titleEn, PersonalizationPlan plan) { }
