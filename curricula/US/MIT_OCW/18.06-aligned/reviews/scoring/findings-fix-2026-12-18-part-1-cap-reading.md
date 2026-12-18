# Linear Algebra: reading of the Part I cap and its re-reading, 18 December 2026

This record holds two readings by Codex (GPT-6.2 Astra), independent of the building session. Both follow unchanged.

1. The reading of the cap in the step `factor-complete` of the Part I exam `5e762d18`, which protects the concrete solution family through the factors (`0203cfa6`). It confirms the omission table and the documentation, and finds one false failure: a minor slip that makes $D\mathbf{x} = \mathbf{c}$ inconsistent, followed through correctly, triggered the cap.
2. The one re-reading after the builder added a grading sentence for that case. The builder chose a grading rule instead of the first reading's suggested instruction to the learner, because that instruction would give away part of the result during the exam. It confirms the step.

The wording suggestion of the re-reading, to name the forward substitution with $C$ in the omission row, was taken.

---

# Independent reading of the Part I scoring cap · `5e762d18`

## What was read

On 18 December 2026, **Codex (GPT-6.2 Astra), independent of the building session**, read finding 2 of the correction reading first, then the complete German and English task, worked solutions, scoring steps, maximum and pass mark for `5e762d18`. I compared the working-copy changes in the catalog and the four named documentation passages. The following SHA-256 digests were computed with `sha256sum`. Paths are relative to `curricula/US/MIT_OCW/18.06-aligned/`.

