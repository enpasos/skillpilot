## Learning-Goal Book and Evidence-Review Pipeline {#sec:sga-goal-book}

The **learning-goal book** (*Lernzielbuch*) is the readable edition of a course. Teachers, learners and parents see what the course contains, without an account. Reviewers work with a second, stricter form of the same goals, the **review model**: one goal per page with its evidence profile. Both are generated from the curriculum and have no content of their own. Teacher timeline planning on top of the book is specified in [Goal-Book Time Planning](repo:docs/concept/skill-graph/teacher-goal-book-time-planning.en.md).

### The Book: a Course to Read {#sec:sga-gb-bookmodel}

- **One book per course.** The registry `app/src/utils/goalBookPublicationRegistry.ts` names the books. The book of a school subject is its shared course without a federal state, in the order of the advanced course, which contains every goal of the other two courses. A course outside the school is cut in its own landscape. Cut, order, titles, questions, goals and tasks come from the course and are written nowhere a second time. Goals that only single federal states ask for and that belong to no building block stand together among the extensions.
- **Every building block has a page of its own.** It shows its question and its idea, what a learner needs first, its goals with their pictures, its closing task with points and pass mark, and the blocks that build on it. A task never comes with its solution, because the coach checks a learner's way with it. A goal with an idea comic links the comic and its sheet to print; the book shows no comic image. Lectures and exercises of somebody else are linked with their passages, and the book names provider and licence.
- **Official curricula.** A reader chooses a federal state and sees which building blocks its curriculum contains. Every goal leads to the passages of the official curricula that ask for it, taken from the reviewed source mappings. A passage that is mapped only through its topic says so. Grades and half-years only order the shared course in time; a state may divide it differently, and the book says that.
- **Languages.** Every book can be read in German and in English. A school subject has a German edition, a course outside the school one in each language. An edition has its own PDFs and is the edition that feedback names.
- **Paper.** Every grade, half-year or part of a course is one PDF in A4, made from the same components as the page, with page numbers in its contents, bookmarks and tags for screen readers.
- **Addresses.** `/lernzielbuch` is the shelf with all books. An address names a book and, if needed, a part, a building block, the words of a search and a federal state. The ID of a goal (`#goal-<uuid>`) opens the page of its building block. Addresses of earlier editions lead to the same goal, also from a PDF that somebody saved.
- **Feedback.** Every goal and every task leads to the feedback form, with the edition and the digests of the text that the reader saw.
- **Checks.** `test:goal-books` compares every book with its course: each goal and each task stands there once and unchanged, every formula can be drawn, no solution is printed. `check:goal-books` reads the finished files before an application is built with them. How the books are built and delivered stands in the [runbook](repo:docs/deploy/goal-book-build-and-history-cleanup.md).

### The Review Model: One Goal per Page {#sec:sga-gb-review-model}

- **For reviewers only.** A deterministic `BookModel` (`contracts/goal-book/v1/goal-book-model-1.1.schema.json`, version 1.2 for courses with declared units) puts each curricular-atomic goal on a page of its own, with its full ID, its place, its prerequisites, its picture with the review state, and its evidence profile. Experts and AI reviewers judge a goal on exactly this page. `build:goal-book-model` builds the model from a configuration in `app/scripts/config/goal-books/`, and `export:goal-book-review-bundle` packs it with its printed pages for a review. Neither is part of the public book.
- **Evidence profiles V2.** Learner-facing `title` and `description` stay concise. What shows that somebody has understood a goal stands in a separate profile that is bound to the fingerprint of the goal (`contracts/goal-evidence/v2/goal-evidence-profile.schema.json`) with `expectations`, `coverageExpectations`, `variationAxes` and `applicationCaseBriefs`. V1 remains as archived audit history.
- **Subject review for assessment and recognition.** The evidence profile describes how the individual skill can be observed. Under R2 of the contract in force, an assessment supports recognition of an atom only when its full application is necessary to pass. The proposal for expert review would additionally review the representative overall judgement about a unit version and its planning releases. Aspects sampled only in part or omitted would remain visible. [Unit evidence](repo:docs/concept/skill-graph/assessment-gated-completion.md)

### Multi-AI Review Loop, Evidence Gates, and Moderated Feedback Custody {#sec:sga-gb-review-feedback}

Quality iteration combines a fast blind multi-AI loop with strict generalization gates and a slow, privacy-minimized public feedback channel:

| Scale | Levels & Meaning |
| --- | --- |
| **Evidence (`E0`–`E5` + `NORMATIVE`)** | `E0` unanchored opinion $\to$ `E1` anchored observation $\to$ `E2` reproducible minimal counterexample $\to$ `E3` independent multi-model/prompt triangulation $\to$ `E4` controlled field evidence $\to$ `E5` replicated cohort evidence. |
| **Claim scope (`G0`–`G4`)** | `G0` single case $\to$ `G1` one goal $\to$ `G2` goal archetype (requires $\ge$ `E3` across $\ge$ 2 chapters) $\to$ `G3` subject/stage (stratified sample + replication) $\to$ `G4` global Coach/Mastery rule (Math + Physics + field canary). |
{cols="30%,70%"}

- **Two-round V2 campaign:** Calibrated on 16 Mathematics goals (`5`–`10`, `E`–`Q4`, pilot goal `8dd9f210-2683-5902-acab-e3be22725232`) before the 792-goal batch: (1) freeze Atlas V1, (2) blind Codex V1 review (`keep` | `revise` | `split_review` | `block`), (3) deterministic check + goal-by-goal human adjudication, (4) controlled bilingual V2 authoring + downstream lane re-runs, (5) blind external-provider V2 review, (6) dissent-preserving synthesis. Neither AI agreement nor silence ever auto-approves canonical changes.
- **Two-phase `/lernziel-feedback` custody transfer:** Default-off in production behind `SKILLPILOT_GOAL_FEEDBACK_OPERATOR_TOKEN`; accepts privacy-minimized V2 envelopes without learner/SkillPilot IDs, contact fields, or attachments. `POST /api/operations/goal-feedback/v1/export-batches` exports deterministic batches + server-derived publication snapshots into owner-only `tmp/goal-feedback/inbox/` (`trusted-context.jsonl` separated from `untrusted-feedback.jsonl`); only after local byte/digest verification does idempotent `DELETE .../{exportId}` with `If-Match` clear live rows while retaining a content-free batch receipt.

```bash
npm --prefix app run quality:goal-evidence:check
npm --prefix app run build:goal-book-model -- \
  scripts/config/goal-books/de-gym-math-national-atlas.json
npm --prefix app run build:goal-books
npm --prefix app run check:goal-books
```
