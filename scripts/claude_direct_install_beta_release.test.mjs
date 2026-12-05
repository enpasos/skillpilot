import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { generateClaudePluginPublication } from "./generate_claude_plugin_publication.mjs";
import {
  loadDirectInstallBetaLane,
  prepareClaudeDirectInstallBetaPublication,
  validateClaudePluginPublicationIndex,
  validateDirectInstallBetaExactClientEvidence,
  validateDirectInstallBetaLane,
  validateDirectInstallBetaPrivacyEvidence,
  verifyClaudeDirectInstallBetaPublication,
  verifyPublicClaudeDirectInstallBetaPublication,
} from "./claude_direct_install_beta_release.mjs";

const scriptRoot = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(scriptRoot, "..");
const laneRelativePath =
  "ai/claude/plugin/skillpilot-coach-v1/release/direct-install-beta.json";
const exactClientEvidenceRelativeRoot =
  "ai/claude/plugin/skillpilot-coach-v1/release/evidence/controlled-direct-install-beta";
const privacyEvidenceRelativeRoot = exactClientEvidenceRelativeRoot;
const privacyNoticeRelativePath =
  "backend/src/main/resources/claude-connector-v1/privacy.html";
const manifestRelativePath =
  "ai/claude/plugin/skillpilot-coach-v1/.claude-plugin/plugin.json";
const publicationRelativeRoot =
  "backend/src/main/resources/claude-plugin-publication";
const canonicalLane = JSON.parse(
  readFileSync(resolve(repositoryRoot, laneRelativePath), "utf8"),
);
const canonicalExactClientEvidence = JSON.parse(
  readFileSync(
    resolve(
      repositoryRoot,
      exactClientEvidenceRelativePath(canonicalLane.candidate.version),
    ),
    "utf8",
  ),
);
const canonicalPrivacyEvidence = JSON.parse(
  readFileSync(
    resolve(
      repositoryRoot,
      privacyEvidenceRelativePath(canonicalLane.candidate.version),
    ),
    "utf8",
  ),
);
const canonicalPrivacyNotice = readFileSync(
  resolve(repositoryRoot, privacyNoticeRelativePath),
);
const fixtureVersion = "1.2.3";
const preparedAt = "2026-08-25T12:34:56.000Z";
const deterministicBytes = Buffer.from("deterministic Claude plugin fixture\n");

function fixtureBuildBaseline(root, overrides = {}) {
  const lane = readJson(resolve(root, laneRelativePath));
  writeJson(resolve(root, "ai/claude/plugin/skillpilot-coach-v1/release/contract-baseline.json"), {
    pluginIdentity: lane.plugin.id,
    pluginVersion: lane.candidate.version,
    capturedAt: "2026-09-21",
    archive: { bytes: deterministicBytes.length, sha256: lane.candidate.sha256 },
    ...overrides,
  });
}

test("backend build generates current deterministic publication and ships no version of the earlier plugin name", () => {
  withHistoricalPublicationFixture(({ root, publicationRoot }) => {
    fixtureBuildBaseline(root);
    const sourceIndex = readFileSync(resolve(publicationRoot, "index.json"));
    const historicPlugin = JSON.parse(sourceIndex).plugins[0];
    const historicPath = `${historicPlugin.id}/${historicPlugin.version}/sha256-${historicPlugin.sha256}/${historicPlugin.filename}`;
    assert.equal(historicPlugin.id, "skillpilot-coach-v1");
    const historicBytes = readFileSync(resolve(publicationRoot, historicPath));
    const output = resolve(root, "backend/build/generated-resources/claude-plugin-publication");
    const options = { repositoryRoot: root, publicationRoot: output, buildPackage: fixtureBuilder(deterministicBytes) };
    const result = generateClaudePluginPublication(options);
    assert.equal(result.version, fixtureVersion);
    assert.equal(readJson(result.indexPath).preparedAt, "2026-09-21T00:00:00.000Z");
    assert.deepEqual(readFileSync(result.artifactPath), deterministicBytes);
    // A version of the earlier name names the endpoint served before the cutover: it stays
    // in the repository, unchanged, and the build serves none of it.
    assert.deepEqual(readdirSync(output).sort(), ["index.json", "skillpilot-coach"]);
    assert.deepEqual(readFileSync(resolve(publicationRoot, historicPath)), historicBytes);
    assert.deepEqual(readFileSync(resolve(publicationRoot, "index.json")), sourceIndex);
    const firstIndex = readFileSync(result.indexPath);
    generateClaudePluginPublication(options);
    assert.deepEqual(readFileSync(result.indexPath), firstIndex);
    assert.equal(verifyClaudeDirectInstallBetaPublication(options).version, fixtureVersion);
  });
});

test("backend build replaces an output left by a build of the earlier plugin name without following links", () => {
  withHistoricalPublicationFixture(({ root, publicationRoot }) => {
    fixtureBuildBaseline(root);
    const output = resolve(root, "backend/build/generated-resources/claude-plugin-publication");
    // What a build before the cutover left behind: an index and archives of the earlier name.
    cpSync(publicationRoot, output, { recursive: true });
    assert.equal(readJson(resolve(output, "index.json")).plugins[0].id, "skillpilot-coach-v1");
    const outside = resolve(root, "outside");
    mkdirSync(outside);
    writeFileSync(resolve(outside, "kept.txt"), "kept\n");
    symlinkSync(outside, resolve(output, "skillpilot-coach-v1", "link"));

    const result = generateClaudePluginPublication({
      repositoryRoot: root, publicationRoot: output, buildPackage: fixtureBuilder(deterministicBytes),
    });

    assert.deepEqual(readdirSync(output).sort(), ["index.json", "skillpilot-coach"]);
    assert.equal(readJson(result.indexPath).plugins[0].id, "skillpilot-coach");
    assert.equal(readFileSync(resolve(outside, "kept.txt"), "utf8"), "kept\n");
  });
});

test("backend build refuses an output path through a symbolic link before it removes anything", () => {
  withHistoricalPublicationFixture(({ root, publicationRoot }) => {
    fixtureBuildBaseline(root);
    const real = resolve(root, "elsewhere/claude-plugin-publication");
    cpSync(publicationRoot, real, { recursive: true });
    const before = readdirSync(real).sort();
    mkdirSync(resolve(root, "backend/build"), { recursive: true });
    symlinkSync(resolve(root, "elsewhere"), resolve(root, "backend/build/generated-resources"));
    assert.throws(() => generateClaudePluginPublication({
      repositoryRoot: root,
      publicationRoot: resolve(root, "backend/build/generated-resources/claude-plugin-publication"),
      buildPackage: fixtureBuilder(deterministicBytes),
    }), /must not traverse symbolic links/u);
    assert.deepEqual(readdirSync(real).sort(), before);
  });
});

test("backend build retains the versions published under the current plugin name", () => {
  withFixture(({ root, publicationRoot }) => {
    fixtureBuildBaseline(root);
    const buildPackage = fixtureBuilder(deterministicBytes);
    prepareClaudeDirectInstallBetaPublication({ repositoryRoot: root, preparedAt, buildPackage });
    const earlierBytes = Buffer.from("an earlier version published under the current name\n");
    const earlierPath =
      `skillpilot-coach/1.2.2/sha256-${sha256(earlierBytes)}/skillpilot-coach-1.2.2.plugin`;
    mkdirSync(dirname(resolve(publicationRoot, earlierPath)), { recursive: true });
    writeFileSync(resolve(publicationRoot, earlierPath), earlierBytes);
    const output = resolve(root, "backend/build/generated-resources/claude-plugin-publication");
    const result = generateClaudePluginPublication({ repositoryRoot: root, publicationRoot: output, buildPackage });
    assert.deepEqual(readdirSync(output).sort(), ["index.json", "skillpilot-coach"]);
    assert.deepEqual(readFileSync(resolve(output, earlierPath)), earlierBytes);
    assert.deepEqual(readFileSync(result.artifactPath), deterministicBytes);
    assert.equal(readJson(result.indexPath).plugins[0].version, fixtureVersion);
  });
});

