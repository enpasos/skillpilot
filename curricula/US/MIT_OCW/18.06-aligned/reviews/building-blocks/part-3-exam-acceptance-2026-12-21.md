# Acceptance · Teil III verbinden

| | |
|---|---|
| Block | Teil III verbinden (`148ecf55-89d2-592a-989d-a93efceef8c0`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:4b48a700c7872d18004444545f9c8722255f60ad4e2274ba409dd40dcc8106e3` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `part-3-exam-path-2026-12-21.md` `sha256:1a73c1bd27c488507a015d675d7354ea14d2d7d5378b4280ead83a1c22fb0251`, `part-3-exam-level-2026-12-21.md` `sha256:d3cbbc4daeef683c704554605034694022043953a498fdbbfc7f6dd6acfd14dd`, `part-3-exam-chat-manual.json` `sha256:9ff61b1aa522d0609f393bfb78c883626d71d7b12d1dee1a40e920cbf5ce445c`, `part-3-exam-chat-autopilot.json` `sha256:d4b7bb5ac86d7eaec9d3f706e97e12c2f1a367784cedce758b0ce85c65c6bdef` |

The reader’s answers follow unedited.

## Answer

## 1. One idea

Yes. The block asks "Which basis makes a process simplest?" and answers it in three steps:
- Goal 1 compares eigenvalues with singular values and says when one orthogonal matrix can serve on both sides.
- Goal 2 reads long-term behaviour off an eigenbasis.
- Goal 3 gives the diagonal representation in an eigenbasis or in two singular bases, plus the reversed bases for the inverse and pseudoinverse.

The closing task combines all three. I recomputed its key numbers and the model solution and found them correct:
- Singular values 25 and 9 of N, the bases v₁=(3,5)/√34 and v₂=(5,−3)/√34, and the threshold μ≥25.
- The family with t²=(625−λ²)(λ²−81)/λ², and K=N⁻¹=(1/225)[15 −16; 0 15], x₀=(188,−120)/225, residual (0,0,3).
- P=(I+C)/2 with eigenvalues 1, (1−i)/2, 0, (1+i)/2, and error 2^−(k+1).
- M with eigenvalues −2±i, τ=−4c, δ=5c², and the norm identity ‖Mx‖²=5‖x‖².

The only nearly unsupported mention is the Jordan form in goal 3, which is a pointer and not a teaching step.

## 2. Both editions

Call 3 lists no divergence. My spot checks agree with it (μ thresholds 9 and 25, the worked examples of goals 1–3, the cap wording and all ceilings, the cards). I find no divergence.

## 3. Closing task

I recomputed the ceilings:
- Eigenvalue range: 20−4.25+1 = 16.75.
- Decay criteria: 20−4+0.75 = 16.75.
- Singular bases: 11.25+2 = 13.25.
- Common-basis distinction: 11.25+5 = 16.25.
- Pseudoinverse: 16.75.

All are below 17 and match the central report. The step sums are 5.5, 5.75 and 8.75, giving 20 in total.

**Counterexample scripts** (each omits one mathematical core and supplies every other result):
- **Range (`cmp-range`).** A script with the bound, one witness [[15,16],[0,−15]] and the exclusions, but no family, gets (1)+(3)=2.5 capped to 1. Total 16.75.
- **Criteria (`run-criteria`).** A script that cites τ<0 and δ<1 without derivation gets the ranges and special values (2), capped to 0.75, plus the other steps. Total 16.75.
- **Singular bases (`bas-sigma` and related).** A script with no concrete bases but normal equations for R⁺ gets 0.25+0.25+0.75+0+0.75 = 2.0 in the five basis steps. Total 13.25.
- **Common-basis distinction (`bas-none`, `bas-similar`).** A script with all bases and images but no non-diagonalizability or similarity statement gets 0+0.75+0+0.25+4 = 5.0 in the five basis steps. Total 16.25.
- **Pseudoinverse (`bas-pinv`).** A script that omits the rectangular representations gets at most 0.75 on `bas-pinv`. Total 16.75.

**Valid other methods.**
- The reflection family A_c=diag(25,9)·[[c,s],[s,−c]] with c=(λ²−225)/(16λ), plus a separate triangular witness, scores 20.
- Ascending order with coupled sign changes, bases built from NᵀN or from S, and a lower-triangular witness all score full.
- A rotation-scaling normal form for the decay criteria also scores full.

**Small slips.**
- A wrong t² at λ=15 costs 0.5 once (about 19.5).
- 5c instead of 5c² costs 0.25 in `run-scale` only.
- A sign slip in u₂ costs 0.5 in `bas-sigma`.
- The manual run's slip (2^−k/4 instead of 2^−(k+1)) costs exactly 0.25. Its total of 19.75 is correct.

Criterion-2 numbers hold.

## 4. Level

Above the MIT Spring 2010 level, as the level reading found. The reader's workload estimate is 85–140 min (the task sets no time limit). The task proves a bound, builds a realizability family, derives both criteria and runs a full case analysis over c. No exam item asks for those, but each constituent step is exam-sized.

## 5. Chat path

Both modes show entry, instruction, pause, resumption, assessment, feedback and next step, with the state preserved across the pause. No judgement was given before hand-in. The harness checks passed and the backend log has no errors.

My independent scores:
- **Manual:** 19.75, with a planned slip in `run-compress` of 0.25, which I confirm.
- **AutoPilot:** 20/20, which I confirm.

I find no failed phase. The coverage and notation points are noted in the remarks below.

## 6. Fix items

No blocking or fix item is labelled in the readings. For each listed item I accept the reasoning:
- **`bas-sigma`, half-done construction.** A single verified image pair is partial work and not a missing proof. The rubric's "anteilig" and its wording on a single image pair support proportional credit (about 19.25, a pass). The ambiguity is real but does not change the intended grade. Declined with an acceptable reason.
- **`run-criteria`, derivation only for the pair −2±i.** The task says "beliebige" matrix and the step demands an arbitrary pair, so a careful grader denies it. Declined with an acceptable reason.
- **`bas-pinv`, follow-on after a slipped x₀.** Both readings (19.5 or 19.0) pass, so no wrong result follows. Declined with an acceptable reason.
- **1(c), residual sign.** "Konsistent definiertes Negatives" is accepted by the rubric. Declined with an acceptable reason.
- **Garbled sentence in `run-criteria`, unnamed proofs in the `bas-sigma` cap, and the pair setting in 1(b).** The model solution and the stated totals fix the intended reading. Declined with an acceptable reason.

The English comparison has no item.

## Remarks
- **note** · general · The two walkthroughs ran on different backend builds and course hashes (9298a77/808169… versus 4574077/ac68dae…). The block content hash is identical in both, so the evidence is on the current block, but they are not one build.
- **note** · chat phase (both modes, instruction) · The coach wrote maths in Unicode outside TeX in 9 and 10 turns respectively. Legibility holds, but it is a recurring style defect of the coach and not of the block.
- **note** · chat phase (assessment, manual) · The feedback table lists 2(a) as "1 von 1,25", but 2(a) is worth 1.0 (`run-markov` 0.75 and `run-compress` 0.25). The total 19.75 is correct.
- **note** · chat phase (instruction, manual, goal 2) · Mastery was saved after two tasks. Non-real pairs with τ≠0, the similarity transfer, I/J and the I+hA step were never exercised by the learner (AutoPilot covered them). The closing task still passed.
- **note** · chat phase (instruction, manual, goal 3) · Mastery was saved after a 2×2 eigenbasis task and the nilpotent example. Rectangular matrices, Σ⁻¹ for an invertible matrix and the measurement rule A⁺b+z were not exercised, and the coach said "alle Bausteine". The learner solved R correctly in the exam, so the evidence exists but the coach overstated it.
- **note** · chat phase (instruction, goal 1, manual) · The learner was never asked to prove the bound σₙ≤|λ|≤σ₁ or to build the family over all λ. The coach supplied them and the exam showed transfer. AutoPilot asked for the explanation.
- **note** · chat phase (feedback, AutoPilot) · No planned slip was run in AutoPilot mode. Slip handling is evidenced only in the manual run and in my scoring.
- **note** · step `bas-sigma` · "Fehlt einer der Nachweise" does not say whether a half-verified construction counts as missing. Readings give 19.25 or 16.75, which straddle the pass mark. The proportional reading is the more natural one.
- **note** · step `run-criteria` · "Beliebiges Paar" is not defined for a derivation done on a symbolic family such as c(−2±i). One missing special value caps the whole step at 0.75 and fails the script. This is harsh but explicit.
- **note** · step `run-criteria` · The sentence that the continuous range "decides both discrete boundary values for the differential equation" is garbled. The meaning is recoverable from the model solution.
- **note** · step `bas-pinv` · Full effect credit is reachable via normal equations without the concrete bases the task asks for. The representations are paid separately, so no wrong grade results.
- **note** · task item 1(c) · The residual sign convention (b−Rx₀) is not stated. The rubric accepts a consistent negative.
- **note** · task item 1(b) · The pairs (i)–(iii) are not explicitly named as candidate eigenvalue pairs of a real 2×2 matrix with singular values 25 and 9. The preceding sentence fixes the setting.
- **note** · step `cmp-bound` · The proof is requested ("Beweise") but worth 0.25, and `cmp-range`(1) pays the application without it. A script can skip it and still pass.
- **note** · step `cmp-shift` · The U=V skill is a named goal-1 skill worth 0.25. A script can drop it and still reach 19.75. The range performance protects goal 1.
- **note** · steps `run-markov`, `run-compress` · All of 2(a) (a 4×4 Markov matrix with a Fourier closed form and error) is worth 1 of 20 points. This is a weighting wish and not an error.
- **note** · general · The closing task is a close transfer of the worked examples: S=[[16,15],[15,0]] with σ=25,9, B=[[4,15],[0,−4]], and the t² factorisation given in goal 1. The level is still above exam level because of the proof and case-analysis load.
- **note** · goal "Eigenwerte und Singulärwerte einer quadratischen Matrix vergleichen" · The goal is very dense. The paragraph "Vorzeichen aus Zusatzdaten" has no worked example and is not examined in the closing task.
- **note** · goal "Die Darstellungsmatrix einer linearen Abbildung in den Basen bestimmen, in denen sie besonders einfach ist" · It mentions the Jordan normal form, which belongs to a later goal. It is only a pointer and supports no step.
- **note** · general · The level benchmark rests on inferred exam comparators for the bound/realizability, the pseudoinverse and the Fourier part, because the course links only Quiz 3, Problems 1–3.

Verdict: approved

