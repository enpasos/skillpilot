import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import test, { after } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  checkClaudeMarketplace,
  loadClaudeMarketplaceLane,
  prepareClaudeMarketplace as prepareCurrentMarketplace,
  validateClaudeMarketplaceLane,
  validateClaudeMarketplaceManifest,
  validateClaudeMarketplaceWorkflow,
  validateGeneratedTreeAgainstEvidence,
  validateMarketplaceCandidateAgainstDirectInstall,
  validatePublishedPublicationAgainstEvidence,
  verifyPublishedClaudeMarketplace,
} from "./claude_marketplace_release.mjs";

const scriptRoot = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(scriptRoot, "..");
const canonicalPluginRoot = resolve(repositoryRoot, "ai/claude/plugin/skillpilot-coach-v1");
const pinnedCanonicalRevision = "a704ef63d26b09fd2d97c5e41bd739fa0e2ffe83";
const marketplaceWorkflow = readFileSync(resolve(repositoryRoot,
  "ai/claude/marketplace/skillpilot-marketplace/validate.yml"), "utf8");
function loadHistorical110MarketplaceLane() {
  return JSON.parse(readFileSync(resolve(
    repositoryRoot,
    "ai/claude/plugin/skillpilot-coach-v1/release/history/1.1.10/marketplace-publication.json",
  ), "utf8"));
}
function loadHistorical1_1_11MarketplaceLane() {
  return JSON.parse(readFileSync(resolve(
    repositoryRoot,
    "ai/claude/plugin/skillpilot-coach-v1/release/history/1.1.11/marketplace-publication.json",
  ), "utf8"));
}
function loadHistorical111MarketplaceLane() {
  return JSON.parse(readFileSync(resolve(
    repositoryRoot,
    "ai/claude/plugin/skillpilot-coach-v1/release/history/1.1.1/marketplace-publication.json",
  ), "utf8"));
}

function loadHistorical112MarketplaceLane() {
  return JSON.parse(readFileSync(resolve(
    repositoryRoot,
    "ai/claude/plugin/skillpilot-coach-v1/release/history/1.1.2/marketplace-publication.json",
  ), "utf8"));
}

const pluginManifest = JSON.parse(
  readFileSync(
    resolve(
      repositoryRoot,
      "ai/claude/plugin/skillpilot-coach-v1/.claude-plugin/plugin.json",
    ),
    "utf8",
  ),
);
const marketplaceTemplate = JSON.parse(
  readFileSync(
    resolve(
      repositoryRoot,
      "ai/claude/marketplace/skillpilot-marketplace/marketplace.json",
    ),
    "utf8",
  ),
);
const publishedMarketplaceLane = loadHistorical110MarketplaceLane();
const currentMarketplaceLane = loadClaudeMarketplaceLane(repositoryRoot);
// The Marketplace export is pinned to the 1.2.2 source: the pinned lane and dossier are
// the current ones. The published 1.2.1 and 1.2.0 are retained in history, and so is the
// last export under the earlier name, the published 1.1.16.
const pinnedMarketplaceLane = currentMarketplaceLane;
const pinnedBaseline = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
  "release/contract-baseline.json"), "utf8"));
const previousMarketplaceLane = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
  "release/history/1.2.1/marketplace-publication.json"), "utf8"));
const previousBaseline = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
  "release/history/1.2.1/contract-baseline.json"), "utf8"));
const iconlessMarketplaceLane = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
  "release/history/1.2.0/marketplace-publication.json"), "utf8"));
const iconlessBaseline = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
  "release/history/1.2.0/contract-baseline.json"), "utf8"));
// The exports published up to 1.2.1 name the owner in full; from 1.2.2 on it is "enpasos".
const fullOwnerName = "enpasos - Enterprise Patterns & Solutions GmbH";
const withFullOwnerName = (manifest) => {
  const published = structuredClone(manifest);
  published.owner.name = fullOwnerName;
  return published;
};
const earlierNameMarketplaceLane = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
  "release/history/1.1.16/marketplace-publication.json"), "utf8"));
const earlierNameBaseline = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
  "release/history/1.1.16/contract-baseline.json"), "utf8"));
const pinnedPluginName = pinnedMarketplaceLane.plugin.name;
const candidatePluginName = currentMarketplaceLane.plugin.name;
// Export behavior uses the current validator and an explicitly synthetic local
// source pin. The real published workflow and pending-candidate guard are tested
// separately below; no synthetic evidence is written into the repository.
const exportFixture = await createExportFixture();
after(() => rmSync(exportFixture.root, { recursive: true, force: true }));
const {
  prepareClaudeMarketplace,
  verifyClaudeMarketplace,
  validateClaudeMarketplaceWithCli,
  smokeTestLocalClaudeMarketplace,
} = exportFixture.runtime;
const candidateExportTest = test;

test("Marketplace README names only the pinned export version and explains observed automatic updates", () => {
  const readme = readFileSync(resolve(repositoryRoot,
    "ai/claude/marketplace/skillpilot-marketplace/README.md"), "utf8");
  const mentionedVersions = new Set(readme.match(/\b\d+\.\d+\.\d+\b/gu));
  assert.deepEqual([...mentionedVersions], [pinnedBaseline.pluginVersion]);
  assert.match(readme, /automatic updates/u);
  assert.match(readme, /observed in two Claude accounts/u);
  assert.match(readme, /Update timing.*can vary/u);
  assert.match(readme, /Verification of this version in individual clients/u);
  assert.doesNotMatch(readme, /Repository publication does not update/u);
});

test("published 1.1.10 repository and archive evidence remain immutable history", () => {
  validateClaudeMarketplaceLane(publishedMarketplaceLane);
  assert.equal(publishedMarketplaceLane.plugin.version, "1.1.10");
  assert.equal(publishedMarketplaceLane.plugin.directInstallSha256,
    "4304cb825942db3fa2c7e6a352481794a523ea21afba0e6db71f6314fddee618");
  assert.equal(publishedMarketplaceLane.activation.state, "published_pending_acceptance");
  assert.equal(publishedMarketplaceLane.activation.evidence[0].treeSha256,
    "ac46ca37e788ae137c7c2465ec2be53564b41e3de5f26d010ccc2a06307ed780");
  assert.equal(publishedMarketplaceLane.activation.evidence[0].status, "pass");
});

test("historical published 1.1.2 marketplace keeps the normal identity and pending account acceptance", () => {
  const lane = loadHistorical112MarketplaceLane();
  validateClaudeMarketplaceLane(lane);
  assert.equal(lane.target.marketplaceName, "skillpilot-marketplace");
  assert.equal(lane.target.repositoryUrl, "https://github.com/enpasos/skillpilot-claude-marketplace");
  assert.equal(lane.plugin.name, "skillpilot-coach-v1");
  assert.equal(lane.plugin.version, "1.1.2");
  assert.match(lane.plugin.directInstallSha256, /^[0-9a-f]{64}$/u);
  assert.equal(lane.activation.state, "published_pending_acceptance");
  assert.equal(lane.activation.firstPartyUiRoute, "personal_git_marketplace");
  assert.equal(lane.activation.marketplaceUiSwitchAllowed, true);
  assert.deepEqual(lane.activation.firstPartyGuideDecision, {
    status: "approved",
    approvedAt: "2026-09-09T08:02:01.000Z",
    approvedBy: "product-owner",
    candidateVersion: "1.1.2",
    candidateSha256: "835c91844f950d9101f74ef245916fc6a7d65f53426ae3939f3a224f7ab827ca",
    repositoryRevision: "25bf4d8272030a3701008f7b5a09d4a18cba15c5",
    repositoryTreeSha256: "690e57846a250b49bb8ac2ac30b5bda0f7f4c1eaf50edc3c8de2561e1b03da66",
    evidenceRef: "docs/deploy/openai-plugin-v1-review-freeze.md#672-marketplace-anleitung-mit-manuellem-update-und-datei-fallback",
  });
  assert.deepEqual(
    lane.activation.evidence.map(({ id }) => id),
    ["public-repository-default-branch", "clean-account-marketplace-install", "uploaded-plugin-migration-and-marketplace-refresh"],
  );
  assert.deepEqual(lane.activation.evidence[0], {
    id: "public-repository-default-branch",
    status: "pass",
    revision: "25bf4d8272030a3701008f7b5a09d4a18cba15c5",
    treeSha256: "690e57846a250b49bb8ac2ac30b5bda0f7f4c1eaf50edc3c8de2561e1b03da66",
    candidateVersion: "1.1.2",
    candidateSha256: "835c91844f950d9101f74ef245916fc6a7d65f53426ae3939f3a224f7ab827ca",
    verifiedAt: "2026-09-09T04:24:02.000Z",
    evidenceRef: "https://github.com/enpasos/skillpilot-claude-marketplace/pull/4",
  });
  for (const evidence of lane.activation.evidence.slice(1)) {
    for (const [key, value] of Object.entries(evidence)) {
      if (key !== "id") assert.equal(value, key === "status" ? "pending" : null, key);
    }
  }
});

test("the renewed guide decision cannot imply account acceptance or survive withdrawal", () => {
  const lane = loadHistorical112MarketplaceLane();
  const original = structuredClone(lane);
  validateClaudeMarketplaceLane(lane);
  assert.deepEqual(lane, original, "validation must not rewrite approval or account evidence");

  const withdrawn = structuredClone(lane);
  withdrawn.activation.firstPartyGuideDecision.status = "withdrawn";
  assert.throws(
    () => validateClaudeMarketplaceLane(withdrawn),
    /must be derived from repository verification and the Product Owner guide decision/u,
  );
  withdrawn.activation.marketplaceUiSwitchAllowed = false;
  withdrawn.activation.firstPartyUiRoute = "controlled_direct_install_beta";
  validateClaudeMarketplaceLane(withdrawn);
  assert.deepEqual(withdrawn.activation.evidence, original.activation.evidence);
  assert.equal(withdrawn.activation.state, "published_pending_acceptance");

  const claimedAcceptance = structuredClone(lane);
  claimedAcceptance.activation.state = "published_verified";
  assert.throws(
    () => validateClaudeMarketplaceLane(claimedAcceptance),
    /state must be derived from revision-bound evidence/u,
  );
});

