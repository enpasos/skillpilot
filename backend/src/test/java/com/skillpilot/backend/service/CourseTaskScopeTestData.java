package com.skillpilot.backend.service;

import java.util.List;

/**
 * Fixed test data for the course rule of tasks (Product Owner, 5 December 2026), written down by hand so that a test
 * does not take its expectation from the code it checks.
 */
public final class CourseTaskScopeTestData {
    /**
     * The Hessian Mathematics tasks the Grundkurs does not offer: each directly requires a goal of the Leistungskurs
     * only. The Q3 tasks among them are 9cf020ee, 99e45593, 3c8c4a64 and c83dc2d1.
     */
    public static final List<String> HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS = List.of(
            "1969d4dc-2ba6-5c26-ad7c-6e0114ab1fdf", "226e5c66-b5ce-5b58-a11c-7ed64feadcc1",
            "2f8a3a90-717d-5ac1-b54e-facca26e9008", "3c8c4a64-f6d0-5eaf-b35a-d97c8566ee3b",
            "4c319dfd-ebb1-504b-a036-c780e1915900", "5886c6e8-2bea-5401-a834-9bd621b04bda",
            "6420e4be-fcb1-537a-8367-206431e5b14e", "7337049a-c85c-5b94-adaa-81dc93528bf8",
            "81823f27-0c92-5444-ac4e-32b83169f318", "97fb270f-9ede-5fe0-9a1f-600ffbd65610",
            "99b3435a-fdda-5d1b-9681-0ae6d7d5bfcd", "99e45593-8509-5f51-832e-39ed2a9c10d9",
            "9cf020ee-4f6b-554e-97d6-eca3e2aabe99", "a8525adc-fad3-53f5-953f-213bd37b09e8",
            "b9a501c4-9d74-5514-b77b-895980b89b1b", "c83dc2d1-f44f-5fae-86ce-280c68c3c55e",
            "e45a39e5-cc9b-577e-a28d-691319410b9a", "f77b9b40-6afc-5d9e-821e-79903bbbcb94");

    private CourseTaskScopeTestData() {
    }
}
