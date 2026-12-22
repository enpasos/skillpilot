# Acceptance · Markov-Matrizen und stationäre Verteilungen

| | |
|---|---|
| Block | Markov-Matrizen und stationäre Verteilungen (`aac58c3a-f1f2-5bbd-85c9-2651a368b2ac`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:104abb1df9a7d6e39e6a9585dda6a67432c053307fc6b7dae1a0aba70c9ed44f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u11-markov-path-2026-12-21.md` `sha256:03441ef1686feb5348329ce8058debfe4a43699c0345e32ddf9f5ca5eeef98bb`, `u11-markov-level-2026-12-21.md` `sha256:53bf4e447e7f4c6209c4071ce844e8b2404eca33a5543345509871b7b189f574`, `u11-markov-chat-manual.json` `sha256:c68f28cb105e795c9960b0110253414bebac27fd2f7851df8c1cb48a2f9e3075`, `u11-markov-chat-autopilot.json` `sha256:abca859c3fc601197723ca24d9bfe3821751aaa9e7554157ae559d885173629e` |

The reader’s answers follow unedited.

## Answer

# Review of block u11-markov (M9)

All digests match the current content (contentSha256 `104abb…`, prior knowledge `533b76…`, task and rubric revisions as in both receipts). The evidence is therefore current.

## 1. One idea
Yes. The big question (why a chain forgets its start) is answered in two steps.
- **Goal 1** gives eigenvalue 1 (the rows of A−I add to zero) and the bound |λ|≤1 by the triangle inequality. It also gives the zero-sum fact for λ≠1 and the 2×2 trace rule.
- **Goal 2** turns these into stationary distribution, flow balance, expansion u_k=Np+c·λ₂^k(1,−1), the reverse design with an admissibility check, and closed groups.
- Every example I recomputed holds: the 3×3 fixed vector (2,4,3), kayak (5,3)→(50,30), u₁=(44,36), the limit (5/8,3/8), f=9/10, the three comic examples, and the task data.
- No step relies on a later goal. Goal 2 uses only goal 1 and secured prior goals.

## 2. Both editions
They are equivalent. I spot-checked the goals, comics, task, rubric text, point values, caps and cards against call 3, and found no divergence. One wording asymmetry is only a note:
- German item 2 says "sollen **es** … 780 sein".
- The English edition says "at Hill" explicitly.

Both mean the same thing and give the same answer.

## 3. Closing task and criterion-2 numbers
**Step arithmetic.** The steps sum to 12.0. Each ceiling is 12 − weight + partial: 12−2.75+0.5, 12−2.5+0.25 and 12−3.5+1.25, all 9.75, below the pass mark of 10. The central report's "met: true" holds.

**Independent solution.** I re-derived everything:
- P, Q, M classified correctly.
- Fixed vector (7,13,9).
- Second eigenvalue 1−a−f.
- u*=1200(f,a)/(a+f).
- h_k=h*+(300−h*)(1−a−f)^k.
- f=2a, (1−3a)²=1/25, pairs (4/15,8/15) and (2/5,4/5).
- h₁=700 or 900, h₂=780 in both cases.

**Counterexample scripts, one per performance**

*`markov-eigenvalue-bound` (`markov-size`)*
- **Omission script.** It claims |λ|≤1 by the positive-entry theorem plus a limit argument, or as a bare claim. The rubric explicitly refuses both. It supplies the verified vector (7,13,9) and everything else.
- **Score.** markov-test .5, markov-one .5, markov-vector .5, markov-size .5 (attainment only), markov-sum .5, markov-second .25, chain-matrix .25, chain-balance 2.5, chain-reason .25, chain-total .25, chain-uk 3.5, chain-fbalance .25. Total 9.75.
- **Omitting the vector as well.** Then markov-vector and the attainment half are lost too, giving 8.75.
- **Computing M's spectrum.** That proves the bound for M only, so it earns 0.5 at most.
- **Valid different method.** The largest-component proof on Aᵀ (taught in goal 1), plus the vector, earns 12.0.
- **Slip.** Writing (7,13,8) costs 0.5 at markov-vector. The rubric still counts the second part of markov-size as established, so the total is 11.5.
- **Maintained error.** Claiming (1,1,1) is a right fixed vector gives markov-size 0.5 and markov-vector 0, so 9.25.

*`stationary-counts-from-balance` (`chain-balance`)*
- **Omission script.** It takes (f,a) from the null space of A−I, scales it to 1200 and never names a·h and f·b as expected moves. Everything else is perfect.
- **Score.** chain-balance 0.25. chain-reason is 0.25 if one sentence on "unchanged expectation" is accepted, otherwise 0. The rest is 9.25. Total 9.75 or 9.5.
- **Target-only balance.** A balance written only for the target distribution gains nothing beyond chain-fbalance.
- **Valid different method.** A Harbor balance with the moves named earns 12.0.
- **Slip.** Swapping h/b labels in u* costs 0.5 in chain-balance (2.0). The consistent follow-on work keeps chain-uk (3.5) and chain-fbalance (.25), so the total is 11.5. The final pairs come out swapped but the script still passes. That is by design.

*`expected-counts-for-every-step` (`chain-uk`)*
- **Omission script, reverse only.** It applies A twice with f=2a and solves 75a²−50a+8=0. The reverse part gives 1.25. The cap holds. Total 8.5+1.25 = 9.75.
- **Omission script, trajectory only.** Same 9.75.
- **Two examples without exclusion.** Same cap.
- **Valid different method.** The scalar recursion with deviation e_k, plus the reverse, earns 12.0.
- **Slip with a sign error in c.** The start part loses 0.5. The factor part keeps .75 and the components keep 1.0. The night-2 condition keeps .5. The pairs part is 0, because the equation 780=800+500r² has no real root and the script recognises that. chain-uk is 2.25 and the total is 10.75.
- **Dropped root.** Everything else perfect but one root omitted: the cap applies and the total is 9.75, a fail.

**Required methods.** No determinant for eigenvalue 1, no characteristic equation for the eigenvalues, the balance with named moves, and the proof from the column conditions are each enforced by the step texts. A convenient method cannot replace them.

**Alternatives and slips.** Other correct routes are expressly accepted: the largest-component proof, bounded powers, a scalar recursion, the verified closed form, and applying A twice. Small slips cost at most 0.5 in their own step with follow-on credit. I find no unfair loss.

## 4. Level
The level reading is confirmed as above the exam level. The reasoning:
- Final exam Problem 4 (a) covers only the modelling, stationary-state part of the task.
- The general inequality proof, the "exists a Markov matrix" characterisation, the symbolic closed form and the two-root reverse design have no direct exam counterpart.
- The workload is heavy (about 51–81 minutes by the reader's estimate) with a high pass mark. That is acceptable because there is no time limit.

## 5. Chat path
Both walkthroughs passed their 26 and 30 checks. I scored the submissions independently.

**Manual mode (AutoPilot off)**
- **Entry.** The learner asks to continue and the coach activates goal 1.
- **Instruction.** Goal 1's tasks (Markov test, fixed vector (2,3,3), the norm proof) are correct. Mastery is saved after the learner's work.
- **Pause.** The coach saves the state and names the next topic.
- **Resumption.** In a new session the coach resumes at goal 2, the only candidate. Goal 2's practice answers check out: p=(2/3,1/3), the (60,30) counts, the A^k limit, the closed-group formulas and the limits (0,34,46).
- **Assessment.** The task is presented with no early verdict, there were no learner messages before hand-in, and the coach read the evaluation once.
- **Scoring.** My score is 11.5, which agrees with the receipt:
  - The planned slip (a=0.3 instead of 0.4 in the λ=−0.2 branch) costs 0.5 in the pairs part.
  - Both roots were considered, so the cap is not triggered.
- **Feedback.** It names the slip correctly without being told.
- **Next step.** The learner chooses the area in chat. The coach confirms the correction (a=0.4, f=0.8, h₁=900, h₂=780) and lists the areas.

**AutoPilot on**
- **Entry.** The backend activates goal 1.
- **Instruction.** Goal 1's work is correct. Goal 2 is activated by the backend, and the pause stops at goal 2.
- **Resumption.** The new session continues at goal 2.
- **Assessment.** The submission earns 12.0 by my count, which agrees with the receipt. I checked the fixed vector, the B=½I+J/6 construction, the h_k/b_k formula, k=1 and both pairs.
- **Next step.** The coach correctly answers the learner's question that |λ|≤1 also holds for complex eigenvalues. The backend selects the next goal after the learner picks the area.

**Recorded findings**
- Unicode symbols outside TeX (manual turn 10; autopilot turns 0, 2, 9). Only ≤, ≥ and ≠ in tables or plain text. This is cosmetic, with no mathematical consequence, and the harness did not count it as a failure.
- In autopilot turn 10 the coach lists "du/dt=Au lösen" under Teil II. The manual run lists it under Teil III, which fits the next goal. The tool output is not shown, so this is a presentation inconsistency. The learner chose Teil III and landed correctly.
- The cards were rated "known" by the test program, with no card UI. The host was Claude Code, not Claude.ai. Cards are not among the M9 phases.

I see no failure of a chat phase.

## 6. Fix, listed and blocking items
- **Blocking and fix items:** none in the path, level or English readings. Call 3 lists no divergence.
- **Listed items.** None are resolved by content, and the deferral gives no reason. I judge each on its merits as non-blocking:
  - `markov-size` and performance scope: the ceiling arithmetic holds.
  - chain-balance/chain-reason ceiling 9.75 (9.5 under a strict reading): both fail.
  - "konkreter Startanteil" is undefined: every alternative route is awarded equally.
  - Cap trigger "fehlt die allgemeine Bahn" is undefined: the step text says "für beliebige a,f".
  - "Spaltenvektoren" undefined in the task: the course convention fixes it.
  - German "es": the meaning is clear and the English is explicit.
  - The 0.5 slip cap against 0.25-point steps: the "only in that step" rule resolves it.

## Remarks
- **note** · `markov-size` · The partial credit (0.5) for omitting the proof is the sharpness half, which `markov-vector` already scores. The ceiling 9.75 holds only for omitting the proof; omitting both gives 8.75. Every reading stays below 10. (listed)
- **note** · `chain-balance`/`chain-reason` · The ceiling 9.75 is reachable only if chain-reason is credited without a stated balance; a strict reading gives 9.5. Both fail. (listed)
- **note** · `chain-uk` · "konkreter Startanteil" (0.5) is not defined. A recursion route could leave a grader unsure, though the rubric says all routes count equally. (listed)
- **note** · `chain-uk` · "Fehlt die allgemeine Bahn" is not defined for a path derived only for f=2a. A careful grader applies the cap, giving 9.75 against 11.0 if it is not applied. (listed)
- **note** · task item 1 · "Markov-Matrix für Spaltenvektoren" is not defined in the task text. The course convention supplies it. (listed)
- **note** · task item 2 · German "es" in the 780 sentence has no explicit referent, while the English says "at Hill". The meaning is the same, so there is no content divergence. (listed)
- **note** · general scoring principle · The 0.5 slip cap exceeds several steps worth 0.25, so the slip is bounded by the step. A swapped-label slip yields wrong final pairs yet still scores 11.5, by design. (listed)
- **note** · general · A script can omit the Markov classification, the determinant-free eigenvalue-1 argument, the zero-sum characterisation, the second eigenvalue and the matrix setup (2.0 points in all) and still reach exactly 10. Only the bound with the fixed vector, the balance, and the trajectory plus reverse are enforced, so goal 1's recognition skills are weakly enforced.
- **note** · task item 1, last question / chat instruction · The sufficiency construction (a Markov B for any zero-sum x) is not taught in goal 1; only the necessary direction is in the goal text. The autopilot chat never covers the zero-sum fact at all. Both simulated learners derived it themselves, so it depends on transfer.
- **note** · `markov-size` · A citation-based proof (Gershgorin or a column norm) is not addressed by the rubric. "Jeder schlüssige Weg zählt" suggests full credit, which favours outside knowledge.
- **note** · general · The task is heavy relative to the exams (about one full quiz of work on one topic) with a pass mark of 10 of 12. It has no time limit, so it is not unfair.
- **note** · chat phases (manual turn 10; autopilot turns 0, 2, 9) · Recorded finding: the coach wrote ≤, ≥ and ≠ as Unicode outside TeX. This is cosmetic.
- **note** · chat next step (autopilot turn 10) · The area list places "du/dt=Au lösen" under Teil II, contradicting the manual run's grouping under Teil III. The learner still reached the correct goal.
- **note** · chat cards · The card practice was rated "known" by the test program, with no card UI. The Claude.ai host was not tested. This is outside the M9 phases.

Verdict: approved