test("published 1.1.3 marketplace does not imply guide approval or real-client acceptance", () => {
  const lane = JSON.parse(readFileSync(resolve(repositoryRoot,
    "ai/claude/plugin/skillpilot-coach-v1/release/history/1.1.3/marketplace-publication.json"), "utf8"));
  validateClaudeMarketplaceLane(lane);
  assert.equal(lane.plugin.version, "1.1.3");
  assert.equal(
    lane.plugin.directInstallSha256,
    "0e0b951233d72c0dd68b2cb2f631ae7fbdd1ad2411d373d60f9414bf0019f663",
  );
  assert.equal(lane.activation.state, "published_pending_acceptance");
  assert.equal(lane.activation.firstPartyUiRoute, "controlled_direct_install_beta");
  assert.equal(lane.activation.marketplaceUiSwitchAllowed, false);
  for (const [key, value] of Object.entries(lane.activation.firstPartyGuideDecision)) {
    assert.equal(value, key === "status" ? "pending" : null, key);
  }
  const repositoryEvidence = lane.activation.evidence[0];
  assert.equal(repositoryEvidence.id, "public-repository-default-branch");
  assert.equal(repositoryEvidence.status, "pass");
  assert.equal(repositoryEvidence.candidateVersion, lane.plugin.version);
  assert.equal(repositoryEvidence.candidateSha256, lane.plugin.directInstallSha256);
  assert.match(repositoryEvidence.revision, /^[0-9a-f]{40}$/u);
  assert.equal(
    repositoryEvidence.treeSha256,
    "96675808155fa7d48b5890c617975ba8b25964ec20dcf01c3ab184408d459799",
  );
  assert.equal(new Date(repositoryEvidence.verifiedAt).toISOString(), repositoryEvidence.verifiedAt);
  assert.match(
    repositoryEvidence.evidenceRef,
    /^https:\/\/github\.com\/enpasos\/skillpilot-claude-marketplace\/pull\/\d+$/u,
  );
  for (const evidence of lane.activation.evidence.slice(1)) {
    for (const [key, value] of Object.entries(evidence)) {
      if (key !== "id") assert.equal(value, key === "status" ? "pending" : null, key);
    }
  }
});

test("published 1.1.11 repository evidence stays bound without client acceptance", () => {
  const lane = loadHistorical1_1_11MarketplaceLane();
  validateClaudeMarketplaceLane(lane);
  assert.equal(lane.plugin.version, "1.1.11");
  assert.equal(lane.activation.state, "published_pending_acceptance");
  assert.equal(lane.activation.firstPartyUiRoute, "controlled_direct_install_beta");
  assert.equal(lane.activation.marketplaceUiSwitchAllowed, false);
  assert.equal(lane.activation.firstPartyGuideDecision.status, "pending");
  const repositoryEvidence = lane.activation.evidence.find(({ id }) => id === "public-repository-default-branch");
  assert.equal(repositoryEvidence.status, "pass");
  assert.equal(repositoryEvidence.revision, "1cb5b7904243b1b0ad6ee8fa576176bb09c2353e");
  assert.equal(repositoryEvidence.treeSha256, "df38b47fc9b309adbbd910c04491ff4693e7cef3aa4f102977a14a2cd35f7dcf");
  assert.equal(repositoryEvidence.candidateSha256, "0648c174c52f057aca123cbcef8c1285c9d655bd81175382ce66155a9267f884");
  for (const record of [lane.activation.firstPartyGuideDecision, ...lane.activation.evidence]) {
    if (record.status !== "pending") {
      assert.equal(record.candidateVersion, lane.plugin.version);
      assert.equal(record.candidateSha256, lane.plugin.directInstallSha256);
      const revision = record.revision ?? record.repositoryRevision;
      const treeSha256 = record.treeSha256 ?? record.repositoryTreeSha256;
      assert.match(revision, /^[0-9a-f]{40}$/u);
      assert.match(treeSha256, /^[0-9a-f]{64}$/u);
      assert.notEqual(revision, "f2d22431f84278f62cc37d8ebbe0bb92295aec13");
      assert.notEqual(treeSha256, "96675808155fa7d48b5890c617975ba8b25964ec20dcf01c3ab184408d459799");
      assert.notEqual(revision, "91d6646c64ebeda9afa3b729f10a4859c360d69e");
      assert.notEqual(treeSha256, "dd8bf77fa63ac8d1fd3747bf5b7ba3785780742c04945d3e649d77ff558003b7");
      assert.notEqual(revision, "228f6bd59f30fa03e3f0e44fa69ffaa122f98323");
      assert.notEqual(treeSha256, "c854f82f337200a75ee9ad1078d1f22b8c219e5e4543e0fa62da38a19b24f4b2");
      assert.notEqual(revision, "2c009f47630132f6b14492b204c827f43ba21ba0");
      assert.notEqual(treeSha256, "e466966eb72f4470730aff5a5fa6e75f2bff5e6593642a18d89cacea201a5599");
      continue;
    }
    for (const [key, value] of Object.entries(record)) {
      if (key !== "id") assert.equal(value, key === "status" ? "pending" : null, key);
    }
  }
});

test("a replacement candidate must reset both prior guide approval and publication evidence", () => {
  const historicalLane = loadHistorical112MarketplaceLane();
  const replacement = structuredClone(historicalLane);
  replacement.plugin = structuredClone(loadClaudeMarketplaceLane(repositoryRoot).plugin);
  replacement.source.publicationFiles = structuredClone(loadClaudeMarketplaceLane(repositoryRoot).source.publicationFiles);

  assert.throws(
    () => validateClaudeMarketplaceLane(replacement),
    /firstPartyGuideDecision\.candidateVersion mismatch/u,
  );
  replacement.activation.firstPartyGuideDecision = Object.fromEntries(
    Object.keys(replacement.activation.firstPartyGuideDecision).map(
      (key) => [key, key === "status" ? "pending" : null],
    ),
  );
  assert.throws(
    () => validateClaudeMarketplaceLane(replacement),
    /passing evidence public-repository-default-branch\.candidateVersion mismatch/u,
  );

  replacement.activation.state = "prepared_not_published";
  replacement.activation.firstPartyUiRoute = "controlled_direct_install_beta";
  replacement.activation.marketplaceUiSwitchAllowed = false;
  replacement.activation.evidence = replacement.activation.evidence.map(
    (evidence) => Object.fromEntries(Object.keys(evidence).map(
      (key) => [key, key === "id" ? evidence.id : key === "status" ? "pending" : null],
    )),
  );
  validateClaudeMarketplaceLane(replacement);
  assert.deepEqual(
    replacement.activation.evidence.map(({ status }) => status),
    ["pending", "pending", "pending"],
  );
  assert.deepEqual(historicalLane, loadHistorical112MarketplaceLane());
});

test("historical marketplace lane retains published 1.1.1 without claiming real-client acceptance", () => {
  const lane = loadHistorical111MarketplaceLane();
  validateClaudeMarketplaceLane(lane);
  assert.equal(lane.target.repository, "enpasos/skillpilot-claude-marketplace");
  assert.equal(lane.plugin.name, "skillpilot-coach-v1");
  assert.equal(lane.plugin.version, "1.1.1");
  assert.equal(
    lane.plugin.directInstallSha256,
    "b4bfa8122812bf1ad0430e6b02932b89e29b107c7a831cebf994da010c359351",
  );
  assert.deepEqual(lane.activation, {
    state: "published_pending_acceptance",
    firstPartyUiRoute: "controlled_direct_install_beta",
    marketplaceUiSwitchAllowed: false,
    firstPartyGuideDecision: {
      status: "withdrawn",
      approvedAt: "2026-09-05T06:38:00.000Z",
      approvedBy: "product-owner",
      candidateVersion: "1.1.1",
      candidateSha256: "b4bfa8122812bf1ad0430e6b02932b89e29b107c7a831cebf994da010c359351",
      repositoryRevision: "5cc7aba22ddf90ab8273cd6c15b71e8186781fc3",
      repositoryTreeSha256: "8c6c67b46763224d901a65b35408dad7752f6c7db08203fd38cf0f568a74c5d3",
      evidenceRef: "docs/deploy/openai-plugin-v1-review-freeze.md#651-eng-begrenzte-ausnahme-claude-111-marketplace-veroeffentlichung-und-updateanleitung",
    },
    evidence: [
      {
        id: "public-repository-default-branch",
        status: "pass",
        revision: "5cc7aba22ddf90ab8273cd6c15b71e8186781fc3",
        treeSha256: "8c6c67b46763224d901a65b35408dad7752f6c7db08203fd38cf0f568a74c5d3",
        candidateVersion: "1.1.1",
        candidateSha256: "b4bfa8122812bf1ad0430e6b02932b89e29b107c7a831cebf994da010c359351",
        verifiedAt: "2026-09-05T06:38:00.000Z",
        evidenceRef: "https://github.com/enpasos/skillpilot-claude-marketplace/pull/2",
      },
      {
        id: "clean-account-marketplace-install",
        status: "pending",
        revision: null,
        treeSha256: null,
        candidateVersion: null,
        candidateSha256: null,
        verifiedAt: null,
        evidenceRef: null,
      },
      {
        id: "uploaded-plugin-migration-and-marketplace-refresh",
        status: "pending",
        revision: null,
        treeSha256: null,
        candidateVersion: null,
        candidateSha256: null,
        verifiedAt: null,
        evidenceRef: null,
      },
    ],
  });
});

