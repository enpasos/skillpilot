import { createHash, randomBytes } from "node:crypto";
import {
  existsSync,
  linkSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { buildClaudePluginPackage } from "../ai/claude/plugin/skillpilot-coach-v1/build-package.mjs";
import { verifyHistoricalReleaseHistory } from "./check_claude_plugin_v1_release.mjs";

const scriptPath = fileURLToPath(import.meta.url);
const defaultRepositoryRoot = resolve(dirname(scriptPath), "..");
const laneRelativePath =
  "ai/claude/plugin/skillpilot-coach-v1/release/direct-install-beta.json";
const packageRelativeRoot = "ai/claude/plugin/skillpilot-coach-v1";
const manifestRelativePath = `${packageRelativeRoot}/.claude-plugin/plugin.json`;
const exactClientEvidenceRelativeRoot =
  `${packageRelativeRoot}/release/evidence/controlled-direct-install-beta`;
const privacyEvidenceRelativeRoot = exactClientEvidenceRelativeRoot;
const privacyNoticeRelativePath =
  "backend/src/main/resources/claude-connector-v1/privacy.html";
const expectedPublicationRoot =
  "backend/src/main/resources/claude-plugin-publication";
const expectedDownloadBasePath = "/api/public/claude/plugins";
// The plugin's published name. Versions before 1.2.0 were published as
// skillpilot-coach-v1 and name the endpoint served until the one-time cutover
// of December 2026; their dossiers and archives are immutable history.
export const claudePluginId = "skillpilot-coach";
export const earlierClaudePluginId = "skillpilot-coach-v1";
export const publishedClaudePluginIds = [claudePluginId, earlierClaudePluginId];
const firstVersionOfClaudePluginId = [1, 2, 0];

export function claudePluginIdOfVersion(version) {
  assertSemanticVersion(version, "Claude plugin version");
  const parts = version.split(".").map(Number);
  for (const [index, first] of firstVersionOfClaudePluginId.entries()) {
    if (parts[index] !== first) {
      return parts[index] > first ? claudePluginId : earlierClaudePluginId;
    }
  }
  return claudePluginId;
}
const expectedPublicOrigin = "https://skillpilot.com";
const expectedControlledEvidence = new Map([
  ["local-package-structural-and-unit-validation", "local_validation"],
  ["local-reproducible-plugin-archive", "local_validation"],
  ["first-party-guided-plugin-setup", "local_validation"],
  ["real-client-claude-pro-web-direct-install", "real_client"],
  ["real-client-claude-pro-android-account-use", "real_client"],
  ["real-client-claude-pro-android-voice-mode", "real_client"],
]);
const expectedOpenPublicBlockers = new Set([
  "privacy-approval",
  "legal-approval",
  "support-readiness",
  "exact-client-acceptance",
]);
const exactClientBlockerId = "exact-client-acceptance";
const privacyBlockerId = "privacy-approval";
const expectedExactClientChecks = [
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
];
const expectedPrivacyChecks = [
  "bilingual-de-en-complete",
  "controller-and-support-disclosed",
  "age-and-anthropic-boundary-disclosed",
  "session-identifier-and-oauth-boundary-accurate",
  "daily-plan-subject-counts-without-plan-identifiers",
  "data-retention-and-revocation-accurate",
  "static-page-security-and-no-tracking",
];
const compareCodeUnits = (left, right) =>
  left < right ? -1 : left > right ? 1 : 0;

export function loadDirectInstallBetaLane(repositoryRoot = defaultRepositoryRoot) {
  const lanePath = resolveWithin(
    repositoryRoot,
    laneRelativePath,
    "Direct-install beta lane",
  );
  assertRegularFile(lanePath, "Direct-install beta lane");
  const lane = readJson(lanePath, "Direct-install beta lane");
  validateDirectInstallBetaLane(lane);
  const evidenceRelativePath = exactClientEvidenceRelativePath(
    lane.candidate.version,
  );
  const evidencePath = resolveWithin(
    repositoryRoot,
    evidenceRelativePath,
    "Direct-install exact-client evidence",
  );
  assertRegularFile(evidencePath, "Direct-install exact-client evidence");
  const evidence = readJson(
    evidencePath,
    "Direct-install exact-client evidence",
  );
  validateDirectInstallBetaExactClientEvidence(evidence, lane);
  validateExactClientEvidenceBinding(lane, evidence, evidenceRelativePath);
  const privacyEvidencePath = privacyEvidenceRelativePath(
    lane.candidate.version,
  );
  const resolvedPrivacyEvidencePath = resolveWithin(
    repositoryRoot,
    privacyEvidencePath,
    "Direct-install privacy evidence",
  );
  assertRegularFile(
    resolvedPrivacyEvidencePath,
    "Direct-install privacy evidence",
  );
  const privacyEvidence = readJson(
    resolvedPrivacyEvidencePath,
    "Direct-install privacy evidence",
  );
  validateDirectInstallBetaPrivacyEvidence(
    privacyEvidence,
    lane,
    repositoryRoot,
  );
  validatePrivacyEvidenceBinding(lane, privacyEvidence, privacyEvidencePath);
  return lane;
}

export function validateDirectInstallBetaLane(lane) {
  assertRecord(lane, "Direct-install beta lane");
  assertExactKeys(
    lane,
    [
      "schemaVersion",
      "lane",
      "channel",
      "officialDistribution",
      "publication",
      "candidate",
      "plugin",
      "planSemantics",
      "requirements",
      "readiness",
    ],
    "Direct-install beta lane",
  );
  assertEqual(lane.schemaVersion, 1, "lane.schemaVersion");
  assertEqual(lane.lane, "controlled_direct_install_beta", "lane.lane");
  assertEqual(lane.channel, "beta", "lane.channel");

  assertRecord(lane.officialDistribution, "lane.officialDistribution");
  assertExactKeys(
    lane.officialDistribution,
    ["anthropicConsole", "connectorsDirectory"],
    "lane.officialDistribution",
  );
  assertEqual(
    lane.officialDistribution.anthropicConsole,
    "deferred",
    "lane.officialDistribution.anthropicConsole",
  );
  assertEqual(
    lane.officialDistribution.connectorsDirectory,
    "deferred",
    "lane.officialDistribution.connectorsDirectory",
  );

  assertRecord(lane.publication, "lane.publication");
  assertExactKeys(
    lane.publication,
    ["resourceRoot", "downloadBasePath", "accessModel"],
    "lane.publication",
  );
  assertEqual(
    lane.publication.resourceRoot,
    expectedPublicationRoot,
    "lane.publication.resourceRoot",
  );
  assertEqual(
    lane.publication.downloadBasePath,
    expectedDownloadBasePath,
    "lane.publication.downloadBasePath",
  );
  assertEqual(
    lane.publication.accessModel,
    "first_party_guided_beta",
    "lane.publication.accessModel",
  );

  assertRecord(lane.candidate, "lane.candidate");
  assertExactKeys(lane.candidate, ["version", "sha256"], "lane.candidate");
  assertSemanticVersion(lane.candidate.version, "lane.candidate.version");
  if (!/^[0-9a-f]{64}$/u.test(lane.candidate.sha256)) {
    throw new Error("lane.candidate.sha256 must be a lowercase SHA-256 digest.");
  }

  assertRecord(lane.plugin, "lane.plugin");
  assertExactKeys(
    lane.plugin,
    [
      "id",
      "name",
      "status",
      "sourceUrl",
      "privacyUrl",
      "termsUrl",
      "supportEmail",
    ],
    "lane.plugin",
  );
  assertEqual(
    lane.plugin.id,
    claudePluginIdOfVersion(lane.candidate.version),
    "lane.plugin.id",
  );
  assertNonEmptyString(lane.plugin.name, "lane.plugin.name");
  assertEqual(lane.plugin.status, "beta", "lane.plugin.status");
  assertHttpsUrl(lane.plugin.sourceUrl, "lane.plugin.sourceUrl");
  assertHttpsUrl(lane.plugin.privacyUrl, "lane.plugin.privacyUrl");
  assertHttpsUrl(lane.plugin.termsUrl, "lane.plugin.termsUrl");
  assertSupportEmail(lane.plugin.supportEmail, "lane.plugin.supportEmail");

  assertRecord(lane.planSemantics, "lane.planSemantics");
  assertExactKeys(
    lane.planSemantics,
    ["supportBaseline", "technicalRequirement"],
    "lane.planSemantics",
  );
  assertEqual(
    lane.planSemantics.supportBaseline,
    "claude_pro",
    "lane.planSemantics.supportBaseline",
  );
  assertEqual(
    lane.planSemantics.technicalRequirement,
    "paid_claude_plan",
    "lane.planSemantics.technicalRequirement",
  );

  validateRequirements(lane.requirements, "lane.requirements");
  assertEqual(lane.requirements.plan, "claude-pro", "lane.requirements.plan");
  assertEqual(
    lane.requirements.installSurface,
    "claude-web",
    "lane.requirements.installSurface",
  );
  assertEqual(
    lane.requirements.testedSurfaces.length,
    0,
    "lane.requirements.testedSurfaces.length",
  );
  assertEqual(lane.requirements.voiceMode, false, "lane.requirements.voiceMode");

  assertRecord(lane.readiness, "lane.readiness");
  assertExactKeys(
    lane.readiness,
    [
      "controlledBetaReady",
      "guidedFirstPartyBetaReady",
      "openPublicBetaReady",
      "controlledBetaEvidence",
      "openPublicBetaBlockers",
    ],
    "lane.readiness",
  );
  assertBoolean(
    lane.readiness.controlledBetaReady,
    "lane.readiness.controlledBetaReady",
  );
  assertBoolean(
    lane.readiness.guidedFirstPartyBetaReady,
    "lane.readiness.guidedFirstPartyBetaReady",
  );
  assertBoolean(
    lane.readiness.openPublicBetaReady,
    "lane.readiness.openPublicBetaReady",
  );

  const controlledEvidence = lane.readiness.controlledBetaEvidence;
  if (!Array.isArray(controlledEvidence)) {
    throw new Error("lane.readiness.controlledBetaEvidence must be an array.");
  }
  assertExactIdentifierSet(
    controlledEvidence,
    expectedControlledEvidence.keys(),
    "lane.readiness.controlledBetaEvidence",
  );
  for (const evidence of controlledEvidence) {
    assertRecord(evidence, `controlled evidence ${String(evidence?.id)}`);
    assertExactKeys(
      evidence,
      ["id", "kind", "status", "evidenceRef"],
      `controlled evidence ${String(evidence.id)}`,
    );
    const expectedKind = expectedControlledEvidence.get(evidence.id);
    assertEqual(
      evidence.kind,
      expectedKind,
      `controlled evidence ${evidence.id}.kind`,
    );
    assertOneOf(
      evidence.status,
      ["pass", "pending"],
      `controlled evidence ${evidence.id}.status`,
    );
    if (evidence.status === "pending") {
      assertEqual(
        evidence.evidenceRef,
        null,
        `pending controlled evidence ${evidence.id}.evidenceRef`,
      );
    } else {
      assertNonEmptyString(
        evidence.evidenceRef,
        `passing controlled evidence ${evidence.id}.evidenceRef`,
      );
    }
  }
  const derivedControlledBetaReady = controlledEvidence.every(
    ({ status }) => status === "pass",
  );
  assertEqual(
    lane.readiness.controlledBetaReady,
    derivedControlledBetaReady,
    "lane.readiness.controlledBetaReady must be derived from every named local and real-client evidence",
  );
  assertEqual(
    lane.readiness.guidedFirstPartyBetaReady,
    derivedControlledBetaReady
      && lane.publication.accessModel === "first_party_guided_beta",
    "lane.readiness.guidedFirstPartyBetaReady must require the complete controlled evidence set and first-party guided access model",
  );

  const openPublicBlockers = lane.readiness.openPublicBetaBlockers;
  if (!Array.isArray(openPublicBlockers)) {
    throw new Error("lane.readiness.openPublicBetaBlockers must be an array.");
  }
  assertExactIdentifierSet(
    openPublicBlockers,
    expectedOpenPublicBlockers.values(),
    "lane.readiness.openPublicBetaBlockers",
  );
  for (const blocker of openPublicBlockers) {
    assertRecord(blocker, `open-public blocker ${String(blocker?.id)}`);
    assertExactKeys(
      blocker,
      ["id", "status", "evidenceRef"],
      `open-public blocker ${String(blocker.id)}`,
    );
    assertOneOf(
      blocker.status,
      ["pass", "pending"],
      `open-public blocker ${blocker.id}.status`,
    );
    if (blocker.status === "pending") {
      assertEqual(
        blocker.evidenceRef,
        null,
        `pending open-public blocker ${blocker.id}.evidenceRef`,
      );
    } else {
      assertNonEmptyString(
        blocker.evidenceRef,
        `passing open-public blocker ${blocker.id}.evidenceRef`,
      );
    }
  }
  const exactClientBlocker = openPublicBlockers.find(
    ({ id }) => id === exactClientBlockerId,
  );
  if (exactClientBlocker.status === "pass") {
    assertEqual(
      exactClientBlocker.evidenceRef,
      exactClientEvidenceRelativePath(lane.candidate.version),
      `passing open-public blocker ${exactClientBlockerId}.evidenceRef`,
    );
  }
  const privacyBlocker = openPublicBlockers.find(
    ({ id }) => id === privacyBlockerId,
  );
  if (privacyBlocker.status === "pass") {
    assertEqual(
      privacyBlocker.evidenceRef,
      privacyEvidenceRelativePath(lane.candidate.version),
      `passing open-public blocker ${privacyBlockerId}.evidenceRef`,
    );
  }
  const derivedOpenPublicBetaReady = openPublicBlockers.every(
    ({ status }) => status === "pass",
  );
  assertEqual(
    lane.readiness.openPublicBetaReady,
    derivedOpenPublicBetaReady,
    "lane.readiness.openPublicBetaReady must be derived from every named public-beta blocker",
  );
}

export function validateDirectInstallBetaExactClientEvidence(evidence, lane) {
  validateDirectInstallBetaLane(lane);
  assertRecord(evidence, "Direct-install exact-client evidence");
  assertExactKeys(
    evidence,
    [
      "schemaVersion",
      "id",
      "lane",
      "status",
      "candidate",
      "observedAt",
      "accountPlan",
      "clients",
      "fixtureKind",
      "checks",
      "externalEvidenceId",
      "externalEvidenceSha256",
      "redactionConfirmed",
      "approvedBy",
      "approvedAt",
    ],
    "Direct-install exact-client evidence",
  );
  assertEqual(evidence.schemaVersion, 1, "exact-client evidence.schemaVersion");
  assertEqual(
    evidence.id,
    `direct-install-exact-client-${lane.candidate.version}`,
    "exact-client evidence.id",
  );
  assertEqual(evidence.lane, lane.lane, "exact-client evidence.lane");

  assertRecord(evidence.candidate, "exact-client evidence.candidate");
  assertExactKeys(
    evidence.candidate,
    ["version", "sha256", "downloadUrl"],
    "exact-client evidence.candidate",
  );
  assertEqual(
    evidence.candidate.version,
    lane.candidate.version,
    "exact-client evidence candidate version",
  );
  assertEqual(
    evidence.candidate.sha256,
    lane.candidate.sha256,
    "exact-client evidence candidate SHA-256",
  );
  const expectedFilename = `${lane.plugin.id}-${lane.candidate.version}.plugin`;
  const expectedDownloadUrl = new URL(
    buildDownloadUrl(
      lane,
      lane.candidate.version,
      lane.candidate.sha256,
      expectedFilename,
    ),
    expectedPublicOrigin,
  ).href;
  assertEqual(
    evidence.candidate.downloadUrl,
    expectedDownloadUrl,
    "exact-client evidence candidate download URL",
  );

  assertEqual(
    evidence.accountPlan,
    lane.requirements.plan,
    "exact-client evidence.accountPlan",
  );
  assertEqual(
    evidence.fixtureKind,
    "synthetic_or_authorized_adult",
    "exact-client evidence.fixtureKind",
  );
  assertRecord(evidence.clients, "exact-client evidence.clients");
  assertExactKeys(
    evidence.clients,
    ["web", "android"],
    "exact-client evidence.clients",
  );
  assertRecord(evidence.clients.web, "exact-client evidence.clients.web");
  assertExactKeys(
    evidence.clients.web,
    ["browserVersion", "claudeModel", "claudeEffort", "thinkingMode"],
    "exact-client evidence.clients.web",
  );
  assertRecord(evidence.clients.android, "exact-client evidence.clients.android");
  assertExactKeys(
    evidence.clients.android,
    ["appVersion", "androidVersion", "claudeModel", "claudeEffort", "thinkingMode"],
    "exact-client evidence.clients.android",
  );

  if (!Array.isArray(evidence.checks)) {
    throw new Error("exact-client evidence.checks must be an array.");
  }
  assertJsonEqual(
    evidence.checks.map(({ id }) => id),
    expectedExactClientChecks,
    "exact-client evidence check identifiers",
  );
  for (const check of evidence.checks) {
    assertRecord(check, `exact-client evidence check ${String(check?.id)}`);
    assertExactKeys(
      check,
      ["id", "status"],
      `exact-client evidence check ${String(check.id)}`,
    );
    assertOneOf(
      check.status,
      ["pass", "pending"],
      `exact-client evidence check ${check.id}.status`,
    );
  }
  const derivedStatus = evidence.checks.every(({ status }) => status === "pass")
    ? "pass"
    : "pending";
  assertEqual(
    evidence.status,
    derivedStatus,
    "exact-client evidence.status must be derived from every named client check",
  );
  assertBoolean(
    evidence.redactionConfirmed,
    "exact-client evidence.redactionConfirmed",
  );

  if (evidence.status === "pending") {
    for (const [label, value] of [
      ["observedAt", evidence.observedAt],
      ["clients.web.browserVersion", evidence.clients.web.browserVersion],
      ["clients.web.claudeModel", evidence.clients.web.claudeModel],
      ["clients.web.claudeEffort", evidence.clients.web.claudeEffort],
      ["clients.web.thinkingMode", evidence.clients.web.thinkingMode],
      ["clients.android.appVersion", evidence.clients.android.appVersion],
      ["clients.android.androidVersion", evidence.clients.android.androidVersion],
      ["clients.android.claudeModel", evidence.clients.android.claudeModel],
      ["clients.android.claudeEffort", evidence.clients.android.claudeEffort],
      ["clients.android.thinkingMode", evidence.clients.android.thinkingMode],
      ["externalEvidenceId", evidence.externalEvidenceId],
      ["externalEvidenceSha256", evidence.externalEvidenceSha256],
      ["approvedBy", evidence.approvedBy],
      ["approvedAt", evidence.approvedAt],
    ]) {
      assertEqual(value, null, `pending exact-client evidence.${label}`);
    }
    assertEqual(
      evidence.redactionConfirmed,
      false,
      "pending exact-client evidence.redactionConfirmed",
    );
    return;
  }

  assertCanonicalTimestamp(evidence.observedAt, "exact-client evidence.observedAt");
  assertNonEmptyString(
    evidence.clients.web.browserVersion,
    "exact-client evidence.clients.web.browserVersion",
  );
  assertNonEmptyString(
    evidence.clients.web.claudeModel,
    "exact-client evidence.clients.web.claudeModel",
  );
  assertOneOf(
    evidence.clients.web.claudeEffort,
    ["low", "medium", "high", "xhigh", "max"],
    "exact-client evidence.clients.web.claudeEffort",
  );
  assertOneOf(
    evidence.clients.web.thinkingMode,
    ["on", "off"],
    "exact-client evidence.clients.web.thinkingMode",
  );
  assertNonEmptyString(
    evidence.clients.android.appVersion,
    "exact-client evidence.clients.android.appVersion",
  );
  assertNonEmptyString(
    evidence.clients.android.androidVersion,
    "exact-client evidence.clients.android.androidVersion",
  );
  assertNonEmptyString(
    evidence.clients.android.claudeModel,
    "exact-client evidence.clients.android.claudeModel",
  );
  assertOneOf(
    evidence.clients.android.claudeEffort,
    ["low", "medium", "high", "xhigh", "max"],
    "exact-client evidence.clients.android.claudeEffort",
  );
  assertOneOf(
    evidence.clients.android.thinkingMode,
    ["on", "off"],
    "exact-client evidence.clients.android.thinkingMode",
  );
  for (const key of ["claudeModel", "claudeEffort", "thinkingMode"]) {
    assertEqual(
      evidence.clients.android[key],
      evidence.clients.web[key],
      `passing exact-client evidence must use one common host profile: ${key}`,
    );
  }
  assertNonEmptyString(
    evidence.externalEvidenceId,
    "exact-client evidence.externalEvidenceId",
  );
  if (!/^[0-9a-f]{64}$/u.test(evidence.externalEvidenceSha256 ?? "")) {
    throw new Error(
      "exact-client evidence.externalEvidenceSha256 must be a lowercase SHA-256 digest.",
    );
  }
  assertEqual(
    evidence.redactionConfirmed,
    true,
    "passing exact-client evidence.redactionConfirmed",
  );
  assertNonEmptyString(evidence.approvedBy, "exact-client evidence.approvedBy");
  assertCanonicalTimestamp(evidence.approvedAt, "exact-client evidence.approvedAt");
  if (evidence.approvedAt < evidence.observedAt) {
    throw new Error(
      "exact-client evidence.approvedAt must not precede observedAt.",
    );
  }
}

function validateExactClientEvidenceBinding(
  lane,
  evidence,
  evidenceRelativePath,
) {
  const blocker = lane.readiness.openPublicBetaBlockers.find(
    ({ id }) => id === exactClientBlockerId,
  );
  assertEqual(
    blocker.status,
    evidence.status,
    "exact-client blocker and candidate evidence status",
  );
  assertEqual(
    blocker.evidenceRef,
    evidence.status === "pass" ? evidenceRelativePath : null,
    "exact-client blocker and candidate evidence reference",
  );
}

function exactClientEvidenceRelativePath(version) {
  assertSemanticVersion(version, "exact-client evidence candidate version");
  return `${exactClientEvidenceRelativeRoot}/${version}-exact-client.json`;
}

export function validateDirectInstallBetaPrivacyEvidence(
  evidence,
  lane,
  repositoryRoot = defaultRepositoryRoot,
) {
  validateDirectInstallBetaLane(lane);
  assertRecord(evidence, "Direct-install privacy evidence");
  assertExactKeys(
    evidence,
    [
      "schemaVersion",
      "id",
      "lane",
      "status",
      "candidate",
      "notice",
      "checks",
      "approvedBy",
      "approvedRole",
      "approvedAt",
    ],
    "Direct-install privacy evidence",
  );
  assertEqual(evidence.schemaVersion, 1, "privacy evidence.schemaVersion");
  assertEqual(
    evidence.id,
    `direct-install-privacy-approval-${lane.candidate.version}`,
    "privacy evidence.id",
  );
  assertEqual(evidence.lane, lane.lane, "privacy evidence.lane");
  assertOneOf(
    evidence.status,
    ["pass", "pending"],
    "privacy evidence.status",
  );

  assertRecord(evidence.candidate, "privacy evidence.candidate");
  assertExactKeys(
    evidence.candidate,
    ["version", "sha256"],
    "privacy evidence.candidate",
  );
  assertEqual(
    evidence.candidate.version,
    lane.candidate.version,
    "privacy evidence candidate version",
  );
  assertEqual(
    evidence.candidate.sha256,
    lane.candidate.sha256,
    "privacy evidence candidate SHA-256",
  );

  assertRecord(evidence.notice, "privacy evidence.notice");
  assertExactKeys(
    evidence.notice,
    ["sourcePath", "sourceSha256", "publicUrl", "languages"],
    "privacy evidence.notice",
  );
  assertEqual(
    evidence.notice.sourcePath,
    privacyNoticeRelativePath,
    "privacy evidence notice source path",
  );
  if (!/^[0-9a-f]{64}$/u.test(evidence.notice.sourceSha256 ?? "")) {
    throw new Error(
      "privacy evidence.notice.sourceSha256 must be a lowercase SHA-256 digest.",
    );
  }
  assertEqual(
    evidence.notice.publicUrl,
    lane.plugin.privacyUrl,
    "privacy evidence notice public URL",
  );
  assertJsonEqual(
    evidence.notice.languages,
    ["de", "en"],
    "privacy evidence notice languages",
  );
  const noticePath = resolveWithin(
    repositoryRoot,
    evidence.notice.sourcePath,
    "Privacy notice source",
  );
  assertRegularFile(noticePath, "Privacy notice source");
  const noticeBytes = readFileSync(noticePath);
  assertEqual(
    sha256(noticeBytes),
    evidence.notice.sourceSha256,
    "privacy evidence notice source SHA-256",
  );
  validateClaudePrivacyNotice(noticeBytes.toString("utf8"));

  if (!Array.isArray(evidence.checks)) {
    throw new Error("privacy evidence.checks must be an array.");
  }
  assertJsonEqual(
    evidence.checks.map(({ id }) => id),
    expectedPrivacyChecks,
    "privacy evidence check identifiers",
  );
  for (const check of evidence.checks) {
    assertRecord(check, `privacy evidence check ${String(check?.id)}`);
    assertExactKeys(
      check,
      ["id", "status"],
      `privacy evidence check ${String(check.id)}`,
    );
    assertOneOf(
      check.status,
      ["pass", "pending"],
      `privacy evidence check ${check.id}.status`,
    );
  }
  const derivedStatus = evidence.checks.every(({ status }) => status === "pass")
    ? "pass"
    : "pending";
  assertEqual(
    evidence.status,
    derivedStatus,
    "privacy evidence.status must be derived from every named privacy check",
  );

  if (evidence.status === "pending") {
    for (const [label, value] of [
      ["approvedBy", evidence.approvedBy],
      ["approvedRole", evidence.approvedRole],
      ["approvedAt", evidence.approvedAt],
    ]) {
      assertEqual(value, null, `pending privacy evidence.${label}`);
    }
    return;
  }

  assertNonEmptyString(evidence.approvedBy, "privacy evidence.approvedBy");
  assertNonEmptyString(evidence.approvedRole, "privacy evidence.approvedRole");
  assertCanonicalTimestamp(evidence.approvedAt, "privacy evidence.approvedAt");
}

function validatePrivacyEvidenceBinding(lane, evidence, evidenceRelativePath) {
  const blocker = lane.readiness.openPublicBetaBlockers.find(
    ({ id }) => id === privacyBlockerId,
  );
  assertEqual(
    blocker.status,
    evidence.status,
    "privacy blocker and candidate evidence status",
  );
  assertEqual(
    blocker.evidenceRef,
    evidence.status === "pass" ? evidenceRelativePath : null,
    "privacy blocker and candidate evidence reference",
  );
}

function privacyEvidenceRelativePath(version) {
  assertSemanticVersion(version, "privacy evidence candidate version");
  return `${privacyEvidenceRelativeRoot}/${version}-privacy-approval.json`;
}

function validateClaudePrivacyNotice(html) {
  if (typeof html !== "string" || html.length === 0) {
    throw new Error("Claude privacy notice must be non-empty UTF-8 HTML.");
  }
  const expectedContentSecurityPolicy =
    "default-src 'none'; style-src 'self' 'unsafe-inline'; " +
    "frame-ancestors 'none'; base-uri 'none';";
  const contentSecurityPolicyMeta = html.match(
    /<meta\b(?=[^>]*\bhttp-equiv="Content-Security-Policy")(?=[^>]*\bcontent="([^"]*)")[^>]*>/iu,
  );
  if (contentSecurityPolicyMeta === null) {
    throw new Error(
      "Claude privacy notice is missing restrictive Content Security Policy.",
    );
  }
  assertEqual(
    contentSecurityPolicyMeta[1],
    expectedContentSecurityPolicy,
    "Claude privacy notice Content Security Policy",
  );
  for (const [label, pattern] of [
    [
      "German language section",
      /<section\b(?=[^>]*\bid="deutsch")(?=[^>]*\blang="de")[^>]*>/iu,
    ],
    [
      "English language section",
      /<section\b(?=[^>]*\bid="english")(?=[^>]*\blang="en")[^>]*>/iu,
    ],
    [
      "no-referrer policy",
      /<meta\b[^>]*name="referrer"[^>]*content="no-referrer"[^>]*>/iu,
    ],
  ]) {
    if (!pattern.test(html)) {
      throw new Error(`Claude privacy notice is missing ${label}.`);
    }
  }

  const requiredMarkers = [
    "Mindestalter (18+)",
    "Verantwortlich für die Datenverarbeitung",
    "Start ausschließlich bei SkillPilot",
    "genau 24 Stunden",
    "Getrennte Berechtigungen",
    "Keine Weitergabe der permanenten ID",
    "Planstand pro Fach als von SkillPilot formulierter Text",
    "Plan- und Landschaftskennungen werden nicht an Claude übermittelt",
    "Aktuelles Thema und Lernziele",
    "HMAC-Prüfwert",
    "höchstens eine Stunde",
    "höchstens 30 Tage",
    "OAuth-Revocation-Schnittstelle",
    "minimum-age notice (18+)",
    "The controller for data processing",
    "Sessions start only at SkillPilot",
    "exactly 24 hours",
    "Separate authorization",
    "No disclosure of the permanent ID",
    "Plan status per subject as text formulated by SkillPilot",
    "plan and landscape identifiers are not transmitted to Claude",
    "The current topic and learning goals",
    "HMAC verification value",
    "no more than one hour",
    "no more than 30 days",
    "OAuth revocation endpoint",
    "enpasos – Enterprise Patterns &amp; Solutions GmbH",
    "support@skillpilot.com",
  ];
  for (const marker of requiredMarkers) {
    if (!html.includes(marker)) {
      throw new Error(
        `Claude privacy notice is missing required bilingual content: ${marker}.`,
      );
    }
  }
  const noticeWithoutPublicSupportAddress = html.replaceAll(
    "support@skillpilot.com",
    "",
  );
  if (/(?:@|&#0*64;|&#x0*40;|%40)/iu.test(noticeWithoutPublicSupportAddress)) {
    throw new Error(
      "Claude privacy notice must not publish another email address.",
    );
  }

  const requiredRepeatedLinks = [
    "https://skillpilot.com/privacy",
    "https://www.anthropic.com/legal/consumer-terms",
    "https://www.anthropic.com/legal/privacy",
  ];
  for (const link of requiredRepeatedLinks) {
    if (countOccurrences(html, `href="${link}"`) !== 2) {
      throw new Error(
        `Claude privacy notice must link ${link} exactly once per language.`,
      );
    }
  }

  const allowedLinks = new Set([
    "#deutsch",
    "#english",
    "https://skillpilot.com/privacy",
    "https://skillpilot.com/",
    "mailto:support@skillpilot.com",
    "https://www.anthropic.com/legal/consumer-terms",
    "https://www.anthropic.com/legal/privacy",
  ]);
  for (const match of html.matchAll(/\bhref="([^"]+)"/giu)) {
    if (!allowedLinks.has(match[1])) {
      throw new Error(
        `Claude privacy notice contains an unapproved link target: ${match[1]}.`,
      );
    }
  }
  for (const [label, pattern] of [
    ["script", /<script\b/iu],
    ["frame", /<(?:iframe|frame)\b/iu],
    ["form control", /<(?:form|input|button|textarea|select)\b/iu],
    ["embedded object", /<(?:object|embed)\b/iu],
    ["subresource source", /\bsrc\s*=/iu],
    ["automatic refresh", /http-equiv="refresh"/iu],
  ]) {
    if (pattern.test(html)) {
      throw new Error(`Claude privacy notice must not contain ${label}.`);
    }
  }
}

