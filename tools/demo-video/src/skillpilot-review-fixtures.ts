import { access, readFile, rename, rm } from "node:fs/promises";

import { assertPrivateInputFile, ensurePrivateFile, writePrivateFile } from "./private-fs.js";

const ROOT_CURRICULUM_ID = "a0e13c56-c25f-4742-9272-3a1a603ee52e";
const MATHEMATICS_CURRICULUM_ID = "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced";
const PHYSICS_CURRICULUM_ID = "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a";
const ORIENTATION_GOAL_ID = "71cec9fb-3751-4d61-8b34-c5adbbf6e5f2";
const PHYSICS_ORIENTATION_GOAL_ID = "5c44b9ba-9b05-4774-95d5-073230d3fc4f";

export const SKILLPILOT_REVIEW_ENVIRONMENT = Object.freeze({
  p1SkillpilotId: "SKILLPILOT_REVIEW_P1_SKILLPILOT_ID",
  p2SkillpilotId: "SKILLPILOT_REVIEW_P2_SKILLPILOT_ID",
  p3SkillpilotId: "SKILLPILOT_REVIEW_P3_SKILLPILOT_ID",
  p4SkillpilotId: "SKILLPILOT_REVIEW_P4_SKILLPILOT_ID",
  p5SkillpilotId: "SKILLPILOT_REVIEW_P5_SKILLPILOT_ID",
  d1SkillpilotId: "SKILLPILOT_REVIEW_D1_SKILLPILOT_ID",
});

type CourseLevel = "GK" | "LK";

interface ReviewPersonalization {
  jurisdiction: string;
  durationModel: string;
  stage: string;
  subjectId: string;
  course: CourseLevel;
}

interface ReviewRecipe {
  curriculumId: string;
  personalization: ReviewPersonalization | null;
  preferences: {
    autoPilot: boolean;
    learningStrategy: "SEQUENTIAL";
    followLearningPlans: boolean;
    showGoalVisualizationsInChat: boolean;
  };
  scopeGoalIds: string[];
  activeGoalId: string | null;
}

const reviewCaseKeys = {
  P1: "p1SkillpilotId", P2: "p2SkillpilotId", P3: "p3SkillpilotId",
  P4: "p4SkillpilotId", P5: "p5SkillpilotId",
} as const;

async function readPortalRecipes(): Promise<Record<keyof typeof reviewCaseKeys, ReviewRecipe>> {
  // Both the TypeScript entry point and the compiled dist/src CLI run from this checkout.
  const repo = new URL(import.meta.url.includes("/demo-video/dist/src/") ? "../../../../" : "../../../", import.meta.url);
  const source = new URL("ai/openai plugin/skillpilot-coach/submission/review-recipes.json", repo);
  return JSON.parse(await readFile(source, "utf8"));
}

interface PersonalizationOption {
  optionId?: unknown;
  kind?: unknown;
  landscapeId?: unknown;
  filterId?: unknown;
  scopeKey?: unknown;
  scopeValue?: unknown;
}

interface PersonalizationPlan {
  stage?: unknown;
  problemCode?: unknown;
  options?: unknown;
}

interface LearnerState {
  skillpilotId?: unknown;
  activeGoal?: unknown;
  stateMachine?: { activeGoal?: unknown } | null;
}

const DEFAULT_REQUEST_TIMEOUT_MS = 15_000;
const DEFAULT_CLEANUP_MAX_ATTEMPTS = 3;

export interface SkillPilotReviewFixtures {
  readonly environment: Readonly<Record<string, string>>;
  readonly learnerCount: number;
  cleanup(): Promise<void>;
}

export interface PrepareSkillPilotReviewFixturesOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  requestTimeoutMs?: number;
  cleanupMaxAttempts?: number;
  cleanupLedgerPath?: string;
}

export interface SkillPilotReviewCleanupResult {
  deletedLearnerCount: number;
  pendingLearnerCount: number;
}

const asRecord = (value: unknown): Record<string, unknown> | null => (
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null
);

const asString = (value: unknown): string | null => (
  typeof value === "string" && value.trim() ? value.trim() : null
);

