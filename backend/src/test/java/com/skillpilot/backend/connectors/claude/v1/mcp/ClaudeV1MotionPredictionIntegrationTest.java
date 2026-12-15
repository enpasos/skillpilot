package com.skillpilot.backend.connectors.claude.v1.mcp;

import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class ClaudeV1MotionPredictionIntegrationTest extends ClaudeV1SectionWalkSupport {
    static Stream<Arguments> courses() {
        return upperMotionCourses("NI", "NW", "HB");
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("courses")
    void finishPredictionAndContinueToAcceleration(Walk walk, boolean autoPilot) throws Exception {
        walkUpperMotion(walk, autoPilot);
    }
}