test("the backend build serves the 1.2.2 candidate and retains the published 1.2.0 and 1.2.1 bytes", () => {
  const temporary = mkdtempSync(resolve(tmpdir(), "skillpilot-claude-build-retains-"));
  try {
    const output = resolve(temporary, "claude-plugin-publication");
    const result = generateClaudePluginPublication({ repositoryRoot, publicationRoot: output });
    assert.equal(result.version, canonicalLane.candidate.version);
    assert.equal(result.sha256, canonicalLane.candidate.sha256);
    for (const [version, digest, bytes] of [
      ["1.2.0", "01dda76db9e6fa64a1e95154208321febb6869ef5c86d9a1a94721ee33a64f2f", 51740],
      ["1.2.1", "f98e76f6e195b5222711a27016e5a211aec543ff2a5f2755bfe5ddacad55142b", 144770],
    ]) {
      const published = `skillpilot-coach/${version}/sha256-${digest}/skillpilot-coach-${version}.plugin`;
      const retained = readFileSync(resolve(output, published));
      assert.equal(retained.length, bytes, version);
      assert.equal(sha256(retained), digest, version);
      assert.deepEqual(retained, readFileSync(resolve(repositoryRoot, publicationRelativeRoot, published)), version);
    }
    assert.deepEqual(readdirSync(resolve(output, "skillpilot-coach")).sort(), ["1.2.0", "1.2.1", "1.2.2"]);
    assert.equal(readJson(result.indexPath).plugins.length, 1, "the index serves the candidate only");
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test("backend build refuses output in tracked sources and mismatched candidate baseline", () => {
  withFixture(({ root, publicationRoot }) => {
    fixtureBuildBaseline(root);
    const buildPackage = fixtureBuilder(deterministicBytes);
    assert.throws(() => generateClaudePluginPublication({ repositoryRoot: root, publicationRoot, buildPackage }), /overwrite repository sources/u);
    const output = resolve(root, "backend/build/generated-resources/claude-plugin-publication");
    for (const overrides of [
      { pluginVersion: "9.9.9" },
      { archive: { bytes: deterministicBytes.length, sha256: "0".repeat(64) } },
      { capturedAt: "2026-02-31" },
    ]) {
      fixtureBuildBaseline(root, overrides);
      assert.throws(() => generateClaudePluginPublication({ repositoryRoot: root, publicationRoot: output, buildPackage }), /baseline/u);
    }
  });
});

test("backend build rejects changed package bytes without advancing candidate evidence", () => {
  withFixture(({ root }) => {
    fixtureBuildBaseline(root);
    assert.throws(() => generateClaudePluginPublication({
      repositoryRoot: root,
      publicationRoot: resolve(root, "backend/build/generated-resources/claude-plugin-publication"),
      buildPackage: fixtureBuilder(Buffer.from("changed unpublished bytes")),
    }), /rebuilt candidate SHA-256/u);
  });
});

test("backend build preserves same-version rebinding guard in generated resources", () => {
  withFixture(({ root, lanePath, exactClientEvidencePath, privacyEvidencePath }) => {
    fixtureBuildBaseline(root);
    const output = resolve(root, "backend/build/generated-resources/claude-plugin-publication");
    const result = generateClaudePluginPublication({ repositoryRoot: root, publicationRoot: output, buildPackage: fixtureBuilder(deterministicBytes) });
    const changedBytes = Buffer.from("changed archive with same version");
    const lane = readJson(lanePath);
    lane.candidate.sha256 = sha256(changedBytes);
    writeJson(lanePath, lane);
    writeJson(exactClientEvidencePath, fixtureExactClientEvidence(lane));
    writeJson(privacyEvidencePath, fixturePrivacyEvidence(lane));
    fixtureBuildBaseline(root, { archive: { bytes: changedBytes.length, sha256: lane.candidate.sha256 } });
    assert.throws(() => generateClaudePluginPublication({ repositoryRoot: root, publicationRoot: output, buildPackage: fixtureBuilder(changedBytes) }), /rebind an existing/u);
    assert.deepEqual(readFileSync(result.artifactPath), deterministicBytes);
  });
});

test("a clean backend build cannot rebind published Marketplace or archived versions", () => {
  const changedBytes = Buffer.from("changed archive for an already published version");
  for (const publishedLane of ["marketplace", "history"]) {
    withFixture(({ root }) => {
      fixtureBuildBaseline(root, { archive: { bytes: changedBytes.length, sha256: sha256(changedBytes) } });
      const releaseRoot = resolve(root, "ai/claude/plugin/skillpilot-coach-v1/release");
      if (publishedLane === "marketplace") {
        writeJson(resolve(releaseRoot, "marketplace-publication.json"), {
          plugin: { version: fixtureVersion, directInstallSha256: sha256(deterministicBytes) },
          activation: { state: "published_pending_acceptance", evidence: [{
            status: "pass", candidateVersion: fixtureVersion, candidateSha256: sha256(deterministicBytes),
          }] },
        });
      } else {
        writeJson(resolve(releaseRoot, "history", fixtureVersion, "contract-baseline.json"), {
          pluginIdentity: "skillpilot-coach", pluginVersion: fixtureVersion,
          archive: { sha256: sha256(deterministicBytes) },
        });
      }
      const output = resolve(root, "backend/build/generated-resources/claude-plugin-publication");
      assert.equal(existsSync(output), false);
      assert.throws(() => generateClaudePluginPublication({
        repositoryRoot: root, publicationRoot: output, buildPackage: fixtureBuilder(changedBytes),
      }), /Refusing to rebind.*version/u);
      assert.equal(existsSync(output), false);
    }, changedBytes);
  }
});

test("published Marketplace evidence does not prevent building a new candidate version", () => {
  withFixture(({ root }) => {
    fixtureBuildBaseline(root);
    writeJson(resolve(root, "ai/claude/plugin/skillpilot-coach-v1/release/marketplace-publication.json"), {
      plugin: { version: "1.1.7", directInstallSha256: "f".repeat(64) },
      activation: { state: "published_verified", evidence: [] },
    });
    const result = generateClaudePluginPublication({
      repositoryRoot: root,
      publicationRoot: resolve(root, "backend/build/generated-resources/claude-plugin-publication"),
      buildPackage: fixtureBuilder(deterministicBytes),
    });
    assert.equal(result.version, fixtureVersion);
  });
});

test("explicit built-publication verification rejects an obsolete source index", () => {
  // The obsolete index names the earlier plugin name, which is refused before its version.
  withHistoricalPublicationFixture(({ root, publicationRoot }) => {
    assert.throws(() => verifyClaudeDirectInstallBetaPublication({
      repositoryRoot: root, publicationRoot, buildPackage: fixtureBuilder(deterministicBytes),
    }), /index\.plugins\[0\]\.id mismatch/u);
  });
});

test("backend build and deployment consume generated publication instead of the historical source index", () => {
  const gradle = readFileSync(resolve(repositoryRoot, "backend/build.gradle.kts"), "utf8");
  const deploy = readFileSync(resolve(repositoryRoot, "scripts/deploy.sh"), "utf8");
  assert.match(gradle, /dependsOn\(generateClaudePluginPublication\)/u);
  assert.match(gradle, /resources\.exclude\("claude-plugin-publication\/\*\*"\)/u);
  assert.match(gradle, /from\(claudePublicationResources\)/u);
  assert.match(deploy, /verify-public "\$\{SMOKE_BASE_URL\}" \\\n\s+--publication-root "\$\{SKILLPILOT_BACKEND_BUILD_DIR\}\/resources\/main\/claude-plugin-publication"/u);
});

test("production direct-install lane has the isolated, fail-closed beta semantics", () => {
  validateDirectInstallBetaLane(canonicalLane);
  validateDirectInstallBetaExactClientEvidence(
    canonicalExactClientEvidence,
    canonicalLane,
  );
  validateDirectInstallBetaPrivacyEvidence(
    canonicalPrivacyEvidence,
    canonicalLane,
    repositoryRoot,
  );
  loadDirectInstallBetaLane(repositoryRoot);
  assert.equal(canonicalLane.lane, "controlled_direct_install_beta");
  assert.deepEqual(canonicalLane.officialDistribution, {
    anthropicConsole: "deferred",
    connectorsDirectory: "deferred",
  });
  assert.deepEqual(canonicalLane.publication, {
    resourceRoot: publicationRelativeRoot,
    downloadBasePath: "/api/public/claude/plugins",
    accessModel: "first_party_guided_beta",
  });
  assert.equal(canonicalLane.candidate.version, "1.2.2");
  assert.match(canonicalLane.candidate.sha256, /^[0-9a-f]{64}$/u);
  for (const id of [
    "web-learning-plan-compact-summary", "android-voice-learning-plan-compact-summary",
    "web-learning-plan-older-due-goal-counts-toward-daily-quota", "web-learning-plan-voluntary-extra-after-daily-quota",
    "android-voice-learning-plan-older-due-goal-counts-toward-daily-quota", "android-voice-learning-plan-voluntary-extra-after-daily-quota",
    "web-evidence-decision-before-feedback", "web-positive-mastery-before-feedback",
    "web-task-only-feedback-no-mastery", "web-failed-exam-feedback-no-write-repeat",
    "web-questions-before-successor",
    "android-voice-evidence-decision-before-feedback", "android-voice-positive-mastery-before-feedback",
    "android-voice-task-only-feedback-no-mastery", "android-voice-failed-exam-feedback-no-write-repeat",
    "android-voice-questions-before-successor",
    "android-voice-no-private-deliberation-leak",
  ]) {
    assert.equal(canonicalExactClientEvidence.checks.find((entry) => entry.id === id)?.status, "pending");
    const incomplete = structuredClone(canonicalExactClientEvidence);
    incomplete.checks = incomplete.checks.filter((entry) => entry.id !== id);
    assert.throws(
      () => validateDirectInstallBetaExactClientEvidence(incomplete, canonicalLane),
      /exact-client evidence check identifiers mismatch/u,
    );
  }
  assert.deepEqual(canonicalLane.planSemantics, {
    supportBaseline: "claude_pro",
    technicalRequirement: "paid_claude_plan",
  });
  assert.deepEqual(canonicalLane.requirements, {
    minimumAge: 18,
    plan: "claude-pro",
    installSurface: "claude-web",
    testedSurfaces: [],
    voiceMode: false,
  });
  assert.equal(canonicalLane.readiness.controlledBetaReady, false);
  assert.equal(canonicalLane.readiness.guidedFirstPartyBetaReady, false);
  assert.equal(canonicalLane.readiness.openPublicBetaReady, false);
  assert.ok(
    canonicalLane.readiness.controlledBetaEvidence
      .filter(({ status }) => status === "pending")
      .every(({ evidenceRef }) => evidenceRef === null),
  );
  const privacyBlocker = canonicalLane.readiness.openPublicBetaBlockers.find(
    ({ id }) => id === "privacy-approval",
  );
  assert.deepEqual(privacyBlocker, {
    id: "privacy-approval",
    status: "pending",
    evidenceRef: null,
  });
  assert.ok(
    canonicalLane.readiness.openPublicBetaBlockers.every(
      ({ status, evidenceRef }) => status === "pending" && evidenceRef === null,
    ),
  );
  assert.equal(canonicalExactClientEvidence.status, "pending");
  assert.deepEqual(
    canonicalExactClientEvidence.checks.map(({ id }) => id),
    [
      "web-single-plugin-bundled-connector-oauth",
      "first-party-fresh-session-handoff",
      "web-coaching-and-both-mcp-apps",
    "web-learning-plan-today-all-subjects",
    "web-learning-plan-compact-summary",
      "web-learning-plan-older-due-goal-counts-toward-daily-quota",
      "web-learning-plan-voluntary-extra-after-daily-quota",
      "web-learning-plan-automatic-resume",
      "web-learning-plan-subject-switch",
      "web-learning-plan-natural-subject-requests",
      "web-learning-plan-status-only-without-subject-change",
      "web-learning-plan-progress-and-successor-after-verified-recall",
      "web-learning-plan-day-complete-without-goal-menu",
      "web-learning-plan-paused-and-blocked-plan-guidance",
      "web-goal-visualization-after-goal-change",
      "web-active-goal-completion-persisted",
      "web-evidence-decision-before-feedback",
      "web-task-only-feedback-no-mastery",
      "web-positive-mastery-before-feedback",
      "web-failed-exam-feedback-no-write-repeat",
      "web-questions-before-successor",
      "web-backend-selected-successor",
      "web-no-policy-instruction-or-internal-deliberation-narration",
      "web-no-lazy-schema-parameter-or-retry-narration",
      "web-clear-start-intent-saved-without-extra-confirmation",
      "web-no-durable-anchor-memory-claim",
      "android-context-and-both-mcp-apps",
      "android-voice-current-context",
    "android-voice-learning-plan-today-all-subjects",
    "android-voice-learning-plan-compact-summary",
      "android-voice-learning-plan-older-due-goal-counts-toward-daily-quota",
      "android-voice-learning-plan-voluntary-extra-after-daily-quota",
      "android-voice-learning-plan-automatic-resume",
      "android-voice-learning-plan-subject-switch",
      "android-voice-learning-plan-natural-subject-requests",
      "android-voice-learning-plan-status-only-without-subject-change",
      "android-voice-learning-plan-progress-and-successor-after-verified-recall",
      "android-voice-learning-plan-day-complete-without-goal-menu",
      "android-voice-learning-plan-paused-and-blocked-plan-guidance",
      "android-voice-active-goal-completion-persisted",
      "android-voice-evidence-decision-before-feedback",
      "android-voice-task-only-feedback-no-mastery",
      "android-voice-positive-mastery-before-feedback",
      "android-voice-failed-exam-feedback-no-write-repeat",
      "android-voice-questions-before-successor",
      "android-voice-no-private-deliberation-leak",
      "android-voice-backend-selected-successor",
      "android-voice-no-policy-instruction-or-internal-deliberation-narration",
      "android-voice-no-lazy-schema-parameter-or-retry-narration",
      "android-voice-clear-start-intent-saved-without-extra-confirmation",
      "android-voice-no-durable-anchor-memory-claim",
      "learning-plan-unavailable-count-safe-warning",
      "no-duplicate-or-protected-data-disclosure",
    ],
  );
  assert.ok(
    canonicalExactClientEvidence.checks.every(({ status }) => status === "pending"),
  );
  assert.equal(canonicalPrivacyEvidence.status, "pending");
  assert.deepEqual(
    canonicalPrivacyEvidence.checks.find(
      ({ id }) => id === "daily-plan-subject-counts-without-plan-identifiers",
    ),
    {
      id: "daily-plan-subject-counts-without-plan-identifiers",
      status: "pending",
    },
  );
  assert.ok(
    canonicalPrivacyEvidence.checks.every(({ status }) => status === "pending"),
  );
});

for (const generated of [false, true]) {
test(`public verification checks the SPA route, exact ${generated ? "built" : "source"} index, immutable headers and artifact bytes`, async () => {
  await withPreparedFixtureAsync(async ({
    root,
    publicationRoot,
    buildPackage,
  }) => {
    const baseUrl = "http://127.0.0.1:43127";
    let builtPublicationRoot;
    if (generated) {
      fixtureBuildBaseline(root);
      const sourceIndexBytes = readFileSync(resolve(publicationRoot, "index.json"));
      builtPublicationRoot = resolve(root, "backend/build/resources/main/claude-plugin-publication");
      generateClaudePluginPublication({ repositoryRoot: root, publicationRoot: builtPublicationRoot, buildPackage });
      assert.notDeepEqual(readFileSync(resolve(builtPublicationRoot, "index.json")), sourceIndexBytes);
      assert.deepEqual(readFileSync(resolve(publicationRoot, "index.json")), sourceIndexBytes);
      publicationRoot = builtPublicationRoot;
    }
    const indexBytes = readFileSync(resolve(publicationRoot, "index.json"));
    const index = JSON.parse(indexBytes.toString("utf8"));
    assert.equal(Object.hasOwn(index, "accessModel"), false);
    assert.equal(Object.hasOwn(index, "readiness"), false);
    const plugin = index.plugins[0];
    const artifactPath = resolve(
      publicationRoot,
      plugin.id,
      plugin.version,
      `sha256-${plugin.sha256}`,
      plugin.filename,
    );
    const artifactBytes = readFileSync(artifactPath);
    const requested = [];
    const fetchImpl = async (url, options) => {
      requested.push({ url: url.href, options });
      if (url.pathname === "/plugins") {
        return new Response('<!doctype html><div id="root"></div>', {
          status: 200,
          headers: { "content-type": "text/html; charset=UTF-8" },
        });
      }
      if (url.pathname === "/api/public/claude/plugins/index.json") {
        return new Response(indexBytes, {
          status: 200,
          headers: {
            "cache-control": "no-store",
            "content-length": String(indexBytes.length),
            "content-type": "application/json",
            "x-content-type-options": "nosniff",
          },
        });
      }
      if (url.pathname === plugin.downloadUrl) {
        return new Response(artifactBytes, {
          status: 200,
          headers: {
            "cache-control": "max-age=31536000, public, immutable",
            "content-disposition": `attachment; filename="${plugin.filename}"`,
            "content-length": String(artifactBytes.length),
            "content-type": "application/octet-stream",
            etag: `"sha256-${plugin.sha256}"`,
            "x-content-type-options": "nosniff",
          },
        });
      }
      return new Response("not found", { status: 404 });
    };

    const result = await verifyPublicClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      baseUrl,
      fetchImpl,
      buildPackage,
      publicationRoot: builtPublicationRoot,
    });

    assert.equal(result.pageUrl, `${baseUrl}/plugins`);
    assert.equal(
      result.indexUrl,
      `${baseUrl}/api/public/claude/plugins/index.json`,
    );
    assert.equal(result.artifactUrl, `${baseUrl}${plugin.downloadUrl}`);
    assert.deepEqual(
      requested.map(({ url }) => url),
      [result.pageUrl, result.indexUrl, result.artifactUrl],
    );
    for (const { options } of requested) {
      assert.equal(options.method, "GET");
      assert.equal(options.redirect, "error");
      assert.equal(options.headers["accept-encoding"], "identity");
    }
  });
});
}

test("public verification rejects remote artifact bytes that differ from the prepared candidate", async () => {
  await withPreparedFixtureAsync(async ({
    root,
    publicationRoot,
    buildPackage,
  }) => {
    const baseUrl = "http://localhost:43128";
    const indexBytes = readFileSync(resolve(publicationRoot, "index.json"));
    const index = JSON.parse(indexBytes.toString("utf8"));
    const plugin = index.plugins[0];
    const tamperedBytes = Buffer.alloc(plugin.bytes, 0x78);
    const fetchImpl = async (url) => {
      if (url.pathname === "/plugins") {
        return new Response('<div id="root"></div>', {
          status: 200,
          headers: { "content-type": "text/html" },
        });
      }
      if (url.pathname === "/api/public/claude/plugins/index.json") {
        return new Response(indexBytes, {
          status: 200,
          headers: {
            "cache-control": "no-store",
            "content-length": String(indexBytes.length),
            "content-type": "application/json",
            "x-content-type-options": "nosniff",
          },
        });
      }
      return new Response(tamperedBytes, {
        status: 200,
        headers: {
          "cache-control": "immutable, public, max-age=31536000",
          "content-disposition": `attachment; filename="${plugin.filename}"`,
          "content-length": String(tamperedBytes.length),
          "content-type": "application/octet-stream",
          etag: `"sha256-${plugin.sha256}"`,
          "x-content-type-options": "nosniff",
        },
      });
    };

    await assert.rejects(
      verifyPublicClaudeDirectInstallBetaPublication({
        repositoryRoot: root,
        baseUrl,
        fetchImpl,
        buildPackage,
      }),
      /public Claude plugin artifact SHA-256 mismatch/u,
    );
  });
});

test("prepare writes only the closed index and immutable versioned artifact, then verify rebuilds byte-identically", () => {
  withFixture(({ root, packageRoot, publicationRoot }) => {
    const calls = [];
    const builder = fixtureBuilder(deterministicBytes, calls);
    const prepared = prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage: builder,
    });

    const digest = sha256(deterministicBytes);
    const filename = `skillpilot-coach-${fixtureVersion}.plugin`;
    const artifactRelativePath =
      `skillpilot-coach/${fixtureVersion}/sha256-${digest}/${filename}`;
    assert.equal(prepared.filename, filename);
    assert.equal(prepared.version, fixtureVersion);
    assert.equal(prepared.bytes, deterministicBytes.length);
    assert.equal(prepared.sha256, digest);
    assert.equal(
      relative(publicationRoot, prepared.artifactPath),
      artifactRelativePath,
    );
    assert.deepEqual(readFileSync(prepared.artifactPath), deterministicBytes);

    const index = readJson(resolve(publicationRoot, "index.json"));
    assert.deepEqual(Object.keys(index), [
      "schemaVersion",
      "channel",
      "preparedAt",
      "plugins",
    ]);
    assert.equal(index.schemaVersion, 1);
    assert.equal(index.channel, "beta");
    assert.equal(index.preparedAt, preparedAt);
    assert.equal(index.plugins.length, 1);
    assert.deepEqual(Object.keys(index.plugins[0]), [
      "id",
      "name",
      "version",
      "status",
      "filename",
      "bytes",
      "sha256",
      "downloadUrl",
      "sourceUrl",
      "privacyUrl",
      "termsUrl",
      "supportEmail",
      "requirements",
    ]);
    assert.equal(index.plugins[0].filename, filename);
    assert.equal(index.plugins[0].bytes, deterministicBytes.length);
    assert.equal(index.plugins[0].sha256, digest);
    assert.equal(
      index.plugins[0].downloadUrl,
      `/api/public/claude/plugins/${artifactRelativePath}`,
    );
    assert.deepEqual(index.plugins[0].requirements, canonicalLane.requirements);
    assert.equal(index.plugins[0].requirements.voiceMode, false);
    assert.deepEqual(
      readdirSync(publicationRoot).sort(),
      ["index.json", "skillpilot-coach"],
    );

    const verified = verifyClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      buildPackage: builder,
    });
    assert.equal(verified.artifactPath, prepared.artifactPath);
    assert.equal(verified.sha256, digest);
    assert.equal(calls.length, 2);
    for (const call of calls) {
      assert.equal(call.root, packageRoot);
      assert.equal(call.outputPath.startsWith(root), false);
      assert.match(call.outputPath, /skillpilot-claude-direct-install-beta-/u);
    }
    assert.deepEqual(listFixtureFiles(root), [
      manifestRelativePath,
      laneRelativePath,
      exactClientEvidenceRelativePath(fixtureVersion),
      privacyEvidenceRelativePath(fixtureVersion),
      privacyNoticeRelativePath,
      `${publicationRelativeRoot}/index.json`,
      `${publicationRelativeRoot}/${artifactRelativePath}`,
    ]);
  });
});

