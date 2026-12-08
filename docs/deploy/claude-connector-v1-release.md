# SkillPilot Claude Connector v1 release runbook

**OAuth update, 11 September 2026:** Follow the
[profile-specific activation runbook](oauth-client-authentication.md).
Public CIMD with PKCE is an explicitly authorized production-beta profile,
independent of controlled custom-confidential and Anthropic-held Directory
profiles. Only the latter requires Anthropic provisioning. No profile may
upgrade old grants or fall back to a weaker client method. Local
implementation does not prove real-host acceptance or activation.

This runbook makes the dedicated Claude v1 edge and Directory submission
reproducible. It does not authorize a production change. Run production steps
only in an explicitly approved release window and never edit the OpenAI v1
vhost or deny include as a side effect.

The Product Owner unfroze the pre-submission Claude v1 candidate on
23 August 2026 so it could be rebuilt around first-party 24-hour learner
sessions. Since 28 November 2026 the candidate
is the commit production runs at submission, as
`https://skillpilot.com/version.json` names it; there is no frozen copy and no
submission freeze. `ai/claude/connector-v1/release/contract-baseline.json` is a
historical record of 28 September 2026 and is not refreshed. Since
3 December 2026 Claude has one endpoint, `https://mcp-claude.skillpilot.com/mcp`:
no second endpoint is created. The connector was first served under
`mcp-claude-v1.skillpilot.com` and moves in one cutover before the submission
(section 11); the earlier host is no alias. The server keeps every tool a
published skill names; an incompatible change gets a replacement tool beside
the old one.

## 1. Repository preflight

Start from the commit production runs, with a clean worktree, the declared
Node and Java toolchains and a green complete CI for that commit (gate
`ci-green-for-submitted-commit`; it also covers the OpenAI lane):

```bash
git status --short --branch
git rev-parse HEAD
curl -s https://skillpilot.com/version.json
npm --prefix ai/claude/app test
node scripts/check_claude_plugin_v1_release.mjs
node scripts/check_claude_connector_v1_release.mjs
```

The strict `--submission-ready` mode fails while required gates are open. A
`NOTE` line names a carousel screenshot captured from an earlier build of its
MCP App; it blocks nothing, and the carousel approval decides whether to
capture again.

## 2. Configuration and database

The existing systemd service reads `/etc/skillpilot/skillpilot.env`. Claude v1
uses only its provider-specific property namespace:

```text
SKILLPILOT_CLAUDE_ENABLED=false
SKILLPILOT_CLAUDE_MCP_ENABLED=false
SKILLPILOT_CLAUDE_COACH_TOOLS_ENABLED=false
SKILLPILOT_CLAUDE_REGRESSION_TOOLS_ENABLED=false
SKILLPILOT_CLAUDE_CONNECTOR_V1_ENABLED=true
SKILLPILOT_CLAUDE_CONNECTOR_V1_SIGNING_SECRET=<secret>
SKILLPILOT_CLAUDE_CONNECTOR_V1_CAPABILITY_SECRET=<different-secret>
```

Both secrets must be independently generated, at least 32 non-whitespace
characters, different from each other and stored only in the root-owned mode
`0600` environment file. Never print them into CI or release evidence.

Before activation, create and validate a restorable PostgreSQL backup. Confirm
Liquibase changes `023-add-claude-connector-v1` and
`024-replace-claude-v1-binding-with-learning-sessions` are `EXECUTED`. The
additive 024 migration replaces the retired ID-file binding model with
first-party learner-session persistence. Never edit the already executed 023
migration and do not drop provider tables during ordinary rollback.

## 3. Dedicated HTTP-01 and certificate

The repository sources are:

- `deploy/nginx/skillpilot-claude-endpoint-acme.conf`
- `deploy/nginx/skillpilot-claude-endpoint.conf`
- `deploy/nginx/skillpilot-claude-endpoint-contained.conf` (deny-only incident
  replacement; never load it together with the active TLS vhost)

Install each as a root-owned file in `/etc/nginx/` and include it exactly once
from the nginx `http` context. Preserve byte-identical backups and hashes of the
OpenAI files before editing the parent include list.

First install only the HTTP bootstrap. nginx loads a file only through an
include line: add this one to the `http` block of `/etc/nginx/nginx.conf`,
beside the other SkillPilot includes, and keep a copy of the file first.

```nginx
include /etc/nginx/skillpilot-claude-endpoint-acme.conf;
```

Then validate, reload and confirm that nginx loaded the host:

```bash
sudo nginx -t
sudo systemctl reload nginx
sudo nginx -T 2>/dev/null | grep -c 'server_name mcp-claude.skillpilot.com;'
curl -sS -o /dev/null -w '%{http_code}\n' \
  http://mcp-claude.skillpilot.com/
```