test("withdrawing Marketplace guidance retains provenance and cannot activate or loosen acceptance", () => {
  const withdrawn = loadHistorical111MarketplaceLane();
  const original = structuredClone(withdrawn);
  validateClaudeMarketplaceLane(withdrawn);
  assert.deepEqual(withdrawn, original, "validation must not rewrite published evidence");

  const approved = structuredClone(withdrawn);
  approved.activation.firstPartyGuideDecision.status = "approved";
  approved.activation.marketplaceUiSwitchAllowed = true;
  approved.activation.firstPartyUiRoute = "personal_git_marketplace";
  validateClaudeMarketplaceLane(approved);
  assert.deepEqual(approved.activation.evidence, withdrawn.activation.evidence);
  assert.deepEqual(approved.plugin, withdrawn.plugin);
  assert.equal(approved.activation.state, withdrawn.activation.state);

  const unauthorizedSwitch = structuredClone(withdrawn);
  unauthorizedSwitch.activation.marketplaceUiSwitchAllowed = true;
  unauthorizedSwitch.activation.firstPartyUiRoute = "personal_git_marketplace";
  assert.throws(
    () => validateClaudeMarketplaceLane(unauthorizedSwitch),
    /must be derived from repository verification and the Product Owner guide decision/u,
  );

  const staleCandidate = structuredClone(withdrawn);
  staleCandidate.activation.firstPartyGuideDecision.candidateVersion = "1.0.4";
  assert.throws(
    () => validateClaudeMarketplaceLane(staleCandidate),
    /firstPartyGuideDecision\.candidateVersion mismatch/u,
  );
  const staleRepository = structuredClone(withdrawn);
  staleRepository.activation.firstPartyGuideDecision.repositoryRevision = "a".repeat(40);
  assert.throws(
    () => validateClaudeMarketplaceLane(staleRepository),
    /first-party guide decision and repository evidence revision/u,
  );
  const staleTree = structuredClone(withdrawn);
  staleTree.activation.firstPartyGuideDecision.repositoryTreeSha256 = "a".repeat(64);
  assert.throws(
    () => validateClaudeMarketplaceLane(staleTree),
    /first-party guide decision and repository evidence tree SHA-256/u,
  );
});

test("marketplace manifest keeps one stable plugin identity and one version authority", () => {
  // The template is the pinned 1.2.2 export.
  const lane = pinnedMarketplaceLane;
  const pinnedManifest = { name: pinnedPluginName, version: pinnedBaseline.pluginVersion };
  validateClaudeMarketplaceManifest(marketplaceTemplate, lane, pinnedManifest);
  assert.equal(marketplaceTemplate.plugins[0].name, pinnedManifest.name);
  assert.equal(Object.hasOwn(marketplaceTemplate, "version"), false);
  assert.equal(Object.hasOwn(marketplaceTemplate.plugins[0], "version"), false);

  const duplicateVersion = structuredClone(marketplaceTemplate);
  duplicateVersion.plugins[0].version = pinnedManifest.version;
  assert.throws(
    () => validateClaudeMarketplaceManifest(duplicateVersion, lane, pinnedManifest),
    /keys mismatch|must not duplicate/u,
  );

  const renamedEntry = structuredClone(marketplaceTemplate);
  renamedEntry.plugins[0].name = "skillpilot";
  assert.throws(
    () => validateClaudeMarketplaceManifest(renamedEntry, lane, pinnedManifest),
    /marketplace plugin name mismatch/u,
  );
});

test("the 1.2.2 export carries the current name and display name like the published 1.2.1 and 1.2.0, and the earlier entry fits only 1.1.16", () => {
  const lane = loadClaudeMarketplaceLane(repositoryRoot);
  assert.equal(pluginManifest.name, "skillpilot-coach");
  validateClaudeMarketplaceManifest(marketplaceTemplate, lane, pluginManifest);
  const { name, displayName, source } = marketplaceTemplate.plugins[0];
  assert.deepEqual({ name, displayName, source }, {
    name: "skillpilot-coach",
    displayName: "SkillPilot Coach",
    source: "./plugins/skillpilot-coach",
  });
  // The entry also fits the published 1.2.1 and 1.2.0 with their full owner name: the
  // three versions carry one plugin name.
  const publishedEntry = withFullOwnerName(marketplaceTemplate);
  for (const [publishedLane, publishedBaseline] of [
    [previousMarketplaceLane, previousBaseline],
    [iconlessMarketplaceLane, iconlessBaseline],
  ]) {
    validateClaudeMarketplaceManifest(publishedEntry, publishedLane, {
      name: publishedLane.plugin.name,
      version: publishedBaseline.pluginVersion,
    });
  }

  // The entry of the earlier name is refused for 1.2.2 and stays the valid one for 1.1.16.
  const earlierEntry = structuredClone(marketplaceTemplate);
  Object.assign(earlierEntry.plugins[0], {
    name: "skillpilot-coach-v1",
    displayName: "SkillPilot Coach v1",
    source: "./plugins/skillpilot-coach-v1",
  });
  assert.throws(
    () => validateClaudeMarketplaceManifest(earlierEntry, lane, pluginManifest),
    /marketplace plugin name mismatch/u,
  );
  const earlierManifest = {
    name: earlierNameMarketplaceLane.plugin.name,
    version: earlierNameBaseline.pluginVersion,
  };
  validateClaudeMarketplaceManifest(withFullOwnerName(earlierEntry), earlierNameMarketplaceLane,
    earlierManifest);
  assert.throws(
    () => validateClaudeMarketplaceManifest(publishedEntry, earlierNameMarketplaceLane, earlierManifest),
    /marketplace plugin name mismatch/u,
  );

  const earlierDisplayName = structuredClone(marketplaceTemplate);
  earlierDisplayName.plugins[0].displayName = "SkillPilot Coach v1";
  assert.throws(
    () => validateClaudeMarketplaceManifest(earlierDisplayName, lane, pluginManifest),
    /marketplace plugin displayName mismatch/u,
  );

  // A version decides its name: a 1.2.2 lane cannot keep the earlier one, nor an earlier
  // version take the new one.
  const earlierName = structuredClone(lane);
  earlierName.plugin.name = "skillpilot-coach-v1";
  assert.throws(() => validateClaudeMarketplaceLane(earlierName));
  const newNameForPublished = structuredClone(earlierNameMarketplaceLane);
  newNameForPublished.plugin.name = "skillpilot-coach";
  assert.throws(() => validateClaudeMarketplaceLane(newNameForPublished));
});

test("the Marketplace names its owner enpasos from 1.2.2 on, and the published exports keep the full name", () => {
  assert.equal(marketplaceTemplate.owner.name, "enpasos");
  validateClaudeMarketplaceManifest(marketplaceTemplate, pinnedMarketplaceLane, pluginManifest);
  const publishedEntry = withFullOwnerName(marketplaceTemplate);
  assert.throws(
    () => validateClaudeMarketplaceManifest(publishedEntry, pinnedMarketplaceLane, pluginManifest),
    /marketplace\.json\.owner\.name mismatch/u,
  );
  // The published 1.2.1 and 1.2.0 still verify with the full name and refuse the short one.
  for (const [publishedLane, publishedBaseline] of [
    [previousMarketplaceLane, previousBaseline],
    [iconlessMarketplaceLane, iconlessBaseline],
  ]) {
    const publishedManifest = {
      name: publishedLane.plugin.name,
      version: publishedBaseline.pluginVersion,
    };
    validateClaudeMarketplaceManifest(publishedEntry, publishedLane, publishedManifest);
    assert.throws(
      () => validateClaudeMarketplaceManifest(marketplaceTemplate, publishedLane, publishedManifest),
      /marketplace\.json\.owner\.name mismatch/u,
    );
  }
  // A later version keeps the short name; as a new candidate it is not yet published.
  const laterLane = withoutPublicationEvidence(pinnedMarketplaceLane);
  laterLane.plugin.version = "1.3.0";
  validateClaudeMarketplaceManifest(marketplaceTemplate, laterLane,
    { name: pluginManifest.name, version: "1.3.0" });
  assert.throws(
    () => validateClaudeMarketplaceManifest(publishedEntry, laterLane,
      { name: pluginManifest.name, version: "1.3.0" }),
    /marketplace\.json\.owner\.name mismatch/u,
  );
});

test("the consolidated candidate rejects the historical six-file instruction layout", () => {
  const lane = structuredClone(loadClaudeMarketplaceLane(repositoryRoot));
  lane.source.publicationFiles = loadHistorical112MarketplaceLane().source.publicationFiles;
  assert.throws(() => validateClaudeMarketplaceLane(lane),
    /version-specific package allowlist/u);
});

test("public activation cannot bypass the existing open-public-beta blockers", () => {
  const lane = loadClaudeMarketplaceLane(repositoryRoot);
  const directInstallLane = JSON.parse(
    readFileSync(
      resolve(
        repositoryRoot,
        "ai/claude/plugin/skillpilot-coach-v1/release/direct-install-beta.json",
      ),
      "utf8",
    ),
  );
  validateMarketplaceCandidateAgainstDirectInstall(lane, directInstallLane);

  const activated = structuredClone(lane);
  activated.activation.state = "published_verified";
  activated.activation.firstPartyUiRoute = "personal_git_marketplace";
  activated.activation.marketplaceUiSwitchAllowed = true;
  activated.activation.firstPartyGuideDecision = {
    status: "approved",
    approvedAt: "2026-08-31T18:01:00.000Z",
    approvedBy: "product-owner",
    candidateVersion: activated.plugin.version,
    candidateSha256: activated.plugin.directInstallSha256,
    repositoryRevision: "a".repeat(40),
    repositoryTreeSha256: "e".repeat(64),
    evidenceRef: "product-owner-decision",
  };
  activated.activation.evidence = activated.activation.evidence.map((evidence) => ({
    ...evidence,
    status: "pass",
    revision: "a".repeat(40),
    treeSha256: "e".repeat(64),
    candidateVersion: activated.plugin.version,
    candidateSha256: activated.plugin.directInstallSha256,
    verifiedAt: "2026-08-31T18:00:00.000Z",
    evidenceRef: `release-evidence/${evidence.id}`,
  }));
  assert.throws(
    () => validateMarketplaceCandidateAgainstDirectInstall(
      activated,
      directInstallLane,
    ),
    /requires every direct-install open-public-beta blocker to pass/u,
  );
});