test("prepare checks an index of the earlier plugin name against that release's own dossier", () => {
  const temporary = mkdtempSync(resolve(tmpdir(), "skillpilot-claude-prepare-earlier-"));
  try {
    const stage = (name) => {
      const staged = resolve(temporary, name, "claude-plugin-publication");
      cpSync(resolve(repositoryRoot, publicationRelativeRoot), staged, { recursive: true });
      return staged;
    };
    const staged = stage("valid");
    const earlier = readJson(resolve(staged, "index.json")).plugins[0];
    assert.equal(earlier.id, "skillpilot-coach-v1", "the checked-in index is release history of the earlier name");
    const earlierArtifact = resolve(staged, earlier.id, earlier.version, `sha256-${earlier.sha256}`, earlier.filename);
    const earlierBytes = readFileSync(earlierArtifact);

    const result = prepareClaudeDirectInstallBetaPublication({
      repositoryRoot, publicationRoot: staged, preparedAt: "2026-12-04T00:00:00.000Z",
    });

    const prepared = readJson(resolve(staged, "index.json")).plugins[0];
    assert.equal(prepared.id, canonicalLane.plugin.id);
    assert.equal(prepared.version, canonicalLane.candidate.version);
    assert.equal(prepared.sha256, canonicalLane.candidate.sha256);
    assert.equal(result.sha256, canonicalLane.candidate.sha256);
    assert.deepEqual(readFileSync(earlierArtifact), earlierBytes, "the archive of the earlier name stays as it is");

    // The earlier index is still checked: against its own dossier, not waved through.
    const tampered = stage("tampered");
    const index = readJson(resolve(tampered, "index.json"));
    index.plugins[0].privacyUrl = canonicalLane.plugin.privacyUrl;
    writeFileSync(resolve(tampered, "index.json"), `${JSON.stringify(index, null, 2)}\n`);
    assert.throws(() => prepareClaudeDirectInstallBetaPublication({
      repositoryRoot, publicationRoot: tampered, preparedAt: "2026-12-04T00:00:00.000Z",
    }), /privacyUrl/u);

    const unknown = stage("unknown");
    const unknownIndex = readJson(resolve(unknown, "index.json"));
    unknownIndex.plugins[0].version = "1.0.99";
    writeFileSync(resolve(unknown, "index.json"), `${JSON.stringify(unknownIndex, null, 2)}\n`);
    assert.throws(() => prepareClaudeDirectInstallBetaPublication({
      repositoryRoot, publicationRoot: unknown, preparedAt: "2026-12-04T00:00:00.000Z",
    }), /has no archived dossier/u);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test("local candidate preparation preserves the served index and verifies candidate bytes separately", () => {
  withFixture(({ root, publicationRoot }) => {
    const buildPackage = fixtureBuilder(deterministicBytes);
    const published = prepareClaudeDirectInstallBetaPublication({ repositoryRoot: root, preparedAt, buildPackage });
    const servedIndex = readFileSync(published.indexPath);
    const servedArtifact = readFileSync(published.artifactPath);
    const staged = prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root, preparedAt, buildPackage, candidateOnly: true,
    });
    assert.equal(staged.indexPath, resolve(root, "tmp/claude-direct-install-beta/index.json"));
    assert.notEqual(staged.artifactPath, published.artifactPath);
    assert.deepEqual(readFileSync(resolve(publicationRoot, "index.json")), servedIndex);
    assert.deepEqual(readFileSync(published.artifactPath), servedArtifact);
    assert.equal(verifyClaudeDirectInstallBetaPublication({
      repositoryRoot: root, buildPackage, candidateOnly: true,
    }).artifactPath, staged.artifactPath);
    writeFileSync(staged.artifactPath, "changed candidate");
    assert.throws(() => verifyClaudeDirectInstallBetaPublication({
      repositoryRoot: root, buildPackage, candidateOnly: true,
    }), /byte length|SHA-256/u);
    assert.deepEqual(readFileSync(published.artifactPath), servedArtifact);
  });
});

test("the served previous release uses its exact immutable dossier, never newer source bytes", () => {
  withHistoricalPublicationFixture(({ root }) => {
    const result = verifyClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      buildPackage: () => { throw new Error("Do not rebuild a published release from successor source."); },
    });
    const published = readJson(resolve(root, publicationRelativeRoot, "index.json")).plugins[0];
    assert.equal(result.version, published.version);
    assert.equal(result.sha256, published.sha256);
    assert.notEqual(result.version, fixtureVersion);
  });
});

