# Changelog

## 1.2.2 - 2026-12-05

- The README and the setup guide are rewritten for learners and for the
  directory listing: what the coach does, who it is for, what it needs, how to
  start a learning session and how SkillPilot handles your data.
- The plugin manifest, the plugin README and this Marketplace name the
  publisher simply as enpasos.
- Name, connector address and coaching are unchanged from 1.2.1; the
  connection stays as it is. Claude updates an installed 1.2.1 to this
  version in the ordinary way.

## 1.2.1 - 2026-12-05

- The plugin carries the SkillPilot icon and names its privacy policy,
  <https://mcp-claude.skillpilot.com/privacy>, in its manifest.
- Name, connector address and coaching rules are unchanged from 1.2.0; the
  connection stays as it is. Claude updates an installed 1.2.0 to this
  version in the ordinary way.

## 1.2.0 - 2026-12-04

- The plugin is now called SkillPilot Coach (`skillpilot-coach`). Claude
  treats it as a new plugin and does not update an installed SkillPilot Coach
  v1 to it: remove the earlier plugin, install this one and connect its
  SkillPilot connector once. Learning progress stays.
- The connector has one permanent address,
  `https://mcp-claude.skillpilot.com/mcp`. The earlier address no longer
  answers, and packages up to 1.1.16 cannot connect any more.
- The coaching rules are unchanged.

## 1.1.16 - 2026-11-29

- Run an exam like a written test. The coach presents the whole task at once
  and waits for one complete submission. It gives no feedback on a part before
  that submission; a partial submission is only acknowledged.
- Speak the learner's language. Learning content of a course in another
  language is translated faithfully, and a translated goal title is named once
  with its original.
- The packaged README and SETUP no longer claim Android chat, which is
  deferred, and name the route through Anthropic's developer portal.

## 1.1.15 - 2026-11-19

- Introduce the learning unit when the learner chooses it. Ground conversation,
  flashcard practice and assessment choices in the current goal and its units.
- Offer a direct assessment at its goal. Learners can leave an unfinished
  attempt and continue learning. The cockpit planning preference controls
  whether credited goals are still suggested for individual practice.

## 1.1.14 - 2026-11-19

- For an ordinary understanding goal, the coach can explain a new concept with
  a concrete example as soon as the learner asks for help or says the idea is
  unfamiliar. It builds on a learner’s own explanation when one is available.
- The learner can ask follow-up questions after solving an exercise. Recording
  mastery still requires two independent demonstrations or one genuine
  multi-step transfer.

## 1.1.13 - 2026-10-31

- Handle requested assessment shortcuts using SkillPilot's current backend
  choices. An explicit request to start one offered assessment is sufficient;
  browsing options does not start a task or reveal protected material.
- Confirm a pending technical completion contract silently and reload current
  options before choosing a route. No extra learner confirmation is required
  for that technical receipt or an already explicit assessment choice.
- Keep preparation waivers scoped to their reviewed learning section. Each
  atomic learning goal still has only binary mastery; detailed assessment
  feedback and ordinary learning continuation remain unchanged.
- Preserve every previously published archive and its evidence. Repository
  publication, account updates and actual Claude Web/Android Voice acceptance
  remain separate checks for this version.

## 1.1.12 - 2026-09-30

- Pair the unchanged coaching flow with SkillPilot's updated goal-image renderer.
  The server keeps an image visible while it loads, and the carousel evidence
  binds to the revised image resource.
- Retain the one-shot image call for each newly authorized goal after the learner
  agrees to continue. Verify the first and successor images in the same real
  Claude session before recording client acceptance.
- Keep every published 1.1.11 package, download and evidence binding intact.
  Marketplace publication, account installation, update and visual acceptance
  remain separate, version-bound checks.

## 1.1.11 - 2026-09-28

- Judge mastery privately from the learner's evidence. Genuine transfer within
  one task can suffice; once every aspect of a goal is shown, stop assessing.
- Save demonstrated mastery immediately. Only after the write succeeds, say
  that the goal is mastered and saved, offer the backend-selected next topic,
  and wait for the learner's agreement before starting it. Questions or optional
  practice do not reopen saved mastery.
- When evidence is incomplete, check the missing aspect before offering mastery
  or a mastered next topic. Do not reverse an accepted, authorized offer based
  only on further reflection over unchanged work.