test("marketplace activation state is derived from revision-bound evidence", () => {
  const lane = loadClaudeMarketplaceLane(repositoryRoot);
  const repositoryPublished = structuredClone(lane);
  repositoryPublished.activation.state = "published_pending_acceptance";
  repositoryPublished.activation.firstPartyUiRoute = "controlled_direct_install_beta";
  repositoryPublished.activation.marketplaceUiSwitchAllowed = false;
  repositoryPublished.activation.firstPartyGuideDecision = {
    status: "pending",
    approvedAt: null,
    approvedBy: null,
    candidateVersion: null,
    candidateSha256: null,
    repositoryRevision: null,
    repositoryTreeSha256: null,
    evidenceRef: null,
  };
  repositoryPublished.activation.evidence[0] = {
    ...repositoryPublished.activation.evidence[0],
    status: "pass",
    revision: "b".repeat(40),
    treeSha256: "e".repeat(64),
    candidateVersion: repositoryPublished.plugin.version,
    candidateSha256: repositoryPublished.plugin.directInstallSha256,
    verifiedAt: "2026-08-31T18:15:00.000Z",
    evidenceRef: "release-evidence/public-repository-default-branch",
  };
  validateClaudeMarketplaceLane(repositoryPublished);
  validateGeneratedTreeAgainstEvidence(repositoryPublished, "e".repeat(64));
  validatePublishedPublicationAgainstEvidence(repositoryPublished, {
    revision: "b".repeat(40),
    treeSha256: "e".repeat(64),
  });
  assert.throws(
    () => validatePublishedPublicationAgainstEvidence(
      repositoryPublished,
      { revision: "d".repeat(40), treeSha256: "e".repeat(64) },
    ),
    /published marketplace revision and approved evidence mismatch/u,
  );

  const dishonestActivation = structuredClone(repositoryPublished);
  dishonestActivation.activation.state = "published_verified";
  dishonestActivation.activation.firstPartyUiRoute = "personal_git_marketplace";
  dishonestActivation.activation.marketplaceUiSwitchAllowed = true;
  assert.throws(
    () => validateClaudeMarketplaceLane(dishonestActivation),
    /state must be derived from revision-bound evidence/u,
  );

  const conflictingRevisions = structuredClone(repositoryPublished);
  conflictingRevisions.activation.evidence[1] = {
    ...conflictingRevisions.activation.evidence[1],
    status: "pass",
    revision: "c".repeat(40),
    treeSha256: "e".repeat(64),
    candidateVersion: conflictingRevisions.plugin.version,
    candidateSha256: conflictingRevisions.plugin.directInstallSha256,
    verifiedAt: "2026-08-31T18:16:00.000Z",
    evidenceRef: "release-evidence/clean-account-marketplace-install",
  };
  assert.throws(
    () => validateClaudeMarketplaceLane(conflictingRevisions),
    /must reference one Git revision/u,
  );

  const staleCandidateEvidence = structuredClone(repositoryPublished);
  staleCandidateEvidence.plugin.version = "1.2.9";
  staleCandidateEvidence.plugin.directInstallSha256 = "f".repeat(64);
  assert.throws(
    () => validateClaudeMarketplaceLane(staleCandidateEvidence),
    /candidateVersion mismatch/u,
  );

  assert.throws(
    () => validatePublishedPublicationAgainstEvidence(repositoryPublished, {
      revision: "b".repeat(40),
      treeSha256: "f".repeat(64),
    }),
    /generated marketplace tree and approved evidence mismatch/u,
  );
  assert.throws(
    () => validateGeneratedTreeAgainstEvidence(
      repositoryPublished,
      "f".repeat(64),
    ),
    /generated marketplace tree and approved evidence mismatch/u,
  );
});

test("a Product Owner decision can switch only after repository evidence is recorded", () => {
  const lane = loadClaudeMarketplaceLane(repositoryRoot);
  // Exercise the pre-publication boundary independently of the live release.
  lane.activation = {
    state: "prepared_not_published",
    firstPartyUiRoute: "controlled_direct_install_beta",
    marketplaceUiSwitchAllowed: false,
    firstPartyGuideDecision: {
      status: "pending",
      approvedAt: null,
      approvedBy: null,
      candidateVersion: null,
      candidateSha256: null,
      repositoryRevision: null,
      repositoryTreeSha256: null,
      evidenceRef: null,
    },
    evidence: lane.activation.evidence.map(({ id }) => ({
      id,
      status: "pending",
      revision: null,
      treeSha256: null,
      candidateVersion: null,
      candidateSha256: null,
      verifiedAt: null,
      evidenceRef: null,
    })),
  };
  assert.equal(lane.activation.state, "prepared_not_published");
  assert.equal(lane.activation.firstPartyUiRoute, "controlled_direct_install_beta");
  assert.equal(lane.activation.marketplaceUiSwitchAllowed, false);
  assert.equal(lane.activation.firstPartyGuideDecision.status, "pending");
  assert.deepEqual(
    lane.activation.evidence.map(({ status }) => status),
    ["pending", "pending", "pending"],
  );

  validateClaudeMarketplaceLane(lane);

  const dishonestSwitch = structuredClone(lane);
  dishonestSwitch.activation.firstPartyUiRoute = "personal_git_marketplace";
  dishonestSwitch.activation.marketplaceUiSwitchAllowed = true;
  assert.throws(
    () => validateClaudeMarketplaceLane(dishonestSwitch),
    /must be derived from repository verification and the Product Owner guide decision/u,
  );

  const staleDecision = structuredClone(lane);
  staleDecision.activation.state = "published_pending_acceptance";
  staleDecision.activation.evidence[0] = {
    ...staleDecision.activation.evidence[0],
    status: "pass",
    revision: "a".repeat(40),
    treeSha256: "b".repeat(64),
    candidateVersion: lane.plugin.version,
    candidateSha256: lane.plugin.directInstallSha256,
    verifiedAt: "2026-09-04T10:00:00.000Z",
    evidenceRef: "release-evidence/public-repository-default-branch",
  };
  staleDecision.activation.firstPartyGuideDecision = {
    status: "approved",
    approvedAt: "2026-09-04T10:01:00.000Z",
    approvedBy: "product-owner",
    candidateVersion: "1.0.4",
    candidateSha256: lane.plugin.directInstallSha256,
    repositoryRevision: "a".repeat(40),
    repositoryTreeSha256: "b".repeat(64),
    evidenceRef: "product-owner-decision",
  };
  staleDecision.activation.firstPartyGuideDecision.candidateVersion = "1.0.3";
  assert.throws(
    () => validateClaudeMarketplaceLane(staleDecision),
    /firstPartyGuideDecision\.candidateVersion mismatch/u,
  );
});

candidateExportTest("synthetically pinned current source exports its exact allowlist reproducibly", () => {
  withOutput(({ outputRoot, repositoryRoot }) => {
    const prepared = prepareClaudeMarketplace({ repositoryRoot, outputRoot });
    const verified = verifyClaudeMarketplace({
      repositoryRoot,
      marketplaceRoot: outputRoot,
    });
    assert.equal(prepared.pluginName, "skillpilot-coach");
    assert.equal(prepared.version, currentMarketplaceLane.plugin.version);
    assert.equal(prepared.files.length, 13);
    assert.deepEqual(prepared.files, verified.files);
    assert(prepared.files.includes("plugins/skillpilot-coach/.claude-plugin/icon.png"));
    assert.equal(prepared.treeSha256, verified.treeSha256);
    assert(prepared.files.includes(".claude-plugin/marketplace.json"));
    assert(prepared.files.includes(".github/workflows/validate.yml"));
    assert(prepared.files.includes("LICENSE"));
    assert(prepared.files.includes("plugins/skillpilot-coach/.mcp.json"));
    assert.equal(prepared.files.some((path) => path.includes("skillpilot-coach-v1")), false);
    assert.equal(
      prepared.files.some((path) => /(?:check-package|release\/)/u.test(path)),
      false,
    );
  });
});

test("current Marketplace CI pins canonical source content and credentials without depending on the public download", () => {
  const lane = pinnedMarketplaceLane;
  validateClaudeMarketplaceWorkflow(marketplaceWorkflow, lane);
  assert.doesNotMatch(marketplaceWorkflow, /curl|api\/public\/claude\/plugins/u);
  for (const replacement of ["main", "a".repeat(40)]) {
    const changed = marketplaceWorkflow.replace(
      `ref: ${pinnedCanonicalRevision}`, `ref: ${replacement}`);
    assert.throws(() => validateClaudeMarketplaceWorkflow(changed, lane),
      /pinned checkouts mismatch/u);
  }
  for (const original of [
    "persist-credentials: false",
    "repository: enpasos/skillpilot",
    "sparse-checkout: ai/claude/plugin/skillpilot-coach-v1",
  ]) {
    assert.throws(() => validateClaudeMarketplaceWorkflow(
      marketplaceWorkflow.replace(original, `${original}-changed`), lane),
    /pinned checkouts mismatch/u);
  }
});

test("current Marketplace workflow contract fails closed when integrity or either strict validation is weakened", () => {
  const lane = pinnedMarketplaceLane;
  for (const requiredLine of [
    "Pinned canonical source tree", "Canonical source symlink forbidden",
    "Pinned dossier archive bytes", "Pinned dossier archive digest",
    "Pinned dossier inventory", "Symlink forbidden", "Unexpected directory",
    "Non-regular file forbidden", "Closed Marketplace inventory", "Canonical source parity",
    "const built = buildClaudePluginPackage", "Rebuilt archive bytes",
    "Rebuilt archive digest", "Rebuilt archive entries", "sha256sum --check --strict",
    "unzip -q", "diff --recursive --brief --no-dereference",
    "claude plugin validate --strict .",
    "claude plugin validate --strict ./plugins/skillpilot-coach",
  ]) {
    const changed = marketplaceWorkflow.split("\n")
      .filter((line) => !line.includes(requiredLine)).join("\n");
    assert.notEqual(changed, marketplaceWorkflow, requiredLine);
    assert.throws(() => validateClaudeMarketplaceWorkflow(changed, lane),
      /Marketplace workflow contract/u, requiredLine);
  }
  assert.throws(() => validateClaudeMarketplaceWorkflow(
    marketplaceWorkflow.replaceAll(lane.plugin.directInstallSha256, "0".repeat(64)), lane),
  /Marketplace workflow contract/u);
  for (const strictCommand of ["claude plugin validate --strict .",
    "claude plugin validate --strict ./plugins/skillpilot-coach"]) {
    const changed = marketplaceWorkflow.split("\n")
      .filter((line) => line.trim() !== strictCommand).join("\n");
    assert.throws(() => validateClaudeMarketplaceWorkflow(changed, lane),
      /Marketplace workflow contract/u, strictCommand);
  }
});