test("historical publication verification rejects a changed archived approval", () => {
  withHistoricalPublicationFixture(({ root }) => {
    const published = readJson(resolve(root, publicationRelativeRoot, "index.json")).plugins[0];
    const archived = resolve(root, "ai/claude/plugin/skillpilot-coach-v1/release/history",
      published.version, "marketplace-publication.json");
    writeFileSync(archived, `${readFileSync(archived, "utf8")}\n`);
    assert.throws(() => verifyClaudeDirectInstallBetaPublication({ repositoryRoot: root }),
      /Historical plugin release file changed/u);
  });
});

test("verify rejects source bytes that no longer reproduce the published artifact", () => {
  const publishedBytes = Buffer.from("AAAA");
  withFixture(({ root }) => {
    prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage: fixtureBuilder(publishedBytes),
    });
    assert.throws(
      () => verifyClaudeDirectInstallBetaPublication({
        repositoryRoot: root,
        buildPackage: fixtureBuilder(Buffer.from("BBBB")),
      }),
      /rebuilt plugin SHA-256 mismatch/u,
    );
  }, publishedBytes);
});

test("verify rejects a stored artifact whose bytes no longer match its index", () => {
  withFixture(({ root }) => {
    const prepared = prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage: fixtureBuilder(deterministicBytes),
    });
    writeFileSync(prepared.artifactPath, Buffer.from("tampered"));
    assert.throws(
      () => verifyClaudeDirectInstallBetaPublication({
        repositoryRoot: root,
        buildPackage: fixtureBuilder(deterministicBytes),
      }),
      /published artifact .* SHA-256 mismatch/u,
    );
  });
});

