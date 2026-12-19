package com.skillpilot.backend.service;

import java.util.List;

/**
 * Fixed test data for the course rule of tasks (Product Owner, 5 December 2026), written down by hand so that a test
 * does not take its expectation from the code it checks.
 */
public final class CourseTaskScopeTestData {
    /** The combined task is historical. Its absence is independent of the course filter. */
    public static final String HISTORICAL_COMPLEX_TASK = "a8525adc-fad3-53f5-953f-213bd37b09e8";
    public static final String HISTORICAL_HYPOTHESIS_TASK = "99e45593-8509-5f51-832e-39ed2a9c10d9";
    public static final String HISTORICAL_DATA_TASK = "c83dc2d1-f44f-5fae-86ce-280c68c3c55e";
    public static final String HYPOTHESIS_TASK = "76f38b00-03a8-5afd-8bc8-f737abbb30cb";
    public static final String DATA_TASK = "a03dc5af-44b4-53a6-9d82-fa5103d69374";

    /**
     * The Hessian Mathematics tasks the Grundkurs does not offer: each directly requires a goal of the Leistungskurs
     * only. The Q3 tasks among them are 9cf020ee, 76f38b00, 3c8c4a64 and a03dc5af.
     */
    public static final List<String> HESSIAN_MATH_TASKS_OUTSIDE_GRUNDKURS = List.of(
            "1969d4dc-2ba6-5c26-ad7c-6e0114ab1fdf", "226e5c66-b5ce-5b58-a11c-7ed64feadcc1",
            "2f8a3a90-717d-5ac1-b54e-facca26e9008", "3c8c4a64-f6d0-5eaf-b35a-d97c8566ee3b",
            "4c319dfd-ebb1-504b-a036-c780e1915900", "5886c6e8-2bea-5401-a834-9bd621b04bda",
            "6420e4be-fcb1-537a-8367-206431e5b14e", "7337049a-c85c-5b94-adaa-81dc93528bf8",
            HYPOTHESIS_TASK, "81823f27-0c92-5444-ac4e-32b83169f318", "97fb270f-9ede-5fe0-9a1f-600ffbd65610",
            "99b3435a-fdda-5d1b-9681-0ae6d7d5bfcd", "9cf020ee-4f6b-554e-97d6-eca3e2aabe99",
            DATA_TASK, "b9a501c4-9d74-5514-b77b-895980b89b1b",
            "e45a39e5-cc9b-577e-a28d-691319410b9a", "f77b9b40-6afc-5d9e-821e-79903bbbcb94");

    /**
     * The tasks of Hessian upper-stage Physics the Grundkurs does not offer. Since #428 (8 December 2026) ab2b9c0f,
     * eecb0af8 and f532c772 are no longer among them: they no longer require a Leistungskurs goal that none of their
     * parts examines. b585ff81 stays out: its parts examine the energies in the infinite potential well, the probability
     * reading of the wave function and the position-momentum uncertainty, which the Hessian Kerncurriculum assigns to the
     * Leistungskurs (Q4.1), so since #428 its own tags name the Leistungskurs only.
     */
    public static final List<String> HESSIAN_PHYSICS_TASKS_OUTSIDE_GRUNDKURS = List.of(
            "0f5346d6-de1b-5e38-aaba-68db205e594b", "15cb40f1-e2d3-5754-9e7b-e8888fe78340",
            "22bdd29e-00d3-5d43-97d6-8b442b8bfc8c", "36d5b915-1cb8-5a05-b64a-5f9497a33d1f",
            "4a58df57-f791-502f-8b8d-9ba155e46035", "4daef009-6425-526a-8574-4fa75f28f946",
            "50328a4f-91e8-5c8b-8d61-8f9c98a5cddf", "5a5bc118-4420-5bb7-94c3-67837f2ce0dd",
            "a3e22e70-6629-5c74-a8ae-a8c4f55c72a0", "a94f9b05-ecb1-5a13-8364-44c1c98be8e4",
            "b585ff81-6332-5d11-ae63-ee6a9928c00d");

    private CourseTaskScopeTestData() {
    }
}
