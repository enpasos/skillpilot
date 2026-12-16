package com.skillpilot.backend.connectors.claude.v1.mcp;

import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class ClaudeV1MotionTangentIntegrationTest extends ClaudeV1SectionWalkSupport {
    static Stream<Arguments> courses() {
        return upperMotionCourses("MV", "SH", "SL", "SN");
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("courses")
    void finishUpperCartAndFollowTangent(Walk walk, boolean autoPilot) throws Exception {
        walkUpperMotion(walk, autoPilot);
    }
}