export function validateClaudePluginPublicationIndex(index, lane, manifest = null) {
  validateDirectInstallBetaLane(lane);
  assertRecord(index, "Claude plugin publication index");
  assertExactKeys(
    index,
    ["schemaVersion", "channel", "preparedAt", "plugins"],
    "Claude plugin publication index",
  );
  assertEqual(index.schemaVersion, 1, "index.schemaVersion");
  assertEqual(index.channel, lane.channel, "index.channel");
  assertCanonicalTimestamp(index.preparedAt, "index.preparedAt");
  if (!Array.isArray(index.plugins) || index.plugins.length !== 1) {
    throw new Error("Claude plugin publication index must contain exactly one plugin.");
  }

  const plugin = index.plugins[0];
  assertRecord(plugin, "index.plugins[0]");
  assertExactKeys(
    plugin,
    [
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
    ],
    "index.plugins[0]",
  );
  assertEqual(plugin.id, lane.plugin.id, "index.plugins[0].id");
  assertEqual(plugin.name, lane.plugin.name, "index.plugins[0].name");
  assertEqual(plugin.status, lane.plugin.status, "index.plugins[0].status");
  assertSemanticVersion(plugin.version, "index.plugins[0].version");
  if (manifest !== null) {
    validatePluginManifest(manifest, lane);
    assertEqual(plugin.version, manifest.version, "index.plugins[0].version");
    assertEqual(plugin.version, lane.candidate.version, "index.plugins[0] candidate version");
    assertEqual(plugin.sha256, lane.candidate.sha256, "index.plugins[0] candidate SHA-256");
  }
  const expectedFilename = `${plugin.id}-${plugin.version}.plugin`;
  assertEqual(plugin.filename, expectedFilename, "index.plugins[0].filename");
  if (!Number.isSafeInteger(plugin.bytes) || plugin.bytes <= 0) {
    throw new Error("index.plugins[0].bytes must be a positive safe integer.");
  }
  if (!/^[0-9a-f]{64}$/u.test(plugin.sha256)) {
    throw new Error("index.plugins[0].sha256 must be a lowercase SHA-256 digest.");
  }
  const expectedDownloadUrl = buildDownloadUrl(
    lane,
    plugin.version,
    plugin.sha256,
    plugin.filename,
  );
  assertSafeOriginRelativeUrl(plugin.downloadUrl, "index.plugins[0].downloadUrl");
  assertEqual(
    plugin.downloadUrl,
    expectedDownloadUrl,
    "index.plugins[0].downloadUrl",
  );
  for (const field of ["sourceUrl", "privacyUrl", "termsUrl"]) {
    assertEqual(plugin[field], lane.plugin[field], `index.plugins[0].${field}`);
    assertHttpsUrl(plugin[field], `index.plugins[0].${field}`);
  }
  assertEqual(
    plugin.supportEmail,
    lane.plugin.supportEmail,
    "index.plugins[0].supportEmail",
  );
  assertSupportEmail(plugin.supportEmail, "index.plugins[0].supportEmail");
  validateRequirements(plugin.requirements, "index.plugins[0].requirements");
  assertJsonEqual(
    plugin.requirements,
    lane.requirements,
    "index.plugins[0].requirements",
  );
  return plugin;
}

