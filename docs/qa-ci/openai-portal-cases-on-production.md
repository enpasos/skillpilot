# OpenAI portal cases on production

## Purpose

The ChatGPT submission names eight portal cases: P1 to P5 (positive) and
N1 to N3 (negative) in
`ai/openai plugin/skillpilot-coach/submission/review-cases.json`. For each
positive case, `review-recipes.json` beside it describes a sample learner. A
reviewer signs in at `https://skillpilot.com/review`. The page prepares a
fresh sample learner for a case with ordinary first-party calls
(`app/src/utils/reviewSample.ts`). The reviewer then starts learning and
pastes the start message into a chat.

Two tools run this against a live origin:

- **Sample check** (`check:openai-review-samples`). For each positive case it
  prepares the sample. It then prepares it again and reads it as after a
  reload; neither may create or change anything. It prepares the case again
  from scratch (same state, new learner), deletes the sample and checks that
  no learner is left. It proves that the review page's own code can prepare,
  keep, renew and delete every sample on that origin. It needs no review
  login, because behind the sign-in the page uses only the ordinary
  first-party calls, and no model.
- **Case runner** (`run:openai-portal-cases`). It plays the eight portal cases
  with a real model. For a positive case it prepares the sample and makes the
  ordinary learning start (`requestOpenAiMcpStart` in
  `app/src/coachVariants/openAiMcp/request.ts`). It then sends the case's
  learner messages turn by turn to the Codex CLI, which talks to the live
  coach endpoint through its own OAuth sign-in. It compares the tool calls
  with the case file (required, forbidden, order), reads the sample state
  afterwards and deletes the sample. A negative case gets no sample and must
  call no tool. It proves that a model with the checked coach instructions of
  the submission ZIP makes the tool calls the case file expects against
  production, and that every call succeeds.

## What they do not prove

- Nothing visible is checked: no goal image as rendered, no flashcard
  component, no voice.
- The `ui` turn of P3 (a card rated in the flashcard component) is skipped.
  The app-only tool `review_skillpilot_memory_practice_card` is therefore not
  required there and is left out of the expected order.
- The model gets the checked coach instructions of the ZIP (skill and coaching
  policy) as developer instructions. The plugin is not installed in the CLI,
  so the loading of the skill by a host is not exercised.
- The model is the CLI's default model.
- Since Codex CLI 0.179 (VS Code extension 26.1215, December 2026) the model
  can call tools through the CLI's code mode: an `exec` item of the host wraps
  the coach calls. On 21 December 2026 this happened in the first turn of
  every positive case; the later turns called the coach directly. The case
  runner counts these items as the host's transport and judges the coach
  calls inside them; shell and the other exec tools stay disabled and the
  sandbox read-only. The code mode host cannot be switched off: with
  `--disable code_mode_host` the CLI makes no tool call at all (tried on
  21 December 2026).
- This is a model replay against production (layer 3 in section 6 of the
  [submission dossier](../deploy/openai-plugin-v1-submission.en.md)), not the
  acceptance in the real ChatGPT client (layer 4).

## Prerequisites

- Node from `.nvmrc` and the app dependencies (`npm --prefix app ci`).
- For the case runner: the Codex CLI on `PATH`, signed in with ChatGPT
  (`codex login status`).
- For the case runner: a one-time OAuth sign-in of the CLI to the coach
  connection, done by the Product Owner in a browser with the command below.

```bash
codex -c 'mcp_servers.skillpilot-coach.url="https://mcp-openai.skillpilot.com/mcp"' mcp login skillpilot-coach --oauth-client-registration auto
```

The page shows the button "Authorize app". Afterwards
`codex -c 'mcp_servers.skillpilot-coach.url="https://mcp-openai.skillpilot.com/mcp"' mcp list`
shows `OAuth` for `skillpilot-coach`. The way back is the same command with
`mcp logout skillpilot-coach`. The address is given with `-c` only, so the
user's Codex configuration file is not changed.