const asOptions = (value: unknown): PersonalizationOption[] => (
  Array.isArray(value)
    ? value.filter((entry) => asRecord(entry) !== null) as PersonalizationOption[]
    : []
);

const normalizeBaseUrl = (raw: string): URL => {
  const base = new URL(raw);
  const localDevelopment = base.hostname === "localhost" || base.hostname === "127.0.0.1";
  if ((base.protocol !== "https:" && !(localDevelopment && base.protocol === "http:"))
      || base.username
      || base.password
      || base.search
      || base.hash) {
    throw new Error("SkillPilot review fixture base URL must be a credential-free HTTPS origin");
  }
  base.pathname = "/";
  return base;
};

const findOption = (
  plan: PersonalizationPlan,
  curriculumId: string,
  selection: Omit<ReviewPersonalization, "subjectId">,
  subjectIds: readonly string[],
): PersonalizationOption | undefined => {
  const options = asOptions(plan.options);
  return options.find((option) => (
    option.kind === "VALUE"
    && option.landscapeId === curriculumId
    && option.filterId === selection.jurisdiction
  ))
    ?? options.find((option) => (
      option.kind === "SCOPE_VALUE"
      && option.scopeKey === "durationModel"
      && option.scopeValue === selection.durationModel
    ))
    ?? options.find((option) => (
      option.kind === "SCOPE_VALUE"
      && option.scopeKey === "stage"
      && option.scopeValue === selection.stage
    ))
    ?? options.find((option) => (
      option.kind === "VALUE"
      && subjectIds.includes(String(option.landscapeId))
      && option.filterId === null
    ))
    ?? options.find((option) => option.kind === "COMPLETE_GROUP")
    ?? options.find((option) => (
      option.kind === "VALUE"
      && subjectIds.includes(String(option.landscapeId))
      && option.filterId === selection.course
    ));
};

const goalId = (value: unknown): string | null => asString(asRecord(value)?.id);

class SkillPilotReviewApi {
  readonly #baseUrl: URL;
  readonly #fetch: typeof fetch;
  readonly #requestTimeoutMs: number;

  constructor(baseUrl: URL, fetchImpl: typeof fetch, requestTimeoutMs: number) {
    this.#baseUrl = baseUrl;
    this.#fetch = fetchImpl;
    this.#requestTimeoutMs = requestTimeoutMs;
  }

