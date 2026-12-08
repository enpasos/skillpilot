import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  cpSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  calculatePluginCandidateContractSha256,
  verifyClaudePluginV1Release,
} from "./check_claude_plugin_v1_release.mjs";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pluginPath = "ai/claude/plugin/skillpilot-coach-v1";
const releasePath = `${pluginPath}/release`;
const connectorBaselinePath = "ai/claude/connector-v1/release/contract-baseline.json";

test("checked-in public plugin lane is SUBMITTED with the Product Owner's approved submission record", () => {
  const result = verifyClaudePluginV1Release({ repositoryRoot });
  const gates = readJson(repositoryRoot, `${releasePath}/release-gates.json`);
  const pendingGateCount = gates.gates.filter(({ status }) => status !== "pass").length;

  assert.deepEqual(result.errors, []);
  assert.equal(result.lifecycleState, "SUBMITTED");
  assert.equal(result.requiredGateCount, 14);
  assert.equal(result.requiredPendingCount, pendingGateCount);
  assert.equal(result.blockers.length, pendingGateCount);
  // Every gate passed on 7 December 2026 for production commit 87a634291b8e. Production moved
  // to 4ea5e2ce2b6d that evening (tool descriptions, pull request #421): the four security
  // records, the web run and the hosted contract were recorded anew for it, and he approved
  // them on 8 December 2026. That morning he submitted the plugin bundle 1.2.2 in Anthropic's
  // developer portal from the public Marketplace repository and approved the submission
  // record: the candidate is frozen for the submission (submissionReady, baseline, release
  // line), and the lane is SUBMITTED.
  assert.equal(pendingGateCount, 0);
  assert.equal(gates.submissionReady, true);
  assert.equal(result.pluginVersion, "1.2.2");

  const lifecycle = readJson(repositoryRoot, `${releasePath}/lifecycle.json`);
  assert.equal(lifecycle.releaseLine.status, "frozen_for_submission");
  assert.deepEqual(lifecycle.externalStateEvidence, {
    submissionEvidenceId: "anthropic-plugin-submission-receipt",
    publicationEvidenceId: null,
  });
  // He decided at the submission that passing versions are published automatically.
  assert.ok(lifecycle.productOwnerReleaseDecisions.some((decision) =>
    decision.approvedAt === "2026-12-08"
      && decision.approvedBy === "product-owner"
      && /Auto-publish passing versions/u.test(decision.scope)));

  const baseline = readJson(repositoryRoot, `${releasePath}/contract-baseline.json`);
  assert.equal(baseline.state, "FROZEN_FOR_SUBMISSION");
  assert.equal(baseline.pluginVersion, "1.2.2");
  assert.ok(baseline.archive.entries.some(({ packagePath, sha256 }) =>
    packagePath === ".claude-plugin/icon.png"
      && sha256 === "3d46b8a80ef081878bb28bce7915b4d1308a45e75f8771dedcf23aeb2f277052"));
  assert.equal(baseline.remoteContract.tools.length, 14);
  assert.deepEqual(baseline.remoteContract.optionalCompletionTools, [
    "confirm_skillpilot_completion_contract",
    "choose_skillpilot_completion_route",
  ]);
  assert.ok(baseline.remoteContract.tools.includes("resume_skillpilot_learning_plan"));
  assert.ok(baseline.remoteContract.tools.includes("switch_skillpilot_learning_plan_subject"));

  assert.equal(gates.connectorDirectoryDependency, "none");
  assert.equal(
    gates.gates.some(({ id }) => /(?:team|enterprise|directory|permanent-slug)/iu.test(id)),
    false,
  );

  const attemptedSubmission = verifyClaudePluginV1Release({
    repositoryRoot,
    expectedState: "READY_FOR_SUBMISSION",
  });
  assert.match(
    attemptedSubmission.errors.join("\n"),
    /Expected plugin lifecycle READY_FOR_SUBMISSION, found SUBMITTED/u,
  );
});

test("the published 1.2.1 release dossier remains immutable beside the local 1.2.2 candidate", (t) => {
  const fixture = createFixture(t);
  const historicalPath = resolve(fixture, releasePath, "history/1.2.1/evidence-manifest.json");
  writeFileSync(historicalPath, `${readFileSync(historicalPath, "utf8")}\n`);
  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(result.errors.join("\n"), /Historical plugin release file changed: 1\.2\.1\/evidence-manifest\.json/u);
});

test("the published 1.2.0 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const historicalPath = resolve(fixture, releasePath, "history/1.2.0/evidence-manifest.json");
  writeFileSync(historicalPath, `${readFileSync(historicalPath, "utf8")}\n`);
  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(result.errors.join("\n"), /Historical plugin release file changed: 1\.2\.0\/evidence-manifest\.json/u);
});

test("the published 1.1.16 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const historicalPath = resolve(fixture, releasePath, "history/1.1.16/marketplace-publication.json");
  writeFileSync(historicalPath, `${readFileSync(historicalPath, "utf8")}\n`);
  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(result.errors.join("\n"), /Historical plugin release file changed: 1\.1\.16\/marketplace-publication\.json/u);
});

test("the published 1.1.15 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const historicalPath = resolve(fixture, releasePath, "history/1.1.15/marketplace-publication.json");
  writeFileSync(historicalPath, `${readFileSync(historicalPath, "utf8")}\n`);
  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(result.errors.join("\n"), /Historical plugin release file changed: 1\.1\.15\/marketplace-publication\.json/u);
});

test("the published 1.1.14 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const historicalPath = resolve(fixture, releasePath, "history/1.1.14/marketplace-publication.json");
  writeFileSync(historicalPath, `${readFileSync(historicalPath, "utf8")}\n`);
  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(result.errors.join("\n"), /Historical plugin release file changed: 1\.1\.14\/marketplace-publication\.json/u);
});