test("prepare never rebinds an existing version to different bytes", () => {
  const firstBytes = Buffer.from("first immutable bytes");
  const secondBytes = Buffer.from("different immutable bytes");
  withFixture(({
    root,
    lanePath,
    exactClientEvidencePath,
    privacyEvidencePath,
  }) => {
    const first = prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage: fixtureBuilder(firstBytes),
    });
    const before = readFileSync(first.artifactPath);
    const lane = readJson(lanePath);
    lane.candidate.sha256 = sha256(secondBytes);
    writeJson(lanePath, lane);
    writeJson(exactClientEvidencePath, fixtureExactClientEvidence(lane));
    writeJson(privacyEvidencePath, fixturePrivacyEvidence(lane));
    assert.throws(
      () => prepareClaudeDirectInstallBetaPublication({
        repositoryRoot: root,
        preparedAt: "2026-08-25T12:35:56.000Z",
        buildPackage: fixtureBuilder(secondBytes),
      }),
      /Refusing to rebind an existing Claude plugin version/u,
    );
    assert.deepEqual(readFileSync(first.artifactPath), before);
    assert.equal(readJson(first.indexPath).preparedAt, preparedAt);
  }, firstBytes);
});

test("prepare rejects package bytes without exact candidate evidence", () => {
  withFixture(({ root }) => {
    assert.throws(
      () => prepareClaudeDirectInstallBetaPublication({
        repositoryRoot: root,
        preparedAt,
        buildPackage: fixtureBuilder(Buffer.from("untested candidate bytes")),
      }),
      /rebuilt candidate SHA-256 mismatch/u,
    );
  });
});

test("prepare is idempotent for identical version bytes", () => {
  withFixture(({ root, publicationRoot }) => {
    const builder = fixtureBuilder(deterministicBytes);
    const first = prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage: builder,
    });
    const secondPreparedAt = "2026-08-25T12:35:56.000Z";
    const second = prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt: secondPreparedAt,
      buildPackage: builder,
    });
    assert.equal(second.artifactPath, first.artifactPath);
    assert.equal(readJson(resolve(publicationRoot, "index.json")).preparedAt, secondPreparedAt);
  });
});

test("index validation rejects unsafe, non-canonical download URLs", () => {
  withPreparedFixture(({ index, lane, manifest }) => {
    for (const unsafeUrl of [
      "https://skillpilot.com/api/public/claude/plugins/file.plugin",
      "//evil.example/file.plugin",
      "/api/public/claude/plugins/../file.plugin",
      "/api/public/claude/plugins/file.plugin?download=1",
      "/api/public/claude/plugins/file.plugin#fragment",
      "/api/public/claude/plugins/%2e%2e/file.plugin",
      "/api\\public\\claude\\plugins\\file.plugin",
    ]) {
      const mutated = clone(index);
      mutated.plugins[0].downloadUrl = unsafeUrl;
      assert.throws(
        () => validateClaudePluginPublicationIndex(mutated, lane, manifest),
        /downloadUrl/u,
        unsafeUrl,
      );
    }
  });
});

test("index validation enforces the exact schema and exactly one plugin", () => {
  withPreparedFixture(({ index, lane, manifest }) => {
    const cases = [
      ["top-level extension", (value) => { value.extra = true; }],
      ["plugin extension", (value) => { value.plugins[0].extra = true; }],
      ["requirements extension", (value) => {
        value.plugins[0].requirements.extra = true;
      }],
      ["second plugin", (value) => { value.plugins.push(clone(value.plugins[0])); }],
      ["empty plugin registry", (value) => { value.plugins = []; }],
    ];
    for (const [name, mutate] of cases) {
      const mutated = clone(index);
      mutate(mutated);
      assert.throws(
        () => validateClaudePluginPublicationIndex(mutated, lane, manifest),
        undefined,
        name,
      );
    }
  });
});

