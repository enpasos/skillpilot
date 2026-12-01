package com.skillpilot.backend.composition;

import java.util.Map;

/** Test access to the fixture helpers of {@link CompositionViewUnitsTest} from other packages. */
public final class CompositionViewUnitsTestAccess {
    private CompositionViewUnitsTestAccess() {}

    public static Map<String, Object> node(Map<String, Object> view, String id) {
        return CompositionViewUnitsTest.node(view, id);
    }
}
