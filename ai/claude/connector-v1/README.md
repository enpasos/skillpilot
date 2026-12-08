# SkillPilot Claude Connector v1 release dossier

This directory is the source of truth for the independent SkillPilot remote-MCP
submission to the Claude Connectors Directory. That connector-only publication
lane is separate from the public SkillPilot plugin. It is provider-specific and
must not change the submitted OpenAI V1 package, runtime contract, reviewer
fixtures or portal values.

## Current state

The previously deployed custom-connector candidate passed an initial
real-Claude smoke test. On 23 August 2026 the Product Owner explicitly
unfroze **Claude v1 only** so the still-pre-submission candidate can be rebuilt
around first-party 24-hour learner sessions. Old ID-file evidence is historical
and cannot approve the rebuilt candidate. Since 8 December 2026 this dossier
is `SUBMITTED`: the Product Owner submitted the listing in Anthropic's
developer portal at production commit `4ea5e2ce2b6d`, every required item in
`release-gates.json` is `pass`, and the listing is in review. The listing
icon and its licences are described in `assets/LISTING-ICON.md`.

The current connector-only Directory candidate deliberately claims Claude.ai
only. Claude Code support exists in the implementation but is outside that
Directory claim until that client has its own recorded acceptance run.

## Stable decisions

- Remote MCP endpoint:
  `https://mcp-claude.skillpilot.com/mcp`
- Transport: Streamable HTTP
- Authentication: OAuth 2.0 with Client ID Metadata Documents and PKCE S256
- OAuth is the long-lived technical connector transport. `offline_access` may
  keep the connector connected, but contains and selects no learner identity and
  cannot mint, renew or extend a learner session.
- Every learner session starts at
  `https://skillpilot.com/`. The shared first-party web start
  visibly selects the SkillPilot ID, curriculum, Personal Curriculum and
  provider. Only an explicit Claude choice creates an opaque `spc_` value,
  which expires after exactly 24 hours. The permanent SkillPilot ID remains
  inside SkillPilot; no ID file or password is used.
- The selected Claude start opens only Claude Web. Its composer is prefilled
  through exactly one `q` parameter; the learner reviews and sends the message
  explicitly. There is no automatic send or desktop launch route.
- The public SkillPilot plugin is the preferred complete installation for
  eligible paid Claude Web chat users. It bundles the coaching Skill with a
  declaration for this same remote connector; the connector continues to own
  the SkillPilot tools and both MCP Apps UIs. This v1 plugin makes no
  claim of Claude Desktop Chat or Cowork support.
