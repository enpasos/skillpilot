# Acceptance · Ähnliche Matrizen und jordansche Normalform

| | |
|---|---|
| Block | Ähnliche Matrizen und jordansche Normalform (`37a275b6-7e31-5396-9e53-fe45ab88edc7`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:3a80203585c7500668bd157f99342602b3ccec81735f9ffc2c912de03387bcb4` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u13-similar-path-2026-12-21.md` `sha256:6d3490df9ba9bbefac492d515d337bd5c4c4f66851ccbd395369b62a0b9e88e1`, `u13-similar-level-2026-12-21.md` `sha256:36b27bb93f5b4264a4b19b6ea131aeca332bad051132924af74dd44c46336d35`, `u13-similar-chat-manual.json` `sha256:6de39553627b4aba0d81b49920a3d1e9504bc91e9f5cf72f939097995ff65ab9`, `u13-similar-chat-autopilot.json` `sha256:fc6e719c496347c5c03db94e190d304a29e64345b596e465273949f2b1284288` |

The reader’s answers follow unedited.

## Answer

# Review of block u13-similar, "Ähnliche Matrizen und jordansche Normalform" (M9)

**Method.** I recomputed the task data, the model solution, the scoring ceilings, both chat submissions and the teaching examples. I found no arithmetic error. I did not recompute the German–English equivalence in full. It rests on call 3 plus my spot checks.

**Bindings.** All files carry the content hash `3a80…`, and the receipts carry the current material, rubric and task fingerprints. The two chat runs used different course hashes, backend builds and harness hashes. The chat files do not record the prior-knowledge digest. I treat the block content as bound and note the rest.

## 1. One idea

- The idea is coherent. It starts from "which matrices turn into each other under M⁻¹AM, and which is simplest".
- Goal 1 supplies the definition, the inverse-free check AM = MB with det M ≠ 0, the shared invariants, eigenvector transfer, M = S_A S_B⁻¹ and all solutions of AM = MB. It ends by announcing the failure case.
- Goal 2 supplies Jordan blocks, block count n − rank(A − λI), the construction of M for 2×2, and chain freedom.
- Prior knowledge is available at each teaching step.
- The closing task combines the goals in unfamiliar settings:
  - parametric K_s and L_t;
  - all M_G;
  - the subspace of solutions of AM = MB.
- The jump from the worked examples is bridgeable. Goal 1 gives the unknown-entries method and goal 2 gives chain freedom, but the learner must combine them for all M_G.

## 2. Both editions

- I found no divergence in meaning, numbers, formulas, scoring, caps or the task. This agrees with call 3, which listed none.
- I spot-checked the goal examples (B = [[−3,−11],[0,5]], the chain C, the Jordan example A, K), the model solutions, the caps and the four cards. All are identical in both editions.
- One wording variance is not a content divergence. The part title reads "Eigenwerte, Singulärwerte und Basiswechsel" in German and "Eigenvalues at work, the SVD and changes of basis" in English. It carries no teaching or scoring content, so I record it as a note.

## 3. Closing task

The step points sum to 15 and the pass mark is 12. The ceilings are 15 − steps + partial points = 11.75 for each performance.

**Performance `connecting-matrix-for-p-and-r` (steps `sim-connect`, `sim-check`, partial 0.5).**
- **Counterexample.** The script gives verified eigenpairs, the W transfer, T₁, T₂ and C_c, and everything in items 2 and 3. For M it has only a bare candidate checked afterwards.
  - `sim-connect` and `sim-check` give 0.25 each.
  - Item 1 other steps give 2.25, item 2 gives 4.25, item 3 gives 4.75.
  - Total: 11.75, below 12. The ceiling is correct.
- **Valid different solution.** The other direction RM′ = M′P with M′ = M⁻¹ = [[−27,−11],[5,2]] for M = [[2,11],[−5,−27]]. I checked that RM′ = M′P = [[−137,−56],[25,10]]. It earns the full 3.75, as does M = [[2,9],[−5,−23]] (det −1).
- **Small slip.** A wrong entry in a column of M with the check honestly reporting the mismatch costs 0.5 in `sim-connect` and nothing in `sim-check`. That gives 14.5. The chat slip (3,−1) instead of (3,1) in `sim-vectors` cost 0.25, giving 14.75. Both follow the rubric.

**Performance `jordan-blocks-from-ranks` (step `jor-blocks`, partial 0.25).**
- **Counterexample.** The script has the characteristic polynomial with a checkable step and bare forms (J₂⊕J₁ for s ∈ {1,2}, J₃ otherwise), but no kernel or rank evidence for K₃.
  - `jor-blocks` is capped at 0.25.
  - `jor-similar`, `jor-diag` and `jor-block-t` give 0.75, item 1 gives 6.0, item 3 gives 4.75.
  - Total: 11.75, below 12. The ceiling is correct.
- **Valid different solution.** N ≠ 0 with N² = 0 for s = 1, 2 and N² ≠ 0 for s = 3, with the kernels solved. I checked that N₁² = N₂² = 0 and that N₃² has first row (2,4,2). This earns the full 3.5. The route via the eigenvector (1,−1,1) (K_s(1,−1,1) = 5·(1,−1,1) for all s), trace 15 and det 125 is also valid.
- **Small slip.** A sign slip in N₁ that makes the rank 2 costs at most 0.5, and `jor-similar` is judged on the learner's own forms. That gives about 14.5.

**Performance `jordan-chain-for-g` (steps `jor-chain`, `jor-check`, partial 0.5).**
- **Counterexample.** The script keeps J = J₂(−3) (0.25) and the AM = MB subspace proof (0.25) but has no concrete chain for G. Both steps are capped at 0.25. The rest gives 11.25, so the total is 11.75, below 12. The ceiling is correct, subject to the wording issue in the remarks.
- **Valid different solution.** The first-column parametrization M = [[p,q],[5p,5q−p]] with det −p², and the basis [[1,0],[5,−1]], [[0,1],[0,5]]. I verified GM = MJ for the example and for the singular element [[0,1],[0,5]]. This earns the full 3.75, as in both chats.
- **Small slip.** A slip in the product check that is reported honestly keeps the full check points.

**Other methods and slips.** Alternative methods (either direction, four unknowns, the det/trace route, kernels instead of ranks, conjugation or trace/det for `jor-build`) receive full credit under the step texts. Small slips cost at most 0.5 at their source. The criterion-2 numbers hold, with the reservations in the remarks.

## 4. Level

- The level reading says "above". I agree.
- Linked MIT evidence is only Final exam Problem 8 (similarity and matrix subspaces). No exam item examines Jordan form, so the Jordan parts are judged by inference only.
- The closing task asks for more than the exam items. It requires parametric rank casework, a symbolic cubic and a reverse construction.
- The estimated workload is 74–129 minutes with no stated time limit.
- I accept "above" as intended, with the workload noted.

## 5. Chat path

**Manual mode (AutoPilot off).**
- The coach introduced the goal at entry and the learner answered.
- Goal 1 was mastered after two tasks.
- The learner paused, and the resumption restored goal 2 correctly.
- Cards were opened, then goal 2 was taught and mastered after two tasks.
- The coach presented the closing task with no hint and no judgement before hand-in.
- The evaluation was read once. The score was 14.75, and I independently get 14.75 (or arguably 14.5). The coach correctly found the planned slip.
- The learner then chose the next topic.

**AutoPilot mode.**
- The backend chose goal 1, goal 2 and the closing task. The pause landed on goal 2 and the resumption returned to it.
- The score was 15, and I independently get 15. Item 1 gives 6.0, item 2 gives 4.25, item 3 gives 4.75.
- The area choice at the end was the learner's, and the goal was set via focus.

**Findings and failures.** Both runs report no failures. The one recorded finding is the Unicode notation in 8 manual coach turns (turns 5 and 7–14). It does not impede the path, and it was absent in the AutoPilot run and in the first conversation. I treat it as a note, not a phase failure.

## 6. Fix items

No finding in the readings carries the label blocking or fix. The follow-up decisions leave every listed finding and note unchanged and give no reason. I therefore judge each on its merits. None keeps the block from M9, and none is blocking.

- **Call 1 gaps 1–5** (cubic recognition, parametric rank casework, the distributivity needed for the subspace proof, combining goal 1 and goal 2 for all M_G, the AM = MB derivation): not changed. I accept them as bridgeable from taught tools and baseline.
- **Call 2 listed items**:
  - **`sim-connect` and `sim-check` bare formula:** declined. I accept the reason: the formula with verified eigenbases contains the derivation, and the task allows "the check may be part of the derivation".
  - **`jor-blocks` bare det = 125:** declined. I accept it with reservation, because Beleg 2 and the performance core remain required.
  - **`jor-chain` and `jor-check` post-hoc candidate:** declined. I accept it, because the chain equations themselves prove the construction.
- **Call 2 notes** (performance wording, `jor-blocks` distribution, `jor-similar`, slip conventions, prior-knowledge gaps): declined as design choices. I accept them.
- **Call 3:** no divergence. The part-title wording variance is noted.
- **Level findings:**
  - **`jor-blocks` 125:** same as above.
  - **`jor-similar` weighting:** accepted.
  - **L_t polynomial not scored separately:** accepted.
  - **Workload:** noted.
  - **No exam item on Jordan form:** noted.
  - **No abstract proof demanded:** noted.
- **Chat finding (notation):** not changed. I do not treat it as a phase failure.

## Remarks

- **note** · general · The performance labels are narrower than the rubric. `connecting-matrix-for-p-and-r` names PM = MR although either direction is accepted, and `jordan-blocks-from-ranks` says "from the ranks" although kernels, chains and powers are accepted. The ceilings are unaffected.
- **note** · `sim-connect` · Verified, equally ordered eigenbases plus M = S_P S_R⁻¹ earn the full 3.75 without any written product check. I accept this because the formula is itself the derivation and the task allows the check inside it. The explicit "check without inverse" is then not visibly demonstrated.
- **note** · `jor-blocks` · The determinant route accepts a bare "expansion gives 125 for all s". Given eigenvalue 5 and trace 15, that assertion is equivalent to the conclusion. It is weaker than the task's own evidence demand for the polynomial route. The performance core (Beleg 2) and the ceiling remain intact.
- **note** · `jor-chain` · The sentence "fixed eigenvector, then free rescaling of the chain" is ambiguous. Read literally it describes a one-parameter family that misses the kernel shift x₂ + z, which goal 2 teaches, yet it is listed as counting for "all changes of basis". A grader needs the completeness proof from the 1-point text.
- **note** · `jor-chain` · The cap sentence "Fehlt in der gesamten Abgabe eine konkrete vollständige Kette" does not say it means a chain for G. Read as any chain, the J₂(7) conjugation in `jor-build` could lift the cap. A family-only script could then reach about 13 and break the 11.75 ceiling. The intended reading (G only) is plausible but should be stated.
- **note** · `jor-check` · Unlike `sim-connect`, there is no guard against an unmotivated post-hoc candidate. A bare matrix with a full product check earns the chain and check points. The check does prove it, so no false credit arises.
- **note** · `jor-similar` · The main question for all r, s carries only 0.25 of 15. Pair-only answers get 0.
- **note** · task item 2, L_t · No step scores the characteristic polynomial of L_t separately. `jor-diag` uses it implicitly.
- **note** · general · The task is above exam level. The estimated workload is 74–129 minutes. No exam item examines Jordan form, and direct exam evidence is limited to Final exam Problem 8.
- **note** · goal "Entscheiden, ob zwei Matrizen ähnlich sind, und sie verbinden" · Minor gaps from call 1 remain. There is no worked parametric cubic, no parametric rank casework, and no explicit all-M_G example for a Jordan target. The subspace proof needs distributivity, which is baseline. All are bridgeable.
- **note** · general · English and German are equivalent in content. The part title wording differs ("Eigenwerte, Singulärwerte und Basiswechsel" versus "Eigenvalues at work, the SVD and changes of basis").
- **note** · chat phase instruction (manual) · The harness finding is that the coach wrote mathematics in Unicode (M⁻¹AM, J₂(λ), e₁) in 8 turns. It is readable and correct, absent in the AutoPilot run, and not a phase failure. It is a coach-behaviour matter, not block content.
- **note** · chat phase instruction (manual) · Goal 1 was mastered without exercising "all changes of basis", which the goal text teaches and the closing task needs. The AutoPilot run did exercise it. The learner still passed with 14.75.
- **note** · chat phase feedback · Only one planned slip was used, and it was a leaf slip (14.75). Handling of follow-on errors was not exercised in either mode.
- **note** · chat phase entry · In manual mode the coach activated the sole eligible first goal itself (offered 1). In AutoPilot mode the entry question carried a hint ("think about M⁻¹BM for B = 3I") that nearly gives the method.
- **note** · general · The chat evidence has limits. Cards were rated "known" by the program, the host was headless Claude Code and not Claude.ai, and only the German edition was walked. The two runs used different course hashes and backends, and the prior-knowledge digest is not recorded in the chat files.
- **note** · general · The follow-up decisions give no reason for leaving the findings unchanged. I judged each on its merits.

Verdict: approved