test("the web test was run anew with 1.2.2 on the build with the shortened tool descriptions", () => {
  // A record stays valid until a change touches what it proves. The run made with the
  // cutover candidate 1.2.0 carried over unchanged to 1.2.1, as the published 1.2.1 dossier
  // keeps it. The Product Owner decided on 5 December 2026 that the coach web test covers all
  // tools and both MCP Apps; run 2026-12-07T05-48-09.310Z did so with the candidate 1.2.2 on
  // build 2a7e49df824d, and he approved it on 7 December 2026. Pull request #421 then changed
  // the tool descriptions the coach reads, and he had the test run anew on that build: run
  // 2026-12-07T22-24-44.457Z on production commit 4ea5e2ce2b6d. He approved it on
  // 8 December 2026, with the four security records for that commit.
  const evidence = readJson(repositoryRoot, `${releasePath}/evidence-manifest.json`);
  const baseline = readJson(repositoryRoot, `${releasePath}/contract-baseline.json`);
  const gates = readJson(repositoryRoot, `${releasePath}/release-gates.json`);
  const madeWith = readJson(repositoryRoot, `${releasePath}/history/1.2.0/contract-baseline.json`);
  const recorded = evidenceEntry(
    readJson(repositoryRoot, `${releasePath}/history/1.2.0/evidence-manifest.json`),
    "automated-coach-web-ui-e2e-final-candidate",
  );
  const carried = evidenceEntry(
    readJson(repositoryRoot, `${releasePath}/history/1.2.1/evidence-manifest.json`),
    "automated-coach-web-ui-e2e-final-candidate",
  );
  assert.deepEqual(carried, recorded);
  assert.equal(recorded.candidateContractSha256, madeWith.candidateContractSha256);
  const web = evidenceEntry(evidence, "automated-coach-web-ui-e2e-final-candidate");
  assert.match(
    web.externalEvidenceId,
    /^local-report:tmp\/claude-coach-web-e2e\/runs\/2026-12-07T22-24-44\.457Z\/report\.json /u,
  );
  assert.match(web.externalEvidenceId, /9 of 9 scenarios, all 15 connector tools and both MCP Apps/u);
  assert.match(web.externalEvidenceId, /harness commit 4ea5e2ce2b6ddec72fca1ff36c91c970a18da81f with a clean working tree/u);
  assert.match(web.externalEvidenceId, /production build 4ea5e2ce2b6d-2026-12-07T22:15:04\.200Z throughout/u);
  assert.notEqual(web.sha256, recorded.sha256);
  // The hosted contract over all tools and both MCP Apps comes from the same run as the web
  // gate (Product Owner, 5 December 2026, item 4).
  const hosted = evidenceEntry(evidence, "remote-mcp-contract-final-plugin-candidate");
  assert.equal(hosted.sha256, web.sha256);
  assert.match(hosted.externalEvidenceId, /^local-report:tmp\/claude-coach-web-e2e\/runs\/2026-12-07T22-24-44\.457Z\/report\.json /u);
  assert.match(hosted.externalEvidenceId, /production build 4ea5e2ce2b6d-2026-12-07T22:15:04\.200Z throughout/u);
  const approval = evidenceEntry(evidence, "privacy-legal-support-final-plugin-candidate");
  assert.match(approval.externalEvidenceId, /^local-report:tmp\/claude-1\.2\.2\/connector-evidence\//u);
  const realClient = evidenceEntry(evidence, "paid-web-chat-real-client-final-candidate");
  assert.match(realClient.externalEvidenceId, /installed from the personal Marketplace/u);
  assert.match(realClient.externalEvidenceId, /displays v1\.2\.2/u);
  // Approved for the exact candidate 1.2.2 and untouched by the new production commit: privacy,
  // legal notice and support, the listing content, the four package checks with the review of
  // the public source, the installation in web chat and the submitter access.
  const packageEvidence = new Set([
    "plugin-package-structural-final-candidate",
    "anthropic-plugin-cli-validation-final-candidate",
    "reproducible-plugin-archive-final-candidate",
    "public-github-source-final-plugin-candidate",
    "anthropic-developer-portal-submitter-access-final-candidate",
    "anthropic-plugin-submission-metadata-final-candidate",
    realClient.id,
  ]);
  const approved = new Set([...packageEvidence, approval.id]);
  // Approved on 8 December 2026 for the commit production runs: the web run with the hosted
  // contract, and the four security records (named backend tests in the green CI of that
  // commit with the observations on production, the web run on the same build). A deployment
  // before the submission needs new records and the Product Owner's word again.
  const securityEvidence = new Set([
    "first-party-session-final-plugin-candidate",
    "oauth-session-separation-final-plugin-candidate",
    "permanent-id-nondisclosure-final-plugin-candidate",
    "negative-replay-origin-redaction-final-plugin-candidate",
  ]);
  const approvedAnew = new Set([...securityEvidence, web.id, hosted.id]);
  for (const entry of evidence.entries) {
    if (approvedAnew.has(entry.id)) {
      assert.equal(entry.status, "approved", entry.id);
      assert.equal(entry.approvedBy, "product-owner", entry.id);
      assert.equal(entry.approvedAt, "2026-12-08", entry.id);
      assert.equal(entry.candidateContractSha256, baseline.candidateContractSha256, entry.id);
      assert.equal(entry.candidateRevision, baseline.baseRevision, entry.id);
      assert.match(entry.sha256 ?? "", /^[0-9a-f]{64}$/u, entry.id);
      assert.ok(entry.externalEvidenceId.length <= 500, entry.id);
      if (securityEvidence.has(entry.id)) {
        assert.match(
          entry.externalEvidenceId ?? "",
          /^local-report:tmp\/claude-1\.2\.2\/connector-evidence\/security-[a-z0-9-]+-4ea5e2ce2b6d\.log \(kept outside the repository; production commit 4ea5e2ce2b6d, CI run 47929736243 green: \d+ backend tests/u,
          entry.id,
        );
        assert.match(entry.externalEvidenceId, /web run 2026-12-07T22-24-44\.457Z on the same build/u, entry.id);
      }
      continue;
    }
    if (entry.id === "anthropic-plugin-submission-receipt") {
      // The submission of 8 December 2026: his own action in the portal, shown in the
      // session and approved by him. The portal issues no receipt and showed no identifier.
      assert.equal(entry.kind, "external-lifecycle-record");
      assert.deepEqual(entry.lifecycleStates, ["SUBMITTED"]);
      assert.equal(entry.status, "approved");
      assert.equal(entry.approvedBy, "product-owner");
      assert.equal(entry.approvedAt, "2026-12-08");
      assert.equal(entry.candidateContractSha256, baseline.candidateContractSha256);
      assert.equal(entry.candidateRevision, baseline.baseRevision);
      assert.match(entry.sha256 ?? "", /^[0-9a-f]{64}$/u);
      assert.ok(entry.externalEvidenceId.length <= 500);
      assert.match(
        entry.externalEvidenceId,
        /^local-report:tmp\/claude-1\.2\.2\/connector-evidence\/portal-submissions-2026-12-08\.log, section 2 /u,
      );
      assert.match(entry.externalEvidenceId, /enpasos\/skillpilot-claude-marketplace, path plugins\/skillpilot-coach, main @ b673334/u);
      assert.match(entry.description, /The portal issues no receipt and showed no identifier/u);
      continue;
    }
    if (!approved.has(entry.id)) {
      // The publication record is still empty.
      assert.equal(entry.id, "anthropic-plugin-publication-record");
      assert.equal(entry.status, "reference_required", entry.id);
      assert.equal(entry.approvedBy, null, entry.id);
      assert.equal(entry.approvedAt, null, entry.id);
      continue;
    }
    assert.equal(entry.status, "approved", entry.id);
    assert.equal(entry.approvedBy, "product-owner", entry.id);
    assert.equal(entry.approvedAt, "2026-12-07", entry.id);
    assert.equal(entry.candidateContractSha256, baseline.candidateContractSha256, entry.id);
    assert.equal(entry.candidateRevision, baseline.baseRevision, entry.id);
    assert.match(entry.sha256 ?? "", /^[0-9a-f]{64}$/u, entry.id);
    assert.ok((entry.externalEvidenceId ?? "").length <= 500, entry.id);
    if (packageEvidence.has(entry.id)) {
      assert.match(entry.externalEvidenceId ?? "", /^local-report:tmp\/claude-1\.2\.2\/package-evidence\//u, entry.id);
    }
  }
  // Passed on the Product Owner's word of 8 December 2026: every gate, the six these records
  // carry included.
  assert.deepEqual(
    gates.gates.filter(({ status }) => status !== "pass").map(({ id, status }) => `${id}:${status}`),
    [],
  );
});

test("the published 1.2.1 dossier keeps its three recorded package checks", () => {
  // The package checks of 1.2.1 were recorded for its exact candidate and wait for the
  // Product Owner's approval; the archived dossier keeps them as they were.
  const evidence = readJson(repositoryRoot, `${releasePath}/history/1.2.1/evidence-manifest.json`);
  const baseline = readJson(repositoryRoot, `${releasePath}/history/1.2.1/contract-baseline.json`);
  const recordedPackageChecks = new Set([
    "plugin-package-structural-final-candidate",
    "anthropic-plugin-cli-validation-final-candidate",
    "reproducible-plugin-archive-final-candidate",
  ]);
  for (const entry of evidence.entries) {
    if (entry.id === "automated-coach-web-ui-e2e-final-candidate") continue;
    if (recordedPackageChecks.has(entry.id)) {
      assert.equal(entry.status, "recorded", entry.id);
      assert.equal(entry.candidateContractSha256, baseline.candidateContractSha256, entry.id);
      assert.equal(entry.candidateRevision, baseline.baseRevision, entry.id);
      assert.equal(entry.approvedAt, null, entry.id);
    } else {
      assert.equal(entry.status, "reference_required", entry.id);
    }
    assert.equal(entry.approvedBy, null, entry.id);
  }
});

test("the web test made with 1.1.15 carried over to 1.1.16 and was run anew with the cutover candidate 1.2.0", () => {
  // A record stays valid until a change touches what it proves. The cutover changed the
  // endpoint, the plugin's name and the connection, so the gate was open again (Product
  // Owner, 4 December 2026) until the run of that evening passed with 1.2.0.
  const evidence = readJson(repositoryRoot, `${releasePath}/history/1.2.0/evidence-manifest.json`);
  const baseline = readJson(repositoryRoot, `${releasePath}/history/1.2.0/contract-baseline.json`);
  const gates = readJson(repositoryRoot, `${releasePath}/history/1.2.0/release-gates.json`);
  const carried = evidenceEntry(
    readJson(repositoryRoot, `${releasePath}/history/1.1.16/evidence-manifest.json`),
    "automated-coach-web-ui-e2e-final-candidate",
  );
  const made = readJson(repositoryRoot, `${releasePath}/history/1.1.15/contract-baseline.json`);
  const carriedTo = readJson(repositoryRoot, `${releasePath}/history/1.1.16/contract-baseline.json`);
  assert.equal(carried.status, "approved");
  assert.equal(carried.candidateContractSha256, made.candidateContractSha256);
  assert.equal(carried.candidateRevision, made.baseRevision);
  assert.notEqual(carried.candidateContractSha256, carriedTo.candidateContractSha256);

  const web = evidenceEntry(evidence, "automated-coach-web-ui-e2e-final-candidate");
  assert.equal(web.status, "approved");
  assert.equal(web.candidateContractSha256, baseline.candidateContractSha256);
  assert.equal(web.candidateRevision, baseline.baseRevision);
  assert.notEqual(web.candidateContractSha256, carried.candidateContractSha256);
  assert.match(
    web.externalEvidenceId,
    /^local-report:tmp\/claude-coach-web-e2e\/runs\/2026-12-04T19-22-53\.418Z\/report\.json /u,
  );
  assert.match(web.externalEvidenceId, /production build 086884aed186-2026-12-04T13:58:10\.270Z throughout/u);
  assert.notEqual(web.sha256, carried.sha256);
  assert.equal(web.approvedBy, "product-owner");
  assert.equal(web.approvedAt, "2026-12-04");
  assert.equal(
    gates.gates.find(({ id }) => id === "automated-coach-web-ui-e2e").status,
    "pass",
  );
  for (const id of [
    "plugin-package-structural-final-candidate",
    "anthropic-plugin-cli-validation-final-candidate",
    "reproducible-plugin-archive-final-candidate",
    "public-github-source-final-plugin-candidate",
  ]) {
    const entry = evidenceEntry(evidence, id);
    assert.equal(entry.status, "reference_required");
    assert.equal(entry.candidateContractSha256, baseline.candidateContractSha256);
  }
});

test("the published 1.1.12 release dossier remains immutable beside the new candidate", (t) => {
  const fixture = createFixture(t);
  const historicalPath = resolve(fixture, releasePath, "history/1.1.12/marketplace-publication.json");
  writeFileSync(historicalPath, `${readFileSync(historicalPath, "utf8")}\n`);
  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(result.errors.join("\n"), /1\.1\.12\/marketplace-publication\.json/u);
});

test("the complete 1.0.0 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const historicalBaselinePath = resolve(
    fixture,
    releasePath,
    "history/1.0.0/contract-baseline.json",
  );
  writeFileSync(
    historicalBaselinePath,
    `${readFileSync(historicalBaselinePath, "utf8")}\n`,
    "utf8",
  );

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /Historical plugin release file changed: 1\.0\.0\/contract-baseline\.json/u,
  );
});