- Preserve the 1.1.10 package and its publication evidence. Marketplace
  publication and real-client Web and Android Voice acceptance for 1.1.11 are
  separate, version-bound checks.

## 1.1.10 - 2026-09-23

- Decide privately from the learner's work whether an ordinary goal is mastered.
  Save a demonstrated success immediately, before claiming it was saved or
  announcing a successor; learner agreement is not a mastery-write condition.
- Give concrete task and exam feedback, including a full result and solution
  discussion after an unsuccessful exam, without storing a failed result.
  Answer questions or respect a pause before starting new content.
- Keep private deliberation, policy checks and tool planning out of learner-facing
  text and speech. The exact 1.1.10 download is live on SkillPilot; Marketplace
  publication and real-client Web and Android Voice acceptance are verified
  separately.

## 1.1.9 - 2026-09-23

- Give concrete feedback after each task and ask whether the learner has
  questions or wants to close before committing completion or continuing.
- Require separate agreement to close a goal, including orientation, exams
  and Verified Recall; consent alone never substitutes for mastery evidence.
- Add a conditional task-closure reference and keep images for a new task
  until the learner chooses to continue.
- Preserve published 1.1.8 bytes and evidence. Repository publication and
  real-client acceptance for 1.1.9 require separate, version-bound checks.

## 1.1.8 - 2026-09-21

- Include the complete exam procedure in the coaching Skill, removing the
  separate exam-reference read that failed in the hosted chat.
- Present the existing authoritative task before requesting evaluation; load
  protected criteria only after a complete submission and use the actual tool
  schema without write-only arguments.
- Preserve the published 1.1.7 bytes, served download and historical approvals.
  Marketplace publication and real-client acceptance are separate; exact-client
  installation and update acceptance remain pending.

## 1.1.7 - 2026-09-19

- Quote the plan status formulated by SkillPilot word for word, identical to the
  SkillPilot cockpit: one line per subject with its daily or weekly target and
  any backlog or work ahead. The coach adds no counts or totals of its own;
  unevaluable plans are named explicitly. The active learning goal is announced
  separately, once, when teaching begins.
- Requires the matching SkillPilot connector, which publishes this status text
  instead of the former daily counts; both change together.
- Keep continuation beyond plans, prerequisites, the fourteen tools, OAuth and
  learner-session boundaries. Local checks do not replace real-client acceptance.
- Preserve the published 1.1.6 artifact and release evidence; verify this
  version's repository publication and client behavior separately.

## 1.1.6 - 2026-09-14

- Plans guide and prioritize; they never prevent explicitly requested learning.
  Continue an active unmastered goal or let the backend select a reachable open
  Personal Curriculum target beyond daily quotas, plan dates and empty backlog.
- Honor server continuation capabilities and exact subject labels; preserve
  prerequisites, automatic daily stopping and read-only status requests.
- After the daily target, offer remaining backlog as a pressure-free catch-up
  opportunity; without backlog, offer voluntary continuation or a pause.
- Preserve the published 1.1.5 artifact and release evidence. Verify Marketplace
  publication independently of the website download index; guide and real-client
  acceptance remain separate, candidate-bound decisions.

## 1.1.5 - 2026-09-12

- Consolidate the Skill and replace the overlapping policy with conditional
  Verified Recall and exam references, preserving teaching, assessment,
  daily-plan and progression semantics.
- Keep feedback in chat and retain the fourteen tools, OAuth, learner-session,
  protected-answer and backend-owned state boundaries.
- Add independently reviewed regression coverage for the simplified instruction
  structure. Local checks do not replace real-client acceptance.
- Focus the marketplace README on 1.1.5 and explain the automatic update
  mechanism already observed in two Claude accounts, without claiming that
  every account has received this version.
- Preserve published artifacts and historical evidence; verify this version's
  repository publication and client behavior separately.

## 1.1.4 - 2026-09-12

- Keep coach assessment, feedback and success messages in the Claude chat;
  stop sending `workFeedback`, `outcomeFeedback` or Recall `feedback` to Core.
- Require the corrected backend and refreshed connector tools with this
  plugin. Removed prose inputs are intentionally not backward compatible.
- Preserve the fourteen tool identities, OAuth and learner-session boundaries,
  learner progress, every published artifact and the complete 1.1.3 dossier.
- Reset new-candidate repository and real-client evidence to pending.
  Local preparation and repository publication do not prove host acceptance.

## 1.1.3 - 2026-09-12