candidateExportTest("synthetically pinned CI gate rebuilds the PR package with exact dossier bytes and unzip parity", () => {
  withOutput(({ root, outputRoot, repositoryRoot }) => {
    prepareClaudeMarketplace({ repositoryRoot, outputRoot });
    mkdirSync(resolve(outputRoot, ".git"));
    writeFileSync(resolve(outputRoot, ".git/config"), "checkout metadata\n");
    const artifactPath = resolve(root, "candidate.plugin");
    const result = runWorkflowPackageGate(outputRoot, artifactPath);
    assert.equal(result.status, 0,
      JSON.stringify({ stderr: result.stderr, signal: result.signal, error: result.error?.message }));
    const archive = readFileSync(artifactPath);
    assert.equal(archive.length, exportFixture.baseline.archive.bytes);
    assert.equal(createHash("sha256").update(archive).digest("hex"),
      exportFixture.baseline.archive.sha256);
    const extracted = resolve(root, "extracted");
    const unzip = spawnSync("unzip", ["-q", artifactPath, "-d", extracted], { encoding: "utf8" });
    const extraction = unzip.error?.code === "ENOENT"
      ? spawnSync("python3", ["-m", "zipfile", "-e", artifactPath, extracted], { encoding: "utf8" })
      : unzip;
    assert.equal(extraction.status, 0, extraction.stderr ?? extraction.error?.message);
    const diff = spawnSync("diff", ["--recursive", "--brief", "--no-dereference",
      extracted, resolve(outputRoot, "plugins/skillpilot-coach")], { encoding: "utf8" });
    assert.equal(diff.status, 0, diff.stdout + diff.stderr);
  });
});

candidateExportTest("canonical source mutation fails before the Marketplace builder can run", () => {
  withOutput(({ root, outputRoot, repositoryRoot }) => {
    prepareClaudeMarketplace({ repositoryRoot, outputRoot });
    const canonicalCopy = resolve(root, "canonical-source");
    copyFixtureCanonicalSource(canonicalCopy);
    const lane = loadClaudeMarketplaceLane(repositoryRoot);
    exportFixture.runtime.validateClaudeMarketplaceWorkflow(exportFixture.workflow, lane, canonicalCopy);
    const builderPath = resolve(canonicalCopy, "build-package.mjs");
    writeFileSync(builderPath, `${readFileSync(builderPath, "utf8")}\n// unexpected source change\n`);
    assert.throws(
      () => exportFixture.runtime.validateClaudeMarketplaceWorkflow(exportFixture.workflow, lane, canonicalCopy),
      /Pinned canonical source tree.*missing a required executable line/u,
    );
    const result = runWorkflowPackageGate(
      outputRoot, resolve(root, "candidate.plugin"), exportFixture.workflow, canonicalCopy,
    );
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Pinned canonical source tree/u);
  });
});

candidateExportTest("synthetically pinned CI gate rejects a wrong expected digest and altered PR package bytes", () => {
  withOutput(({ root, outputRoot, repositoryRoot }) => {
    prepareClaudeMarketplace({ repositoryRoot, outputRoot });
    const lane = loadClaudeMarketplaceLane(repositoryRoot);
    const wrongDigest = exportFixture.workflow.replaceAll(lane.plugin.directInstallSha256, "0".repeat(64));
    const digestResult = runWorkflowPackageGate(outputRoot, resolve(root, "candidate.plugin"), wrongDigest);
    assert.notEqual(digestResult.status, 0);
    assert.match(digestResult.stderr, /Pinned dossier archive digest/u);
    const packageReadme = resolve(outputRoot, "plugins/skillpilot-coach/README.md");
    writeFileSync(packageReadme, `${readFileSync(packageReadme, "utf8")}\n`);
    const alteredResult = runWorkflowPackageGate(outputRoot, resolve(root, "candidate.plugin"));
    assert.notEqual(alteredResult.status, 0);
    assert.match(alteredResult.stderr, /Canonical source parity: README.md/u);
  });
});

candidateExportTest("synthetically pinned CI gate rejects extra files and directories, including PR-supplied build code", () => {
  for (const extraPath of ["unexpected.txt", "plugins/skillpilot-coach/build-package.mjs",
    "plugins/skillpilot-coach/skills/skillpilot-coach/extra.txt", "empty-extra-directory/"]) {
    withOutput(({ root, outputRoot, repositoryRoot }) => {
      prepareClaudeMarketplace({ repositoryRoot, outputRoot });
      if (extraPath.endsWith("/")) mkdirSync(resolve(outputRoot, extraPath));
      else writeFileSync(resolve(outputRoot, extraPath), "unexpected\n");
      const result = runWorkflowPackageGate(outputRoot, resolve(root, "candidate.plugin"));
      assert.notEqual(result.status, 0, extraPath);
      assert.match(result.stderr, /Closed Marketplace inventory|Unexpected directory/u, extraPath);
    });
  }
});

candidateExportTest("synthetically pinned CI gate rejects file, directory and .git symlinks even with identical target bytes", () => {
  for (const symlinkPath of ["README.md", "plugins/skillpilot-coach/.mcp.json",
    "plugins/skillpilot-coach/skills", ".git"]) {
    withOutput(({ root, outputRoot, repositoryRoot }) => {
      prepareClaudeMarketplace({ repositoryRoot, outputRoot });
      const path = resolve(outputRoot, symlinkPath);
      const target = symlinkPath === "plugins/skillpilot-coach/.mcp.json"
        ? resolve(canonicalPluginRoot, ".mcp.json")
        : symlinkPath.endsWith("skills") ? resolve(canonicalPluginRoot, "skills") : repositoryRoot;
      rmSync(path, { recursive: true, force: true });
      symlinkSync(target, path);
      const result = runWorkflowPackageGate(outputRoot, resolve(root, "candidate.plugin"));
      assert.notEqual(result.status, 0, symlinkPath);
      assert.match(result.stderr, /Symlink forbidden/u, symlinkPath);
    });
  }
});

candidateExportTest("CLI validation checks both the marketplace and embedded plugin strictly", () => {
  withOutput(({ outputRoot, repositoryRoot }) => {
    prepareClaudeMarketplace({ repositoryRoot, outputRoot });
    const calls = [];
    validateClaudeMarketplaceWithCli({
      repositoryRoot,
      marketplaceRoot: outputRoot,
      runCommand(command, args) {
        calls.push({ command, args });
        return { stdout: "", stderr: "" };
      },
    });
    assert.deepEqual(calls, [
      {
        command: "claude",
        args: ["plugin", "validate", "--strict", outputRoot],
      },
      {
        command: "claude",
        args: [
          "plugin",
          "validate",
          "--strict",
          resolve(outputRoot, "plugins/skillpilot-coach"),
        ],
      },
    ]);
  });
});

candidateExportTest("local smoke test installs the expected version in an isolated Claude profile", () => {
  withOutput(({ outputRoot, repositoryRoot }) => {
    prepareClaudeMarketplace({ repositoryRoot, outputRoot });
    const calls = [];
    const result = smokeTestLocalClaudeMarketplace({
      repositoryRoot,
      marketplaceRoot: outputRoot,
      runCommand(command, args, options = {}) {
        calls.push({ command, args, hasIsolatedConfig: Boolean(options.env?.CLAUDE_CONFIG_DIR) });
        if (args.join(" ") === "plugin list --json") {
          return {
            stdout: JSON.stringify([
              {
                id: "skillpilot-coach@skillpilot-marketplace",
                version: currentMarketplaceLane.plugin.version,
                enabled: true,
                mcpServers: {
                  skillpilot: {
                    type: "http",
                    url: "https://mcp-claude.skillpilot.com/mcp",
                  },
                },
              },
            ]),
            stderr: "",
          };
        }
        return { stdout: "", stderr: "" };
      },
    });
    assert.equal(result.installedId, "skillpilot-coach@skillpilot-marketplace");
    assert.equal(calls.length, 5);
    assert.deepEqual(
      calls.slice(0, 2).map(({ args }) => args),
      [
        ["plugin", "validate", "--strict", outputRoot],
        [
          "plugin",
          "validate",
          "--strict",
          resolve(outputRoot, "plugins/skillpilot-coach"),
        ],
      ],
    );
    assert(calls.slice(2).every(({ hasIsolatedConfig }) => hasIsolatedConfig));
    assert.deepEqual(calls[3].args, [
      "plugin",
      "install",
      "skillpilot-coach@skillpilot-marketplace",
      "--scope",
      "user",
    ]);
  });
});

candidateExportTest("verification rejects changed plugin bytes and unexpected files", () => {
  withOutput(({ outputRoot, repositoryRoot }) => {
    prepareClaudeMarketplace({ repositoryRoot, outputRoot });
    const mcpPath = resolve(outputRoot, "plugins/skillpilot-coach/.mcp.json");
    writeFileSync(mcpPath, `${readFileSync(mcpPath, "utf8")}\n`);
    assert.throws(
      () => verifyClaudeMarketplace({ repositoryRoot, marketplaceRoot: outputRoot }),
      /not byte-identical/u,
    );
  });

  withOutput(({ outputRoot, repositoryRoot }) => {
    prepareClaudeMarketplace({ repositoryRoot, outputRoot });
    writeFileSync(resolve(outputRoot, "internal-release-evidence.json"), "{}\n");
    assert.throws(
      () => verifyClaudeMarketplace({ repositoryRoot, marketplaceRoot: outputRoot }),
      /marketplace output file allowlist mismatch/u,
    );
  });
});

candidateExportTest("prepare refuses to overwrite an arbitrary external checkout", () => {
  withOutput(({ outputRoot, repositoryRoot }) => {
    mkdirSync(outputRoot);
    writeFileSync(resolve(outputRoot, "README.md"), "user-owned checkout\n");
    assert.throws(
      () => prepareClaudeMarketplace({ repositoryRoot, outputRoot }),
      /Refusing to replace an existing non-default marketplace output/u,
    );
  }, { prepareDirectory: false });
});