test("the published 1.1.10 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const path = resolve(fixture, releasePath, "history/1.1.10/marketplace-publication.json");
  writeFileSync(path, `${readFileSync(path, "utf8")}\n`, "utf8");
  assert.match(verifyClaudePluginV1Release({ repositoryRoot: fixture }).errors.join("\n"),
    /Historical plugin release file changed: 1\.1\.10\/marketplace-publication\.json/u);
});

test("the published 1.1.2 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const path = resolve(fixture, releasePath, "history/1.1.2/marketplace-publication.json");
  writeFileSync(path, `${readFileSync(path, "utf8")}\n`, "utf8");
  assert.match(verifyClaudePluginV1Release({ repositoryRoot: fixture }).errors.join("\n"),
    /Historical plugin release file changed: 1\.1\.2\/marketplace-publication\.json/u);
});

test("the published 1.1.3 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const path = resolve(fixture, releasePath, "history/1.1.3/marketplace-publication.json");
  writeFileSync(path, `${readFileSync(path, "utf8")}\n`, "utf8");
  assert.match(verifyClaudePluginV1Release({ repositoryRoot: fixture }).errors.join("\n"),
    /Historical plugin release file changed: 1\.1\.3\/marketplace-publication\.json/u);
});

test("the published 1.1.5 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const path = resolve(fixture, releasePath, "history/1.1.5/marketplace-publication.json");
  writeFileSync(path, `${readFileSync(path, "utf8")}\n`, "utf8");
  assert.match(verifyClaudePluginV1Release({ repositoryRoot: fixture }).errors.join("\n"),
    /Historical plugin release file changed: 1\.1\.5\/marketplace-publication\.json/u);
});

