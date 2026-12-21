# Acceptance · Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen

| | |
|---|---|
| Block | Symmetrische Matrizen, $Q\Lambda Q^{\mathrm T}$ und Pivotvorzeichen (`b2960393-9679-56e7-8803-3d3056010a51`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:beca2e806b2e6a25dc35426d728b7875bc6650b20c6851af03d38c59a60e4a5f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u12-symmetric-path-2026-12-21.md` `sha256:c62668b6e3684339e6308ad85de7e667486ddf0796939cfbb07f708f54c13841`, `u12-symmetric-level-2026-12-21.md` `sha256:65fc4c1c08ed0edcbf5c0e1cc8cede789716a9284fec43c435fb3ee09875743e`, `u12-symmetric-chat-manual.json` `sha256:73f082a71b1017af087597b761ada64aa667c71341bd82d0f5ebb1f512d75e62`, `u12-symmetric-chat-autopilot.json` `sha256:b0185b34e378f837bd7de41c8e5109a82d69a8ba1e4257601951de488b948f7a` |

The reader’s answers follow unedited.

## Answer

# Review of block u12-symmetric (Symmetrische Matrizen, QΛQᵀ und Pivotvorzeichen) against M9

I recomputed the closing-task numbers, both worked-example sets in part A, the scoring arithmetic and both submissions. I found no mathematical error. All evidence carries the block's contentSha256 and the same task, rubric and fingerprint hashes.

## 1. One idea
The idea is taught coherently. The big question is answered by three properties:
- reality and orthogonality of eigenvectors (goal 1),
- the form QΛQᵀ as a weighted sum of projectors (goal 2),
- pivot signs counting eigenvalue signs (goal 3).

Each goal uses only earlier material. Goal 3's 2×2 proof uses goal 1, and nothing is borrowed from a later goal. The closing task ties the three together in the test-signal item.

Both chats reached independent application. The learner models wrote correct, complete submissions: 14.75 with one planned slip, and 15.

One step is not taught as a rule. It is the claim that B = ½RTRᵀ has the eigenvalues λ/2 with the same multiplicities. A learner can derive it from the eigenvector definition, RᵀR = I and "dimension = multiplicity" (goal 1). It carries 1.0 of the 3.5 points of `piv-between`, so it is not a wall.

## 2. Both editions
I compared the goals, images, prior knowledge, closing task, model solution, scoring, ceilings and cards in both editions, and found no divergence. Matrices, vectors, pivots, point values and caps agree. The only ambiguity I found is the "gemeinsame Begründung" sentence in `piv-between`. It is identical in both editions, so it is a shared issue, not a divergence. Call 3 lists no divergences, so nothing is open.

## 3. Closing task

**Indispensable performances.** For each I built a script that omits the core and supplies everything else, including bare answers and transferable facts.

| Performance (step) | Counterexample script | Score | Ceiling | Pass mark |
|---|---|---|---|---|
| `orthonormal-eigenbasis-proof` (`sym-perp`) | Realness (`sym-real` 0.5), general orthogonality proof, k, third vector, D (0.75), all of items 2 and 3 (10), only a bare "free iff A = aI". `sym-perp` is capped at 0.5. | 11.75 | 11.75 | 12 |
| `projector-decomposition-of-s` (`spec-pieces`) | Eigenvalues and Q, Λ (`spec-factor` 0.25), derivation (0.25), symbolic weighted inverse (`spec-inverse` 0.25), `spec-build` (0.5), no concrete P₁, P₂ for S. `spec-pieces` is capped at 0.5. | 11.75 | 11.75 | 12 |
| `eigenvalues-between-from-pivots` (`piv-between`) | Pivots 1, −3, 5 (`piv-count`) and −1, 3, −3 (`piv-shift`), plus `piv-backward` and `piv-counter`, no interval comparison or application. `piv-between` is capped at 0.25. | 11.75 | 11.75 | 12 |

All three ceilings are exact for the stated steps and below the pass mark. The performance titles are wider than their steps (see the remarks), but the ceilings stay valid upper bounds.

**Bypasses.**
- A script that factors the cubic or the characteristic polynomial of T gets no pivot credit. The cap on `piv-between` bites, and the total is about 11.0.
- S⁻¹ by Cayley–Hamilton, elimination or the 2×2 formula is expressly excluded by "aus denselben P₁ und P₂". It costs only `spec-inverse` (0.25).

**Other correct methods earn full credit:**
- discriminant instead of completing the square;
- cross product or nullspace for the third eigenvector;
- P₁ = (S−I)/29 and P₂ = (30I−S)/29 with the directions read off afterwards;
- leading-minor quotients for the pivots;
- "two bases without common direction ⇒ scalar" as the necessity proof.

**Small slips cost little:**
- Unnormalised ½ instead of 1/√2 in the 45° basis costs 0.5 in `sym-perp`, total 14.5.
- A wrong sign of the third pivot of T−2I costs `piv-shift` 0.25 and possibly the 0.5 for the maximum, total 14.25–14.75. The follow-on rule credits the consistent work.
- A wrong entry of M costs part of `spec-build`. The chat graded 0.25 of 0.5, which is correct under the 0.5 cap.

**Criterion-2 numbers.** They hold: the steps sum to 15, the goals carry 5.0 each, and each ceiling is 15 − 3.75 + 0.5 or 15 − 3.5 + 0.25, i.e. 11.75.

## 4. Level
The level reader's verdict is "comparable". The computation is routine and close to the taught examples, and the proofs exceed what the exams ask. The workload is heavy at about 88–135 minutes, but the task has no time limit. No MIT item tests pivot counting directly, so the benchmark for goal 3 is inferred. That is acceptable for "comparable or above". The pass mark of 12 is reachable at 13.25 without the construction and counterexample parts.

## 5. Chat path
I recomputed both grades independently:
- Manual run: 14.75, with the planned slip in M = [[−19,5],[5,5]] costing 0.25 of `spec-build`. The coach and the backend receipt agree.
- AutoPilot run: 15, which I also confirmed.

I found no early verdicts, no help during the closing task, no lost state and no wrong scoring in either mode. Phases checked:
- **Entry:** both modes start at goal 1.
- **Instruction:** each mastery verdict followed learner work.
- **Pause and resumption:** the pause state matches the backend record. The manual run resumed at goal 3, and AutoPilot resumed at the retained active goal 3.
- **Assessment:** a single hand-in, a single evaluation read, and a graded table that matches the rubric.
- **Next step:** manual run: learner chose, coach set the focus. AutoPilot: learner chose the area, backend chose the goal.

The harness recorded no findings or failures. The caveats are in the remarks.

## 6. Fix items
No blocking or fix item exists in the readings, and no divergence is open. The listed items are left unchanged. None of them keeps the block from M9:
- **Titles wider than steps:** the ceilings are exact for the named steps, and every wider reading stays below 12. I accept this.
- **`spec-pieces` has no internal split:** the cap triggers are explicit, so a careful grader reaches the same result. I accept this.
- **`sym-perp` does not say the orthogonality proof must be general:** the task text and model solution fix the general case. I accept this.
- **Counting with multiplicity:** the taught rule and the n-pivots-for-n-eigenvalues convention fix it, and T's eigenvalues are simple. The AutoPilot learner's follow-up question confirms the point is real. The coach answered it correctly, and the effect is at most 0.5. I accept this.
- **"Gemeinsame Begründung" in `piv-between`:** the effect is at most 0.25 under either reading. I accept this.
- **Reader notes:**
  - joint caps erasing sub-credits;
  - untaught rubric vocabulary;
  - the untaught modelling transfer;
  - card 1 omitting where Aᵀ = A enters;
  - the workload;
  - the missing exam analogue for goal 3;
  - the distribution of points.

  These are observations, not defects.

## Remarks
- **note** · Indispensable performances (general) · The performance titles are wider than their carrying steps. The declared 11.75 is exact for `sym-perp`, `spec-pieces` and `piv-between`; reading the wider titles gives lower ceilings (about 11.0–11.25), still below 12.
- **note** · `spec-pieces` · The 3.75 points have no internal split among eigenbasis, normalisation, projectors and the checks P₁+P₂=I and P₁P₂=0. Only the cap trigger is stated, so a missing check costs an unspecified share.
- **note** · `sym-perp` · The orthogonality component does not say the proof must hold for arbitrary symmetric A; a 2×2-only explicit-eigenvector proof could be read as sufficient. The task and model solution fix the general case.
- **note** · `sym-perp` and `piv-between` · The joint caps erase independent sub-credits (orthogonality proof, hypothesis checks, boundary exclusions), so one missing sub-proof costs about 3.25 points. This follows the stated indispensable design.
- **note** · goal "Positive und negative Eigenwerte anhand der Pivots zählen", task item 3 · The goal and the task do not say that eigenvalues are counted with multiplicity, yet the maximum of 1 needs the eigenvalue in (0,2) to be simple. The taught rule fixes the convention. The AutoPilot learner asked about exactly this, and the coach answered it correctly.
- **note** · `piv-between` · The sentence "Für beide Matrizen genügt jeweils eine gemeinsame Begründung" can be read as one shared justification or one per matrix. The effect is at most 0.25.
- **note** · task item 3 (device B) · The step "B = ½RTRᵀ has eigenvalues λ/2 with the same multiplicities" is not taught as a rule. It is derivable from taught definitions and carries 1.0 of 3.5 points.
- **note** · `piv-count`, `piv-between`, `sym-repeat` · The rubric names untaught vocabulary (Hauptminoren, Trägheit, Kongruenz, Spektralsatz in a goal-1 step). These are grader allowances only.
- **note** · card 1 · The back writes λ₁xᵀy = xᵀAy and does not show where Aᵀ = A enters, which is the point of the question.
- **note** · general (level) · The estimated workload is 88–135 minutes against about 42 minutes of proportional MIT time for the nearest problem groups. The task has no time limit, so I do not treat this as unfair.
- **note** · general (level) · No MIT exam problem examines pivot-sign counting, so the level claim for goal 3 rests on an inferred benchmark. The linked Final Problem 6 (a) covers only the eigenbasis computation.
- **note** · general (scoring distribution) · The construction and counterexample parts (`spec-build`, `spec-inverse`, `piv-backward`, `piv-counter`, 1.75 points) are not indispensable. A learner can omit them and still reach 13.25.
- **note** · task item 3 · The prohibition on computing eigenvalues is prescribed and enforced through the 0.25 cap on `piv-between`, so it is consistent. The cubic has a rational root (λ = 5), so the shortcut would be easy.
- **note** · chat phase resumption (manual) · After the new session the coach said the matrix [[5,2],[2,2]] "kam nicht von mir", although the coach had set it in the first session. No backend state was lost, and the statement is harmless.
- **note** · chat phase instruction (manual, goal 3) · The coach supplied the det A = 0 case and the symmetry counterexample itself and then said the learner had shown the 2×2 reasoning. The counting skill the goal names was demonstrated: pivots, the A−2I shift, and the blocked pivot at A−I. The closing task then showed the counterexample skill, so I do not treat this as a failure.
- **note** · chat phase assessment (both) · The planned slip was terminal (the matrix M), so the follow-on-error rule was not exercised in chat. AutoPilot had no planned slip. The rule is checked here only through my own constructed scripts.
- **note** · chat setup (both) · The test program rated the opened cards "known", so no real card practice is evidenced.
- **note** · chat bindings · The manual and AutoPilot runs used different backend builds, course hashes and harness script hashes. The block contentSha256 is identical in both and in every other piece of evidence.

Verdict: approved