  async #request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    pathname: string,
    operation: string,
    body?: unknown,
    notFoundIsSuccess = false,
  ): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.#requestTimeoutMs);
    try {
      let response: Response;
      try {
        response = await this.#fetch(new URL(pathname, this.#baseUrl), {
          method,
          signal: controller.signal,
          ...(body === undefined ? {} : {
            headers: { "content-type": "application/json" },
            body: JSON.stringify(body),
          }),
        });
      } catch (error) {
        if (controller.signal.aborted) {
          throw new Error(`${operation} timed out after ${this.#requestTimeoutMs} ms`, { cause: error });
        }
        throw new Error(`${operation} failed before receiving a response`, { cause: error });
      }
      if (notFoundIsSuccess && response.status === 404) return undefined as T;
      if (!response.ok) {
        throw new Error(`${operation} failed (HTTP ${response.status})`);
      }
      if (response.status === 204) return undefined as T;
      try {
        const responseBody = await response.text();
        if (!responseBody.trim()) return undefined as T;
        return JSON.parse(responseBody) as T;
      } catch (error) {
        if (controller.signal.aborted) {
          throw new Error(`${operation} timed out after ${this.#requestTimeoutMs} ms`, { cause: error });
        }
        throw new Error(`${operation} returned an invalid JSON response`, { cause: error });
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  async createLearner(
    curriculumId: string,
    onCreated: (id: string) => Promise<void>,
  ): Promise<string> {
    const created = await this.#request<{ state?: LearnerState }>(
      "POST",
      "/api/ui/learners",
      "Create disposable learner",
    );
    const id = asString(created.state?.skillpilotId);
    if (!id || !/^[A-Za-z0-9_-]{16,128}$/u.test(id)) {
      throw new Error("Create disposable learner returned an invalid identifier");
    }
    await onCreated(id);

    await this.#request<void>(
      "PUT",
      `/api/ui/learners/${encodeURIComponent(id)}/curriculum`,
      "Select review curriculum",
      { curriculumId },
    );
    return id;
  }

  async setPreferences(id: string, preferences: {
    autoPilot: boolean; followLearningPlans: boolean; showGoalVisualizationsInChat?: boolean;
  }): Promise<void> {
    await this.#request<void>("PUT", `/api/ui/learners/${encodeURIComponent(id)}/preferences`,
      "Set disposable review preferences", preferences);
  }

  async configureSubjects(
    id: string, curriculumId: string, selection: Omit<ReviewPersonalization, "subjectId">, subjectIds: readonly string[],
  ): Promise<void> {
    let plan = await this.#request<PersonalizationPlan>(
      "GET",
      `/api/ui/learners/${encodeURIComponent(id)}/personalization-plan`,
      "Read review personalization plan",
    );
    const selectedSubjects = new Set<string>();
    const selectedProfiles = new Set<string>();
    for (let step = 0; step < 16 && plan.stage !== "COMPLETE"; step += 1) {
      if (plan.stage === "INVALID") {
        throw new Error("Review personalization plan is invalid");
      }
      const option = findOption(plan, curriculumId, selection, subjectIds);
      const optionId = asString(option?.optionId);
      if (!optionId) {
        throw new Error("Expected current review personalization option is unavailable");
      }
      plan = await this.#request<PersonalizationPlan>(
        "POST",
        `/api/ui/learners/${encodeURIComponent(id)}/personalization-options`,
        "Apply review personalization option",
        { config: {}, goalIds: [], filters: [], optionId },
      );
      if (option?.kind === "VALUE" && subjectIds.includes(String(option.landscapeId))) {
        if (option.filterId === null) selectedSubjects.add(String(option.landscapeId));
        if (option.filterId === selection.course) selectedProfiles.add(String(option.landscapeId));
      }
    }
    if (plan.stage !== "COMPLETE") {
      throw new Error("Review personalization did not complete within the bounded plan");
    }
    if (subjectIds.some((subjectId) => !selectedSubjects.has(subjectId) || !selectedProfiles.has(subjectId))) {
      throw new Error("Review personalization did not confirm every requested subject and course profile");
    }
  }

  async activateDailyPlans(id: string): Promise<void> {
    const path = `/api/ui/learners/${encodeURIComponent(id)}`;
    const initial = await this.#request<Record<string, unknown>>(
      "GET", `${path}/learning-plans`, "Read disposable review plan date",
    );
    const asOf = asString(initial.asOf);
    const today = asOf && /^\d{4}-\d{2}-\d{2}$/u.test(asOf)
      ? new Date(`${asOf}T00:00:00.000Z`) : null;
    if (!today || !Number.isFinite(today.getTime()) || today.toISOString().slice(0, 10) !== asOf
        || !Array.isArray(initial.plans) || initial.plans.length !== 0) {
      throw new Error("Disposable daily-plan fixture requires a valid server date and no existing plans");
    }
    // The backend schedules Monday through Friday. A weekend recording uses
    // honestly overdue Friday goals, never a synthetic server date or mastery.
    const dueDate = new Date(today);
    while (dueDate.getUTCDay() === 0 || dueDate.getUTCDay() === 6) {
      dueDate.setUTCDate(dueDate.getUTCDate() - 1);
    }
    const day = dueDate.toISOString().slice(0, 10);
    const dueToday = day === asOf ? 1 : 0;
    const subjects = [
      { landscapeId: MATHEMATICS_CURRICULUM_ID, goalId: ORIENTATION_GOAL_ID, label: "Mathematik" },
      { landscapeId: PHYSICS_CURRICULUM_ID, goalId: PHYSICS_ORIENTATION_GOAL_ID, label: "Physik" },
    ];
    for (const subject of subjects) {
      const scope = await this.#request<Record<string, unknown>>(
        "GET", `${path}/planning-scope?landscapeId=${encodeURIComponent(subject.landscapeId)}`,
        "Check disposable daily-plan target scope",
      );
      if (scope.landscapeId !== subject.landscapeId
          || !Array.isArray(scope.openAtomicGoalIds) || !scope.openAtomicGoalIds.includes(subject.goalId)
          || !Array.isArray(scope.scopeAtomicGoalIds) || !scope.scopeAtomicGoalIds.includes(subject.goalId)) {
        throw new Error("The disposable daily-plan orientation target is not an open personal curriculum goal");
      }
    }
    const plans = subjects.map((subject, index) => ({
      landscapeId: subject.landscapeId,
      expectedRevision: 0,
      planLabel: subject.label,
      blocks: [{
        id: `review-daily-${index + 1}`,
        kind: "learning",
        goalId: subject.goalId,
        title: `${subject.label}: Orientierung`,
        startDate: day,
        endDate: day,
        atomicGoalIds: [subject.goalId],
      }],
    }));
    const activated = await this.#request<Record<string, unknown>>(
      "POST", `${path}/learning-plans/activate`, "Activate disposable review subject plans", { asOf, plans },
    );
    const state = asRecord(activated.state);
    const activeId = goalId(asRecord(state?.stateMachine)?.activeGoal) ?? goalId(state?.activeGoal);
    if (activated.selectedLandscapeId !== MATHEMATICS_CURRICULUM_ID
        || activated.activeGoalId !== ORIENTATION_GOAL_ID || activeId !== ORIENTATION_GOAL_ID) {
      throw new Error("Daily-plan activation did not select the authoritative mathematics orientation goal");
    }
    const validatePlans = (value: Record<string, unknown>): void => {
      const actualPlans = Array.isArray(value.plans) ? value.plans.map(asRecord) : [];
      if (value.asOf !== asOf || value.followLearningPlans !== true || actualPlans.length !== subjects.length
          || new Set(actualPlans.map((plan) => asString(plan?.planId))).size !== subjects.length) {
        throw new Error("Daily-plan fixture did not persist two distinct enabled subject plans on the server date");
      }
      for (const subject of subjects) {
        const plan = actualPlans.find((entry) => entry?.landscapeId === subject.landscapeId);
        const metrics = asRecord(plan?.metrics);
        if (!plan || !asString(plan.planId) || !Number.isSafeInteger(plan.revision) || Number(plan.revision) < 1
            || plan.stale !== false || asRecord(plan.nextEligibleGoal)?.goalId !== subject.goalId
            || metrics?.totalPlanned !== 1 || metrics.dueThroughToday !== 1
            || metrics.completedDueThroughToday !== 0 || metrics.openDueThroughToday !== 1
            || metrics.dueToday !== dueToday || metrics.completedDueToday !== 0 || metrics.openDueToday !== dueToday) {
          throw new Error("Daily-plan fixture requires one unmastered due orientation goal in each valid subject plan");
        }
      }
    };
    validatePlans(activated);
    // A successful activation acknowledgement alone is insufficient evidence.
    validatePlans(await this.#request<Record<string, unknown>>(
      "GET", `${path}/learning-plans`, "Verify disposable review subject plans",
    ));
  }

  async setScope(id: string, ids: string[]): Promise<LearnerState> {
    return await this.#request<LearnerState>(
      "POST",
      `/api/ui/learners/${encodeURIComponent(id)}/scope`,
      "Set disposable review focus",
      { goalIds: ids },
    );
  }

  async setActiveGoal(id: string, idOfGoal: string): Promise<void> {
    const updated = await this.#request<LearnerState>(
      "POST",
      `/api/ui/learners/${encodeURIComponent(id)}/active-goal`,
      "Set disposable review goal",
      { goalId: idOfGoal },
    );
    const actualActiveGoal = goalId(updated.stateMachine?.activeGoal)
      ?? goalId(updated.activeGoal);
    if (actualActiveGoal !== idOfGoal) {
      throw new Error("Set disposable review goal did not persist the requested active goal");
    }
  }

  async deleteLearner(id: string): Promise<void> {
    await this.#request<void>(
      "DELETE",
      `/api/ui/learners/${encodeURIComponent(id)}`,
      "Delete disposable review learner",
      { confirmationSkillpilotId: id },
      true,
    );
  }
}

