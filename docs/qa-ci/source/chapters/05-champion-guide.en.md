## SkillPilot Curriculum Champions {#sec:qa-champion-guide}

:::note{title="Role and companion concept"}
Operational guide for **SkillPilot Curriculum Champions** taking ownership of a curriculum's practical viability and didactic quality (an unlimited number of Champions may share a curriculum across content, didactics, community, and tooling). Normative maturity and trial derivation rules live in @ref{sec:qa-quality-human-trial}.
:::

### Responsibilities, Roles, and Practical Trial ("My Champion roles") {#sec:qa-champion-trial}

**Champion responsibilities:** (1) make the curriculum practically effective in real teaching/learning settings, (2) step into the learner role and work through required learning and assessment stations, (3) drive improvements via GitHub issues and pull requests (`https://github.com/enpasos/skillpilot`), (4) recruit learners and teachers to benefit from it, and (5) engage institutional curriculum owners such as ministries or universities.

- **"My Champion roles" on the "Curricula" page:** Accessible anytime via **Connect with GitHub** (GitHub ID shown publicly; expired logins require signing in again, and load errors surface an explicit retry action rather than hiding controls). Each role has its own card with curriculum and scope, learning progress, QA status and its trial.
- **Add a role:** Three visible steps: curriculum (a list with search; the preset is "QA status at least Automated QA", experimental curricula follow one step lower), scope (the entire curriculum or one topic; a scope the account already holds is disabled) and learning record. The learning record is the **SkillPilot ID** of this device, that of an own role (not typed again; the server takes it over) or another one; it is shown publicly only in masked form (first 5 characters + `...`). Before saving, one line names what is taken on. A refusal names its reason (for example: you already hold a role for this scope).
- **Start signal & scope binding:** From **Automated QA** onward (core QA stage **`M5`**, or a course built with units, see @ref{sec:qa-human-trial-ui-acceptance}), existing learning progress (>= 1 completed goal inside the active role's personal curriculum/topic scope) automatically counts as **Human QA in progress** regardless of registration date; with zero progress, **Begin trial** remains available. An explicit trial action binds that scope so later personal selection edits do not silently rewrite it; paused or ended roles never self-reactivate from existing progress.
- **Practical evidence vs. raw mastery:** Imported or manually raised mastery never qualifies for **Human-tested**; pre-existing completions count only when provenance and current content bindings match. **Human-tested** requires **one** Champion's complete practical evidence across the advertised scope, zero known unresolved blocking findings (including non-ledger defects known to the Champion), and explicit final confirmation (`M7` is neither a prerequisite for starting human trials nor proof that one occurred).

### Resignation Flow and Structure of the "Curricula" Page {#sec:qa-champion-page}

**Ending a role:** Each role is ended on its own card (**End role**, then one confirmation in place that names the consequences); the other roles of the account stay. An ended role no longer appears in the public directory; unfinished trials cease to be active while completed practical evidence and its history remain intact and visible. A role whose curriculum or scope no longer exists is marked **Outdated** and offers only ending it. An ended role can be taken on again: the same learning record continues it, another one begins a new role.

The **"Curricula" page** first leads to feedback and then shows how far the subjects have come. It has four sections:

1. **Subjects and courses:** Every subject with a goal book, courses or Champions has a card in the look of the start page. It opens the learning goals, where feedback needs neither a GitHub account nor a Champion role, and leads to the idea comics. It shows the level of each course, its building blocks on M9, the trial status and, on a click, the active Champions (and ended roles with a confirmed trial) with public GitHub ID, learning progress, trial scope and masked SkillPilot ID. A standalone course also opens its evidence and its description here.
2. **Stairs of the levels:** Each level from M0 to M9 names the question it answers, and every subject stands on its level. Below, folded, are all other curricula with status and description.
3. **Idea of the Curriculum Champions:** Four-panel *Nano Banana Pro* cartoon with four short explanations.
4. **My Champion roles:** sign-in via **"Connect with GitHub"**, the account's roles with their trials, **Add a role** and **End role**.