test("published verification is pinned to the configured repository", () => {
  assert.throws(
    () => verifyPublishedClaudeMarketplace({
      repositoryRoot,
      repositorySource: "https://github.com/example/other-marketplace",
    }),
    /must match the configured repository/u,
  );
});

test("published 1.2.2 reproduces the verified repository tree and awaits real-account acceptance", () => {
  const result = checkClaudeMarketplace({ repositoryRoot });
  assert.equal(result.pluginName, "skillpilot-coach");
  assert.equal(result.version, "1.2.2");
  assert.equal(result.pendingCandidateVersion, undefined);
  assert.equal(typeof result.outputRoot, "string");
  assert.equal(result.files.length, 13);
  assert.equal(result.files.includes("plugins/skillpilot-coach/.claude-plugin/icon.png"), true);
  assert.equal(result.files.some((path) => path.includes("skillpilot-coach-v1")), false);
  assert.equal(result.directInstallSha256, pinnedBaseline.archive.sha256);
  assert.equal(result.treeSha256, "ce38fb8eaf6b08292337fbb59fe7e05902fe5ae12904946d7070e65a786f4683");
  assert.equal(pinnedBaseline.pluginIdentity, "skillpilot-coach");
  assert.equal(pinnedBaseline.pluginVersion, "1.2.2");
  assert.equal(pinnedBaseline.archive.bytes, 129874);
  assert.equal(currentMarketplaceLane.plugin.name, "skillpilot-coach");
  assert.equal(currentMarketplaceLane.plugin.source, "./plugins/skillpilot-coach");
  assert.equal(currentMarketplaceLane.plugin.version, "1.2.2");
  assert.deepEqual(currentMarketplaceLane.source.publicationFiles,
    previousMarketplaceLane.source.publicationFiles);
  const { activation } = currentMarketplaceLane;
  assert.equal(activation.state, "published_pending_acceptance");
  const [repositoryEvidence, ...accountEvidence] = activation.evidence;
  // The Product Owner's approval of the guide binds this publication and no other.
  const guide = activation.firstPartyGuideDecision;
  assert.equal(guide.status, "approved");
  assert.equal(guide.candidateSha256, result.directInstallSha256);
  assert.equal(guide.repositoryRevision, repositoryEvidence.revision);
  assert.equal(guide.repositoryTreeSha256, result.treeSha256);
  assert.equal(activation.marketplaceUiSwitchAllowed, true);
  assert.equal(repositoryEvidence.status, "pass");
  assert.equal(repositoryEvidence.revision, "b6733346294bbdd05eff9ab2b7c6388c259aed68");
  assert.equal(repositoryEvidence.treeSha256, result.treeSha256);
  assert.equal(repositoryEvidence.candidateVersion, result.version);
  assert.equal(repositoryEvidence.candidateSha256, result.directInstallSha256);
  assert.equal(repositoryEvidence.verifiedAt, "2026-12-06T00:19:24.099Z");
  assert.ok(accountEvidence.every(({ status }) => status === "pending"));
});

test("published 1.2.1 retains its archive, repository revision and pending real-account checks", () => {
  const pinnedMarketplaceLane = previousMarketplaceLane;
  const pinnedBaseline = previousBaseline;
  validateClaudeMarketplaceLane(pinnedMarketplaceLane);
  const digest = "f98e76f6e195b5222711a27016e5a211aec543ff2a5f2755bfe5ddacad55142b";
  const bytes = readFileSync(resolve(repositoryRoot,
    `backend/src/main/resources/claude-plugin-publication/skillpilot-coach/1.2.1/sha256-${digest}/skillpilot-coach-1.2.1.plugin`));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
  assert.equal(bytes.length, 144770);
  assert.equal(pinnedBaseline.pluginIdentity, "skillpilot-coach");
  assert.equal(pinnedBaseline.pluginVersion, "1.2.1");
  assert.equal(pinnedBaseline.archive.sha256, digest);
  assert.equal(pinnedBaseline.archive.bytes, 144770);
  assert.equal(pinnedMarketplaceLane.plugin.directInstallSha256, digest);
  assert.deepEqual(pinnedMarketplaceLane.source.publicationFiles,
    [".claude-plugin/icon.png", ...iconlessMarketplaceLane.source.publicationFiles]);
  const { activation } = pinnedMarketplaceLane;
  assert.equal(activation.state, "published_pending_acceptance");
  assert.equal(activation.firstPartyGuideDecision.status, "pending");
  assert.equal(activation.marketplaceUiSwitchAllowed, false);
  const [repositoryEvidence, ...accountEvidence] = activation.evidence;
  assert.equal(repositoryEvidence.status, "pass");
  assert.equal(repositoryEvidence.revision, "4c12e53dd65bf6c638803d1c10e0dd13d10f99b5");
  assert.equal(repositoryEvidence.treeSha256, "7079b040090d195b712382ea7b719155d38434fd60aebff9eec66e546d9f63a4");
  assert.equal(repositoryEvidence.candidateVersion, "1.2.1");
  assert.equal(repositoryEvidence.candidateSha256, digest);
  assert.equal(repositoryEvidence.verifiedAt, "2026-12-05T15:09:09.437Z");
  assert.ok(accountEvidence.every(({ status }) => status === "pending"));
});

test("published 1.2.0 retains its archive, repository revision and pending real-account checks", () => {
  const pinnedMarketplaceLane = iconlessMarketplaceLane;
  const pinnedBaseline = iconlessBaseline;
  validateClaudeMarketplaceLane(pinnedMarketplaceLane);
  const digest = "01dda76db9e6fa64a1e95154208321febb6869ef5c86d9a1a94721ee33a64f2f";
  const bytes = readFileSync(resolve(repositoryRoot,
    `backend/src/main/resources/claude-plugin-publication/skillpilot-coach/1.2.0/sha256-${digest}/skillpilot-coach-1.2.0.plugin`));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
  assert.equal(bytes.length, 51740);
  assert.equal(pinnedBaseline.pluginIdentity, "skillpilot-coach");
  assert.equal(pinnedBaseline.pluginVersion, "1.2.0");
  assert.equal(pinnedBaseline.archive.sha256, digest);
  assert.equal(pinnedBaseline.archive.bytes, 51740);
  assert.equal(pinnedMarketplaceLane.plugin.directInstallSha256, digest);
  const { activation } = pinnedMarketplaceLane;
  assert.equal(activation.state, "published_pending_acceptance");
  assert.equal(activation.firstPartyGuideDecision.status, "pending");
  assert.equal(activation.marketplaceUiSwitchAllowed, false);
  const [repositoryEvidence, ...accountEvidence] = activation.evidence;
  assert.equal(repositoryEvidence.status, "pass");
  assert.equal(repositoryEvidence.revision, "811aeaa23306a0c3e4f6bda047f3996bde2886a7");
  assert.equal(repositoryEvidence.treeSha256, "baa4b819308467fe71e400bb27ca057b5f25f6612f816ccb11f23ebab82c99fc");
  assert.equal(repositoryEvidence.candidateVersion, "1.2.0");
  assert.equal(repositoryEvidence.candidateSha256, digest);
  assert.equal(repositoryEvidence.verifiedAt, "2026-12-04T14:26:51.567Z");
  assert.ok(accountEvidence.every(({ status }) => status === "pending"));
});

test("published 1.1.16 retains its archive, repository revision and pending real-account checks", () => {
  const pinnedMarketplaceLane = earlierNameMarketplaceLane;
  const pinnedBaseline = earlierNameBaseline;
  validateClaudeMarketplaceLane(pinnedMarketplaceLane);
  const digest = "94e870d362e2e4c003b323a56c15d19e08a7b3aa13b316cd628279ac98d47779";
  const bytes = readFileSync(resolve(repositoryRoot,
    `backend/src/main/resources/claude-plugin-publication/skillpilot-coach-v1/1.1.16/sha256-${digest}/skillpilot-coach-v1-1.1.16.plugin`));
  assert.equal(pinnedBaseline.pluginIdentity, "skillpilot-coach-v1");
  assert.equal(pinnedBaseline.pluginVersion, "1.1.16");
  assert.equal(pinnedBaseline.archive.sha256, digest);
  assert.equal(pinnedBaseline.archive.bytes, 50819);
  assert.equal(bytes.length, 50819);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
  const { activation } = pinnedMarketplaceLane;
  assert.equal(pinnedMarketplaceLane.plugin.name, "skillpilot-coach-v1");
  assert.equal(pinnedMarketplaceLane.plugin.directInstallSha256, digest);
  assert.equal(activation.state, "published_pending_acceptance");
  assert.equal(activation.firstPartyGuideDecision.status, "pending");
  assert.equal(activation.marketplaceUiSwitchAllowed, false);
  const [repositoryEvidence, ...accountEvidence] = activation.evidence;
  assert.equal(repositoryEvidence.status, "pass");
  assert.equal(repositoryEvidence.revision, "73202766e5ccd563561d143321bed06d5a133f59");
  assert.equal(repositoryEvidence.treeSha256, "c21c552d4319b44742fe8e5f62fc9144df2103053d5385500ff4fc0d553d17e5");
  assert.equal(repositoryEvidence.candidateVersion, "1.1.16");
  assert.equal(repositoryEvidence.candidateSha256, digest);
  assert.equal(repositoryEvidence.verifiedAt, "2026-11-29T09:00:40.270Z");
  assert.ok(accountEvidence.every(({ status }) => status === "pending"));
});