function reviewFixtureRuntime(options: PrepareSkillPilotReviewFixturesOptions): {
  api: SkillPilotReviewApi;
  cleanupMaxAttempts: number;
} {
  const baseUrl = normalizeBaseUrl(options.baseUrl ?? "https://skillpilot.com");
  const requestTimeoutMs = options.requestTimeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS;
  const cleanupMaxAttempts = options.cleanupMaxAttempts ?? DEFAULT_CLEANUP_MAX_ATTEMPTS;
  if (!Number.isSafeInteger(requestTimeoutMs) || requestTimeoutMs <= 0) {
    throw new Error("Review fixture request timeout must be a positive safe integer");
  }
  if (!Number.isSafeInteger(cleanupMaxAttempts) || cleanupMaxAttempts <= 0) {
    throw new Error("Review fixture cleanup attempts must be a positive safe integer");
  }
  return {
    api: new SkillPilotReviewApi(baseUrl, options.fetchImpl ?? fetch, requestTimeoutMs),
    cleanupMaxAttempts,
  };
}

const cleanupLedgerTemporaryPath = (path: string): string => `${path}.tmp`;

async function pathExists(path: string): Promise<boolean> {
  return await access(path).then(
    () => true,
    (error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return false;
      throw error;
    },
  );
}

async function loadCleanupLedger(path: string | undefined): Promise<string[]> {
  if (!path) return [];
  const temporaryPath = cleanupLedgerTemporaryPath(path);
  const [targetExists, temporaryExists] = await Promise.all([
    pathExists(path),
    pathExists(temporaryPath),
  ]);
  if (!targetExists && temporaryExists) {
    await assertPrivateInputFile(temporaryPath, "Review fixture cleanup ledger temporary file");
    await rename(temporaryPath, path);
    await ensurePrivateFile(path);
  } else if (targetExists && temporaryExists) {
    // The committed file is a conservative superset. A DELETE that already
    // succeeded is safely accepted as 404 when this older ledger is replayed.
    await rm(temporaryPath, { force: true });
  }
  if (!targetExists && !temporaryExists) return [];

  await assertPrivateInputFile(path, "Review fixture cleanup ledger");
  let ledger: unknown;
  try {
    ledger = JSON.parse(await readFile(path, "utf8"));
  } catch {
    throw new Error("Review fixture cleanup ledger is not valid JSON");
  }
  const record = asRecord(ledger);
  const ids = record?.skillpilotIds;
  if (!record
      || Object.keys(record).some((key) => key !== "schemaVersion" && key !== "skillpilotIds")
      || record.schemaVersion !== 1
      || !Array.isArray(ids)
      || ids.some((id) => typeof id !== "string" || !/^[A-Za-z0-9_-]{16,128}$/u.test(id))
      || new Set(ids).size !== ids.length) {
    throw new Error("Review fixture cleanup ledger has an invalid schema");
  }
  return [...ids] as string[];
}