Expected count: `1`. Expected root status: `404`. The status alone proves
nothing, because another server block answers `404` for an unknown host too,
and certbot can issue the certificate without the include.

Issue the dedicated ECDSA certificate through the same nginx/http-01 path used
for normal renewal:

```bash
sudo certbot certonly \
  --nginx \
  --preferred-challenges http \
  --key-type ecdsa \
  --cert-name mcp-claude.skillpilot.com \
  -d mcp-claude.skillpilot.com
```

Validate that the certificate contains exactly this host as SAN, the key
matches, the renewal file uses `authenticator = nginx`, and a renewal dry run
succeeds. A manual DNS challenge is not the normal renewal path.

## 4. TLS vhost activation

Install `deploy/nginx/skillpilot-claude-endpoint.conf` byte-identically,
include it once, and verify that the two OpenAI nginx files still match
their pre-change hashes. The include line goes below the one of the HTTP
bootstrap:

```nginx
include /etc/nginx/skillpilot-claude-endpoint.conf;
```

Then:

```bash
sudo nginx -t
sudo systemctl reload nginx
sudo systemctl is-active nginx
sudo nginx -T 2>/dev/null | grep -c 'server_name mcp-claude.skillpilot.com;'
```

Expected count: `2`. While the include is missing, the host presents the
certificate of the first TLS server block, and an HTTPS request to it fails
with a certificate error.

The running nginx keeps the configuration of its last reload, so a host that
answers does not prove the include. Confirm the line in the file itself:

```bash
sudo grep -c '^ *include /etc/nginx/skillpilot-claude-endpoint.conf;' \
  /etc/nginx/nginx.conf
```

Expected: `1`. On 7 December 2026 the line was missing in the file while the
host still answered, and the next reload dropped the host.

The Claude vhost contains exact allowlisted locations and returns `404` for all
other routes. It must not add a Claude alias to `skillpilot.com` and must not
alter `mcp-coach-v1.skillpilot.com`.

### Updating the installed TLS vhost

A deployment installs no nginx file, so a changed template is installed by
hand. Since 7 December 2026 the template hides the backend's copies of
`X-Content-Type-Options`, `X-Frame-Options` and `Strict-Transport-Security`,
which nginx sets itself; before, each arrived twice on every route the
backend answers.

Run the four blocks as written, one after the other. Every path is a full
path, so no block depends on the folder it is run in, and each block refuses
a wrong input itself. `nginx -t` proves syntax only. On 7 December 2026 an
earlier form of this step wrote the template with `git show … > file`; run
outside the checkout it left an empty file, `nginx -t` accepted it, and the
reload took the host offline until the kept copy was back.

The template comes from the server checkout `/home/enpasos/skillpilot`, which
holds it after the deployment of the state that changed it. Do not fetch or
pull by hand.

1. Keep a copy of the installed file:

   ```bash
   sudo grep -q 'server_name mcp-claude.skillpilot.com;' \
        /etc/nginx/skillpilot-claude-endpoint.conf \
     && sudo cp -p /etc/nginx/skillpilot-claude-endpoint.conf \
          /var/backups/skillpilot-claude-endpoint.conf.before-update \
     && echo KEPT || echo NOT_KEPT
   ```

   Expected: `KEPT`. `NOT_KEPT` means the installed file is not the vhost:
   stop. A copy kept earlier is then untouched.

2. Install the template only when it is the one this runbook describes:

   ```bash
   echo "b0cd779781a6e12df76ada0958c63ebd9aac3d5b536a016faa85463adad8978f  /home/enpasos/skillpilot/deploy/nginx/skillpilot-claude-endpoint.conf" \
     | sha256sum -c - \
     && sudo install -o root -g root -m 644 \
          /home/enpasos/skillpilot/deploy/nginx/skillpilot-claude-endpoint.conf \
          /etc/nginx/skillpilot-claude-endpoint.conf \
     && echo INSTALLED || echo NOT_INSTALLED
   ```

   Expected: `INSTALLED`. The digest is that of the template in the state of
   this runbook; the release check holds the two equal. `NOT_INSTALLED` means
   the checkout holds another state, and nothing was changed.