test("the published 1.1.8 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const path = resolve(fixture, releasePath, "history/1.1.8/marketplace-publication.json");
  writeFileSync(path, `${readFileSync(path, "utf8")}\n`, "utf8");
  assert.match(verifyClaudePluginV1Release({ repositoryRoot: fixture }).errors.join("\n"),
    /Historical plugin release file changed: 1\.1\.8\/marketplace-publication\.json/u);
});

test("the published 1.1.4 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const path = resolve(fixture, releasePath, "history/1.1.4/marketplace-publication.json");
  writeFileSync(path, `${readFileSync(path, "utf8")}\n`, "utf8");
  assert.match(verifyClaudePluginV1Release({ repositoryRoot: fixture }).errors.join("\n"),
    /Historical plugin release file changed: 1\.1\.4\/marketplace-publication\.json/u);
});

test("the retired 1.0.4 publication metadata remains immutable history", (t) => {
  const fixture = createFixture(t);
  const historicalMarketplacePath = resolve(
    fixture,
    releasePath,
    "history/1.0.4/marketplace-publication.json",
  );
  writeFileSync(
    historicalMarketplacePath,
    `${readFileSync(historicalMarketplacePath, "utf8")}\n`,
    "utf8",
  );

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /Historical plugin release file changed: 1\.0\.4\/marketplace-publication\.json/u,
  );
});