async function persistCleanupLedger(path: string | undefined, learners: readonly string[]): Promise<void> {
  if (!path) return;
  const temporaryPath = cleanupLedgerTemporaryPath(path);
  if (learners.length === 0) {
    await Promise.all([
      rm(path, { force: true }),
      rm(temporaryPath, { force: true }),
    ]);
    return;
  }
  await rm(temporaryPath, { force: true });
  try {
    await writePrivateFile(
      temporaryPath,
      `${JSON.stringify({ schemaVersion: 1, skillpilotIds: learners }, null, 2)}\n`,
      { encoding: "utf8" },
    );
    try {
      await rename(temporaryPath, path);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (process.platform !== "win32"
          || (code !== "EEXIST" && code !== "EPERM" && code !== "EACCES")) throw error;
      // Windows cannot atomically replace an existing file. The private temp
      // file still narrows the platform-specific non-atomic fallback window.
      await rm(path, { force: true });
      await rename(temporaryPath, path);
    }
    await ensurePrivateFile(path);
  } finally {
    await rm(temporaryPath, { force: true });
  }
}

async function cleanupLearners(
  api: SkillPilotReviewApi,
  learners: string[],
  cleanupMaxAttempts: number,
  cleanupLedgerPath?: string,
): Promise<number> {
  const initialCount = learners.length;
  const failures: unknown[] = [];
  for (const id of [...learners].reverse()) {
    let lastFailure: unknown;
    let deleted = false;
    for (let attempt = 1; attempt <= cleanupMaxAttempts; attempt += 1) {
      try {
        await api.deleteLearner(id);
        deleted = true;
        break;
      } catch (error) {
        lastFailure = error;
      }
    }
    if (deleted) {
      const pendingIndex = learners.indexOf(id);
      if (pendingIndex >= 0) learners.splice(pendingIndex, 1);
      await persistCleanupLedger(cleanupLedgerPath, learners);
    } else {
      failures.push(lastFailure);
    }
  }
  if (failures.length > 0) {
    throw new Error(
      `Failed to delete ${failures.length} disposable review learner(s); ${learners.length} cleanup operation(s) remain pending`,
    );
  }
  return initialCount - learners.length;
}