export function prepareClaudeDirectInstallBetaPublication({
  repositoryRoot = defaultRepositoryRoot,
  preparedAt = new Date().toISOString(),
  buildPackage = buildClaudePluginPackage,
  candidateOnly = false,
  publicationRoot,
} = {}) {
  const paths = releasePaths(repositoryRoot, candidateOnly, publicationRoot);
  const lane = loadDirectInstallBetaLane(repositoryRoot);
  assertCandidatePreparationReady(lane);
  const manifest = loadPluginManifest(paths.manifestPath, lane);
  assertCanonicalTimestamp(preparedAt, "preparedAt");

  validateExistingRegistryBeforePrepare(paths.publicationRoot, lane, repositoryRoot);
  const built = buildCurrentPackage({ paths, buildPackage });
  try {
    assertEqual(built.sha256, lane.candidate.sha256, "rebuilt candidate SHA-256");
    const filename = `${lane.plugin.id}-${manifest.version}.plugin`;
    const index = createPublicationIndex({
      lane,
      manifest,
      preparedAt,
      filename,
      bytes: built.bytes.length,
      sha256: built.sha256,
    });
    validateClaudePluginPublicationIndex(index, lane, manifest);

    const versionRoot = resolve(paths.publicationRoot, lane.plugin.id, manifest.version);
    if (candidateOnly || publicationRoot) {
      assertVersionNotRebound(resolve(releasePaths(repositoryRoot).publicationRoot,
        lane.plugin.id, manifest.version), built.sha256);
    }
    assertVersionNotRebound(versionRoot, built.sha256);
    const artifactPath = resolve(
      versionRoot,
      `sha256-${built.sha256}`,
      filename,
    );
    writeImmutableFile(artifactPath, built.bytes);
    writeJsonAtomically(paths.indexPath, index);
    validateClosedPublicationRegistry(paths.publicationRoot, lane, index, manifest);

    return {
      indexPath: paths.indexPath,
      artifactPath,
      filename,
      bytes: built.bytes.length,
      sha256: built.sha256,
      version: manifest.version,
    };
  } finally {
    built.cleanup();
  }
}