- Credit newly completed due plan goals, including older due goals, toward a
  stable daily quota for each subject using backend completion events.
- Stop automatic continuation at the daily target. Make further work voluntary,
  celebrate extra completions and keep backlog in explicitly requested details.
- Preserve all fourteen tools, session boundaries, existing plan dates and every
  previously published artifact byte. Archive the complete 1.1.2 release dossier.
- Publish the exact prepared 1.1.3 package through the personal Git marketplace.
  Keep guide, privacy and real-client evidence pending; publication alone does
  not prove that a particular Claude account has synchronized its installation.

## 1.1.2 - 2026-09-09

- Keep the daily overview to one line: total completed out of today's due
  goals, followed by the open count per subject; show overdue work only when
  present and retain unavailable-plan warnings.
- Preserve all plan calculations, fourteen tools, learner-session semantics,
  backend-selected continuation and the frozen OpenAI lane.
- Publish the exact prepared 1.1.2 package and restore the normal display name
  **SkillPilot Coach v1**, without the temporary catalog-test suffix.
- Keep the existing 1.1.1 artifact and publication evidence immutable.
  Exact-client installation and update acceptance for 1.1.2 remain pending;
  this publication does not prove automatic Marketplace synchronization.

## 1.1.1 - 2026-09-04

- Guide the learner directly from the daily overview to the current planned
  goal, and expose current and continuable subjects for natural chat requests
  such as “now Physics” or “back to Math”.
- Refresh the authoritative per-subject progress after completion and continue
  from the returned successor, including after Verified Recall.
- Distinguish a finished day, a paused plan and unavailable plan work without
  presenting generic goal-selection menus or inventing further daily tasks.
- Keep all fourteen tools and preserve the existing session and installation
  boundaries. All exact-candidate external acceptance remains pending.
- Replace 1.1.0 as the sole current candidate while retaining its immutable
  artifact and release dossier as historical evidence.

## 1.1.0 - 2026-09-04

- Make every learning-session start plan-first: report the due, currently
  mastered and still-open goals for every valid subject plan, with overdue work
  and totals kept explicit.
- Resume the backend-selected planned goal automatically when no active goal is
  present and the authoritative context says resume is available; do not send
  the learner to a Web-app button.
- Warn safely when one or more plans cannot be evaluated, without exposing plan
  identifiers or treating partial totals as complete.
- Add `resume_skillpilot_learning_plan` as the thirteenth connector-owned tool.
- Add `switch_skillpilot_learning_plan_subject` as the fourteenth
  connector-owned tool so a learner can switch explicitly between current valid
  subject plans without leaving the chat or changing which plans apply.
- Reset all candidate-, repository- and real-client-bound acceptance evidence to
  `pending`. Version 1.1.0 completely replaces 1.0.4; earlier artifacts and
  evidence remain immutable historical records, not supported fallbacks.

## 1.0.4 - 2026-09-03

- Keep policy, instruction, tool-schema, parameter, retry and private
  deliberation mechanics out of learner-facing text and speech; present only
  the useful coaching result.
- Treat a clear start or continuation intent after the tailored orientation
  exchange as completion without another confirmation loop, persist it before
  continuing, and use only the backend-selected successor.
- Keep ordinary mastery feedback distinct from the silent orientation
  transition and prohibit unsupported promises to remember a learner's topic
  preference as durable state.
- Require exact-candidate acceptance for these behaviors in Claude Web and
  native Android Voice mode before Marketplace activation and the first-party
  route switch.

## 1.0.3 - 2026-09-03

- Prepare the first public personal Git marketplace candidate. Publication
  remains blocked until the candidate-specific acceptance and activation
  evidence passes.
- Make the pre-public controlled-user cutover from uploaded 1.0.2 installs
  explicit; 1.0.2 remains immutable historical evidence and is not a supported
  mixed-version fallback.
- Let Claude decide only that the active goal is complete. The SkillPilot
  backend persists that completion, selects the successor and returns its
  canonical context; the plugin no longer sends a model-selected progression
  path.
- Require exact-candidate acceptance that proves completion persistence and
  backend-selected successor behavior in Claude Web and Android Voice mode.

## 1.0.2 - 2026-08-31 (not published)

- Prepared the initial personal Git marketplace tree without publishing it.
- Kept the six plugin files byte-identical to the reviewed 1.0.2 direct-install
  package.
