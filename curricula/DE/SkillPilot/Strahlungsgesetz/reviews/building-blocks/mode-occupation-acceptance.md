# Acceptance · Wie eine Mode besetzt ist

| | |
|---|---|
| Block | Wie eine Mode besetzt ist (`43a0aa0b-fbe1-5114-b2cc-70ab02c1831a`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:75971ee731c64f869be2bd5caca84394c0141f7072759451fedb39ea46c97bb4` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `mode-occupation-path.md` `sha256:7f4c6f34fd1d197c0aa0602caa91131e4953af2eba25e2561e3c88c04d7a2151`, `mode-occupation-level.md` `sha256:fdcf81ceb11f154d70a47dc5bd039eff5491780a792e399561e31e76db129171`, `mode-occupation-chat-manual.json` `sha256:3cc785a787170dde6791acae554c0dfa281fd33fcde610209ab69c7448f4b44a`, `mode-occupation-chat-autopilot.json` `sha256:bab69eb9eba2544722baaaf2102e34a45c96302c3664b844d34a679e12674ca6` |

The reader’s answer follows unedited.

# Review: "How a mode is occupied" (mode-occupation), M9

## 1. One idea

Yes. The block follows one idea: every further photon brings the same Boltzmann factor q, and there is no upper limit. Goal 1 turns this into P(n), goal 2 turns P(n) into the mean, and the closing task applies both and then changes the occupation rule.

I checked each teaching step against what is available at that point:

- **Goal 1** needs only the Boltzmann factor, the energy steps of a mode, and the fact that probabilities add to 1. The normalisation needs no series formula.
- **Goal 2** needs goal 1 and the tangent approximation of eˣ, which the text explains.
- **Closing task:** item 4b uses weights divided by their sum, which is secured prior knowledge. Nothing relies on a later goal.

## 2. Both editions

Both are correct and equivalent. I compared the big question, both goals, the task, the model solution, all ten steps and both cards, and spot-checked the prior knowledge. Call 3 of the path reading lists no divergence, and I found none. The values I recomputed by hand agree with the texts.

## 3. Closing task

**Numbers.** The steps sum to 10.

- `distribution` covers 4.25 points, of which 2 can be earned without the core. The ceiling is 7.75.
- `mean` covers 5.75 points, of which 3.5 can be earned without the core. The ceiling is 7.75.

Both ceilings are correct, attainable and below the pass mark of 8.

**Counterexample without the distribution derivation.** The script quotes P(n)=(1−q)qⁿ without ratio, weights or normalisation, and gives P(1). It gets "at least two" as 1−P(0)−P(1). It derives the mean correctly and does everything else, using the restart wording in 4c rather than a series of weights.

| Step | Points |
|---|---|
| `one-photon` | 0 |
| `two-or-more` | 0.5 |
| `mean-value` | 2.25 |
| `from-empty` | 0.75 |
| `mean-from-empty` | 0.5 |
| `not-q` | 0.75 |
| `in-pairs` | 1 |
| `at-most-two` | 0.75 |
| `why-minus-one` | 0.75 |
| `hot-limit` | 0.5 |
| **Total** | **7.75, fails** |

The three weights in 4b do not yield the unlimited distribution. A bare "each further photon has probability q" does not derive anything from the Boltzmann factor.

**Counterexample without the mean derivation.** 1a is complete. 1b and item 2 only quote 1/(eˣ−1). Item 3 explains multiple counting without summing anything. 4a substitutes q² into the quoted formula and doubles it. The rest is correct.

| Step | Points |
|---|---|
| `one-photon` | 2.25 |
| `two-or-more` | 0.5 |
| `mean-value` | 0 |
| `from-empty` | 0.75 |
| `mean-from-empty` | 0.5 |
| `not-q` | 0.75 |
| `in-pairs` | 1 |
| `at-most-two` | 0.75 |
| `why-minus-one` | 0.75 |
| `hot-limit` | 0.5 |
| **Total** | **7.75, fails** |

If such a script also wrote the mean as the sum of the "at least n" probabilities anywhere, it would have supplied the core and rightly get `mean-value`. The task expressly requires a derivation for the mean, not one particular method.

**Other correct methods.**

- For the distribution, weights divided by their geometric-series sum earn 10.
- For the mean, the index shift, the derivative of the series, and the sum of tail probabilities each earn 10.

**Small slips.**

- A power-of-ten slip in k_BT in 1a costs at most 0.5 in `one-photon`. Later steps follow through, giving at least 9.5.
- Solving n̄(1+q)=q costs at most 0.5 in `mean-value`. `mean-from-empty` now accepts the learner's own formula, giving at least 9.5. A strict reading of `hot-limit` after carrying this formula into 4a could cost 0.25 more. The script still passes.

## 4. Level

Comparable or above. I accept the level reading's comparison; I did not have the exams themselves. The unaided derivations of an unlimited distribution and its mean, plus the changed occupation rules in 4a and 4b, are not below what the compared 8.044 problems ask. Items 1 and 3 are largely reproduction, so the transfer rests on item 4.

## 5. Chat path

Both runs are complete and sound. Both record empty findings and failures.

| Phase | AutoPilot off | AutoPilot on |
|---|---|---|
| Entry | Correct goal opened, open question asked | Backend goal presented, open question asked |
| Instruction, goal 1 | Mastery saved after the learner derived P(n) and answered exactly, at least and at most | Same; numbers check out |
| Pause | State kept | State kept, goal 2 still active |
| Resumption | New session; due card, then goal 2 | Due card, then goal 2 |
| Instruction, goal 2 | Mastery saved after series, restart, cap, limits and inversion | Mastery saved after series, restart, comparison and inversion |
| Assessment | Full task shown, no help or verdict before hand-in | Same |
| Feedback | 9.75, saved | 10, saved |
| Next step | Learner delegated the choice; next goal started | Area chosen in chat, goal chosen by the backend; flawed recommendation, corrected |

**My own grading.**

- **AutoPilot off:** the only error is the value of q² in "at least two". Everything else earns full points. The rule caps the loss at 0.5, so 9.75 is defensible. The coach's sum check in the feedback is correct.
- **AutoPilot on:** 10 is correct, including the index-shift route in 1b and the alternative form in 4b.

**Follow-up claims.** The shown runs contain no notation finding, so there is nothing to accept or reject there. The explanation for the discarded first runs cannot be checked from this material.

## 6. Fix items

| Item | Status |
|---|---|
| Path reading, blocking: `hot-limit` gave no point for the comparison with photons | **Resolved** in both editions. A script with only the two limits now gets at most 0.25. |
| Level reading, blocking: the same point | **Resolved**, same change |
| Path reading, listed: does "grows without bound, like photons" count? | **Partly settled** for the comparison quarter. The rest is declined; I accept this, since at most 0.25 is at stake. |
| Path reading, listed: `mean-from-empty` with a carried-over formula | **Resolved** |
| Level reading, listed: quoted closed value of the series in `mean-value` | **Declined**, accepted. Setting up the sum of n·P(n) already shows the core, and evaluating it by a known formula is an equivalent method. |
| English comparison | No divergences |
| Chat findings | None recorded |

Nothing blocks approval.

## Remarks
- **note** · two-or-more · The rules do not fix what an arithmetic slip costs here: the step names no partial credit, while "at most 0.5" allows anything from nothing to the whole step. The coach deducted 0.25, which is defensible.
- **note** · hot-limit · The first quarter is loosely worded: "grows without limit" alone is not named as enough for a), while "proportional to T" would accept a wrong prefactor such as twice the photon value.
- **note** · hot-limit · The model solution compares a) with photons explicitly but contrasts b) with them only implicitly; adding "unlike photons" in both editions would remove doubt for a grader.
- **note** · mean-value · The step does not say whether a remembered closed value of the series counts as an evaluated sum; accepting it under the equivalent-methods rule is reasonable.
- **note** · why-minus-one · Item 4c asks for a comparison using both a) and b), but either one earns the comparison quarter.
- **note** · task item 4c · The argument that b) has only plus signs, so the −1 is absent, depends on how the result is written; learners in both chats also wrote it as a difference of two terms that each contain −1.
- **note** · task item 4c · The model solution's "for pairs the same equation with q²" holds for the number of pairs, not for the particle mean defined in 4a, which obeys n̄ = q²(2+n̄).
- **note** · Derive the probability of exactly $n$ photons in a mode · The "at most" questions named in the goal are practised in both chats but not asked in the closing task.
- **note** · task item 1b · Items 1a, 1b and 3 largely reproduce the goal texts, and the second card gives the key justification for 1b, so real transfer rests mainly on item 4.
- **note** · instruction · Before the closing task, the coach rehearsed close variants of it: a mode capped at one photon and the origin of the −1 in both runs, and nearly item 3 itself with AutoPilot on. This lowers the transfer demand for coached learners.
- **note** · instruction · In both runs the coach supplied the reason for "one state per photon number", and the learner was never asked to argue it.
- **note** · next step · With AutoPilot on, the coach recommended "counting modes" as the next thing the learner needed to find out, although those goals were already secured. It corrected this one turn later, before any work was done, and offered another choice.
- **note** · general · The "above" rating for the distribution and the mean rests on an inferred benchmark, since no compared exam problem asks for these derivations directly; "comparable or above" is the safe reading.
- **note** · general · The first chat runs that the test program did not recognise are not shown, so my judgement covers only the two confirmed runs.

Verdict: approved
