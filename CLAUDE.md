# CLAUDE.md

Guidance for Claude Code (claude.ai/code) in this repository.

**[`AGENTS.md`](AGENTS.md) is the authoritative long-term memory**: concepts, policies and the dated decisions of
the Product Owner. This file holds only what nearly every chat needs, because every chat loads it at its start.
If the two disagree, `AGENTS.md` wins, and both get corrected. A new decision goes into `AGENTS.md`. It gets a
line here only when nearly every task depends on it, and this file stays at about 200 lines.

`AGENTS.md` has almost 7,900 lines. Never read it whole: list its headings with
`grep -n -E '^#{1,3} ' AGENTS.md` and read the section you need.

| Before you work on | read in `AGENTS.md` |
|---|---|
| a subject on its way to M9 | the work orders at the top, "M8 for the map, M9 for the learning", "Folders above blocks" |
| the cut of a course, a block, a folder or a Land view | "Mathematics and physics at the Gymnasium", "the canonical catalog is the superset", §2.4 |
| tasks, exams, Abitur papers, pass marks | "real Abitur examinations set the performance standard", "exams as a written test", §2.4 (24 November 2026) |
| goals, prerequisites, new goals | §2, §3, §7, §7.1; what a learner can be assumed to know: §2.5 |
| cards and decks | "card memorization with learning units", §7.2, §13 |
| goal images, arrows in Physics, idea comics | §7.3, "arrows of directed quantities", "idea comics lead teachers to SkillPilot" |
| what the coach offers, AutoPilot, plans, learning focus | "learning entirely in coach chat", "the coach starts only what was offered", "the learning focus", §5, §10.2 |
| what a learner's course contains | "a course offers a task only within its course", "the Cockpit follows the stored course", "no voluntary role" |
| units, sections and their order in map and tree | "every section of a view is a learning unit", §2.4 |
| mastery and completion | §4, "a regular target that nothing covers" |
| the Claude, ChatGPT or Gemini lane, releases, the server | §0, §0.1, §10.3, §12; it changes often |
| privacy and identifiers | §11 |
| champions and trials with learners | §7.5 |
| how agents work here (CI, backend tests, evidence size, the machine) | §9 |

## Current work (since 28 December 2026)

**Politik und Wirtschaft** goes to **M9 as a whole course**: grades 8 to 10, GK and LK, each without a Land. The Product
Owner ordered it on 28 December 2026. Read the [working plan](docs/dev/m9-politik-und-wirtschaft.md) first and take
[Wirtschaftswissenschaften](docs/dev/m9-wirtschaft.md) as the pattern. The course is built. 145 of its 281 blocks are
shared with Wirtschaftswissenschaften and have M9. The other 134 still need the second reading and the walk in the chat.

