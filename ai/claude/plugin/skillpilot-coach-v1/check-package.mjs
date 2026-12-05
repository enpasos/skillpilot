import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateClaudeCoachInstructions } from "./check-instructions.mjs";

const packageRoot = dirname(fileURLToPath(import.meta.url));
const expectedEndpoint = "https://mcp-claude.skillpilot.com/mcp";
const expectedPrivacyPolicyUrl = "https://mcp-claude.skillpilot.com/privacy";
// The plugin icon is the connector's own 512 px icon (ai/claude/connector-v1/assets/icon-512.png),
// shipped byte for byte; Claude finds it by its conventional path, the manifest names no icon.
export const pluginIconPath = ".claude-plugin/icon.png";
export const expectedPluginIconSha256 =
  "3d46b8a80ef081878bb28bce7915b4d1308a45e75f8771dedcf23aeb2f277052";
const expectedPluginIconPixels = 512;
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const expectedTools = [
  "get_skillpilot_coach_context",
  "render_skillpilot_goal_visualization",
  "switch_skillpilot_learning_plan_subject",
  "start_skillpilot_memory_practice",
  "review_skillpilot_memory_practice_card",
  "get_skillpilot_navigation_options",
  "set_skillpilot_focus",
  "set_skillpilot_active_goal",
  "set_skillpilot_mastery",
  "start_skillpilot_verified_recall",
  "get_skillpilot_verified_recall_answers",
  "record_skillpilot_verified_recall_results",
  "get_skillpilot_exam_evaluation",
  "resume_skillpilot_learning_plan",
];
const forbiddenDistributionClaimPatterns = [
  {
    label: "Claude Free availability",
    pattern: /\b(?:the\s+)?(?:public\s+)?(?:SkillPilot\s+)?plugin(?:\s+package)?\s+(?:is|will be)\s+(?:now\s+)?available\s+(?:on|in|for)\s+Claude Free\b/iu,
  },
  {
    label: "prohibition of same-server plugin and Directory coexistence",
    pattern: /\bPlugin and Directory(?:\s+(?:connector\s+)?installations?|\s+entries?)?\s+(?:must|can|may)\s+never\s+(?:coexist|be enabled together)\b/iu,
  },
  {
    label: "plugin ownership of connector tools or UI",
    pattern: /(?:^|[.!?]\s+)\s*(?:The\s+)?(?:public\s+)?(?:SkillPilot\s+)?plugin(?:\s+shell)?\s+(?:owns|supplies|implements|duplicates|provides)\b[^.\n]{0,120}\b(?:MCP\s+)?(?:tools?|Apps?|UIs?|UI resources?)\b/imu,
  },
];
const forbiddenPluginSurfaceClaims = [
  {
    label: "Android in-app plugin installation",
    surfacePattern: /\b(?:install(?:ed|ation)?\s+(?:directly\s+)?(?:from\s+(?:inside\s+)?|inside\s+|within\s+)(?:the\s+)?(?:native\s+)?(?:Claude\s+)?Android app|Android(?:\s+app)?[- ]in[- ]app installation)\b/iu,
  },
  {
    label: "unqualified native-mobile plugin support",
    surfacePattern: /\bnative[- ]mobile(?:[- ]plugin)?(?:\s+support)?\b/iu,
  },
  {
    label: "unverified iOS plugin support",
    surfacePattern: /\b(?:native\s+)?(?:Claude\s+)?(?:iOS|iPhone|iPad)(?:\s+Chat)?\b/iu,
  },
  {
    label: "Claude Desktop Chat plugin support",
    surfacePattern: /\b(?:Claude\s+)?Desktop Chat\b/iu,
  },
  {
    label: "Claude Cowork plugin support",
    surfacePattern: /\b(?:Claude\s+)?Cowork\b/iu,
  },
  {
    label: "public Claude Code plugin support",
    surfacePattern: /\b(?:public\s+)?Claude Code\b/iu,
  },
];
const pluginClaimSubjectPattern = /\b(?:(?:the|das|der|die)\s+(?:(?:public|öffentlich(?:e|en|er|es)?)\s+)?(?:SkillPilot[-\s]+)?plugin(?:[-\s]+(?:package|shell|Paket))?|(?:public|öffentlich(?:e|en|er|es)?)\s+(?:SkillPilot[-\s]+)?plugin(?:[-\s]+(?:package|shell|Paket))?|SkillPilot[-\s]+(?:plugin(?:[-\s]+(?:package|shell|Paket))?|coach(?:ing)?(?:[-\s]+v1)?[-\s]+skill|coaching[-\s]+skill|coach[-\s]+v1))\b/iu;
const positivePluginClaimPattern = /\b(?:supports?|provides?|offers?|includes?|works?|runs?|enables?|covers?|ships?|bundles?|can|may|will|would|could|(?:is|are)\s+(?:not\s+)?(?:now\s+)?(?:available|supported|usable|compatible|intended)|(?:is\s+)?(?:the\s+)?preferred\s+complete\s+installation|unterstützt|bietet|liefert|enthält|funktioniert|läuft|ermöglicht|deckt|kann|könnte|wird|soll|ist\s+(?:nicht\s+)?(?:jetzt\s+)?(?:verfügbar|unterstützt|nutzbar|kompatibel|vorgesehen)|(?:ist\s+)?(?:die\s+)?bevorzugte\s+vollständige\s+Installation)\b/iu;
const explicitClaimNegationPattern = /\b(?:not|no|neither|nor|without|never|(?:does|do|is|are|can|will|would|should|must)n['’]t|nicht|kein(?:e|en|em|er|es)?|weder|noch|ohne|niemals)\b/iu;
const explicitNegativeClaimPattern = /\b(?:makes?|has)\s+no\s+claim\b|\bdoes\s+not\s+(?:claim|establish|prove)\b|\bclaims?\s+neither\b|\b(?:macht|enthält|erhebt)\s+kein(?:e|en|em|er|es)?\s+(?:Aussage|Behauptung|Anspruch)\b|\bbeansprucht\s+(?:nicht|weder)\b|\bsagt\s+kein(?:e|en|em|er|es)?\b[^.!?;]{0,40}\bzu\b/iu;
const claimClauseBoundaryPattern = /\s+(?:but|however|whereas|yet|aber|jedoch|hingegen|sondern)\s+/iu;

function containsPositivePluginSurfaceClaim(text, surfacePattern) {
  const normalizedText = text.replace(/\s+/gu, " ");
  const sentences = normalizedText.split(/(?<=[.!?;])\s+/u);

  for (const sentence of sentences) {
    const sentenceHasSubject = pluginClaimSubjectPattern.test(sentence);
    for (const clause of sentence.split(claimClauseBoundaryPattern)) {
      if (!sentenceHasSubject && !pluginClaimSubjectPattern.test(clause)) continue;

      const predicates = allMatches(positivePluginClaimPattern, clause);
      if (predicates.length === 0) continue;

      for (const surface of allMatches(surfacePattern, clause)) {
        if (explicitNegativeClaimPattern.test(clause.slice(0, surface.index))) continue;
        const predicate = predicates.reduce((nearest, candidate) => (
          Math.abs(candidate.index - surface.index) < Math.abs(nearest.index - surface.index)
            ? candidate
            : nearest
        ));
        const claimStart = Math.max(0, Math.min(predicate.index, surface.index) - 18);
        const claimEnd = Math.max(
          predicate.index + predicate[0].length,
          surface.index + surface[0].length,
        );
        const claimSpan = clause.slice(claimStart, claimEnd);
        if (!explicitClaimNegationPattern.test(claimSpan)) return true;
      }
    }
  }

  return false;
}

function allMatches(pattern, value) {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  return [...value.matchAll(new RegExp(pattern.source, flags))];
}
export const publicationFiles = [
  pluginIconPath,
  ".claude-plugin/plugin.json",
  ".mcp.json",
  "README.md",
  "SETUP.md",
  "skills/skillpilot-coach/SKILL.md",
  "skills/skillpilot-coach/references/task-closure.md",
  "skills/skillpilot-coach/references/verified-recall.md",
];

export function validateClaudePluginPackage(root = packageRoot) {
  const errors = [];
  const check = (condition, message) => {
    if (!condition) errors.push(message);
  };

  const text = new Map();
  let iconBytes;
  for (const relativePath of publicationFiles) {
    try {
      if (relativePath === pluginIconPath) {
        iconBytes = readFileSync(resolve(root, relativePath));
      } else {
        text.set(relativePath, readFileSync(resolve(root, relativePath), "utf8"));
      }
    } catch (error) {
      errors.push(`Missing or unreadable ${relativePath}: ${error.message}`);
    }
  }
  if (errors.length > 0) return { errors, toolCount: 0 };

  errors.push(...validatePluginIcon(iconBytes));

  let manifest;
  let mcp;
  try {
    manifest = JSON.parse(text.get(".claude-plugin/plugin.json"));
  } catch (error) {
    errors.push(`Invalid .claude-plugin/plugin.json: ${error.message}`);
  }
  try {
    mcp = JSON.parse(text.get(".mcp.json"));
  } catch (error) {
    errors.push(`Invalid .mcp.json: ${error.message}`);
  }

  if (manifest) {
    check(manifest.name === "skillpilot-coach", "Unexpected plugin name.");
    check(/^\d+\.\d+\.\d+$/u.test(manifest.version ?? ""), "Plugin version must be SemVer.");
    check(manifest.version === "1.2.1", "Claude replacement candidate must be version 1.2.1.");
    check(nonBlank(manifest.description), "Plugin description is required.");
    check(manifest.author?.name === "enpasos GmbH", "Unexpected plugin author.");
    check(manifest.homepage === "https://skillpilot.com", "Unexpected plugin homepage.");
    check(manifest.repository === "https://github.com/enpasos/skillpilot", "Unexpected repository URL.");
    check(manifest.license === "Apache-2.0", "Unexpected plugin license.");
    check(manifest.privacyPolicyUrl === expectedPrivacyPolicyUrl, "Plugin privacyPolicyUrl must name the SkillPilot Claude privacy notice.");
    check(!Object.hasOwn(manifest, "icon"), "The plugin icon is found at its conventional path; the manifest must not name one.");
    check(Array.isArray(manifest.keywords) && manifest.keywords.includes("skillpilot"), "Plugin keywords must include skillpilot.");
    check(!Object.hasOwn(manifest, "interface"), "Anthropic manifest must not contain a provider-foreign interface block.");
    check(!Object.hasOwn(manifest, "mcpServers"), "MCP discovery belongs in root .mcp.json, not the manifest.");
    check(!Object.hasOwn(manifest, "skills"), "Skill discovery must use the conventional root skills directory.");
  }

  if (mcp) {
    const serverEntries = Object.entries(mcp.mcpServers ?? {});
    check(serverEntries.length === 1 && serverEntries[0]?.[0] === "skillpilot", ".mcp.json must publish exactly the skillpilot server.");
    const server = serverEntries[0]?.[1];
    check(server?.type === "http", "SkillPilot MCP transport type must be http.");
    check(server?.url === expectedEndpoint, "Unexpected SkillPilot MCP endpoint.");
    check(server && Object.keys(server).sort().join(",") === "type,url", "Remote MCP declaration must contain only type and url.");
  }

  const skillText = text.get("skills/skillpilot-coach/SKILL.md");
  const taskClosureText = text.get("skills/skillpilot-coach/references/task-closure.md");
  const verifiedRecallText = text.get("skills/skillpilot-coach/references/verified-recall.md");
  const readmeText = text.get("README.md");
  const setupText = text.get("SETUP.md");
  const normalizedSkillText = skillText.replace(/\s+/gu, " ");
  const normalizedReadmeText = readmeText.replace(/\s+/gu, " ");
  const normalizedSetupText = setupText.replace(/\s+/gu, " ");
  const frontmatter = parseFrontmatter(skillText);
  check(frontmatter !== null, "SKILL.md must start with YAML frontmatter.");
  if (frontmatter) {
    check(frontmatter.name === "skillpilot-coach", "Unexpected skill name.");
    check(nonBlank(frontmatter.description), "Skill description is required.");
    check(frontmatter.description.length <= 1024, "Skill description must not exceed 1024 characters.");
    check(/Use this skill whenever/u.test(frontmatter.description), "Skill description must state its trigger conditions.");
  }

  for (const tool of expectedTools) {
    check([skillText, verifiedRecallText].some((value) => value.includes(`\`${tool}\``)),
      `Coach instructions must cover ${tool}.`);
  }

  const publishedText = [...text.values()].join("\n");
  check(
    !publishedText.includes("subjectLabel")
      && !publishedText.includes("landscapeId"),
    "The public Claude package must use subject and must not expose provider-internal plan identifiers.",
  );

  for (const { label, pattern } of forbiddenDistributionClaimPatterns) {
    check(
      !pattern.test(publishedText),
      `Package contains a forbidden contradictory Claude distribution claim: ${label}.`,
    );
  }
  for (const { label, surfacePattern } of forbiddenPluginSurfaceClaims) {
    check(
      !containsPositivePluginSurfaceClaim(publishedText, surfacePattern),
      `Package contains a forbidden contradictory Claude distribution claim: ${label}.`,
    );
  }
  check(
    normalizedSkillText.includes("`learningSessionId`")
      && /every SkillPilot tool(?: call)?\b/u.test(normalizedSkillText),
    "SKILL.md must require the first-party learningSessionId on every SkillPilot tool call.",
  );
  check(
    publishedText.includes("https://skillpilot.com/")
      && publishedText.includes("spc_")
      && /exact(?:ly|e) 24(?:-hour| hours| Stunden)/iu.test(publishedText),
    "Package must document the exact 24-hour first-party spc_ start flow.",
  );
  check(
    !publishedText.includes("?coach=claude"),
    "Package must use the standard SkillPilot start and must not restore the retired Claude query gate.",
  );
  check(
    !/encrypted\s+\.skillpilot|\.skillpilot\s+(?:ID[- ]?)?file|ID[- ]file|ID-Datei/iu.test(publishedText),
    "Package must not use the retired encrypted ID-file flow.",
  );
  check(
    /offline_access/u.test(setupText)
      && /technical (?:plugin )?connection|technical connector (?:connection|transport)/iu.test(setupText)
      && /no learner identity/iu.test(setupText),
    "SETUP.md must separate offline OAuth transport persistence from learner identity.",
  );
  check(!publishedText.includes("https://mcp-coach-v1.skillpilot.com"), "Package must not reference the frozen provider endpoint.");
  check(!publishedText.includes("get_skillpilot_context"), "Package must not use the provider-foreign context tool.");
  check(
    !publishedText.includes("orientationPathId"),
    "Published package must not expose an orientation or successor selection identifier.",
  );
  errors.push(...validateClaudeCoachInstructions({
    skill: skillText,
    taskClosure: taskClosureText,
    recall: verifiedRecallText,
  }));
  check(
    normalizedSetupText.includes("A plugin and Directory installation that reference this exact remote MCP URL may coexist; Claude exposes one set of tools for the shared server")
      && normalizedSetupText.includes("Do not add a second manual custom SkillPilot connector with the same URL when the plugin or Directory connection already supplies it"),
    "SETUP.md must allow same-server plugin and Directory coexistence while preventing redundant manual custom connections.",
  );
  check(
    normalizedSetupText.includes("Earlier packages were observed in paid Claude Web chat and, after account-level direct installation on Claude Pro, in the native Claude app on Android")
      && normalizedSetupText.includes("Those observations are historical evidence only")
      && normalizedSetupText.includes("exact-candidate Web acceptance for 1.2.1 is still pending")
      && normalizedSetupText.includes("no earlier package is a supported fallback")
      && normalizedSetupText.includes("Fresh public-listing installation is verified after publication and does not form a circular pre-submission gate"),
    "SETUP.md must distinguish historical observations from pending 1.2.1 exact-candidate acceptance.",
  );
  check(
    normalizedSetupText.includes("The publication scope is limited to eligible paid Claude Chat on the Web.")
      && normalizedSetupText.includes("Claude Pro Android chat after account-level installation is deferred")
      && normalizedSetupText.includes("Claude Pro Android chat remains the goal but is deferred: it is not claimed for the first submission")
      && normalizedSetupText.includes("does not claim Claude Desktop Chat or Cowork support"),
    "SETUP.md must keep the publication scope limited to eligible paid Claude Web chat and keep Claude Pro Android chat deferred.",
  );
  check(
    normalizedSetupText.includes("The plugin is not available on Claude Free")
      && normalizedSetupText.includes("does not claim iOS plugin support")
      && normalizedSetupText.includes("installation from inside the Android app"),
    "SETUP.md must reject Claude Free, iOS and Android in-app installation claims.",
  );
  check(
    normalizedSetupText.includes("The Connectors Directory remains a separate connector-only distribution route; its release gates do not gate plugin submission")
      && normalizedSetupText.includes("Both listings go through Anthropic's developer portal at <https://claude.ai/directory/manage>, where any paid Claude plan can submit")
      && normalizedSetupText.includes("The earlier Team/Enterprise publisher requirement no longer applies")
      && normalizedSetupText.includes("Nothing has been submitted"),
    "SETUP.md must preserve the independent Connector Directory lane without gating plugin submission and name Anthropic's developer portal as the submission route.",
  );
  check(
    normalizedSetupText.includes("The fourteen base MCP tools, the two optional assessment-completion tools and both interactive MCP Apps come from the remote SkillPilot connector")
      && normalizedSetupText.includes("The Skill provides coaching instructions only")
      && normalizedSetupText.includes("without copying their schemas, resources or UI bytes into the plugin package"),
    "SETUP.md must attribute all tools and interactive UIs to the connector without duplicating them in the plugin.",
  );
  check(
    normalizedReadmeText.includes("Its product scope is limited to eligible paid Claude Chat on the Web.")
      && normalizedReadmeText.includes("Version 1.2.1 is the sole current replacement candidate")
      && normalizedReadmeText.includes("Local preparation does not establish deployment, Marketplace publication or real-client acceptance")
      && normalizedReadmeText.includes("The published 1.2.0 Marketplace package and website download remain immutable")
      && normalizedReadmeText.includes("This is an intentional input-contract contraction, not backward compatibility")
      && normalizedReadmeText.includes("older packages are not a fallback for testing this candidate")
      && normalizedReadmeText.includes("Claude Pro Android chat remains the goal but is deferred: it is not claimed for the first submission")
      && normalizedReadmeText.includes("Those observations are history and do not transfer to the 1.2.1 candidate")
      && normalizedReadmeText.includes("Exact-candidate direct-install and public-listing installation in paid Claude Web chat remain pending until they are verified for 1.2.1")
      && normalizedReadmeText.includes("Version 1.2.1 keeps the chat plan-first with a compact plan status formulated by the backend")
      && normalizedReadmeText.includes("go through Anthropic's developer portal at <https://claude.ai/directory/manage>, where any paid Claude plan can submit; nothing has been submitted")
      && normalizedReadmeText.includes("Public-listing reach remains a publication verification, not a circular pre-submission requirement")
      && normalizedReadmeText.includes("The permanent SkillPilot ID remains inside SkillPilot")
      && normalizedReadmeText.includes("[SETUP.md](./SETUP.md)")
      && normalizedReadmeText.includes("https://skillpilot.com/legal")
      && normalizedReadmeText.includes("support@skillpilot.com"),
    "README.md must state the paid Web direct-install boundary, the deferred Android chat, the developer-portal submission route, post-publication listing verification, first-party identity boundary, setup route and public support links.",
  );

  return { errors, toolCount: expectedTools.length };
}

function validatePluginIcon(bytes) {
  const errors = [];
  if (!Buffer.isBuffer(bytes)) return [`Missing or unreadable ${pluginIconPath}.`];
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (sha256 !== expectedPluginIconSha256) {
    errors.push(`${pluginIconPath} must be the pinned SkillPilot icon (SHA-256 ${expectedPluginIconSha256}), got ${sha256}.`);
  }
  const isPng = bytes.length >= 24
    && bytes.subarray(0, 8).equals(pngSignature)
    && bytes.toString("latin1", 12, 16) === "IHDR";
  if (!isPng) {
    errors.push(`${pluginIconPath} must be a PNG image.`);
  } else if (bytes.readUInt32BE(16) !== expectedPluginIconPixels || bytes.readUInt32BE(20) !== expectedPluginIconPixels) {
    errors.push(`${pluginIconPath} must be ${expectedPluginIconPixels}x${expectedPluginIconPixels} pixels, got ${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}.`);
  }
  return errors;
}

function parseFrontmatter(content) {
  const match = /^---\n([\s\S]*?)\n---\n/u.exec(content);
  if (!match) return null;
  const parsed = {};
  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");
    if (separator < 1) return null;
    parsed[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  }
  return parsed;
}

function nonBlank(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function main() {
  const rootArgumentIndex = process.argv.indexOf("--package-root");
  const root = rootArgumentIndex >= 0 ? resolve(process.argv[rootArgumentIndex + 1] ?? "") : packageRoot;
  const result = validateClaudePluginPackage(root);
  if (result.errors.length > 0) {
    console.error("CHECK claude_plugin_v1 FAIL");
    for (const error of result.errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`CHECK claude_plugin_v1 STRUCTURAL_PASS tools=${result.toolCount}`);
  console.log("EXTERNAL_GATE: run claude plugin validate before publication");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
