package com.skillpilot.backend.connectors.claude.v1.mcp;

import java.util.stream.Stream;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

class ClaudeV1MotionCartTransferIntegrationTest extends ClaudeV1SectionWalkSupport {
    static Stream<Arguments> courses() {
        var lower = Stream.of("BW", "BY").map(land -> new Walk(land + " Sek I", PHYSICS, "DE-" + land, "SekI", null,
                "physik/de-" + land.toLowerCase(java.util.Locale.ROOT) + "-seki.view.json", "physics-motion-cart", CART_OPENING));
        var both = Stream.of("BW", "BY", "BE").flatMap(land -> motionWalks(land, "CrossStage"));
        return Stream.concat(Stream.concat(lower, both), motionWalks("BE", "SekII"))
                .flatMap(walk -> switch (walk.jurisdiction()) {
                    // Both durations use the same published view. Exercise each actual selection.
                    case "DE-BW" -> Stream.of(walk.withDuration("G8"), walk.withDuration("G9"));
                    case "DE-BY" -> Stream.of(walk.withDuration("G9"));
                    default -> Stream.of(walk);
                })
                .flatMap(walk -> Stream.of(Arguments.of(walk, true), Arguments.of(walk, false)));
    }

    @ParameterizedTest(name = "{0}, AutoPilot {1}")
    @MethodSource("courses")
    void finishUpperCartAndFollowTangent(Walk walk, boolean autoPilot) throws Exception {
        walkUpperMotion(walk, autoPilot);
    }
}
