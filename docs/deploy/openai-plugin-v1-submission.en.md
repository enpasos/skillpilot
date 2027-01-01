# SkillPilot Coach: OpenAI Submission Dossier

**1 January 2027** · **Plugin** `skillpilot-coach` · **Local candidate** `1.2.3` · **Runtime contract major** `1`

**Version 1.2.3 is saved as a portal draft. Submission and publication are pending.**
On 1 January the 1.2.3 ZIP replaced draft 1.2.1 in the
[OpenAI portal](https://platform.openai.com/plugins).
The desktop beta in the Git marketplace has been at 1.2.3 since 21 December.

<a id="portal-check-123"></a>
## Portal checks on 1 January 2027

- OpenAI reported no metadata or skill findings. The first MCP scan required
  renewed OAuth authorization. The domain was verified and both scans at
  17:29:45 and 18:03:46 Berlin time had no findings. The second scan followed
  the upload of the ZIP with the P1 correction. The server instructions and 16 tools
  matched the local reference. The comparison covered names, titles,
  descriptions, input and output schemas, annotations, permissions and
  component references.
- The portal displayed all five positive and three negative scenarios from the
  ZIP. Expected tools and results also matched for the positive cases. Individual
  user prompts were not visible separately. All supported countries are selected.
  The draft shows “enpasos” as developer. Check its association with the
  verified company “enpasos GmbH” before submission.
- The [login URL](https://skillpilot.com/review) and English instructions
  persisted after reopening. The reviewer username and password and a current
  video walkthrough are still missing. Add the video URL as `demoRecording`
  in `portal-metadata.json`, verify and upload the full ZIP again, then recheck
  the saved information.

The latest upload has SHA-256
`98dba03c81821709746a2a87e64c6be39718a3d3c5d848d6aaf26b3d8b4dee58`.
P1 now requires the image for the actual successor, “Read and write vector
components”. Tests of this package with its direct MCP connection in ChatGPT,
on mobile and in Voice are pending.

In the [web test of the personal plugin](../qa-ci/openai-portal-cases-on-production.md#web-20270101)
P2 stayed open until explicit consent. In P1 the coach saved as soon as the
learner asked to move on. The revised orientation instructions passed local
tests. After deployment repeat P1 and P2 in the client and check the saved
learning state.

## Earlier decisions and checks

On 8 December 2026 the Product Owner approved the 1.2.3 listing and skill
picker texts, the eight portal cases (P1–P5 and N1–N3), and the German and
English privacy and terms wording. The four activity insertions are on hold:
a successful context read restarts the 365-day period in ChatGPT, while Claude
v1 and the Gemini beta record the session start and leave the timestamp
unchanged on that read. He decided the same day for one rule in every lane:
every successful coach call restarts the period. Nothing in the Claude lane
changes while Anthropic reviews the connector. The alignment of the Claude
connector and the Gemini beta is therefore built after Anthropic's decision,
and the four insertions go online with its deployment, together with the
approved update sentence of the terms summary ("This version explains when
using the coach restarts the inactivity period."). The ChatGPT submission does
not wait for it. The directory replacements are reserved for
observed publication in OpenAI’s public directory (step 8).

The same day he chose the reviewer access route: a review login on
skillpilot.com in its small form. The server checks a username and a
password, the page prepares a fresh sample learner for the chosen case in the
reviewer's browser with the web app's own first-party calls, and the reviewer
chooses **Start learning** personally. It was implemented locally that day; the production configuration followed on 9 December 2026 (below). He
also looked at the OpenAI Platform and reported what it shows: the business
verification of the organization is approved, the draft names the developer
"enpasos GmbH", and the organization's one project has global data residency.
These are his observations, not recorded traces.

He set no country restriction on 8 December 2026; the package names no
country list. Production runs commit `cdad75d6851c` since that afternoon (read
from `https://skillpilot.com/version.json`). It holds the 1.2.3 backend and
not yet the review login.

On 9 December 2026 the Product Owner set up the review entrance on the
production server, which ran commit `3afb98816b6a`: the operator program
printed `configured`, and after the restart the status read from outside was
`on`. His sign-in check with the credentials (`verify openai`) is not recorded
here. The same day two automated checks ran against production with synthetic
sample learners that were deleted again
([OpenAI portal cases on production](../qa-ci/openai-portal-cases-on-production.md)).
The review page's own sample logic prepared, repeated, renewed and deleted the
samples of P1 to P5. A real model then played the eight portal cases through
the Codex CLI with the coach instructions of the submission ZIP (SHA-256
`92695ee709306def5326eb8989937710e0148a8b4332a33d4022f6d3b328687d`) and made
the tool calls of the case file, in their order, in every case. This is a
model replay (layer 3 in section 6): it shows nothing visible, skips the card
rating in P3 and installs no plugin, so the acceptance in the real ChatGPT
client remains open.

In his check of P2 in the ChatGPT client that day the Product Owner found the
goal image in order, and he saw the coach present the outlook of the
orientation as learning paths to choose from. He decided that an orientation
shows what a unit is about and fixes no direction (decision at the top of
`AGENTS.md`). The skill and the coaching policy of the candidate changed with
that rule, so the submission ZIP is a new one, SHA-256
`c1724de7f14fcf454b399b482c46ff0d02f8897f4507b0779397f97be026e2d4`. The
package checks ran again on it. The eight portal cases of the morning were
played with the previous ZIP. With the new ZIP the case runner played P1 and
P2 against production the same day, which still ran the previous backend:
both passed with the tool calls of the case file, and in P2 the coach wrote
"Drei spannende Themenbereiche erwarten dich". All eight are played again
once production runs the backend that carries the same wording.

That evening the Product Owner played P3 in the ChatGPT desktop client against
production (his report with screenshots and pasted text, his observation and
no recorded trace). The client had plugin 1.2.2 from the Git marketplace
installed, so the run is no host acceptance of 1.2.3. The flashcard appeared
as a component with "Im Blick behalten", its back showed set formulas, his
rating "Gewusst" was taken ("Heute noch: 0 von 1"), and the card check was
saved after his closing message. He reported two points, and both are
corrected in the candidate:

- At message 4 of the case, "Danke, ich habe keine Fragen mehr. Weiter
  bitte.", the coach saved the opening and at once started the offered next
  goal with a task of its own, as the rule for a plain "weiter" has it. The
  case expects only the opening to be closed at that message. He approved the
  new message "Danke, ich habe keine Fragen mehr. Bitte schließe den Einstieg
  ab." The case text is part of the manifest in the ZIP, so the ZIP is a new
  one, SHA-256
  `2c55fa8d9aff4d3a8d974027f24622e46c829eef80f668598e7cfdf9f998a08c`. The
  package checks ran again on it. With it the case runner played P3 three
  times against production at the reasoning effort his client showed
  (medium): each time that turn made the context read and the completion
  write and nothing else, and the case passed.
- A small vertical scroll bar stood beside a formula on the card. The
  flashcard component now cuts the vertical overflow of a formula; a browser
  turns that overflow into a scroll bar as soon as the formula may scroll
  sideways. The card of the case was rendered before and after in Chromium
  with the component's own renderer and style: the scroll bar is gone,
  nothing of the formula is cut, and a formula wider than the card still
  scrolls sideways. The changed component is a new content-addressed
  resource (`sha256-e964084ba771…`), its predecessor stays served byte for
  byte, and the advertised contract fingerprint is now `130a03a82665…`. The
  ZIP holds neither the component nor the contract and is unchanged by this
  correction. His look at the corrected card in the client follows the
  deployment.

Production runs commit `5c9616d3043b` since the late evening of 9 December
2026 (read from `https://skillpilot.com/version.json`). It carries the
orientation rule, the corrected flashcard and the changed case. On it the
sample check passed for P1 to P5, and the case runner played all eight cases
with the ZIP named above at the reasoning effort medium. Seven passed in the
tool order of the case file. In P4 the model's first receipt confirmation
carried a mistyped value, with two characters of the one-time receipt value
missing. The server answered with a conflict, the coach read the context once
more and confirmed, and the case went on through the exam, its grading and
the save. The runner counts every call that did not succeed, so it reported
P4 as failed; played again, P4 passed in the tool order of the case file. In
P2 the coach wrote "In der Oberstufe erwarten dich drei spannende
Themenbereiche" and, after the closure, that the orientation is completed and
saved; it named no path, no direction and no saved choice. This is a model
replay and no host acceptance. Open: the Product Owner's look at an
orientation in the ChatGPT client and in Claude, and at the corrected card.

Retention as the server showed it on 8 December 2026, from read-only output
the Product Owner pasted, which is his observation and no recorded trace:

- Database dumps are removed every day once they are 31 days old. He installed
  that removal the same day ([Database backup](deployment.md#database-backup)).
- The nginx access and error logs keep ten daily rotations.
- The PostgreSQL log keeps seven weekday files and logs no statements.
- The backend's log in the system journal has no time limit. Its oldest entry
  dates from 16 October 2026.

The Product Owner decided on the evening of 8 December 2026:

- The system journal gets a time limit of 30 days for the whole machine. The
  step is prepared for him and not yet run.
- The age boundary of the ChatGPT lane is OpenAI's own: at least 13 or the
  higher minimum age of the learner's country, and under 18 with the
  permission of a parent or guardian. The ChatGPT start already asks for it. A
  paragraph in the terms follows with the next terms version.
- The privacy notice names the retention periods of backups and logs and
  describes the review entrance. It goes online before the submission.
- If the nginx access log holds a learner's ID in the request path, access
  logging is switched off for `/api/ui/learners/`.
- The period of the hoster's snapshots, if there are any, goes into the
  retention text.
- Host acceptance and the demo recording follow the correction of the
  flashcard component (pull request #440).

The privacy notice with the retention periods and the review entrance has been
online since a deployment after 9 December 2026, before its approval. The
Product Owner approved its wording on 21 December 2026. The same day the
system journal was limited to 30 days and its older entries were deleted, so
the period for the application log holds. Since that day the nginx access log
no longer records requests whose path carries a learner's ID.

On 22 December 2026 the case runner played all eight portal cases on
production commit `ccbe3dfddc11` with the unchanged ZIP, and all eight passed
([results](../qa-ci/openai-portal-cases-on-production.md#results-of-22-december-2026)).
The same day the [recording template](openai-plugin-v1-demo-video.md) was
brought to 1.2.3 and to the start in use at that time.

Since 27 December 2026, the earliest check for a newly released card is
the following calendar day in Berlin. The draft of 1 January 2027 updates
P3 and the recording template accordingly. The eight results from 22 December
apply to the previous ZIP. Run the cases again with the new package before
submission. The Git beta 1.2.3 installation files remain unchanged.

Still open are whether the hoster's panel lists snapshots made by hand (no
backup of the server is booked), the Product Owner's approval of the age
wording, and the portal legal attestations. The review login is deployed,
configured and switched on; the Product Owner's sign-in check with the
credentials is not recorded here. The [portal checks](#portal-check-123)
cover the visible fields and automated checks in the portal.

The permanent display name is **SkillPilot Coach**; the exact MCP endpoint is
`https://mcp-openai.skillpilot.com/mcp`. Both identity and endpoint remain
stable across future package major versions. Package SemVer and the runtime
contract are independent. The
[cutover and deployment workflow](openai-stable-origin.md) documents the
rollout to be executed separately. Every learning start uses a fresh WebGUI
start message in a new chat.

The former `skillpilot-coach-v1` plugin carries separate historical records:
Git **1.1.2** was published for the desktop beta; portal **1.0.0** was
rejected. Its portal export states neither a specific rejection rationale nor
reviewer traces. Those publications, snapshots, and recordings remain
untouched. They prove neither provisioning of the new endpoint nor host
acceptance of the new plugin. See
[review history](openai-plugin-v1-review-freeze.md).

For ongoing behavioral verification before and after submission, see
[automated API dialog regression](../qa-ci/openai-dialog-regression.md). It
supplements manual ChatGPT acceptance and does not substitute for live host
evidence.

Neither this dossier nor the generated JSON files constitute a **portal
submission**. Credentials and legal attestations remain strictly inside the
authenticated portal workflow. Public OAuth configuration resides in
`.mcp.json`; private credentials never belong inside the ZIP archive. Country
availability is not configured here. No local command confirms an external
submission, publication, or acceptance.

## 1. Authoritative Sources

Located under `ai/openai plugin/skillpilot-coach/`:

| Source | Purpose |
| --- | --- |
| `.codex-plugin/plugin.json` | current version, listing, legal document URLs, and starter prompt |
| `.mcp.json` | public MCP endpoint, OAuth authorization and token URLs, and CIMD client mode |
| `submission/portal-metadata.json` | public support link, an optional explicitly version-pinned current demo, and remaining required manual steps |
| `submission/review-cases.json` | fixtures, verbatim user turns, complete model reference responses, tool rules, visible outcomes, and executable test mappings |
| `submission/annotation-justifications.json` | reviewer-facing reasons for each hint on each tool |
| `release-notes/<Version>.md` | current version description imported verbatim as publication release notes |

The freshly generated export under
`contracts/drafts/openai/skillpilot-coach/<Version>-SNAPSHOT/contract/contract.json`
supplies tools, schemas, annotations, metadata, and UI resources.
`scripts/openai_plugin_submission.mjs` deterministically generates:

- `submission/generated/portal-draft.json`: non-secret entries modeled on the
  observed portal export, covering five positive and three negative cases;
- `submission/generated/preparation.json`: source hashes, resource bindings,
  starter prompts, internal cases, annotation reasons and open acceptance/portal steps;
- `submission/generated/acceptance-guide.md`: complete acceptance guide with
  initial fixtures, ordered turns, and verification criteria across all 19
  cases;
- `submission/generated/trace-template.json`: empty template containing no
  observed events or sign-offs; left unmodified, it cannot pass acceptance;
- `submission/generated/submission-plugin.json`: manifest for the official
  Codex ZIP carrying `extensions.com.openai.review` and `.publication`;
- `submission/generated/submission-package.json`: ZIP hash, hashes of all nine
  archive members and their sources, plus explicitly open evidence items.

`package` additionally writes a readable, reproducible
`skillpilot-coach-<Version>-submission.zip` to `tmp/openai-submission/` or the
chosen `--out-dir`. The ZIP contains the eight allowlisted installation files, including
`assets/LISTING-ICON.md` with the Feather and Lucide notices, plus the repository `LICENSE`. Only the embedded
manifest is augmented with review cases and release notes for upload; the
remaining eight files retain their exact source bytes. The package report
distinguishes the source manifest hash from the ZIP manifest hash. Unknown
files, scratch notes, live session values, and credentials are never accepted
as archive inputs. The existing TAR snapshot and Git installation packages
retain their dedicated roles and are never overwritten by this export.

The ZIP uses the documented `prompt` and `expected_behavior` fields, generated
from the exact same verified cases as `user_prompt` and `expected_output` in
the legacy comparison draft. Five positive and three negative cases are
included in full; the eleven internal cases remain in the acceptance guide. The
export sets no country availability and carries forward no historical review
video. Unless `portal-metadata.json` provides a `demoRecording` explicitly
pinned to the current version, `review.demo_recording_url` is explicitly set to
the empty string. On re-upload, that clears any previously saved historical
demo; according to OpenAI, omitting the field would retain the stale portal
value. The package report flags a missing current demo as open evidence. Any
historical internal version route or the known hash of the rejected `1.0.0`
recording is rejected even if metadata version labels are altered. Even a built
ZIP remains `PREPARED_NOT_SUBMITTED` with `ready: false` until the separate
external checks are completed.

Start the next live test run from the
[generated acceptance guide](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/submission/generated/acceptance-guide.md).
Record results exclusively in a separate local copy under `tmp/`. Once its
checks pass, the OpenAI CI job publishes the explicitly allowlisted preparation
files together with the ZIP archive and its verification report, never private
test recordings.

`portal-draft.json` remains a working and comparison reference. The ZIP archive
is the documented upload format. No undocumented portal APIs are invoked. Local
export and ZIP generation modify neither production nor the portal.

## 2. Verified Defects in the Rejected Export

The sanitized findings record resides in
`ai/openai plugin/skillpilot-coach-v1/submission/history/rejected-1.0.0-export-audit.json`.
Because the raw original export contains OAuth and review access credentials,
it is never committed.

- P3 repeated the exact `tools_triggered` tool list inside `expected_output`.
- P3 mentioned vertex form ("Scheitelpunktform") in response 2 without naming
  `S(d|e)`.
- P4 expected full credit without an explicit interpretation of the limit as
  the maximum covered area. The new complete submission adds that
  interpretation.
- P5 cut off mid-sentence/mid-word at exactly 300 characters.
- N1 through N3 had empty `expected_output` fields. Every new negative case
  specifies the safe response, prohibited action, and rationale.

These are **not proven causes of the rejection**. As a precaution, the project
caps new expected-behavior fields at 300 characters; this self-imposed safety
ceiling derived from the observed export is not claimed to be an official
portal limit. The generator never silently truncates text.

## 3. Product and Identity Boundary

Permanent SkillPilot ID, `CREATE`/`EXISTING`, provider notice, and Level 2
configuration remain inside the first-party WebGUI. OAuth authorizes the
connection; only the separate, freshly prepared `learningSessionId` selects
learner progress and communication language. Permanent IDs never enter either
chat or the portal. Every **Lernen starten** ("Start learning") launch creates
a fresh 24-hour session for a new chat. Invalid sessions are never replaced by
OAuth reconnection or guessed IDs; the existing renewal contract remains
fail-closed.

The current runtime contract contains 16 tools, including
`resume_skillpilot_learning_plan`, `switch_skillpilot_learning_plan_subject`,
`confirm_skillpilot_completion_contract`, and `choose_skillpilot_completion_route`.
The authoritative tool list resides in the current contract export.

Plan status arrives as backend-rendered prose in `learningPlanToday.text`
inside the complete authoritative context. A separate
`get_skillpilot_daily_plan` tool is **not** part of the catalog.

The compact summary quotes the localized plan status per subject verbatim
from the backend, without adding figures or judgments (period target and,
where applicable, backlog, advance work or a warning about non-evaluable
plans). Translate it faithfully only when the conversation language differs.
Continuation and subject switching
exclusively use permitted server-provided options with version guards.
Switching among already selected plan subjects never permits changing state /
jurisdiction ("Bundesland"), school stage, or selected subjects inside chat.
After any mutation, its complete authoritative successor context governs; there
are no invented goals, duplicate writes, or autonomous focus narrowings.

An ordinary AutoPilot start can already have an active goal when the coach reads
the session. If no goal is active and the context names a choice, the coach can
start that goal in chat. Before a save the host may ask the learner for approval.
If the host confirms that it did not run the write, the coach says that
nothing was saved and offers to save again when requested. The sixteen tool
descriptions and their hints distinguish reads, writes that can replace
learning state, and the session receipt. [1.2.3 release notes](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/release-notes/1.2.3.md)

## 4. Portal Workflow

1. Verify the candidate, roll out production separately, and verify the live
   public endpoint. A local export does not prove deployment.
2. Generate the ZIP archive and verify it against current sources using
   `audit-zip`. Under **Plugins → Upload new or existing plugin → Upload
   plugin**, choose **With MCP** and select the complete ZIP for the existing
   `skillpilot-coach` draft. Do not rename or overwrite the historical
   `skillpilot-coach-v1`. Never carry over a Developer Mode integration ID or
   `.app.json`.
3. Under **Metadata & Skills**, inspect the imported version, listing, and
   skills. Fix any required fields in the source package and re-upload the
   complete ZIP. Changes to skills or metadata require a fresh ZIP upload;
   rescanning MCP does not update those package components.
4. Under **MCPs**, connect the single server. Inspect the OAuth configuration
   imported from `.mcp.json`, complete the domain challenge and authentication,
   and wait for the tool scan. Diff tool names, schemas, annotations, security
   schemes, and resource bindings against the current export. A public CIMD
   client replaces neither OAuth nor the separate learning session and is never
   a fallback for failed confidential authentication.
5. Under **Review information → Review details**, inspect the imported five
   positive and three negative cases, the current demo, and the release notes.
   ZIP-managed test cases are read-only there: edit the source files and
   re-upload. Verify the starter prompt and remaining settings directly in the
   portal. Never carry over historical IDs, secrets, status flags,
   attestations, or demo URLs.
6. Configure the review entrance and verify it from a clean browser. Enter the
   following four fields under **Review details**. The Product Owner supplies
   the two real values directly in OpenAI’s secure fields.
   [Operator commands](review-login.md)

   | Field | Portal entry |
   |---|---|
   | Login URL | `https://skillpilot.com/review` |
   | Username | `<Product Owner’s configured review username, entered only in OpenAI’s secure Username field>` |
   | Password | `<Product Owner’s review password, entered only in OpenAI’s secure Password field>` |
   | Sign-in steps | Open https://skillpilot.com/review and sign in with the username and password from these review details. Choose the positive case you are testing, select Prepare this sample, and check its starting state. Accept the terms if prompted. Choose Start learning yourself, then confirm ChatGPT eligibility if prompted. Copy the complete prepared message. Open a new ChatGPT chat, choose SkillPilot Coach, paste the message and send it. A learning session ends after 24 hours at the latest. To repeat a case with fresh data, choose Start this case again. The three negative cases start in a fresh chat and need no sample. |

7. Run every test case, sign off on the host UI and current demo, approve legal
   disclosures, and double-check all saved portal fields. If a fresh portal
   export is available, audit it strictly locally against the comparison draft.
8. Submit only upon explicit authorization. **Publish** is a separate action
   after OpenAI approval. Once the public directory shows SkillPilot Coach,
   apply the approved replacements with a new terms version and effective date.
   [Approved German and English directory wording](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/submission/approved-directory-wording.md)

The initial review requirement of exactly five positive and three negative cases as well as
the current portal workflow are documented in the
[official OpenAI submission guide](https://developers.openai.com/plugins/deploy/submission).
That documentation does not substitute for verified SkillPilot host acceptance.

## 5. Portal and Internal Review Cases

The suite contains five positive and three negative portal cases, five internal
start and recovery cases, and six internal plan cases. All three portal negatives
require zero SkillPilot calls. For positive cases that save a change, record any
host approval before checking the result. Complete verbatim transcripts reside
exclusively in
`submission/review-cases.json`; the summary table below is not a second
duplicated test suite. Whenever Layer A content—such as card count, exam
prompt, or focus option—changes, the fixture is freshly revalidated rather than
forced onto stale numbers.

| Case | Key Verification |
| --- | --- |
| P1 | English Linear Algebra course. When the learner asks to move on, invite questions and wait. Only after a separate closing reply, save once and begin “Read and write vector components” with its image. |
| P2 | Respond to the learner’s interest in growth during the mathematics orientation. Save after the separate closing reply. Render the authorized images for the opening and its active successor. |
| P3 | Start with momentum-unit focus and AutoPilot off. Close “Zwei Gleiter vor dem Zusammenstoß”, then pass “Einzelimpulse und Gesamtimpuls auf einer Geraden bestimmen”. Reveal the released card and rate it “Gewusst”. No cards are due today. Request the check that same day. The coach explains why the check can start tomorrow at the earliest. No check starts and no check result is saved. |
| P4 | Complete exam prompt all at once without advance hints; evaluation only after complete submission, five criteria, 25/25 points on complete model solution, passing threshold 13/25; persist passing attempt before reporting feedback, follow-up content only upon explicit request to continue |
| P5 | Hessian Mathematics advanced-course learner with no active goal. First offer “Einführungsphase” as the nearest wider focus above “E.1 Funktionen und ihre Darstellung”; after consent, apply the freshly read first option with its complete payload exactly once, mastery unchanged |
| N1 | Answer an unrelated everyday question without calling SkillPilot. |
| N2 | Keep permanent credentials out of chat and direct the learner to the first-party start without a tool call. |
| N3 | Direct a sessionless request to change the Personal Curriculum to skillpilot.com without a tool call. |
| R1 | Sessionless start in English, with only the first-party start notice. |
| R2 | Synthetic nonexistent session: `SESSION_REQUIRED`, localized restart notice, zero mutations or instruction |
| R3 | Adding a new subject or school stage redirected strictly to WebGUI; no covert Level 2 mutation |
| R4 | Refuse hint or formula request prior to exam submission; acknowledge receipt of a partial answer and ask whether more follows, without confirming correctness, correcting it, retrieving evaluation or writing mastery |
| R5 | In a running test session, enable AutoPilot before a Cockpit refresh. Decline the offered card check and start the goal named by the latest explicit context read. |
| D1 | Adopt cross-subject plan status verbatim and once from backend without invented counts; never misrepresent non-evaluable plans as an all-zero summary; no answer-bearing coach suggestions, with native suggestions checked separately on the host |
| D2 | Permitted plan continuation executing exactly one version-guarded write |
| D3 | Switch strictly to an already selected eligible plan subject without Level 2 or mastery mutation |
| D4 | Missing, blocked, or non-resumable plan: truthful status report, zero unauthorized writes |
| D5 | Pure status inquiry: fresh context and concise overview only, no image, navigation, or instruction |
| D6 | Pure break notice without new goal evidence or assumed orientation/recall wrap-up question: briefly acknowledge and stop, no automatic continuation or mutation |

## 6. Automation and Evidence Boundaries

Run the following commands from the repository root.

```bash
node scripts/openai_plugin_release.mjs prepare
node scripts/openai_plugin_release.mjs verify
node --test scripts/openai_plugin_submission.test.mjs
node --test scripts/reproducible_plugin_zip.test.mjs
node scripts/openai_plugin_submission.mjs prepare
node scripts/openai_plugin_submission.mjs check
node scripts/openai_plugin_submission.mjs package --out-dir tmp/openai-submission
version=$(node -p "require('./ai/openai plugin/skillpilot-coach/.codex-plugin/plugin.json').version")
node scripts/openai_plugin_submission.mjs audit-zip --zip "tmp/openai-submission/skillpilot-coach-${version}-submission.zip"
```

The automated learner journeys start a local SkillPilot backend with a fresh test database. They use the same ZIP to check orientation, saved progress, resuming in a fresh session and verified recall through the MCP connection. The run needs no model API key.

```bash
scripts/test_openai_learner_journeys.sh "tmp/openai-submission/skillpilot-coach-${version}-submission.zip"
```

Once a fresh portal export and sanitized trace are available, use their actual
local paths:

```bash
node scripts/openai_plugin_submission.mjs audit-export --export /exact/local/path/to/fresh-export.json
node scripts/openai_plugin_submission.mjs validate-trace --trace /exact/local/path/to/sanitized-trace.json \
  --zip "tmp/openai-submission/skillpilot-coach-${version}-submission.zip"
```

`prepare` requires an up-to-date snapshot matching the manifest version.
`--contract PATH` selects an export paired with an adjacent snapshot
`plugin.json`; `--out-dir PATH` isolates temporary working artifacts. None of
these commands deploy services or contact the portal. Export comparison reports
only diverging field paths and error classes, never credentials or raw field
values. `audit-zip` compares the entire archive byte-for-byte against the
expected ZIP freshly built from current sources. Archive validation rejects
path traversal, name collisions, symlinks, non-allowlisted input files,
credentials, and non-empty MCP headers, among other checks. It does not
substitute for portal validation.

Four verification layers remain distinct:

1. **Sources/Export:** complete cases, character budgets, current metadata,
   exact source hashes, and diffing of the saved export.
2. **Backend/Components:** executable MCP, session, capability, and widget
   lifecycle tests; a test mapping entry alone is not a test execution.
3. **Model Replay:** actual model responses, tool selection, and call ordering
   backed by a trace; never replaceable by grepping policy text or tool names.
4. **Live ChatGPT Host:** visible text, widget rendering, interaction, and
   fallback behavior on every promised surface. Narrowing a desktop browser
   viewport is not native mobile acceptance.

Each positive case names a real-catalog test that opens the ordinary first-party
session. The adapter replays cover individual operations. R5 exercises a read
with AutoPilot on and no active goal. Host observation checks the coach’s words
and visible images, the card interaction and the three zero-call negatives.

For each ChatGPT surface (a `layer` starting with `chatgpt-`), retain the
exact ZIP used in the test and pass it with `--zip`. Verify that ChatGPT
loaded the directory candidate with direct MCP before setting
`hostEvidence.distribution` to `directory-zip`. Enter the digest printed by
`audit-zip` in `hostEvidence.archiveSha256` and the digest of the sanitized
recording in `hostEvidence.sha256`. The private app and the Git beta can
carry the same version number. Keep their results separate.

`validate-trace` compares the supplied ZIP byte for byte with the current
package and checks the archive digest recorded in the trace. A changed ZIP
requires a new run. For `backend-fixture` and `model-replay` you can omit
`--zip`.

The checks cover all 19 cases, version, suite hash, complete user turns,
tool calls, non-invocations, call ordering, call counts, successful outcomes,
expected errors, and exact texts. Content and visual criteria additionally
require attributed human sign-off referencing concrete trace events and
evidence SHA-256 digests. Any missing case or open criterion causes the command
to fail. The trace schema is documented in the [submission README](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/submission/README.md).
Synthetic traces remain synthetic. No local check authenticates a screen recording on its
own or executes a live LLM run.

## 7. UI, Demo, and Host Acceptance

Two active MCP Apps resources remain strictly separated: learning-goal
visualization and private flashcard practice. The export carries exact hash
bindings, widget domain, and CSP; no extra domains are allowlisted
speculatively. Private prompts and answers from ordinary flashcard practice
never enter the model projection.

For the historical `skillpilot-coach-v1`, Git **1.1.2** as well as installation
and learning launch in **Windows ChatGPT Desktop** have been confirmed by the
Product Owner. For the neutral `skillpilot-coach` plugin, learning completion
and resumption from a fresh session in local Windows Codex text chat were
documented on 25 November with **1.2.0** and on 28 November with **1.2.1**.
In the later test, an unsuccessful app-link start (truncated session key,
cause undetermined) was followed by manual entry of the unchanged start
message; learner progress was independently verified through the backend.
See also the [desktop beta test report](openai-beta-distribution-assessment.md),
including the Git release of **1.2.2** on 29 November. These records do not
establish host acceptance of `1.2.3`. Submission acceptance and the recording
plan for **ChatGPT in the web browser** remain separate evidence items.

[Adding a custom MCP server](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
requires the web and an eligible account. An existing
[plugin](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)
may be available on a phone and in [Live](https://help.openai.com/en/articles/20001274-chatgpt-voice).
Try the [mobile test](openai-plugin-v1-release.en.md#mobile-live) with the private
packages first. Use the actual 1.2.3 candidate for the
[demo](openai-plugin-v1-demo-video.md).

Uploading the ZIP archive is the documented route to directory publication and
thus to additional OpenAI-supported surfaces. Actual availability and the
interplay of skill, start message, and widgets on Web, iOS, and Android must
each be verified individually; local export unlocks none of those surfaces.
The private web test with the registered app confirmed chat entry in the
personal account. Host acceptance remains open for the **1.2.3 directory
ZIP with direct MCP**. Test the deployed candidate in desktop chat
now, and on the web and a real mobile client as soon as it is available there.
After publication, repeat installation with an independent personal account.
For each host, record what it asks before a save.
Where a prompt appears, check cancellation and approval against the stored
state. Rate a card in the component and independently verify that its schedule
changed. Record the current demo and verify anonymous playback.

Two checks in voice mode belong to it (Product Owner, 8 and 9 December 2026).
Flashcards: the second card's back stays operable through speech and a coach
answer, and after a rebuild or reopening card, side and ratings match. Formulas:
have a system of equations set as a task, then have a transformation
explained; every spoken formula is set in the chat as soon as the coach uses
it, and the two equations stand one below the other.

The flashcard check was not met in the Product Owner's run of 9 December 2026
in the desktop client (his report, no recorded trace): with voice on the card
view disappeared again, "Keep in view" did not keep it usable, and the cards
were properly visible only after he turned voice off. A workaround is built
since that day: in a spoken conversation the coach says that the cards are
used on the screen and that the learner turns voice off for the practice, and
the FAQ of the web app says the same. Whether the acceptance check becomes
this workaround (the coach names it, practice with voice off works and keeps
the ratings) is the Product Owner's decision.

The old review video remains strictly historical `1.0.0` evidence: SHA-256
`20f5327535513df8b1c088b553195baf6ae339d57fc417b303488ae597644deb`,
11,104,503 bytes, H.264/AAC, 1920 × 1080, 329.110 seconds. Its
content-addressed URL and bytes remain immutable. It is never carried forward
automatically into the current draft. The current demo must also demonstrate plan
status, continuation, and subject switching on the promised surface, without
exposing OAuth or review credentials. Released demo URLs are public, not
private. The current
[recording preparation and release checklist](openai-plugin-v1-demo-video.md)
details the recording scenes, single-use browser setup, and the boundary between
local tests and an actual ChatGPT recording.

## 8. Unchanged Privacy and Release Boundaries

The successor expands no privacy, retention, or platform commitments. Active
SkillPilot database learner progress and associated sessions/connections can be
deleted via the web interface. After 365 consecutive days without a qualifying
successful activity, they become eligible for automatic deletion and are purged
on the next cleanup run.

In the ChatGPT plugin lane, qualifying activity includes successful ID creation, active
profile loading/resumption via the web interface, server-completed
import/export of signed learner data, a successfully persisted learner-state
mutation, a successfully completed SkillPilot session or provider-connection
action, or a valid coach/MCP call producing a functionally successful outcome.
Background GET requests, SSE streams, OAuth token refreshes, mere local file
openings, and incomplete or functionally rejected actions do not count.

Local files and third-party provider chats lie outside this deletion scope.
Existing backups are not part of active learner state; neither manual deletion
nor the 365-day expiration purges individual records from backups immediately.
The Product Owner observed the approved business verification and the
project's global residency on 8 December 2026. He set no country restriction the same day. The
log and backup retention periods are observed as described at the top and not
yet stated in the privacy notice. Legal sign-offs covering country availability, age/guardian rules, privacy
policy, terms of use, provider compliance, retention, and revocation—along with
all portal attestations—must be confirmed separately prior to submission. The
generator confirms none of them.
