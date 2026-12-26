package com.skillpilot.backend.api;

/**
 * The level of one course of a school subject: the lower stage ({@code seki}), the basic ({@code gk}) or the advanced
 * course ({@code lk}). {@code buildingBlocks} counts the blocks of this course that carry M9, or is null while unknown.
 */
public record SchoolCourseQuality(String course, String level, BuildingBlockProgress buildingBlocks) {}