test("the 1.1.0 replacement dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const historicalPath = resolve(fixture, releasePath, "history/1.1.0/direct-install-beta.json");
  writeFileSync(historicalPath, `${readFileSync(historicalPath, "utf8")}\n`, "utf8");

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /Historical plugin release file changed: 1\.1\.0\/direct-install-beta\.json/u,
  );
});

test("the published 1.1.1 release dossier remains immutable history", (t) => {
  const fixture = createFixture(t);
  const historicalPath = resolve(fixture, releasePath, "history/1.1.1/marketplace-publication.json");
  writeFileSync(historicalPath, `${readFileSync(historicalPath, "utf8")}\n`, "utf8");

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /Historical plugin release file changed: 1\.1\.1\/marketplace-publication\.json/u,
  );
});

test("the retired thirteen-tool gate name cannot return", (t) => {
  const fixture = createFixture(t);
  const gates = readJson(fixture, `${releasePath}/release-gates.json`);
  const gate = gates.gates.find(
    ({ id }) => id === "remote-mcp-contract-fourteen-tools-two-apps",
  );
  assert.ok(gate);
  gate.id = "remote-mcp-contract-thirteen-tools-two-apps";
  writeJson(fixture, `${releasePath}/release-gates.json`, gates);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /independent public-plugin gate set exactly/u,
  );
});

test("READY_FOR_SUBMISSION is independent of Directory gates and needs approved current evidence", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "READY_FOR_SUBMISSION");

  const result = verifyClaudePluginV1Release({
    repositoryRoot: fixture,
    expectedState: "READY_FOR_SUBMISSION",
  });

  assert.deepEqual(result.errors, []);
  assert.equal(result.requiredPendingCount, 0);
  assert.deepEqual(result.blockers, []);
});

test("pre-submission states reject premature external lifecycle evidence", (t) => {
  for (const state of ["PRE_SUBMISSION", "READY_FOR_SUBMISSION"]) {
    const fixture = createFixture(t);
    if (state === "READY_FOR_SUBMISSION") promoteAllPluginGates(fixture, state);
    const lifecycle = readJson(fixture, `${releasePath}/lifecycle.json`);
    lifecycle.externalStateEvidence.submissionEvidenceId =
      "anthropic-plugin-submission-receipt";
    writeJson(fixture, `${releasePath}/lifecycle.json`, lifecycle);

    const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });
    assert.match(
      result.errors.join("\n"),
      new RegExp(`${state} must not record submission or publication evidence`, "u"),
    );
  }
});

test("Directory and Team or Enterprise gates cannot enter plugin readiness", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "READY_FOR_SUBMISSION");
  const gates = readJson(fixture, `${releasePath}/release-gates.json`);
  gates.gates.push({
    id: "team-enterprise-directory-access",
    owner: "Product Owner",
    required: true,
    status: "pass",
    evidence: [],
  });
  writeJson(fixture, `${releasePath}/release-gates.json`, gates);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(result.errors.join("\n"), /independent public-plugin gate set exactly/u);
  assert.match(result.errors.join("\n"), /Team, Enterprise, Directory or permanent-slug/u);
});

test("a passed package gate rejects evidence for another plugin candidate digest", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "READY_FOR_SUBMISSION");
  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  evidenceEntry(evidence, "plugin-package-structural-final-candidate").candidateContractSha256 =
    "0".repeat(64);
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(result.errors.join("\n"), /must bind to the current plugin candidate digest/u);
  assert.match(result.errors.join("\n"), /not backed by approved current-candidate evidence/u);
});

test("a passed package gate rejects evidence for another 40-character candidate revision", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "READY_FOR_SUBMISSION");
  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  evidenceEntry(evidence, "reproducible-plugin-archive-final-candidate").candidateRevision =
    "f".repeat(40);
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /must bind to the current plugin candidate revision/u,
  );
  assert.match(
    result.errors.join("\n"),
    /not backed by approved current-candidate evidence/u,
  );
});

test("the evidence manifest rejects another 40-character candidate revision", (t) => {
  const fixture = createFixture(t);
  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  evidence.candidateRevision = "f".repeat(40);
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /evidence manifest must bind to the checked-in plugin candidate revision/u,
  );
});

test("recorded package-check evidence rejects another 40-character candidate revision", (t) => {
  const fixture = createFixture(t);
  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  const entry = evidenceEntry(evidence, "anthropic-plugin-cli-validation-final-candidate");
  entry.status = "recorded";
  entry.candidateRevision = "f".repeat(40);
  entry.externalEvidenceId = `test-evidence:${entry.id}`;
  entry.sha256 = createHash("sha256").update(entry.id).digest("hex");
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /must bind to the current plugin candidate revision/u,
  );
});

for (const [gateId, evidenceId, expected] of [
  [
    "public-github-source-sanitization",
    "public-github-source-final-plugin-candidate",
    "approved current-candidate evidence",
  ],
  [
    "anthropic-developer-portal-submitter-access",
    "anthropic-developer-portal-submitter-access-final-candidate",
    "approved evidence that names its candidate",
  ],
  [
    "automated-coach-web-ui-e2e",
    "automated-coach-web-ui-e2e-final-candidate",
    "approved evidence that names its candidate",
  ],
]) {
  test(`READY_FOR_SUBMISSION rejects missing approved ${gateId} evidence`, (t) => {
    const fixture = createFixture(t);
    promoteAllPluginGates(fixture, "READY_FOR_SUBMISSION");
    const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
    const entry = evidence.entries.find(({ id }) => id === evidenceId);
    assert.ok(entry, `Missing evidence fixture ${evidenceId}`);
    entry.status = "reference_required";
    entry.candidateRevision = null;
    entry.externalEvidenceId = null;
    entry.sha256 = null;
    entry.approvedBy = null;
    entry.approvedAt = null;
    writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

    const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

    assert.match(
      result.errors.join("\n"),
      new RegExp(`Passed gate ${gateId} is not backed by ${expected}`, "u"),
    );
  });
}