test("published 1.1.15 retains its archive, repository revision and pending real-account checks", () => {
  const historical = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
    "release/history/1.1.15/marketplace-publication.json"), "utf8"));
  const baseline = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
    "release/history/1.1.15/contract-baseline.json"), "utf8"));
  validateClaudeMarketplaceLane(historical);
  const digest = "bec6045dbba0e399b01b223901527083a1c5c437d522211dd1c06f049aba3acb";
  const bytes = readFileSync(resolve(repositoryRoot,
    `backend/src/main/resources/claude-plugin-publication/skillpilot-coach-v1/1.1.15/sha256-${digest}/skillpilot-coach-v1-1.1.15.plugin`));
  assert.equal(baseline.pluginVersion, "1.1.15");
  assert.equal(baseline.archive.sha256, digest);
  assert.equal(baseline.archive.bytes, 47454);
  assert.equal(bytes.length, 47454);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
  const { activation } = historical;
  assert.equal(historical.plugin.directInstallSha256, digest);
  assert.equal(activation.state, "published_pending_acceptance");
  assert.equal(activation.firstPartyGuideDecision.status, "pending");
  assert.equal(activation.marketplaceUiSwitchAllowed, false);
  const [repositoryEvidence, ...accountEvidence] = activation.evidence;
  assert.equal(repositoryEvidence.status, "pass");
  assert.equal(repositoryEvidence.revision, "deb770b78978ad0afe1e1f99d1585f8cb290a76d");
  assert.equal(repositoryEvidence.treeSha256, "ef53ba5c07db031d57719e2e0a5390b7f450d70a06207a2d59235b5f4cfd26d2");
  assert.equal(repositoryEvidence.candidateVersion, "1.1.15");
  assert.equal(repositoryEvidence.candidateSha256, digest);
  assert.equal(repositoryEvidence.verifiedAt, "2026-11-19T21:54:02.696Z");
  assert.ok(accountEvidence.every(({ status }) => status === "pending"));
});

test("published 1.1.14 retains its archive, repository revision and pending real-account checks", () => {
  const historical = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
    "release/history/1.1.14/marketplace-publication.json"), "utf8"));
  const baseline = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
    "release/history/1.1.14/contract-baseline.json"), "utf8"));
  validateClaudeMarketplaceLane(historical);
  const digest = "e957bf74c0a751605c9fcf86af0301b61d4d70cc3df019cadf15e8f2c134d3ee";
  const bytes = readFileSync(resolve(repositoryRoot,
    `backend/src/main/resources/claude-plugin-publication/skillpilot-coach-v1/1.1.14/sha256-${digest}/skillpilot-coach-v1-1.1.14.plugin`));
  assert.equal(baseline.pluginVersion, "1.1.14");
  assert.equal(baseline.archive.sha256, digest);
  assert.equal(baseline.archive.bytes, 47085);
  assert.equal(bytes.length, 47085);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), digest);
  assert.equal(historical.activation.state, "published_pending_acceptance");
  assert.equal(historical.activation.firstPartyGuideDecision.status, "pending");
  const [repository, ...accounts] = historical.activation.evidence;
  assert.equal(repository.status, "pass");
  assert.equal(repository.revision, "f3656f5ffc6b7341b166ac28a48032be48148458");
  assert.equal(repository.treeSha256, "cf636512209e08bf5c4af6cbb2fed43ddbb1b3d0b296e82a62deb9269550ac33");
  assert.equal(repository.candidateVersion, "1.1.14");
  assert.equal(repository.candidateSha256, digest);
  assert.equal(repository.verifiedAt, "2026-11-19T08:54:02.000Z");
  assert.ok(accounts.every(({ status }) => status === "pending"));
});

test("an unpinned future candidate cannot use the published workflow export", () => {
  withOutput(({ root, outputRoot }) => {
    const futureLane = withoutPublicationEvidence(currentMarketplaceLane);
    futureLane.plugin.version = "1.2.3";
    const lanePath = resolve(root, "ai/claude/plugin/skillpilot-coach-v1/release/marketplace-publication.json");
    mkdirSync(dirname(lanePath), { recursive: true });
    writeFileSync(lanePath, JSON.stringify(futureLane));
    assert.throws(() => prepareCurrentMarketplace({ repositoryRoot: root, outputRoot }),
      /export version 1\.2\.3 does not match pinned template version 1\.2\.2/u);
  });
});

test("published 1.1.13 keeps its immutable archive, dossier and repository binding", () => {
  const pinnedMarketplaceLane = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
    "release/history/1.1.13/marketplace-publication.json"), "utf8"));
  const pinnedBaseline = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
    "release/history/1.1.13/contract-baseline.json"), "utf8"));
  validateClaudeMarketplaceLane(pinnedMarketplaceLane);
  assert.equal(pinnedMarketplaceLane.activation.state, "published_pending_acceptance");
  assert.equal(pinnedBaseline.pluginVersion, "1.1.13");
  const digest = "0e99b10635c0a97a43d5f6fbdc0fa437b6da68bb0483515fdf8230e0764090cd";
  const archive = readFileSync(resolve(repositoryRoot,
    `backend/src/main/resources/claude-plugin-publication/skillpilot-coach-v1/1.1.13/sha256-${digest}/skillpilot-coach-v1-1.1.13.plugin`));
  assert.equal(archive.length, 46595);
  assert.equal(createHash("sha256").update(archive).digest("hex"), digest);
  assert.equal(pinnedBaseline.archive.bytes, 46595);
  assert.equal(pinnedBaseline.archive.sha256, digest);
  assert.equal(pinnedMarketplaceLane.activation.evidence[0].revision,
    "803cdbf462465c8686f2b7894a9ddfbdf1ec50b7");
  assert.equal(pinnedMarketplaceLane.activation.evidence[0].treeSha256,
    "1ffa2ec07f543b13a4d7111dc4317ff19ebd93290887d1cb924201771caae05f");
  assert.equal(pinnedMarketplaceLane.plugin.directInstallSha256, digest);
  assert.equal(pinnedMarketplaceLane.activation.evidence[0].candidateSha256, digest);
  assert.equal(pinnedMarketplaceLane.activation.evidence[0].candidateVersion, "1.1.13");
});

test("published 1.1.12 keeps its immutable archive, dossier and repository binding", () => {
  const pinnedMarketplaceLane = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
    "release/history/1.1.12/marketplace-publication.json"), "utf8"));
  const pinnedBaseline = JSON.parse(readFileSync(resolve(canonicalPluginRoot,
    "release/history/1.1.12/contract-baseline.json"), "utf8"));
  validateClaudeMarketplaceLane(pinnedMarketplaceLane);
  assert.equal(pinnedMarketplaceLane.activation.state, "published_pending_acceptance");
  assert.equal(pinnedBaseline.pluginVersion, "1.1.12");
  const digest = "d4d2f22a551bfd044d2eeaa36495fe96d62bc588552effecaef213a4e148afc0";
  const archive = readFileSync(resolve(repositoryRoot,
    `backend/src/main/resources/claude-plugin-publication/skillpilot-coach-v1/1.1.12/sha256-${digest}/skillpilot-coach-v1-1.1.12.plugin`));
  assert.equal(archive.length, 43272);
  assert.equal(createHash("sha256").update(archive).digest("hex"), digest);
  assert.equal(pinnedBaseline.archive.sha256, digest);
  assert.equal(pinnedMarketplaceLane.plugin.directInstallSha256, digest);
  assert.equal(pinnedMarketplaceLane.activation.evidence[0].candidateSha256, digest);
  assert.equal(pinnedMarketplaceLane.activation.evidence[0].candidateVersion, "1.1.12");
});

test("source CI always checks the marketplace and exports only an eligible candidate", () => {
  const workflow = readFileSync(resolve(repositoryRoot,
    ".github/workflows/claude-marketplace.yml"), "utf8");
  const checkoutPaths = workflow.match(/          sparse-checkout: \|\n((?:            [^\n]+\n)+)/u)?.[1]
    .trim().split(/\s+/u);
  assert.deepEqual(checkoutPaths, [".github/workflows", "ai/claude", "backend", "scripts"],
    "Marketplace CI needs the release dependency closure without the full curriculum/media checkout");
  assert.doesNotMatch(workflow, /sparse-checkout-cone-mode:\s*false/u,
    "Cone mode must retain root LICENSE and release metadata");
  const checkStep = workflow.split("      - name: Test and verify marketplace state\n")[1]
    ?.split("      - name: Reproduce eligible marketplace export\n")[0];
  const exportStep = workflow.split("      - name: Reproduce eligible marketplace export\n")[1];
  assert.ok(checkStep, "Marketplace check step is missing");
  assert.ok(exportStep, "Conditional Marketplace export step is missing");
  assert.match(checkStep, /        id: marketplace_state\n/u);
  assert.match(checkStep, /node --test scripts\/claude_marketplace_release\.test\.mjs/u);
  assert.match(checkStep, /node scripts\/claude_marketplace_release\.mjs check/u);
  assert.doesNotMatch(checkStep, /claude_marketplace_release\.mjs (?:prepare|validate-cli|smoke-local)/u);
  assert.match(exportStep, /        if: steps\.marketplace_state\.outputs\.export_ready == 'true'\n/u);
  for (const action of ["prepare", "validate-cli", "smoke-local"]) {
    assert.match(exportStep, new RegExp("node scripts/claude_marketplace_release\\.mjs " + action, "u"));
  }

  // The pinned 1.2.2 is the candidate, so its export is reproduced.
  const current = runSourceWorkflowGate(checkStep);
  assert.equal(current.status, 0, current.stderr);
  assert.equal(current.output, "export_ready=true\n");

  const pending = runSourceWorkflowGate(checkStep,
    "{ version: '1.1.16', pendingCandidateVersion: loadClaudeMarketplaceLane().plugin.version, outputRoot: null }"); // a later candidate over an earlier pin
  assert.equal(pending.status, 0, pending.stderr);
  assert.equal(pending.output, "export_ready=false\n");

  const eligible = runSourceWorkflowGate(checkStep,
    "{ version: loadClaudeMarketplaceLane().plugin.version, pendingCandidateVersion: undefined, outputRoot: '/tmp/eligible' }");
  assert.equal(eligible.status, 0, eligible.stderr);
  assert.equal(eligible.output, "export_ready=true\n");

  const malformed = runSourceWorkflowGate(checkStep,
    "{ version: loadClaudeMarketplaceLane().plugin.version, pendingCandidateVersion: 'wrong', outputRoot: null }");
  assert.notEqual(malformed.status, 0);
  assert.match(malformed.stderr, /inconsistent export state/u);
  assert.equal(malformed.output, "");

  const missingOutput = runSourceWorkflowGate(checkStep,
    "{ version: loadClaudeMarketplaceLane().plugin.version, pendingCandidateVersion: undefined, outputRoot: '' }");
  assert.notEqual(missingOutput.status, 0);
  assert.match(missingOutput.stderr, /inconsistent export state/u);
  assert.equal(missingOutput.output, "");
});

