package com.skillpilot.backend;

import java.time.Duration;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import org.junit.jupiter.api.extension.BeforeEachCallback;
import org.junit.jupiter.api.extension.ExtensionContext;

/**
 * Many tests read today's date once and pass it to plan writes, which accept only the server's current date in
 * Europe/Berlin. Such a test fails when midnight passes while it runs. A test that is about to start shortly before
 * midnight therefore waits for the new day. META-INF/services registers this extension for every test.
 */
public final class NoTestAcrossMidnight implements BeforeEachCallback {
    static final ZoneId BERLIN = ZoneId.of("Europe/Berlin");
    /** Longer than the longest test that uses today's date: 171 seconds in CI on 25 December 2026. */
    private static final Duration LONGEST_TEST = Duration.ofMinutes(4);
    static boolean registered;

    @Override
    public void beforeEach(ExtensionContext context) throws InterruptedException {
        registered = true;
        Thread.sleep(waitBefore(ZonedDateTime.now(BERLIN)));
    }

    /** The time until just after midnight in the last minutes of a day, otherwise zero. */
    static Duration waitBefore(ZonedDateTime start) {
        Duration left = Duration.between(start, start.toLocalDate().plusDays(1).atStartOfDay(BERLIN));
        return left.compareTo(LONGEST_TEST) < 0 ? left.plusSeconds(1) : Duration.ZERO;
    }
}
