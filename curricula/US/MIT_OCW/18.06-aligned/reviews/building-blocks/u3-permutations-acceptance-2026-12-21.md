# Acceptance · Transponierte, Permutationen und Symmetrie

| | |
|---|---|
| Block | Transponierte, Permutationen und Symmetrie (`502ed605-a898-56e5-9f81-c4e0222622d4`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:f0b18d9d5163be576e4ad87d4052d645de1c8f54563443c0211d738f5208fa5d` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u3-permutations-path-2026-12-21.md` `sha256:400c833bc13ebc01de835e3a8b8e496a2ef6f562348b1f7a2f5bb0e01130c406`, `u3-permutations-level-2026-12-21.md` `sha256:8f151c3b289026cdc319190fff66fa102a690acf2137cd55383b19aea424a702`, `u3-permutations-chat-manual.json` `sha256:21062a81a27772bccd238678e5ff22375b5349bf193a832ad148a74657a915ac`, `u3-permutations-chat-autopilot.json` `sha256:263bb27bfea8a2df3cba125d8e38d0036d16307a1704357b88852d010c0d6390` |

The reader’s answers follow unedited.

## Answer

## 1. One idea

The block teaches one idea coherently: what changes, and what does not, when rows swap or turn into columns.

- **Goal 1:** gives the transpose, the product rule and the inverse rule. The product rule is derived by an entry argument and checked on S, T. The inverse rule comes from transposing AA⁻¹ = I.
- **Goal 2:** uses the transpose to get P⁻¹ = Pᵀ.
- **Goal 3:** uses P in PA = LU.
- **Goal 4:** reuses the product rule for RᵀR.

The order is sound and no step relies on a later goal. I recomputed every worked number in German and English parts A and B, and they are correct. This covers the Goal 1 comic's S·T and SᵀTᵀ, the Goal 3 examples A and B, and the Goal 4 RᵀR and s − 2 examples.

Two small gaps remain:
- I always transposes to I, and (Aᵀ)ᵀ = A, but neither is stated.
- No worked example combines two swaps into one row order. This is needed for the d = 0 part of item 3.

## 2. Both editions

I spot-checked goals, comics, closing task, scoring text, caps and cards in both languages and found no divergence.

- Call 3 lists none, so nothing is left to resolve.
- Step values, the 16-point sum, the pass mark 13 and the four ceilings are identical in both editions.
- Call 3 calls a 3×3 matrix "4×3" once. This is a slip in the reading, not a divergence.
- The German-only *LR-Zerlegung* remark in the LU prior goal is terminology and does not affect learning or grading.
- The chat walkthroughs were run in German only. English equivalence therefore rests on the text comparison.

## 3. Closing task

I recomputed the whole model solution: shapes 2×2 and 3×3, entry 13, (Mᵀ)⁻¹ = [[1,0],[2,1]], P with rows e4, e2, e1, e3, column order 3, 2, 4, 1, counts 24 and 2, L, U, the row-3 check, d = 0, and a = 4, b = −3, RᵀR, c = −2.

- I checked all six row orders for d = 0. Only 2,3,1 (pivots 1, −2, 1) and 3,2,1 (pivots 3, 2/3, 1) need no further exchange. The rubric is correct and complete.
- The step values sum to 4+4+4+4 = 16.
- The four ceilings recompute: 12.75, 12.5, 12.75 and 12.75, all below 13.

**Counterexample scripts.** Each script is perfect elsewhere and omits the core of one performance.

- **`transpose-rules`:** shapes (0.5, `transpose-shapes`), 13 by both routes (1.5, `transpose-entry`) and the matrix [[1,0],[2,1]] (1, `transpose-inverse`), but the inverse rule is only stated.
  - `transpose-reason` scores 0, and the item-1 cap limits the item to 0.75.
  - Total 12 + 0.75 = 12.75. The ceiling is true.
  - Item 4's (RᵀR)ᵀ = Rᵀ(Rᵀ)ᵀ shows the reversal, but the cap also fires on the missing inverse derivation.
- **`permutation-matrix`:** correct P, Pᵀ with check, 24 and 2, but a bare or unjustified "3,2,4,1", or a repeated row order.
  - The column step scores 0, and the three-skill cap limits item 2 to 0.5.
  - Total 12.5, which equals the ceiling.
  - Omitting only the count gives 15.5, a pass. The label "und zählen" therefore overstates what is indispensable. The ceiling covers omission of the whole performance and is not false.
- **`pa-lu`:** correct P (`palu-exchange` 0.25) and d = 0 with order (`palu-backward` 0.25), but bare L and U.
  - `palu-lower` 0.25 and `palu-upper` 0.25 fall under the 0.25 shared cap.
  - Total 12.5 + 0.25 = 12.75. The ceiling is true.
  - A script with elimination notes and multipliers but no product check scores 12.75 under the strict reading and up to 16 under the lenient one (see Fix items).
- **`symmetry`:** a = 4, b = −3 (0.75), RᵀR(c) (0.5) and c = −2 (0.25) are correct, with no general argument.
  - The group cap limits item 4 to 0.75.
  - Total 12.75, which equals the ceiling.

**Valid different solutions, scored in full.**
- Deriving the inverse rule from M⁻¹M = I (`transpose-reason` 1).
- Showing the full product LU (`palu-upper` 3.25).
- A general entrywise proof of symmetry with arbitrary columns rᵢ·rⱼ = rⱼ·rᵢ (`symmetric-proof` 2.5).
- The order 3,2,1 for d = 0 (`palu-backward` 0.25).
- Pᵀ described as the matrix that undoes the row order (`permutation-inverse`).

**Small slips.**

| Slip | Cost | Total |
|---|---|---|
| (3,1) entry of AB misread | −0.5 in `transpose-entry` | 15.5 |
| Sign error in (Mᵀ)⁻¹ | −0.5 in `transpose-inverse`; `transpose-reason` keeps its point | 15.5 |
| U₃₃ wrong, honest check shows the mismatch | −0.25 (whole `palu-upper` U part); proof and check kept | 15.75 |
| c² + 9 | −0.5 in `symmetric-product`; c = −2 unaffected | 15.5 |
| c = 2 (the slip in the manual chat) | −0.25 in `symmetric-diagonal` | 15.75 |
| P written for 4,2,3,1 with no other trace of the mapping | item 2 capped at 0.5 | 12.5, a fail |

The last row is a tension with the learner-facing promise that small slips cost at most 0.5 per step. With the mapping stated in words, the loss is at most 0.5 and follow-through with the learner's own P keeps full credit. Without any trace, the cap is needed to stop an arbitrary P from bypassing the translation skill. I accept this as deliberate.

**Criterion-2 numbers.** They hold: `met: true`, no findings, and my recomputation agrees.

## 4. Level

I accept "comparable" as the level reading states it.

- No MIT 18.06 Spring 2010 item examines these four skills as a package.
- The comparison rests on constituents, for example Quiz 1 1(b), Final 1(a), 3, 5(b), 6(a) and 9(b), and Quiz 2 2(b). It is not an "above" claim.
- The estimate is 26–42 minutes, about 43–70 % of one quiz, which I find fair.
- The caveats are real: Final 1(a) lies outside the square-invertible class, and symmetry is always given in the papers.
- I verified none of the exam content myself.

## 5. Chat path

Both walkthroughs run through entry, instruction, pause, resumption, assessment, feedback and next step. Both have no findings, and the checks passed (28 and 30).

**Manual mode**
- The learner chooses each goal. The offers match the prerequisite structure.
- The pause and resumption return to the PA = LU goal, and state is kept.
- The late-swap case is demanded before mastery.
- The closing task is given without hints before hand-in.
- I rescored the submission at 15.75, as the receipt shows. The planned slip (c = 2) costs exactly the 0.25 `symmetric-diagonal` step.
- The next goal is chosen in chat.

**AutoPilot**
- The backend chooses the sequence. The coach withholds mastery of PA = LU until the late swap is shown.
- The submission is 16/16, which I confirmed.
- The area is chosen by the learner and the goal by the backend.

**Weaknesses (none a failure)**
- The slip had no consequential follow-on work, and AutoPilot ran no slip. No alternative method was exercised in chat.
- Cards were rated "known" by the test program, so card content was not truly walked.
- In both modes the coach marked the permutation goal mastered without practising counting, although the closing task scores it.
- Goal 4 mastery rested on re-stating a proof the coach had just given.
- Two coach phrasings are loose (see remarks).

## 6. Fix items

The readings carry no blocking or fix items, and the follow-up leaves the listed findings unchanged without comment. I treat the listed findings as "neither resolved nor declined" and decide each myself.

| Listed finding | Resolved? | My decision |
|---|---|---|
| `palu-upper`: derivation versus product check (12.75 versus 16) | No | The ceiling for whole-performance omission is intact, and "belegt beides" supports the strict reading. I accept the reader's reason as non-blocking, but the wording should be tightened. |
| `symmetric` cap and proof ambiguity | No | The text "Spezialfall" settles it. The reader's "14.5" is an arithmetic error: 12 + 1.5 = 13.5. A lenient grader could therefore pass a script with no proof. This is non-blocking because the cap text is explicit. |
| `permutation-build` cap versus small slip | No | Deliberate anti-bypass design. I accept it as non-blocking and note the tension. |
| `permutation-inverse` / `permutation-columns` have no sub-split | No | A script with Pᵀ but no check still scores 14.75 or more, so it does not decide pass/fail. Non-blocking. |
| "ohne M zu berechnen" has no scoring consequence | No | Worth at most 1 point. Non-blocking. |
| Check-row wording ("rückgängig wird") | No | Row 3 is the only changed row, and the rubric says so. Non-blocking. |
| "frei" for the row order | No | Only two of six orders work, but each stated order is checked on its own. Non-blocking. |

## Remarks

- **note** · `palu-upper` · A script with correct elimination notes and multipliers but no product check scores 12.75 under the strict reading and 16 under "dieselbe Beziehung zählt in der Herleitung". The strict reading is the more coherent one, but the text should say which. The 3.25-point block for L and U is also heavy relative to the other steps.
- **note** · `symmetric-proof` · The cap lifts on "allgemeines Argument erkennbar", but the proof is all-or-nothing 2.5. A vague general hint could avoid the cap and still score 0 for the proof, giving 13.5, a pass. The path reading's "14.5" is an arithmetic slip (the sum is 13.5).
- **note** · `permutation-build` · A mis-transcribed P (for example 4,2,3,1) with no written mapping caps item 2 at 0.5 and the total at 12.5. This sits against the learner-facing "small slip ≤ 0.5". It is explicit in the rubric and avoidable by stating the mapping in words.
- **note** · `permutation-inverse` · The 1.25-point blocks here and in `permutation-columns` have no stated split between matrix and check, or between order and reason. Partial scores are unspecified, but pass/fail is unaffected.
- **note** · `transpose-inverse` · The task says "ohne M zu berechnen", but a script that computes M and inverts Mᵀ directly has no stated consequence in the step text.
- **note** · task item 3 · "A row of PA in which an elimination step is undone" could be read to include row 2, whose multiplier is 0. The rubric accepts only row 3 or the full product, and a careful learner picks row 3.
- **note** · task item 3 · "wähle frei" suggests more freedom than exists, since only 2 of 6 orders work. The requirement "ohne weitere Vertauschung" fixes the check.
- **note** · `permutation-count` · The performance label "und zählen" overstates what is indispensable. Omitting only the 0.5-point count still passes at 15.5. The declared ceiling for the whole performance is correct.
- **note** · goal "Mit Zeilenvertauschungen als $PA = LU$ zerlegen" · No worked example combines two swaps into one row order, though item 3's last part needs it (worth 0.25). The existence claim for PA = LU is stated without proof.
- **note** · goal "Zeilen mit Permutationsmatrizen umordnen" · Counting, including the fixed-row count that item 2 scores, is outside the "kann" sentence. Neither chat run practised it before mastery was saved. The diagonal ones in PᵀP are left implicit.
- **note** · goal "Produkte und Inverse transponieren" · Iᵀ = I and (Aᵀ)ᵀ = A are used but not stated. This is baseline and minor.
- **note** · chat phase instruction (manual) · The coach's "Umkehrung der Zeilenreihenfolge" for the column order is ambiguous (inverse permutation, not reversed list). Separately, "erst damit ... beidseitige Inverse" contradicts the course's one-sided suffices for square matrices, and the AutoPilot coach accepts the one-sided argument.
- **note** · chat phase instruction (AutoPilot) · The coach praises the learner for finding the order reversal "selbstständig" after its own format hint and after the learner said the proof was still missing. The independence is overstated.
- **note** · chat phase instruction (Goal 4) · The coach gives the full proof of RᵀR symmetric before asking the learner to explain it, so mastery rests on recall.
- **note** · chat phase feedback · The planned slip (c = 2) had no consequential follow-on work, AutoPilot ran no slip, and no alternative method was exercised. Fair handling of follow-on errors and alternatives is therefore checked only by my scoring above.
- **note** · cards · The cards were opened and rated "known" by the test program in the learner's place, so their use by a learner was not walked. The four cards themselves are correct and consistent with the goal texts.
- **note** · general · The level reading rests on constituent items. No exam item examines exchange tracking, counting or symmetry proof, and the Final 1(a) comparator lies outside the goal's class. It makes no "above" claim.
- **note** · general · Call 3 mislabels a 3×3 matrix as "4×3". Harmless, and it is not a divergence between the editions.

Verdict: approved

