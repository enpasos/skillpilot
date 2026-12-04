package com.skillpilot.backend.service;

import java.util.function.Supplier;

/**
 * A coach read that asks for the AutoPilot choice (4 December 2026, decided by Claude under the Product Owner's standing
 * approval and reported to him; reworked after the independent review of the same day). Only the context read of the
 * Claude coach opens one. Every other read, the ChatGPT and Gemini lanes and the contexts that Claude's write tools
 * return included, takes the base path and never computes the choice. Within one request the card box the choice read
 * is kept, so the card step of the same read takes it instead of reading it a second time when its inputs are the same.
 */
public final class CoachAutopilotChoiceRequest {
    private static final ThreadLocal<CoachAutopilotChoiceRequest> CURRENT = new ThreadLocal<>();
    private Object cardSnapshot;

    private CoachAutopilotChoiceRequest() {
    }

    /** Runs {@code read} as a read that asks for the AutoPilot choice; a nested call shares the outer request. */
    public static <T> T asking(Supplier<T> read) {
        if (CURRENT.get() != null) return read.get();
        CURRENT.set(new CoachAutopilotChoiceRequest());
        try {
            return read.get();
        } finally {
            CURRENT.remove();
        }
    }

    static CoachAutopilotChoiceRequest current() {
        return CURRENT.get();
    }

    Object cardSnapshot() {
        return cardSnapshot;
    }

    void cardSnapshot(Object snapshot) {
        cardSnapshot = snapshot;
    }
}