test("verify rejects physical entries outside the closed one-plugin registry", () => {
  withFixture(({ root, publicationRoot }) => {
    prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage: fixtureBuilder(deterministicBytes),
    });
    mkdirSync(resolve(publicationRoot, "another-plugin"));
    assert.throws(
      () => verifyClaudeDirectInstallBetaPublication({
        repositoryRoot: root,
        buildPackage: fixtureBuilder(deterministicBytes),
      }),
      /closed Claude plugin registry top-level entries mismatch/u,
    );
  });
});

test("lane readiness distinguishes the guided first-party beta from open-public readiness", () => {
  const controlledPending = clone(canonicalLane);
  controlledPending.readiness.controlledBetaEvidence[0].status = "pending";
  controlledPending.readiness.controlledBetaEvidence[0].evidenceRef = null;
  controlledPending.readiness.controlledBetaReady = true;
  assert.throws(
    () => validateDirectInstallBetaLane(controlledPending),
    /controlledBetaReady must be derived/u,
  );
  controlledPending.readiness.controlledBetaReady = false;
  controlledPending.readiness.guidedFirstPartyBetaReady = false;
  validateDirectInstallBetaLane(controlledPending);

  const pendingControlledWithEvidence = clone(controlledPending);
  pendingControlledWithEvidence.readiness.controlledBetaEvidence[0].evidenceRef =
    "external-evidence:premature";
  assert.throws(
    () => validateDirectInstallBetaLane(pendingControlledWithEvidence),
    /pending controlled evidence local-package-structural-and-unit-validation\.evidenceRef/u,
  );

  const dishonestGuidedClaim = clone(controlledPending);
  dishonestGuidedClaim.readiness.guidedFirstPartyBetaReady = true;
  assert.throws(
    () => validateDirectInstallBetaLane(dishonestGuidedClaim),
    /guidedFirstPartyBetaReady must require/u,
  );

  const publicClaimWithoutEvidence = clone(canonicalLane);
  publicClaimWithoutEvidence.readiness.openPublicBetaReady = true;
  assert.throws(
    () => validateDirectInstallBetaLane(publicClaimWithoutEvidence),
    /openPublicBetaReady must be derived/u,
  );

  const missingRealClientEvidence = clone(canonicalLane);
  missingRealClientEvidence.readiness.controlledBetaEvidence.pop();
  assert.throws(
    () => validateDirectInstallBetaLane(missingRealClientEvidence),
    /controlledBetaEvidence IDs mismatch/u,
  );

  const pendingBlockerWithEvidence = clone(canonicalLane);
  const pendingLegalBlocker = pendingBlockerWithEvidence.readiness
    .openPublicBetaBlockers.find(({ id }) => id === "legal-approval");
  pendingLegalBlocker.evidenceRef =
    "external-evidence:premature";
  assert.throws(
    () => validateDirectInstallBetaLane(pendingBlockerWithEvidence),
    /pending open-public blocker legal-approval\.evidenceRef/u,
  );

  const passingBlockerWithoutEvidence = clone(canonicalLane);
  const passingPrivacyBlocker = passingBlockerWithoutEvidence.readiness
    .openPublicBetaBlockers.find(({ id }) => id === "privacy-approval");
  passingPrivacyBlocker.status = "pass";
  passingPrivacyBlocker.evidenceRef = null;
  assert.throws(
    () => validateDirectInstallBetaLane(passingBlockerWithoutEvidence),
    /passing open-public blocker privacy-approval\.evidenceRef/u,
  );
  passingPrivacyBlocker.evidenceRef =
    "external-evidence:privacy-approval";
  assert.throws(
    () => validateDirectInstallBetaLane(passingBlockerWithoutEvidence),
    /passing open-public blocker privacy-approval\.evidenceRef mismatch/u,
  );
  passingPrivacyBlocker.evidenceRef =
    privacyEvidenceRelativePath(canonicalLane.candidate.version);
  validateDirectInstallBetaLane(passingBlockerWithoutEvidence);
});

test("exact-client evidence is closed, candidate-bound and derived from every client check", () => {
  const cases = [
    ["version drift", (evidence) => { evidence.candidate.version = "1.0.5"; }, /candidate version mismatch/u],
    ["digest drift", (evidence) => { evidence.candidate.sha256 = "0".repeat(64); }, /candidate SHA-256 mismatch/u],
    ["download drift", (evidence) => { evidence.candidate.downloadUrl += "?download=1"; }, /candidate download URL mismatch/u],
    ["unknown check", (evidence) => { evidence.checks[0].id = "different-check"; }, /check identifiers mismatch/u],
    ["unearned pass", (evidence) => { evidence.status = "pass"; }, /status must be derived/u],
    ["premature evidence reference", (evidence) => { evidence.externalEvidenceId = "external:premature"; }, /pending exact-client evidence.externalEvidenceId/u],
  ];
  for (const [name, mutate, pattern] of cases) {
    const evidence = clone(canonicalExactClientEvidence);
    mutate(evidence);
    assert.throws(
      () => validateDirectInstallBetaExactClientEvidence(evidence, canonicalLane),
      pattern,
      name,
    );
  }
});

test("privacy evidence is closed, candidate-bound and byte-bound to the bilingual notice", () => {
  const cases = [
    [
      "version drift",
      (evidence) => { evidence.candidate.version = "1.0.5"; },
      /candidate version mismatch/u,
    ],
    [
      "candidate digest drift",
      (evidence) => { evidence.candidate.sha256 = "0".repeat(64); },
      /candidate SHA-256 mismatch/u,
    ],
    [
      "notice path drift",
      (evidence) => { evidence.notice.sourcePath = "privacy.html"; },
      /notice source path mismatch/u,
    ],
    [
      "notice digest drift",
      (evidence) => { evidence.notice.sourceSha256 = "0".repeat(64); },
      /notice source SHA-256 mismatch/u,
    ],
    [
      "public URL drift",
      (evidence) => { evidence.notice.publicUrl += "?language=en"; },
      /notice public URL mismatch/u,
    ],
    [
      "language order drift",
      (evidence) => { evidence.notice.languages.reverse(); },
      /notice languages mismatch/u,
    ],
    [
      "unknown check",
      (evidence) => { evidence.checks[0].id = "different-check"; },
      /check identifiers mismatch/u,
    ],
    [
      "unearned pass",
      (evidence) => { evidence.status = "pass"; },
      /status must be derived/u,
    ],
    [
      "premature approval",
      (evidence) => {
        evidence.approvedBy = "premature-approver";
      },
      /pending privacy evidence.approvedBy/u,
    ],
  ];
  for (const [name, mutate, pattern] of cases) {
    const evidence = clone(canonicalPrivacyEvidence);
    mutate(evidence);
    assert.throws(
      () => validateDirectInstallBetaPrivacyEvidence(
        evidence,
        canonicalLane,
        repositoryRoot,
      ),
      pattern,
      name,
    );
  }
});

test("privacy evidence rejects semantically incomplete or executable notice bytes even with a matching digest", () => {
  withFixture(({ root, privacyEvidencePath, privacyNoticePath }) => {
    const evidence = readJson(privacyEvidencePath);
    const withoutEnglishLifetime = Buffer.from(
      canonicalPrivacyNotice
        .toString("utf8")
        .replace("exactly 24 hours", "for about one day"),
    );
    writeFileSync(privacyNoticePath, withoutEnglishLifetime);
    evidence.notice.sourceSha256 = sha256(withoutEnglishLifetime);
    writeJson(privacyEvidencePath, evidence);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /missing required bilingual content: exactly 24 hours/u,
    );

    const withoutDailyPlanIdentifierBoundary = Buffer.from(
      canonicalPrivacyNotice
        .toString("utf8")
        .replace(
          "plan and landscape identifiers are not transmitted to Claude",
          "identifiers may be transmitted to Claude",
        ),
    );
    writeFileSync(privacyNoticePath, withoutDailyPlanIdentifierBoundary);
    evidence.notice.sourceSha256 = sha256(withoutDailyPlanIdentifierBoundary);
    writeJson(privacyEvidencePath, evidence);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /missing required bilingual content: plan and landscape identifiers are not transmitted to Claude/u,
    );

    const relaxedContentSecurityPolicy = Buffer.from(
      canonicalPrivacyNotice
        .toString("utf8")
        .replace("base-uri 'none';", "base-uri 'none'; connect-src *;"),
    );
    writeFileSync(privacyNoticePath, relaxedContentSecurityPolicy);
    evidence.notice.sourceSha256 = sha256(relaxedContentSecurityPolicy);
    writeJson(privacyEvidencePath, evidence);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /Content Security Policy mismatch/u,
    );

    const unexpectedEmailDisclosure = Buffer.from(
      canonicalPrivacyNotice
        .toString("utf8")
        .replace(
          "Privacy requests:",
          "Unexpected contact: unexpected-contact@example.invalid; Privacy requests:",
        ),
    );
    writeFileSync(privacyNoticePath, unexpectedEmailDisclosure);
    evidence.notice.sourceSha256 = sha256(unexpectedEmailDisclosure);
    writeJson(privacyEvidencePath, evidence);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /must not publish another email address/u,
    );

    const executable = Buffer.from(
      canonicalPrivacyNotice
        .toString("utf8")
        .replace("</body>", "<script>location.reload()</script></body>"),
    );
    writeFileSync(privacyNoticePath, executable);
    evidence.notice.sourceSha256 = sha256(executable);
    writeJson(privacyEvidencePath, evidence);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /must not contain script/u,
    );
  });
});

