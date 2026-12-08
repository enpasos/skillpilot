import assert from "node:assert/strict";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  cleanupPendingSkillPilotReviewFixtures,
  prepareSkillPilotReviewFixtures,
  SKILLPILOT_REVIEW_ENVIRONMENT,
} from "../src/skillpilot-review-fixtures.js";

const ROOT_CURRICULUM_ID = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
const MATHEMATICS_CURRICULUM_ID = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
const PHYSICS_CURRICULUM_ID = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
const ORIENTATION_GOAL_ID = "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2";
const PHYSICS_ORIENTATION_GOAL_ID = "5c44b9ba-9b05-4774-95d5-073230d3fc4f";
const MEMORY_GOAL_ID = "77259806-add7-5fcb-b89c-376e1b0c88d6";

interface RequestRecord {
  method: string;
  pathname: string;
  search: string;
  body: unknown;
}

interface MockReviewApiOptions {
  failRequest?: (request: RequestRecord) => boolean;
  serverDate?: string;
}

const jsonResponse = (value: unknown, status = 200): Response => new Response(
  status === 204 ? null : JSON.stringify(value),
  {
    status,
    ...(status === 204 ? {} : { headers: { "content-type": "application/json" } }),
  },
);

const requestBody = (body: BodyInit | null | undefined): unknown => {
  if (typeof body !== "string" || body.length === 0) return undefined;
  return JSON.parse(body) as unknown;
};

const personalizationPlan = (step: number): Record<string, unknown> => {
  const optionsByStep: Record<string, unknown>[][] = [
    [{
      optionId: "jurisdiction-hessen",
      kind: "VALUE",
      landscapeId: ROOT_CURRICULUM_ID,
      filterId: "DE-HE",
    }],
    [{
      optionId: "duration-g9",
      kind: "SCOPE_VALUE",
      scopeKey: "durationModel",
      scopeValue: "G9",
    }],
    [{
      optionId: "stage-sekii",
      kind: "SCOPE_VALUE",
      scopeKey: "stage",
      scopeValue: "SekII",
    }],
    [{
      optionId: "subject-mathematics",
      kind: "VALUE",
      landscapeId: MATHEMATICS_CURRICULUM_ID,
      filterId: null,
    }, {
      optionId: "subject-physics", kind: "VALUE", landscapeId: PHYSICS_CURRICULUM_ID, filterId: null,
    }],
    [{
      optionId: "subject-physics", kind: "VALUE", landscapeId: PHYSICS_CURRICULUM_ID, filterId: null,
    }, { optionId: "finish-subjects", kind: "COMPLETE_GROUP" }],
    [{ optionId: "finish-subjects", kind: "COMPLETE_GROUP" }],
    [
      {
        optionId: "mathematics-gk",
        kind: "VALUE",
        landscapeId: MATHEMATICS_CURRICULUM_ID,
        filterId: "GK",
      },
      {
        optionId: "mathematics-lk",
        kind: "VALUE",
        landscapeId: MATHEMATICS_CURRICULUM_ID,
        filterId: "LK",
      },
    ],
    [{ optionId: "physics-lk", kind: "VALUE", landscapeId: PHYSICS_CURRICULUM_ID, filterId: "LK" }],
  ];
  return step >= optionsByStep.length
    ? { stage: "COMPLETE", options: [] }
    : { stage: "SELECTION", options: optionsByStep[step] };
};