test("submission-prerequisite gates require their dedicated evidence kinds", (t) => {
  const fixture = createFixture(t);
  const gates = readJson(fixture, `${releasePath}/release-gates.json`);
  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  const webGate = gates.gates.find(({ id }) => id === "automated-coach-web-ui-e2e");
  const webEvidence = evidence.entries.find(
    ({ id }) => id === "automated-coach-web-ui-e2e-final-candidate",
  );
  const sourceGate = gates.gates.find(({ id }) => id === "public-github-source-sanitization");
  const sourceEvidence = evidence.entries.find(
    ({ id }) => id === "public-github-source-final-plugin-candidate",
  );
  assert.ok(webGate);
  assert.ok(webEvidence);
  assert.ok(sourceGate);
  assert.ok(sourceEvidence);
  webGate.evidence = ["public-github-source-final-plugin-candidate"];
  webEvidence.kind = "approval-record";
  sourceGate.evidence = ["anthropic-developer-portal-submitter-access-final-candidate"];
  sourceEvidence.kind = "approval-record";
  writeJson(fixture, `${releasePath}/release-gates.json`, gates);
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /automated-coach-web-ui-e2e must use its dedicated evidence record/u,
  );
  assert.match(
    result.errors.join("\n"),
    /must have kind automated-web-ui-acceptance-record/u,
  );
  assert.match(
    result.errors.join("\n"),
    /public-github-source-sanitization must use its dedicated evidence record/u,
  );
  assert.match(
    result.errors.join("\n"),
    /must have kind public-source-security-review/u,
  );
});

test("a service test made with an earlier candidate still passes its gate", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "READY_FOR_SUBMISSION");
  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  for (const id of [
    "automated-coach-web-ui-e2e-final-candidate",
    "first-party-session-final-plugin-candidate",
    "privacy-legal-support-final-plugin-candidate",
  ]) {
    const entry = evidenceEntry(evidence, id);
    entry.candidateContractSha256 = "a".repeat(64);
    entry.candidateRevision = "b".repeat(40);
  }
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const result = verifyClaudePluginV1Release({
    repositoryRoot: fixture,
    expectedState: "READY_FOR_SUBMISSION",
  });

  assert.deepEqual(result.errors, []);
});

test("a web run made with the plugin's earlier name does not pass the reopened gate", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "READY_FOR_SUBMISSION");
  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  // The record of 28 November 2026 as the archived 1.1.16 dossier keeps it: approved, and made
  // with the candidate of the earlier name at the earlier endpoint.
  const archived = evidenceEntry(
    readJson(fixture, `${releasePath}/history/1.1.16/evidence-manifest.json`),
    "automated-coach-web-ui-e2e-final-candidate",
  );
  assert.equal(archived.status, "approved");
  const index = evidence.entries.findIndex(({ id }) => id === archived.id);
  assert.notEqual(index, -1);
  evidence.entries[index] = archived;
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const result = verifyClaudePluginV1Release({
    repositoryRoot: fixture,
    expectedState: "READY_FOR_SUBMISSION",
  });

  assert.match(
    result.errors.join("\n"),
    /automated-coach-web-ui-e2e-final-candidate was made with a plugin of another name and does not carry over across the cutover/u,
  );
});

test("a dossier's candidate digest is reproduced with the archive name of its own baseline", () => {
  for (const [path, archiveName] of [
    [`${releasePath}/history/1.1.16/contract-baseline.json`, "skillpilot-coach-v1.plugin"],
    [`${releasePath}/history/1.2.0/contract-baseline.json`, "skillpilot-coach.plugin"],
    [`${releasePath}/history/1.2.1/contract-baseline.json`, "skillpilot-coach.plugin"],
    [`${releasePath}/contract-baseline.json`, "skillpilot-coach.plugin"],
  ]) {
    const baseline = readJson(repositoryRoot, path);
    assert.equal(baseline.archive.name, archiveName);
    const reproduce = (name) => calculatePluginCandidateContractSha256({
      baseRevision: baseline.baseRevision,
      files: baseline.files,
      archiveSha256: baseline.archive.sha256,
      remoteContract: baseline.remoteContract,
      ...(name === undefined ? {} : { archiveName: name }),
    });
    assert.equal(reproduce(baseline.archive.name), baseline.candidateContractSha256, path);
    assert.notEqual(reproduce("another-name.plugin"), baseline.candidateContractSha256, path);
  }
  // Without a name the function reproduces the current dossier and no dossier of the earlier name.
  const current = readJson(repositoryRoot, `${releasePath}/contract-baseline.json`);
  assert.equal(calculatePluginCandidateContractSha256({
    baseRevision: current.baseRevision,
    files: current.files,
    archiveSha256: current.archive.sha256,
    remoteContract: current.remoteContract,
  }), current.candidateContractSha256);
});

test("a record that carries over must still name the candidate it was made with", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "READY_FOR_SUBMISSION");
  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  const entry = evidenceEntry(evidence, "automated-coach-web-ui-e2e-final-candidate");
  entry.candidateRevision = null;
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /must name the plugin candidate revision it was made with/u,
  );
  assert.match(
    result.errors.join("\n"),
    /automated-coach-web-ui-e2e is not backed by approved evidence that names its candidate/u,
  );
});