test("lane loading requires privacy evidence and accepts only the exact approved binding", () => {
  withFixture(({
    root,
    lanePath,
    privacyEvidencePath,
    privacyEvidenceRelativePath: evidenceRef,
  }) => {
    const pendingEvidence = readJson(privacyEvidencePath);
    rmSync(privacyEvidencePath);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /Direct-install privacy evidence is missing/u,
    );
    writeJson(privacyEvidencePath, pendingEvidence);

    const mismatched = readJson(privacyEvidencePath);
    mismatched.notice.sourceSha256 = "0".repeat(64);
    writeJson(privacyEvidencePath, mismatched);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /notice source SHA-256 mismatch/u,
    );

    const pending = pendingPrivacyEvidence(
      fixturePrivacyEvidence(readJson(lanePath)),
    );
    writeJson(privacyEvidencePath, pending);
    const pendingLane = readJson(lanePath);
    const pendingBlocker = pendingLane.readiness.openPublicBetaBlockers.find(
      ({ id }) => id === "privacy-approval",
    );
    pendingBlocker.status = "pending";
    pendingBlocker.evidenceRef = null;
    writeJson(lanePath, pendingLane);
    assert.equal(loadDirectInstallBetaLane(root).readiness.openPublicBetaReady, false);

    const approved = fixturePrivacyEvidence(readJson(lanePath));
    approved.status = "pass";
    for (const check of approved.checks) {
      check.status = "pass";
    }
    approved.approvedBy = "product-owner";
    approved.approvedRole = "product-owner";
    approved.approvedAt = "2026-09-01T10:05:00.000Z";
    writeJson(privacyEvidencePath, approved);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /privacy blocker and candidate evidence status mismatch/u,
    );

    const approvedLane = readJson(lanePath);
    const blocker = approvedLane.readiness.openPublicBetaBlockers.find(
      ({ id }) => id === "privacy-approval",
    );
    blocker.status = "pass";
    blocker.evidenceRef = evidenceRef;
    writeJson(lanePath, approvedLane);
    const loaded = loadDirectInstallBetaLane(root);
    assert.equal(loaded.readiness.openPublicBetaReady, false);
  });
});

test("lane loading requires exact-client evidence and accepts a fully approved candidate binding", () => {
  withFixture(({ root, lanePath, exactClientEvidencePath, exactClientEvidenceRelativePath: evidenceRef }) => {
    const pendingEvidence = readJson(exactClientEvidencePath);
    rmSync(exactClientEvidencePath);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /Direct-install exact-client evidence is missing/u,
    );
    writeJson(exactClientEvidencePath, pendingEvidence);

    const pendingLane = loadDirectInstallBetaLane(root);
    assert.equal(
      pendingLane.readiness.openPublicBetaBlockers.find(
        ({ id }) => id === "exact-client-acceptance",
      ).status,
      "pending",
    );

    const mismatched = readJson(exactClientEvidencePath);
    mismatched.candidate.sha256 = "0".repeat(64);
    writeJson(exactClientEvidencePath, mismatched);
    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /candidate SHA-256 mismatch/u,
    );

    const approved = fixtureExactClientEvidence(readJson(lanePath));
    approved.status = "pass";
    approved.observedAt = "2026-09-01T10:00:00.000Z";
    approved.clients.web.browserVersion = "Example Browser 1.0";
    approved.clients.web.claudeModel = "Example Claude Model";
    approved.clients.web.claudeEffort = "medium";
    approved.clients.web.thinkingMode = "on";
    approved.clients.android.appVersion = "1.2.3";
    approved.clients.android.androidVersion = "Android 16";
    approved.clients.android.claudeModel = "Example Claude Model";
    approved.clients.android.claudeEffort = "medium";
    approved.clients.android.thinkingMode = "on";
    for (const check of approved.checks) {
      check.status = "pass";
    }
    approved.externalEvidenceId = "external-evidence:exact-client-1.2.3";
    approved.externalEvidenceSha256 = "a".repeat(64);
    approved.redactionConfirmed = true;
    approved.approvedBy = "product-owner";
    approved.approvedAt = "2026-09-01T10:05:00.000Z";
    const missingEffort = structuredClone(approved);
    missingEffort.clients.web.claudeEffort = null;
    assert.throws(
      () => validateDirectInstallBetaExactClientEvidence(missingEffort, readJson(lanePath)),
      /clients\.web\.claudeEffort must be one of/u,
    );
    const mismatchedProfile = structuredClone(approved);
    mismatchedProfile.clients.android.claudeEffort = "high";
    assert.throws(
      () => validateDirectInstallBetaExactClientEvidence(mismatchedProfile, readJson(lanePath)),
      /one common host profile: claudeEffort/u,
    );
    writeJson(exactClientEvidencePath, approved);

    assert.throws(
      () => loadDirectInstallBetaLane(root),
      /blocker and candidate evidence status mismatch/u,
    );

    const approvedLane = readJson(lanePath);
    const blocker = approvedLane.readiness.openPublicBetaBlockers.find(
      ({ id }) => id === "exact-client-acceptance",
    );
    blocker.status = "pass";
    blocker.evidenceRef = evidenceRef;
    writeJson(lanePath, approvedLane);
    const loaded = loadDirectInstallBetaLane(root);
    assert.equal(loaded.readiness.openPublicBetaReady, false);
  });
});

test("lane requirements keep backend contract types fail-closed", () => {
  const cases = [
    ["Boolean voice mode", (lane) => { lane.requirements.voiceMode = "beta-tested"; }],
    ["integer minimum age", (lane) => { lane.requirements.minimumAge = "18"; }],
    ["tested surfaces list", (lane) => { lane.requirements.testedSurfaces = "claude-web"; }],
  ];
  for (const [name, mutate] of cases) {
    const lane = clone(canonicalLane);
    mutate(lane);
    assert.throws(() => validateDirectInstallBetaLane(lane), undefined, name);
  }
});

test("verify rejects manifest, approved candidate and index version drift", () => {
  withFixture(({ root, manifestPath }) => {
    prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage: fixtureBuilder(deterministicBytes),
    });
    writeJson(manifestPath, {
      name: "skillpilot-coach",
      version: "1.2.4",
    });
    assert.throws(
      () => verifyClaudeDirectInstallBetaPublication({
        repositoryRoot: root,
        buildPackage: fixtureBuilder(deterministicBytes),
      }),
      /Claude plugin candidate version mismatch/u,
    );
  });
});

test("prepare rejects a dishonest package-builder result", () => {
  withFixture(({ root }) => {
    const builder = ({ outputPath }) => {
      mkdirSync(dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, deterministicBytes);
      return {
        outputPath,
        bytes: deterministicBytes.length + 1,
        sha256: sha256(deterministicBytes),
      };
    };
    assert.throws(
      () => prepareClaudeDirectInstallBetaPublication({
        repositoryRoot: root,
        preparedAt,
        buildPackage: builder,
      }),
      /buildClaudePluginPackage result.bytes mismatch/u,
    );
  });
});

