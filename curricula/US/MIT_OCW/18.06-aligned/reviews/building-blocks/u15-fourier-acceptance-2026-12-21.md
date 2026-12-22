# Acceptance · Fourier: Reihen, Matrix und schnelle Transformation

| | |
|---|---|
| Block | Fourier: Reihen, Matrix und schnelle Transformation (`07506457-ee33-54ff-a79c-2b335a40f0ad`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:4de0384219c08eb863b785832b6cb54109d4dce8bcd93acb5f45e104b4c1dc94` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u15-fourier-path-2026-12-21.md` `sha256:db4583a14a2f1d2ba3b207a40bb0adaf798ae18a1f51fda03182b789ec5d2251`, `u15-fourier-level-2026-12-21.md` `sha256:7dfa57e6ab2311d8c8d7469bd1bd2f2357afbf85837e76718283b6b52678800e`, `u15-fourier-chat-manual.json` `sha256:4f51fbf34d777ddd4636a2b6318df41e6153f076e745d8be57060f457ad9fe4d`, `u15-fourier-chat-autopilot.json` `sha256:fee1e28a8d81223f763ff28b876afea43e4000615afc74f6cc1c8320df226b04` |

The reader’s answers follow unedited.

## Answer

# Review of block u15-fourier ("Fourier: Reihen, Matrix und schnelle Transformation") for milestone M9

**Approval.** I approve the block. The mathematics, the rubric arithmetic, the four criterion-2 ceilings and the German/English equivalence all check out. Nothing is blocking. The remaining points are wording ambiguities in the rubric, thin spots in the chat evidence, and small defects that the follow-up decisions leave unchanged.

**Evidence binding.** All digests (path, level, both chats, computed numbers) carry the same `contentSha256`. Both chat receipts carry the same material fingerprint, rubric revision and task revision as the block. The evidence is therefore bound to the current content.

## 1. One idea

The idea is "expand in an orthogonal basis; coefficient = inner product ÷ squared length". It runs through all three goals:
- Goal 1 applies it to functions.
- Goal 2 applies it to the n sampled values with F_n.
- Goal 3 applies it to the factorization of F_n and the operation count.

No step relies on a later goal. Complex numbers, unitary matrices, block multiplication and permutations come from prior knowledge. Every worked example is correct; I recomputed them all:
- the 50π/48π/2π example;
- F₃ and the recovery of c₀ and c₁;
- the F₄ split with y = (7, 5−4i, −5, 5+4i);
- 2304 against 262144 multiplications, a saving of about 114.

Three paragraphs are not assessed by the closing task: "Momente und Punktwerte", "Wenn Messungen fehlen" and the butterfly-reversal paragraph. They go beyond the goal statements and do no harm.

## 2. Both editions

Call 3 lists no divergence. My spot-check of goal texts, closing task, model solution, scoring, performances and cards found none either. The English tasks, step ids and point values match the German ones. One cosmetic point is in the remarks (the Part III title wording). Resolved.

## 3. Closing task

I recomputed every number in the model solution:
- Item 1: 3, 4, −5, 1, 2; 59π; 11π; 5π; s ∈ {1, 7}, which the expansion route confirms as s²−8s+7=0; 38π; 5π.
- Item 2: w²=(−1+i√3)/2, w³=−1; F₆²=6J; F₆⁴=36I; d=(0,3,0,−2,0,0). I checked F₆d=v componentwise.
- Item 3:
  - y = (7, 5+i√3, 1+i√3, 5, 1−i√3, 5−i√3), confirmed independently by the decimation-in-frequency route (a=(3,3,1), b=(5,w,w²)).
  - Row 4 of the product equals (1, w⁴, w², 1, w⁴, w²), which matches row 4 of F₆.
  - 2²⁶ = 67 108 864 and 53 248.
  - 2^ℓ = 4ℓ has only ℓ = 4.

The steps sum to 5.75 + 8.75 + 5.5 = 20. The criterion-2 report is correct: each ceiling is 20 − 3.5 + 0.25 = 16.75, below 17.

### Counterexample scripts, other methods and slips, per performance

**P1 `closest-trigonometric-combination` (step `fs-closest`)**
- *Omission script:*
  - It gives all five coefficients (`fs-norm` 0.5).
  - It states p and a bare "p is the projection, so nearest" (`fs-closest` capped at 0.25).
  - It gives 59π and 11π (`fs-distance` 0.5), and 5π (`fs-more` 0.25).
  - It gets s = 1, 7 by expanding ‖f‖² − 2(f,q) + ‖q‖², which needs no minimality argument (`fs-backward` 0.5).
  - It gets all g results (`fs-built` 0.5).
  - Total: 2.5 + 8.75 + 5.5 = **16.75**, equal to the declared ceiling and below 17.
  - Using Pythagoras onto {1, cos x} in the s-question does not lift the cap, because the rubric excludes it (it misses sin x).
- *Valid different method:* completing the square earns 1 + 1.5 + 1 = 3.5, so the total is 20.
- *Slip:* writing 2π·9 as 16π gives ‖p‖² = 57π and distance 13π. `fs-distance` loses 0.5, and the drop of 5π stays correct. Total 19.5.

**P2 `orthogonal-fourier-columns` (step `fm-general`)**
- *Omission script:*
  - It proves orthogonality symbolically for n = 6 only (`fm-general` 0.25).
  - It gets `fm-gram` 0.25 and everything else in full.
  - Total: 5.75 + 5.5 + 5.5 = **16.75**.
  - A bare "orthogonal for all n" claim scores 0, so 16.5.
- *Valid different method:* the shift argument S = uS gives (1−u)S = 0 and earns 3.5, so the total is 20.
- *Slip:* c = 1/6 instead of 1/√6 costs `fm-gram` 0.25. `fm-coeff` uses F⁻¹ = F^H/6, not c, so nothing follows on. Total 19.75.
- *Chat check:* the manual submission asserted u≠1 and uⁿ=1 without reasons. The coach gave 1.0 of 1.5 for that share, a fair partial credit.

**P3 `inverse-fourier-on-data` (step `fm-coeff`)**
- *Omission script:*
  - It derives F⁻¹ = F^H/6 and gives d₀ = 0, d₁ = 3, d₃ = −2 with no weights shown for d₁ (capped at 0.25).
  - Everything else is full.
  - Total **16.75**. Guess-and-verify via F₆d = v earns 0 here, so 16.5.
- *Valid different method:* F⁻¹ = F₆J/6 with d₁ = (1/6)Σ wʲ v₍₋ⱼ₎ earns 1.5 + 1.25 + 0.75 = 3.5, so the total is 20.
- *Slip:* mis-signing w̄⁴v₄ as 4+i√3 gives d₁ = 3 + i√3/3. The step scores 1.5 + 0.75 + 0.75 = 3.0, total 19.5.
- *Forward weights:* using wʲ throughout caps the step at 0.25, total 16.75. This yields d₁ = 0, which is visibly wrong, and the rubric names this case explicitly.

**P4 `fft-recombination` (step `fft-combine`)**
- *Omission script:*
  - It gives y′ and y″ (`fft-split` 0.5) and one twiddle product (0.25).
  - It gives the explicit factorization with D and P (`fft-factor` 0.5, `fft-entries` 0.25).
  - It gives the row-4 check, the counts and the reasoning (0.25 each), and a bare y.
  - That is 2.25 for item 3, total **16.75**.
  - The rubric explicitly gives 0 to a general factorization, a row check or a direct F₆c as the combination.
- *Valid different method:* decimation in frequency (a=(3,3,1), b=(5,w,w²), y₁ = 5+w+w²) earns 3.5, with `fft-split` accepted as equivalent. Total 20.
- *Slip:* w·y″₁ = 2−i√3 costs at most 0.5 in the products. y₀…y₂ and y₃…y₅ follow with their own values, so the total is 19.5.

I found no false ceiling. Methods the task requires and the rubric enforces are:
- not multiplying out F₆²;
- not solving a system for d;
- not multiplying directly for y;
- showing the conjugated weights.

Convenient routes that are not required (decimation in frequency, the J route, the expansion route for s) get full credit.

The alternative proof routes in `fm-general` (shift, unitary shift) have no stated point split, and the unitary-shift route uses a fact the course does not teach.

## 4. Level

The level is comparable to the MIT 18.06 Spring 2010 exams, and above them in volume.
- No 2010 paper examines Fourier series, the Fourier matrix or the FFT, and the block links no exams.
- The reader therefore compared constituent skills by exam and problem number: projection, general-n spectral arguments, block factorization, and recovering unknowns from given data.
- The estimated 80–130 minutes is about 1.2–2 times the proportional MIT scale. There is no time limit, and most steps repeat taught patterns.
- The level judgement is inferred rather than matched item by item.

## 5. Chat path

**Manual run (AutoPilot off).**
- *Entry:* the coach offered two goals and the learner chose in chat.
- *Instruction:* I verified each learner computation and the coach's response, including:
  - the F₄ and F₃ tasks;
  - the c = (2,0,4,1) FFT task (y = (7,−2−i,5,−2+i));
  - the n = 8 D and P work;
  - the 5120 against 1 048 576 count.
- *Mastery:* each goal was saved only after learner work, and there was no early verdict.
- *Pause and resumption:* the pause came between goals. The new session resumed at goal 3 with state intact (goals 1 and 2 true). One card was due before goal 3 and one after.
- *Assessment:* the closing task was handed in once, with no hints and one evaluation read.
- *My independent score:* 19.25.
  - Item 1: 5.5. The planned slip ‖g‖² = 36π cost 0.25 in `fs-built`.
  - Item 2: 8.25. The unreasoned u≠1 cost 0.5 in `fm-general`.
  - Item 3: 5.5.
- *Feedback and next step:* matches the receipt. The follow-up question about u≠1 was answered correctly. The learner then chose an area and a goal in chat.

**AutoPilot run.**
- The backend picked goals 1 → 2 → 3 → closing task, and the coach continued.
- Goal-2 practice (Aufgabe 2) covered the general-n proof, F², and missing measurements.
- The closing task scored 20, which matches my independent score.
- The next area was chosen by the learner and the goal by the backend.

I found no failure of any chat phase.

## 6. Fix items and recorded findings

**Readings.** No finding carries the label blocking or fix. The follow-up leaves the listed findings unchanged and gives no reasons, so the content does not resolve any of them. I judged each on its merits and accept the readers' own reasons for non-blocking.

| Item | Position | My assessment |
|---|---|---|
| E1 | `fs-closest`: the 0.25 cap against "projection theorem applied to these data suffices" | Decidable: a bare general rule earns 0.25. Acceptable, but the wording should be sharpened. |
| E2 | `fm-general`: n=6 symbolic proof (0.25) against the same argument with one sentence on general n (full) | Explicit in the rubric. Acceptable. |
| E3 | `fm-coeff`: the forward-sum cap against "a single sign slip is small" | The rubric addresses both cases. Acceptable. The cliff conflicts with the learner-facing "small slip ≤ 0.5" promise only in this one case. |
| E4 | `fft-combine`: whole-submission credit against the cap | The cap names the traceable-pair case. Acceptable. |
| F (path) | Task item 3: "Zeile 4" zero-based convention not restated | Costs at most 0.25. Acceptable. |
| F (path) | Task item 3: w₆ only from item 2 | Item 2 defines it. Acceptable. |
| F (path) | Task item 1: normalisation of the inner product versus the "Momente" paragraph | The interval and data fix the convention. Acceptable. |
| F (level) | Same inner-product point as the path finding above | Acceptable; one remark covers both. |

**Chat records.**
- *Planned-slip finding ("cost 0.75"):* a misattribution by the harness. The slip cost 0.25 (`fs-built` 0.5 → 0.25). The other 0.5 was the separate `fm-general` partial credit. Resolved.
- *Notation finding (Unicode outside TeX in manual turns 0–6):* cosmetic, not a failure. Conversation 2 used TeX throughout. Unresolved, non-blocking.
- *New finding, unrecorded by the harness (AutoPilot feedback):* the headings misstate the subtotals. "Aufgabe 1 (6/6)" should be 5.75 and "Aufgabe 3 (5,25/5,25)" should be 5.5. The rows and the total of 20 are correct.

## Remarks

- **note** · `fs-closest` · The clauses "a correct general projection rule earns 0.25" and "applying the projection theorem to these data suffices for the conclusion" leave a boundary case, such as "p is the projection, hence nearest" without residual moments, to the grader's reading. The text decides it at 0.25, but it should be sharpened.
- **note** · `fm-general` · A proof carried out only for n=6 earns 0.25, while the same argument with one sentence on general n earns full marks. This is explicit but harsh, and partial credit for an unjustified u≠1 is unspecified (the coach gave 1.0 of 1.5).
- **note** · `fm-general` · The accepted alternative routes (shift, unitary shift) have no stated point split, and the eigenvector route needs a fact about unitary matrices that the course does not teach.
- **note** · `fm-coeff` · A single wrong exponent sign that governs the whole d₁ computation costs 3.25 points, against the learner-facing promise that sign slips cost at most 0.5. The rubric states it explicitly and the case is the performance's core, but the cliff is brittle.
- **note** · `fft-combine` · "Evidence from the whole submission counts together" and the cap requiring one traceable nontrivial number pair can be read differently for a script that gives y′, y″, a general rule and a bare y. The cap text names the case.
- **note** · task item 3 · "Zeile 4" is not stated as zero-based in this item; a one-based reading would compare a different row (at most 0.25).
- **note** · task item 3 · The twiddle factors w₆ are given only in item 2; item 3 gives only w₃.
- **note** · goal "Eine Funktion durch Projektionen in ihre Fourier-Reihe entwickeln" ("Momente und Punktwerte") · The paragraph switches to an averaged inner product with squared norms 1 and ½, while the task uses 2π and π and does not restate the inner product. Interval and data fix the convention, but the clash is distracting.
- **note** · general · Level evidence is inferred from constituent skills only, since no 2010 exam covers these topics and the block links no exams. The volume (about 35 requested results, an estimated 80–130 minutes) is above the proportional MIT scale. Goals 2 and 3 have no linked external practice.
- **note** · general · The English part title ("Eigenvalues at work, the SVD and changes of basis") is worded differently from the German ("Eigenwerte, Singulärwerte und Basiswechsel"). This is metadata only and the teaching content is equivalent.
- **note** · card 2 · The back uses w_n without defining it as e^{2πi/n}, and the release condition (after goal 3) is not stated in part B. The chats show the card was due only after goal 3.
- **note** · chat feedback (AutoPilot) · The subtotals in the coach's feedback are misstated (Aufgabe 1 as 6/6 instead of 5.75, Aufgabe 3 as 5.25 instead of 5.5). The per-row points, the total of 20 and the receipt are correct.
- **note** · chat feedback (manual) · The harness finding "slip cost 0.75" is a misattribution: the slip cost 0.25 and the separate `fm-general` partial credit cost 0.5. The coach's grading is correct.
- **note** · chat notation · In the manual run the coach used Unicode symbols outside TeX in turns 0–6. This is cosmetic, and conversation 2 used TeX.
- **note** · chat assessment · Follow-on credit was not exercised in either run. The manual slip had no downstream dependence and the AutoPilot run planned no slip, so follow-through grading rests on my rubric analysis only.
- **note** · chat instruction (manual, goal 2) · Mastery rested on n=3 direct computations. The general-n proof, F², the eigenvalue candidates and the weights-for-d recovery were first required independently in the closing task, whereas the AutoPilot run practiced them. The coach's coverage varies between runs.
- **note** · chat setup · The two runs used different backend builds and course hashes, with identical block content hashes. Card practice was rated "known" by the test program, so the card component itself was not exercised.
- **note** · chat next step · After the block, the offered goals include unrelated early items such as "Verschiebungsvektor zwischen zwei Punkten berechnen". The block's successor goal was listed but not recommended. This is complete for a learner-driven choice.

Verdict: approved