test("Android chat stays deferred and cannot be claimed without its own acceptance", (t) => {
  const fixture = createFixture(t);
  const lifecycle = readJson(fixture, `${releasePath}/lifecycle.json`);
  lifecycle.supportedSurfaces.push("claude_pro_android_chat");
  lifecycle.deferredSurfaces = [];
  writeJson(fixture, `${releasePath}/lifecycle.json`, lifecycle);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(result.errors.join("\n"), /scope the candidate to eligible paid Claude Web chat/u);
  assert.match(result.errors.join("\n"), /Claude Pro Android chat as deferred/u);
});

test("the release decision of 28 November 2026 cannot be dropped", (t) => {
  const fixture = createFixture(t);
  const lifecycle = readJson(fixture, `${releasePath}/lifecycle.json`);
  delete lifecycle.productOwnerReleaseDecisions;
  writeJson(fixture, `${releasePath}/lifecycle.json`, lifecycle);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /2026-11-28 Product Owner decision that service tests and approvals carry over/u,
  );
});

test("SUBMITTED requires an approved developer-portal receipt for the frozen candidate", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "SUBMITTED");

  const withoutReceipt = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(withoutReceipt.errors.join("\n"), /SUBMITTED requires submissionEvidenceId/u);

  approveLifecycleEvidence(
    fixture,
    "submissionEvidenceId",
    "anthropic-plugin-submission-receipt",
  );

  const lifecycle = readJson(fixture, `${releasePath}/lifecycle.json`);
  lifecycle.externalStateEvidence.publicationEvidenceId =
    "anthropic-plugin-publication-record";
  writeJson(fixture, `${releasePath}/lifecycle.json`, lifecycle);
  const prematurePublication = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(
    prematurePublication.errors.join("\n"),
    /SUBMITTED must not record publication evidence before publication occurs/u,
  );
  lifecycle.externalStateEvidence.publicationEvidenceId = null;
  writeJson(fixture, `${releasePath}/lifecycle.json`, lifecycle);

  const withReceipt = verifyClaudePluginV1Release({
    repositoryRoot: fixture,
    expectedState: "SUBMITTED",
  });
  assert.deepEqual(withReceipt.errors, []);

  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  const receipt = evidence.entries.find(
    ({ id }) => id === "anthropic-plugin-submission-receipt",
  );
  assert.ok(receipt);

  receipt.kind = "approval-record";
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);
  const wrongKind = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(
    wrongKind.errors.join("\n"),
    /submissionEvidenceId plugin evidence must have kind external-lifecycle-record/u,
  );
  receipt.kind = "external-lifecycle-record";

  const alternateReceipt = {
    ...receipt,
    id: "alternate-submission-receipt",
    externalEvidenceId: "test-evidence:alternate-submission-receipt",
  };
  evidence.entries.push(alternateReceipt);
  lifecycle.externalStateEvidence.submissionEvidenceId = alternateReceipt.id;
  writeJson(fixture, `${releasePath}/lifecycle.json`, lifecycle);
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);
  const wrongId = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(
    wrongId.errors.join("\n"),
    /SUBMITTED requires submissionEvidenceId to use anthropic-plugin-submission-receipt/u,
  );
  lifecycle.externalStateEvidence.submissionEvidenceId = receipt.id;
  evidence.entries.pop();

  receipt.candidateRevision = "f".repeat(40);
  writeJson(fixture, `${releasePath}/lifecycle.json`, lifecycle);
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const wrongRevision = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(
    wrongRevision.errors.join("\n"),
    /submissionEvidenceId plugin evidence targets a different candidate revision/u,
  );
});

test("PUBLISHED requires approved submission and publication evidence for one frozen candidate", (t) => {
  const fixture = createFixture(t);
  promoteAllPluginGates(fixture, "PUBLISHED");
  approveLifecycleEvidence(
    fixture,
    "submissionEvidenceId",
    "anthropic-plugin-submission-receipt",
  );

  const withoutPublication = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(withoutPublication.errors.join("\n"), /PUBLISHED requires publicationEvidenceId/u);

  approveLifecycleEvidence(
    fixture,
    "publicationEvidenceId",
    "anthropic-plugin-publication-record",
  );

  const evidence = readJson(fixture, `${releasePath}/evidence-manifest.json`);
  const publication = evidenceEntry(evidence, "anthropic-plugin-publication-record");
  publication.kind = "approval-record";
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);

  const wrongKind = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(
    wrongKind.errors.join("\n"),
    /publicationEvidenceId plugin evidence must have kind external-lifecycle-record/u,
  );

  publication.candidateRevision = "f".repeat(40);
  publication.kind = "external-lifecycle-record";
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);
  const earlierCandidate = verifyClaudePluginV1Release({ repositoryRoot: fixture });
  assert.match(
    earlierCandidate.errors.join("\n"),
    /publicationEvidenceId plugin evidence targets a different candidate revision/u,
  );

  publication.candidateRevision = readJson(
    fixture,
    `${releasePath}/contract-baseline.json`,
  ).baseRevision;
  writeJson(fixture, `${releasePath}/evidence-manifest.json`, evidence);
  const published = verifyClaudePluginV1Release({
    repositoryRoot: fixture,
    expectedState: "PUBLISHED",
  });
  assert.deepEqual(published.errors, []);
});

test("publication package byte drift invalidates the plugin baseline", (t) => {
  const fixture = createFixture(t);
  const setupPath = resolve(fixture, pluginPath, "SETUP.md");
  writeFileSync(setupPath, `${readFileSync(setupPath, "utf8")}\n`, "utf8");

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /Checked-in Claude plugin baseline does not match the current publication package/u,
  );
});

test("Claude connector-v1 contract-baseline drift invalidates the plugin candidate", (t) => {
  const fixture = createFixture(t);
  const connectorBaseline = readJson(fixture, connectorBaselinePath);
  connectorBaseline.capturedAt = "2026-08-25";
  writeJson(fixture, connectorBaselinePath, connectorBaseline);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /Checked-in Claude plugin baseline does not match the current publication package/u,
  );
});

