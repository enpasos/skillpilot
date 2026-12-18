# Linear Algebra: reading of the Part I factor weights, 18 December 2026

This record holds one reading by Codex (GPT-6.2 Astra), independent of the building session; it follows unchanged. It continues the [reading of the cap](findings-fix-2026-12-18-part-1-cap-reading.md), which was made with reweighted factor steps. Since then the six steps on $C$ and $D$ of the Part I exam `5e762d18` are back at their earlier weights, so that the general consistency work stays protected; the cap in `factor-complete` is unchanged.

The reading confirms the scoring, the omission trial in `app/scripts/testLinearAlgebraUnitsOnClusters.ts` and the Part I row, and finds one wrong ceiling in the paragraph after the table of `assessment-omissions.md` (16.75 where both general entries blank give 16.5). The builder replaced that clause with the reading's wording and took its suggestion for the note in `part-1-quality.md`. Its suggestion to say "erhält für diesen Schritt keine Punkte" in `factor-complete` was not taken, because that sentence keeps the wording it has on `main`.

---

# Independent reading of the Part I exam weights · `5e762d18`

## What was read

On 18 December 2026, Codex (GPT-6.2 Astra), independent of the building session, read the two earlier cap readings first, then the complete German and English task `5e762d18`, its scoring steps and the working-copy changes in the named test and documentation passages. The SHA-256 digests below were computed with `sha256sum`. No tests were run and no files were written.

| File judged | SHA-256 |
|---|---|
| `curricula/US/MIT_OCW/18.06-aligned/json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `c8f4ff2d69653055b2a20c9c610d9d893b05e3ed520335c08f28aa9710927165` |
| `app/scripts/testLinearAlgebraUnitsOnClusters.ts` | `497fc115df25ac4873cb0bab21dba7d24beb17a6ba3fcce259ab88c00c9d47ec` |
| `curricula/US/MIT_OCW/18.06-aligned/reviews/assessment-omissions.md` | `a0ec21bf3bf1ee31fa99d23f1e2a518d245070019f4ff3be5cb32d6a52443fb6` |
| `curricula/US/MIT_OCW/18.06-aligned/part-1-quality.md` | `53af87b2e4d39058dec803fbc552417b28b4562fbbbe2cb49eba1572dbfb6686` |

## Finding requiring correction

**`5e762d18` · certain.** The rubric and omission trial give the intended results. One ceiling in the paragraph after the table in `assessment-omissions.md` is wrong. It says “the general entries blank stop at 16.75 again.” Two blank entries earn zero, giving \(20-1.25-2.25=16.50\). Reaching 16.75 requires the additional 0.25 available for a bare condition equation. The Part I table row already distinguishes the cases correctly. Replace the clause with “the paper stops at 16.50 with both general entries blank, or at 16.75 with only the bare condition equation.”

## Recalculated omission table · `5e762d18`

Item 1 contributes \(0.50+1.25+1.50+0.25+3.75+0.50=7.75\). Item 3 contributes \(0.25+2.25+1+0.25+2.50+0.50=6.75\). In item 2, the six steps on \(C,D\) total \(0.50+0.25+0.25+0.50+1.25+2.25=5.00\), and the two block steps add \(0.25+0.25=0.50\). Thus **15.00 points lie outside the cap**, the maximum is **20**, and the pass mark is **17**. All rows assume full credit on independent work. Confidence is **certain** throughout.

| Case | Calculation | Outcome |
|---|---|---|
| (a) Concrete factor family omitted, general work and both block steps correct | The kernel proof, general \(C^{-1}\mathbf b\) and consistency argument earn \(0.50+1.25+2.25=4.00\) before the cap. \(15+\min(4.00,1.25)=16.25\). | **16.25, fail** |
| (b) Same script, both block steps blank | \(16.25-0.25-0.25=15.75\). | **15.75, fail** |
| (c) Family obtained solely by multiplying out \(CD\) | Product elimination earns no concrete factor-method credit and leaves the cap in force. The general work can still reach the capped subtotal. | **At most 16.25, fail** |
| (d) Concrete factor family complete, both general steps blank or only a bare condition equation given | Both blank give \(20-1.25-2.25=16.50\). The bare equation adds at most \(0.25\). | **16.50 or at most 16.75, both fail** |
| (e) Complete answer with two independent minor slips, correctly followed through | The family counts as present. Each slip costs at most 0.50 once, giving \(20-2(0.50)=19.00\) as a lower bound. | **At least 19.00, pass** |
| (f) Earlier sign slip, correct inference from the zero row, both special solutions of \(D\) given | Forward substitution gives \(c_1=3,\ c_2=-1,\ c_3=11-9-2=0\). The sign slip gives \(11-9+2=4\), so the learner correctly reads the last row as \(0=4\). The explicit exception counts the family as present. Only `factor-substitute`, worth 0.25, can lose credit for this slip. | **At least 19.75, pass** |

## Cap, test and documentation

**Cap — `5e762d18` / `0203cfa6` · certain.** Both languages apply one ceiling to the earned six-step subtotal when the concrete family through the factors is missing. A script showing the particular solution and both homogeneous directions through the factors keeps its earned subtotal, including when a minor slip is carried through. The two block steps are scored separately. The 1.25 ceiling applies to all six steps together even though `factor-complete` itself is worth 0.50. No scoring instruction depends on the superseded weights.

**Test — `5e762d18` · certain.** The new trial names exactly the six capped steps. The test loop subtracts their combined weight and adds `partialCredit` once, giving \(20-(5.00-1.25)=16.25<17\). The existing general-work trial independently gives \(20-(1.25+2.25-0.25)=16.75<17\). The two assertions match the aggregate ceiling in the German and English descriptions of `factor-complete`. Together these faithfully model the worst-case omission score and check the presence of the bilingual cap wording. Classification of an actual script, including the sign-slip exception, remains a rubric judgment.

**Documentation — `5e762d18` · certain.** All current ceilings in the Part I table row check out. An unverified prescribed solution line leaves \(20-3.75+0.50=16.75\). Omitting both checked counterexamples leaves \(20-(2.25-0.75)-(2.50-0.75)=16.75\). Leaving item 3(c) blank gives \(20-1=19\). The paragraph’s historical comparison also adds up under the former weights: \(7.75+6.75+0.75+0.50+1.25=17.00\), or 17.50 with both block steps.

**Small wording suggestions — `5e762d18` · certain.** The `part-1-quality.md` note gives the correct 16.75 ceiling for general work reduced to a bare equation. Adding “with only the bare condition equation” would distinguish that case from a wholly blank response. In `factor-complete`, “does not earn credit for this step” / “erhält für diesen Schritt keine Punkte” would express the zero award more precisely than “does not earn the point” / “erhält den Punkt nicht” for a step worth 0.50. Neither clarification changes a score.

Result: not confirmed
