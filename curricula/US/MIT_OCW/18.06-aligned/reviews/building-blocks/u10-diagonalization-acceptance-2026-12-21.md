# Acceptance · Diagonalisierung, Potenzen und Differenzengleichungen

| | |
|---|---|
| Block | Diagonalisierung, Potenzen und Differenzengleichungen (`36768484-4bb8-5066-9e16-2763bfff1d22`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:8730e1f522f73be8950c719498e4e12873eed2c8f86838d53ba12f793f9196b2` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u10-diagonalization-path-2026-12-21.md` `sha256:b065f935fd69270ce6a4c222e9846ea1495bb4ea332ab39624d56a2be648d8d0`, `u10-diagonalization-level-2026-12-21.md` `sha256:00987f7f1788e1037e26c93d2b026db0f334a3e3a0db9ea61c3ee202a922aaf8`, `u10-diagonalization-chat-manual.json` `sha256:511f068e4cca90224689d22df43f29b648a06d70d82959443058b3283e3e55e1`, `u10-diagonalization-chat-autopilot.json` `sha256:03c5e8071e67bec4d8c66ba8a25906f87d4bc182a5cdf710819444b3f74fd85c` |

The reader’s answers follow unedited.

## Answer

# Review of block u10-diagonalization (building block 25, "Diagonalisierung, Potenzen und Differenzengleichungen")

I recomputed every number in the closing task, the model solution, all worked examples, both chat scripts and both coach gradings. All of them are correct. The step weights sum to 20, the pass mark is 17, and the five declared ceilings (16.5, 16.75, 16, 16, 16.75) follow from the step values.

## 1. One idea

The block teaches one idea, using eigenvectors to avoid repeated multiplication. The order is sound:

- Goal 1 shows when real eigenvectors fail.
- Goal 2 supplies the criterion and the factorisation.
- Goal 3 gives powers and limits.
- Goal 4 gives recursions.

Each step uses only earlier goals or the listed prior knowledge. Complex numbers are explicitly deferred, and goal 1 does not use diagonalisation. S⁻¹ comes from Gauss–Jordan (prior knowledge), and every closing-task item has a taught method. The two taught-but-thin points are small:

- **A⁰ = I:** the convention is not stated, because the telescoping derivation covers only k ≥ 1.
- **Completeness for A³ and A⁻¹:** the task asks for "the" eigenvectors, and the goal text only says Aᵏ "can have more".

## 2. Both editions

I checked the following in both editions; all agree:

- goal numbers, comic numbers and prior-knowledge examples;
- the closing task and the model solution;
- the step splits (1.5+0.5+1.5, 1.5+1.5+0.5, 1.5+2, 1.5+1+1), the caps and the ceilings;
- the card contents.

Call 3 lists no divergence. One wording difference remains. English card 1 says "fewer independent eigenvectors than its multiplicity", where the German says "reelle … algebraische Vielfachheit". The front fixes "real", and "multiplicity" of a repeated root is conventionally the algebraic one. The statement is correct and equivalent in substance, so I treat it as a note, not a divergence.

## 3. Closing task

For each performance I built the strongest script that omits the core and supplies everything else, including bare correct answers.

**two-obstructions** (rot-none, rep-geometric, diag-decide; ceiling 16.5):
- **Counterexample, omitting the eigenspace of M₋₁.** The script has everything else, with a bare "GV 1, s(1,−3)".
  - Item 1 scores rot-none 0.5, rep-algebraic 0.25, rep-geometric 0.25 (the setup (M−4I)x=0 at best), rep-compare 0.25 and rep-construct 0.5, which is 1.75.
  - Item 2 scores 0.25+3.5+0.25+0.5 plus diag-decide 0.25 (only the second matrix), which is 4.75.
  - Items 3 and 4 score 10.
  - The total is 16.5, which equals the ceiling and is below 17.
- **Omitting the rotation account** instead gives rot-none 0, rep-geometric 0.25 (gated) and diag-decide 0.5, so 16.25.
- **Valid different route:** apply the rep-compare uniqueness argument to M₋₁ ≠ 4I, with no eigenvector line. This scores rep-geometric 2.0 and diag-decide 0.5, so 18.5 and a pass, losing 1.5 for the missing "alle Eigenvektoren".
- **Small slip:** the eigenvector written as (1,3) costs 0.5 in the eigenvector part of rep-geometric, so 19.5.

**checked-diagonalization** (diag-check; ceiling 16.75):
- **Counterexample:** bare S and Λ, verified only through A = SΛS⁻¹. diag-check gives 0.25, so 16.75.
- **Valid different routes:** AS = SΛ scores 3.5 in full.
- **Bypass:** deriving the eigenvectors from the two nullspaces earns 3.5 without any explicit back-substitution. The rubric allows this expressly ("über die beiden Nullräume"). The pairing is then demonstrated mathematically, so the ceiling holds for bare answers.
- **Small slip:** an arithmetic slip in one check, such as A(1,−3) written as (3,9), costs at most 0.5, so 19.5.

**concrete-power-formula** and **power-formula-applications** (pow-formula, pow-entry, pow-steady; ceiling 16):
- **Counterexample for the first:** pow-eigen 0.25 and a computed S⁻¹, a bare −422, |c|<1/3 via both factors (0.5), and a bare limit matrix.
  - The joint cap gives 0.25 for the three steps.
  - The total is 20 − 4.25 + 0.25 = 16.0.
- **Counterexample for the second:** the full formula, −422 and |c|<1/3 are present, and the limit is written as S·diag(0,1)·S⁻¹ without saying which mode vanishes and why. The joint cap again gives 16.0.
- **Valid different route:** Aᵏ = αI + βA with β = 3ᵏ−2ᵏ and α = 3·2ᵏ−2·3ᵏ gives entry (1,2) = −2β = −422, which is full credit.
- **Small slip with consequences:** a sign slip in S⁻¹, carried forward correctly, costs 0.5 in the S⁻¹ part, so 19.5. The assembly, entry and limit keep full credit.

**difference-equation-modes** (de-formula; ceiling 16.75):
- **Counterexample:** G, the decomposition of u₀, a bare y_k and y₁₀, growth factor 6, and y₁ = 3 by substituting yₖ = rᵏ. de-system, de-expand, de-growth and de-backward give 1.5, and de-formula gives 0.25, so 16.75.
- **Valid different routes:**
  - The scalar route with G's eigenvectors matched scores 3.5.
  - A scalar route with no eigenvectors of G is ambiguous: 16.25 on a strict reading, 19.5 on a lenient one.
- **Small slips:**
  - A mis-evaluated 6¹⁰ costs 0.5, so 19.5.
  - Swapped coefficients carried forward cost 0.5 in de-expand, so 19.5.
- **Weakness:** a bare formula whose weights match the decomposition may earn the full 3.5 under the clause "Zuordnung kann … aus der Startzerlegung hervorgehen". The "Erkläre" demand is then enforced only through the word "begründet".

All five ceilings are attained and not exceeded, and each is below 17. The central report (met, no findings) is consistent with my own calculation. Small slips cost little, and other correct methods score in full.

## 4. Level

The level is comparable to the MIT exams.

- **Comparable:** the numeric 2×2 work (eigenpairs, diagonalisation, reconstruction, multiplicity and diagonalisability decisions, mode expansion, the single-mode start) matches the exam steps the level reader mapped (Exam 3 Problem 1(c), Final Problems 3, 4 and 8).
- **Above:** the constructive items, namely the non-triangular defective matrix, the uniqueness of 4I, and the explicit Aᵏ with its limit matrix. No exam item asks for these.
- **Below:** the rotation is only decided, not computed with complex eigenvalues, because complex numbers are deferred.
- **Workload:** 72–128 minutes for one block, with no time limit stated.
- **Links:** some are only partly relevant (Exam 3 Problem 1(b), Final Problem 5(b), Final Problem 8(b)–(c)).

I cannot verify the reader's remark about a sign inconsistency in an MIT answer key, and I do not rely on it.

## 5. Chat path

I scored both closing-task scripts independently. The manual script scores 19.75: pow-entry is 0 after the planned slip, −432 instead of −422. The AutoPilot script scores 20. Both match the coach's gradings and the receipts.

**Manual mode:**
- **Entry:** goal 1 is activated, and the coach gives a worked explanation plus a task.
- **Instruction:**
  - Every practice answer is correct.
  - The coach's side answers are correct, including the −I case and the scaling of eigenvectors.
  - Mastery is saved only after the learner's work.
  - There is no early verdict.
- **Pause:** the coach stops after two goals, and both are saved.
- **Resumption:** a new session picks up at goal 3, and state is kept.
- **Assessment:**
  - The closing task is presented with 0 solution share.
  - The learner has no messages before hand-in.
  - It is graded in one pass, with the correct value revealed only afterwards.
- **Feedback:** the follow-up check is correct. The trace cannot detect the error in the (1,2) entry. The eigenvector test A⁵(1,−3) = 243(1,−3) gives −422 (with −432 it would give 273 ≠ 243).
- **Next step:** the learner chooses an area, and the coach lists options.

**AutoPilot mode:**
- **Entry and progression:** the backend chooses goals 1 to 4 and the closing task, and the coach continues each time.
- **Pause and resumption:** the pause keeps goal 3 active, and the resumption opens the due card first and then continues at goal 3.
- **Assessment:** it is clean and scores 20/20.
- **Next step:** the coach names no area as recommended, then the learner picks "du/dt = Au", and the backend sets the next goal.

**Recorded findings:**
- Both runs flag the notation finding (Unicode ≠, ², ᵀ, ℝ, ℂ outside TeX). I judge this cosmetic and not a phase failure.
- Both runs show no failures and no backend errors.

**Gaps in the evidence:**
- The planned slip is terminal, so carry-forward grading is not exercised in chat.
- Cards are rated "known" by the test program, so only the flow is verified.
- The two runs use different backend builds, course hashes and harness versions. Both are bound to the same content hash.
- The manual goal-2 mastery was saved without the learner showing the independence proof. The closing task does not test it.

## 6. Fix items

There are no blocking or fix items. The agent changed nothing and gave no judgement or reasons, so none of the following is resolved and none is formally declined. I judge each on its merit.

| Item | Status | My assessment |
|---|---|---|
| Path, listed (E): pow-steady cap and "Beleg in pow-limit" | not resolved | The ambiguity could swing 3.75 points. The strict reading of "welcher verschwindet und welcher bleibt" holds the ceiling. Does not keep the block from M9. |
| Path, listed (E), and level, listed (E): diag-check | not resolved | The nullspace route demonstrates the pairing, so I accept the label's reason. Does not keep the block from M9. |
| Path, listed (F): A⁰ = I | not resolved | Trivial. Does not keep the block from M9. |
| Level, listed (E): "positive c am Rand" | not resolved | The only positive boundary is 1/3. I accept the reason. |
| English comparison | none | No divergences. |
| Chat notation finding (both runs) | not resolved | Cosmetic. |

## Remarks
- **note** · pow-formula, pow-entry, pow-steady (joint cap) · "Auch ein Beleg in pow-limit zählt" does not say what must appear; read strictly the ceiling of 16 holds, read leniently a script without a boundary account could score about 19.5. Both power performances share the same steps, so one missing boundary sentence costs about 4 points.
- **note** · diag-check · A nullspace derivation of the eigenvectors earns the full 3.5 with no separate check, and the 0.5 for independence is awarded without an explicit statement; accepted because the pairing is shown, but the task's explicit "Prüfe" is not separately enforced.
- **note** · task item 3 / goal "Matrixpotenzen durch Diagonalisierung berechnen" · The k = 0 convention (A⁰ = I, Λ⁰ = I) is untaught, since the derivation covers k ≥ 1, and the completeness of the eigenvector list for A³ and A⁻¹ is neither taught nor graded.
- **note** · rep-geometric · The comparison sentence is declared dispensable, so "vergleichen" in the performance label is not graded on its own; the gating also turns a missing rotation account into a loss of about 3.25 points.
- **note** · de-formula · The clause "Zuordnung kann aus der Startzerlegung hervorgehen" lets a bare formula with matching weights earn full credit, and a scalar route without G's eigenvectors may score 16.25 or 19.5 depending on the grader.
- **note** · general (English edition) · English card 1 drops "algebraic" and "real" from the repeated-eigenvalue sentence; the statement is still correct and equivalent in substance, so I do not count it as a divergence.
- **note** · chat feedback · The planned slip in the manual run is terminal (the (1,2) entry of A⁵), so grading of consequential carry-forward errors is not exercised in either chat.
- **note** · chat (both modes) · The notation finding (Unicode symbols outside TeX in 6 and 2 coach turns) is cosmetic; no phase failed.
- **note** · chat (cards) · Cards are rated "known" by the test program, and the two runs used different backend builds, course hashes and harness versions with the same content hash, so card practice and run uniformity are only flow checks.
- **note** · chat (AutoPilot next step) · After the block, the area is chosen by the learner in chat and only the goal by the backend; this is acceptable, but the AutoPilot "backend chooses" is demonstrated only inside the block.
- **note** · chat instruction (manual, goal "Eine Matrix als A = SΛS⁻¹ diagonalisieren") · Mastery was saved without the learner exercising the independence proof; the closing task does not test it.
- **note** · general (level) · Working time is 72–128 minutes; the pass mark can still be reached without the constructive items (maximum 18.25); no exam item covers defective eigenspaces, explicit powers or recursion conversion; some practice links are only partly relevant; the level reader's claim about an MIT answer key is not verified by me.

Verdict: approved

