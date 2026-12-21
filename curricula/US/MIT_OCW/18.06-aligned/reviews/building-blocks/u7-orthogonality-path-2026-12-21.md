# Reading of the path · Orthogonale Vektoren und Unterräume

| | |
|---|---|
| Block | Orthogonale Vektoren und Unterräume (`073299b6-59a3-596e-83b0-338a771d4480`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:9c480eb80484315dcbda05b65c4cd34a3e211af332c555eaf956f4cd8b6304d6` |
| priorKnowledgeSha256 | `sha256:3634b906c7c4c38163cc92ed0c445d60f6a0f0b74a3eeb152913ae7ba165f49e` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5), independent of course construction |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, high effort, no tools. A fresh independent reading of the original materials, initial responses and objections. The first solution was obtained before disclosure of the scoring packet. The second reading includes that solution and both language editions. |
| Original call · blind | `sha256:9b7643998111edb58f745c4c1a5c061946060871686daa8a97b943b25851016d` |
| Original call · english | `sha256:40a055697c6895cde0c46ca960840a1c6d3783265b74cd291816fb7ea42e76cf` |
| Original call · level | `sha256:a51a58ae231e6800d13a874606f69a9a887bb0ec0a7f4488fa1aabc495580115` |
| Original call · path | `sha256:48f7d11251652939400981e557e5c87ac55d5df5326ff97adba110198cb84749` |
| Original review · level | `sha256:ebd9a98138898967c3c80a61e4b795ac73ba64b1c678a50eb4a3d58c161b4b9b` |
| Original review · path | `sha256:5644daedc0bedc1d7baae3a7edeeb6f339e46368af63ac7004f4df050d825be8` |
| Objections and screening | `sha256:1e1a422d6cd076f7c732dc711d14904a4bfabcc56599fd5baebd6cd179febb03` |
| Original file inventory (canonical JSON) | `sha256:32cb182813b39b8284856d545a31b457d4843dcb2e0495fd15520be42b3d60e7` |
| Second reading receipt | `sha256:81c7371a11cf7a546dd59b9d3f6c2d59158e172a1e7211a5682e5df38d048aa0` |

The complete second answer follows unedited.

## Path and independent solution

**Scope.** No section of additional prior knowledge for the closing task only is present in this packet. The task therefore rests on the four goals plus the 26 listed prior goals, and I found no use of reserved material. The practice links point to MIT 18.06 material and are links only. I did not evaluate that content.

**Path (goal, step, first use of prior knowledge, carrier, explicit step to the method).**

| Goal (step) | Prior knowledge at first use | Carrying example | Example to method |
|---|---|---|---|
| 1 Test two vectors (54) | Dot product, linear combination (listed) | Identity ‖x+y‖² = ‖x‖² + 2xᵀy + ‖y‖² derived first. Then x=(4,−2,1), y=(2,5,2): dot 0, squared lengths 21, 33, 54. z=(0,1,3): dot 1, excess 2. h=3 with squared lengths 6, 45, 51. | Explicit: general identity precedes the examples. |
| 2 Two subspaces (55) | Dimension, independence, subspaces (listed) | Bilinear expansion stated. Plane (1,3,0), (0,1,1) against line (3,−1,1): products 0 and 0. W shares s₁ (self-product 10). R⁴ parameter test gives h. | Explicit: criterion first, then the check on a general vector. |
| 3 Four subspaces (56) | Matrix times vector by rows, nullspace, transpose, four subspaces (listed) | Row-dot reading of Ax=0 for general A, repeated for Aᵀ. The 4×3 A has nullspace (3,1,0) and left-nullspace basis (4,−2,1,0), (3,−1,0,1). Extra-row example: (2,2,−1,1) fits, (0,0,0,1) does not. | Explicit. The half "an added row cannot enlarge the kernel" is not stated and follows from the nullspace definition. |
| 4 Complement (57) | Special solutions, rank, dimension, goal 2's independence fact | B=[[1,0,2,−1],[0,1,1,1]] gives (−2,−1,1,0), (1,−1,0,1). R³ complement is 3x−y+z=0. R² split (5,0)=1·(1,2)−2·(−2,1). | Explicit through r+(n−r)=n. The text gives only the necessary direction for "all of V⊥ only when dimension n−dim V". The needed converse follows from the listed dimension goal (d independent vectors in a d-dimensional space are a basis). |

I rechecked every number in the goal texts, comics and alt texts. All are correct: the 14/6/20 and 5/30 comic data, t=2 with 26, the comic matrices (rank 2, y=(1,1,−1), yᵀb=3), and the comic complement vectors (−3,1,1,0), (2,−1,0,1).

**Independent verification of the closing task (calculation C1).**
- **Item 1.**
  - uᵀv=2k+1, so k=−1/2 and v=(−1,1,4,3).
  - ‖u‖²=18 and ‖v‖²=27.
  - u+v=(0,4,2,5) gives 45=18+27.
  - uᵀw=−2, so the difference is −4, and 20−18−6=−4 confirms it.
  - The unit vector is (1/(3√2))(1,3,−2,2).
  - The zero vector is the only one: self-orthogonality forces Σxᵢ²=0.
- **Item 2.**
  - The four products are 0, 0, c+1, 0, so c=−1.
  - a·s₁+b·s₂=(a,a+b,−b,2a+b) lies in W when b=−2a, giving (1,−1,2,0) with squared length 6.
  - The dimension argument is 2+3>4 for orthogonal spaces.
  - The lines through (1,0) and (1,1) have dot product 1.
- **Item 3.**
  - Bx₁=Bx₂=0 (all six row products 0).
  - r₃=3r₁−r₂, so the rank is 2.
  - 2r₁−r₃=(0,1,2,1) has product 0 with x₁.
  - p: 0 and 0. q: 0 and −2, so p fits and q does not (p=r₁+r₂).
  - Bᵀy=3r₁−r₂−r₃=0.
  - yᵀ(0,2,1)=−3, so there is no solution.
  - The pairs are N(B)⊥C(Bᵀ) in R⁴ and N(Bᵀ)⊥C(B) in R³.
  - Both general identities hold: (Mᵀu)ᵀx=uᵀMx=0 and yᵀMz=(Mᵀy)ᵀz=0.
- **Item 4.**
  - The condition is 2x₁+3x₂−x₃+4x₄=0, with basis (−3/2,1,0,0), (1/2,0,1,0), (−2,0,0,1), each checked orthogonal to v.
  - The dimension sum is 1+3=4.
  - (c,3,4,7)·x₁=c−2 and ·x₂=4−2c, so c=2 and (2,3,4,7)=−r₁+3r₂.

**What the first (blind) reader did.** The blind reader had only part A and the prerequisite texts. It solved all four items correctly and arrived at the official results by methods taught in the path. Everything it used is available at its point of use, so a learner who followed the path could do the work. Its errors were wording only:
- It glossed "both relationships" in item 3 as the two kernel equations. Those are premises, and its own proof nevertheless covers both orthogonalities.
- It wrote "kills" for the effect of q on x₂, after correctly computing −2.
- It left a variable out in "dim S + dim ≤ 4".
- It called the S⊥ route and elimination "excluded for the c-question". Item 2 requires the four products, item 4 forbids solving for weights, and elimination is excluded only in the p/q sub-question.

**Cards.** There are three cards per edition, with deck 2 positions 1–3. Each has a single origin: goal 1 (step 54), goal 3 (step 56) and goal 4 (step 57). DE and EN are locked through 53, 55 and 56 respectively, then released through 115. Withholding the origin alone keeps each card locked. No card has joint origins, so no deferral rule applies. Card content matches the taught goals and uses nothing from later goals. Goal 2 has no card. The test shows unlock order only, no schedule or timestamps.

## Grading and alternatives

**Rubric arithmetic (C2).** Item totals are 4.25, 4.5, 5.75 and 5.5, which sum to 20, with pass mark 17. Each ceiling equals 20 minus the group plus its partial points, and each is 16.75. The inner splits sum correctly (1.75=1.25+0.5, 3.5=0.25+2+0.5+0.75, 1.5=0.25+1.25, 2.25=0.25+2, 4.5=0.5+0.75+3.25).

**Blind ledger.** The blind work earns 20/20.

| Step | Earned | Step | Earned |
|---|---|---|---|
| orth-backward | 1.75 | perp-row | 1.5 |
| orth-pythagoras | 0.5 | perp-new-row | 0.25 |
| orth-difference | 1.5 | perp-left | 1.5 |
| orth-unit | 0.25 | perp-solvable | 0.25 |
| orth-zero | 0.25 | perp-pairs | 2.25 |
| sub-backward | 3.5 | comp-basis | 4.5 |
| sub-line, sub-dimension, sub-meet, sub-lines | 0.25 each | comp-largest, comp-double, comp-split, comp-rowspace | 0.25 each |

The explicit application of the row argument to Mᵀ earns perp-pairs in full. The blind work passes.

**Named performances.** "Blank" means the whole group left empty. "Partial" means the strongest permissible work with the core absent.

| Performance (goal) | Core | Alternative route (verified) | Blank | Strongest partial (script, steps, points, total) | Slip |
|---|---|---|---|---|---|
| 1 vector-orthogonality-and-lengths (goal 1) | Parameter condition from the dot product of the given pair, plus the link between dot product and squared lengths | 4k+2=0 from the squared-length difference. Expanding gives (1+2k)²+45−18−(4k²+26)=4k+2. Full 20. | 15.75 | Bare k=−1/2, probe, cross term, unit, zero: 0+0.5+1.5+0.25+0.25=2.5, capped to 1, so 15.75+1 = **16.75**. Variant with no link: 1.75+0.25+0.25=2.25, capped to 1, same total. | 3−8+6 written as 2 gives k=−1, ‖u+v‖²=46≠48, and the script concludes "fails". orth-backward loses 0.5, so **19.5**. The cap is not triggered. |
| 2 generator-pair-test (goal 2) | All four generator-pair products plus the bilinear transfer to whole spaces | Product matrix SᵀT=[[0,c+1],[0,0]] with the expansion. Full 20. | 16.5 | A recognisable setup only, or a bare c, or a full table without the transfer: sub-backward capped at 0.25. 16.5+0.25 = **16.75**. | s₁·t₂ written as c+3 gives c=−3. The pair check loses 0.5, so sub-backward 3.0 and **19.5**. |
| 3 four-subspaces-orthogonality-proof (goal 3) | Row (column) products vanish, hence every combination, applied to both pairs | Identity route (Mᵀu)ᵀx=uᵀMx=0 and yᵀMz=(Mᵀy)ᵀz=0. Full 20. | 14.75 | General argument for one pair only: perp-row 1.5 + perp-left 0.25 + perp-pairs 0.25 (naming) = 2.0, so 14.75+2 = **16.75**. Numbers only plus naming: 0.75, so 15.5. Without naming: 15.25. | A sign slip in 2r₁−r₃ gives (0,−1,2,1) with product 4, so the check loses 0.25. perp-row 1.25 and **19.75**. Swapping the R³/R⁴ labels costs the 0.25 naming, also 19.75. |
| 4 complement-basis (goal 4) | Complete, justified basis of N([2 3 −1 4]) of dimension 3 | Parametrisation x₁=(−3x₂+x₃−4x₄)/2. Full 20. | 15.5 | Condition 0.5 + correct directions 0.75, a bare list: 1.25. The four 0.25 steps hold. 15.5+1.25 = **16.75**. | Sign slip (1/2,0,−1,0) in a visible derivation: comp-basis 4.0. comp-largest is scored on the script's own basis, so **19.5**. |

**Checks across these probes.**
- **Cited evidence versus the core.**
  - Performance 1: a probe at an unexplained k does not derive the parameter condition.
  - Performance 2: the bilinear transfer is absent, so the four-pair evidence alone is capped.
  - Performance 4: a bare list shows neither orthogonality checks nor independence. The same list with three verified independent directions, rank one or a quoted dimension 3, is route (c) of comp-basis and then scores in full. Such a script has not omitted the core.
  - Performance 3: a general proof for one pair logically covers the other pair by substituting Mᵀ. The rubric and the task require that explicit step, so 16.75 is a bound resting on one stated line. The first reader's wording overstated this.
- **Overlapping requirements.** The same row argument earns perp-row 1.25, perp-left 1.25 and perp-pairs 2.0, a total of 4.5. A B-structural argument counts as general in perp-pairs. A script whose arguments contain numbers only meets the 0.75 cap.
- **Combined errors.**
  - Two independent slips (k in item 1 and c in item 2): 20−0.5−0.5 = **19.0**, with no cap.
  - A simplifying slip: reading v with zero entries collapses the free-direction work. The carry-forward clause then withholds follow-on credit, and the amount is unspecified.
  - A persistent misconception such as "meeting only in 0 suffices": sub-backward is lost and a script falls to at most 16.5.
- **Cumulative omission.** Twelve 0.25-point steps are separately asked and not protected: orth-unit, orth-zero, sub-line, sub-dimension, sub-meet, sub-lines, perp-new-row, perp-solvable, comp-largest, comp-double, comp-split and comp-rowspace. Omitting all of them gives 17.0, exactly the pass mark. Six of them together give 18.5.
- **Unprotected cross-term.** A script that gets k and the probe right but finds the difference by adding vectors scores 0 on orth-difference and totals 18.5. The task forbids adding.

## Language comparison

I compared both full editions: the big question; the four goals with every example, image and comic (alt text, panels, core idea, stumbling block, pilot's question and answer); the lecture links; all 26 prior-knowledge texts and IDs; the closing task and its rules; part B; and the cards. I report each check once.

| Area | Check | Result |
|---|---|---|
| Goals 1–4 | Definitions, "exactly when" and "only when" statements, dimension bounds and special-solution recipes match. Examples: 21/33/54, 33 versus 31, h=3, 6/45/51, plane–line example, h in R⁴, A with (3,1,0) and (4,−2,1,0), (3,−1,0,1), rows (1,1,0,1) and (0,0,1,1), B with (−2,−1,1,0), (1,−1,0,1), R³ plane 3x−y+z=0, R² split a=1, b=−2. | Same |
| Comics | Panel data and answers (t=2 with 26, 6 products, 3·2, y=(1,1,−1) with 3, rows 0 and 2, w₁ and w₂) match in meaning. The panel-4 questions are in the panel text and their answers are in the separate answer text, in both editions. | Same |
| Prior knowledge | 26 texts. Spot numbers such as −3z=−3, 0=t−9, (3,0) and (5,1), the h=6 rank drop, A(2,−1)=(−1,−1,−1) and (1,−2) with s=2 match. | Same |
| Task items 1–4 | Same data and questions: "ausreicht" versus "gives it", and "show why" versus "prove that", are phrasing only. The rules on extra checks, 0.5-point slips, carry-forward and maintained misconceptions are identical. | Same |
| Part B | Model solution numbers, 20 points and pass mark 17. Every step weight and cap: 1.25+0.5, 0.25+0.25, 0.75+0.75, the cap of 1 over five steps, 0.25+2+0.5+0.75 with cap 0.25, 1.25+0.25 with caps 0.25 and 0.75, the fallback 2.0 and 0.75 for perp-pairs, 0.5+0.75+3.25 with bare-list 1.25 and sum-only −0.25. Four performances with partial points 1, 0.25, 2, 1.25 and ceiling 16.75. | Same |
| Cards | Condition, pairs and spaces, complement and dimension sum. The release rows are identical for DE and EN. | Same |

I found no content difference.

## Review of objections

path1 · The recognisability clause for B-developed arguments does not conflict with the 0.75 cap: perp-row already pays 1.5 for the same structural argument, so a script with generic row and column arguments written only for B scores 20, while a strict-cap reading would give 15.5 and contradict perp-row; a careful grader gets 20, and the first reader's figures (16.75 for one general pair, 15.5 for numbers plus naming) agree with my ledger.
path2 · The sentence the reader located as final is the penultimate sentence of item 3, and both readings of "both relationships" (the two orthogonalities, or their kernel-equation premises) lead the learner to prove both pairs, so no wrong result follows.
path3 · The weights 1.25+1.25+2.0=4.5, which is 22.5% of 20 (the first reader rounded to 22%); the description of the argument is imprecise because the products with a kernel vector vanish, not the combined rows, and this is a weighting remark only (see C2).
path4 · The score of 18.5 for a script that adds the vectors is correct (2.75+15.75), and the cap's second leg is satisfied by the numeric probe alone, so the cross-term identity is not protected; I record this as weighting, and also that omitting the parameter condition leaves 16.75 (C3).
path5 · The first reader's claim of at least 19.25 is wrong: six quarter steps cost 1.5 and leave 18.5, and all twelve unprotected quarter steps leave exactly 17.0 (calculation C5, grading section).
path6 · The converse of the dimension criterion follows from the listed dimension goal, dim V = rank follows from the four-subspaces goal, uniqueness follows from independence plus the stated intersection fact, and two independent complement vectors give the proper plane; no learning step is missing (see path table).
path7 · The half "a new row cannot enlarge the kernel" is absent from the goal text but follows from the nullspace definition (an extra equation gives a subset), and the model solution states it as an intersection while perp-new-row states the iff criterion.
path8 · The cards are correct (see Cards above): three cards with single origins at steps 54, 56 and 57 in both editions, no card for goal 2, and the unit-vector and zero-vector facts are not carded, which is a design wish only.
complete · The blind work earns 20 (C1, grading ledger), all four ceilings are exact and reachable (16.75 each, C3), alternatives earn full marks and slips cost 0.25–0.5, the prerequisites and both editions agree, and the earlier report's substantive claims survive except the ≥19.25 arithmetic and some wording; nothing remains unresolved.
objection1 · The blind reader's phrase for q was loose, but the −2 product it computed just before it shows the decision (x₂ drops out of the nullspace) clearly, so this is a wording slip of the reader with no scoring or course consequence.
objection2 · Reading "both relationships" as the two kernel equations mismatches the more natural meaning (the two orthogonalities), but the reader's proof covers both, so it is a reader mis-gloss with no effect and no course defect beyond the harmless ambiguity.
objection3 · The reader's blanket exclusion of routes for "the c-question" is inaccurate, since item 2 requires the four products, item 4 forbids solving for weights and only item 3 forbids elimination; required routes are not alternatives, extra checks cost nothing, and no taught correct route is penalised.
objection4 · A genuine arithmetic slip was tested: the sign slip in 2r₁−r₃ costs 0.25, giving 19.75, with the label slip also at 19.75 (grading section), so the earlier gap in the probe is closed.
objection5 · The description of the argument is misleading because the products with a kernel vector vanish while the combined rows and columns do not; the weight is 4.5 of 20 (22.5%), or 5.25 including concrete parts.
objection6 · Correct: six listed quarter steps cost 1.5 and leave 18.5, below the claimed floor, and the full set of twelve reaches 17.0 (C5).
objection7 · The special rule for joint origins does not apply, but the ordinary release at each single origin does and is verified (locked through 53, 55, 56 and released from 54, 56, 57 in DE and EN).
objection8 · The sentence cited is the penultimate sentence of item 3, not the last, and the preceding sentence already names both general orthogonalities, so this is a location slip with no consequence.
objection9 · The "cannot enlarge" half is stated in the model solution as an intersection, while perp-new-row contains only the iff criterion, so attributing it to the rubric step is off; the half is derivable from the definition.
objection10 · Both editions state the panel-4 question in the panel and give the results t=2 and 26 in the answer text, so the audit located the answer in the wrong place and no divergence exists.
objection11 · The h-product is the only h-dependent one and is nonzero exactly when h≠0, while all four products vanish at h=0; both editions say this correctly and the audit's phrasing was loose.
objection12 · L is the line through the vector, not the vector; both editions distinguish them, so the audit's shorthand is sloppy but no divergence exists.
objection13 · Correct: the 15.5 requires the pair and space naming, while without naming it is 14.75+0.5=15.25; the ceiling 16.75 remains a valid upper bound.
objection14 · A bare list can still keep the four other steps (comp-largest, comp-double, comp-split, comp-rowspace) via quoted dimension 3 and abstract basis arguments, giving 15.5+1.25=16.75; a list with verified independence plus dimension 3 would demonstrate the core and is then not an omission.
objection15 · The statement that any basis of V⊥ earns full credit needs the qualifier "with derivation or an allowed justification": a bare correct list gets at most 1.25, and the blind work's own 4.5 rested on a visible special-solution derivation.

## Divergences

None.

English edition: equivalent

## Findings

- listed (E) · perp-row, perp-left, perp-pairs · a script whose generic row and column arguments are written only for B scores 20 under the recognisability clause but 15.5 if the 0.75 cap were read strictly · a careful grader follows the clause, which perp-row's own pay-out for the same structural argument supports
- listed (E) · sub-backward · a script with the four products and c but no stated transfer, plus a correct row-combination argument in item 3, scores 16.75 if the rule is read as requiring the two-sided S×T argument and 20 if the one-sided item-3 linearity counts as "equivalent" · the step text names bilinearity, so the careful reading is 16.75
- listed (E) · task item 3 · the phrase about needing both relationships can be read as the two orthogonalities or their kernel-equation premises · both readings make a learner prove both pairs
- listed (E) · comp-largest · one 0.25 covers two requests (the plane, and the dimension-3 uniqueness argument) with no split for a half-complete answer · the effect is at most 0.25
- listed (E) · scoring principle · a slip that simplifies later work forfeits carry-forward credit, but the amount is unspecified · the clause is bounded to the affected derivation and rare
- listed (F) · pass mark · it is not stated whether exactly 17.0 passes, and 17.0 is reachable by omitting the twelve unprotected quarter steps · "Bestehensgrenze" and "pass mark" standardly mean ≥17, and only exactly-17.0 scripts are affected
- note · four-subspaces-orthogonality-proof · the 16.75 ceiling depends on the explicit application to Mᵀ, which a general proof for one pair already implies logically; the task announces this requirement
- note · orth-backward cap and orth-difference · the numeric Pythagoras probe alone meets the cap's second leg, so the cross-term identity is not protected and a script that adds the vectors scores 18.5 and passes
- note · general · twelve separately asked quarter-point steps (goal 3 applications, goal 2 corollaries, goal 4 consequences, unit and zero vector) are optional at the pass mark; every goal still has a protected performance
- note · general · one structural argument is paid 1.25+1.25+2.0=4.5 points (22.5% of the total)
- note · goal "Die orthogonalen Paare der vier Unterräume nachweisen" · "an added row cannot enlarge the kernel" is not stated, but it follows from the nullspace definition
- note · goal "Das orthogonale Komplement eines Unterraums bestimmen" · the dimension criterion is stated in one direction and coefficient uniqueness is asserted, but both follow from the listed dimension and independence goals
- note · cards · three correct single-origin cards released at steps 54, 56 and 57 in both editions; no card for goal 2; the release test shows unlock order only, not a schedule

Verdict: confirmed

## Addendum · 21 December 2026

After this reading, the English prior knowledge gained the definitions of *augmented matrix* and *multiplier*. The reading is carried over to contentSha256 `sha256:9c480eb80484315dcbda05b65c4cd34a3e211af332c555eaf956f4cd8b6304d6`, priorKnowledgeSha256 `sha256:2717da1f483bc8c8cfbf364cc1d3a01163b613efa2269d4c5093406309442469`. The check is recorded in [u1-elimination-english-definitions-2026-12-21.md](u1-elimination-english-definitions-2026-12-21.md).