3. Reload only when nginx would load the Claude vhost from the installed
   template:

   ```bash
   sudo cmp /home/enpasos/skillpilot/deploy/nginx/skillpilot-claude-endpoint.conf \
        /etc/nginx/skillpilot-claude-endpoint.conf \
     && test "$(sudo nginx -T 2>/dev/null | grep -c 'ssl_certificate /etc/letsencrypt/live/mcp-claude.skillpilot.com/fullchain.pem;')" = 1 \
     && sudo nginx -t \
     && sudo systemctl reload nginx \
     && echo RELOADED || echo NOT_RELOADED
   ```

   Expected: `RELOADED`. `NOT_RELOADED` means nginx still runs the earlier
   configuration: either the installed file differs from the template, or the
   include line of Section 4 is missing in `/etc/nginx/nginx.conf`, or the
   syntax check failed.

4. Check the host from outside:

   ```bash
   curl -sS -o /dev/null -w '%{http_code}\n' https://mcp-claude.skillpilot.com/mcp
   for h in x-content-type-options x-frame-options strict-transport-security; do
     printf '%s ' "$h"
     curl -sS -D - -o /dev/null https://mcp-claude.skillpilot.com/mcp | grep -ci "^$h:"
   done
   ```

   Expected: `401`, then each of the three names with `1`. A `2` means nginx
   still runs the earlier file.

A certificate error or another status in step 4 means the host is down. Put
the kept copy back first and look for the cause afterwards:

```bash
sudo cp -p /var/backups/skillpilot-claude-endpoint.conf.before-update \
     /etc/nginx/skillpilot-claude-endpoint.conf \
  && test "$(sudo nginx -T 2>/dev/null | grep -c 'ssl_certificate /etc/letsencrypt/live/mcp-claude.skillpilot.com/fullchain.pem;')" = 1 \
  && sudo nginx -t \
  && sudo systemctl reload nginx \
  && echo RESTORED || echo NOT_RESTORED
```

Then repeat step 4; the status must be `401` again.

## 5. Public edge checks

Run the public checks from an authorized external client and store only
sanitized evidence:

- valid TLS chain and hostname;
- protected-resource metadata names the exact MCP resource and the public
  documentation URL;
- authorization-server metadata advertises PKCE S256 and CIMD;
- privacy and documentation URLs return HTTPS 200;
- unauthenticated MCP returns HTTP 401 plus `WWW-Authenticate`;
- connector OAuth, including optional `offline_access`, remains transport-only
  and cannot access a learner without a current `learningSessionId`;
- `https://skillpilot.com/` enters the shared SkillPilot web
  start; it visibly requires the learner to select or load the SkillPilot ID,
  confirm curriculum and Personal Curriculum, and choose Claude before it
  creates a fresh opaque `spc_` session that expires after exactly 24 hours;
- the explicit Claude choice opens only Claude Web with exactly one encoded
  `q` parameter containing the prepared prompt; Claude prefills but never
  auto-sends it, and the learner reviews and sends it deliberately;
- the handoff URL contains exactly one current `spc_` session and no permanent
  SkillPilot ID, credentials, fragment, second query parameter or foreign host;
- expired, altered and foreign sessions fail closed while OAuth can remain
  connected; OAuth refresh never mints, renews or extends a learner session;
- no permanent SkillPilot ID, ID file or ID-file password crosses the
  SkillPilot first-party boundary or appears in logs and visible Claude output;
- untrusted Origin returns HTTP 403;
- the retired `/connect`, `/connect/`, `/connect/details` and `/connect/bind`
  routes return HTTP 404 at the public edge;
- other unknown, legacy, trailing-slash, internal-prefix and main-origin aliases
  return HTTP 404;
- production readiness remains `UP`;
- the OpenAI v1 edge still answers as before.

Do not place OAuth codes, tokens, capabilities, raw response bodies containing
learner data, or unfiltered `nginx -T` output into evidence.

## 6. Restart and resource checks

The connector runs in the existing SkillPilot JVM. A restart can briefly
interrupt ChatGPT as well as Claude and therefore requires the approved
maintenance window.

After restart, require local readiness, `NRestarts=0`, expected process tree,
adequate host memory/swap headroom and no unexpected heap/thread/pool growth.
After enabling Claude and after activating the edge, check that the OpenAI v1
edge still answers as before.

## 7. Real-client acceptance

Rebuild and capture the Directory carousel from the same generated MCP App
resources that are deployed by the backend:

```bash
npm --prefix app ci
npm --prefix ai/claude/app ci
npm --prefix ai/claude/app test
./app/node_modules/.bin/playwright install chromium
node scripts/capture_claude_mcp_app_carousel.mjs
node scripts/check_claude_connector_v1_release.mjs
```

The capture command verifies that each generated resource and its committed
backend classpath copy are byte-identical, then records a tracked snapshot of
the exact generated MCP App manifest. This lets the release checker reproduce
the evidence binding in a clean CI checkout without relying on ignored
`dist/` files. Review the resulting three PNGs and manifest before recording
the separate Product, QA and Legal approvals; a successful script run does not
replace those approvals. An approval is recorded in
`ai/claude/connector-v1/assets/carousel/approvals.json` under the SHA-256 of
its image, together with its evidence record. The script writes it into the
manifest only for an image with exactly that digest, so a changed image is
pending again.