const createMockReviewApi = (options: MockReviewApiOptions = {}) => {
  const requests: RequestRecord[] = [];
  const createdIds: string[] = [];
  const deletedIds: string[] = [];
  const personalizationSteps = new Map<string, number>();
  const mathematicsLearners = new Set<string>();
  const physicsLearners = new Set<string>();
  const activatedPlans = new Map<string, Record<string, unknown>>();
  const asOf = options.serverDate ?? "2026-09-09";

  const fetchImpl = (async (
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : input.toString());
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const body = requestBody(init?.body);
    const request = { method, pathname: url.pathname, search: url.search, body };
    requests.push(request);
    if (options.failRequest?.(request)) return jsonResponse({ error: "planned failure" }, 503);

    if (method === "POST" && url.pathname === "/api/ui/learners") {
      const id = `sps_review_${String(createdIds.length + 1).padStart(8, "0")}`;
      createdIds.push(id);
      personalizationSteps.set(id, 0);
      return jsonResponse({ state: { skillpilotId: id } });
    }

    const learnerMatch = /^\/api\/ui\/learners\/([^/]+)(\/.*)?$/u.exec(url.pathname);
    if (!learnerMatch) return jsonResponse({ error: "unexpected route" }, 404);
    const id = decodeURIComponent(learnerMatch[1]!);
    const suffix = learnerMatch[2] ?? "";

    // Spring's void curriculum endpoint returns HTTP 200 with an empty body in
    // production. The fixture client must accept that successful response
    // without weakening JSON validation for endpoints that return content.
    if (method === "PUT" && ["/curriculum", "/preferences"].includes(suffix)) {
      return new Response(null, { status: 200 });
    }
    if (method === "GET" && suffix === "/personalization-plan") {
      return jsonResponse(personalizationPlan(personalizationSteps.get(id) ?? 0));
    }
    if (method === "POST" && suffix === "/personalization-options") {
      const optionId = (body as { optionId: string }).optionId;
      if (optionId === "subject-mathematics") mathematicsLearners.add(id);
      if (optionId === "subject-physics") physicsLearners.add(id);
      const nextStep = optionId === "subject-physics" ? 5
        : optionId === "finish-subjects" ? (mathematicsLearners.has(id) ? 6 : 7)
        : optionId.startsWith("mathematics-") ? (physicsLearners.has(id) ? 7 : 8)
        : (personalizationSteps.get(id) ?? 0) + 1;
      personalizationSteps.set(id, nextStep);
      return jsonResponse(personalizationPlan(nextStep));
    }
    if (method === "POST" && suffix === "/scope") {
      return jsonResponse({ stateMachine: { goalOptions: [{ id: "first-frontier-goal" }] } });
    }
    if (method === "POST" && suffix === "/active-goal") {
      const requestedGoalId = (body as { goalId?: unknown } | undefined)?.goalId;
      return jsonResponse({ activeGoal: { id: requestedGoalId } });
    }
    if (method === "GET" && suffix === "/planning-scope") {
      const landscapeId = url.searchParams.get("landscapeId");
      const goalId = landscapeId === MATHEMATICS_CURRICULUM_ID ? ORIENTATION_GOAL_ID : PHYSICS_ORIENTATION_GOAL_ID;
      return jsonResponse({ landscapeId, scopeAtomicGoalIds: [goalId], openAtomicGoalIds: [goalId] });
    }
    if (method === "GET" && suffix === "/learning-plans") {
      return jsonResponse(activatedPlans.get(id) ?? { asOf, followLearningPlans: false, plans: [] });
    }
    if (method === "POST" && suffix === "/learning-plans/activate") {
      const request = body as { asOf: string; plans: {
        landscapeId: string; planLabel: string; blocks: { startDate: string; atomicGoalIds: string[] }[];
      }[] };
      assert.equal(request.asOf, asOf);
      const plans = request.plans.map((plan, index) => {
        const dueToday = plan.blocks[0]!.startDate === asOf ? 1 : 0;
        return {
          ...plan, planId: `disposable-plan-${index}`, revision: 1, stale: false,
          nextEligibleGoal: { goalId: plan.blocks[0]!.atomicGoalIds[0] },
          metrics: { totalPlanned: 1, dueThroughToday: 1, completedDueThroughToday: 0,
            openDueThroughToday: 1, dueToday, completedDueToday: 0, openDueToday: dueToday },
        };
      });
      const response = { asOf, followLearningPlans: true, plans,
        selectedLandscapeId: MATHEMATICS_CURRICULUM_ID, activeGoalId: ORIENTATION_GOAL_ID,
        state: { activeGoal: { id: ORIENTATION_GOAL_ID } } };
      activatedPlans.set(id, response);
      return jsonResponse(response);
    }
    if (method === "DELETE" && suffix === "") {
      deletedIds.push(id);
      return jsonResponse(undefined, 204);
    }
    return jsonResponse({ error: "unexpected request" }, 404);
  }) as typeof fetch;

  return { fetchImpl, requests, createdIds, deletedIds };
};

