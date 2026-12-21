# Acceptance · Zeilenbild, Spaltenbild und Matrixform

| | |
|---|---|
| Block | Zeilenbild, Spaltenbild und Matrixform (`7306eed2-7efa-5f27-a91f-af2443aa26ca`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:774c01d07d90e83b081a3872105fd8867e40423ec55520d36146352ac7b09eb7` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u1-path-2026-12-21.md` `sha256:6be678fc956a45745c0d4e73e34b82da185829db3a4d92ef0f70a14a5adf7522`, `u1-level-2026-12-21.md` `sha256:2a3361400f0a1073de4d97c3365c10f9d58eed22d6bc5533c642b6d7c63b6ec3`, `u1-chat-manual.json` `sha256:2d0af7b2b75cc2296cd57a42f78fdad216d12d1c83b8f33c67840da6264a8d5b`, `u1-chat-autopilot.json` `sha256:a53e546f05f98cef532fac4cdb8926ae65f70cb5c407acd9e4931aa16f516184` |

The reader’s answers follow unedited.

## Answer

# Review of block u1 "Zeilenbild, Spaltenbild und Matrixform" (M9)

## Evidence binding
The content, prior-knowledge, rubric and task hashes agree across the block binding, the criterion-2 report, the path and level readings, and both chat records. The receipts' fingerprint, rubricRevision and taskRevision match the block's material. All evidence was made on the current content.

## 1. One idea
The block is coherent. It runs from rows and lines, to the fixed matrix slots, to the column weights (with the axes of the two pictures stated), to Av by the two rules. The closing task uses all four goals in one device.

The goal texts do not model four things the closing task needs:
- the inverse determination of A from measurements;
- the uniqueness argument;
- the algebraic exclusion argument for t (solving with a free parameter);
- the 3-D case with dependent columns.

The comic supplies only the collinear-columns case in the plane. I judge the algebra to be baseline school mathematics and the transfer bridgeable.

## 2. Both editions
I spot-checked every goal, comic, image, task item, scoring step, cap example, performance and card in German and English. Call 3 lists no divergence, and I found none. Data, formulas, points, caps and worked totals (12, 12.75, 15.5, 2.75) are identical. The wording of the 0.75 rule in `product-method-check` is equally clear in both. Nothing is open.

## 3. Closing task
The step sums are 4+4+4+4=16. I re-solved the model solution and found no error: A, the system, the third row equal to row 1 plus 2·row 2, t=4, the weights (2,−2,1) and (3,−1,0), and Av=(4,1,6). Each ceiling is 12 + 0.75 = 12.75, below 13. I could not construct a script that exceeds a declared ceiling while omitting a named performance.

**row-picture** (`row-planar-construction`, `row-planar-check`, `row-space-objects`, `row-space-common-point`)
- Omission script: x+y=2, named planes, three plane probes and the plane verdict, but no line substitution.
  - Raw score: 0.5+0+0.25+1.75=2.5.
  - The cap applies because evidence 1 is missing. In step order that gives 0.5+0+0.25=0.75, so 12.75.
  - Omitting the plane probes instead gives 0.5+1.5=2.0, capped to 0.75, so 12.75 again.
- Alternative: x=3 or 2x+y=5 scores the full 4.
- Slip: if probe 3 is wrong (as in the manual chat) and the negative verdict follows consistently, probe 3 loses 0.25. The follow-on rule then keeps the verdict, so 15.75.

**matrix-form** (`matrix-coefficients`, `matrix-row-order`, `matrix-unknown-vector`, `matrix-right-hand-side`)
- Omission script: a bare correct A with all three measurements checked and no exclusion of other matrices, plus x, b and the product equation.
  - Score: 0+0.25+0.25+0.25=0.75, so 12.75.
- Derived A with x and b but no product equation: 0.25+0+0.25+0.25=0.75, so 12.75.
- Alternative: row-by-row derivation scores 4.
- Slip: c₃=(2,2,4) costs `matrix-coefficients` 0.5 and nothing else, so 15.5.

**column-picture** (`column-vectors`, `column-weights`, `column-target`, `column-interpretation`)
- Omission script: hit 3c₁−c₂ with assigned summands, bare t=4, correct axes, and a bare "reachable iff solvable".
  - Raw score: 0.5+0.5+0.5+0+1.0=2.5.
  - Cap case 2 gives 0.5+0.25=0.75, so 12.75.
- Without the concrete hit, case 1 zeroes the group and the total is 12.
- Alternative: the dependence route with weights (3,−1,0) scores 4.
- Slip: writing the hit as (6,−1,3) loses 0.5 in `column-target` and triggers no limit, so 15.5.
- Transfer: the identity Ax=Σxᵢcᵢ stated in item 2 carries both directions (1.0) with one referring sentence.

**product-by-rows** and **product-by-columns** (`product-row-setup`, `product-column-setup`, `product-row-values`, `product-column-values`, `product-method-check`)
- Omit the row dot products (bare vector (4,1,6), full column path, explanation at entry 3):
  - Raw: 0.25+0.25+0+0.5+0.
  - The cap gives the complete path first, 0.25+0.5=0.75, so 12.75.
- Omit the column sum: the mirror image, also 12.75.
- Alternative: the explanation at any entry scores the full 4.
- Slip: row 1 computed as 5 loses 0.5 in `product-row-values`. The check keeps 1.25 if no agreement is claimed, giving 15.5. If agreement is claimed despite the difference, the check drops to 0.75, giving 15.0.

Other correct methods get full credit and small slips cost little. Two points of design:
- A slip such as c₃=(2,2,4) makes every t reachable, and the rubric gives full credit for proving "all t". That is defensible, since the same substitution yields 4−2z instead of 4. It does mean such a script never exercises the exclusion argument.
- A script that never constructs the second line (item 1) still scores 14.5. The given-line substitution satisfies evidence 1, and construction is not a named performance.

I did not find these to be errors in the criterion-2 numbers, and the numbers hold.

## 4. Level
The level reading finds the task comparable to the published exams, with direct items for matrix form and column picture (Quiz 1 Problem 4 and Final Problem 3), and step-use benchmarks only for row picture and Av. The task covers one lecture's content in about 25–42 minutes, with 3-D data and a rank-deficient matrix. I accept "comparable or above". The benchmark for two skills is inferred, not evidenced.

## 5. Chat path

**Manual mode**
- Entry: the coach offers two available goals and the learner chooses. No help or verdict is given before the work.
- Instruction: goals 1 and 2 are mastered only after the learner's own correct work (checked: A=[[−1,3,0],[5,0,2],[0,1,1]], b=(4,7,2)). The learner's question about slopes versus points is answered correctly.
- Pause and resumption: a new session offers goals 3 and 4 only, and mastery state is kept (goals 1 and 2 true).
- Goals 3 and 4: both exercises are correct. The Av result is (4,−1,7).
- Assessment: the task is presented without hints and handed in once.
- Feedback and next step: the follow-up on t=4 and the dependence of row 3 is correct. The learner then chooses the area and the goal, and the elimination examples are correct.
- Receipt: 15.5. My independent score is 15.75 (see remarks), within the allowed "at most 0.5" and without effect on passing.

**AutoPilot mode**
- The backend activates goals 1, 2, 3, 4 and the closing task, and the coach continues without asking for a choice.
- It adds a second exercise for goal 2, with a variable order of z, x, y.
- The pause happens with goal 3 active, and the same goal is resumed in a new session.
- The submission earns 16/16. I checked every item.
- After the closing task, the learner chooses the area and the backend chooses the goal. The elimination example (swap required, z=3, y=0, x=1) is correct.

No chat phase failed. Both harness findings (Unicode notation in the manual run, an English working note in the AutoPilot run) are cosmetic and listed below.

## 6. Fix items
No finding carries the label blocking or fix. The five listed (E) items are unchanged by the content, so none is resolved. I accept the declination of each:
- **"frühere Rechnung" in item 3:** the task's condition is explicit, and the rubric demands an explanation, which is fair.
- **`row-planar-check`, different line not part of the verdict:** the loss is at most 0.5–1.0 of 2.
- **`row-planar-check`, repeated slip example:** the rubric states the 1.5 outcome.
- **`matrix-coefficients`, guessed matrix:** every reading gives 0.75 for the group.
- **`product-method-check`, 0.75 reading:** the context clearly places it on the check half, with the explanation keeping its points.

The English comparison has no divergences. The readers' notes stay non-blocking, and each is registered below.

## Remarks
- **note** · row-planar-construction · The second-line construction, the headline of task item 1 and half of goal 1's text, is not protected. A script that substitutes only into the given line and omits any second line still earns 0+0.5+0.25+1.75 plus 12 = 14.5. The named row-picture performance covers checking, not constructing.
- **note** · row-planar-check · Listed (E): the verdict does not require the second line to differ. A multiple of x−3y=6 loses only 0.5–1.0 of item 1. I accept this.
- **note** · row-planar-check · Listed (E): in the rubric's repeated-slip example the check earns the full 1.5 for a confirmation of a false statement. The rubric states this outcome explicitly, so the effect is bounded.
- **note** · Closing task item 3 · Listed (E): the wording "frühere Rechnung" is conditional. The rubric requires the identity to be linked explicitly for direction credit. I accept the task text as sufficient.
- **note** · matrix-coefficients · Listed (E): the rubric does not say whether a guessed, verified matrix without exclusion earns partial credit. The group cap makes every reading give 0.75.
- **note** · product-method-check · Listed (E): "bringt … 0,75 Punkte" for a falsely claimed agreement is ambiguous as to whether it refers to the check half or the whole step. It is readable as the 1.25 half (so the whole step scores 2.0), but the wording should be tightened in a later edition.
- **note** · column-target · A slip such as c₃=(2,2,4) makes all t reachable, and the rubric credits a proof of "all t" with 15.5 total. This is consistent with the proviso, because the substitution effort is similar. It does mean the exclusion argument is never tested for that script.
- **note** · Das Spaltenbild deuten · No goal or chat exercise models the exclusion argument for t, the inverse determination of A, or solving with a free parameter. The only unreachable-target statement is the collinear-columns case in the plane, on the comic page. Both chat learners managed the transfer, but they are strong simulated learners. This is the main residual risk and is bridgeable with school algebra.
- **note** · column-interpretation · Axes (1.0), the second direction (0.5) and the entry-wise explanation in `product-method-check` (1.25) are not indispensable. Omitting one still passes (15.0, 15.5 or 14.75), and a single sentence referring to the identity from item 2 earns both directions.
- **note** · matrix-unknown-vector · Two of the four matrix points (x and b) can be copied from the task, so the group relies on derivation plus the product equation. A script without the product equation fails at 12.75, which is harsh but explicit.
- **note** · Cards · The two cards are correct and cover goals 3 and 4 only. In both modes the card practice was rated "known" by the test program, so retention was not actually walked.
- **note** · assessment (manual) · The coach scored 15.5. Under the follow-on rule (probe 0.25 lost, consistent verdict kept) I get 15.75. The 0.5 deduction is within the "at most 0.5" bound and does not change the pass.
- **note** · Das Spaltenbild deuten · The comic uses the undefined term "Basiswechsel" ("basis change" in English) before any goal introduces it.
- **note** · instruction (manual) · The harness finding that Unicode symbols (≠, ₁ ₂ ₃) were written outside TeX in six turns is cosmetic, and all checks passed.
- **note** · instruction (AutoPilot) · The English fragment "Correct. Mastery evidenced." was visible to the learner at turn 6, in a German session. It came after the learner's work and is harmless in content, but it is a language leak.
- **note** · instruction (both modes) · Mastery was granted on partial evidence for some goal components: the learner did not show the axes of goal 3 in manual mode, and was not asked why the two rules agree in AutoPilot mode. The coach supplied these points and the learners later used them correctly in the closing task.
- **note** · nextStep (AutoPilot) · The closing message duplicates the tool text ("Lernplan … noch nicht eingerichtet: Kein Lernplan eingerichtet"). The flow itself is sound.
- **note** · general · The level benchmark for the row picture and for Av is inferred from step use, and no exam problem is linked in the block binding (`linkedExams` is empty). The overall level judgement "comparable" is reasonable.

Verdict: approved