Follow the repository test plan at
`ai/claude/connector-v1/reviewer-test-plan.md`. Exercise all fourteen base tools and
both content-addressed MCP Apps resources in a
fresh Claude.ai connector session started only through
`https://skillpilot.com/`. Confirm that every tool, including the
app-only card-review tool, requires the same current `learningSessionId` and
that the normal flashcard component
keeps cards and review capabilities out of model-visible content, that its
app-only review changes only scheduling, and that neither normal practice nor a
single review changes mastery. Claude Code is not part of the current Directory
claim until its own acceptance evidence exists.

Since 5 December 2026 this manual plan is no condition of a release gate
(Section 10): the automated coach web test exercises the tools and both MCP
Apps, and the security rules rest on backend tests and the observations on
production. The plan is kept for a Verified review by Anthropic. It gives no
cases for the two completion tools, which production publishes beside the
fourteen base tools; the automated coach web test calls both.

## 8. Rollback drill

The drill is recommended before submission and blocks none (gate
`rollback-drill`, Product Owner, 28 November 2026). Practise this order:

1. replace the active Claude TLS vhost bytes at the same include path with the
   reviewed deny-only `skillpilot-claude-endpoint-contained.conf`, reload
   nginx, and verify its distinctive containment header plus HTTP `404`;
2. set `SKILLPILOT_CLAUDE_CONNECTOR_V1_ENABLED=false`;
3. restart the existing SkillPilot service and wait for readiness;
4. revoke or expire Claude v1 transport tokens and learner sessions according
   to the approved restricted procedure referenced by the
   [support readiness and incident runbook](claude-support-readiness-runbook.md);
5. check that the OpenAI v1 edge still answers as before;
6. restore the known-good shared artifact only if the artifact itself is faulty;
   otherwise re-enable the known-good backend and prove readiness while the
   deny-only vhost is still loaded, then restore the reviewed active vhost and
   reload nginx.

Do not delete provider tables or use `git reset --hard` as an operational
rollback. Record timing, operator, observed interruption, results and recovery
in the external evidence store. The gate `support-and-security-owner` requires
the named owner (the Product Owner), a successful round trip through
`support@skillpilot.com` and the accepted best-effort statement; the alert,
revocation and containment drills of that runbook are recommended like this
one (Product Owner, 5 December 2026).

## 9. Directory submission

