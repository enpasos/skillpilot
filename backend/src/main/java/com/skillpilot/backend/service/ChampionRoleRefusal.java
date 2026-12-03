package com.skillpilot.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** A refused change of a Champion role, with the code of {@code ChampionRoleApi} that names it. */
public class ChampionRoleRefusal extends ResponseStatusException {

    private final String errorCode;

    public ChampionRoleRefusal(HttpStatus status, String errorCode) {
        super(status, errorCode);
        this.errorCode = errorCode;
    }

    public String errorCode() {
        return errorCode;
    }
}