export function verifyClaudeDirectInstallBetaPublication({
  repositoryRoot = defaultRepositoryRoot,
  buildPackage = buildClaudePluginPackage,
  candidateOnly = false,
  publicationRoot,
} = {}) {
  const paths = releasePaths(repositoryRoot, candidateOnly, publicationRoot);
  let lane = loadDirectInstallBetaLane(repositoryRoot);
  assertCandidatePreparationReady(lane);
  let manifest = loadPluginManifest(paths.manifestPath, lane);
  assertRegularFile(paths.indexPath, "Claude plugin publication index");
  const index = readJson(paths.indexPath, "Claude plugin publication index");
  const indexedVersion = index.plugins?.[0]?.version;
  const historical = !candidateOnly && !publicationRoot && indexedVersion !== manifest.version;
  if (historical) {
    // A locally prepared successor must not replace the currently served release.
    // Historical bytes are verified against their immutable dossier, never rebuilt
    // from a newer candidate's source or rebound to its approvals.
    assertSemanticVersion(indexedVersion, "indexed historical version");
    verifyHistoricalReleaseHistory(repositoryRoot, (condition, message) => {
      if (!condition) throw new Error(message);
    });
    const historyRoot = resolveWithin(repositoryRoot,
      `${packageRelativeRoot}/release/history/${indexedVersion}`, "historical release");
    lane = readJson(resolve(historyRoot, "direct-install-beta.json"), "historical direct-install lane");
    validateDirectInstallBetaLane(lane);
    const baseline = readJson(resolve(historyRoot, "contract-baseline.json"), "historical contract baseline");
    assertEqual(baseline.pluginVersion, indexedVersion, "historical baseline version");
    assertEqual(baseline.archive?.sha256, lane.candidate.sha256, "historical archive SHA-256");
    assertEqual(baseline.archive?.bytes, index.plugins[0].bytes, "historical archive byte length");
    manifest = { name: lane.plugin.id, version: indexedVersion };
  }
  const plugin = validateClaudePluginPublicationIndex(index, lane, manifest);
  const artifactPath = resolve(
    paths.publicationRoot,
    plugin.id,
    plugin.version,
    `sha256-${plugin.sha256}`,
    plugin.filename,
  );
  validateClosedPublicationRegistry(paths.publicationRoot, lane, index, manifest);

  const storedBytes = readFileSync(artifactPath);
  assertEqual(storedBytes.length, plugin.bytes, "stored plugin byte length");
  assertEqual(sha256(storedBytes), plugin.sha256, "stored plugin SHA-256");

  if (!historical) {
    const built = buildCurrentPackage({ paths, buildPackage });
    try {
      assertEqual(built.bytes.length, plugin.bytes, "rebuilt plugin byte length");
      assertEqual(built.sha256, plugin.sha256, "rebuilt plugin SHA-256");
      if (!storedBytes.equals(built.bytes)) {
        throw new Error(
          "Rebuilt Claude plugin bytes do not match the published immutable artifact.",
        );
      }
      assertEqual(built.sha256, lane.candidate.sha256, "rebuilt candidate SHA-256");
    } finally {
      built.cleanup();
    }
  }

  return {
    indexPath: paths.indexPath,
    artifactPath,
    filename: plugin.filename,
    bytes: plugin.bytes,
    sha256: plugin.sha256,
    version: plugin.version,
  };
}