| File judged | SHA-256 |
|---|---|
| `json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `6565d66bd5063a5a16e4d22914d389e1fe1f7fe70fd08829decd8fdd606946a1` |
| `reviews/assessment-omissions.md` | `6f5ef05bf3c909374f0bbbc814ba0a60bae9b34ff88fec00c07f95e5b2367c4c` |
| `course-quality.md` | `cebf5f5bf2a4b7e913aa45136e3cee1db1c03e6ac485c101e1b261afc6cad6f3` |
| `part-1-quality.md` | `97ee7c08807b858ac002d90575b2af739984654cf9c2393e5094ff9b31d105d3` |

**The cap closes the reported passing submission.** Its maximum is now **16.25/20** with full block credit. One grading conflict remains in both languages. A single sign slip can make the transformed system inconsistent. A learner who correctly follows that value through has no concrete family to present, which triggers the cap.

## Recalculated scores for `5e762d18`

Item 1 totals \(0.50+1.25+1.50+0.25+3.75+0.50=7.75\). Item 3 totals \(0.25+2.25+1+0.25+2.50+0.50=6.75\). In item 2, the six \(C,D\) steps total \(0.75+0.75+0.50+1.25+0.50+1.25=5.00\), and the two \(M\) steps add \(0.25+0.25=0.50\). These give the stated maximum of **20** and leave **15** points available outside the six capped steps. The pass mark is **17**.

| Submission, with full credit on independent work | Calculation | Result |
|---|---|---|
| (a) No concrete family through the factors. The kernel proof, general \(C^{-1}b\), consistency argument and block work are correct. | The three general performances earn \(0.75+0.50+1.25=2.50\) before the cap. The total is \(15+\min(2.50,1.25)\). | **16.25, fail** |
| Same submission with both block steps blank | \(7.75+6.75+1.25\) | **15.75, fail** |
| (b) The concrete family comes solely from multiplying out \(CD\). | The product work earns zero in `factor-special`, `factor-substitute` and `factor-complete`. The six-step ceiling still gives \(15+1.25\). | **16.25, fail** |
| (c) `factor-general` and `factor-condition` blank, concrete family and all other work complete | \(20-0.50-1.25\) | **18.25, pass**, as permitted |
| (d) A concrete family is obtained through the factors and contains two independent minor slips, both followed through. | Each slip costs at most 0.50 once. The family counts as present, so the minimum is \(20-0.50-0.50\). | **At least 19, pass** |

**Documentation — `5e762d18`. Certain.** The Part I row and the paragraph after the table in `assessment-omissions.md`, the `course-quality.md` sentence and the `part-1-quality.md` note give the correct disposition of the original omission. Before the cap, the reported script earned \(7.75+6.75+2.50=17\), or \(17.50\) with block credit. The other Part I ceilings also check out. An unverified solution line leaves at most \(20-(3.75-0.50)=16.75\). Omitting both checked counterexamples leaves at most \(20-(2.25-0.75)-(2.50-0.75)=16.75\). Leaving item 3(c) blank gives \(20-1=19\).

## Grading finding

**`5e762d18` / `0203cfa6` — A minor slip can trigger the missing-family cap despite correct follow-through. Certain.** Suppose a learner correctly obtains \(c_1=3\) and \(c_2=-1\), then writes \(c_3=11-9+2=4\). The correct last calculation is \(11-9-2=0\). Using their own value, the learner correctly reads the last row of \(Dx=c\) as \(0=4\) and concludes that the system has no solution. They can still derive both special solutions from \(D\), prove the kernel identity, derive the general \(C^{-1}b\) and justify the general consistency condition.

Those four correct steps alone earn \(0.75+0.75+0.50+1.25=3.25\). Even assigning zero to `factor-substitute` and `factor-complete` would leave **18.25/20** with full credit elsewhere. Yet the literal cap cuts the four correct steps to **1.25 combined** and the paper to **16.25/20**. Its minor-slip exception requires a family to be present. Here the absence of a particular solution follows directly from the sign slip. The task-wide rule says that follow-on errors cost no further points.

**What would fix it.** Add a recovery instruction in both languages for this case. If the learner’s computed \(c_3\) is nonzero, have them record what the zero row implies for their value, then continue the requested family calculation with \(c_3=0\) and their own \(c_1,c_2\). The grader can then count the arithmetic slip once and still require the particular solution and both homogeneous directions. A blanket exemption for an answer of “inconsistent” would reopen the omission.

**Scope and evidence — `5e762d18` / `0203cfa6`. Certain.** Both languages identify the same six steps: `factor-reason`, `factor-special`, `factor-substitute`, `factor-complete`, `factor-general` and `factor-condition`. Both expressly exclude `factor-block` and `factor-block-special`. The grader applies one ceiling to the earned subtotal. It adds no credit, creates no second deduction, and gives a family obtained solely from \(CD\) no route around the method requirement. Under the literal cap, a pass therefore supplies evidence of the concrete factor solve for `0203cfa6`. The unresolved error is a false failure under the follow-through rule. It affects both languages and requires a grading clarification beyond an editorial wording change.

Result: not confirmed

---

# Independent re-reading of the Part I scoring cap · `5e762d18`

## What was read

On 18 December 2026, Codex (GPT-6.2 Astra), independent of the building session, read `h-result.md` first as the record of the cases to reproduce. The judgment covers the complete German and English `factor-complete` step, read with the task-wide rules for minor slips and follow-on errors, and the Part I row of `assessment-omissions.md`. The SHA-256 digests below were computed with `sha256sum`. Paths are relative to `curricula/US/MIT_OCW/18.06-aligned/`.

| File judged | SHA-256 |
|---|---|
| `json/US_MAS_U_SKILLPILOT_LINEAR_ALGEBRA.de.json` | `440aebb611d7319891f818064fa332ce203250e3842f62352482e0d557deb94f` |
| `reviews/assessment-omissions.md` | `6e95c7a5df2e8ab31e3cb0865e5e67f367195878b0d507fceebcc683fed35154` |

## Findings

**1. The sign-slip case passes with at least 19.50/20.** `5e762d18` · certain. Forward substitution gives \(c_1=6/2=3\), \(c_2=-4+3=-1\), and \(c_3=11-3(3)+2(-1)=0\). Reading h’s script writes \(11-9+2=4\) in the last step. With that value, the last row of \(D\mathbf x=\mathbf c\) reads \(0=4\), so the learner correctly concludes that their system has no solution. They also obtain both homogeneous directions from \(D\): \((-3,1,0,0)\) and \((2,0,1,0)\). This meets all three conditions of the new sentence. The cap stays at 1.25 and does not apply to this script. With all independent work correct, the single sign slip costs at most 0.50 once. The total is therefore at least \(20-0.50=19.50\), above the pass mark of 17. The rubric permits a smaller deduction, so 19.50 is a lower bound.

**2. The best script omitting the concrete factor work still earns 16.25/20.** `5e762d18` / `0203cfa6` · certain. The six \(C,D\) steps carry \(0.75+0.75+0.50+1.25+0.50+1.25=5.00\) points. Item 1 contributes 7.75, item 3 contributes 6.75, and the two \(M\) steps contribute \(0.25+0.25=0.50\). That leaves \(7.75+6.75+0.50=15.00\) available outside the cap. A bare claim of inconsistency, an arbitrarily chosen wrong \(\mathbf c\), or a \(\mathbf c\) obtained by eliminating on \(CD\) supplies no identifiable slip in forward substitution with \(C\). Even a correct observation that \(0=c_3\) is impossible for the claimed value cannot supply the missing calculation. The grader can judge the written work. If it actually shows the same sign slip and factor reasoning as in finding 1, private intent cannot distinguish the two scripts.

**3. All four cases from reading h retain their scores.** `5e762d18` · certain. Each calculation assumes full credit for the independent work.

| Case | Recalculation | Outcome |
|---|---|---|
| (a) General factor arguments only, concrete family omitted | \(15+\min(0.75+0.50+1.25,\ 1.25)=16.25\) | Fail |
| (b) Concrete family obtained solely from the product \(CD\) | \(15+1.25=16.25\) at most, attainable with the general arguments | Fail |
| (c) `factor-general` and `factor-condition` blank, concrete work complete | \(20-0.50-1.25=18.25\) | Pass |
| (d) Concrete family through the factors, two independent minor slips correctly followed through | \(20-2(0.50)=19.00\) at minimum | Pass |

With both \(M\) steps also blank in case (a), the ceiling is \(16.25-0.25-0.25=15.75\), as the Part I row records.

**4. German and English give the grader the same decision.** `5e762d18` · certain. Both require a minor slip in forward substitution that produces \(c_3\ne0\), a correct inference from the zero row using the learner’s own \(\mathbf c\), and the special solutions of \(D\). The conditions are cumulative. The Part I row accurately summarizes the exception. No grading correction is needed.

**Small wording suggestion.** `5e762d18` · certain. For someone reading the table alone, “a minor slip in forward substitution with \(C\)” would identify the required source of the slip more precisely than “a minor slip in \(\mathbf c\).” The scoring step already supplies that precision in both languages.

Result: confirmed