The steps follow Anthropic's rules as read on 27 November 2026. They changed
between August and November 2026, so re-read
[Publish to the directory](https://claude.com/docs/directory/publish) and
[Submit a connector](https://claude.com/docs/connectors/building/submission)
immediately before submitting.

Only after `node scripts/check_claude_connector_v1_release.mjs
--submission-ready` passes:

1. sign in to the Claude account that shall own the listing long term. Any
   paid plan can submit: on Pro, Max and Ultra from the own account, on Team
   and Enterprise as an Owner, on Enterprise also as a member who holds the
   Directory permission. The listing belongs to the organization it is
   submitted from. SkillPilot submits with the Product Owner's own paid
   Claude account, financed by enpasos (Product Owner, 5 December 2026);
2. open the developer portal at `https://claude.ai/directory/manage`, select
   **Submit new**, choose **MCP connector** and record the submission owner;
3. connect the final public Streamable HTTP server;
4. compare the live tool catalogue with the dossier and confirm that the
   portal flags no tool for a missing title or annotation. The catalogue holds
   the fourteen base tools and, while the backend completion workflow is
   available, `confirm_skillpilot_completion_contract` and
   `choose_skillpilot_completion_route`: sixteen tools on production. Read
   the descriptions the portal shows: they must be the wording of the commit
   production runs. A Claude session keeps the tool list it loaded at its
   start, so after a deployment connect anew if an earlier wording appears;
5. copy the reviewed listing and use-case values from
   `ai/claude/connector-v1/directory-listing.json`;
6. upload sanitized screenshots that show both MCP Apps in their real
   learner-facing states without credentials, capabilities or learner data;
7. enter no test credentials in the portal. Reviewer access is no condition
   of the submission (Product Owner, 7 December 2026): Anthropic asks for
   test access by email only when a listing goes to Verified review. The
   reviewer profile with sample data and its reset are prepared for that
   request and then go through the approved secure channel;
8. complete all required policy acknowledgements, each only if it is true
   for the commit production runs (list below); and
9. read the final portal summary before submitting.

On 7 December 2026 the portal's form for a connector had seven steps: server
connection, tools, listing, test and launch, data handling, compliance and
review. Its compliance step asked for seven acknowledgements, all required:

1. "I have read and understand the MCP Directory developer guidelines."
2. "My server calls our own first-party APIs (or APIs we legitimately proxy
   with permission)."
3. "My MCP server does not transfer money, cryptocurrency, or other financial
   assets on a user's behalf."
4. "My MCP server does not use AI models to generate images, video, or
   audio."
5. "Tool descriptions contain no instructions about model behavior, other
   tools, or external instruction sources, and no hidden or encoded text."
6. "My MCP server does not collect conversation data beyond what is needed
   for its function."
7. "Public documentation for this MCP server will be live by the publish
   date."

The submission of that day stopped at the fifth: ten tool descriptions told
the coach how to behave. Since pull request #421 a tool description says what
the tool does, when it is used, what it takes and what it returns, and
`ClaudeV1McpContractTest.toolDescriptionsDescribeTheToolAndCarryNoInstructionOnModelBehaviour`
holds every description to that. The sixth rests on the rule that no chat
prose flows into the backend, the seventh on the record of the gate
`public-docs-online`. Anthropic's review criteria
(`https://claude.com/docs/connectors/building/review-criteria.md`) also ask
for `destructiveHint: true` on a tool that modifies data; every SkillPilot
tool carries `destructiveHint: false` for the reason given in Section 8.3 of
the [connector concept](claude-connector-v1-concept.md), no acknowledgement
asks for it, and an answer follows a reviewer's objection.

Anthropic scans the submission automatically and by default lists it as a
**Community** connector. The **Verified** label cannot be applied for; it
follows only from Anthropic's own escalation. Submission, review status and
publication are external Anthropic actions. Do not mark this repository
`PUBLISHED` until the actual directory state has been verified and recorded by
the Product Owner.

### The submissions of 8 December 2026

The Product Owner submitted the connector and the plugin bundle that day. Both
are in review, and both dossiers are `SUBMITTED`. What the portal showed, for
the next submission:

- **Connector.** After submitting, the page of the listing shows the status
  ("In review", then "Live") and the tabs Overview, Usage, Tools, Edit, Review
  and Settings. The portal shows no identifier of the submission and issues
  no receipt; Anthropic writes to the primary contact. A form without an icon
  shows the icon the server serves.
- **Plugin.** The form has six steps: Source, Content, Listing, Data handling,
  Compliance, Review and submit. The source is a folder of a public
  repository on its default branch. The directory then tracks that branch: it
  looks for new commits about every six hours and scans each. "Auto-publish
  passing versions" is on, as the Product Owner decided, so a merge to `main`
  of the public Marketplace repository is the publication of a version.
- **The plugin listing is read once.** Name, description, author, the
  addresses and the icon come from `plugin.json`, the README and the plugin
  folder when the submission is created. Later versions change only the
  display name and the short description, with the live version. The portal
  names the manifest fields `displayName`, `supportUrl`, `documentationUrl`
  and `termsOfServiceUrl`; `privacyPolicyUrl` is read as well. The icon can
  be replaced on the tab "Listing" (square PNG or JPEG, 512 to 2048 pixels,
  up to 10 MB) and then waits for review.
- **The portal matches plugin and connector.** The step "Content" lists the
  remote servers a plugin connects to and matches them against the
  directory; a server is shown as "Unregistered" while its connector is not
  live. No step pairs the two.
- **Data handling of the plugin form** asks four questions: personal data
  (names, e-mails, addresses), data sent to a service other than the declared
  connectors, how long data received from Claude is kept, and whether the
  plugin is intended for users under 18. SkillPilot answered "No", "No",
  "Longer" and "No": it holds a learning record under a random identifier and
  no names, e-mail addresses or postal addresses.
- **The plugin form asks for four acknowledgements:** agreement to the
  Software Directory Terms and the Directory Policy, that the privacy policy
  accurately describes the data the plugin handles, that the plugin does not
  exfiltrate credentials or execute code outside its declared MCP servers,
  and that Anthropic may contact the named address.
- **Listing icon.** Both listings show the outlined amber paper plane. Its
  origin and licences stand in
  `ai/claude/connector-v1/assets/LISTING-ICON.md`. Check a listing asset
  against what is in use, not only against the dossier.

## 10. Plugin pilot, personal marketplace and curated publication

The package at `ai/claude/plugin/skillpilot-coach-v1/` bundles the reusable SkillPilot coaching
Skill with one declaration for the same remote connector; the connector remains
the sole owner of all tools and both MCP Apps UIs. The plugin is
published as SkillPilot Coach (`skillpilot-coach`) from version 1.2.0 on and was
SkillPilot Coach v1 (`skillpilot-coach-v1`) up to 1.1.16; the folder keeps its
path. It contains no hooks or subagents. It does not claim Claude Desktop Chat or Cowork
support. Each additional surface requires separate acceptance evidence and a
later reviewed release before SkillPilot advertises it.

The working direct-install pilot proves the paid Claude Web product flow, not
an Anthropic-curated listing. Anthropic now documents repository-backed
personal marketplaces for paid Claude accounts, including installation in
Claude Web. That technical availability does not expand SkillPilot's tested
support scope and does not replace exact-candidate acceptance.

SkillPilot's separate personal Git marketplace lane is specified in
[`claude-personal-marketplace-release.md`](claude-personal-marketplace-release.md).
It exports only the reviewed package files (eight from 1.2.1 on) into a small standalone
repository, binds them to the existing version and direct-install SHA-256, and
requires local, strict CLI, remote-repository, clean-account installation and
update verification. While its activation state is
`prepared_not_published`, the current direct-install guide remains the
first-party route.

The Connectors Directory submission in Section 9 lists the connector alone.
It neither
contains the coaching Skill nor gates personal-marketplace publication. The
connector without the plugin is no offering of SkillPilot (Product Owner,
7 December 2026); the listing exists because Anthropic asks for every remote
MCP server to be submitted as a connector, and its description and
prerequisites name the plugin as the way to use SkillPilot. The
plugin listing is a second submission through the same developer portal
(**Plugin bundle**) and a separate external action. Anthropic recommends
submitting the server as an MCP connector first, then the plugin bundle that
references the same URL, and pairing both listings; SkillPilot follows that
order. Neither listing is a technical prerequisite for the other. The plugin
is not available on Claude Free. SkillPilot claims neither native mobile-plugin
installation nor public Claude Code support for v1 and targets adults aged 18
or older.

The Product Owner required on 27 November 2026 that the submission candidate
passes automated tests against the coach through Claude's web interface, in
which the coach uses the backend on its own; a local run with Claude Opus 5.5
is sufficient. The gate `automated-coach-web-ui-e2e` of both dossiers stands
for that requirement. The test is
`node scripts/claude_coach_web_e2e.mjs run`, described in
[Claude coach test through the web interface](../qa-ci/claude-coach-web-e2e.md):
a browser agent operates claude.ai with Claude in Chrome, the coach chat runs
with Claude Opus 5.5 at effort medium, and the verdict is read from the public
backend with synthetic learners that the test deletes again. The gate passes
only with a complete passed run while the candidate is installed in the
account. Run `2026-11-28T04-13-07.053Z` passed with the plugin candidate
1.1.15 installed; the Product Owner approved it on 28 November 2026. The
connector gate names the plugin record of the same run
(`plugin:automated-coach-web-ui-e2e-final-candidate`). The Product Owner
decided the same day that a new plugin candidate needs no new complete run:
production keeps changing after the submission, and the record carries over
to later candidates. It carried over to 1.1.16. The cutover candidate is the
exception: that run was made at the earlier endpoint with the plugin's
earlier name, so on 4 December 2026 the Product Owner decided that the gate
is open again in both dossiers until a complete run passes after the cutover
with SkillPilot Coach 1.2.0 installed. Run `2026-12-04T19-22-53.418Z` is that
run: it passed six of six scenarios at `mcp-claude.skillpilot.com`, and the
Product Owner approved it the same day. The gate passes again in both
dossiers, and the record carries over to later candidates as before. On
5 December 2026 the Product Owner decided that the test covers all tools and
both MCP Apps. Run `2026-12-07T05-48-09.310Z` was the first to do so. It ran
with SkillPilot Coach 1.2.2, with production on build `2a7e49df824d`
throughout. It passed nine of nine scenarios, called all 15 connector tools
and used the goal image and the card component, and no test learner was left.
The Product Owner approved it on 7 December 2026, and the plugin record then
named this run. Pull request #421 changed the tool descriptions the coach
reads, so he had the test run anew on that build the same evening: run
`2026-12-07T22-24-44.457Z`, with production on build `4ea5e2ce2b6d`
throughout, passed nine of nine scenarios with all 15 connector tools and
both MCP Apps and left no test learner. The plugin record names this run,
and he approved it on 8 December 2026; the gate passes in both dossiers.

On 5 December 2026 the Product Owner decided what else counts as evidence.
The four shared security records (24-hour learning session, separation of
OAuth and learning session, permanent-ID nondisclosure, and the negative,
replay, Origin and redaction cases) rest on the named backend tests of the
Claude lane in the complete green CI of the commit production runs, together
with what was observed on production: the coach web run and the public edge
checks of Section 5. The manual lane of the reviewer test plan with MCP
Inspector is no condition of these gates; expiry after exactly 24 hours and
log redaction are then proven by tests only. The record for all tools and
both MCP Apps on hosted Claude comes from the same automated web test, which
gets further scenarios for it (card practice with Verified Recall, an exam
through the assessment shortcut, the choice of area and goal, the learning
plan); the run of 4 December exercised three tools and one app. The three
scenarios exist since 5 December 2026. Their first complete run through
claude.ai with `toolCoverage.complete` is run `2026-12-07T05-48-09.310Z`
(above). A run is evidence for this record only when its report states
`toolCoverage.complete`. Version 1.2.1
of the plugin adds the listing icon and the privacy URL and nothing else, so
the record of that run carries over to it.

As a preliminary check, run `node scripts/claude_plugin_e2e.mjs run` as
described in
[Claude plugin pre-check with a real model](../qa-ci/claude-plugin-e2e.md).
It runs learner dialogues with Claude Opus 5.5 against a local backend and
uses a headless test host instead of the web interface. That check passes
no gate and replaces none of the steps below.

Before submitting the plugin:

1. run `node ai/claude/plugin/skillpilot-coach-v1/check-package.mjs` and
   `node --test ai/claude/plugin/skillpilot-coach-v1/check-package.test.mjs`;
2. run `claude plugin validate ai/claude/plugin/skillpilot-coach-v1 --strict`
   with the current Claude CLI;
3. run `node --test scripts/claude_marketplace_release.test.mjs` and
   `node scripts/claude_marketplace_release.mjs check`;
4. test direct upload/install, OAuth, first-party start, all tools and both MCP
   Apps in paid Claude Web chat;
5. verify that Claude quotes the backend-formulated `learningPlanToday.text`
   verbatim, matching the SkillPilot cockpit, for both the day and the week
   basis, with unevaluable plans named and without own counts or plan or
   landscape identifiers. Automatic resume requires no active goal,
   `guidance.state=resume` and authoritative `resumeAvailable=true`. After a
   fulfilled or zero quota, an explicit request must still continue eligible
   personal targets, including future or unplanned targets when needed. With
   backlog, the coach invites catching up without foregrounding a break;
6. verify an explicit switch from Mathematics to Physics and back using only
   the exact localized subject names from the current daily-plan context; the
   unfinished goal is parked without mastery, all plans continue to count and
   no plan, landscape, focus or goal ID crosses the model boundary;
7. verify that the plugin exposes exactly one Skill and one SkillPilot connector
   and that both MCP Apps are available through that connector;
8. verify that each new learner session still starts only at
   `https://skillpilot.com/`, while OAuth may remain connected;
9. verify that plugin and Directory installations referencing
   `https://mcp-claude.skillpilot.com/mcp` may coexist while Claude exposes
   one SkillPilot tool set for the shared server, and that no additional manual
   custom connector is configured for that same URL;
10. publish the generated plugin source in the approved public GitHub repository and
   confirm that the submitted repository path contains no credentials, learner
   sessions, learner data or protected answers; and
11. verify repository installation, connector OAuth, first-party start and the
   supported learning flow against the exact public revision; and
12. only then submit that public GitHub source at
   `https://claude.ai/directory/manage` (**Submit new**, then **Plugin
   bundle**) from the Claude account that owns the connector listing, with a
   GitHub account connected on claude.ai that can push to the repository, and
   with its own sanitized evidence. The earlier Claude Console plugin form is
   no longer supported.

The directory shows the plugin's `README.md` as the listing description and
reads name and short description from `plugin.json`; review both as public
listing text for the submission candidate. The published 1.1.15 package still
names a Team/Enterprise gate in `SETUP.md`. Published bytes stay unchanged, so
the submission candidate corrects that sentence with its own new version.
`claude plugin validate --strict` of Claude Code 2.1.332 passed for 1.1.15 on
27 November 2026 and named two directory findings for that same version: the
package has no icon (a square PNG of 512 to 2048 px, for example
`.claude-plugin/icon.png`; it can become the listing icon only at the first
submission), and `plugin.json` sets no `privacyPolicyUrl`.

Plugin review, approval and publication are external Anthropic actions. Do not
mark the plugin public merely because local checks or upload tests pass. Every
version gets Anthropic's validation and security scan, and a person reviews a
new listing. By default an Anthropic reviewer publishes each passing version,
so a listed plugin follows Anthropic's review time and no longer the quick fix
cycle of the personal marketplace. After
publication, compatible GitHub updates remain subject to Anthropic's screening
and the plugin's own SemVer policy.

Authoritative plugin references:

- [Publish to the directory](https://claude.com/docs/directory/publish)
- [Submit your plugin](https://claude.com/docs/plugins/submit)
- [Plugin pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist)
- [Use plugins in Claude](https://support.claude.com/en/articles/13837440-use-plugins-in-claude)
- [Create and distribute a plugin marketplace](https://code.claude.com/docs/en/plugin-marketplaces)
- [Discover and install plugins](https://code.claude.com/docs/en/discover-plugins)

Compatible Skill-only improvements increment the plugin SemVer independently.
Claude has one endpoint (Product Owner, 3 December 2026): an incompatible
change to the MCP contract gets a replacement tool beside the old one, and a
change of OAuth, identity or resource is a one-time cutover with a new
connection. A plugin major must not disguise such a server-side change.

## 11. Cutover to the permanent endpoint

Claude has one endpoint, `https://mcp-claude.skillpilot.com/mcp` (Product
Owner, 3 December 2026). Before the cutover production served
`mcp-claude-v1.skillpilot.com`. The cutover is the first deployment of a state
whose backend names the permanent host, as this state does. Every step on the
server needs the Product Owner's instruction.

The cutover took place on 4 December 2026. The Product Owner prepared nginx
and the certificate and deployed the state; it was observed from outside at
14:09 UTC, and `lifecycle.json` records it (`cutoverState: "done"`). The two
nginx includes, the certificate and the DNS entry of the earlier host are
still in place (step 5 of section 11.2).

The backend answers the connector's routes only under the host its build
names; a request under any other host gets `404`. Three things follow:

- The permanent host is set up in nginx before the cutover. Until the backend
  names it, each of its routes answers `404`.
- From the restart of the cutover on, each route of the earlier host answers
  `404`.
- At no time do both hosts work. Issuer, resource and the audience of an
  access token are the one host the backend names.

### 11.1 Preparation

This changes nothing for learners and can be done days before the cutover.
Run sections 3 and 4 for the permanent host and leave the two nginx includes
of the earlier host as they are.

A deployment brings the templates into the checkout on the server. Before
that, do not update the checkout by hand to get them, because the running
backend reads it. Fetch and write each file out instead:

```bash
git fetch origin main
git show origin/main:deploy/nginx/skillpilot-claude-endpoint-acme.conf \
  | sudo tee /etc/nginx/skillpilot-claude-endpoint-acme.conf >/dev/null
```

Then check both hosts:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' \
  https://mcp-claude.skillpilot.com/privacy
curl -sS -o /dev/null -w '%{http_code}\n' \
  https://mcp-claude-v1.skillpilot.com/privacy
```

Expected before the cutover: `404` for the permanent host, with a valid
certificate, and `200` for the earlier host.

The backend takes the Claude address from its build unless the service
environment sets it. No runbook sets it there, but a line left over from an
earlier setup would keep the earlier host alive after the cutover, and the
deployment check does not see it. Confirm once that there is none; the command
prints a count and no value:

```bash
sudo grep -c '^SKILLPILOT_CLAUDE_CONNECTOR_V1_PUBLIC' /etc/skillpilot/skillpilot.env
```

Expected: `0`. Remove such a line before the cutover.

### 11.2 Cutover

1. A deployment refuses a state whose Claude host nginx does not serve with
   a certificate of its own (`CHECK claude_endpoint_at_edge`). It does so
   before it updates the checkout, so the running backend is not affected and
   the cutover cannot go live before the preparation is done.
   `SKILLPILOT_DEPLOY_SKIP_CLAUDE_ENDPOINT_CHECK=1` skips the check; it exists
   for a server on which the connector is switched off on purpose.
2. Tell the learners of the beta beforehand: after the cutover they install
   the plugin that names the permanent endpoint and connect once. Learning
   progress stays, because it belongs to the SkillPilot ID and not to the
   connection.
3. Deploy in the approved window. After readiness, run the checks of
   section 5 against the permanent host, and confirm that `/mcp`, both
   metadata documents and `/privacy` of the earlier host answer `404`.
4. Publish the plugin that names the permanent endpoint (section 10).
5. Remove the earlier host once the checks have passed and a rollback is no
   longer wanted: its two nginx includes, then its certificate and its DNS
   record. Until then an incident revocation first takes the earlier TLS
   vhost out of the include list (support readiness runbook, incident
   containment), because the revocation tool refuses while any loaded vhost
   names the connector's internal path.

A rollback after the cutover is the deployment of a state that names the
earlier host again. The connections made at the permanent host stop working
with it, and learners connect again at the earlier host.