test("invalid Claude connector-v1 contract inventory fails closed", (t) => {
  const fixture = createFixture(t);
  const connectorBaseline = readJson(fixture, connectorBaselinePath);
  connectorBaseline.files[0].sha256 = "0".repeat(64);
  writeJson(fixture, connectorBaselinePath, connectorBaseline);

  const result = verifyClaudePluginV1Release({ repositoryRoot: fixture });

  assert.match(
    result.errors.join("\n"),
    /connector-v1 contract baseline candidateContractSha256 does not match its inventory/u,
  );
});

function createFixture(t) {
  const fixture = mkdtempSync(resolve(tmpdir(), "skillpilot-claude-plugin-release-test-"));
  const destination = resolve(fixture, pluginPath);
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(resolve(repositoryRoot, pluginPath), destination, { recursive: true });
  const connectorBaselineDestination = resolve(fixture, connectorBaselinePath);
  mkdirSync(dirname(connectorBaselineDestination), { recursive: true });
  cpSync(resolve(repositoryRoot, connectorBaselinePath), connectorBaselineDestination);
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  returnToPreSubmission(fixture);
  return fixture;
}

// The checked-in lane is SUBMITTED since 8 December 2026. The fixtures of these tests start
// from the state before the submission, so that every transition is still exercised: the
// candidate is not frozen, nothing names the submission, and its record is empty.
function returnToPreSubmission(repository) {
  const baseline = readJson(repository, `${releasePath}/contract-baseline.json`);
  const gates = readJson(repository, `${releasePath}/release-gates.json`);
  const lifecycle = readJson(repository, `${releasePath}/lifecycle.json`);
  const evidence = readJson(repository, `${releasePath}/evidence-manifest.json`);

  baseline.state = "PRE_SUBMISSION_CANDIDATE";
  gates.submissionReady = false;
  lifecycle.state = "PRE_SUBMISSION";
  lifecycle.releaseLine.status = "pre_submission_candidate";
  lifecycle.externalStateEvidence.submissionEvidenceId = null;
  lifecycle.externalStateEvidence.publicationEvidenceId = null;
  for (const entry of evidence.entries.filter(({ kind }) => kind === "external-lifecycle-record")) {
    entry.status = "reference_required";
    entry.candidateRevision = null;
    entry.externalEvidenceId = null;
    entry.sha256 = null;
    entry.approvedBy = null;
    entry.approvedAt = null;
  }

  writeJson(repository, `${releasePath}/contract-baseline.json`, baseline);
  writeJson(repository, `${releasePath}/release-gates.json`, gates);
  writeJson(repository, `${releasePath}/lifecycle.json`, lifecycle);
  writeJson(repository, `${releasePath}/evidence-manifest.json`, evidence);
}

function promoteAllPluginGates(repository, lifecycleState) {
  const baseline = readJson(repository, `${releasePath}/contract-baseline.json`);
  const gates = readJson(repository, `${releasePath}/release-gates.json`);
  const lifecycle = readJson(repository, `${releasePath}/lifecycle.json`);
  const evidence = readJson(repository, `${releasePath}/evidence-manifest.json`);

  baseline.state = "FROZEN_FOR_SUBMISSION";
  gates.submissionReady = true;
  for (const gate of gates.gates) gate.status = "pass";

  lifecycle.state = lifecycleState;
  lifecycle.releaseLine.status = lifecycleState === "PUBLISHED"
    ? "published"
    : "frozen_for_submission";

  for (const entry of evidence.entries.filter(({ gateIds }) => gateIds.length > 0)) {
    approve(entry, baseline);
  }

  writeJson(repository, `${releasePath}/contract-baseline.json`, baseline);
  writeJson(repository, `${releasePath}/release-gates.json`, gates);
  writeJson(repository, `${releasePath}/lifecycle.json`, lifecycle);
  writeJson(repository, `${releasePath}/evidence-manifest.json`, evidence);
}

function approveLifecycleEvidence(repository, field, evidenceId) {
  const baseline = readJson(repository, `${releasePath}/contract-baseline.json`);
  const lifecycle = readJson(repository, `${releasePath}/lifecycle.json`);
  const evidence = readJson(repository, `${releasePath}/evidence-manifest.json`);
  const entry = evidence.entries.find(({ id }) => id === evidenceId);
  assert.ok(entry, `Missing lifecycle evidence fixture ${evidenceId}`);
  approve(entry, baseline);
  lifecycle.externalStateEvidence[field] = evidenceId;
  writeJson(repository, `${releasePath}/lifecycle.json`, lifecycle);
  writeJson(repository, `${releasePath}/evidence-manifest.json`, evidence);
}

function approve(entry, baseline) {
  entry.status = "approved";
  entry.candidateContractSha256 = baseline.candidateContractSha256;
  entry.candidateRevision = baseline.baseRevision;
  entry.externalEvidenceId = `test-evidence:${entry.id}`;
  entry.sha256 = createHash("sha256").update(entry.id).digest("hex");
  entry.approvedBy = "test-approver";
  entry.approvedAt = "2026-08-24";
}

function evidenceEntry(evidence, id) {
  const entry = evidence.entries.find((candidate) => candidate.id === id);
  assert.ok(entry, `Missing evidence fixture ${id}`);
  return entry;
}

function readJson(repository, relativePath) {
  return JSON.parse(readFileSync(resolve(repository, relativePath), "utf8"));
}

function writeJson(repository, relativePath, value) {
  writeFileSync(resolve(repository, relativePath), `${JSON.stringify(value, null, 2)}\n`, "utf8");
}
