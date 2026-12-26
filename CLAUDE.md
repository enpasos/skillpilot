# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**`AGENTS.md` is the authoritative long-term memory** (concepts, policies, dated
Product Owner decisions); this file only adds the practical cornerstones needed
to work in the repo. If the two ever disagree, `AGENTS.md` wins — and update
both.

`AGENTS.md` is ~2,000 lines, so read the section you need instead of the whole
file: §0 provider/release decisions (dated log), §2 graph model and Personal
Curriculum, §3 `Goal` fields, §4 mastery, §5 frontier, §7 conventions for new
goals, §10 layers A/B/C, §11 ID and privacy, §12 AI adapters.

**Gymnasium mathematics and physics (16 December 2026).**
The [canonical course](docs/dev/kanonischer-kurs-konzept.md) governs structure
and GK scope. Follow [edition 3](docs/dev/kern-vertiefung-erweiterung.md#entscheidungen)
for arcs and paths. A coherent subject and independent solutions of new
problems through full Abitur papers come before speed. Each Land determines its
compulsory topics. Check official coverage per block, keeping goal traceability.
Check the performance even where the wording differs. Every upper secondary
Physics course needs instantaneous and average velocity. See the [course
comparison](docs/dev/momentangeschwindigkeit.md) for methods and timing.
Without a Land, use G9. Keep grades 5–10 together without course labels or
a core/addition split. Give topics of individual Länder separate blocks.
Both introductory semesters are common. Choose GK or LK at Q1. Map every
basic-level KMK and IQB pool requirement to a GK goal and justify further GK
goals. Include both matrices and vector geometry. In Sek II, additions have
their own tasks and cards. GK includes the test idea. The LK core includes
GK, full tests, elevated KMK and IQB requirements and justified additions.
Each further Land topic belongs to the full LK as an extension without a
fixed national semester. Each Land schedules its required extensions, even
in its GK. Without a Land, introduce all new material in GK and the LK
core by the end of Q3. Keep Q4 for review, unfamiliar problems and full
Abitur papers. The separate Physics trial follows this rule. Present any
departure and its reason to the Product Owner. Länder keep their schedules.

In both stages include a reverse question and interpretation of
a given approach in each new block closing task. Identify both parts in the
assessment evidence. Preserve independent work.
Apply this to existing tasks when building their block, retaining old IDs
and evidence and issuing a new ID for a revised edition.

Each level of a topic has its own goals, task and one place per course.
Use topics as attributes. Split distinct demands at stage boundaries.
Teach prerequisites before first use across both subjects, starting with
the intuitive mathematics physics needs. Then prefer the most frequent year
across Länder and justify deviations and choices within ranges. Present the
[mathematics trial](docs/dev/kanonischer-kurs-konzept.md#versuch) on a branch
to the Product Owner before changing the views without a Land.

After the trial consolidate the variants of `S1.06` in path A, then follow B and the remaining
arcs. The Product Owner authorised starting the next sprint once its predecessor's
goals are evidenced on `main`. Before building each path write its one-page
story with two or three real published Abitur problems. Since 22 December
2026 a path needs no approval. Keep separate deletion approval.
Follow the independent review, automated checks of every offering, chat and
adult trial rules in [AGENTS.md](AGENTS.md). Keep [unit findings](docs/dev/merkliste.md)
with their blocks.

**Mathematics and Physics up to M9 (22 December 2026).** The Product Owner ordered M9 for both school subjects, the
level of the Linear Algebra course, and asked for an effective and efficient
procedure. Claude leads the work and may delegate to Codex. The procedure is
Claude's [working plan](docs/dev/m9-mathematik-physik.md): a trial run on the
five Path B blocks, then upper secondary half-year by half-year from E1 to Q3
with Mathematics and Physics side by side (Product Owner, 23 December 2026;
within a half-year GK before the LK core), then lower secondary and the
extensions. The lessons are the largest gap. A lesson with
a worked example stands beside the exercises in
`curricula/DE/Gymnasium/materials/`, never in the goal description, because a
changed description needs new M7 reviews. Bundle whole folders or half-years
in one pull request and keep one reading, one approval and the chat record
per block. One continuous walk per half-year, with a pause in every block,
serves criterion 4. The state per block is computed in
`docs/qa-ci/status/school-building-block-quality-status.json`
(`npm --prefix app run report:building-block-quality`), the evidence lies in
`curricula/DE/Gymnasium/quality/building-blocks/`.

The same day the Product Owner decided that he approves no paths or stories
in this work. He looks at samples of what is built, so every delivery ends
with links he can open. This replaces the path approval of 15 December 2026.
Deletions still need his approval of a concrete list. He set no usage limit
and asked for efficient work.

Lessons are built: `goalLessons` in `curricula/unit-learning-materials.json`
names the files (`materials/<subject>/lessons/`), each lesson with `de` and
`en`. The coach gets the lesson appended to the description of the goal being
taught (`CoachStateProjection`), never for goals on offer or an assessment.
The Cockpit loads it when a goal is opened (`/api/ui/goal-lessons/{goalId}`)
together with the shared exercise (`/api/ui/goal-exercises/{landscapeId}/{goalId}`),
so neither enters the application bundle. A changed lesson changes the
digest of its block.
`npx tsx scripts/schoolBuildingBlockPacket.ts --out <dir> --block <id>` in
`app/` writes the packets for an independent reader.

Grades 5 to 10 and the upper secondary from E1 to Q3 are built since 25 December 2026: 394 blocks with
lessons, exercises, closing tasks and the readings of path, level and approval. The 210 of the
upper secondary and 71 of the 184 of grades 5 to 10 have M9: Mathematics and Physics of grades 5 to 7 except two Physics blocks
(26 December 2026). The other 113 still need the walk in chat, and the 107 extensions follow. The new closing tasks of grades 5 to 10 and eight new goals
stand in the views without a Land first. The quality status requires every closing task of the
course there (`courseTaskGoalIds` in `generateCurriculumQualityStatus.ts`). A Land view owes such a
task its complete route once it places it.

**Older tasks leave the course without a Land (25 December 2026).** Once every block of a half-year closes
with its own task, the older tasks that examine the same goals a second time leave the four upper secondary
views without a Land. The Product Owner sees their list first. In the introductory phase these are 35
Mathematics and 34 Physics tasks, from Q1 to Q3 another 45 and 36 (`withdrawn-national-tasks-20261225.json`).
Seven older tasks of Q1 to Q3 remain for now. Closing tasks of grades 5 to 10 cover the last goals of six of them
since the same day, so these six belong to the list for those grades. The seventh also examines Bohr's postulates,
which no closing task covers yet. The withdrawn tasks stay in the catalog, in the Länder and as stored results, and a
stored plan is read without them.
The learning flow of `S1.06` without a Land rests on the M9 of its four blocks since then (`nationalBlocks` in
`app/scripts/lib/learningFlowInventory.ts`).

**Chemistry up to M9 (23 December 2026).** Chemistry takes the same way, side by side with
Mathematics and Physics and led by its own [working plan](docs/dev/m9-chemie.md). The canonical
course is cut in `scripts/config/canonical-course-chemie.json` (263 blocks, 479 goals). The basic
level of the KMK standards decides the GK, the elevated level the LK core, everything else is an
extension: the Land counts for the Chemistry GK are known to be too high. The five views without a Land
follow this cut since 23 December 2026, and stored plans stay valid. Each Land has its own Chemistry view
for every stage, because a course without a Land never serves a Land (`CompositionViewServiceTest`). A goal
the Land's curriculum does not name is a preparation there and is learned where the course needs it. A plan that
already holds such a goal keeps it (`former-preparations-20261217.json`). A cluster with no goal in the learner's learning basis is no target
(`LearnerService`). After a change of Chemistry goals
or tasks run `npx tsx scripts/renewChemistryCourseBindings.ts --goal <id> --write` in `app/`. The first 247 blocks
are built since 24 December 2026: lessons, exercises, closing tasks and the readings of path, level and approval, with
the prerequisites of every goal read and completed, new goal images where the old ones were wrong and seven card decks
in both languages. The walk in chat has confirmed every block, so all 247 of them have M9 since 25 December 2026. An exam that
needs a supervised experiment stands behind the closing task of its block
(`supervisedPracticeIds` in the course file), because AutoPilot would otherwise stop at it. When a learning area has no
goal left to start, the Claude context tells the coach to offer the next area in chat. Since 25 December 2026 sixteen
further blocks teach topics that several Länder require (ten in grades 8 to 10, six extensions), and all 263 have M9. A Land requires such a goal
only where its official row names it. All 6186 official rows of the Länder have been read
again since then (`*.row-reading-20261225.review.json`). A mapping file with `replacesEarlierMappings: true` replaces the
earlier entries of exactly the rows it decides. This settles what is compulsory. The Länder a goal applies in still
follow all entries, so no goal leaves a Land. The compulsory goals of every Land follow this reading, and
`python3 scripts/place_course_tasks_in_land_views.py chemie --write` places the closing tasks of the course where a Land requires all
goals of a block. About 400 rows still lack a fitting goal, and their entry says what is missing.

**Biology up to M9 (25 December 2026).** Biology takes the same way as Chemistry and is led by its own [working plan](docs/dev/m9-biologie.md). The canonical
course is cut in `scripts/config/canonical-course-biologie.json` (167 blocks, 410 goals). The KMK standards decide the
GK and the LK core as in Chemistry; PCR, gel electrophoresis and genetic engineering belong to the elevated level only.
Everything else is an extension. The five views without a Land follow this cut since 25 December 2026, and stored plans
stay valid. Each Land keeps its own Biology views; a goal its curriculum does not name is a preparation there. Since the same day
every binding official row of the Länder has been read again (6611 rows, `*.row-reading-20261225.review.json`), the compulsory goals of every
Land follow this reading, and 40 new Land views cover the LK and the upper stage alone in every Land but Saarland. No goal leaves a
Land. For 950 rows no goal fits yet, and their entry says what is missing. Saarland from grade 7 on keeps its earlier mapping. The closing
tasks stand in the Land views wherever a view requires every goal the task examines; after a change of a view's targets run
`python3 scripts/place_course_tasks_in_land_views.py biologie --write`. All 167
blocks are built: lessons, exercises, closing tasks and the readings of path, level and approval, with the prerequisites
of every goal read and completed and new goal images where the old ones were wrong. The walk in chat has confirmed
every block with and without AutoPilot, so all 167 have M9 since 25 December 2026. Adaptations are explained by variation, inheritance and selection, never by an
intention of the organism, and tasks never ask about the learner's own body, health or family. After a change of Biology
goals or tasks run `npx tsx scripts/renewChemistryCourseBindings.ts --subject biologie --goal <id> --write` in `app/`.

**M8 for the map, M9 for the learning (Product Owner, 17 December 2026).**
M0 to M7 check the parts of a subject, M8 and M9 the whole. M8 is awarded to
one course: cut completely into blocks with their own closing tasks, a
working order, a map readable on laptop and phone, and one independent
reading of the whole. It then appears under "Lernkarte erkunden". M9 is
awarded to the single block first: the path can be walked, the closing task
proves the ability, the path has been walked through in chat, and the review
is independent. It unlocks and disables nothing. M9 is the last level that
can be checked without real learners, so a course with M9 is finished in
that sense; each criterion names its evidence, and a changed block loses M9
until its evidence is renewed, without CI stopping the change (18 December 2026).
A new or changed idea comic takes only the path reading and the approval from
its block (Product Owner, 23 December 2026). Built for Linear Algebra:
the central award gives M8 by these rules (`learning-unit-quality-v2`; cut,
blocks, folders and order computed, readability and the whole as recorded
readings bound to the map), and the public map is the Cockpit without signing
in (`app/src/utils/publicLearningMap.ts`). School courses get no M8 yet. M9
per block comes from the central report
`docs/qa-ci/status/building-block-quality-status.json`: criterion 2 is
computed from the indispensable performances named beside the course
(`indispensable-performances.json`, never in the course JSON, which would
change the M7 and M8 fingerprints), the other criteria are records in
`reviews/building-blocks/` bound to the block's digest, and CI keeps only the
report current (Linear Algebra has M9 since 22 December 2026: all 38 blocks
and both walks of the whole path in chat). Linear Algebra
is the lead course brought to M9 first; the dashboard
(`?kurs=lineare-algebra`, for Chemistry `?kurs=chemie`, for Biology `?kurs=biologie`) shows per block what is there and what is missing.
Earlier decisions that name M8 as the target
for reviewed units mean M9. Sprint goals and the dashboard keep their measure until the Product Owner
changes it. See the decision at the top of `AGENTS.md`.

**Folders above blocks, in every course (Product Owner, 17 December 2026).**
A block teaches one idea and ends with its own closing task. A folder is
worthwhile only with a larger question of its own and a connecting block at
its end. Only such a folder has an opening, and the course keeps its own.
A block needs none. Stages, grades and semesters order a course in time and
need no question, connecting block or opening. The learner map shows each
such folder once for Mathematics and Physics together (decided 19, built
23 December 2026). Apply this to new cuts and
whenever an existing cut is revised. Built in the Linear Algebra course,
decided for all others. Existing openings,
sections, IDs and checks stay. Removals need an approved list. See the
decision at the top of `AGENTS.md`.

**Binding learning rule (23 November 2026).** After Personal Curriculum setup,
every learning step must be possible in coach chat with zero required Cockpit
visits. Autopilot determines only who chooses the next frontier goal. With it
off the learner chooses in chat. With it on the backend chooses and the coach
continues in chat. See the opening product decision in `AGENTS.md`.

**The canonical catalog is the superset, a Land is a projection of it
(Product Owner, 13 December 2026).** Units are cut once, in the canonical
catalog of the subject. A Land or course is a time-ordered subset of it, and
a learner without a Land gets the subject course directly. This lifts
decision 1 of 30 November 2026 (units belong to the Hessian course), which
was an intermediate step. Three rules make the projection work. Every
upper secondary unit follows the core rule of 16 December, with its own closing task and cards that
need only core goals, and optional extensions (Leistungskurs or a topic of
single Länder) with their own task and cards, so that leaving an extension
out leaves a complete, assessable unit. A goal a Land does not name but needs
stays as a preparation (`prerequisiteOnly`) without its exam. A `requires`
holds only what the next action needs and softer order is `after`, so the
superset contradicts no admissible timeline of a Land. Every unit an agent
touches in a sprint, Codex included, gets the cut for its stage in the canonical catalog.
Build no second cut of the same content for one Land. Decided, not built: the
runtime still reads a unit as a section of the view or a catalog cluster
(3 December 2026), and the decision changes no view, validator, stored plan
or section ID. Open: how the sections of the existing Land views map onto the
85 Physics and 89 Mathematics units of the dossier. See the decision at the
top of `AGENTS.md` and §9.

**The coach starts only what was offered (1 December 2026, issue #230).** One
offer function (`ai/CoachGoalOffer`) publishes the Claude `frontier` and checks
`set_skillpilot_active_goal` on the state the write already holds under the
learner lock; anything else is a conflict before a write. Material-bound units
(Hessian E.1 and its child) are focus choices. With a followed plan and
AutoPilot off the learner chooses in chat on every path (plan's next goal
first, as resume starts it; plain "weiter" chooses it; a named subject leaves
the goal open; no handoff after a passed goal and no automatic reconciliation
start, also in the Cockpit). Without AutoPilot and without a followed plan
the Claude context marks one entry `suggested=true` (24 December 2026): the
goal that carries on the current unit up to its closing task. The coach names
it first, a plain "weiter" chooses it and the learner still decides. With AutoPilot on, another
reachable goal stays selectable on request. The context a saved result
returns leaves `frontier` empty beside the automatic successor; each
instruction of such a result must send the coach to a fresh context when the
learner names another goal (5 December 2026). Claude first; in the ChatGPT
lane these rules were built on 7 December 2026 (PR #413) and are in force
from its deployment (offer in `options` and `frontier`, the plan's next goal
as the first option, a plain "weiter" chooses it through
`set_skillpilot_active_goal`); the AutoPilot choice in the read followed
on 8 December 2026 with plugin 1.2.3 and is in force from the deployment of
its backend (the context's `instruction` names the chosen goal); Gemini
unchanged. See the decision near the top of `AGENTS.md`.

**Learning focus (Product Owner, 3 December 2026).** The course planning
has no "exam preparation" any more: a trainer sets a learning focus
("Lernfokus setzen"), a freely chosen set of learning goals of one subject,
connected or not. A focus is a plan on its own: a subject plan holds open
goals of a learning section, a unit assignment or an active focus, and a plan
whose sections and foci are all inactive is its pause. It is the existing
`milestone` block with `goalIds`; the backend scope keeps the internal kind
`exam`, shown as "Lernfokus: x von y", with no daily or weekly target without
learning sections. Removed: "Vorbereitung vervollständigen" with its preview,
the "Aufgabenabdeckung" comparison and the exam wording; do not rebuild them.
See the decision at the top of `AGENTS.md` and §10.2.

**Regular targets that nothing covers (Product Owner, 3 December 2026).** A
regular target that no exam and no card deck of the learner's Personal
Curriculum covers must be passed itself: it is an obligation of its own in the
automatic completion (`LearnerService.ownDemand`), its uncovered prerequisites
and preparations gain demand, and the coach offers it in chat once each
prerequisite is passed or credited. Its demand stops at covered goals: a goal
an assessment or deck covers keeps exactly the status it has without the rule,
so it is passed itself or credited through the passed assessment, also when an
uncovered target requires it. Coverage is computed once for the whole Personal
Curriculum, without results, and cut to the scope being compiled; if it cannot
be compiled, no target gets an obligation of its own and one warning names the
scope. A selected unit assessment route (parts A to D of Hessian E.1) keeps its
own obligations. Orientation goals and individual assessment offers are no
obligations of their own, but an orientation goal that a demanded goal
requires is demanded with it; preparations nothing needs stay outside the
demand. A strict focus whose target waits for a goal outside it leads to the
broader focus (`setScope`). Nothing stored is rewritten. See the decision at
the top of `AGENTS.md`.

**A course offers a task only within its course (Product Owner, 5 December
2026).** For a canonical Gymnasium subject whose stored course is exactly one
course (GK or LK), also in the lower stage where the backend filters by the
stored course (Baden-Württemberg and Rhineland-Palatinate Mathematics Sek I), a
task (exam or practice assessment) whose direct own-subject prerequisites, a
cluster read as its atomic goals, include a goal of the other course only is
no goal of the Personal Curriculum: no target, offer, count or demand, and
goals only it brought in leave the learning basis. A task that directly
requires such a task is out as well, up to the fixpoint; neither comes back as
a prerequisite of another goal, and an understanding goal that requires one
stays. Course membership is the backend filter's (tags and release course
level, not applicability). A prerequisite of another subject never takes a
task out; both courses, no course and the Bavarian Mathematics view keep every
task. One function decides it (`CourseTaskScope` in the backend's
projection); the app twin `app/src/utils/courseTaskScope.ts` serves the
learner reading of the unit validator with the learner's stored course, the
Cockpit follows what the backend delivers, and authored readers (trainer,
goal books, exports, view checks) keep every task. Both assert
`contracts/composition-view/v1.4/examples/course-scope`. Coverage of regular
targets is computed without these tasks. The rule acts only when state is
read: a passed result stays; a stored active task, focus or bound exam stays
stored and reads as not active (a focus as the shown section above it); a
stored plan is read without the entries and a backup import stores it without
the rule; a card whose counted origins all left is not counted; nothing is
rewritten. An open personalization (the guided way back to the course
decision, or the Cockpit write without a saved scope choice, which is every
canonical course change today) still removes the active goal and focus
(existing, outside the rule). See the decision at the top of `AGENTS.md`.

**The extremum criterion with $f''$ has its own goal (Product Owner,
9 December 2026).** The criterion $f'(x_0)=0$, $f''(x_0)\neq 0$ is the focus
of its own goal with its own exam in every Land. The sign change of $f'$ stays
as the idea and as the fallback for $f''(x_0)=0$. The $f'''$ inflection
criterion stays in the learning path in every Land. An official "notwendige
und hinreichende Kriterien/Bedingungen" counts as a witness. The remodelling
of "Funktionsuntersuchung ganzrationaler Funktionen" runs in four packages.

Package 1 is built:
- goal `d2b8f4e7`, which requires `350fc8b1`, with exam `65cfab82`;
- `d5feba00` requires `b3604df4` and the new goal;
- cards c17 to c19, where c17 replaces c09;
- two approved images;
- a regular target in 64 views of 13 Länder, and a preparation placed before
  the subtree with `d5feba00` in 18 views, where its exam stays out like the
  closing task of `b77a7e93`;
- the analysis deck `ca708087` regular in the Sek I views of BW and HH.

Not built: no text of the old chain changed, no goal is retired, and
packages 2 to 4 are open. See the decision at the top of `AGENTS.md`.

**Quality status outside the maturity ladder (Product Owner, 3 December
2026; M8 added 12 December 2026).** A curriculum the ladder M0–M7 (with
M8 for the map of a course and M9 for the learning in its blocks, decided
17 December 2026) does not cover is experimental, except
a course built with units that states `learningUnitCoverage: "complete"`: its
unit gates make it machine-checked (today Linear Algebra, the only university
offer the preset of the learning start shows). Compatibility and legacy views
get no judgement, and nothing does while no status can be read. Champion roles
are shown and ended one at a time on the curricula page, a new role can take
the learning record of an own role, and refusals carry a code of
`ChampionRoleApi`. See `AGENTS.md` §7.5.

**Card memorization (23 November 2026, issue #85).** Cards are not graph
goals. A card enters the learner's box only when its understanding goals
(card field `originGoalIds`) in the Personal Curriculum are passed or credited,
and it leaves the box for good once it is passed in Verified Recall. The cards
of a unit are the cards of its atomic goals; the deck goal stays derived from
its cards. The backend sets the card step in coach chat and decides release;
neither the coach nor the Cockpit does. Card state is one row per learner,
deck goal and card (`learner_card_state`). See the product decision on card
memorization at the top of `AGENTS.md`, §7.2 and §13.
In Mathematics and Physics a card whose origins all lie outside the
learner's curriculum is neither offered nor counted (24 December 2026,
`SrsCardScope.withinCurriculum`).

**Current execution mandate (15 November 2026; steering updated 12–13 December
2026):** subject and unit work now follows the confirmed weekly sprint goals in
`scripts/config/progress-dashboard-sprints.json` and the 174 canonical units
of `docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md`
toward `M8`, superseding `K1–K13/F1–F7` as the primary work queue while
keeping all quality, evidence, learner-state and `main`-CI rules below binding.
Under the 15 November delegation, agents own the resolution
and implementation of the model, stage-plan and pedagogical findings in
`docs/dev/stage-plan-units-handover-2026-11-15.md`; the Product Owner reviews
concrete results. Its earlier owner-approval reservations do not block the
delegated work. Use primary-source and didactic research, appropriate atomic
goals and real assessment coverage; preserve all quality floors, immutable
evidence and learner-result contracts. Deliver to `main` with fresh successful
CI, including #153 and #156 after their checks pass. Keep PRs few and
intermediate; delegate suitable work to GPT 6.1 Sol Ultra. See the opening
mandate in `AGENTS.md` for the exact scope.

Maintain `docs/dev/stage-plan-management-summary.md` after each implementation
package, with date, local time and timezone, K1–K13/F1–F7 progress, decisions,
inspection links and actual evidence. An open entry links its PR; completion
requires the integrated implementation commit and fresh successful main CI.
A small documentation-only completion commit or short PR is allowed afterwards.

The confirmed November contracts in the bilingual Graph Definition are the
binding target norm for shared Land/duration plans and E1–E4. The separately
marked unit-assessment proposal of 19 November is pending adoption; it does not
replace the applicable recognition formulas or R1–R5 in §13. Distinguish source assignment from learning placement: `after`
orders units but adds no prerequisite, mastery or atomic-frontier lock. Keep
the existing compatibility runtime explicit; the later unit migration and
runtime work F8–F13 are separate from the current K1–K13/F1–F7 delivery.

For the Hessian E.1 pilot the Product Owner decided on **20 November 2026**
that four matching A–D passes complete the explicitly chosen unit assignment.
Follow the backend's next step for each other explicit assignment. Individually
open goals remain available for voluntary study. A historical part pass lacking the review binding still
counts for that part. Explain its missing planning credit when the backend
reports it. After A–D, give precedence to a separate due assignment. Otherwise
offer voluntary individual study within E.1 when the learner asks to continue.
The additional horizontal-throw exam remains voluntary. The pilot defaults to off.
E.1 awaits pedagogical acceptance.

**21 November 2026.** With the pilot enabled, new and existing atomic plans
apply the section's assessment policy to goals included by a section selection.
Since the E.1 cut the older GK example contributes 20 E.1 positions in the
Sek II view (19 in the cross-stage view), and since the openings of the E.1
children (1 December 2026) 23 (22), or one more when the voluntary
horizontal-throw exam was also selected explicitly. This holds even if older
overlapping blocks stored the exam only once. Use the backend's effective
plan. Stored selections, receipts and individual mastery are preserved. With
the pilot disabled the stored lists apply.

**E.1 cut (23 and 24 November 2026).** E.1 has four child structures in
learning order; only "Freier Fall schwerer Kugeln" is a declared unit of the
catalog. Since the pilot integration of 1 December 2026 E.1, its four children,
E.2, its six children and E.3 each have their own opening, bound by a learning
material; thirteen closing tasks of E.2 and E.3 are declared and enter the
catalog and their units only when released after review (N1 to N3 of the E.1
children wait for the E.1 section assessment policy). Since 30 November
2026 such units are declared in the Hessian view, not in the canonical catalog
(composition view 1.4; no Hessian view declares one yet, its rule 4 refuses the
Hessian GK/LK pairs and the Sek I placement of the E.2 force goal; lifted as
the target on 13 December 2026 in favour of canonical catalog units with core
and extensions — decided, not built). Reference frames
and the velocity vector of the throw belong to E.3, road traffic follows
friction in E.2. Voluntary E.1 exams are the
horizontal-throw exam and the own task with two free-fall series; the
multiphase exam is retired until an edition passes independent review. The
horizontal-throw exam has a revised edition with its own id since 24 November;
passes of the earlier edition never count for it. The mixed exam
"Bewegungsanalyse und freier Fall" is retired for all Länder since
25 November; the E.1 parent names no closing exam. Parts A–D remain, as the
unit assignment with the pilot on and as ordinary exams otherwise. The
planning release credits only the accelerated-motion goal from part D. See
the E.1 cut in [AGENTS.md §2.4](AGENTS.md#24-recursive-learning-units).

**E.2 cut (24 and 25 November 2026).** E.2 has six child structures in
learning order in the eight Hessian views: inertia; force, mass and
acceleration; force and counterforce; several forces at once; energy;
momentum and collisions. They are view structures, not declared units. The
gravitation goals lie in E.5. The move of the two Leistungskurs deepenings to
the Qualifikationsphase waits for the E.5 review. In Hesse the incline with
trigonometry and the friction coefficient with its sticking limit are a
deepening outside the mandatory scope of the fourth child with their own
check (to be offered as an elective extension, decision of 27 November
2026); its mandatory
closing check uses the balance of forces on a line (decision of 25 November
2026 for the second step). Part 1 of that step added three momentum goals
(individual and total momentum, mean resultant force, and for the
Leistungskurs the instantaneous force from a momentum-time diagram), narrowed
Newton's second axiom to F = m·a for constant mass and stated the conditions
of conservation of momentum exactly. A goal is a target only where the Land's
official text carries it. Two short tasks of SkillPilot's own close the
lower-stage routes in Hamburg, Thuringia and Baden-Württemberg; a new
lower-stage target always needs its closing route planned with it. Part 2
(26 November) added the derivation of the kinetic-energy formula from the work
of a constant resultant force, a target with its own task in the eight
Hessian, four Saarland and two Saxon Leistungskurs views and absent elsewhere.
It corrected three prerequisites: potential energy no longer requires kinetic
energy, three goals that use kinetic energy require it directly, and
conservation of momentum no longer requires the application of Newton's second
axiom. Part 3 (26 November) added two goals with a task each: the balance of
forces on a line (`6ba20688`, a target with its task in 61 views of 13 Länder,
a preparation in 20, and in Hesse the mandatory closing check of the fourth
child) and the graphical resolution of the weight on an incline (`77b44d13`,
a target with its task in 18 views of five Länder, absent in Hesse). The
incline with sine and cosine and sticking and sliding with the normal force
wait as reviewed candidates outside the catalog for the elective extensions
of the personalization (decision of 27 November 2026). A new
task, its solution and the cards of its goal are read against
`knowledge-context --full` before they are sealed. See the
E.2 cut in [AGENTS.md §2.4](AGENTS.md#24-recursive-learning-units).

**Q1 to Q4 cuts of Hessian Physics (4 December 2026).** In the eight
Hessian views with the upper stage "Elektrisches Feld" has four children in
learning order (charge and current; Coulomb's law, field strength and field
lines; potential and capacitor, in two parts; charged particles in the
electric field) and "Magnetisches Feld" three (field and flux density; Lorentz
force and particle paths; magnets, dipoles and technical applications). In Q2
"Schwingungen" has two (harmonic; damped and forced), "Induktion" three
(induction; self-induction and the oscillating circuit; alternating current
and the Maxwell overview) and "Mechanische Wellen" three (harmonic waves; wave
phenomena, superposition and standing waves; applications). In Q3
"Elektromagnetische Wellen" has three (light as an electromagnetic wave;
interference and diffraction of light; deepenings in optics),
"Welle-Teilchen-Dualismus" stays one section and "Atomvorstellungen" has two
(Bohr's model and energy levels; spectra and X-rays). In Q4 "Quantenobjekte"
has four (double slit; atom model in the potential well; uncertainty and
measurement; quantum worldview), "Kernphysik" two (radioactive radiation and
decay laws; binding energy, nuclear reactions and models), "Spezielle
Relativitätstheorie" two (postulates, time dilation and length contraction;
Lorentz transformation, mass and energy, Leistungskurs only) and "Astrophysik"
seven (solar system; cosmology; sun and stars; four deepenings without a
Hessian source row). Nine goals moved to the
half-year of their official row: four induction goals from Q1 to Q2.2, four
goals from Q3 to Q4 and electron diffraction from Q4.1 to Q3.2. The Q3 task
collection keeps its ID and tasks, is labelled "Übungen Q3 und Q4" and hangs
behind Q4, because three of its tasks examine goals of both half-years. These
are view structures, not declared units; the catalog and each view's regular
targets and preparations are unchanged. Rules for every such cut: no stored
plan becomes outdated (no section ID disappears, authored task sections stay
as written; a child may continue an existing section ID under a new label,
and a stored block keeps the goals it captured); the official row decides the
half-year; a group without a
Hessian source row stays pure, as a later elective extension; helpers and
tests that read a section's direct children break when a cut nests them, so a
cut branch is ready only after the complete local runs. Closing tasks for the
Q2, Q3 and Q4 children without a task of their own are open. See the Q1 to Q4
cuts in [AGENTS.md §2.4](AGENTS.md#24-recursive-learning-units).

**E cut of Hessian Mathematics (4 December 2026).** In the eight Hessian
Mathematics views with the upper stage the Einführungsphase is grouped by the
Themenfelder E.1 to E.7 of the Kerncurriculum: E.1 has four children (five in
the pure Grundkurs view), E.2 four, E.3 two, E.4 three, E.5 two, E.6 stays one
section, "Digitale Werkzeuge in der Analysis" follows E.6 as a section of its
own, and E.7 has two children (three in the Leistungskurs). E.1 had been a
collecting place (62 understanding goals in the Grundkurs, 69 in the
Leistungskurs) and now holds 26 and 21. The rules of the Physics cuts apply:
views only, no section ID disappears, every view keeps its regular targets,
preparations and learning bases, and the timing of the Mathematics
prerequisites of Physics is unchanged. The mixed task `e7013f6e` closes the
Einführungsphase. Eleven of twenty leaves per course have no task of their
own. Every change of a Mathematics view gives the Mathematics package v1.3 a
new content digest and a further redistribution ledger. A replay of a stored
plan block must leave open a goal that still has demand, otherwise the block
counts as complete and "weiter" rightly goes on beyond the plan. See the E cut
in [AGENTS.md §2.4](AGENTS.md#24-recursive-learning-units).

**Further cuts of 4 and 5 December 2026.** The earlier rules for view
structure, target and preparation roles, section IDs and stored plan blocks
apply to all four cuts. In Hessian Mathematics, Q1.3 has three children and
three of its former goals move to Q1.4 “Integrationsmethoden”. All five topics
of Q2 have children. “Skalarprodukt und Analytische Geometrie” keeps its ID
under Q2.3 as “Gerade und Ebene: Lage, Schnittpunkt und Winkel”. In Hessian
Physics, E.5, E.6 and E.7 have three, six and two children. In the
Leistungskurs the three Grundkurs-only goals of cluster `eb31f0a7` sit in
“Astronomische Weltbilder” as prerequisites of `6d18104b`. In the lower stage,
7.1, 7.4 and 8.2 each have three children. The only authored task move in this
cut is `d513289a`, into the forces child of 7.4 in `de-he-seki-g9`.
See the four records in [AGENTS.md §2.4](AGENTS.md#24-recursive-learning-units).

**Product Owner decisions of 26 November 2026.** A plan that cannot be
evaluated defines no exam scope: ordinary learning stays open and the plan
remains visible as outdated (issue #205; the frontier and the plan service
apply one test, see `AGENTS.md` §10.2). A goal without an official witness of a Land is no regular target
there; it is a preparation where an official target needs it, and otherwise
belongs to an elective extension (decision of 27 November 2026 below); until
that exists it stays where it is. Correct tracing to the official
sources is mandatory for all subjects in the long run, with a sense of
proportion: granularity is free, a single requirement may be declined with a
recorded and visible reason, and other work continues meanwhile; until a rule
with its gate exists, `CQR-003` is unchanged and no pin is lowered. The
Mathematics vector ladder with a stage for the calculation rules gets an
independent node review before any catalog change. The third role "voluntary
offer" decided that day was withdrawn on 27 November 2026. Also decided and not
built yet: the source-tracing rule (one recorded decision per official
requirement: carried, carried by a cross-cutting goal, or declined with a
reviewed and visible reason; extractions marked literal or reworded; start
with Physics Lower Saxony); the rules stage 2b of the Mathematics vector
ladder (all eight rules of a vector space on displacements in the plane).
Built since: an explicitly named subject can be chosen in chat also with
AutoPilot during an exam (pull request #215); the other four stages of the
vector ladder with their tasks, cards and figures (V1, pull request #246),
each a regular target only in the Länder of its official witness, magnitude
and angle preparations only. Plan blocks with
several sections keep the outer opening first. See the product decisions of
26 November at the top of `AGENTS.md`.

**Strategy (Product Owner, 27 November 2026; refined 12–13 December 2026).**
Providers: Claude now,
Claude and ChatGPT mid term (ChatGPT 1.2.2/1.2.3 actively aligned in December
2026), local AI on the learner's own machine long term;
no work on Gemini; the coach's logic belongs in the server, not in a plugin.
Complexity must go down. Content: Physics and Mathematics first — since 12–13
December 2026 cut once as canonical units (`core + extensions`) along coherent
vertical learning paths (pulling in Sek I foundations and method bridges at
first use), with Hesse as the reference projection and early cross-Land
checks before scaling to all Länder, Chemistry, Biology and Economics. Early and
done properly: MIT 18.06 Linear Algebra, set up anew with units, written in
English first and since 1 December 2026 one course in two languages the
Gymnasium way, German first (main fields, `locale: de-DE`, catalog
`US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json`, `bilingualCheck: "gate"`) and
English in the `*En` fields, with two listed goal-book editions, its first
complete unit being the first piece for the trial with learners
(MIT OpenCourseWare is CC BY-NC-SA 4.0: link, never copy; own wording;
"aligned with"; it is the only entry for 18.06, titled "Lineare Algebra ·
angelehnt an MIT 18.06 (MIT OpenCourseWare)", in English "Linear Algebra ·
aligned with MIT 18.06 (MIT OpenCourseWare)"; 37 building blocks, a vector
arithmetic refresher and three parts by the 2010 exams; only the course
(opening "Einstieg in die Lineare Algebra", "Start Linear Algebra") and the
parts have an opening, each part ends with its connecting block and its
flashcard deck; the `after` order of the blocks is derived from the
requirements of their goals; goal images per goal in the
Mathematics and Physics style, see `AGENTS.md`). Automated scenario tests of plugin and backend with cheap
models, nightly and at low cost, are decided and not built. See the strategy
at the top of `AGENTS.md`.

**Progress and further subjects (Product Owner, 3 December 2026).** After
Mathematics and Physics (Hesse, then all Länder with the canonical form) follow
Chemistry, Biology and Economics.

On 12 December 2026 the Product Owner chose a product breakdown as the
dashboard home page. Every node shows completion and an estimated finish
or a reason for the missing date. Add new work to the tree. Replacing the
home page requires his approval. Run `python3 scripts/progress_dashboard.py`
for `http://127.0.0.1:8770/` or open `/__progress-dashboard/` in the
Workbench. The learning-flow detail remains at `lernfluss/`.

**Read the current sprint before starting any work** (Product Owner,
12 December 2026). Prioritize the confirmed goals in
`scripts/config/progress-dashboard-sprints.json`. Direct requests from
the Product Owner and production incidents take precedence. Only he sets or
changes the goals. Record his confirmation or withdrawal with its date.
Unconfirmed goals remain proposals. Each sprint has at most five measurable
goals in at most seven days. The Product Owner chose 12 through 14 December
2026 for the opening sprint. The Monday-to-Sunday rhythm in Europe/Berlin
resumes with a short week from 15 through 20 December. State what improves
for learners and when to change approach. Reuse the evidence linked from
the [dossier](docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#steuerung).
Only measurements on `main` count. Compare the last state before the start with the last one
before the end. Submit each new sprint in a small separate PR. Every Sunday
provide the review and next proposal in at most ten lines altogether.

The internal plan in `scripts/config/progress-dashboard-plan.json` retains
the three phases for estimating dates (conversion to units for all subjects
and Länder, the worst blunders, the level of the linear algebra course).
Phase 1 covers all 20 subjects of the Gymnasium catalog
(the same day): per subject the dashboard counts the combinations of Land and
stage in which a learner gets units. A view serves a learner only when it
names exactly the learner's stage; ten subjects have no view at all and seven
more lack one in single stages, and there a learner gets the catalog, whose
clusters are units by the rule below (the dashboard counts such a combination
from the commit that carries both halves of the rule, app and backend, and
only where the subject is offered: 528 of 960 combinations; the 432 others
are counted apart as not applicable). Since 5 December 2026 phase 2 counts
only what harms a learner today: tasks in the unit of what they examine,
goals and tasks that directly require only goals of their course (a
Grundkurs goal or task that directly requires a goal of the Leistungskurs
only is open, or the reverse, also when that goal belongs to another
subject's catalog; each such goal counts once, however many of these
prerequisites it has), units with at most 8
goals, an order of units without a circle, and one place per goal among the
views of one Land and stage, read from the authored view. The dashboard
reads a view as the backend projects it for a learner: entry precedence,
Land applicability with the sources, and in Bavaria the Mathematics view
deciding the course of Mathematics goals (pull request #392). A unit without a
task of its own counts in phase 3, because a task of the unit above usually
examines its goals and every cut adds such units; the levels of the
validator's findings report are unchanged. A forecast carries only as far as
its measurement (the same day, after the Product Owner called the date of
phase 3, 2031 to 2045, nonsense): a pace forecasts at most ten times the
amount it was measured on, a step beyond that says "noch nicht abschätzbar",
a date that leaves part of the open work out is a lower bound ("frühestens"),
the pace of a cut counts the units above 8 goals that disappear, and the
plan lists phases 2 and 3 first for Mathematics and Physics in Hesse and
then for the other Länder and subjects. Answer questions about the
remaining effort with its measured pace, and never with a date the
dashboard does not carry. See the decision at the top of `AGENTS.md`.

**Focus and less complexity (Product Owner, 27 November 2026).** The focus
is Mathematics and Physics for Hesse, lower and upper stage; Chemistry and
Biology follow quickly to the same level, so every method must be repeatable
for them at low cost; the other subjects and Länder are kept without new
work. Decided and not built yet: only the checks of the focus block a pull
request (target under 15 minutes), the rest runs nightly as a report and may
lag behind; a quality card per unit with seven questions (source, scope,
graph, unit, human acceptance, trial with learners, path in chat) replaces
the maturity ladder in the focus (integrated into the ladder on 12 December
2026 as planned milestone `M8`, since 17 December the new M9). Until that
exists the present gates and
floors apply unchanged. Prefer the smaller solution: each package says what
it removes, a new concept is tried on a small example with numbers first, at
most one independent review round. Nothing is deleted and no gate stops
blocking before the Product Owner has seen the concrete list. The trial with
learners runs with Claude and adults first; SkillPilot operates no chat of
its own and calls no paid model API (funding and frontends; the Claude app
on the phone works well), so the lane for learners under 18 is ChatGPT later
and the gap below its age limit is open; the first conversion of the source
tracing is Hesse. See the decisions at the top of `AGENTS.md`.

**No voluntary role; personalization with a base and extensions (Product
Owner, 27 November 2026).** A learner sets a goal and then does everything
necessary for it, so after personalization nothing is voluntary. A goal or
task in a view is a regular target or a preparation, nothing else; never
place, build or mark anything as "voluntary" in a view, a plan or the coach.
Choices belong into the Personal Curriculum: a base that every learner of the
scope gets, and elective extensions on top (his model: Bavaria). A selected
extension is regular in every respect, with its prerequisites; an extension
that is not selected is not part of the curriculum. This is meant for the
elective parts of the official curricula, which the views treat as mandatory
targets today (41 blocks in 46 views), and for SkillPilot's own deepenings.
The learner states what the course covers and may select more than the
official minimum; a new learner adds extensions, nothing is preselected
beyond a required minimum, and the personalization always offers "minimum"
and "maximum" beside the individual selection; a learner who exists keeps the
present scope. Model: a section of a view is declared an extension with its
origin, extensions form election groups with the official rule, the selection
is a step of the guided personalization stored per subject in the Personal
Curriculum, and goals of an unselected extension come in as preparations
where the scope requires them. Extensions are marked in the tree and progress
has one number. Quality gates read the whole authored view. Hesse Physics is
first. Stage 1 is built (pull request #242): view format 1.3 declares
extensions and election groups, the subject entry carries
`extensionSelection` (absent keeps the old scope, `[]` "Basis" leaves every
extension out, `"maximum"` "Alles"), a group with a positive minimum is
refused until the choice within a group exists, and a catalog check refuses
every real view with extensions until the Cockpit tree and map read
learner-filtered views; every scope is unchanged. The Hessian declarations
and the package transport (E1b) wait for the Product Owner. The earlier
format 1.3 with `voluntary` (pull request #221, package format 1.4) was
reverted unused. Decided for Hessian E.1, to be migrated only with
the new personalization: the two measurement tasks `f41e4e30` and `c6e2942d`
become an extension, the second exam on the horizontal throw `bcc56921`
leaves the learning path; until then the section assessment policy applies.
"Voluntary study" of credited regular goals after a completed unit assignment
is a different thing and stays. A probe on the real projection showed that
the graph decides the base (goals of removed blocks stay necessary where
later goals require them) and that tasks of the base requiring extension
content, the card release for an empty counted set and the champion totals
need rules of their own.

**Abitur standard (Product Owner, 12 December 2026).** Use published real
papers to set a common standard for the same Sek II skill and level across
Länder. Aim at the highest comparable demand observed under real conditions.
Keep the topics of each course. For a generated Abitur check the character, level, workload and
marking of the entire paper for every permitted selection. Apply the current
Land and course rules and the learning-path decision at the top of `AGENTS.md`.

**Exams and conversation language (Product Owner, 29 November 2026).** An
exam runs like a written test: the whole task at once, the learner works alone
and hands in once, then the grading, then the discussion of single points;
before the complete submission the coach judges no part, even on request, and
a partial submission is only acknowledged. The coach speaks the learner's
language: it begins in the session language, follows the learner's clear
switch, and translates titles, tasks, cards and solutions of a course in
another language faithfully (formulas, numbers, units and part numbering
unchanged; a translated goal title once with the original in parentheses).
One backend source each (`ExamAttemptGuidance`,
`ConversationLanguageGuidance`); both skills follow (Claude 1.1.16, ChatGPT
1.2.2, published 29 November 2026). See the decisions of 29 November at the top of
`AGENTS.md`.

**Product Owner decisions of 30 November 2026 (blanket approval, about
22:45 CET).** Units belong to the Hessian course and goals stay shared: a unit
is declared in the Hessian view on a `structure` node, not in the shared
canonical catalog. This amends the 14 November sentence that subject units
hold in every Land; the accepted E.1 and E.2 cuts already have this shape,
and composition view 1.4 carries the declaration (below). Lifted as the
target on 13 December 2026 (the canonical superset near the top of this
file); what is built is unchanged. Old package formats
refuse views with units or extensions for now (the transport question of
E1b); a lossless successor comes when a package consumer needs it. After the
pilot Physics E.1 to E.3 the Qualifikationsphase of both subjects originally
came next (Q1 to Q3, then Q4) and the lower stage last (superseded on 12–13
December 2026 by vertical learning paths that secure Sek I foundations and
method bridges at first use and verify canonical projections across multiple
Länder early). G8 gets no unit work of its own.
The Hessian focus plan is the level of the linear algebra course in every
respect; measured that day, the course has 21 declared units, 21 openings and
36 closing tasks inside its units, while the Hessian views show no declared
unit in Mathematics and one in Physics, two bound unit openings in Physics
and none in Mathematics, and no task inside a Mathematics topic section. The
W1 receipts of the vector ladder are read goal by goal like registry V9: a
frozen index
(`curricula/DE/Gymnasium/quality/learning-units/w1-goal-scoped-reading-20261130-v1/`)
holds one digest per goal row, semantic-kind decision, scored Physics payload
and preparation pin; a changed goal leaves the proof, new goals and tasks and
placements of new goals are unbound, but placing an already indexed goal in
another frozen view still changes a checked set; a changed scored Physics
payload needs an entry in `scripts/config/w1-scored-payload-successors.json`
naming a JSON record of that task's previous and current payload digest. A
package that adds a Physics goal updates in that test only present-state
literals (semantic-kind ledger and `EXPECTED_COUNTS`, atomicity and atlas
expectations where they apply) and rebuilds the K4 receipt by its function.
See the decisions of 30 November at the top of `AGENTS.md`.

**Authored text of the session language (Product Owner, 30 November 2026).**
In every subject the coach gets the authored text of the session language
where one exists: an English session reads the `*En` fields of goals, exams,
rubric steps (`descriptionEn`), view structures (`labelEn`) and links
(`titleEn`, `descriptionEn`, `altTextEn`; `urlEn` for an image only with its
own `reviewStatusEn`), else the main field; a German session the main field
(`SessionLanguage`, `CoachStateProjection.project(state, language)`; Claude's
exam context has one `task`). The package builder refuses English link and
rubric fields until the lossless package successor carries them. A landscape
with `bilingualCheck: "gate"` must pass `npm run check:two-languages`; all
others are reported. See the decision at the top of `AGENTS.md`.

**Learning units in views, composition view 1.4 (30 November 2026).** A view
declares a unit on a `structure` node with `learningUnit: {promise, promiseEn,
revision}` and states `learningUnitCoverage` at its root; everything else is
read from the view. The unit validator, `validate:composition-views` (rules
connected, opening, one place, family), the learner map, tree and board-order
report and the backend (view loading, profile merge, `DeclaredCourseUnits`)
read it; packages, the stage-plan tool and the view editor refuse it (decision
2). No Hessian view declares units yet. See `AGENTS.md` §2.4 and
`contracts/composition-view/v1.4/README.md`.

**Every section of a view is a learning unit (Product Owner, 3 December
2026).** Three phases: the structure first and fast for all subjects and
Länder, then the worst blunders, then the level of the linear algebra course.
In a view of any format every `structure` node with a regular target below it
is a unit, without any view entry; no file under `curricula/` changes. A
`learningUnit` object only adds promise and revision; coverage is computed for
a view below format 1.4, while a 1.4 view still states it as the published
schema requires (a stated `complete` stays a checked assurance, a stated
`partial` from the earlier model stays as stated); the opening is the own
orientation goal as first child or the one a learning material binds, and a
unit without one is valid. Among the unit findings only a target under two
units is an error (level 1); an invalid `learningUnit` declaration and a wrong
or missing coverage statement of a 1.4 view fail as the unchanged schema and
checks require, and the Linear Algebra course keeps all its rules hard. Board
order, a unit without a
task or above 8 goals, a task outside every unit with goals, family
differences and merged views that disagree are level 2 (a Grundkurs and a
Leistungskurs view merge with the Leistungskurs first, as in the backend, and
a section under two parents keeps the first one; a difference that breaks a
structure, format or extension rule still refuses the merged view, also when
it is reported as level 2), and no opening,
`LU-R1`, no English label, no promise and `LU-R3` level 3, never a refusal.
Only `validate:learning-units` writes them to the git-ignored
`tmp/learning-unit-findings/findings.json` with a table per subject;
`validate:composition-views` counts and prints them. The map and tree draw
each section's board by `boardOrder.ts` (a cycle keeps the old order) without
the construction-site note; boards bound to a learning plan, the stage table
or a learning material keep theirs, and a single atomic goal of an undeclared
section is shown directly (details in `AGENTS.md`). A view whose derived
coverage is complete qualifies for the map like a course that states it;
Mathematics and Physics keep what they have. The backend reads the same rule
and a section's focus ID is unchanged. Old package formats will export a view
without units (decided, not built); goal book, packages, stage-plan
materializer and view editor are unchanged. The image line ended with
Mathematics batch M04. Removable, not removed: `PROVISIONAL_STAGE_PLAN_UNITS`,
the Hesse compatibility records, the refusal of a viewed course. See the
decision at the top of `AGENTS.md` and §2.4.

**A task belongs to the unit of what it examines (3 December 2026, decided by
Claude under the Product Owner's blanket approval and reported to him;
reworked the same day after the independent review).** A task examines the
ordinary goals among its direct atomic requires that are regular targets of a
unit in the learner's tree (orientation goals, preparations, memory goals and
other tasks do not count; in a merged GK/LK pair a goal regular in one profile
is regular). An orientation goal opens a unit and is confirmed, not assessed:
27 Mathematics tasks named only the subject's opening and would have moved to
the end of the Einführungsphase (correction of the same day). It stays when
its section holds an ordinary or orientation goal; otherwise
its unit is the lowest section holding every examined goal: above the task's
section the task stays and closes that unit ("Abiturprüfung"), otherwise it
moves to the end of that unit, several moved tasks in the order the learner's
tree listed them before the rule (no title tie-break). Before a move, check every
directly required preparation with an explicit learning place. If the
destination precedes that place by the sibling order (`after`, including
indirect edges between ancestors), keep the task in its authored section.
For example, the task on a bend in the road needs centripetal force. It
stays in Sek II even when the introduction to forces belongs to Sek I.
The preparation confers no additional assessment credit.

A declared unit and a
unit a learning material binds (Hessian E.1 to E.3) take no moved task, so no
E.1 task moves. A task that examines nothing or has no common section stays
(level 2 `taskOutsideUnits`). The backend removes no section: that a section
left without goals is not shown is the Cockpit's display rule, and a focus on
it shows the nearest shown section above. In the backend `TaskUnitPlacement`
runs in `LearnerService.getGoalProjection` with no production switch
(`skillpilot.learning-units.task-placement-enabled` is removed); no stored
data is reinterpreted except that a stored focus on an emptied section reads,
for the frontier and the coach context only, as the nearest section above that
holds a goal (else the subject's default focus), never rewritten; a plan
captured before the rule keeps its goals and plan navigation offers each of
them under the goal's own focus (since 4 December 2026 also when the rule
emptied the block's whole section), and a moved task in progress stays
active. In the app `app/src/utils/taskUnitPlacement.ts` runs on the learner's
tree after merge, extension choice and every projection step: Cockpit tree,
map and focus picker (`useAppCore`), `projectSourceViewUnits` and the
validator's merged pairs. A moved task's place is runtime-only
(`MOVED_TASK_RANK`, never `extendedData`), and an entry that requires a moved
task still comes after it. Trainer (its whole-section selection included),
goal books, exports, packages and `validate:composition-views` keep the
authored view, and the Cockpit does not know a learner's extension choice yet
(known points). The fixture is
`contracts/composition-view/v1.4/examples/task-units`; the findings report has
schema version 3. See the decision at the top of `AGENTS.md`.

**All Gymnasium subjects belong to phase 1 (Product Owner, 3 December 2026);
a subject without a view takes its catalog clusters as units (decided by
Claude under his blanket approval and reported to him).** Where no view
exists for a learner's subject, Land and stage (593 of 960 combinations have
no authored view; for a learner without a stored course also in the upper
stage and across both stages where the views name a course profile), the
backend delivers the catalog, and the catalog is the structure: every cluster
with a regular target below it is a unit (ID and focus ID its goal ID,
`title`/`titleEn`, parent the nearest cluster, own goals the atoms directly
under it, opening its own orientation goal as first child); a goal or
cluster placed several times keeps the lowest place, else the first in
catalog order; the task rule applies with the clusters as sections (no unit
there is declared or bound by a material); findings are levels, nothing is
refused; a cluster without a goal is not shown in the Cockpit, and a focus on
it displays the nearest shown cluster above. `app/src/utils/catalogUnitsByRule.ts` marks the clusters (view ID
`catalog-units:<landscapeId>`), `useAppCore` admits the subject after the view
lookup's 204 and only when the learner selected it (a subject that only
supplies prerequisites gets no units; they wait in the preparation branch),
and tree, map and focus picker share the units (a focus on such a unit reads
the children the tree shows); the preparation folder gives no unit, and an
atomic goal that no root of its catalog reaches has none (a level 2 finding
`CU-NO-ROOT`; seven retired goals today); the legacy
phase filter keeps every placement of such a catalog (it hid 44 goals the
backend delivers); views, the
linear algebra course, trainer, goal books, exports, packages and
`validate:composition-views` are unchanged. `validate:learning-units` adds a
configuration `catalog:<subject>` per subject; the findings report has schema
version 3 (`catalogs`, `staysExaminingNothing`). The backend half is built:
`CatalogUnitsByRule` writes the catalog as a view by rule that
`DeclaredCourseUnits` and `TaskUnitPlacement` read (focus, navigation, plans,
card scope, coach; a cluster's containment is read in that tree, so a cluster
left without a goal selects nothing new, is never offered and a stored focus
on it reads as the nearest shown cluster above), and app and backend count the same in every
subject (934 units, of 1,061 tasks 33 stay, 198 close the unit above, 813
move, 17 examine nothing; since 7 December 2026 the Hessian Mathematics Abitur
tasks require only goals they examine completely, since 9 December 2026 11 of
the 27 (LK B1 has its edges back), the other sixteen keep only the opening:
nine examine no goal completely, and seven would otherwise land before content
they need in a view that holds them; since #428 of 8 December 2026 one Physics
task moves instead of closing, since KK3 a (#450) of 9 December 2026 the
new Physics Leistungskurs task `28c24066` moves as well, since #437 of
9 December 2026 one Mathematics task moves instead of closing, and the exam
`65cfab82` of extremum package 1 stays in the unit of its goal).
Fixture:
`contracts/composition-view/v1.4/examples/catalog-units`,
asserted by both. See the decision at the top of `AGENTS.md`.

**The Cockpit follows the stored course (4 December 2026, decided by Claude
under the Product Owner's standing approval after the independent
review).** The course of a subject scope comes from the stored Personal
Curriculum alone, in backend and Cockpit: none in the lower stage, a stored
`ALL` means `GK+LK`, a stored `GK`, `LK` or `GK+LK` is kept, nothing stored
means no course in every stage. The backend's delivery is unchanged. The
learner's Cockpit plans its view lookups from the stored Personal Curriculum
only (`planLearnerCompositionRequest`): display filter and URL parameter `f`
are no input, and a landscape the backend looks up no view for is settled as
"no view" without a lookup. A learner of the upper stage or both stages
without a stored course sees the catalog with its units, as the backend
delivers it (before, 171 of 960 combinations showed a view against a backend
catalog, finding 4b). Trainer and Explorer keep their filter. Reading a
missing course as both courses was built, reviewed and not adopted.
Denominators: 174 view / 786 no match for a canonical Land and stage without
duration and course; 367 / 593 count whether any authored offering exists.
Fixture: `contracts/composition-view/v1.4/examples/learner-scope`, asserted
by both. See the decision at the top of `AGENTS.md`.

**Course units on their catalog cluster (Product Owner, 1 December 2026).**
A course unit is declared on its catalog cluster by a `learningUnit` object
(`promise`, `promiseEn`, `revision`, optional `after` with sibling goal IDs),
as composition view 1.4 does on a structure node; the cluster ID is its only
ID (focus and card scope) and its name is the cluster title with the number.
Computed IDs stored from 27 November to 1 December 2026 are translated by a
frozen table without expiry. `programUnits`/`goalPlacements` stay readable
only for the three Gymnasium catalog units until they move into the Hessian
views. Steps S1 to S3 in
`docs/dev/course-units-on-clusters-concept-2026-12-01.md`; see `AGENTS.md`.

**Section selection of a plan (26 November 2026, issue #216).** A learning
plan belongs to one subject. The complete selection of a section is the
subject's own goals under it; a goal of another subject that has its learning
place there (a Mathematics preparation in a Physics section) belongs to the
plan of its own subject and is left out, instead of refusing the section. A
focus that is no section of the plan's subject is still refused when it holds
a goal of another subject. Such a section asks for the subject of its view:
the exam of another subject's plan does not bind it, and the other subject's
goal under it stays bound by its own subject's plans, for the offer and the
write. See `AGENTS.md` §2.4.

**Arrows of directed quantities (25 November 2026).** An arrow for force,
velocity, momentum or field strength in a sketch of position space is a
property of the point it sits at, in a space of its own. Every Physics goal
text, image, card and task that draws or reads such an arrow follows the
criterion: the arrow starts at its body or point, its length has its own scale
in the unit of the quantity (named in a legend), its tip marks no place, and
only arrows of the same quantity with the same reference (the same body, the
same point of a field or the same named system) are added. The explicit early
Physics goal "Pfeile für gerichtete Größen lesen und zeichnen" (`b77a7e93`)
with its closing task is in the catalog since 26 November 2026: a regular
target in 45 views (14 Länder and three national views), SkillPilot's own
preparation in the other 45 (Hesse, Baden-Württemberg and every view that
holds only the upper stage), required directly by four goals and fourteen
tasks. The texts of the other goals that introduce a new kind of arrow and 88
open images follow in package A3 of
`docs/dev/directed-quantity-arrows-plan-2026-11-25.md`. See the product
decision at the top of `AGENTS.md`.

**Product Owner decisions of 24 November 2026.** A stored plan that still
names a retired goal (an atomic goal marked
`extendedData.applicabilityProjection = "excluded"`) stays valid as long as
the rest of it works: the backend reads it without that entry and keeps the
stored blocks, receipts and mastery unchanged. New plans cannot select a
retired goal. Since 25 November the same holds after a regrouping: an existing
plan keeps the goals it captured when a cut moved them to another section
(read, backup restore, edit), and a backup whose plan names a retired goal
restores without that entry. A backup also restores the learning results when
a plan it holds cannot be read today; that plan is kept as the backup held it
and stored as outdated (`LearnerLearningPlan.RESTORED_OUTDATED_CURRICULUM_ID`)
until the learner saves it anew. Readers of stored plans handle the client
error of a goal resolution that no longer works; a transactional read method
whose client error a caller handles must not mark that caller's transaction
for rollback (`noRollbackFor`, or return the outcome). A kept goal stays only in a block that names the
same sections as the block it was captured in, and the backend still offers it
as planned work under the goal's own focus (plan view, continuation, handoff);
a newly selected goal, and a block with other sections, must satisfy the
ordinary rule that the goal lies under its section. An ordinary goal in progress
that a regrouping moves out of the focused section stays in progress for
teaching and completion; the chosen focus (Cockpit, storage, backup) is
unchanged. Since 2 December 2026 a stored section of a view the learner no
longer has reads as the section with the same node ID in the learner's one
current view of the plan's subject (`LearnerService.withCurrentSectionFoci`;
nothing is written on read): a view may get a new ID without a plan migration
as long as its node IDs stay. A subject plan can be removed on its own
(`LearnerLearningPlanService.removePlan`, `DELETE …/learning-plans/by-landscape`);
nothing else changes for the learner, and removing always works, also for an
outdated plan or one with a unit assignment. Since 7 December 2026 (Product
Owner, with the corrections of the review that day) a stored plan also reads
without a captured goal that has left the learner's current learning scope of
the plan's subject but lies within the widest scope of the learner's Land and
stage (both courses, every extension; `goalsOutsideLearningScope`), whatever
the cause (course rule, the learner's own change of course or extensions). A
goal outside that widest scope still outdates the plan: a change of Land or
stage, and also a catalog correction that takes a goal out of every course of
the Land and stage. A block is not read only when none of its goals is left
and none of its foci still resolves; an unknown goal still outdates the plan,
and nothing stored is rewritten. Every path reads a stored plan alike
(`LearnerLearningPlanService.runtimePlanBlocks`: current section foci, then
the goals read away). The order of a stored plan is checked when it is saved,
not when it is read, in two readings (as it is, and with every paused block
active): an edit is repaired where the server can and refused only for a
conflict the stored plan has in neither reading. A backup import stores the
plan as held, also a plan of which every goal is read away (under the
learner's curriculum, not as an outdated restore). As far as the order is
concerned, only due dates that cannot be computed outdate a plan. See `AGENTS.md` §2.4. Pass marks must be achievable for a learner who has understood
everything and makes occasional small formal errors: a new or revised graded
assessment has a pass mark of at most 85 percent of its points
(`scripts/check_exam_pass_marks.py`), and indispensable performances are
protected by their weight, never by a mark near the maximum. The 85 percent
is derived from the accepted Hessian parts A to D; he confirmed the bound on
25 November 2026.

The learner-facing Cockpit tree and graphical map should share one unit and
atomic-goal hierarchy in the same scope. Present an atomic goal directly
when a presentation group would merely wrap it. Keep its assessed identity,
actions and prerequisite context. The hierarchy is distinct from requirement
arrows and links to materials. A selected atomic goal shows its direct
prerequisites from other units and the goals of other units that need it on
two rails at the board's edges; a click selects that goal on its own board and
writes nothing, and the "Waypoints" panel and the chain icon on the boxes are
gone (30 November 2026). The map covers Mathematics and Physics of the
Gymnasium and, since 27 November 2026, every course that states complete unit
coverage (`learningUnitCoverage: "complete"`) and whose delivered atomic goals
each have exactly one owning learning unit, first Linear Algebra; no list of
subjects is extended for a new course. A course under a composition view does
not qualify yet. Since 3 December 2026 a view whose derived unit coverage is
complete qualifies in the same way. Since 30 November 2026 the map draws
nested declared units
(`parentUnitId`; sibling `order` holds in the map, its layout and the tree; a
parent starts at its own opening, then its child units, then its other goals);
the Cockpit recognizes a deck by the backend's rule everywhere, offers a course
deck's full deck in the unit of its own goals, and card practice on a unit's
board waits for that unit's opening. A learner who chose a parent unit keeps it
as focus through the guided descent into its children, with or without
AutoPilot (issue #234). Course units may name the sibling units they come
`after` (B9: order only; the unit validator checks E3 and E4, and
`test:learning-unit-contracts` holds the Linear Algebra course to it; package
contract 1.2 does not carry the field). The order of a board (a unit with its
child units and own goals) is one rule since 30 November 2026: declared
`after`, the demand lifted from `requires` to the board's nodes, "opening
first" and "closing goals last" generate it (a closing goal is an own goal,
not the opening, that no child unit follows; every child unit comes before
it; a card deck needs the goals of its cards, follows the nodes that hold them
and closes a board only where it needs nothing there but the opening, 19
December 2026), they must be acyclic (`LU-E2`), and its Hasse diagram is what is modelled
(`app/src/utils/boardOrder.ts`; the order of own goals is derived, no field).
Every board of the learner map draws exactly that (since 19 December 2026
also a stage and the top level; sections a learning material binds and course
units that do not cover their goals keep their arrows), the declared order and
the order between a unit and an own goal both solid, the closing goals on the
last unit, every arrow on its own route, and the goal book's pages follow it
(`GBU-011`); for the Gymnasium the checks are a report only
(`npm --prefix app run report:board-order`). The learner tree places visible prerequisites and authored unit steps before their successors, including within nested units. Independent siblings retain a stable order.

Goal marks (Product Owner, 1 December 2026; `docs/concept/skill-graph/goal-marks.md`):
one component `GoalMark` with two channels in tree, map, rails, search,
goal card and header. The glyph always says the kind (target subject goal,
signpost opening, task sheet assessment, card stack deck, `Layers3` for every
unit and section) and no state replaces it. Colour and a badge at the lower
right say the state: open ink without badge, active amber with a paper plane,
the learner's own successful evidence green with a filled disc and check,
evidence-backed indirect credit gray with an open ring and the same check;
active wins over evidence and the name carries both. Units and sections show
a pie of own and credited shares, a disc or ring when complete; the goal card
counts the same way. A goal without evidence keeps the open or active mark,
including when the current assignment can finish without it. No mark is
ever red (only successes are stored). Product Owner, 1 December 2026: the
focus region by intensity (variant C): outside the learning focus every glyph
is pale (`#76869c` / dark `#718197`) with its badge in full state colour and
a regular gray title, inside the title is strong (600), the same on tree,
map boxes, rails, search and goal card ("Im Lernfokus: …" / "Außerhalb des
Lernfokus"); no sky line at the rows; one region from `focusRegion.ts`; the
map board follows dark mode; the meta line names "Einstieg", "Prüfung" and
"Lernkarten" and no longer "Fachziel". Show section
certification separately from individual goal progress. Experimental content
is regular learning. Offer a feasible investigation at home or suitable data
the learner can investigate in chat, and attribute only their own performance.

Composition source format `1.2` supports explicit partial sibling order through
`structure.childOrder.after` (`{unit, after}` pairs of direct structure children).
An empty list declares no additional child order; actual atomic demand still
applies. Absence retains legacy sibling order.
Checked stage-plan bindings take priority. Preserve reachability through filtered
children and reject invalid or redundant order edges. This does not change
prerequisites, learner scope, frontier, mastery or task access; an older package
format must not silently discard it. See AGENTS.md §2.4 and
`contracts/composition-view/v1.2/composition-view.schema.json`.
Authored order must satisfy E3 for the actual cross-unit demand. Neither a
display-order chain nor a blanket empty declaration replaces this check;
incoherent groupings require repair before whole-unit sequencing is declared.

An explicit nested atomic `goalEntry` with `projectionRole: prerequisiteOnly`
and `acquisitionPlacement: true` retains a learning-place template. Materialize
it only for an otherwise unplaced atom already in the backend's closed learning
basis. Prefer an explicit own-subject place over a foreign-subject fallback,
and validate timing against actual combined-map demand. Unmarked support
references do not imply acquisition placement; this
flag never changes seeds, prerequisites, mastery or public-view visibility.

**Idea comics lead teachers to SkillPilot (Product Owner, 14 December
2026).** An idea comic shows the one idea of a learning goal; each has a
static page and a printable sheet (PDF, CC BY 4.0) that teachers find through
search engines, OER directories and AI assistants and use without an account.
What matters is that the sheets lead to SkillPilot and make that step
attractive; distribution is thought worldwide. One manifest per unit
(`oer-handouts.json`, listed in `scripts/config/comic-sets.json`) is the only
source of pages, sheets, sitemap, catalog and the app's index: a further
unit, course or language is a manifest entry, never a hand-written page or
application code. Addresses are `/comics/<course>/<unit>/<comic>`, the first
language of a course bare and every other one with its two-letter code
appended, and never change once published. The page stays small (title, one
sentence, sheet, comic, Pilot's question with its answer, the way on) under a
trail that leads up by the headings of unit, course and all comics (23 December
2026); what machines need goes into the head and into the files. Reviewed originals
stay unchanged; published images are derived by hand
(`scripts/derive_comic_web_images.py`, needs Pillow) and show the frame
signature `skillpilot.com`. A curriculum alignment is published only after a
check against its official text. Every formula in a comic text is TeX between
`$…$`, set by KaTeX on pages and sheets (18 December 2026, without exception).
`python3 scripts/deploy_comics.py`
generates, `python3 scripts/preview_comic_site.py` shows the result locally,
`npm --prefix app run test:comic-site` checks it. A comic belongs to exactly
one learning goal and a goal has at most one comic (Product Owner,
18 December 2026); inside SkillPilot it stands at its goal: a mark on the box
in the learning map, the comic with its preview in the goal card, and its
links on the goal's page in the goal book. See the decision near the top
of `AGENTS.md` and `docs/concept/idea-comics.md`.

## What SkillPilot is

Open-source learning platform that models curricula as **skill graphs** (DAG of
learning goals) and drives AI learning coaches through MCP. The ordinary
learning start ("Lernen starten") offers Claude, ChatGPT Desktop (Beta) and
Gemini (Beta) as isolated provider lanes over the same saved learning record.
Three layers, kept strictly separate:

- **A – Landscape** (public, static JSON under `curricula/`): goals with
  `contains` (hierarchy) and `requires` (prerequisites). Must stay acyclic.
- **B – Learner state** (backend/PostgreSQL, per pseudonymous `skillpilotId`):
  mastery, focus, active goal, learning plans. Persisted goal results are the
  only source of progress.
- **C – AI adapters** (MCP/OAuth): the LLM never owns ground truth; backend
  decides, validates, persists and returns the next action.

## Repository map

| Path | Content |
|---|---|
| `app/` | React + TypeScript + Vite frontend (Cockpit, Workbench, trainer views) plus ~all curriculum/QA/docs tooling as `tsx` scripts in `app/scripts/` (500+ files, wired up as ~270 npm scripts in `app/package.json`) |
| `backend/` | Spring Boot 4.1 / Java 25 (Corretto, pinned via `.java-version`/`.corretto-version`), Gradle. Package `com.skillpilot.backend` (`openai/`, `claude/`, `connectors/{claude,gemini}/`, `oauth/`, `mcp/`, `service/`, `landscape/`, `composition/`, `completion/`, …). Serves the built frontend from `src/main/resources/static` |
| `curricula/` | Layer-A data. `curriculum_manifest.json` lists roots. Canonical German Gymnasium subjects: `curricula/DE/Gymnasium/canonical/`; retained state sources: `curricula/DE/Gymnasium/input/<STATE>/`; QA ledgers: `curricula/DE/Gymnasium/quality/`; memory decks: `curricula/DE/Gymnasium/memory-decks/`; images: `curricula/DE/Gymnasium/visualizations/` |
| `ai/claude/` | Claude connector v1 (`mcp-claude.skillpilot.com`), MCP Apps resources, plugin, marketplace, MCP regression |
| `ai/openai plugin/`, `ai/openai candidates/`, `ai/openai-marketplace/`, `ai/openai app/` | OpenAI lane: plugin sources (`skillpilot-coach-v1` and its permanent successor identity `skillpilot-coach`), local release candidates, Git-marketplace beta mirror, MCP Apps prototype |
| `ai/gemini/` | Gemini lane: coach Skill, operator gateway, PoC (backend adapter `gemini-v1`) |
| `ai/openai custom gpt/` | Isolated legacy Custom GPT channel (frozen historical baseline) |
| `contracts/` | Versioned/published contracts and release evidence — published snapshots are immutable |
| `content/` | Optional external learning-material packages (link-only, never a dependency of canonical goals) |
| `scripts/` | Python/Node release checks, exam-bank builders, asset deployment |
| `docs/` | MkDocs site (`mkdocs.yml`, published to `enpasos.github.io/skillpilot`): `concept/`, `dev/`, `deploy/`, `qa-ci/` |
| `tmp/` | Scratch space for temporary files, logs, one-off scripts — **never write transient files to the repo root** |

**Search hygiene:** `tmp/` holds hundreds of GB, including nested repository
checkouts with their own `CLAUDE.md`/`AGENTS.md` copies; `site/` is the built
docs site. Scope every search to a concrete directory (`app/`, `backend/src`,
`curricula/…`, `docs/…`) — never grep or `find` from the repo root.

## Toolchain & commands

Node from `.nvmrc` (20.x), Java 25.0.2 Corretto, Python 3.11.

```bash
# Full required CI (application + curriculum) — run before committing cross-cutting changes
./run_ci.sh              # suites: all | application | curriculum | package | owl | full
                         # package: package/provisioning/consumer changes; owl: FWU-OWL/roundtrip changes

# Frontend
npm --prefix app run dev
npm --prefix app run build            # prepares runtime assets, goal books, tsc, vite
npm --prefix app run lint
npm --prefix app run test:<name>      # many focused suites, no aggregate `test` script;
                                      # each is a plain `tsx` file: (cd app && npx tsx scripts/<file>.ts)

# Curriculum validation / QA
npm --prefix app run validate:graph
npm --prefix app run validate:composition-views
npm --prefix app run check:transitive-minimality
npm --prefix app run validate:learning-units            # learning units in the canonical landscapes (R1, R3, R4, E2)
npm --prefix app run report:board-order                 # board order rule on the Gymnasium maps (report, no gate)
python3 scripts/progress_dashboard.py                   # local dashboard: tasks, measured progress, ETA (port 8770)
python3 scripts/deploy_comics.py                        # idea comics: pages, printable sheets, sitemap, catalog, app index from the manifests
python3 scripts/preview_comic_site.py                   # look at the generated comic pages and sheets locally (port 8791)
npm --prefix app run test:comic-site                    # pages, sheets, images and addresses of the idea comics
python3 scripts/unit_review_report.py --view <viewId> [--section <id or label>]   # read-only review of a view's sections before a cut: official rows per goal, findings, first cut
npm --prefix app run check:learning-unit-assessments    # unit assessments in the catalog equal their source files
npm --prefix app run check:memory-deck-origins          # card `originGoalIds` equal the kept card-review records
npm --prefix app run quality:memory-card-review:check:all   # card reviews, incl. the deck field against the ledgers
npm --prefix app run knowledge-context -- <goalId> [--full]   # what a learner can be assumed to know at a goal (AGENTS.md §2.5)
npm --prefix app run quality:curriculum-status          # regenerate status
npm --prefix app run quality:curriculum-status:check    # + maturity-floor gate
python3 scripts/validate_schemas.py

# Backend (bootRun needs PostgreSQL; Liquibase migrates on startup — see backend/README.md)
cd backend && ./gradlew bootRun
cd backend && ./gradlew test --tests '<ClassName>'
cd backend && ./gradlew clean check

# Documentation-only changes: the five docs checks are much faster than run_ci.sh
npm --prefix app run check:docs-links
npm --prefix app run check:docs-indexes
npm --prefix app run check:terminology
npm --prefix app run check:generated-doc-notices
npm --prefix app run check:generated-status-registry
npm --prefix app run docs:skill-graph:web     # regenerate Graph Definition web pages + .tex (stdlib only, fast)
npm --prefix app run docs:skill-graph:full    # + diagrams and DE/EN PDFs (LuaLaTeX, Matplotlib)
pip install -r requirements-docs.txt && mkdocs build

# Release/review checks
node scripts/check_openai_plugin_review_freeze.mjs
node scripts/check_claude_plugin_v1_release.mjs

# Preliminary check: Claude plugin in headless Claude Code against a local backend (Opus 5.5).
# Not the required test through Claude's web interface; see docs/qa-ci/claude-plugin-e2e.md
node --test scripts/claude_plugin_e2e.test.mjs && node scripts/claude_plugin_e2e.mjs check   # free
node scripts/claude_plugin_e2e.mjs backend start    # own schema and port 18080
node scripts/claude_plugin_e2e.mjs run              # model calls; report under tmp/claude-plugin-e2e/runs/
node scripts/claude_plugin_e2e.mjs backend stop

# Required test (gate automated-coach-web-ui-e2e): the coach through Claude's web interface.
# A browser agent on Windows (Claude in Chrome) operates claude.ai; synthetic learners on
# production, deleted again. See docs/qa-ci/claude-coach-web-e2e.md
node --test scripts/claude_coach_web_e2e.test.mjs && node scripts/claude_coach_web_e2e.mjs check   # free
node scripts/claude_coach_web_e2e.mjs run          # needs the one-time setup on Windows and a person at the computer
# While a run is in progress nobody deploys, switches the checkout's branch or changes
# the files the run binds; its agent says "deploy ok" at the end (AGENTS.md §9).

# ChatGPT submission: the review samples and the eight portal cases against production, the cases with a
# real model through the Codex CLI (synthetic sample learners, deleted again; shows nothing visible; needs
# the CLI's one-time OAuth sign-in by the Product Owner). See docs/qa-ci/openai-portal-cases-on-production.md
npm --prefix app run check:openai-review-samples -- https://skillpilot.com    # no model, no sign-in
npm --prefix app run run:openai-portal-cases -- https://skillpilot.com tmp/openai-submission/skillpilot-coach-<version>-submission.zip

# After a change of the ChatGPT skill, coaching policy, server instructions or coach context: the learner
# journeys of the ZIP against a local backend, as CI runs them. A plain Gradle run of
# OpenAiDeCoachEndToEndIntegrationTest skips the learner turn (no SKILLPILOT_OPENAI_TEST_ZIP) and passes
# where CI fails; the turn's request is bounded at 200,000 bytes (181,692 on 9 December 2026).
scripts/test_openai_learner_journeys.sh tmp/openai-submission/skillpilot-coach-<version>-submission.zip
```

Commits follow Conventional Commits where a scope is meaningful
(`fix(openai): …`); branch off `main` and open pull requests against `main`.

Remote CI (`.github/workflows/ci.yml`) has two tiers: a draft PR gets only the
quick tier; marking it ready for review, or pushing to `main`, runs the
complete check as parallel jobs. Details: `docs/qa-ci/ci.md`. Gradle hands test
classes to the test JVMs of a job in turn and never spreads the cases of one
class, so a long group of backend tests gets a class of its own (9 December
2026): the plan replays of a cut go into the replay class of their subject and
stage (`Hessian…PlanReplayIntegrationTest` on `HessianPlanReplaySupport`), not
into `ClaudeV1CompletionRouteIntegrationTest`, and a new class of the
assessment tests gets its row in `backend/backend-assessment-tests.tsv`. A
draft runs only the specialized partition of "Assessment completion". See
`AGENTS.md` §9. "Optional
Package CI" (`.github/workflows/owl-ci.yml`) belongs to no pull request: it
runs weekly and by hand. Before work on the view, package or export contract
read its last runs and run `./run_ci.sh owl` and `./run_ci.sh package`
(issue #219).

## Non-negotiable invariants (details in AGENTS.md)

- **Graph**: no cycles in `requires`/`contains`; stable goal IDs; atomic goals
  are one assessable competence; descriptions "Die lernende Person kann …";
  no "Formelsammlung" wording; never blanket-convert `ae/oe/ue` to umlauts.
  Every mathematical expression in a learner-facing text is written in TeX
  between `$…$`, a displayed formula alone between two lines `$$` (Product
  Owner, 27 November 2026); no superscript or subscript characters, minus
  signs or bracket pieces that imitate typesetting. For courses built with
  units `scripts/check_course_formulas.py` and
  `npm --prefix app run test:course-formula-rendering` enforce it; for the
  Mathematics and Physics catalogs the check holds an upper bound that may
  only fall (`scripts/config/formula-typesetting-bounds.json`), and their
  conversion runs in batches (`AGENTS.md` §7).
  Target state: every authored `requires` connects two atomic goals, and the
  relation is transitively minimal. The 12 November 2026 decision requires a
  complete deterministic current-state check within milestone validation,
  including necessary foreign prerequisites; failed or incomplete checks cap
  the subject and all its scopes at M0. No historical migration-preservation
  proof is required for this target gate. Current CQR coverage is the canonical
  Gymnasium catalog; inherited QA review bindings remain separately checked.
  The 13 November 2026 decision grades `GD-*` rules against all 21 canonical
  Gymnasium roots, with higher obligations applying at their stated milestone.
  A bounded catalog is not itself a partial gate; every upgrade needs gate,
  count, and negative-test evidence. Runtime gaps remain explicit. Other
  landscapes and promotion of the eleven M0 curricula are outside this work;
  retained source bytes stay intact and live consumers need explicit validation.
  Frozen V9 review reuse is goal-scoped: unchanged goals keep their bound
  reviewed values, changed goals face strict current-input reviews. The proof
  history is not replayed after the freeze; see the immutable-evidence rule below.
- **Mastery**: one binary result (`0`/`1`) per atomic goal. Cluster and
  learning-unit progress is derived from atomic descendants; no completion
  ever writes mastery to children. Exams and memory goals always need their
  own explicit results.
  Guided entry starts at the chosen unit's own atomic orientation goal where
  it has one.
  Browsing is free. Guided content, exercise and card work follow confirmed
  orientation or valid planning credit. Direct assessment remains available.
  Direct entry into a child opens its own orientation (22 November decision).
  The unit-assessment design of 19 November is pending expert review and
  product adoption; confirmed recognition rules remain applicable. See
  [AGENTS.md §2.4](AGENTS.md#24-recursive-learning-units) for its status and
  the contracts applicable to implementation and QA.
- **Curriculum data is evidence-bound**: changes under `curricula/` stay
  traceable to the official source; never invent goals, edges or source claims.
- **Maturity floors**: after curriculum/description/route/view changes,
  regenerate curriculum-quality status and ensure no protected maturity (e.g.
  M6/M7) drops. The complete catalog and QA scope pins directly require each
  applicable rule to pass; base-policy comparison forbids lowering pins or
  existing visibility coverage. Raise pins with any maturity gain. G17 also
  runs directly in curriculum CI, including M0 entries. `CQR-104` remains
  explicitly limited to eight scopes; the four unconfigured Sek II scopes
  have unresolved evidence gaps. `CQR-102` covers all twelve scopes, but the
  stronger semantic `GVR-012` is required for Mathematics Sek I/Sek II,
  Biology Sek II and Physics Sek II (4/12). Five Physics Sek I and three
  Chemistry findings, plus six scopes without current ledgers, remain explicit.
  The shared factory adds only reviewed explicit Physics stage targets to
  the existing lanes; 43 additional inherited Sek II targets, 42 without
  terminal routes, remain separate alignment debt. This is not complete
  stage-target coverage. The Product
  Owner decided on **13 November 2026** that `GVR-012` shall become mandatory
  from subject maturity M7. Activation across that domain waits for the
  remaining evidence gaps: today four of seven M7 scopes are required and
  pass. The five M6 scopes stay in the twelve-scope inventory and join the
  mandatory domain on later promotion to M7. `HARD` requires complete M7
  enforcement, including future promotions; until then keep `PARTIAL`, all
  four required scopes and all pins. No immediate activation, floor reduction
  or inferred pass evidence. The twelve-scope audit remains diagnostic, not
  an M7 promotion check. Never turn a review
  queue green by bulk decisions. The frozen
  prerequisite-reduction registry (contract V9, `AGENTS.md` §2.2) keeps the
  reviews of 1,361 goals valid while each goal is unchanged; changing one of
  them needs a new review of that goal, other changes do not touch it. The
  registry and its parent are immutable evidence.
- **Privacy**: the permanent `skillpilotId` never reaches an AI provider. In
  every provider lane OAuth only authorizes the connection; the learner is
  resolved through that lane's own `learningSessionId` (created by "Lernen
  starten", absolute lifetime ≤ 24 h, never extended by OAuth refresh, never
  shared across providers). **No chat prose/feedback text flows into the
  backend** (no `workFeedback`-style fields in coach mutation inputs).
- **Backend authority**: frontier, active goal, mastery, Verified Recall,
  exam evaluation and plan status are backend-owned; deterministic workflow
  steps belong in the server, not in prompts.
- **Immutability**: never overwrite published releases, rejected 1.0.0
  history, content-addressed UI resources, or hash-bound evidence. Drafts live
  under `contracts/drafts/`. New review evidence stays small: no evidence file
  above 5 MiB and no evidence folder above 30 MiB without the approval of the
  agent who takes the package over; full inventory tables and logs stay
  outside the repository with their SHA-256 named (`AGENTS.md` §9). Since
  22 December 2026 (Product Owner) only what a running check reads is
  immutable evidence; for everything else Git history is enough, and a
  deletion needs its list approved by him. CI refuses new files in the review
  folders that no register, config or script names
  (`scripts/check_review_evidence_inflow.py`).
- **Scope of authorization**: no publishing, deployment, portal writes,
  credential changes or `record-published` without explicit user instruction.
  Local tests are not real-host acceptance; owner-reported observations are
  not traces.
- **Provider work order**: Claude beta → stable candidate → submission to
  Anthropic; the ChatGPT submission follows its own focused host-integration
  acceptance, and the Claude submission waits for none (28 November 2026).
  The ChatGPT Desktop Git-marketplace
  beta and the permanent OpenAI plugin identity `skillpilot-coach` at
  `https://mcp-openai.skillpilot.com/mcp` are the explicitly authorized
  exceptions; no speculative ChatGPT-specific extensions. Read `AGENTS.md` §0
  before any provider or release work — it changes often.
- **Claude release dossiers (28 November 2026)**: package checks of the plugin
  bind to the exact candidate; service tests and approvals carry over until a
  change touches what they prove. The connector candidate is the commit
  production runs at submission, with no frozen copy and no submission freeze;
  six server checks are recorded once in the plugin dossier (`plugin:`
  references). Android chat is deferred. Both checkers run in CI; see
  `AGENTS.md` §0.1. Submission decisions of 5 December 2026: the full legal
  name only where formally required, else "enpasos"; dossiers name the role
  "Product Owner", never a person; the support gate's drills are recommended.
  Decisions of 7 December 2026: reviewer access is ready when Anthropic asks
  and is no condition of the submission (the connector gate
  `reviewer-account-and-reset` is optional, 16 required gates; Anthropic asks
  for test access by email only when a listing goes to Verified review);
  learner control means that a learning session comes into being only through
  the learner's own "Lernen starten" and ends after 24 hours at the latest,
  with no function that ends it earlier. The same day he approved the
  connector privacy page and the legal notice, the support round trip with
  the best-effort statement, the directory name, slug, category and tagline,
  the three use cases, the description and prerequisites of the connector
  listing, the listing content of the plugin, the three carousel images with
  their prompts in a learner's words, for the roles Product, QA and Legal
  (approvals per image digest in `assets/carousel/approvals.json`), and eight
  recorded records in one pass. Open since then: 9 of 16 connector gates
  (seven bind to the commit production runs at submission, two happen in the
  portal) and 4 of 14 plugin gates (the four security gates). Production publishes
  sixteen tools, the fourteen base tools and the two completion tools. The
  offering for Claude is the plugin, skill and connector together: the
  connector without the skill is no offering of SkillPilot, its Directory
  listing exists because Anthropic asks for it and names the plugin as the
  way to use SkillPilot. A use case or example prompt of a listing is what a
  learner does or says, never an instruction for the coach. In the evening
  production moved to commit `87a634291b8e`; he decided that no new coach web
  run is made before the submission, and he approved the seven records that
  bind to the production commit (CI, public documentation, edge and OAuth,
  four security records with their named backend tests). Open since then:
  no plugin gate, and 2 of 16 connector gates, which happen in the portal. A
  deployment before the submission means recording and approving the seven
  again (`AGENTS.md` §0.1). Late that evening the submission stopped at the
  portal's acknowledgement "Tool descriptions contain no instructions about
  model behavior, other tools, or external instruction sources, and no hidden
  or encoded text": ten descriptions instructed the coach. Pull request #421
  shortened them, and he had the coach web test run anew on that build.
  Production runs commit `4ea5e2ce2b6d` since 22:15 UTC; run
  `2026-12-07T22-24-44.457Z` passed nine of nine on it with all 15 tools and
  both MCP Apps. The seven records, the web gate and the hosted contract were
  recorded for that commit, and he approved the nine on 8 December 2026.
- **Both Claude submissions are made (8 December 2026)**: the Product Owner
  submitted the connector (production commit `4ea5e2ce2b6d`) and the plugin
  bundle 1.2.2 (public Marketplace revision `b673334629`) in Anthropic's
  portal; both are "In review" and both lifecycles are `SUBMITTED`, with all
  gates passed and the submission records approved by him. Production may
  move on again; a change of a Claude tool name or description during the
  review is collected and reported to Anthropic. "Auto-publish passing
  versions" is on (his decision): **a merge to `main` of the public
  Marketplace repository is the publication of a plugin version**, and a
  version to be tried first is installed from a branch. The portal reads a
  plugin's listing from `plugin.json` and the README when the submission is
  created, so every listing field stands in the manifest before a first
  submission; 1.2.2 lacks `displayName`, `supportUrl` and `documentationUrl`
  (plugin 1.2.3, open). The listing icon is the outlined amber paper plane
  (`ai/claude/connector-v1/assets/listing-icon-512.png`), the icon "send" of
  Feather (MIT) as lucide-react carries it (ISC), not own work; its notice
  stands in `LISTING-ICON.md` beside it. A listing asset is checked against
  what is in use, not only against the dossier.
  See `AGENTS.md` §0.1.
- **An automatic check holds plugin 1.2.2; an appeal is open (10 December
  2026)**: the portal shows the plugin submission at "Needs changes"
  ("Directory policy refused this version", finding "Needs a person's
  approval": signing in, sending data to a server, fetching instructions
  from a server), decided by an automatic check and by no person; the
  connector is still "In review". These are properties of SkillPilot in
  every version, so nothing was changed and the Product Owner sent the
  appeal that day ("This isn't a violation"). Its statement describes the
  plugin in every version: a basic property of SkillPilot is never argued
  for one fixed commit or version. The reply shows only on the appeal's case
  page in the portal. **Until Anthropic has answered, nothing is merged to
  `main` of the public Marketplace repository**, because a new version may
  close the appeal. Before a plugin submission run
  `claude plugin validate <plugin folder> --profile directory --strict`.
  See `AGENTS.md` §0.1.
- **Codex prepares the ChatGPT submission under Claude's direction (Product
  Owner, 8 December 2026)**: Codex carries out the preparation tasks, Claude
  directs, reviews and brings each result to `main`; publication, deployment,
  the OpenAI account and the portal stay the Product Owner's steps. The
  lessons of the Claude submission bind it (tool descriptions and annotations
  read against the review criteria, listing fields in the manifest, the icon
  in use with its notice, use cases in a learner's words). See `AGENTS.md`
  §0.1.
- **ChatGPT Coach 1.2.3 (8 December 2026; its backend runs on production
  since that day, commit `cdad75d6851c`; published in the Git marketplace on
  21 December 2026, tag `v1.2.3`; not submitted)**: the `get_skillpilot_context` read names the
  AutoPilot choice in its `instruction` (the schemas of the installed 1.2.2
  take no new field) and the coach starts it in chat; an ordinary start with
  AutoPilot on has already activated the choice, so the read names one only
  where a session later has no goal in progress. Tool descriptions
  describe the tool, as in the Claude lane. Eight writes carry
  `destructiveHint: true` (OpenAI's guideline 6.3 allows `false` only for
  additive writes), so the Codex host asks the learner before each of them;
  the Claude lane keeps `false` because its host refused such calls, and the
  Product Owner can turn this back. A write the host did not run saved
  nothing, and the coach says so. Deploying this backend ends the grading of
  a direct exam in progress in a ChatGPT session. A positive portal case is
  what a reviewer really gets: a starting state as the ordinary start leaves
  it, each named goal offered at that moment, and a real-catalog test that
  starts the ordinary way and makes the same tool calls. A message that
  shall only close a goal says so, because a plain "weiter" also starts the
  offered next goal (message 4 of P3, changed with his approval on
  9 December 2026), and a model replay that stands for a client runs at that
  client's reasoning effort (`COACH_REASONING_EFFORT`). He approved the
  listing and picker texts, the eight portal cases and the privacy and terms
  wording on 8 December 2026. Of that wording the directory sentences wait
  for the day OpenAI publishes the plugin
  (`submission/approved-directory-wording.md`), and the sentences on the
  inactivity period are held: only the ChatGPT lane restarts the 365-day
  period on a coach call, the Claude connector and the Gemini beta only at
  the start of a learning session. He decided on 8 December 2026 for one
  rule (every successful coach call restarts the period in every lane);
  nothing in the Claude lane changes while Anthropic reviews, so it is built
  for Claude and Gemini after Anthropic's decision and the sentences go
  online with it. A statement about all coaches is checked in every lane
  before it is published. Reviewer access is built, deployed, and configured on
  production since 9 December 2026: a review login on skillpilot.com in its small form (page
  `/review`; the server checks username and password, which the Product Owner
  sets with `scripts/review_login.py` and no agent sees; the page prepares a
  fresh sample learner in the reviewer's browser with first-party calls from
  `submission/review-recipes.json`, the reviewer starts learning personally;
  no sample registry, no seeded result; a broken configuration switches only
  the entrance off). He reported the account facts (business verification
  approved, the project's residency global) and set no country restriction.
  A daily `cron` entry on the server removes database dumps older than 30
  days. That evening he decided nine open points: the system journal gets a
  30-day limit (installed on 21 December 2026); the age boundary of the ChatGPT
  lane is OpenAI's own (from 13, under 18 with a parent's permission), with a
  paragraph in the next terms version; the privacy notice names the retention
  periods and the review entrance before the submission; the nginx access log
  is switched off for `/api/ui/learners/` if it holds a learner's ID; the
  hoster's snapshot period goes into that text; a Cockpit entry to continue
  card practice only as a fallback; host acceptance and the demo recording
  after the flashcard correction; Claude plugin 1.2.3 published only after
  Anthropic's decision; no static `/legal` and `/imprint` pages now. On
  21 December 2026 he approved the privacy notice, which production had
  already served since a deployment after 9 December 2026. The same day he
  limited the journal and deleted its older entries, so the notice's period
  for the application log holds, and switched the access log off for
  `/api/ui/learners/` and `/api/ai/<language>/learners/`. Open: the age
  wording, whether the hoster keeps snapshots made by hand (no backup is
  booked), host acceptance with the demo recording, the portal attestations.
  See "ChatGPT Coach 1.2.3" in `AGENTS.md`.
- **ChatGPT flashcard practice stays usable while the conversation goes on
  (8 December 2026)**: the start result hands the practice over (the coach
  replies with at most one short sentence and waits; thinking aloud or silence
  asks for nothing). The Codex client hides the component whenever its place
  in the thread disappears, which voice causes each time the coach speaks
  (read from the client's code, not yet observed in the desktop client). The
  component therefore offers "Im Blick behalten" / "Keep in view" (a display
  mode beside the conversation, only on the learner's click), restores card,
  side and ratings after a rebuild without writing state first, and after a
  refused rating reads the due cards once. Only a successful receipt records a
  rating. A changed component is a new content-addressed resource and changes
  the advertised contract fingerprint. The Product Owner's run in the desktop
  client with voice on 9 December 2026 (his report): the card view disappeared
  again and "Keep in view" did not help; the cards were properly visible only
  with voice off. Since that day the start result has the coach say, in a
  spoken conversation, that the cards are used on the screen and that the
  learner turns voice off for the practice, and the FAQ carries the same
  advice. Practice during voice is not solved; cards by conversation in voice
  are proposed and not decided. A formula on a card cuts its vertical
  overflow since that day (no small scroll bar beside it). See §7.2 of
  `AGENTS.md` and `ai/openai app/README.md`.
- **A formula stays readable in a spoken conversation (Product Owner,
  9 December 2026)**: as soon as the coach uses a formula in voice mode it
  also stands in the chat as set mathematics (a short one inside a sentence, a
  system of equations or a transformation as one block with one line per
  equation or step); what is spoken may name the operators in words. One
  source, `ai/FormulaDisplayGuidance`; the ChatGPT lane states it as a policy
  of every context, in the server instructions and in the skill of plugin
  1.2.3. In the Codex client a speech model speaks and only the agent behind
  it can write into the chat, so speech alone shows words (read from the
  client's code). Claude follows after Anthropic's decision. Open: his run in
  voice mode. See the decision at the top of `AGENTS.md`.
- **An orientation shows what a unit is about and fixes no direction
  (Product Owner, 9 December 2026)**: an orientation goal conveys what the
  part of the curriculum it opens is about and what that is good for, and it
  sparks interest; it never gives the impression that the learner picks a
  direction that is then pursued for good. The entries of the outlook
  (`paths` in the data) are topic areas ("Themenbereiche") that are all
  learned: the coach never calls them paths, routes or directions toward the
  learner and never says that a choice or direction was saved. Only the
  completion is stored; in the ChatGPT lane the `pathId` still starts the
  first offered goal of that entry once, where the learner chooses the next
  goal. One source, `ai/OrientationPurposeGuidance`. The ChatGPT lane states
  it in every orientation context, in the completion result, in the server
  instructions and in the skill of plugin 1.2.3 (new submission ZIP). The
  Claude lane states it in the orientation context only
  (`orientationOutlook.instruction`), a tool result that changes no tool
  definition, server instruction or contract fingerprint; its server
  instructions and skill follow with Claude plugin 1.2.3. Open: his look at
  an orientation in both clients after the deployment. See the decision at
  the top of `AGENTS.md`.
- **A tool description describes the tool (7 December 2026)**: what it does,
  when it is used, what it takes and returns; never how the coach behaves, no
  outside source of instructions, printable ASCII only. Rules for the coach
  stand in the server instructions, the skill or a tool result.
  `ClaudeV1McpContractTest` holds every Claude description to it; a changed
  description changes the completion contract fingerprint, which pauses
  learning sessions with a completion receipt until a new "Lernen starten".
  Before a submission read the tool descriptions and annotations against
  Anthropic's review criteria, not only the listing. See `AGENTS.md` §0.1.
- **Server steps (7 December 2026)**: a step for the server is a set of
  commands that refuse a wrong input themselves: full paths, a SHA-256 check
  chained before `install`, an `nginx -T` check of the host chained before the
  reload (`nginx -t` passes an empty file), one printed word for the outcome,
  the way back as a command, and the agent's own check from outside
  afterwards. An empty file installed from the wrong folder took the Claude
  endpoint down for about a quarter of an hour that day. See `AGENTS.md` §9
  and section 4 of `docs/deploy/claude-connector-v1-release.md`.
- **Claude has one endpoint (3 December 2026)**:
  `https://mcp-claude.skillpilot.com/mcp`, which the repository names since
  the cutover state; the earlier host `mcp-claude-v1.skillpilot.com` is no
  alias and answers 404 from the first deployment of that state on. No
  second endpoint and no listing per version. A deployment refuses, before
  its Git update, a state whose Claude host nginx does not serve
  (`CHECK claude_endpoint_at_edge`); a state that names another Claude host
  is a cutover again and the Product Owner's decision. The server keeps
  every tool a published skill names while that plugin names the served
  endpoint (`ClaudeV1McpContractTest`); a replacement gets a new name beside
  the old tool. A rule that must hold at once belongs in a backend check or a
  tool result, not in the skill or late in the server instructions. The
  plugin of the cutover state is SkillPilot Coach 1.2.0 with the name
  `skillpilot-coach` (published in the personal Marketplace on 4 December
  2026, revision `811aeaa233`, not submitted; its source folder keeps the
  path `ai/claude/plugin/skillpilot-coach-v1/`):
  versions up to 1.1.16 keep the name `skillpilot-coach-v1` in their history,
  Claude does not update an installed earlier plugin to the new one, and the
  gate `automated-coach-web-ui-e2e`, open again in both dossiers after the
  cutover, passes again with run `2026-12-04T19-22-53.418Z` (six of six,
  approved by the Product Owner on 4 December 2026); no record made with a
  plugin of another name passes it. Since 7 December 2026 its record names
  run `2026-12-07T05-48-09.310Z` (nine of nine with 1.2.2, all 15 tools and
  both MCP Apps, approved by the Product Owner that day), and since the
  evening of that day run `2026-12-07T22-24-44.457Z` on the build with the
  shortened tool descriptions (approved by him on 8 December 2026). The cutover is done: deployed and observed on production
  on 4 December 2026 (`cutoverState: "done"` with `cutoverObserved`). The
  Cockpit offered the plugin file as the one installation route until the
  Product Owner approved the Marketplace guide on 22 December 2026.
  On 22 December 2026 the Product Owner distinguished two routes for the
  Claude plugin: the beta version through the SkillPilot Marketplace, which
  updates an installed plugin automatically when it changes, and the
  production route through Claude's directory, which is in preparation and
  still lacks the MCP connector. The portal showed that day: plugin 1.2.2
  "Published", connector "Needs changes" with a reviewer's note to address and
  resubmit; this supersedes the plugin status and the open appeal of 10
  December. Quickstart and Claude guide describe the beta route, with the
  plugin file as the fallback. The same day he approved the Marketplace guide
  for 1.2.2, so the app's installation page shows the Marketplace as the main
  route from the next deployment on (`CLAUDE_MARKETPLACE_INSTALLATION_ENABLED`
  is `true`; a later version needs its own approval). Installation texts name
  only the current plugin and never its earlier name, because no users are
  affected.
  Version 1.2.1
  (published in the personal Marketplace on 5 December 2026, public revision
  `4c12e53dd6`, Marketplace pull request #21, not submitted) adds the listing
  icon and `privacyPolicyUrl` and nothing else, because Anthropic takes the listing
  icon from the plugin folder only at the first save in its portal (the icon
  of a submitted plugin can be replaced on the portal's tab "Listing"). Version
  1.2.2 (published in the personal Marketplace on 6 December 2026, public
  revision `b673334629`, Marketplace pull request #22, submitted to Anthropic
  on 8 December 2026; the
  website download is 1.2.2 since the deployment of 6 December 2026) makes README and SETUP
  public listing texts, names the publisher simply as "enpasos" and changes
  nothing else. The same
  day he decided what counts as evidence for the security gates (backend
  tests in the green CI of the production commit plus the observations on
  production, no manual MCP Inspector lane) and that the coach web test
  covers all tools and both MCP Apps. See `AGENTS.md`
  §0.1.
- **Licensing**: Apache-2.0 for software, CC-BY-4.0 for own curriculum content
  (see `LICENSING.md`); never relicense third-party material.

## Documentation rules

Full rules: `docs/dev/documentation-guidelines.md`.

- English by default; German only for German-specific audiences (curriculum
  law, Bundesland rollout, learner-facing German text). Never mix languages
  in one document; bilingual pairs use `.de.md` / `.en.md` and stay aligned.
- **Generated files are never edited by hand.** They start with a "Generated
  artifact" notice naming the script; change the source and regenerate. New
  generated reports are registered in
  `app/scripts/generatedMarkdownNoticeRegistry.ts`.
- The bilingual **Graph Definition compendium** is single-sourced in
  `docs/concept/skill-graph/source/` and compiled by
  `docs/concept/skill-graph/build_spec.py`. The pages it emits
  (`graph-definition*.md`, `learning-units*.md`,
  `learning-unit-progression*.md`, `assessment-gated-completion*.md`,
  `context-and-views.*.md`, `planning-and-budget.*.md`,
  `compendium-appendix.*.md`, `docs/qa-ci/graph-definition-rule-milestone-matrix*.md`,
  the PDFs and diagrams `00`, `08`–`16`) are build outputs — edit the source
  chapters/JSON instead.
- A new durable document goes into its section `index.md` **and** `mkdocs.yml`;
  dated dossiers and generated reports go into the section index only. A dated
  record that no longer guides current work moves from its section index to
  `docs/archive/index.md`; the file stays where it is, and the site search
  leaves out every page listed there.
- Terminology is enforced: one concept, one name (`check:terminology` names
  the replacement for retired wording).

## Key docs

- `docs/concept/runtime-workflows/provider-neutral-coach-boundary.md` — canonical ChatClient/backend contract
- `docs/concept/runtime-workflows/learning-workflow.md` — goal-type workflows
- `docs/concept/curriculum-quality-and-human-trial.md` — maturity levels M0–M7, milestones M8 and M9, human trial
- `docs/concept/skill-graph/` — goal system, composition views, learning units, assessment-gated completion, visualizations, goal books, packages; `knowledge-context.md` — what a learner can be assumed to know at a goal (concept, AGENTS.md §2.5)
- `docs/concept/didactic/unified-learning-plan-status.md` — learning-plan contract
- `docs/dev/mathematics-physics-learning-units-plan.md` — working plan for learning units (Mathematics, then Physics); units live in `programUnits`/`goalPlacements`, package contract `contracts/curriculum-package/v1.2/`
- `docs/dev/landscape-json-field-reference.md` — landscape JSON fields
- `docs/qa-ci/index.md` — QA lanes and CI rules for curriculum changes
- `docs/deploy/` — release runbooks (Claude connector, OpenAI plugin and Git beta, Gemini, OAuth); `claude-beta-chatgpt-release-strategy.md` for the work order
