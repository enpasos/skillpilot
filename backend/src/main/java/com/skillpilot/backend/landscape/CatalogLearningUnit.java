package com.skillpilot.backend.landscape;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

/**
 * The declaration that makes a cluster of a course landscape a learning unit (Product Owner, 1 December 2026;
 * docs/dev/course-units-on-clusters-concept-2026-12-01.md). Parent, sibling order, own goals, opening and name
 * are read from the catalog ({@link CatalogLearningUnits}); the cluster ID is the unit's only ID. {@code after}
 * names the goal IDs of sibling unit clusters (B9: order only); absent, it declares no order.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
@JsonIgnoreProperties(ignoreUnknown = true)
public record CatalogLearningUnit(String promise, String promiseEn, String revision, List<String> after) {
}