export async function verifyPublicClaudeDirectInstallBetaPublication({
  repositoryRoot = defaultRepositoryRoot,
  baseUrl,
  fetchImpl = globalThis.fetch,
  buildPackage = buildClaudePluginPackage,
  publicationRoot,
} = {}) {
  const publicBaseUrl = parsePublicBaseUrl(baseUrl);
  if (typeof fetchImpl !== "function") {
    throw new Error("fetchImpl must be a function.");
  }

  const local = verifyClaudeDirectInstallBetaPublication({
    repositoryRoot,
    buildPackage,
    publicationRoot,
  });
  const expectedIndexBytes = readFileSync(local.indexPath);
  return verifyPublicPublication({ publicBaseUrl, fetchImpl, local, expectedIndexBytes });
}

/** Verify a locally selected, already published build while a successor is only prepared. */
export async function verifyPublicClaudeHistoricalBuildPublication({
  repositoryRoot = defaultRepositoryRoot,
  version,
  baseUrl,
  fetchImpl = globalThis.fetch,
} = {}) {
  const publicBaseUrl = parsePublicBaseUrl(baseUrl);
  if (typeof fetchImpl !== "function") throw new Error("fetchImpl must be a function.");
  assertSemanticVersion(version, "supported historical publication version");
  verifyHistoricalReleaseHistory(repositoryRoot, (condition, message) => {
    if (!condition) throw new Error(message);
  });
  const historyRoot = resolveWithin(repositoryRoot,
    `${packageRelativeRoot}/release/history/${version}`, "supported historical release");
  const lane = readJson(resolve(historyRoot, "direct-install-beta.json"), "historical direct-install lane");
  const baseline = readJson(resolve(historyRoot, "contract-baseline.json"), "historical contract baseline");
  const marketplace = readJson(resolve(historyRoot, "marketplace-publication.json"), "historical publication record");
  validateDirectInstallBetaLane(lane);
  assertEqual(baseline.pluginIdentity, lane.plugin.id, "historical baseline identity");
  assertEqual(baseline.pluginVersion, version, "historical baseline version");
  assertEqual(lane.candidate.version, version, "historical lane version");
  assertEqual(baseline.archive?.sha256, lane.candidate.sha256, "historical archive SHA-256");
  if (!["published_pending_acceptance", "published_verified"].includes(marketplace.activation?.state)) {
    throw new Error("Supported historical publication must have a recorded publication.");
  }
  assertEqual(marketplace.plugin?.name, lane.plugin.id, "historical published identity");
  assertEqual(marketplace.plugin?.version, version, "historical published version");
  assertEqual(marketplace.plugin?.directInstallSha256, lane.candidate.sha256, "historical published SHA-256");
  const filename = `${lane.plugin.id}-${version}.plugin`;
  const index = createPublicationIndex({
    lane,
    manifest: { version },
    preparedAt: `${baseline.capturedAt}T00:00:00.000Z`,
    filename,
    bytes: baseline.archive.bytes,
    sha256: lane.candidate.sha256,
  });
  validateClaudePluginPublicationIndex(index, lane, { name: lane.plugin.id, version });
  const publicationRoot = resolveWithin(repositoryRoot, expectedPublicationRoot, "publication history");
  validateIndexedArtifact(publicationRoot, index.plugins[0]);
  const local = {
    artifactPath: resolve(publicationRoot, lane.plugin.id, version, `sha256-${lane.candidate.sha256}`, filename),
    filename,
    bytes: baseline.archive.bytes,
    sha256: lane.candidate.sha256,
    version,
  };
  const expectedIndexBytes = Buffer.from(`${JSON.stringify(index, null, 2)}\n`);
  return verifyPublicPublication({ publicBaseUrl, fetchImpl, local, expectedIndexBytes });
}

