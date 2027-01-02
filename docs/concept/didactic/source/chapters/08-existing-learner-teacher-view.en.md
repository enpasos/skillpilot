## Existing-Learner Teacher View by SkillPilot ID {#sec:existing-learner-teacher-view}

:::note{title="Status and Credential Boundary"}
In the SkillPilot web application, teachers can accompany somebody who already has a SkillPilot ID and create a course for this in their own browser (`VITE_EXISTING_LEARNER_LINKING_ENABLED`, disabled in package builds). **The permanent SkillPilot ID grants full access to the learner’s state.** The teacher interface limits itself to reading that state apart from an explicitly confirmed plan transfer. The ID itself also permits writes.
:::

### Product invariants {#sec:existing-learner-invariants}

- **Sole learner ownership:** Personal Curriculum Level 2, focus, planned goals, mastery, and all other learner state remain owned exclusively by the learner. The teacher's browser stores only the local course name, local learner alias, permanent SkillPilot ID, and a sanitized Level-2 snapshot (`selected`, `filterId`, `durationModel`, `stage`).
- **Separate subject views:** Mathematics, Physics, and other selected subjects act as switchable local views of the same record, each bound to its own skill landscape and cached scope filter.
- **Plan transfer.** Explicit confirmation transfers the plan title, sections and validated goal IDs. The copy omits course membership, aliases, teaching coverage, learner outcomes, the local baseline and history. Later draft changes do not synchronise automatically.
- **Immutable planning baseline vs. live progress:** When first scheduling a scope, a dedicated `no-store` read captures all learner-facing atomic Level-2 targets and their open subset independently of Level-3 focus (storing only goal IDs, counts, and timestamp — no SkillPilot ID or numeric per-goal mastery, and omitted from plan exports). Live progress is read separately from the backend's current personal target set and stored outcomes (matching Cockpit/tree counts, including in-scope orientation completions without claiming subject mastery, and surfacing missing/stale reads as unavailable rather than zero).
- **Retirement of manual teaching coverage:** Manual teaching coverage and completeness attestations are retired as a progress workflow (no second `Unterrichts-IST`; legacy browser-local records stay intact without producing mastery).
- **Zero backend relationship records:** No teacher, course, invitation, or membership record is persisted server-side; deleting a local course removes only that browser entry while the permanent SkillPilot ID stays valid elsewhere. Password-encrypted course files carry the permanent ID and must be handled as bearer-secret containers; former server-linked supervision cards are never migrated.

### Local setup, refresh, and plan-handoff flow {#sec:existing-learner-setup}

1. Under **New course → Somebody already has a SkillPilot ID?**, the teacher enters the permanent SkillPilot ID, the name for the own view, and the course name.
2. The browser fetches `GET /api/ui/learners/{skillpilotId}` (`cache: no-store`), verifies the exact ID and a readable `personalCurriculum` with at least one selected subject, and creates a local `ClassSession`.
3. Opening the course and returning to the page read profile and mastery again via ordinary learner routes; scheduling additionally reads `GET /api/ui/learners/{skillpilotId}/planning-scope` (`cache: no-store`) to obtain the complete Level-2 target set independently of Level-3 focus (read-only; numeric storage threshold is a compatibility detail, not a grading scale). Changing the names replaces the cached snapshot only after a successful refresh.
4. When a plan is made available in the Cockpit, the server checks the goals and section focus. Newly added goals must still be open. Existing goals can stay in the plan for continuity. Where dates overlap, the earlier date counts. Before replacing a plan, the server checks its revision to guard against losing intervening changes.

After confirmation, **“Activate for …”** applies the selected subject plans and turns on plan-guided learning. Activation awards no credit. As described in @ref{sec:autopilot-mode}, with AutoPilot off the learner chooses in chat. With AutoPilot on the backend can start an eligible goal that is due. Once the period target is met, further study is up to the learner.

### Read boundary, encryption, and legacy retirement {#sec:existing-learner-security}

- **Frontend projection vs. bearer authority:** Requests hit standard learner endpoints (including the global mastery map); switching subjects clears navigation state and never cross-renders Mathematics state in Physics or vice versa, while enforceable read-only isolation in future features would require a distinct scoped credential. The teacher device and unlocked browser profile sit inside the trust boundary.
- **Browser storage and AES-256-GCM exports:** Courses sit unencrypted in the local browser profile; downloaded course files are encrypted client-side via PBKDF2-SHA-256 + AES-256-GCM using a teacher-chosen passphrase never sent to SkillPilot (protecting exported files at rest only; legacy plaintext files load only as flagged migration input, and former server-linked files are rejected).
- **Removal of server-linked supervision cards:** On first Trainer load, the browser purges entries marked `linked-supervision`, `linkedSupervision`, or `teacher-membership` along with their local credentials and course-plan keys, while a forward-only database migration drops legacy workspace, course, and membership tables. Learner sessions, MCP/OAuth tools, provider launch flows, and submitted MCP Apps UI artifacts remain untouched.