Until production carries the fix of the
[native consent page](../deploy/openai-native-cimd.md#consent-page-in-the-browser)
of 21 December 2026, Chrome and Edge stop after "Authorize app" without
reaching the CLI. The server has already stored the consent then, so a second
click shows Spring Boot's Whitelabel page with status 400. The command ends
with "deadline has elapsed". Started again, it signs in within seconds without
a page, because the consent is stored.

The case runner takes the coach address from the checked ZIP; for the
current plugin it is the address above.

## Run

From the repository root. A relative path is read from the directory the
command is started in.

```bash
# Sample check: all positive cases, or the named ones
npm --prefix app run check:openai-review-samples -- https://skillpilot.com
npm --prefix app run check:openai-review-samples -- https://skillpilot.com P1 P4

# Build the submission ZIP
node scripts/openai_plugin_submission.mjs package --out-dir tmp/openai-submission
version=$(node -p "require('./ai/openai plugin/skillpilot-coach/.codex-plugin/plugin.json').version")

# Case runner: all eight cases, or the named ones
npm --prefix app run run:openai-portal-cases -- https://skillpilot.com "tmp/openai-submission/skillpilot-coach-${version}-submission.zip"
npm --prefix app run run:openai-portal-cases -- https://skillpilot.com "tmp/openai-submission/skillpilot-coach-${version}-submission.zip" tmp/openai-portal-cases/p3-again P3

# Dry run: samples and learning starts as above, nothing to a model
COACH_DRY_RUN=1 npm --prefix app run run:openai-portal-cases -- https://skillpilot.com "tmp/openai-submission/skillpilot-coach-${version}-submission.zip"

# With the reasoning effort a desktop client shows ("GPT-6.2 Sol Mittel" is the effort "medium")
COACH_REASONING_EFFORT=medium npm --prefix app run run:openai-portal-cases -- https://skillpilot.com "tmp/openai-submission/skillpilot-coach-${version}-submission.zip" tmp/openai-portal-cases/p3-medium P3
```

Without `COACH_MODEL` and `COACH_REASONING_EFFORT` the CLI's own defaults
apply, on 9 December 2026 the model `gpt-6.2-sol` without reasoning effort.
The desktop client of that day ran the same model with the effort "Mittel",
and the coach behaved differently there: at a plain "weiter" after an opening
it started the first offered goal at once (the Product Owner's report), which
the replay without effort had not done. A replay that shall stand for a
client names that client's effort.
`report.json` records both values.

The arguments of the case runner are the origin (`https://` and a host
name, nothing else), the ZIP, an optional output folder and optional case
ids. A third argument of the form of a case id (a capital letter and a
number) is read as a case id. Without an output folder the runner writes to
`tmp/openai-portal-cases/<UTC time>` of the repository, for example
`tmp/openai-portal-cases/2026-12-09T14-05-00Z`. The CLI's working folder lies
inside the output folder and is removed after each case.

Before the first case the runner checks the ZIP against the checked-out
sources (`scripts/openai_plugin_submission.mjs check --zip`), so the ZIP must
be built from the same checkout. An origin of another form, an unknown case
id, a missing ZIP or a ZIP that fails this check stops the run before any
request.

A dry run is not free of production writes: it prepares and deletes the
samples and makes the learning starts; it only sends nothing to a model. It
reports no case as passed. Its last line is
`DRY RUN: nothing was sent to a model`, `report.json` carries
`"dryRun": true`, and its exit code is 0 only when every setup and cleanup
step worked.

## What a run writes on production and how it cleans up

- **Sample learners.** Synthetic learners, created and set up with the
  ordinary public calls of the review page (new learner, curriculum,
  preferences, personalization, focus, active goal) and deleted again with
  the ordinary deletion call. The sample check creates two learners per case,
  one after the other; the case runner creates one per positive case.
- **Learning sessions.** One per positive case of the case runner, from the
  ordinary learning start, for a sample that is deleted at the end of the
  case. A learning session ends after 24 hours at the latest.
- **Saved results.** Only on these samples, written by the coach during the
  case.
- **CLI sessions.** The CLI keeps a record of each session on the local
  machine, start message included. The runner removes the session of each
  case afterwards (`codex delete <thread> --force`).

Both tools attempt cleanup even after a failure. They keep the sample ID in
memory until an uncached GET returns 404. After a network error, 429 or 5xx,
the deletion can be retried up to nine times over about five minutes. After
DELETE returns 204 or 404 only the GET is retried. Creation, start and coach
requests are never replayed by this mechanism. A prolonged outage or process
exit can still leave a sample on the server.

The sample check reports `cleanup INCOMPLETE` if deletion remains unconfirmed.
The case runner reports "the sample could not be deleted". Both stop before
creating another sample. Removal of the CLI session is checked separately.

## Privacy

- Only synthetic learners are used.
- Learning session values (`sps_…`) and token-like strings (three
  dot-separated parts starting with `eyJ`) are redacted in everything the case
  runner writes to disk: event logs, replies and findings. The sample check
  writes nothing to disk.
- The start message with its short-lived session value goes to the model, as
  in every ordinary start.
- The permanent ID of a sample never leaves the script and the first-party
  calls: it is not printed, not written to disk and not sent to the model.

## Usage and duration

Measured on 9 December 2026: the eight cases took about 8 minutes with 27
model turns. They used 15.7 million input tokens, of which 14.9 million were
cached, and 40 thousand output tokens. This counts against the usage limits
of the ChatGPT account the CLI is signed in with; no paid API key is used. The
sample check took about 32 seconds for P1 to P5 and reported 174 requests.

## Reading the result

Sample check, one line per case and a last line:

- `P1 ok  1.3s  {…}`: the case passed; the object is the state the sample
  showed (subject, course, focus, active goal, AutoPilot).
- `P1 FAILED  <reason>  cleanup done` (or `cleanup INCOMPLETE`).
- `requests <n>; ALL CASES PASSED` or `requests <n>; FAILED`. The exit code is
  0 only when every case passed.

Case runner on the console:

- one line per model turn, for example
  `P3 switch: get_skillpilot_context, set_skillpilot_active_goal`; a `!` after
  a tool marks a call that did not succeed, `ERROR` a turn that failed; the
  `exec` items of the code mode host are not listed;
- one line per case, for example `P3 PASSED  cleanup: deleted`, with
  ` (order differs from the case file)` where it applies and the findings of
  a failed case below it; a call that did not succeed names the first text
  the host or the server gave for it;
- `ALL CASES PASSED` or `SOME CASES FAILED` at the end. The exit code is 0
  only when every case passed.

A case passes when it has no finding: every turn ended without an error,
every call went to the coach connection and succeeded, no forbidden tool was
called, a negative case called no tool, every required tool was called, the
sample was set up and deleted, and the CLI session was removed. In P1 and P2
the only save must occur on the separate closure turn and the successor image
must follow it. P1 has no opening image. P2 requires one on its start turn.
These checks use the turn and tool names. Inspect the displayed pictures in
the client. Exact agreement with a complete order in the case file is
reported separately.

`report.json` in the output folder:

- `origin`, `endpoint` (the coach address of the ZIP), `archiveSha256` (of
  the checked ZIP), `model` and `reasoningEffort` (`CLI default` where the
  variable was not set), `dryRun`, `finishedAt`;
- per case: `id`, `title`, `passed` (`null` in a dry run), `findings`,
  `orderAsInCaseFile` (`null` in a dry run), `called` (the coach tools in call
  order), `expectedOrder`, `stateBefore` and `stateAfter` (the sample as the
  review page reads it), `cleanup` (`deleted`, `not needed`, `INCOMPLETE`),
  `cliSession` (`removed`, `not created`, `NOT REMOVED`), `seconds` and
  `turns`. A turn holds its tool calls (tool, server, status, failure, the
  reason of a failure, argument names), `codeModeExecs` (the number of `exec`
  items of the code mode host), the coach's reply, an error and the token
  usage, or the reason it was skipped.

Beside the report, `<case>-<NN>-<turn>.jsonl` holds the CLI's JSON events of
each turn, redacted.

## First results (9 December 2026)

Production commit `3afb98816b6a`, submission ZIP SHA-256
`92695ee709306def5326eb8989937710e0148a8b4332a33d4022f6d3b328687d`:

- the sample check passed for P1 to P5;
- the case runner passed eight of eight cases, with the tool order of the case
  file in every case.

These runs used the working versions the two tools were made from. The tools
add the removal of the CLI sessions and the verdict of a dry run. The tools
themselves ran the same day on the same production commit: the sample check
passed for P1, and the case runner passed N2 and P5 in the tool order of the
case file and removed both CLI sessions.

Later that day the skill and the coaching policy of the candidate changed
(an orientation presents topic areas and fixes no direction), which made a
new submission ZIP, SHA-256
`c1724de7f14fcf454b399b482c46ff0d02f8897f4507b0779397f97be026e2d4`. On the
same production commit the case runner passed P1 and P2 with it, in the tool
order of the case file. All eight cases are due again once production runs
the backend that carries the same wording.

In the evening message 4 of P3 changed, with the Product Owner's approval,
from "… Weiter bitte." to "… Bitte schließe den Einstieg ab.". In his own run
of P3 in the desktop client the coach had taken the plain "weiter" as the
choice of the offered next goal and started it, where the case expects only
the opening to be closed. With the ZIP of that change (SHA-256
`2c55fa8d9aff4d3a8d974027f24622e46c829eef80f668598e7cfdf9f998a08c`) the
case runner passed P3 three times on the same production commit with
`COACH_REASONING_EFFORT=medium`. In each run the turn of message 4 called
`get_skillpilot_context` and `set_skillpilot_mastery` and nothing else. Two
runs kept the tool order of the case file; in one the coach started the
opening at the first message already, which the verdict allows.

Production moved to commit `5c9616d3043b` late that evening. On it the sample
check passed for P1 to P5, and the case runner played the eight cases with the
same ZIP and `COACH_REASONING_EFFORT=medium`. Seven passed in the tool order
of the case file; P4 was reported as failed. In its first turn the model sent
a receipt value with two characters missing to
`confirm_skillpilot_completion_contract`. The server answered
`STATE_CONFLICT`, the coach read the context once more, confirmed with the
right value and went on through the exam, its grading and the save. Played
again alone, P4 passed in the tool order of the case file. A call marked `!`
therefore needs a look at its arguments in the turn's `.jsonl` before it
counts against the coach or the server.

## Results of 21 December 2026

Production commit `dfa23e03d54f` (its `version.json` reports `"dirty": true`),
the same submission ZIP as on 9 December 2026 rebuilt byte for byte (SHA-256
`2c55fa8d9aff4d3a8d974027f24622e46c829eef80f668598e7cfdf9f998a08c`), Codex
CLI 0.179.0-alpha.5.1 with `COACH_REASONING_EFFORT=medium`:

- the sample check passed for P1 to P5 (174 requests);
- the case runner of that day reported all five positive cases as failed:
  every `exec` item of the new code mode counted as a call outside the coach
  connection. Apart from these items every required coach tool was called
  and succeeded, no forbidden tool was called, N1 to N3 called no tool and
  passed, every sample was deleted and every CLI session removed. P2, P3 and
  P4 kept the tool order of the case file;
- in P1, P2 and P5 the first context read of a later turn carried no
  `learningSessionId`; the server refused it by the tool's input schema
  (`required property 'learningSessionId' not found`) and the model read
  again with the value in the same turn. P1 also rendered the image of the
  next goal after the save.

With the runner that counts the `exec` items as transport, P2 and P4 passed
the same day in the tool order of the case file (`codeModeExecs` 6 and 5, all
in the first turn); P2 read every context with its `learningSessionId` this
time.

## Results of 22 December 2026

Production commit `ccbe3dfddc11` (`"dirty": false`), the unchanged submission
ZIP (SHA-256
`2c55fa8d9aff4d3a8d974027f24622e46c829eef80f668598e7cfdf9f998a08c`), Codex CLI
0.179.0 with its default model and `COACH_REASONING_EFFORT=medium`: the case
runner passed eight of eight cases. Every call succeeded, N1 to N3 called no
tool, every sample was deleted and every CLI session removed. The cases ran in
three groups (N1 to N3, then P1 and P4 beside P2, P3 and P5). The separate
sample check was not run that day.

P2, P4 and P5 kept the tool order of the case file. Two cases differ from it:

- P1 also rendered the image of the next goal after the save, as on
  21 December.
- P3 read the unit card check again in the two turns after its start, and read
  the context once more after the save. The check was recorded once.

This is a model replay and no host acceptance.

## P3 changed on 1 January 2027

The [current P3](../deploy/openai-plugin-v1-submission.en.md) asks for a
check on the day the card was learned. The coach must explain that the
earliest check is tomorrow. Starting a check or saving a check result fails
the case. The December runs used the previous case. The CLI skips the card
rating, so verify that step separately in ChatGPT.

<a id="web-20270101"></a>
## ChatGPT Web and the P1 correction on 1 January 2027

The personal SkillPilot Coach 1.2.3 used its registered app in Firefox
against production `fab700a9eb1c`. Both examples started from separate
personalised synthetic profiles through the normal website launch. Neither
conversation required a restart.

- P1 started in English with “Start Linear Algebra”. After “I'd like to move
  on from the introduction.” the coach marked it complete and began “Read
  and write vector components” with an image. The stored goal had already
  changed. The test stopped before the separate closure reply. P1 failed.
- P2 answered the graph question in German. The original goal was still
  active before the fifth message. Only after explicit closure did the
  stored goal change to “Warum Mathematik? – Entdecken, Muster & Alltag”.
  Both image components appeared. The voice button was enabled at 500 CSS
  pixels. Spoken tool use and the native mobile app remain untested.

The corrected portal ZIP requires P1's actual successor and image. The local
backend now gives separate instructions for orientation goals. Verify the
timing of the save again after deployment. The personal plugin uses an app
reference. Acceptance of the directory ZIP with direct MCP remains open.

Earlier CLI runs with the prior ZIP passed six of eight cases. In P1 and P2
the first follow-up context call omitted the session identifier, even on a
repeat and in separate experiments with a reminder in the launch message
or the coaching policy. Neither reminder was adopted. The successful web
continuations do not establish which arguments the host sent.

During the rollout, HTTP 502 interrupted setup and cleanup of one synthetic
P1 profile. Its deletion remains unconfirmed. Both subsequent diagnostic
profiles and both browser profiles returned 404 after cleanup.

## Related documents

- [Automated OpenAI dialog regression (DE)](openai-dialog-regression.md):
  the cases of the case file as API dialogs against an isolated simulation,
  and the learner journeys of the ZIP against a local backend.
- [OpenAI submission dossier](../deploy/openai-plugin-v1-submission.en.md):
  portal cases, verification layers and host acceptance.
- [Submission README](https://github.com/enpasos/skillpilot/blob/main/ai/openai%20plugin/skillpilot-coach/submission/README.md):
  case file and trace format.