async function verifyPublicPublication({ publicBaseUrl, fetchImpl, local, expectedIndexBytes }) {
  const index = JSON.parse(expectedIndexBytes.toString("utf8"));
  const plugin = index.plugins[0];

  const pageResponse = await fetchChecked(
    fetchImpl,
    new URL("/plugins", publicBaseUrl),
    "public plugin page",
  );
  assertMediaType(pageResponse, "text/html", "public plugin page");
  const pageBytes = Buffer.from(await pageResponse.arrayBuffer());
  if (!pageBytes.toString("utf8").includes('id="root"')) {
    throw new Error("Public plugin page does not contain the application root.");
  }

  const indexResponse = await fetchChecked(
    fetchImpl,
    new URL(`${expectedDownloadBasePath}/index.json`, publicBaseUrl),
    "public Claude plugin publication index",
  );
  assertMediaType(
    indexResponse,
    "application/json",
    "public Claude plugin publication index",
  );
  assertHeaderEquals(
    indexResponse,
    "cache-control",
    "no-store",
    "public Claude plugin publication index",
  );
  assertHeaderEquals(
    indexResponse,
    "x-content-type-options",
    "nosniff",
    "public Claude plugin publication index",
  );
  assertContentLength(
    indexResponse,
    expectedIndexBytes.length,
    "public Claude plugin publication index",
  );
  const publicIndexBytes = Buffer.from(await indexResponse.arrayBuffer());
  if (!publicIndexBytes.equals(expectedIndexBytes)) {
    throw new Error(
      "Public Claude plugin publication index does not match the prepared index.",
    );
  }

  const artifactUrl = new URL(plugin.downloadUrl, publicBaseUrl);
  if (artifactUrl.origin !== publicBaseUrl.origin) {
    throw new Error("Public Claude plugin artifact URL escaped the configured origin.");
  }
  const artifactResponse = await fetchChecked(
    fetchImpl,
    artifactUrl,
    "public Claude plugin artifact",
  );
  assertMediaType(
    artifactResponse,
    "application/octet-stream",
    "public Claude plugin artifact",
  );
  assertHeaderEquals(
    artifactResponse,
    "content-disposition",
    `attachment; filename="${plugin.filename}"`,
    "public Claude plugin artifact",
  );
  assertHeaderEquals(
    artifactResponse,
    "x-content-type-options",
    "nosniff",
    "public Claude plugin artifact",
  );
  assertHeaderEquals(
    artifactResponse,
    "etag",
    `"sha256-${plugin.sha256}"`,
    "public Claude plugin artifact",
  );
  assertCacheControlTokens(
    artifactResponse,
    ["public", "max-age=31536000", "immutable"],
    "public Claude plugin artifact",
  );
  assertContentLength(
    artifactResponse,
    plugin.bytes,
    "public Claude plugin artifact",
  );
  const publicArtifactBytes = Buffer.from(await artifactResponse.arrayBuffer());
  assertEqual(
    publicArtifactBytes.length,
    plugin.bytes,
    "public Claude plugin artifact byte length",
  );
  assertEqual(
    sha256(publicArtifactBytes),
    plugin.sha256,
    "public Claude plugin artifact SHA-256",
  );

  return {
    ...local,
    pageUrl: new URL("/plugins", publicBaseUrl).href,
    indexUrl: new URL(`${expectedDownloadBasePath}/index.json`, publicBaseUrl).href,
    artifactUrl: artifactUrl.href,
  };
}

function releasePaths(repositoryRoot, candidateOnly = false, outputRoot) {
  const root = resolve(repositoryRoot);
  const packageRoot = resolveWithin(root, packageRelativeRoot, "Claude plugin root");
  const manifestPath = resolveWithin(root, manifestRelativePath, "Claude plugin manifest");
  if (candidateOnly && outputRoot) {
    throw new Error("Candidate staging and a build publication root cannot be combined.");
  }
  const publicationRoot = outputRoot ? resolve(outputRoot) : resolveWithin(
    root,
    candidateOnly ? "tmp/claude-direct-install-beta" : expectedPublicationRoot,
    "Claude plugin publication root",
  );
  return {
    repositoryRoot: root,
    packageRoot,
    manifestPath,
    publicationRoot,
    indexPath: resolve(publicationRoot, "index.json"),
  };
}

function loadPluginManifest(manifestPath, lane) {
  assertRegularFile(manifestPath, "Claude plugin manifest");
  const manifest = readJson(manifestPath, "Claude plugin manifest");
  validatePluginManifest(manifest, lane);
  return manifest;
}

function validatePluginManifest(manifest, lane) {
  assertRecord(manifest, "Claude plugin manifest");
  assertEqual(manifest.name, lane.plugin.id, "Claude plugin manifest.name");
  assertSemanticVersion(manifest.version, "Claude plugin manifest.version");
  assertEqual(manifest.version, lane.candidate.version, "Claude plugin candidate version");
}

function assertCandidatePreparationReady(lane) {
  const localEvidence = lane.readiness.controlledBetaEvidence.filter(
    ({ kind }) => kind === "local_validation",
  );
  if (
    localEvidence.length === 0
    || !localEvidence.every(({ status }) => status === "pass")
  ) {
    throw new Error(
      "Direct-install candidate preparation requires every named local validation to pass.",
    );
  }
}

function buildCurrentPackage({ paths, buildPackage }) {
  if (typeof buildPackage !== "function") {
    throw new Error("buildPackage must be a function.");
  }
  const temporaryRoot = mkdtempSync(
    resolve(tmpdir(), "skillpilot-claude-direct-install-beta-"),
  );
  const outputPath = resolve(temporaryRoot, "candidate.plugin");
  try {
    const result = buildPackage({
      root: paths.packageRoot,
      outputPath,
    });
    assertRegularFile(outputPath, "rebuilt Claude plugin package");
    const bytes = readFileSync(outputPath);
    const digest = sha256(bytes);
    assertRecord(result, "buildClaudePluginPackage result");
    assertEqual(result.bytes, bytes.length, "buildClaudePluginPackage result.bytes");
    assertEqual(result.sha256, digest, "buildClaudePluginPackage result.sha256");
    return {
      bytes,
      sha256: digest,
      cleanup: () => rmSync(temporaryRoot, { recursive: true, force: true }),
    };
  } catch (error) {
    rmSync(temporaryRoot, { recursive: true, force: true });
    throw error;
  }
}

function createPublicationIndex({
  lane,
  manifest,
  preparedAt,
  filename,
  bytes,
  sha256: digest,
}) {
  return {
    schemaVersion: 1,
    channel: lane.channel,
    preparedAt,
    plugins: [
      {
        id: lane.plugin.id,
        name: lane.plugin.name,
        version: manifest.version,
        status: lane.plugin.status,
        filename,
        bytes,
        sha256: digest,
        downloadUrl: buildDownloadUrl(lane, manifest.version, digest, filename),
        sourceUrl: lane.plugin.sourceUrl,
        privacyUrl: lane.plugin.privacyUrl,
        termsUrl: lane.plugin.termsUrl,
        supportEmail: lane.plugin.supportEmail,
        requirements: structuredClone(lane.requirements),
      },
    ],
  };
}

function buildDownloadUrl(lane, version, digest, filename) {
  return (
    `${lane.publication.downloadBasePath}/${lane.plugin.id}/${version}/` +
    `sha256-${digest}/${filename}`
  );
}

function validateRequirements(requirements, label) {
  assertRecord(requirements, label);
  assertExactKeys(
    requirements,
    ["minimumAge", "plan", "installSurface", "testedSurfaces", "voiceMode"],
    label,
  );
  if (!Number.isSafeInteger(requirements.minimumAge) || requirements.minimumAge < 18) {
    throw new Error(`${label}.minimumAge must be an integer of at least 18.`);
  }
  assertNonEmptyString(requirements.plan, `${label}.plan`);
  assertNonEmptyString(requirements.installSurface, `${label}.installSurface`);
  if (!Array.isArray(requirements.testedSurfaces)) {
    throw new Error(`${label}.testedSurfaces must be a string list.`);
  }
  const seen = new Set();
  for (const [index, surface] of requirements.testedSurfaces.entries()) {
    assertNonEmptyString(surface, `${label}.testedSurfaces[${index}]`);
    if (seen.has(surface)) {
      throw new Error(`${label}.testedSurfaces contains duplicate ${surface}.`);
    }
    seen.add(surface);
  }
  assertBoolean(requirements.voiceMode, `${label}.voiceMode`);
}