**Finished with M8 and M9:** Chemistry, Biology (27 December 2026), Mathematics and Physics (28 December 2026), each with
its order (GitHub issues #668 to #671), and Wirtschaftswissenschaften (29 December 2026). The working plans:
[Chemistry](docs/dev/m9-chemie.md), [Biology](docs/dev/m9-biologie.md),
[Mathematics and Physics](docs/dev/m9-mathematik-physik.md). A change of a title,
question, place, order or prerequisite there takes M8 and M9 back. Renew both readings and the run through the
course before the merge, as the working plan of the subject says.

- Orders stand only in these issues and in comments of the account `enpasos` that do not begin with "Claude".
- The Product Owner merges. He looks at samples and approves no single path or draft, so every delivery ends with
  links he can open. Write to him in German, short, in whole sentences.
- **What leaves is approved by him first**: tasks that leave a course, dissolved folders, deleted files. Give him
  the complete list with reasons and go on with other work meanwhile. In Mathematics and Physics he approved
  everything sensible and necessary up to M9 in advance (26 December 2026), so there the pull request lists what leaves.
- One pull request per package and at most one open per subject. The reader or approver of a piece took no part in
  building it.
- The state of every block and course is computed: `npm --prefix app run report:building-block-quality`, shown by
  the dashboard (`python3 scripts/progress_dashboard.py`, port 8770). Only `main` counts. No subject gets a page or
  a measure of its own.
- A direct request of the Product Owner or a production incident comes first. Sprint goals stand in
  `scripts/config/progress-dashboard-sprints.json`; only he sets or changes them.

## What SkillPilot is

An open-source learning platform that models curricula as **skill graphs** (acyclic graphs of learning goals) and
drives AI learning coaches through MCP. "Lernen starten" offers Claude, ChatGPT Desktop (Beta) and Gemini (Beta) as
separate lanes over the same saved learning record. Three layers stay strictly separate:

- **A, landscape** (public JSON under `curricula/`): goals with `contains` (hierarchy) and `requires` (prerequisites).
- **B, learner state** (backend, PostgreSQL, per pseudonymous `skillpilotId`): mastery, focus, active goal, plans.
  Saved goal results are the only source of progress.
- **C, AI adapters** (MCP, OAuth): the model never owns the truth. The backend decides, validates, saves and returns
  the next action.

## Repository map

| Path | Content |
|---|---|
| `app/` | React, TypeScript and Vite frontend (Cockpit, Workbench, trainer views); nearly all curriculum, QA and docs tools as `tsx` scripts in `app/scripts/` |
| `backend/` | Spring Boot 4.1, Java 25 (Corretto), Gradle; package `com.skillpilot.backend`; serves the built frontend |
| `curricula/` | layer A; canonical Gymnasium subjects in `curricula/DE/Gymnasium/canonical/`, official sources in `input/<Land>/`, lessons and exercises in `materials/`, evidence in `quality/`, cards in `memory-decks/`, images in `visualizations/` |
| `scripts/config/canonical-course-<fach>.json` | the cut of a school course into blocks and folders; `scripts/canonical_school_course.py` writes it into the views without a Land |
| `ai/claude/`, `ai/openai*`, `ai/gemini/` | the provider lanes: connectors, plugins, skills, candidates, marketplaces |
| `contracts/` | versioned contracts and release evidence; published snapshots are immutable, drafts lie under `contracts/drafts/` |
| `content/` | optional external learning packages, only linked, never a dependency of a goal |
| `scripts/` | Python and Node tools: courses, releases, chat walks, deployment |
| `docs/` | the MkDocs site: `concept/`, `dev/`, `deploy/`, `qa-ci/` |
| `tmp/` | logs, one-off scripts and working copies; **never write such files to the repository root** |

**Search in a concrete folder only.** `tmp/` holds hundreds of GB with whole checkouts, each with its own copy of this
file, and `site/` is the built site. Never run `grep` or `find` from the repository root.

## Commands

Node 20 (`.nvmrc`), Java 25.0.2 Corretto, Python 3.11 or newer.

```bash
./run_ci.sh application          # and: curriculum | all | package | owl | full
npm --prefix app run dev         # also: build, lint, test:<name>; most tests are one file: (cd app && npx tsx scripts/<file>.ts)
npm --prefix app run validate:graph
npm --prefix app run validate:composition-views
npm --prefix app run validate:learning-units
npm --prefix app run check:transitive-minimality
npm --prefix app run knowledge-context -- <goalId> [--full]
npm --prefix app run quality:curriculum-status:check     # levels and their floors
python3 scripts/validate_schemas.py
cd backend && ./gradlew test --tests '<ClassName>'       # bootRun needs PostgreSQL, see backend/README.md

# documentation only: these five instead of run_ci.sh
npm --prefix app run check:docs-links                    # and check:docs-indexes, check:terminology,
                                                         # check:generated-doc-notices, check:generated-status-registry
```

- After a change of goals, tasks, views, lessons or cards the derived files are written in a fixed order; it stands in
  the working plan of the subject and in [the QA lanes](docs/qa-ci/index.md). The status of the levels comes last.
- After a changed goal or task of a school course renew its bindings in `app/`: Chemistry and Biology with
  `npx tsx scripts/renewChemistryCourseBindings.ts --subject <fach> --goal <id> --write`, Mathematics with
  `npx tsx scripts/renewMathCourseBindings.ts --goal <id> --write`. The steps of Physics stand in
  [its working plan](docs/dev/m9-mathematik-physik.md) under "Ein Paket einbauen".
- Chat walks against a local test backend: [docs/qa-ci/claude-plugin-e2e.md](docs/qa-ci/claude-plugin-e2e.md). Each
  working copy takes its own port (`SKILLPILOT_E2E_PORT`) and database, and stops only its own backend.
- The coach through Claude's web interface: [docs/qa-ci/claude-coach-web-e2e.md](docs/qa-ci/claude-coach-web-e2e.md).
  While such a run goes on nobody deploys. The ChatGPT learner journeys: `scripts/test_openai_learner_journeys.sh`.

**CI.** A draft pull request gets the quick tier. Ready for review, or a push to `main`, runs the complete check of
about 90 minutes, and every push and every edit of the pull request's title or text starts it again
([docs/qa-ci/ci.md](docs/qa-ci/ci.md)). Finish the text first and run the affected checks locally. Look at the load
of the machine before a heavy job; when it is high, the CI does the run. Before work on the view, package or export
contract read the last runs of "Optional Package CI".

Commits follow Conventional Commits (`fix(openai): …`). Branch off `main` and open pull requests against `main`
([CONTRIBUTING.md](CONTRIBUTING.md)).

## Rules that always hold

**Goals and texts**
- `requires` and `contains` have no cycle. Goal IDs are stable. An atomic goal is one assessable ability, described with
  "Die lernende Person kann …". Every `requires` connects two atomic goals and is transitively minimal.
- Every goal, prerequisite and source claim is traceable: to an official text or, for a bridge the learners need, to a
  recorded reason. Never invent a source.
- Mathematics in a learner's text is TeX between `$…$`, a displayed formula alone between two lines `$$`. No Unicode
  superscripts, subscripts or minus signs. No "Formelsammlung" in a goal (§7), and never convert `ae/oe/ue` in bulk.
- An explanation belongs into the lesson (`curricula/DE/Gymnasium/materials/`), never into the goal description: a
  changed description needs new M7 reviews.
- Every goal image exists in German and in English (28 December 2026). A new or changed image brings its English edition,
  reviewed by another run: [docs/qa-ci/goal-image-editions.md](docs/qa-ci/goal-image-editions.md).
- Real Abitur tasks are linked and described in own words, never copied. The same holds for MIT OpenCourseWare.

**Courses**
- A subject is cut once, in its canonical course; a Land selects from it. Build no second cut for one Land.
- A block teaches one idea, holds at most eight goals and ends with its own closing task. A folder has a larger question
  of its own and ends with a connecting block. Grades and half-years only order the course in time.
- Without a Land the basic level of the KMK standards decides the GK and the elevated level the LK core; everything
  else is an extension. New material ends with Q3. Q4 is for review and complete Abitur papers.
- Nothing in a view, a plan or the coach is "voluntary": a goal is a regular target or a preparation.
- A graded task passes with at most 85 percent of its points. A revised task gets a new ID, and the old one stays.
- Biology explains adaptations by variation, inheritance and selection, never by intention, and no task asks about the
  learner's own body, health or family.

**Learner and coach**
- After the setup every learning step is possible in the coach chat, without a visit to the Cockpit. AutoPilot decides
  only who chooses the next goal. The coach starts only what the backend offered.
- Mastery is one result, `0` or `1`, per atomic goal. Progress of units is derived, and no completion writes it to
  children. Exams and card decks need their own result.
- What to do next, results, card checks, exam grading and plan status belong to the backend, not to a prompt.
- The permanent `skillpilotId` never reaches an AI provider, and no chat text reaches the backend. A lane resolves the
  learner only through its own `learningSessionId`, valid for 24 hours at most.

**Evidence and levels**
- After a change in `curricula/` regenerate the status. No protected level (M6, M7) and no block with M9 drops
  unnoticed. Never lower a floor and never turn a review queue green in bulk.
- Published releases, content-addressed files, `contracts/` and everything a running check reads stay as they are. The
  frozen V9 registry of prerequisite reviews (§2.2) is not touched. An evidence file stays below 5 MiB.

**What needs an explicit order of the Product Owner**
- Publishing, deployment, portal entries, credentials, production, `record-published` and every deletion. A merge to
  `main` of the public Claude Marketplace repository is a publication. Local tests are no acceptance on a real host.
- No second Claude endpoint: `https://mcp-claude.skillpilot.com/mcp`. A published tool name stays served. A tool
  description describes the tool and never instructs the coach.
- Software is Apache-2.0, own curriculum content CC BY 4.0 ([LICENSING.md](LICENSING.md)). Third-party material keeps
  its license.

## Documentation

Rules: [docs/dev/documentation-guidelines.md](docs/dev/documentation-guidelines.md).

- English by default, German only for German audiences, never both in one document. Pairs `.de.md` and `.en.md` stay aligned.
- **Never edit a generated file.** It begins with a "Generated artifact" notice that names its script. The Graph
  Definition compendium is written in `docs/concept/skill-graph/source/` and compiled by `build_spec.py` beside it.
- A new durable document goes into its section `index.md` and `mkdocs.yml`, a dated record into the section index only.
- One concept has one name; `check:terminology` names the replacement of a retired one.

## Key documents

- [Levels M0 to M9 and trials with learners](docs/concept/curriculum-quality-and-human-trial.md)
- [Coach and backend, the contract](docs/concept/runtime-workflows/provider-neutral-coach-boundary.md) and [the workflow per goal type](docs/concept/runtime-workflows/learning-workflow.md)
- [Canonical course, concept](docs/dev/kanonischer-kurs-konzept.md) and [core, elevated level, extension](docs/dev/kern-vertiefung-erweiterung.md)
- [Skill graph: goals, views, units, completion, packages](docs/concept/skill-graph/index.md)
- [Learning plan, the contract](docs/concept/didactic/unified-learning-plan-status.md)
- [Fields of a landscape file](docs/dev/landscape-json-field-reference.md)
- [QA lanes and CI](docs/qa-ci/index.md), [release runbooks](docs/deploy/index.md)