/** Recovers only previously ledgered learners and never creates a new learner. */
export async function cleanupPendingSkillPilotReviewFixtures(
  options: PrepareSkillPilotReviewFixturesOptions = {},
): Promise<SkillPilotReviewCleanupResult> {
  const { api, cleanupMaxAttempts } = reviewFixtureRuntime(options);
  const learners = await loadCleanupLedger(options.cleanupLedgerPath);
  const deletedLearnerCount = await cleanupLearners(
    api,
    learners,
    cleanupMaxAttempts,
    options.cleanupLedgerPath,
  );
  return { deletedLearnerCount, pendingLearnerCount: learners.length };
}

export async function prepareSkillPilotReviewFixtures(
  options: PrepareSkillPilotReviewFixturesOptions = {},
): Promise<SkillPilotReviewFixtures> {
  const { api, cleanupMaxAttempts } = reviewFixtureRuntime(options);
  const learners = await loadCleanupLedger(options.cleanupLedgerPath);
  const environment: Record<string, string> = {};

  const create = async (curriculumId = ROOT_CURRICULUM_ID): Promise<string> => {
    return await api.createLearner(curriculumId, async (id) => {
      learners.push(id);
      await persistCleanupLedger(options.cleanupLedgerPath, learners);
    });
  };

  const cleanup = async (): Promise<void> => {
    await cleanupLearners(api, learners, cleanupMaxAttempts, options.cleanupLedgerPath);
  };

  try {
    // A previous terminated run leaves a private capability ledger. Recover it
    // before creating any new disposable learner.
    if (learners.length > 0) await cleanup();
    const recipes = await readPortalRecipes();
    for (const caseId of Object.keys(reviewCaseKeys) as (keyof typeof reviewCaseKeys)[]) {
      const recipe = recipes[caseId];
      const id = await create(recipe.curriculumId);
      await api.setPreferences(id, recipe.preferences);
      if (recipe.personalization) {
        await api.configureSubjects(id, recipe.curriculumId, recipe.personalization, [recipe.personalization.subjectId]);
      }
      if (recipe.scopeGoalIds.length) await api.setScope(id, recipe.scopeGoalIds);
      if (recipe.activeGoalId) await api.setActiveGoal(id, recipe.activeGoalId);
      environment[SKILLPILOT_REVIEW_ENVIRONMENT[reviewCaseKeys[caseId]]] = id;
    }

    const d1 = await create();
    await api.configureSubjects(d1, ROOT_CURRICULUM_ID, {
      jurisdiction: "DE-HE", durationModel: "G9", stage: "SekII", course: "LK",
    }, [MATHEMATICS_CURRICULUM_ID, PHYSICS_CURRICULUM_ID]);
    await api.activateDailyPlans(d1);
    environment[SKILLPILOT_REVIEW_ENVIRONMENT.d1SkillpilotId] = d1;

    const disposableIds = Object.values(environment);
    if (disposableIds.length !== 6 || new Set(disposableIds).size !== 6) {
      throw new Error("Review fixture preparation did not create six distinct disposable learners");
    }

    return {
      environment: Object.freeze({ ...environment }),
      learnerCount: learners.length,
      cleanup,
    };
  } catch (error) {
    try {
      await cleanup();
    } catch (cleanupError) {
      throw new AggregateError(
        [error, cleanupError],
        "Review fixture preparation failed and disposable learner cleanup was incomplete",
      );
    }
    throw error;
  }
}
