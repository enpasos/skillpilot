package com.skillpilot.backend;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class NoTestAcrossMidnightTest {
    @ParameterizedTest(name = "{0} waits {1} s")
    @CsvSource({
            "2026-12-25T12:00:00, 0",
            "2026-12-25T23:55:59, 0",
            "2026-12-25T23:56:01, 240",
            "2026-12-25T23:59:54, 7",
            "2026-12-26T00:00:00, 0"
    })
    void onlyTheLastMinutesOfTheDayWait(LocalDateTime start, long seconds) {
        assertThat(NoTestAcrossMidnight.waitBefore(start.atZone(NoTestAcrossMidnight.BERLIN))).hasSeconds(seconds);
    }

    @Test
    void isRegisteredForEveryTest() {
        assertThat(NoTestAcrossMidnight.registered).isTrue();
    }
}