test("prepares the six review learners through first-party setup before their ordinary starts", async () => {
  const mock = createMockReviewApi();
  const fixtures = await prepareSkillPilotReviewFixtures({
    baseUrl: "https://skillpilot.example",
    fetchImpl: mock.fetchImpl,
  });

  assert.equal(fixtures.learnerCount, 6);
  assert.equal(new Set(mock.createdIds).size, 6);
  const review = SKILLPILOT_REVIEW_ENVIRONMENT;
  assert.deepEqual(
    [review.p1SkillpilotId, review.p2SkillpilotId, review.p3SkillpilotId, review.p4SkillpilotId,
      review.p5SkillpilotId, review.d1SkillpilotId].map((key) => fixtures.environment[key]),
    mock.createdIds,
  );
  assert.equal(
    mock.requests.filter((request) => request.method === "POST" && request.pathname.endsWith("/openai/v1/launch")).length,
    0,
    "only the reviewer starts a ChatGPT session",
  );
  const requestsFor = (key: string) => mock.requests.filter((request) =>
    request.pathname.startsWith(`/api/ui/learners/${fixtures.environment[key]}/`));
  assert.deepEqual(requestsFor(review.p1SkillpilotId).map((request) => [request.pathname.split("/").at(-1), request.body]), [
    ["curriculum", { curriculumId: "3bdc6a37-9468-50ab-aee4-0a6180db477b" }],
    ["preferences", { autoPilot: true, learningStrategy: "SEQUENTIAL", followLearningPlans: false, showGoalVisualizationsInChat: true }],
  ]);
  const activeGoalRequests = mock.requests.filter((request) => (
    request.method === "POST" && request.pathname.endsWith("/active-goal")
  ));
  assert.deepEqual(activeGoalRequests.map((request) => request.body),
    [{ goalId: ORIENTATION_GOAL_ID }, { goalId: "53de0639-c08b-53dc-8f70-9b519b7ecbbd" }]);
  const physics = requestsFor(review.p3SkillpilotId);
  const focus = requestsFor(review.p5SkillpilotId);
  assert.deepEqual(physics[1]?.body, { autoPilot: false, learningStrategy: "SEQUENTIAL", followLearningPlans: false, showGoalVisualizationsInChat: false });
  assert.deepEqual(focus[1]?.body, { autoPilot: false, learningStrategy: "SEQUENTIAL", followLearningPlans: false, showGoalVisualizationsInChat: true });
  const cardLearnerOptions = physics.filter((request) => request.pathname.endsWith("/personalization-options"))
    .map((request) => (request.body as { optionId: string }).optionId);
  assert.ok(cardLearnerOptions.includes("physics-lk"));
  assert.ok(!cardLearnerOptions.includes("subject-mathematics"));
  assert.deepEqual(physics.at(-1)?.body,
    { goalIds: ["composition:de-he-gym-sekii-physics-lk:structure:physics-e2-momentum"] });
  assert.deepEqual(focus.at(-1)?.body,
    { goalIds: ["composition:de-he-gym-sekii-math-lk:structure:he-upper-0-e-1"] });
  assert.ok(
    activeGoalRequests.every((request) => (
      (request.body as { goalId?: unknown } | undefined)?.goalId !== MEMORY_GOAL_ID
    )),
    "fixture preparation must not bypass the memory goal's orientation prerequisite",
  );
  assert.ok(mock.requests.every((request) => request.pathname.startsWith("/api/ui/learners")));
  assert.ok(mock.requests.every((request) => !/(?:admin|fixture|reset)/iu.test(request.pathname)));
  assert.ok(mock.requests.every((request) => !request.pathname.endsWith("/mastery")),
    "daily-plan preparation must not manufacture mastery");

  await fixtures.cleanup();
  assert.deepEqual(mock.deletedIds, [...mock.createdIds].reverse());
});

test("cleans every already-created learner when fixture preparation fails partway", async () => {
  const mock = createMockReviewApi({
    failRequest: (request) => (
      request.method === "PUT"
      && request.pathname === "/api/ui/learners/sps_review_00000002/curriculum"
    ),
  });

  await assert.rejects(
    prepareSkillPilotReviewFixtures({
      baseUrl: "https://skillpilot.example",
      fetchImpl: mock.fetchImpl,
    }),
    /Select review curriculum failed \(HTTP 503\)/u,
  );
  assert.deepEqual(mock.createdIds, ["sps_review_00000001", "sps_review_00000002"]);
  assert.deepEqual(mock.deletedIds, ["sps_review_00000002", "sps_review_00000001"]);
});