function runSourceWorkflowGate(checkStep, checkedOverride = null) {
  const match = checkStep.match(/node --input-type=module <<'NODE'\n([\s\S]+?)\n          NODE\n/u);
  assert.ok(match, "Marketplace state step must run the typed check result gate");
  let code = match[1].replace(/^          /gmu, "");
  if (checkedOverride !== null) {
    assert.ok(code.includes("const checked = checkClaudeMarketplace();"));
    code = code.replace("const checked = checkClaudeMarketplace();",
      "const checked = " + checkedOverride + ";");
  }
  const outputRoot = mkdtempSync(resolve(tmpdir(), "skillpilot-marketplace-ci-gate-"));
  const outputPath = resolve(outputRoot, "github-output");
  try {
    writeFileSync(outputPath, "");
    const result = spawnSync(process.execPath, ["--input-type=module"], {
      cwd: repositoryRoot,
      input: code,
      encoding: "utf8",
      env: { ...process.env, GITHUB_OUTPUT: outputPath },
    });
    return {
      status: result.status,
      stderr: result.stderr,
      output: readFileSync(outputPath, "utf8"),
    };
  } finally {
    rmSync(outputRoot, { recursive: true, force: true });
  }
}

function withOutput(callback, { prepareDirectory = false } = {}) {
  const root = mkdtempSync(resolve(tmpdir(), "skillpilot-marketplace-test-"));
  const outputRoot = resolve(root, "skillpilot-claude-marketplace");
  try {
    if (prepareDirectory) mkdirSync(outputRoot);
    callback({ root, outputRoot, repositoryRoot: exportFixture.root });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function runWorkflowPackageGate(
  outputRoot, artifactPath, workflow = exportFixture.workflow, canonicalRoot = null,
) {
  const match = workflow.match(/<<'NODE'\n([\s\S]+?)\n          NODE\n/u);
  assert.ok(match, "Workflow must contain the executable pinned package gate");
  const code = match[1].replace(/^          /gmu, "");
  const temporaryRoot = canonicalRoot === null
    ? mkdtempSync(resolve(dirname(artifactPath), "pinned-source-"))
    : null;
  try {
    const sourceRoot = temporaryRoot === null
      ? canonicalRoot
      : copyFixtureCanonicalSource(resolve(temporaryRoot, "source"));
    return spawnSync(process.execPath, ["--input-type=module", "-", sourceRoot, artifactPath], {
      cwd: outputRoot,
      encoding: "utf8",
      input: code,
    });
  } finally {
    if (temporaryRoot !== null) rmSync(temporaryRoot, { recursive: true, force: true });
  }
}

function copyFixtureCanonicalSource(destination) {
  cpSync(exportFixture.pluginRoot, destination, { recursive: true });
  return destination;
}

function withoutPublicationEvidence(source) {
  const lane = structuredClone(source);
  lane.activation.state = "prepared_not_published";
  lane.activation.firstPartyUiRoute = "controlled_direct_install_beta";
  lane.activation.marketplaceUiSwitchAllowed = false;
  for (const record of [lane.activation.firstPartyGuideDecision, ...lane.activation.evidence]) {
    for (const key of Object.keys(record)) {
      if (key !== "id") record[key] = key === "status" ? "pending" : null;
    }
  }
  return lane;
}

async function createExportFixture() {
  const root = mkdtempSync(resolve(tmpdir(), "skillpilot-synthetic-marketplace-source-"));
  const pluginRoot = resolve(root, "ai/claude/plugin/skillpilot-coach-v1");
  const templateRoot = resolve(root, "ai/claude/marketplace/skillpilot-marketplace");
  try {
    cpSync(canonicalPluginRoot, pluginRoot, { recursive: true });
    cpSync(resolve(repositoryRoot, "ai/claude/marketplace/skillpilot-marketplace"),
      templateRoot, { recursive: true });
    cpSync(resolve(repositoryRoot, "LICENSE"), resolve(root, "LICENSE"));
    const privacyPath = "backend/src/main/resources/claude-connector-v1/privacy.html";
    mkdirSync(dirname(resolve(root, privacyPath)), { recursive: true });
    cpSync(resolve(repositoryRoot, privacyPath), resolve(root, privacyPath));
    const baseline = JSON.parse(readFileSync(resolve(pluginRoot, "release/contract-baseline.json"), "utf8"));
    assert.equal(baseline.pluginVersion, currentMarketplaceLane.plugin.version);
    // No repository publication or real-client acceptance is fabricated by this fixture.
    writeFileSync(resolve(pluginRoot, "release/marketplace-publication.json"),
      `${JSON.stringify(withoutPublicationEvidence(currentMarketplaceLane), null, 2)}\n`);
    const sourceHash = createHash("sha256");
    const paths = [];
    function collect(directory, prefix = "") {
      for (const name of readdirSync(directory).sort()) {
        const path = prefix ? `${prefix}/${name}` : name;
        const absolute = resolve(directory, name);
        const stat = lstatSync(absolute);
        assert.ok(!stat.isSymbolicLink(), `Fixture source must not contain symlinks: ${path}`);
        if (stat.isDirectory()) collect(absolute, path);
        else {
          assert.ok(stat.isFile());
          paths.push(path);
        }
      }
    }
    collect(pluginRoot);
    for (const path of paths.sort()) {
      sourceHash.update(path).update("\0")
        .update(createHash("sha256").update(readFileSync(resolve(pluginRoot, path))).digest("hex"))
        .update("\0");
    }
    const syntheticSourceDigest = sourceHash.digest("hex");
    const syntheticRevision = "1".repeat(40);
    const pinnedSourceDigest = "ae398740be6e1aaf4fb87f70c89ed73c9a9f99a01ac221234cdd070ce0e3193a";
    // A candidate that changes the plugin name moves only the export paths, the archive
    // names and the installation name; the source folder keeps its path. With the pin on
    // the candidate's own name this changes nothing.
    const withCandidateName = (text) => text
      .replaceAll(`plugins/${pinnedPluginName}`, `plugins/${candidatePluginName}`)
      .replaceAll(`\${RUNNER_TEMP}/${pinnedPluginName}-`, `\${RUNNER_TEMP}/${candidatePluginName}-`)
      .replaceAll(`${pinnedPluginName}@`, `${candidatePluginName}@`);
    const workflow = withCandidateName(marketplaceWorkflow
      .replaceAll(pinnedCanonicalRevision, syntheticRevision)
      .replaceAll(pinnedSourceDigest, syntheticSourceDigest)
      .replaceAll(pinnedBaseline.pluginVersion, baseline.pluginVersion)
      .replaceAll(pinnedBaseline.archive.sha256, baseline.archive.sha256)
      .replaceAll(String(pinnedBaseline.archive.bytes), String(baseline.archive.bytes)));
    assert.ok(workflow.includes("sparse-checkout: ai/claude/plugin/skillpilot-coach-v1"));
    writeFileSync(resolve(templateRoot, "validate.yml"), workflow);
    const fixtureManifestPath = resolve(templateRoot, "marketplace.json");
    const fixtureManifest = JSON.parse(readFileSync(fixtureManifestPath, "utf8"));
    assert.equal(fixtureManifest.plugins[0].name, pinnedPluginName);
    fixtureManifest.plugins[0].name = candidatePluginName;
    fixtureManifest.plugins[0].displayName = "SkillPilot Coach";
    fixtureManifest.plugins[0].source = currentMarketplaceLane.plugin.source;
    writeFileSync(fixtureManifestPath, `${JSON.stringify(fixtureManifest, null, 2)}\n`);
    for (const filename of ["README.md", "CHANGELOG.md"]) {
      const path = resolve(templateRoot, filename);
      writeFileSync(path, withCandidateName(readFileSync(path, "utf8")
        .replaceAll(pinnedBaseline.pluginVersion, baseline.pluginVersion)));
    }

    // Exercise the real release implementation with fixture-only source/archive pins.
    // The production module keeps the actual committed source pin unchanged.
    let moduleSource = readFileSync(resolve(scriptRoot, "claude_marketplace_release.mjs"), "utf8");
    for (const [constant, before, afterValue] of [
      ["canonicalSourceRevision", pinnedCanonicalRevision, syntheticRevision],
      ["canonicalSourceTreeSha256", pinnedSourceDigest, syntheticSourceDigest],
      ["pinnedTemplateVersion", pinnedBaseline.pluginVersion, baseline.pluginVersion],
    ]) {
      const declaration = `const ${constant} = ${JSON.stringify(before)};`;
      assert.equal(moduleSource.split(declaration).length, 2, `Exactly one ${constant} pin must exist`);
      moduleSource = moduleSource.replace(declaration, `const ${constant} = ${JSON.stringify(afterValue)};`);
    }
    const archiveSizePin = `assert.equal(baseline.archive.bytes, ${pinnedBaseline.archive.bytes}, "Pinned dossier archive bytes");`;
    assert.equal(moduleSource.split(archiveSizePin).length, 2, "Exactly one archive-size pin must exist");
    moduleSource = moduleSource.replace(archiveSizePin,
      `assert.equal(baseline.archive.bytes, ${baseline.archive.bytes}, "Pinned dossier archive bytes");`);
    const fixtureScripts = resolve(root, "scripts");
    mkdirSync(fixtureScripts);
    for (const dependency of ["claude_direct_install_beta_release.mjs", "check_claude_plugin_v1_release.mjs"]) {
      symlinkSync(resolve(scriptRoot, dependency), resolve(fixtureScripts, dependency));
    }
    const modulePath = resolve(fixtureScripts, "claude_marketplace_release.mjs");
    writeFileSync(modulePath, moduleSource);
    const runtime = await import(pathToFileURL(modulePath));
    runtime.validateClaudeMarketplaceWorkflow(workflow, currentMarketplaceLane, pluginRoot);
    return { root, pluginRoot, baseline, workflow, runtime };
  } catch (error) {
    rmSync(root, { recursive: true, force: true });
    throw error;
  }
}
