# Acceptance · Moden zählen

| | |
|---|---|
| Block | Moden zählen (`f9aac827-7b23-50bb-be41-b9979eba760b`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:ebb81fa502cdce2244f3de270411cf8eb8075cc2b0f51b5113c83a40183517ae` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `counting-modes-path.md` `sha256:103223811bd0d19d7b1d1fddc0a2e4397aed28f56aff0814a64ecb608303047e`, `counting-modes-level.md` `sha256:0f22e799e665f00df5af65207d7ba79ff50b3b6a1ca4687ec50e9c6a3ed34701`, `counting-modes-chat-manual.json` `sha256:33c2bafc7216719984066c675370d54034a68ab46eb168a92b50f414da7e495c`, `counting-modes-chat-autopilot.json` `sha256:819451de165d2d430142ddfe66022822125e1034c3cd190fe458dab3b83054e6` |

The reader’s answer follows unedited.

# Independent review: "Counting modes", block 7

I found nothing that blocks M9. I rechecked the arithmetic of the lesson examples, the model solution and the chat calculations by hand.

## 1. One idea

Yes. The block follows one line: a pattern is a lattice point, a band is a shell of points, and a shell per volume and bandwidth is g(f). Each step uses only secured goals, school mathematics or what the block has already taught.

The weakest link to independent use is task 3a. Unequal edges are never rehearsed, but one cosine equation per edge and one unit cube per point are enough to get there.

## 2. Both editions

Both are correct and equivalent. Call 3 lists no divergence, and my spot checks of goals, task and scoring agree.

## 3. Closing task

The points add to 12. All three ceilings of 9.75 are true and attainable, and all are below the pass mark of 10.

**`three-numbers`** (`pattern-frequency`, `projection`, `same-frequency`)

| Script | Step scores | Total |
|---|---|---|
| Core omitted: λ = 2L/(3+2+1), or correct λ and f as bare values; correct angle argument; 12 modes from swapping the numbers by cube symmetry; everything else right | 0 + 0.5 + 0.75 | **9.75** |
| Different method: wave-vector components k_i = πm_i/L | full | 12 |
| Slip: r² = 13, giving λ ≈ 1.11 µm and f ≈ 270 THz, carried through | `pattern-frequency` 1.75 | 11.5 |

A bare √14, or any other way of combining the three numbers, earns nothing.

**`shell`** (`shell-count`, `missing-factors`)

| Script | Step scores | Total |
|---|---|---|
| Core omitted: 2a by g·V·Δf or as a bare number; 2b and everything else right | 0 + 1.25 | **9.75** |
| Different method: difference of two spheres, with reasons | full | 12 |
| Slip: 2L taken as 2000 µm, giving about 2.6·10⁵ modes | `shell-count` 1.75 | 11.5 |

The factors justified in 3a do not rescue 2a, because no shell near r = 2010 is counted there. The task expressly requires the half-wave lattice and excludes the finished density formula.

**`density`** (`box-density`, `same-density`, `one-mode-box`, `trust`)

| Script | Step scores | Total |
|---|---|---|
| Core omitted: "shape does not matter" or "two cubes", so 8πf²/c³; 3b and everything else right | 0 + at most 0.5 + 1 + 1.25 | **at most 9.75** |
| Different method: ellipsoid octant up to f, then differentiated | full | 12 |
| Slip: V written as 4L³, giving 4πf²/c³, compared with the cube accordingly | `box-density` 1.75 | 11.5 |

**What the performance names claim.** Each name says more than its ceiling enforces: "justify λ and f", "justify every factor", "apply it and know its limits". The numbers themselves are honest, and the declared partial points show which parts lie outside the core. What each goal statement requires is still enforced, apart from the explicit explanation of size independence. That explanation is only implicit in L cancelling in 3a. I record these as wording errors, not as failures of M9.

## 4. Level

The level is comparable, with no skill clearly below. I rely on the level reading for the exam side, since I could not open the exams. Its closest comparators are 2004 Exam 4, 1(b), 2013 Final, 3 and 4, and 2003 Exam 4, 2. From the task side, its judgement is plausible: 2b, 3a and 3b carry real transfer and judgement, while 1a and 2a are close to the worked examples.

## 5. Chat path

Both modes are complete, and I found no failed phase.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | Turn 0: the one offered goal is activated on a plain request to continue | Turn 0: the backend chooses |
| Instruction | Turns 1–6, 9–10: the learner's results are correct, and mastery is saved only after their own work | Turns 1–7, 10: the same, including the tiny-cube count of 12 modes |
| Pause and resumption | Turns 7–8: the new session resumes at goal 3 | Turns 8–9: the same goal stays active |
| Assessment | Turns 11–12: the full task matches part A, with no help or verdict before hand-in | Turns 12–13: the same |
| Feedback | My score is 11.5, as the coach's: only f in 1a is wrong | My score is 12, as the coach's |
| Next step | Turns 13–14: the learner chooses the area | Turns 14–15: the learner chooses the area, the backend the goal |

Both submissions used the ellipsoid route, which differs from the model solution, and both received full credit for it. The planned slip had nothing depending on it, so the chats did not test follow-through.

**Recorded findings.** The manual run has none. The AutoPilot run has one, mathematics written in Unicode instead of TeX. The meaning stays intact, and I accept the decision to tolerate it.

## 6. Fix items

No reading contains a blocking or fix item, and the English comparison lists no divergence. These are the listed items:

| Listed item | Status |
|---|---|
| Path: "pattern" versus "mode" | Declined; accepted. Goal 2 opens with two modes per point. The general grading principle offered as the reason does not address this, but the reader's own ground does. |
| Path: missing polarisation factor in `box-density` | Declined; accepted. A factor absent altogether is not an arithmetic slip, so the required count is not done. A factor stated and then lost in the calculation is a slip. |
| Path: interpreting a wrong result in `same-density` | Declined; accepted. "Own values count" decides it. |
| Level: the same point on `same-density` | Declined; accepted on the same ground, though not on the level reader's claim that only failing scripts are affected. |

## Remarks

- **note** · Describe standing light waves in a cube by three half-wave numbers · Prior knowledge calls an independent pattern a mode, while this block's "pattern" carries two modes; the next goal resolves this before any counting of modes.
- **note** · Describe standing light waves in a cube by three half-wave numbers · That the half-wave count of one traveling component equals that of the whole standing pattern is asserted rather than argued.
- **note** · Count the modes of a narrow band with a spherical shell · There is no worked example of counting single points; only the AutoPilot chat practised it before the closing task.
- **note** · Derive and interpret the density of modes $g(f)=8\pi f^2/c^3$ · "Every large oven" is stated without repeating that the band must contain many modes.
- **note** · task item 3a · The transfer to unequal edges is unrehearsed, so this is the step where a real learner is most likely to stall.
- **note** · task item 3a · The learner knows the target density from the lesson, so only the lattice count shows the ability.
- **note** · task item 3a · No item asks explicitly why the density does not depend on the oven's size; the evidence is L cancelling in the box derivation and, optionally, the comparison.
- **note** · task item 2 · The wording of 2a ("half-wave numbers") and of 2b (a shell with two polarisations) gives each part hints for the other, which lowers the demand somewhat without changing any ceiling.
- **note** · box-density · The step does not spell out how a polarisation factor missing only in 3a is scored; I read a factor absent altogether as no points (9.75) and one lost in the calculation as a slip (11.5).
- **note** · same-density · With a wrong own result the fitting interpretation differs from the one named as correct; this can matter near the pass mark after a slip in `box-density`, and the rule that own values count should decide it.
- **note** · one-mode-box · "Correctly between 4.7 and 4.8 µm" can seem to conflict with follow-through from a wrong own density; the general follow-through rule should prevail.
- **note** · general · The name of `three-numbers` says λ and f are justified, but no derivation of r = 2L/λ is required and a script without the angle reason scores 11.5.
- **note** · general · The name of `shell` says every factor is justified, but a script lacking one reason scores 11.75.
- **note** · general · The name of `density` includes applying and knowing the limit, but a script without the limit judgement scores 10.75 and one without the edge-length calculation 11.
- **note** · general · I could not check the exams themselves, so the level judgement rests on the independent level reading of this exact content.
- **note** · instruction (AutoPilot off) · The coach's task for the third goal did not ask why size drops out; the learner volunteered only a short reason before mastery was saved.
- **note** · instruction (AutoPilot on) · In turn 1 the coach praised a check with the pattern (m,0,0) without saying that no such light mode exists; the two-zeros rule taught in turn 5 corrects this.
- **note** · instruction (AutoPilot on) · In turn 10 the coach explained "large" only as r ≫ 1 and left out that the band must hold many modes.
- **note** · instruction (AutoPilot on) · The recorded finding stands: several turns write mathematics in Unicode or plain text instead of TeX, without loss of meaning.
- **note** · assessment (AutoPilot off) · The planned slip had no consequential errors, so fair follow-through grading was not exercised in chat.

Verdict: approved