- The Connectors Directory entry lists the connector alone. It provides the
  same tools and two UIs after OAuth, but not the coaching Skill. The
  connector without the plugin is no offering of SkillPilot, although it works
  technically (Product Owner, 7 December 2026): the listing exists because
  Anthropic asks for it ("If you have a remote MCP server, always submit it as
  an MCP connector, even when a plugin you're submitting already references
  it", read on 7 December 2026), and its description and prerequisites name
  the plugin as the way to use SkillPilot. Both listings are submitted through
  Anthropic's developer portal at `https://claude.ai/directory/manage` from
  any paid Claude plan, the connector first, then the plugin bundle, and the
  two are paired. Directory publication is not a technical prerequisite for
  the plugin.
- The plugin and published Directory entry may coexist when both reference
  `https://mcp-claude.skillpilot.com/mcp`; Claude exposes one SkillPilot tool
  set for that shared server. Do not add a separate manual custom SkillPilot
  connector with the same URL when either route already supplies it.
- SkillPilot's Claude integration targets adults aged 18 or older. The plugin
  is not available on Claude Free and makes no native mobile-plugin claim.
- Public documentation:
  `https://enpasos.github.io/skillpilot/deploy/claude-connector-v1-user-guide/`
- Connector privacy policy:
  `https://mcp-claude.skillpilot.com/privacy`
- Candidate permanent Directory slug: `skillpilot`
- MCP Apps: two dedicated, content-addressed resources for approved goal
  visualization and private normal flashcard practice; no `ui/open-link`
- Previously advertised hash URIs remain passively readable with their exact
  bytes after a compatible UI update; tools bind only the two current URIs
- Tool surface: exactly fourteen purpose-built base learning tools, including
  backend-authorized automatic learning-plan resume, explicit switching among
  current valid subject plans and one app-only card-review tool. While the
  backend completion workflow is available, as on production, the connector
  also publishes `confirm_skillpilot_completion_contract` and
  `choose_skillpilot_completion_route`: sixteen tools in all

The version-neutral `skillpilot` slug is a candidate until the Product Owner
confirms it in the portal. Anthropic makes the slug permanent on publication.
Do not submit a versioned slug such as `skillpilot-v1` merely to mirror the
current endpoint.

## Files

- `directory-listing.json` contains the copy and structured answers for the
  portal and points to the sanitized carousel manifest under `assets/carousel/`.
- `release-gates.json` records automated, operational, legal and external
  acceptance gates.
- `release/contract-baseline.json` is the historical candidate record of
  28 September 2026. It is no freeze and is not refreshed: since
  28 November 2026 the candidate is the commit production runs at submission.
  It stays byte-identical because the plugin candidate digest names it.
- `release/lifecycle.json` keeps the stable v1 line separate from any future
  breaking v2 line and records the permanent-slug decision boundary.
- `reviewer-test-plan.md` is the complete functional and adversarial test plan.
- `reviewer-access.template.md` lists the information that must be handed to
  Anthropic securely. It never contains credentials itself.
- `evidence/manifest.json` references sanitized external evidence without
  committing credentials, tokens, learner data or protected answers.
- `assets/` contains the pinned portal icon and its technical provenance.
- `scripts/check_claude_connector_v1_release.mjs` validates this package, the
  fourteen tools of the Java contract, the retained MCP App resources, the
  nginx templates and false claims in the public documentation; it runs in CI.
- `docs/deploy/claude-connector-v1-release.md` is the deployment, verification
  and rollback runbook; the paired DE/EN user guides provide the easy start.

## Validate

From the repository root:

```bash
node scripts/check_claude_connector_v1_release.mjs
```

This structural check must pass while manual gates are still pending. It prints
`STRUCTURAL_PASS` together with `SUBMISSION_BLOCKED`, prints the remaining
blockers and does not mislabel the candidate as releasable. Passing evidence
must resolve through `evidence/manifest.json`, or with the prefix `plugin:`
through the plugin evidence manifest for the six server checks both dossiers
share, be approved and name the commit it was made with
(`candidateRevision`); free-form gate text can never unlock submission. A
`NOTE` line names a carousel screenshot captured from an earlier build of its
MCP App and blocks nothing.

Immediately before portal submission, run the strict gate:

```bash
node scripts/check_claude_connector_v1_release.mjs --submission-ready
```

That command fails unless:

1. `release/lifecycle.json` is `READY_FOR_SUBMISSION`;
2. the permanent slug is explicitly approved;
3. `submissionReady` is `true`; and
4. every required release gate is `pass` with recorded evidence.

Never make the command green by weakening a check or marking an unperformed
manual test as passed.

## Portal workflow

1. Confirm the paid Claude account that shall own the listing long term and,
   on Team or Enterprise, its Owner role or Directory permission. Re-read
   Anthropic's submission rules first; they changed between August and
   November 2026.
2. Re-run every tool in a fresh Claude Web connector session using the final
   public endpoint.
3. Reviewer access is no condition of the submission (Product Owner,
   7 December 2026). When Anthropic asks for test access, hand the reviewer
   account and its reset over through the secure handoff described in
   `reviewer-access.template.md`.
4. Obtain Product, Legal, Security and Operations approval. In particular,
   Legal must approve the connector-specific privacy policy and decide whether
   an English policy is required for the intended audience.
5. Confirm the listing copy, available portal category, icon and permanent
   `skillpilot` slug.
6. Update the evidence ledger truthfully and run the strict readiness check.
7. Submit at `https://claude.ai/directory/manage` through **Submit new** and
   **MCP connector**. Enter no test credential there; Anthropic asks for test
   access by email only when a listing goes to Verified review.

No test credential, OAuth value, `spc_` learner session, permanent learner
identifier, capability or exam solution belongs in Git, a PR, CI output or a
screen recording. A permanent SkillPilot ID or encrypted ID file must never be
supplied to Claude, the plugin, the connector or the reviewer.

## Later updates and major changes

Anthropic treats a remote MCP server as a live API: tool changes go live with
the deployment and do not require a new directory submission; the tool names
shown on the listing are changed by a listing edit. There is no staging and no
documented procedure for a major version. The permanent slug is independent of
that tool surface.

Claude has one endpoint (Product Owner, 3 December 2026):
`https://mcp-claude.skillpilot.com/mcp`. The connector moves there from
`mcp-claude-v1.skillpilot.com` in one cutover before the submission: the
deployment of the first state that names the permanent endpoint is the cutover,
and from then on the earlier host answers 404. `release/lifecycle.json` says
`prepared` while that deployment is not recorded and `done` once it was
observed on production. No second endpoint and no listing per version
is created. Before submission the candidate remains mutable within the
Product Owner's recorded Claude-only unfreeze, and there is no submission
freeze (Product Owner, 28 November 2026). This compatibility policy holds,
checked by the normal CI:

- the server keeps every tool a published skill names for as long as that
  plugin version names the endpoint the server serves;
- an incompatible change gets a replacement tool under a new name beside the
  old one, deployed before the plugin version that uses it;
- a tool leaves the catalogue only with a recorded Product Owner decision that
  ends the plugin versions naming it;
- a change of OAuth issuer, resource or identity is a one-time cutover with a
  new connection;
- listing text and privacy statements are updated through the Directory
  dashboard whenever the offered behavior changes.

This policy does not promise that Anthropic defines or enforces MCP SemVer.

## Authoritative external references

- [Plugin submission](https://claude.com/docs/plugins/submit)
- [Using plugins in Claude](https://support.claude.com/en/articles/13837440-use-plugins-in-claude)
- [Directory submission](https://claude.com/docs/connectors/building/submission)
- [Pre-submission criteria](https://claude.com/docs/connectors/building/review-criteria)
- [Connector testing](https://claude.com/docs/connectors/building/testing)
- [Connector authentication](https://claude.com/docs/connectors/building/authentication)
- [After publishing](https://claude.com/docs/connectors/building/after-publishing)
