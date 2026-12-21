# Acceptance · Lösbarkeit und der Nullraum

| | |
|---|---|
| Block | Lösbarkeit und der Nullraum (`3f9769b8-a382-5d4b-a7ff-19ac4915adf0`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:045f5b4f542a8db41bf7e59aa2a3c4ec3ee127f3c77955fa5b99f6f7b93e0ba6` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u4-nullspace-path-2026-12-21.md` `sha256:4b17e4447bccc0c0fdde2c4c7d9a840325de06a3bbc5a1c1a192f35561ec9fcb`, `u4-nullspace-level-2026-12-21.md` `sha256:a00d227d6a78be6f3cacc727f11a7fe133644dd36cc110e063614a2118e994d6`, `u4-nullspace-chat-manual.json` `sha256:bc9557acbca30abcfd997c9db0fe36556a7cfc9f7673453595487101e0f4379c`, `u4-nullspace-chat-autopilot.json` `sha256:d9151e8c7af6fd9b63b4dd1671d7f3b2fce0d24ef5c514e476e184d0fbd27e17` |

The reader’s answers follow unedited.

## Answer

# Review of block "Lösbarkeit und der Nullraum" (u4-nullspace) against M9

I recomputed every number in the German and English parts A and B and found no mathematical error. That covers the condition b₃ = b₁ − b₂ and its weights, t = 1 with x = (7/5, −1/5), the kernel and solution families, C(B), D and d, and the step total of 12 with the 3.75 shared cap. All evidence is bound to contentSha256 045f…, which matches the path reading, the criterion-2 numbers and both chat records.

## 1. One idea
The block teaches one idea: which b are reachable, and which x are sent to zero. The path runs from the big question through goal 1 (b ∈ C(A) with an explicit condition), to goal 2 (N(A) ⊂ ℝⁿ as the dual question, the closure proof, and a matrix built from a prescribed kernel), to the closing task. It is coherent.

Three transfers go beyond the worked examples:
- **Elimination on a 3×4 matrix.** The closing task needs two free variables and a zero row; goal 2 shows only one free variable.
- **Complete solution for b ≠ 0.** The closing task needs it; goal 2 gives only two sample solutions.
- **Reverse construction in ℝ³.** Goal 2 builds a kernel only for a line in ℝ², by repeating a row. The task asks for a plane with an offset: derive the equation from two directions, let the first column fix the multiples, and prove both inclusions.

All three are reachable with secured knowledge. The reverse construction works as follows:
1. Solve r·(1,2,1) = 0 and r·(−2,1,1) = 0 by goal-2 elimination.
2. Use rows that are multiples of r, as in the (2,3), (4,6) example.
3. Compute d = D·(1,1,1), which is the row-picture skill.

None of this is taught as such, however. In both chat runs the learner reached D with the cross product and the rank/dimension formula, so no run shows the secured route (see remarks).

## 2. Both editions
I compared goal texts, worked numbers, comics, images, the prior-knowledge texts, the task, every scoring step, the shared cap, the performances and the cards. I found no divergence, which agrees with call 3. The "either direction unjustified" wording in `solvable-every` (English) is equivalent to the German "nur eine Richtung / keine Richtung". Divergences to resolve: none.

## 3. Closing task: counterexamples per performance
Everything outside the omitted performance is worth 9.0 of 12.

**`solvability-condition` (`solvable-every`).**
- *Counterexample.* The script states b₃ = b₁ − b₂ (0.25) and proves necessity from row 3 = row 1 − row 2 (0.25). It gives (0,0,1) as unreachable (0.25).
  - It derives weights only along the slice (4,t,·), which earns `solvable-weights` and `solvable-parameter` (0.5 each). That slice is no general proof, so the cap of 0.75 applies.
  - Total 0.75 + 9.0 = 9.75, equal to the declared ceiling and below 10.
- *Bypass check.* The cheap route "both columns satisfy the relation and are not collinear, hence they span the plane" is a valid proof from secured knowledge, so it is not an omission. It earns 3 points (total 12).
- *Slip.* A sign slip in x₁ costs at most 0.5 in `solvable-every`. The rubric then follows the learner's own weights and t in `solvable-weights` and `solvable-parameter`. The 0.25 for the representation is withheld only if a visible contradiction is overlooked. Result about 11.25 to 11.5.

**`nullspace-subspace-proof` (`nullspace-proof`).**
- *Counterexample.* The script gives M0 = 0 (0.25). It adds the p − 2q argument for A, a span-form argument for B alone, and per-matrix calculations. All of these score zero here by the explicit rule.
  - Total 0.25 + 9.0 = 9.25. With closure under one operation it is 0.5 + 9.0 = 9.5, which is the declared ceiling.
- *Alternative.* The two-fact route (each homogeneous row equation gives a subspace, and N(M) is the intersection) earns the full 3. Both facts are secured by the prior goals, so this is a legitimate proof.
- *Slip.* A label slip such as N(M) ⊂ ℝᵐ costs at most 0.5, giving at least 11.5.

**`whole-nullspace` (`nullspace-line`).**
- *Counterexample.* The script gives the bare kernel and bare solution set, verified only by vector probes. It adds both ambient spaces (0.25), the plane b₁ + b₃ = 3b₂ (0.25) and one elimination step (0.25).
  - The remaining 2.25 are not earned. Total 0.75 + 9.0 = 9.75.
  - The shared cap is not triggered: 0.75 + 0.25 + 0.5 = 1.5.
- *Alternatives.* Other parameters, the rescaled direction (−4,−5,0,3), substitution, a shifted kernel, and the column-relation route (solving a₃ and a₄ in terms of a₁, a₂, then using independence) are all valid. The rubric does not say how the last route is scored, which leaves a risk.
- *Slip.* A sign slip in the kernel vector costs 0.5 in `nullspace-line`. If the learner then claims a ✓ on the vector check, `nullspace-vector` loses a further 0.25. The solution formula for (5,1,−2) follows correctly. Result 11.25 to 11.5.

**Reverse construction (not registered).**
- Omitting D and d, or one inclusion, leaves the three trio steps capped at 1.5. The total is 4.75 + 0.25 + 3 + 0.25 + 1.5 = 9.75, which is below 10. The numbers hold.
- One wrong entry of D with a sound method does not trigger the cap, because of the explicit exemption. That costs 0.25 to 0.5.

The three declared ceilings (9.75, 9.5, 9.75) include partial work on the named performance itself. A literal full omission gives 9.5, 9.25 and 9.5. This is an overstatement in the safe direction and changes no outcome.

## 4. Level
I take the level reading as evidence only. I did not consult the exams, and it names exams "Quiz 1/2/3/Final" where the link is "Exam 1". Only Exam 1, Problem 4 is firmly bound, and it matches goal 1.

The stated judgement is "comparable", with the solvability condition and the reverse construction above exam level. The workload is estimated at 42 to 71 minutes with no time limit. I accept "comparable or above".

## 5. Chat path
**Manual mode.**
- *Entry.* The coach offers two goals and the learner chooses.
- *Instruction.* Goal 1 and goal 2 are taught and checked on the learner's own work, with no early verdict. Mastery is saved by the coach after learner work.
- *Pause and resumption.* The state is kept at the pause (goal 1 mastered, goal 2 not). The coach resumes in a new session at the right goal, with the due card handled first.
- *Assessment.* The task is presented without hints and the learner hands in once.
- *Planned slip.* The learner gave b = (4,3,3) for x = (1,1) and corrected it afterwards.
- *My score is 11.75, matching the coach.* Task 1 earns 4.5: `solvable-construct` loses 0.25 to the slip, and everything else is full. Task 2 earns 7.25. The third-column step keeps its 0.25 because the combination b = a₁ + a₂ is stated correctly and the slip is not carried further. The cap is not triggered.
- *Recorded state.* The backend receipt reads 11.75 of 12, and the next-step state is consistent.
- *Recorded finding.* Unicode math (⊆, ≤, ≥) appears outside TeX in turns 12 and 13. This is cosmetic, not a phase failure.

**AutoPilot mode.**
- *Backend choice.* The backend chose goal 1, goal 2 and the closing task.
- *Learner steps.* The learner paused and resumed at goal 2.
- *Assessment.* The hand-in was clean. My score is 12 of 12. The justification of C(B) as a plane leans on "two pivot columns, hence dimension 2", which is soft but costs at most 0.25.
- *Gaps in evidence.* The run has no planned slip, so slip handling is evidenced only in manual mode. The entry carries a visible "Kein Lernplan eingerichtet" line even though a goal was backend-chosen. The next area was chosen by the learner.

**Both runs.**
- The coaches credit rank/dimension arguments for the ⊆ direction and the structure of D. The coach in the manual run also names the "Dimensionsformel". Those are later goals.
- The two runs used different backend builds and course hashes. The block hash is the same.

All conversation checks passed, and I see no phase failure.

## 6. Fix items and decisions
There are no items labelled blocking or fix. The follow-up statement gives no reason for declining any listed item, so each listed item below is "neither resolved nor declined". On the merits, none of the following keeps the block from M9:
- **Ceilings include partial work.** Not resolved. Safe overstatement, no outcome changes.
- **Reverse construction missing from the registry.** Not resolved. I verified it gives 9.75.
- **Listed: nullspace-line, reversibility versus shift.** The task text demands the justification ("Begründe jeweils …"), so a careful grader reaches the intended result.
- **Listed: nullspace-line, column-relation route.** It counts as elimination; the rubric should say so.
- **Listed: shared cap with a wrong D entry.** The small-slip exemption settles it.
- **Listed: nullspace-proof closing sentence.** Only 0.5 is at stake.
- **Listed: "an den ursprünglichen Spalten".** The wording is harmless; the equivalent routes score the same.
- **Reader notes.** Reverse transfer, converse of the appended column, and non-square elimination are all reachable. Workload, the point cliff, low novelty of the proof, and the exam-evidence coverage are design remarks.
- **English comparison.** No divergences.

## Remarks
- **note** · general · The declared ceilings 9.75, 9.5 and 9.75 count partial work of the performance itself, whereas a full omission gives 9.5, 9.25 and 9.5. The overstatement is in the safe direction, and all values stay below the pass mark 10.
- **note** · general (indispensable list) · The reverse construction is pass-critical by the task text and the shared cap, but it is missing from the registry of performances. I verified that its omission gives at most 9.75.
- **note** · task item 2, reverse construction (D, d) · The goals teach only a line in ℝ² (repeated row). Deriving a plane equation from two directions, the offset and the two-way set equality is a transfer. It is reachable via goal-2 elimination, but both chat learners used the cross product or rank–nullity, so no run shows the secured route.
- **note** · nullspace-construct / nullspace-line · The rubric is silent on rank and dimension arguments (later goals). Both coaches credited them, and one coach called it the "Dimensionsformel". The rubric should state whether they are accepted.
- **note** · nullspace-line · The column-relation route to N(B) is correct, but the "no elimination" cap could swing the score between 3 and 0.5, which is pass versus fail. The rubric should say that it counts as elimination.
- **note** · nullspace-line · It is unclear whether a calculation with free variables but no explicit sentence on reversibility and completeness earns the 2.25. The task does demand that justification.
- **note** · nullspace-construct (shared cap) · The wording "falsch" versus the small-slip exemption is resolvable by the exemption, but a grader could read it as 9.75.
- **note** · nullspace-proof · The rubric does not say whether an explicit concluding sentence "also Unterraum" is required for the 0.5.
- **note** · solvable-column · The converse (a column outside C(A) enlarges the set) is required but never stated in the goal text. It follows in one line from the taught equivalence.
- **note** · goal "Den Nullraum einer Matrix bestimmen …" / task item 2 · Elimination on a 3×4 matrix with a zero row and two free variables, and the complete solution for b ≠ 0, are not demonstrated. "Stufenform" and the complete solution belong to later goals. The method is stated generally in the goal text.
- **note** · task item 2, "an den ursprünglichen Spalten" · A row-by-row check Bv = 0 is also valid, and the rubric treats the routes equivalently. Under the strict wording a grader might demand the column combination.
- **note** · general · Workload is 42 to 71 minutes with no limit. The point structure is a cliff: a single missing inclusion in the reverse task or one missing completeness justification caps the total at 9.75 and fails the task.
- **note** · nullspace-proof · It is worth 3 of 12 points and is taught almost verbatim, so its novelty is low.
- **note** · general · The level reading names exams "Quiz 1/2/3" where the link says "Exam 1". Only the Exam 1, Problem 4 match is firm, and I could not verify the other mappings.
- **note** · chat phase feedback (manual) · The recorded finding stands: Unicode ⊆, ≤, ≥ outside TeX in turns 12 and 13.
- **note** · chat AutoPilot · The run has no planned slip, so follow-on grading is evidenced only in the manual run.
- **note** · chat AutoPilot, entry · The first visible line "Kein Lernplan eingerichtet" sits oddly next to a backend-chosen goal. The next area is then chosen by the learner.
- **note** · general · The two chat runs used different backend builds and course hashes, while the block hash is identical.

Verdict: approved

