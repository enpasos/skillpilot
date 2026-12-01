package com.skillpilot.backend.connectors.claude.v1.mcp;

import com.skillpilot.backend.connectors.claude.v1.ClaudeV1TestProperties;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/**
 * The nested course of {@link ClaudeV1NestedDeclaredUnitIntegrationTest} with its units declared on its catalog
 * clusters (Product Owner, 1 December 2026): every step of the chat runs the same, unit by unit.
 */
@SpringBootTest(properties = {
        "skillpilot.landscapes.directory=src/test/resources/nested-unit-course-clusters",
        "spring.datasource.url=jdbc:h2:mem:nested-unit-course-clusters;DB_CLOSE_DELAY=-1;NON_KEYWORDS=VALUE",
        ClaudeV1TestProperties.ENABLED,
        ClaudeV1TestProperties.SIGNING_SECRET,
        ClaudeV1TestProperties.CAPABILITY_SECRET,
        ClaudeV1TestProperties.BETA_DISABLED
})
@ActiveProfiles("test")
class ClaudeV1NestedClusterUnitIntegrationTest extends ClaudeV1NestedDeclaredUnitIntegrationTest {
}