function validateExistingRegistryBeforePrepare(publicationRoot, lane, repositoryRoot) {
  if (!existsSync(publicationRoot)) {
    return;
  }
  assertDirectory(publicationRoot, "Claude plugin publication root");
  const entries = readSafeDirectory(publicationRoot, "Claude plugin publication root");
  for (const entry of entries) {
    if (entry.name !== "index.json" && !publishedClaudePluginIds.includes(entry.name)) {
      throw new Error(
        `Closed Claude plugin registry contains unexpected top-level entry: ${entry.name}`,
      );
    }
  }
  for (const pluginId of publishedClaudePluginIds) {
    if (existsSync(resolve(publicationRoot, pluginId))) {
      validateStoredPluginHistory(resolve(publicationRoot, pluginId), pluginId);
    }
  }
  const indexPath = resolve(publicationRoot, "index.json");
  if (existsSync(indexPath)) {
    assertRegularFile(indexPath, "existing Claude plugin publication index");
    const existingIndex = readJson(indexPath, "existing Claude plugin publication index");
    // The index a release left behind is checked against that release's own archived dossier:
    // a version before the cutover carries the plugin's earlier name, address and notice, and
    // the lane of the candidate that replaces it describes none of them.
    const existingVersion = existingIndex?.plugins?.[0]?.version;
    const existingLane = existingVersion === lane.candidate.version
      ? lane
      : archivedDirectInstallLane(repositoryRoot, existingVersion);
    const existingPlugin = validateClaudePluginPublicationIndex(existingIndex, existingLane);
    validateIndexedArtifact(publicationRoot, existingPlugin);
  }
}

function archivedDirectInstallLane(repositoryRoot, version) {
  assertSemanticVersion(version, "existing index version");
  const lanePath = resolveWithin(repositoryRoot,
    `${packageRelativeRoot}/release/history/${version}/direct-install-beta.json`,
    "archived direct-install lane");
  if (!existsSync(lanePath)) {
    throw new Error(
      `The existing Claude plugin publication index names version ${version}, which has no archived dossier.`,
    );
  }
  const archived = readJson(lanePath, "archived direct-install lane");
  validateDirectInstallBetaLane(archived);
  assertEqual(archived.candidate.version, version, "archived direct-install lane version");
  return archived;
}

function validateClosedPublicationRegistry(publicationRoot, lane, index, manifest) {
  assertDirectory(publicationRoot, "Claude plugin publication root");
  const entries = readSafeDirectory(publicationRoot, "Claude plugin publication root");
  // The registry holds the index, the folder of the indexed plugin and at most
  // the folder of the other published name; each folder is checked under its own name.
  const names = entries.map(({ name }) => name).sort(compareCodeUnits);
  const otherPluginIds = publishedClaudePluginIds.filter((pluginId) =>
    pluginId !== lane.plugin.id && names.includes(pluginId));
  assertJsonEqual(
    names,
    ["index.json", lane.plugin.id, ...otherPluginIds].sort(compareCodeUnits),
    "closed Claude plugin registry top-level entries",
  );
  assertRegularFile(resolve(publicationRoot, "index.json"), "publication index");
  validateClaudePluginPublicationIndex(index, lane, manifest);
  for (const pluginId of [lane.plugin.id, ...otherPluginIds]) {
    validateStoredPluginHistory(resolve(publicationRoot, pluginId), pluginId);
  }
  validateIndexedArtifact(publicationRoot, index.plugins[0]);
}

function validateStoredPluginHistory(pluginRoot, pluginId) {
  assertDirectory(pluginRoot, `publication root for ${pluginId}`);
  const versions = readSafeDirectory(pluginRoot, `publication root for ${pluginId}`);
  if (versions.length === 0) {
    throw new Error(`Publication root for ${pluginId} must contain a version.`);
  }
  for (const versionEntry of versions) {
    if (!versionEntry.isDirectory()) {
      throw new Error(
        `Publication root for ${pluginId} contains non-directory ${versionEntry.name}.`,
      );
    }
    assertSemanticVersion(versionEntry.name, `publication version ${versionEntry.name}`);
    const versionRoot = resolve(pluginRoot, versionEntry.name);
    const digests = readSafeDirectory(versionRoot, `publication version ${versionEntry.name}`);
    if (digests.length !== 1 || !digests[0].isDirectory()) {
      throw new Error(
        `Publication version ${versionEntry.name} must contain exactly one SHA-256 directory.`,
      );
    }
    const digestMatch = /^sha256-([0-9a-f]{64})$/u.exec(digests[0].name);
    if (digestMatch === null) {
      throw new Error(
        `Publication version ${versionEntry.name} has invalid digest directory ${digests[0].name}.`,
      );
    }
    const digestRoot = resolve(versionRoot, digests[0].name);
    const artifacts = readSafeDirectory(digestRoot, `publication digest ${digests[0].name}`);
    const expectedFilename = `${pluginId}-${versionEntry.name}.plugin`;
    if (
      artifacts.length !== 1 ||
      !artifacts[0].isFile() ||
      artifacts[0].name !== expectedFilename
    ) {
      throw new Error(
        `Publication digest ${digests[0].name} must contain only ${expectedFilename}.`,
      );
    }
    const artifactPath = resolve(digestRoot, expectedFilename);
    assertRegularFile(artifactPath, `published artifact ${expectedFilename}`);
    assertEqual(
      sha256(readFileSync(artifactPath)),
      digestMatch[1],
      `published artifact ${expectedFilename} SHA-256`,
    );
  }
}

function validateIndexedArtifact(publicationRoot, plugin) {
  const artifactPath = resolve(
    publicationRoot,
    plugin.id,
    plugin.version,
    `sha256-${plugin.sha256}`,
    plugin.filename,
  );
  assertRegularFile(artifactPath, "indexed Claude plugin artifact");
  const bytes = readFileSync(artifactPath);
  assertEqual(bytes.length, plugin.bytes, "indexed Claude plugin artifact bytes");
  assertEqual(sha256(bytes), plugin.sha256, "indexed Claude plugin artifact SHA-256");
}

function assertVersionNotRebound(versionRoot, digest) {
  if (!existsSync(versionRoot)) {
    return;
  }
  assertDirectory(versionRoot, "existing publication version root");
  const entries = readSafeDirectory(versionRoot, "existing publication version root");
  if (entries.length !== 1 || entries[0].name !== `sha256-${digest}`) {
    throw new Error(
      "Refusing to rebind an existing Claude plugin version to different bytes.",
    );
  }
}

function writeImmutableFile(path, bytes) {
  mkdirSync(dirname(path), { recursive: true });
  if (existsSync(path)) {
    assertRegularFile(path, "existing immutable Claude plugin artifact");
    if (!readFileSync(path).equals(bytes)) {
      throw new Error(`Refusing to overwrite immutable Claude plugin artifact ${path}.`);
    }
    return;
  }
  const temporaryPath = `${path}.tmp-${process.pid}-${randomBytes(12).toString("hex")}`;
  try {
    writeFileSync(temporaryPath, bytes, { flag: "wx", mode: 0o644 });
    try {
      linkSync(temporaryPath, path);
    } catch (error) {
      if (error?.code !== "EEXIST") {
        throw error;
      }
      assertRegularFile(path, "concurrently created immutable Claude plugin artifact");
      if (!readFileSync(path).equals(bytes)) {
        throw new Error(`Immutable Claude plugin artifact collision at ${path}.`);
      }
    }
  } finally {
    rmSync(temporaryPath, { force: true });
  }
}

function writeJsonAtomically(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  if (existsSync(path)) {
    assertRegularFile(path, "existing Claude plugin publication index");
  }
  const temporaryPath = `${path}.tmp-${process.pid}-${randomBytes(12).toString("hex")}`;
  try {
    writeFileSync(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, {
      flag: "wx",
      mode: 0o644,
    });
    renameSync(temporaryPath, path);
  } finally {
    rmSync(temporaryPath, { force: true });
  }
}

function readJson(path, label) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new Error(`${label} is not valid JSON: ${error.message}`);
  }
}

function readSafeDirectory(path, label) {
  assertDirectory(path, label);
  const entries = readdirSync(path, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isSymbolicLink()) {
      throw new Error(`${label} contains symbolic link ${entry.name}.`);
    }
  }
  return entries.sort((left, right) => compareCodeUnits(left.name, right.name));
}

function assertSafeOriginRelativeUrl(value, label) {
  assertNonEmptyString(value, label);
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("?") ||
    value.includes("#") ||
    value.includes("%") ||
    /[\u0000-\u001f\u007f]/u.test(value)
  ) {
    throw new Error(`${label} must be a safe origin-relative URL without query or fragment.`);
  }
  const components = value.split("/");
  if (components.some((component) => component === "." || component === "..")) {
    throw new Error(`${label} must not contain path traversal components.`);
  }
  const parsed = new URL(value, "https://skillpilot.com");
  if (
    parsed.origin !== "https://skillpilot.com" ||
    parsed.pathname !== value ||
    parsed.search !== "" ||
    parsed.hash !== ""
  ) {
    throw new Error(`${label} must stay on the SkillPilot origin.`);
  }
}