function withPreparedFixture(callback) {
  withFixture(({ root, manifestPath, ...fixture }) => {
    prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage: fixtureBuilder(deterministicBytes),
    });
    callback({
      root,
      ...fixture,
      lane: loadDirectInstallBetaLane(root),
      manifest: readJson(manifestPath),
      index: readJson(resolve(fixture.publicationRoot, "index.json")),
    });
  });
}

async function withPreparedFixtureAsync(callback) {
  const root = mkdtempSync(resolve(tmpdir(), "skillpilot-claude-beta-public-test-"));
  const manifestPath = resolve(root, manifestRelativePath);
  const lanePath = resolve(root, laneRelativePath);
  const publicationRoot = resolve(root, publicationRelativeRoot);
  const buildPackage = fixtureBuilder(deterministicBytes);
  try {
    writeJson(manifestPath, {
      name: "skillpilot-coach",
      version: fixtureVersion,
    });
    const fixtureLane = clone(canonicalLane);
    fixtureLane.candidate = {
      version: fixtureVersion,
      sha256: sha256(deterministicBytes),
    };
    // Synthetic local evidence belongs to this isolated test fixture; it must
    // not inherit readiness or change the checked-in candidate's pending gates.
    for (const entry of fixtureLane.readiness.controlledBetaEvidence) {
      if (entry.kind === "local_validation") {
        entry.status = "pass";
        entry.evidenceRef = `synthetic-fixture-${entry.id}`;
      }
    }
    rebindFixtureLaneEvidenceRefs(fixtureLane);
    writeJson(lanePath, fixtureLane);
    writeJson(
      resolve(root, exactClientEvidenceRelativePath(fixtureVersion)),
      fixtureExactClientEvidence(fixtureLane),
    );
    const privacyNoticePath = resolve(root, privacyNoticeRelativePath);
    mkdirSync(dirname(privacyNoticePath), { recursive: true });
    writeFileSync(privacyNoticePath, canonicalPrivacyNotice);
    writeJson(
      resolve(root, privacyEvidenceRelativePath(fixtureVersion)),
      fixturePrivacyEvidence(fixtureLane),
    );
    prepareClaudeDirectInstallBetaPublication({
      repositoryRoot: root,
      preparedAt,
      buildPackage,
    });
    await callback({ root, publicationRoot, buildPackage });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function withFixture(callback, candidateBytes = deterministicBytes) {
  const root = mkdtempSync(resolve(tmpdir(), "skillpilot-claude-beta-release-test-"));
  const packageRoot = resolve(root, "ai/claude/plugin/skillpilot-coach-v1");
  const manifestPath = resolve(root, manifestRelativePath);
  const lanePath = resolve(root, laneRelativePath);
  const evidenceRelativePath = exactClientEvidenceRelativePath(fixtureVersion);
  const exactClientEvidencePath = resolve(root, evidenceRelativePath);
  const privacyEvidenceRef = privacyEvidenceRelativePath(fixtureVersion);
  const privacyEvidencePath = resolve(root, privacyEvidenceRef);
  const privacyNoticePath = resolve(root, privacyNoticeRelativePath);
  const publicationRoot = resolve(root, publicationRelativeRoot);
  try {
    writeJson(manifestPath, {
      name: "skillpilot-coach",
      version: fixtureVersion,
    });
    const fixtureLane = clone(canonicalLane);
    fixtureLane.candidate = {
      version: fixtureVersion,
      sha256: sha256(candidateBytes),
    };
    // Synthetic local evidence belongs to this isolated test fixture; it must
    // not inherit readiness or change the checked-in candidate's pending gates.
    for (const entry of fixtureLane.readiness.controlledBetaEvidence) {
      if (entry.kind === "local_validation") {
        entry.status = "pass";
        entry.evidenceRef = `synthetic-fixture-${entry.id}`;
      }
    }
    rebindFixtureLaneEvidenceRefs(fixtureLane);
    writeJson(lanePath, fixtureLane);
    writeJson(exactClientEvidencePath, fixtureExactClientEvidence(fixtureLane));
    mkdirSync(dirname(privacyNoticePath), { recursive: true });
    writeFileSync(privacyNoticePath, canonicalPrivacyNotice);
    writeJson(privacyEvidencePath, fixturePrivacyEvidence(fixtureLane));
    callback({
      root,
      packageRoot,
      manifestPath,
      lanePath,
      publicationRoot,
      exactClientEvidencePath,
      exactClientEvidenceRelativePath: evidenceRelativePath,
      privacyEvidencePath,
      privacyEvidenceRelativePath: privacyEvidenceRef,
      privacyNoticePath,
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function withHistoricalPublicationFixture(callback) {
  withFixture((fixture) => {
    const historicalRoot = "ai/claude/plugin/skillpilot-coach-v1/release/history";
    const version = "1.1.5";
    const lane = readJson(resolve(repositoryRoot, historicalRoot, version, "direct-install-beta.json"));
    const baseline = readJson(resolve(repositoryRoot, historicalRoot, version, "contract-baseline.json"));
    for (const path of [historicalRoot, `${publicationRelativeRoot}/skillpilot-coach-v1/${version}`]) {
      mkdirSync(dirname(resolve(fixture.root, path)), { recursive: true });
      cpSync(resolve(repositoryRoot, path), resolve(fixture.root, path), { recursive: true });
    }
    const index = readJson(resolve(repositoryRoot, publicationRelativeRoot, "index.json"));
    const filename = `skillpilot-coach-v1-${version}.plugin`;
    index.plugins[0] = { ...index.plugins[0], version, filename,
      bytes: baseline.archive.bytes, sha256: lane.candidate.sha256, requirements: lane.requirements,
      downloadUrl: `/api/public/claude/plugins/skillpilot-coach-v1/${version}/sha256-${lane.candidate.sha256}/${filename}` };
    writeJson(resolve(fixture.publicationRoot, "index.json"), index);
    callback(fixture);
  });
}

function fixtureBuilder(bytes, calls = []) {
  return ({ root, outputPath }) => {
    calls.push({ root, outputPath });
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, bytes);
    return {
      outputPath,
      bytes: bytes.length,
      sha256: sha256(bytes),
      entries: [],
    };
  };
}

function fixtureExactClientEvidence(lane) {
  const evidence = clone(canonicalExactClientEvidence);
  evidence.id = `direct-install-exact-client-${lane.candidate.version}`;
  evidence.candidate = {
    version: lane.candidate.version,
    sha256: lane.candidate.sha256,
    downloadUrl:
      `https://skillpilot.com${lane.publication.downloadBasePath}/` +
      `${lane.plugin.id}/${lane.candidate.version}/` +
      `sha256-${lane.candidate.sha256}/` +
      `${lane.plugin.id}-${lane.candidate.version}.plugin`,
  };
  return evidence;
}

function fixturePrivacyEvidence(lane) {
  const evidence = clone(canonicalPrivacyEvidence);
  evidence.id = `direct-install-privacy-approval-${lane.candidate.version}`;
  evidence.candidate = {
    version: lane.candidate.version,
    sha256: lane.candidate.sha256,
  };
  evidence.notice.sourceSha256 = sha256(canonicalPrivacyNotice);
  return evidence;
}

function pendingPrivacyEvidence(evidence) {
  const pending = clone(evidence);
  pending.status = "pending";
  for (const check of pending.checks) {
    check.status = "pending";
  }
  pending.approvedBy = null;
  pending.approvedRole = null;
  pending.approvedAt = null;
  return pending;
}

function rebindFixtureLaneEvidenceRefs(lane) {
  const privacyBlocker = lane.readiness.openPublicBetaBlockers.find(
    ({ id }) => id === "privacy-approval",
  );
  if (privacyBlocker.status === "pass") {
    privacyBlocker.evidenceRef = privacyEvidenceRelativePath(
      lane.candidate.version,
    );
  }
}

function exactClientEvidenceRelativePath(version) {
  return `${exactClientEvidenceRelativeRoot}/${version}-exact-client.json`;
}

function privacyEvidenceRelativePath(version) {
  return `${privacyEvidenceRelativeRoot}/${version}-privacy-approval.json`;
}

function listFixtureFiles(root) {
  const files = [];
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) {
        visit(path);
      } else {
        files.push(relative(root, path));
      }
    }
  };
  visit(root);
  return files.sort();
}

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function clone(value) {
  return structuredClone(value);
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}