test("daily-plan fixture selects both published LK profiles and atomically activates current server-date plans", async () => {
  const mock = createMockReviewApi();
  const fixtures = await prepareSkillPilotReviewFixtures({ fetchImpl: mock.fetchImpl });
  const id = fixtures.environment[SKILLPILOT_REVIEW_ENVIRONMENT.d1SkillpilotId]!;
  const requests = mock.requests.filter((request) => request.pathname.startsWith(`/api/ui/learners/${id}/`));
  assert.deepEqual(requests.filter((request) => request.pathname.endsWith("/personalization-options"))
    .map((request) => (request.body as { optionId: string }).optionId), [
    "jurisdiction-hessen", "duration-g9", "stage-sekii", "subject-mathematics",
    "subject-physics", "finish-subjects", "mathematics-lk", "physics-lk",
  ]);
  assert.deepEqual(requests.filter((request) => request.pathname.endsWith("/planning-scope"))
    .map((request) => new URLSearchParams(request.search).get("landscapeId")),
  [MATHEMATICS_CURRICULUM_ID, PHYSICS_CURRICULUM_ID]);
  const activation = requests.find((request) => request.pathname.endsWith("/learning-plans/activate"))!;
  assert.deepEqual(activation.body, {
    asOf: "2026-09-09",
    plans: [
      { landscapeId: MATHEMATICS_CURRICULUM_ID, expectedRevision: 0, planLabel: "Mathematik", blocks: [{
        id: "review-daily-1", kind: "learning", goalId: ORIENTATION_GOAL_ID,
        title: "Mathematik: Orientierung", startDate: "2026-09-09", endDate: "2026-09-09",
        atomicGoalIds: [ORIENTATION_GOAL_ID],
      }] },
      { landscapeId: PHYSICS_CURRICULUM_ID, expectedRevision: 0, planLabel: "Physik", blocks: [{
        id: "review-daily-2", kind: "learning", goalId: PHYSICS_ORIENTATION_GOAL_ID,
        title: "Physik: Orientierung", startDate: "2026-09-09", endDate: "2026-09-09",
        atomicGoalIds: [PHYSICS_ORIENTATION_GOAL_ID],
      }] },
    ],
  });
  assert.equal(requests.at(-1)?.method, "GET");
  assert.ok(requests.at(-1)?.pathname.endsWith("/learning-plans"), "activation must be read back");
  await fixtures.cleanup();
});

test("weekend preparation uses overdue Friday goals without changing the current server date", async () => {
  const mock = createMockReviewApi({ serverDate: "2026-09-13" });
  const fixtures = await prepareSkillPilotReviewFixtures({ fetchImpl: mock.fetchImpl });
  const activation = mock.requests.find((request) => request.pathname.endsWith("/learning-plans/activate"))!;
  const body = activation.body as { asOf: string; plans: { blocks: { startDate: string; endDate: string }[] }[] };
  assert.equal(body.asOf, "2026-09-13");
  assert.deepEqual(body.plans.map((plan) => [plan.blocks[0]!.startDate, plan.blocks[0]!.endDate]),
    [["2026-09-11", "2026-09-11"], ["2026-09-11", "2026-09-11"]]);
  await fixtures.cleanup();
});

test("daily-plan activation failure cleans all six disposable learners", async () => {
  const mock = createMockReviewApi({ failRequest: (request) => request.pathname.endsWith("/learning-plans/activate") });
  await assert.rejects(prepareSkillPilotReviewFixtures({ fetchImpl: mock.fetchImpl }),
    /Activate disposable review subject plans failed/u);
  assert.equal(mock.createdIds.length, 6);
  assert.deepEqual(mock.deletedIds, [...mock.createdIds].reverse());
});

test("persisted daily-plan drift fails closed and cleans every disposable learner", async () => {
  const mock = createMockReviewApi();
  let planReads = 0;
  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    const response = await mock.fetchImpl(input, init);
    if ((init?.method ?? "GET") === "GET" && String(input).endsWith("/learning-plans") && ++planReads === 2) {
      const body = await response.json() as { plans: { metrics: { completedDueThroughToday: number } }[] };
      body.plans[1]!.metrics.completedDueThroughToday = 1;
      return jsonResponse(body);
    }
    return response;
  }) as typeof fetch;
  await assert.rejects(prepareSkillPilotReviewFixtures({ fetchImpl }), /one unmastered due orientation goal/u);
  assert.deepEqual(mock.deletedIds, [...mock.createdIds].reverse());
});