function assertCanonicalTimestamp(value, label) {
  assertNonEmptyString(value, label);
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.toISOString() !== value) {
    throw new Error(`${label} must be a canonical UTC ISO-8601 timestamp.`);
  }
}

function parsePublicBaseUrl(value) {
  assertNonEmptyString(value, "public base URL");
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("public base URL must be an absolute URL.");
  }
  const loopbackHttp =
    parsed.protocol === "http:" &&
    (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost");
  if (
    (parsed.protocol !== "https:" && !loopbackHttp) ||
    parsed.username !== "" ||
    parsed.password !== "" ||
    parsed.search !== "" ||
    parsed.hash !== "" ||
    (parsed.pathname !== "/" && parsed.pathname !== "")
  ) {
    throw new Error(
      "public base URL must be an HTTPS origin without credentials, path, query, or fragment.",
    );
  }
  return new URL(`${parsed.origin}/`);
}

async function fetchChecked(fetchImpl, url, label) {
  let response;
  try {
    response = await fetchImpl(url, {
      method: "GET",
      redirect: "error",
      headers: {
        accept: "*/*",
        "accept-encoding": "identity",
      },
    });
  } catch (error) {
    throw new Error(`${label} request failed: ${error.message}`);
  }
  if (
    response === null ||
    typeof response !== "object" ||
    typeof response.arrayBuffer !== "function" ||
    typeof response.status !== "number" ||
    response.headers === undefined
  ) {
    throw new Error(`${label} returned an invalid fetch response.`);
  }
  if (response.status !== 200) {
    throw new Error(`${label} returned HTTP ${response.status}; expected HTTP 200.`);
  }
  return response;
}

function assertMediaType(response, expected, label) {
  const actual = response.headers.get("content-type");
  if (actual === null || actual.split(";", 1)[0].trim().toLowerCase() !== expected) {
    throw new Error(
      `${label} content-type mismatch: expected ${expected}, received ${String(actual)}.`,
    );
  }
}

function assertHeaderEquals(response, name, expected, label) {
  const actual = response.headers.get(name);
  if (actual !== expected) {
    throw new Error(
      `${label} ${name} mismatch: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}.`,
    );
  }
}

function assertCacheControlTokens(response, expectedTokens, label) {
  const actual = response.headers.get("cache-control");
  const actualTokens = new Set(
    (actual ?? "")
      .split(",")
      .map((token) => token.trim().toLowerCase())
      .filter(Boolean),
  );
  for (const expectedToken of expectedTokens) {
    if (!actualTokens.has(expectedToken)) {
      throw new Error(
        `${label} cache-control is missing ${expectedToken}: ${String(actual)}.`,
      );
    }
  }
}

function assertContentLength(response, expected, label) {
  const actual = response.headers.get("content-length");
  if (actual !== String(expected)) {
    throw new Error(
      `${label} content-length mismatch: expected ${expected}, received ${String(actual)}.`,
    );
  }
}

function assertHttpsUrl(value, label) {
  assertNonEmptyString(value, label);
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`${label} must be an absolute HTTPS URL.`);
  }
  if (
    parsed.protocol !== "https:" ||
    parsed.username !== "" ||
    parsed.password !== "" ||
    parsed.hash !== ""
  ) {
    throw new Error(`${label} must be an absolute HTTPS URL without credentials or fragment.`);
  }
}

function assertSupportEmail(value, label) {
  assertNonEmptyString(value, label);
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/iu.test(value)) {
    throw new Error(`${label} must be an email address.`);
  }
}

function assertSemanticVersion(value, label) {
  if (typeof value !== "string" || !/^\d+\.\d+\.\d+$/u.test(value)) {
    throw new Error(`${label} must be an exact three-part semantic version.`);
  }
}

function assertExactIdentifierSet(entries, expectedIdentifiers, label) {
  const identifiers = [];
  for (const [index, entry] of entries.entries()) {
    assertRecord(entry, `${label}[${index}]`);
    assertNonEmptyString(entry.id, `${label}[${index}].id`);
    identifiers.push(entry.id);
  }
  const actual = [...identifiers].sort(compareCodeUnits);
  const expected = [...expectedIdentifiers].sort(compareCodeUnits);
  assertJsonEqual(actual, expected, `${label} IDs`);
}

function assertExactKeys(value, expectedKeys, label) {
  const actual = Object.keys(value).sort(compareCodeUnits);
  const expected = [...expectedKeys].sort(compareCodeUnits);
  assertJsonEqual(actual, expected, `${label} keys`);
}

function assertRecord(value, label) {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.getPrototypeOf(value) !== Object.prototype
  ) {
    throw new Error(`${label} must be a JSON object.`);
  }
}

function assertNonEmptyString(value, label) {
  if (typeof value !== "string" || value.trim() !== value || value.length === 0) {
    throw new Error(`${label} must be a non-empty trimmed string.`);
  }
}

function assertBoolean(value, label) {
  if (typeof value !== "boolean") {
    throw new Error(`${label} must be a Boolean.`);
  }
}

function assertOneOf(value, expected, label) {
  if (!expected.includes(value)) {
    throw new Error(`${label} must be one of: ${expected.join(", ")}.`);
  }
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(
      `${label} mismatch: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}.`,
    );
  }
}

function assertJsonEqual(actual, expected, label) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `${label} mismatch: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}.`,
    );
  }
}

function assertRegularFile(path, label) {
  if (!existsSync(path)) {
    throw new Error(`${label} is missing at ${path}.`);
  }
  const stat = lstatSync(path);
  if (stat.isSymbolicLink() || !stat.isFile()) {
    throw new Error(`${label} must be a regular file: ${path}.`);
  }
}

function assertDirectory(path, label) {
  if (!existsSync(path)) {
    throw new Error(`${label} is missing at ${path}.`);
  }
  const stat = lstatSync(path);
  if (stat.isSymbolicLink() || !stat.isDirectory()) {
    throw new Error(`${label} must be a real directory: ${path}.`);
  }
}

function resolveWithin(root, repositoryPath, label) {
  const resolvedRoot = resolve(root);
  const resolvedPath = resolve(resolvedRoot, repositoryPath);
  const prefix = `${resolvedRoot}${sep}`;
  if (resolvedPath !== resolvedRoot && !resolvedPath.startsWith(prefix)) {
    throw new Error(`${label} escapes the repository root: ${repositoryPath}.`);
  }
  return resolvedPath;
}

function countOccurrences(value, fragment) {
  let count = 0;
  let offset = 0;
  while (true) {
    const index = value.indexOf(fragment, offset);
    if (index < 0) return count;
    count += 1;
    offset = index + fragment.length;
  }
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function main() {
  const command = process.argv[2];
  if (
    command !== "prepare" &&
    command !== "prepare-candidate" &&
    command !== "verify" &&
    command !== "verify-candidate" &&
    command !== "verify-public"
  ) {
    throw new Error(
      "Usage: node scripts/claude_direct_install_beta_release.mjs <prepare-candidate|verify-candidate|prepare|verify|verify-public> [base-url] [--publication-root directory]",
    );
  }
  if (command === "verify-public") {
    const result = await verifyPublicClaudeDirectInstallBetaPublication({
      baseUrl: process.argv[3],
      publicationRoot: cliPublicationRoot(),
    });
    console.log(
      `CHECK claude_direct_install_beta VERIFY-PUBLIC version=${result.version} bytes=${result.bytes} sha256=${result.sha256}`,
    );
    console.log(`Page=${result.pageUrl}`);
    console.log(`Index=${result.indexUrl}`);
    console.log(`Artifact=${result.artifactUrl}`);
    return;
  }
  const result =
    command.startsWith("prepare")
      ? prepareClaudeDirectInstallBetaPublication({
        candidateOnly: command === "prepare-candidate", publicationRoot: cliPublicationRoot(),
      })
      : verifyClaudeDirectInstallBetaPublication({
        candidateOnly: command === "verify-candidate", publicationRoot: cliPublicationRoot(),
      });
  console.log(
    `CHECK claude_direct_install_beta ${command.toUpperCase()} version=${result.version} bytes=${result.bytes} sha256=${result.sha256}`,
  );
  console.log(`Index=${relative(defaultRepositoryRoot, result.indexPath)}`);
  console.log(`Artifact=${relative(defaultRepositoryRoot, result.artifactPath)}`);
}

function cliPublicationRoot() {
  const index = process.argv.indexOf("--publication-root");
  if (index < 0) return undefined;
  const value = process.argv[index + 1];
  if (!value || value.startsWith("--")) throw new Error("--publication-root requires a directory.");
  return value;
}

if (process.argv[1] && resolve(process.argv[1]) === scriptPath) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
