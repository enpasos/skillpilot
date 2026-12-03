package com.skillpilot.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/**
 * A plan holds nothing to work on: no open goal of a learning section, no unit assignment and no learning
 * focus. The planning interface names this reason, so it has a code of its own.
 */
public final class LearningPlanNoOpenGoalsException extends ResponseStatusException {

    public LearningPlanNoOpenGoalsException() {
        super(HttpStatus.CONFLICT, "The plan contains no currently open atomic goals");
    }
}