test("times out a stalled fixture request without logging its URL or learner data", async () => {
  const fetchImpl = (async (
    _input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => await new Promise<Response>((_resolve, reject) => {
    const signal = init?.signal;
    assert.ok(signal, "fixture requests must carry an abort signal");
    const rejectAbort = () => {
      const error = new Error("aborted");
      error.name = "AbortError";
      reject(error);
    };
    if (signal.aborted) rejectAbort();
    else signal.addEventListener("abort", rejectAbort, { once: true });
  })) as typeof fetch;

  await assert.rejects(
    prepareSkillPilotReviewFixtures({
      baseUrl: "https://skillpilot.example",
      fetchImpl,
      requestTimeoutMs: 20,
    }),
    (error: Error) => {
      assert.match(error.message, /Create disposable learner timed out after 20 ms/u);
      assert.doesNotMatch(error.message, /skillpilot\.example|api\/ui\/learners/u);
      return true;
    },
  );
});

test("retries failed deletes and retains only pending learner IDs for a later cleanup", async () => {
  const pendingId = "sps_review_00000003";
  let rejectPendingDelete = true;
  const mock = createMockReviewApi({
    failRequest: (request) => (
      rejectPendingDelete
      && request.method === "DELETE"
      && request.pathname === `/api/ui/learners/${pendingId}`
    ),
  });
  const fixtures = await prepareSkillPilotReviewFixtures({
    baseUrl: "https://skillpilot.example",
    fetchImpl: mock.fetchImpl,
    cleanupMaxAttempts: 2,
  });

  await assert.rejects(
    fixtures.cleanup(),
    /Failed to delete 1 disposable review learner\(s\); 1 cleanup operation\(s\) remain pending/u,
  );
  assert.equal(mock.deletedIds.length, 5);
  assert.ok(!mock.deletedIds.includes(pendingId));
  assert.equal(
    mock.requests.filter((request) => (
      request.method === "DELETE"
      && request.pathname === `/api/ui/learners/${pendingId}`
    )).length,
    2,
    "the first cleanup must exhaust the configured retry budget",
  );

  rejectPendingDelete = false;
  await fixtures.cleanup();
  assert.equal(mock.deletedIds.length, 6);
  assert.equal(mock.deletedIds.filter((id) => id === pendingId).length, 1);
  const deleteRequestsAfterRecovery = mock.requests.filter((request) => request.method === "DELETE").length;

  await fixtures.cleanup();
  assert.equal(
    mock.requests.filter((request) => request.method === "DELETE").length,
    deleteRequestsAfterRecovery,
    "a completed cleanup must be safely repeatable without deleting again",
  );
});

test("recovers a private cleanup ledger before creating a new review generation", async () => {
  const directory = await mkdtemp(join(tmpdir(), "demo-video-fixture-ledger-"));
  const ledgerPath = join(directory, "pending.json");
  const previousId = "sps_review_interrupted_000001";
  try {
    await writeFile(
      ledgerPath,
      `${JSON.stringify({ schemaVersion: 1, skillpilotIds: [previousId] })}\n`,
      { mode: 0o600 },
    );
    const mock = createMockReviewApi();
    const fixtures = await prepareSkillPilotReviewFixtures({
      baseUrl: "https://skillpilot.example",
      fetchImpl: mock.fetchImpl,
      cleanupLedgerPath: ledgerPath,
    });

    const previousDelete = mock.requests.findIndex((request) => (
      request.method === "DELETE"
      && request.pathname === `/api/ui/learners/${previousId}`
    ));
    const firstCreate = mock.requests.findIndex((request) => (
      request.method === "POST" && request.pathname === "/api/ui/learners"
    ));
    assert.ok(previousDelete >= 0 && previousDelete < firstCreate);
    const activeLedger = JSON.parse(await readFile(ledgerPath, "utf8")) as {
      skillpilotIds: string[];
    };
    assert.equal(activeLedger.skillpilotIds.length, 6);
    assert.ok(!activeLedger.skillpilotIds.includes(previousId));

    await fixtures.cleanup();
    await assert.rejects(
      access(ledgerPath),
      (error: NodeJS.ErrnoException) => error.code === "ENOENT",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("cleanup-only recovery promotes an interrupted private ledger and never creates a learner", async () => {
  const directory = await mkdtemp(join(tmpdir(), "demo-video-fixture-ledger-"));
  const ledgerPath = join(directory, "pending.json");
  const temporaryPath = `${ledgerPath}.tmp`;
  const previousId = "sps_review_interrupted_000002";
  try {
    await writeFile(
      temporaryPath,
      `${JSON.stringify({ schemaVersion: 1, skillpilotIds: [previousId] })}\n`,
      { mode: 0o600 },
    );
    const mock = createMockReviewApi();
    const result = await cleanupPendingSkillPilotReviewFixtures({
      baseUrl: "https://skillpilot.example",
      fetchImpl: mock.fetchImpl,
      cleanupLedgerPath: ledgerPath,
    });

    assert.deepEqual(result, { deletedLearnerCount: 1, pendingLearnerCount: 0 });
    assert.deepEqual(mock.deletedIds, [previousId]);
    assert.equal(mock.createdIds.length, 0);
    await assert.rejects(
      access(ledgerPath),
      (error: NodeJS.ErrnoException) => error.code === "ENOENT",
    );
    await assert.rejects(
      access(temporaryPath),
      (error: NodeJS.ErrnoException) => error.code === "ENOENT",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
