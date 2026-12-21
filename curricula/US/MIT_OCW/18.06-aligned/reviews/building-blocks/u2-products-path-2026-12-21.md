# Reading of the path · Vier Arten, Matrizen zu multiplizieren

| | |
|---|---|
| Block | Vier Arten, Matrizen zu multiplizieren (`d0e61447-a6e7-5baa-b0a4-9265bbaee0e1`) |
| Criterion | M9 criterion 1 · the path can be walked |
| contentSha256 | `sha256:a8f9093f506141740f0a47f9b1dcc11660989e2573109ff1055951dcbf98c467` |
| priorKnowledgeSha256 | `sha256:dd8aca2979f0312c1ce1d641ee6de463b3c392108398f6d14fa137c317e22729` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5), independent of course construction |
| Date | 2026-12-21 |
| Verdict | confirmed |
| English edition | equivalent |
| Method | Claude Code 2.1.332, high effort, no tools. A fresh independent reading of the original materials, initial responses and objections. The first solution was obtained before disclosure of the scoring packet. The second reading includes that solution and both language editions. |
| Original call · blind | `sha256:258e5912a7868b54c638258e2067d5619530193b69a46d32be3e27d041bc621a` |
| Original call · english | `sha256:893176e6c10119a6ebffd6ddb270b82198f083f59219bac32335f2a05282f3e2` |
| Original call · level | `sha256:0f732913b1cc4c1f4ad7dcad0be9648efc0fadeacbad5f760ccd8802e3047773` |
| Original call · path | `sha256:fbb3f5060eab331feacc38ca78223158554707229fdbf505706cdd7810288758` |
| Original review · level | `sha256:48f55227ee5e9a5c056f6243c2639b6f66a5465730d7b8b45f9149dfadcbea90` |
| Original review · path | `sha256:3e3300ae9f9b8f2f86803764ab7f3cadc6993b38fb926d6720d1d55444c77012` |
| Objections and screening | `sha256:159b05d95dee9b67e9c5a42493df6ae028ff9ea0e8a8ba7a017213d2a25bfb89` |
| Original file inventory (canonical JSON) | `sha256:596477f618af7d0a922ca20a237ed911fa13e4c192b8e7fd739dc1832475b9d2` |
| Second reading receipt | `sha256:db7db57c145a20855bdb2968696af78f4db79c44ebb924a3f8d6d6a011581f1f` |

The complete second answer follows unedited.

## Path and independent solution

**Basis.** I used part A, its appendix, part B and both editions. Neither edition has a section of prior knowledge reserved for the closing task, so every demand must come from goals 1–4, the five listed prior goals and school mathematics. The two MIT 18.06 practice links (Problem Set 1 solutions, Section 2.4 Problem 32; Final exam Problem 3(a), first instruction only) are links only. I did not use them as teaching.

| Goal | Carrier (actual example) | Knowledge at first use | Learner can afterwards | General step explicit? |
|---|---|---|---|---|
| 1 Entry | Row [1 0 −2] with column (4,5,1) gives 2; BA undefined (4 columns vs 2 rows); 6−2s=10 gives s=−2; comic C=[[7,12],[11,18],[3,6]] recomputed, c22=18 ✓ | Dot product, matrix×vector (both listed) | Shapes, any entry, a parameter from a given entry | Yes, c_ij formula |
| 2 Columns/rows | [[1,2],[3,−1]]·[[2,0],[1,4]]=[[4,8],[5,−4]]; column 2=(8,−4), row 2=[5,−4]; b1−2b2=(2,−7) gives (4,5)−2(8,−4)=(−12,13) ✓ | Linear combination, goal 1 | Any column/row as a combination; a new product column from known ones | Views yes. Linearity rests on one instance, with cryptic "Eingabe/Ausgabe" wording |
| 3 Columns×rows | Layers [[2,0],[6,0]]+[[2,8],[−1,−4]]; backward case (3,−6),(0,0),(−1,2) with direction (1,−2), weights 3,0,−1; (−1,3) fails ✓ | Goal 1 | Layers, factor pair, exclusion | Yes, including the regrouping reason |
| 4 Blocks | M 3×3 cut 2+1, M² top right Iv+3v=(8,−4), bottom right 9 ✓; D=diag(2,1), v=(2,−1), Dy+v=0 gives y=(−1,1) ✓ | Goal 1, matrix×vector | Block products, unknown block from a zero condition | Formula and order yes; validity only asserted |

The order helps and no later topic supports an earlier step. Goal 2's comic appends (1,1) to B, which gives A(1,1)=(3,2). The sum of the two existing product columns would be (12,1). So the comic is a different role of weights, not a second instance of linearity. The closing items map onto the goals as follows:
- Item 1 uses goal 1.
- Item 2 uses goal 2.
- Item 3 uses goal 3.
- Item 4 uses goal 4, with 2×2 block products computed by goal 1's entry formula.

**My verification (V1–V4).**
- **V1.** AB=[[2,2],[−3,7]] and BA is 3×3 with (BA)₃₃=(1,4)·(0,1)=4 (third row of BA is [−7,7,4]). Replacing −2 by t gives (t,1,1)·(−1,1,4)=5−t, so t=5, check −5+1+4=0 ✓.
- **V2.** Column 2 of AB is −1(1,−2)+1(3,1)+4(0,1)=(2,7). Row 1 is 1[2 −1]+3[0 1]=[2 2]. The target sum is (2,−3)+(2,7)=(4,4). w=b1+b2=(1,1,5) gives Aw=(4,4) ✓. w=(4,0,12) also gives (4,4); N=(−3,1,−7) is a null direction of A, ✓.
- **V3.** The layers [[2,−1],[−4,2]], [[0,3],[0,1]], [[0,0],[1,4]] sum to AB ✓. (5,−2) times [2 −1 4] gives the 2×3 target ✓. For [[2,1],[6,4]]: row 2 would be 3×row 1=[6 3]≠[6 4]. Also 2·4≠1·6 ✓.
- **V4.** P=[[0,1],[1,0]], Q=[[2,1],[0,3]], 0, I. P²=I, PQ=[[0,3],[2,1]], upper right PQ+QI=[[2,4],[2,4]], M²=[[1,0,2,4],[0,1,2,4],[0,0,1,0],[0,0,0,1]]. M² was also checked by rows. PY=−Q gives Y=[[0,−3],[−2,−1]], PY=[[−2,−1],[0,−3]]=−Q ✓. The full row check of M·N is the identity ✓.

**Official solution against the learner task.** All results match mine, and I found no error in the model solution or step texts.
- The model sentence cites the distributive law, which is not named in the path. The weights-add reading is derivable from goal 2's column definition.
- The determinant alternative is optional and untaught.
- Every point sum is 4 per part, 16 in total.

**What the first reader did.** The blind reader (part A and prerequisite texts only) attempted all four items with correct results and learner-available methods. Its note about Y=−P⁻¹Q was a remark only. It was not used and the path does not teach it. Reader inaccuracies, separated from teaching gaps:
- **Reader error.** It called the comic's (1,1) a second instance of linearity. Goal 2 has one instance, (1,−2), and the closing item is bridgeable from the column definition. This is not a missing step.
- **Reader error.** It said goal 4 gives only Iv=v. A general sentence that an identity block changes nothing exists, but the only worked instance is I on a column from the left. QI=Q is bridgeable by goal 1 entries. This is not a missing step.
- **Reader error.** It said another w needs a system solver. With w₂=0, the first component gives 4 and the second gives 12 (the prior goal "Eine Linearkombination berechnen", missing-weight step). This is not a missing step.
- **Reader error.** It said the unknown-block step needs goal 2. Goal 1's entry formula plus the block formula also give PY directly.

The learner could do the whole task. The newly supplied alternatives below are mine, not the blind attempt.

**Cards.** There are four cards in each language, and each has exactly one origin: goals 1–4 (cards ba755595, 716d32ed, a5ac9395, 18e90fce). The supplied release test shows each locked through step 11/12/13/14 and released at step 12/13/14/15. Withholding the single origin keeps each card locked. There is no joint origin and no deferred card. I checked consistency with the report and did not re-run the probe. Content depends only on its own goal and matches goals 1–4 in both languages. No card covers the parameter-backward use or the row view.

## Grading and alternatives

Maximum 16, pass mark 13.

**Ledger of the blind work (T1).**

| Step | Max | Earned | Basis |
|---|---|---|---|
| product-shapes | 0.5 | 0.5 | 2×2, 3×3 |
| product-entry-ab | 1 | 1 | (−2)(2)+0+1=−3 |
| product-entry-ba | 1 | 1 | 0+4=4 |
| product-entry-backward | 1.5 | 1.5 | −t+1+4=0 (1), t=5 (0.5) with probe |
| by-columns-combination | 1 | 1 | −1,1,4 gives (2,7) |
| by-rows-combination | 1 | 1 | 1,3,0 gives [2 2] |
| by-columns-construction | 0.25 | 0.25 | w=(1,1,5), linear-combination check |
| by-columns-reason | 1.75 | 1.75 | Sentence plus Ab1, Ab2 and (4,4)=(2,−3)+(2,7); gates (1)–(3) all met, no cap |
| outer-terms | 1.75 | 1.75 | Three layers |
| outer-sum | 1.75 | 1.75 | 1 plus 0.75, entrywise sum equals AB |
| outer-factor | 0.25 | 0.25 | (5,−2), [2 −1 4] |
| outer-reason | 0.25 | 0.25 | Factor ½ gives 3, not 4 |
| blocks-cut | 0.5 | 0.5 | 0.25 plus 0.25 |
| blocks-square | 1.5 | 1.5 | PQ+QI shown, 1 plus 0.5 |
| blocks-values | 1 | 1 | M² assembled |
| blocks-backward | 1 | 1 | 0.5 determination, 0.5 block probe |

Parts: 4+4+4+4=16/16, which passes.

**Alternatives (T2).**

| Performance (goal) | Core | Alternative route | Score |
|---|---|---|---|
| product-entries (1) | Entry = row·column, also with a parameter | Entries as components of A·(2,0,1) and B·(0,1)=0·(2,0,1)+1·(−1,1,4); t via the weighted column sum or 7−(t+2)=0 (explicitly accepted) | 1+1+1.5=4 |
| columns-and-rows (2) | Column/row as combinations; w linked to the column sum | w=(4,0,12): 4(1,−2)+0(3,1)+12(0,1)=(4,4)=(2,−3)+(2,7), plus a sentence that the first two product columns are Ab1, Ab2 and their sum equals Aw | 4 with sentence; 2.25 (total 14.25) without |
| outer-products (3) | Σ col_k·row_k; rank-one structure | Pair (10,−4) and [1 −½ 2]; exclusion by columns (½·(2,6)=(1,3)≠(1,4)) or 2·4≠1·6 | 0.25+0.25, Part 3 = 4 |
| block-product (4) | Ordered PQ+Q; zero condition PY+Q=0 | Y column by column (y₁=(0,−2), y₂=(−3,−1)), PQ by dot products, full block probe | 1.5+1+1=3.5, Part 4 = 4 |

**Ceilings (T3).** "Group blank" leaves every step of the performance empty. "Strongest partial" is the best total with the core still absent.

| Performance | Steps and points | Group blank | Strongest partial, core absent | How earned and caps | Declared |
|---|---|---|---|---|---|
| product-entries | ab 1, ba 1, backward 1.5 | 12.5 (12.0 if shapes also blank) | 12.5 | Any missing demonstration, e.g. a bare "4" for BA, zeroes the three steps; shapes 0.5 stay; partial points 0 | 12.5 ✓ |
| columns-and-rows | C 1, R 1, K 0.25, Re 1.75 | 12.0 | 12.25 | No row view (C 1+K 0.25+Re 1.75=3.0), or no sum link (2.25), or no column view (R 1): the cap limits the sum to 0.25 and 16−4+0.25=12.25 | 12.25 ✓ |
| outer-products | T 1.75, Sm 1.75, F 0.25, X 0.25 | 12.0 (12.25 with a single product) | 12.75 | Decomposition and sum right but no pair/exclusion: 3.5 reduced to the explicit award 0.75. Alternatively one product 0.25+F 0.25+X 0.25=0.75 | 12.75 ✓ |
| block-product | sq 1.5, val 1, bk 1 | 12.5 (12.0 if Part 4 blank) | 12.5 | Only blocks-cut 0.5 (named blocks 0.25+setup 0.25) survives; the zero rule voids the rest | 12.5 ✓ |

All four declared maxima are attainable and below 13. The partial evidence never proves the omitted core:
- Work like K or C shows the column view only.
- Work like decomposition plus sum shows no factorisation or exclusion.
- Work like naming and setup shows no ordered evaluation.

Some cited evidence can prove the missing skill. An explicitly row- or column-grouped sum in Part 3 meets gates (1)/(2) of Part 2. A script that skips the Part 2 row-1 combination but has an explicit row-grouped sum earns R=0 with no cap, so 15.0. Here the row view is demonstrated, so the core is not absent.

Other probes (T3b):
- Dot-product-only check of Aw with w=b1+b2 gives C 1+R 1+K 0+Re 0=2, total 14.0. The omission costs 2.0 at once through the K/Re overlap. No cap applies.
- Omitting only the explanation sentence gives 14.25.
- Omitting only the sum check in Part 3 gives T 1.75+F 0.25+X 0.25=2.25, total 14.25.

**Small-slip probes (T4).** The first slip in each part is one failure carried forward correctly.

| Slip (location) | Deduction | Continuation | Total |
|---|---|---|---|
| Item 1: t-equation written t+1+4=0, row/column setup correct (backward condition) | 0.5 | t=−5 carried correctly; zero rule not triggered | 15.5 |
| Item 1: first column of B used throughout for the t-entry (persistent misconception) | Zero rule on ab/ba/backward | – | 12.5 |
| Item 2: column 2 written (2,6) (by-columns-combination) | 0.5 | w=b1+b2 and K/Re intact; slip also appears as a mismatch in item 3, where a noticed mismatch scores fully | 15.5 |
| Item 3: layer sign slip (outer-terms) | 0.5 | Mismatch noticed: Sm full | 15.5 |
| Item 3: same slip, equality forced (independent second error) | 0.5+0.75 | – | 14.75 |
| Item 4: upper right [[2,4],[2,5]] (blocks-square) | 0.5 | val carries it; bk independent | 15.5 |
| Item 4: persistent QP+Q order | Zero rule on sq/val/bk | – | 12.5 |
| Item 4: upper left block misread as identity (slip that simplifies) | Not quantified | See below | ≥14.25 |

For the identity-misread slip, the row swap disappears, so the "does not simplify substantially" clause is engaged. Step texts for val and sq carry errors unconditionally and exclude the zero rule for carried errors. A harsh partial reading gives cut 0.25+sq 0.5+val 1+bk 0.5=2.25, total 14.25. Only an unauthorised zeroing gives 12.25.

**Group caps.**
- Part 1 zero rule: 12.5.
- Part 2 cap 0.25: 12.25.
- Part 3 cap 0.75: 12.75.
- Part 4 zero rule: 12.5.

All agree with the task's "below 13" sentence. Every asked result carries a point: shapes, entries, t, coefficients, rows, the sum link, w, explanation, decomposition, pair, exclusion, naming, M², Y and the probe.

## Language comparison

I compared both editions in full: big question, goals 1–4 (text, formulas, numbers, images, comics), the five prior goals, the task, part B, performances and cards. I found no content difference. Checks that support this:
- **Numbers and formulas.** All of these agree in both editions:
  - c23=2 and s=−2.
  - C=[[7,12],[11,18],[3,6]] and c22=18.
  - (−12,13) and (3,2).
  - The layers, and (3,−6)/(0,0)/(−1,2) with (−1,3).
  - M²: (8,−4) and 9; y=(−1,1).
  - The prior-knowledge numbers (−2,3), (7,0), t=4, (4,0,3), (2,−2) with second components 2 and −4.
- **Task.** The matrices, the timing of the t substitution, the w requirement, the 2×3 target, the 2×2 non-example, the 4×4 M, 4 points per part and the sentence on the total staying below 13 all agree.
- **Scoring.** All step maxima and the pass mark agree, as do the caps (0.25, 0.75, zero rules) and the 2-of-4 and 2.25-of-4 examples. The slip clauses, carry-forward clause and misconception clause also agree, along with the performance ceilings 12.5/12.25/12.75/12.5.
- **Cards.** All four cards agree in definedness/shape, weights of column j, column×row sum and block widths with the A block on the left.

Wording differences that are not content divergences:
- German goal 2 comic panel 4 uses "rechts/links" for the factors, while panel 3 uses them for the cards. English has no left/right there. The mathematical claim is the same.
- "Throughout the submission" and "in der gesamten Abgabe" both mean the demonstration appears nowhere correct.
- English goal 3 comic names "Column 2 of A" for the entries 2 and −1; German says "der Spalte". Same numbers.
- English drops the causal "Denn" before the regrouping sentence in goal 3.

## Review of objections

path1 · The dot-product point sentence sits inside the backward step, but the points reconcile (0.5+1+1+1.5=4, ledger T1) and a bare BA result still yields 12.5 (T3), so listed stays.
path2 · The component-of-a-product-column route for (BA)₃₃ is accepted by product-entry-ba (selecting the second entry, 0+4) and the equivalence rule, while a finished column alone earns nothing, so listed stands.
path3 · The weights-add sentence is valid for w=b1+b2 and omits the product columns the task names, but the rubric accepts it, so no script is misgraded (T2).
path4 · The ceilings 12.25 and 12.75 are the strongest partials with the core absent, and blank groups give 12.0 (T3); "whole performance omitted" is imprecise for item 3, where single products reach 12.25, with no effect on the pass mark.
path5 · Dot-product-only checking with w=b1+b2 gives 2 of 4 and total 14.0 (T3b), but the alternative-w ledger claiming 4 had no explanation sentence, so it earns 2.25 (14.25) until the sentence is added (T2).
path6 · Persistent QP+Q gives 12.5 and a missing exclusion gives 12.75 (T3/T4), but the claim that an entrywise-only Part 4 earns the 0.5 cut points is unsupported (it gives 12.0), and zero rules also fire for missing demonstrations.
path7 · The distributive law and the determinant are not taught by name, but both are optional, since weights-add follows from goal 2's column definition and the exclusion needs only goal 3 (V3).
path8 · Block sizes are fixed by the cut and the 4×4 target, and QI=Q follows from goal 4's general identity-block remark plus goal 1 entries, so listed (F) stands and the blind reading was too narrow.
path9 · PY is derivable from goal 1 entries and the block formula as well as from goal 2 columns (V4), so "only via goal 2" is too narrow, and the demand still exceeds the worked example (note).
path10 · The exclusion transfers from the (−1,3) example with the nonzero first column as direction (factor ½ gives 3, not 4, V3), so the contrapositive gap is bridgeable.
path11 · Goal 2 has a single worked instance (1,−2); the comic's (1,1) plays another role (3,2 versus 12,1), so the blind reading was wrong, but item 2 stays doable via the column definition or the numeric sum.
path12 · w=(4,0,12) is reachable from the prior missing-weight method (4, then 12; Aw=(4,4), V2), so the blind claim that a system solver is needed was overstated.
path13 · The block rule is asserted without justification and only goal 3's regrouping sentence precedes it, but the task does not test it and the application is supported (note).
path14 · Both products in item 1 are defined, so the undefined-product decision is untested and shapes accept bare results (0.5); this is a lower demand than goal 1, not insufficient evidence for the entries performance.
path15 · The cards are correct, each has one origin (goals 1–4, released at steps 12–15, no joint origin), and the lack of cards for the backward use or the row view is only a coverage wish.
complete · I re-derived every item and found the blind work worth 16/16 (T1), the five prior goals sufficient, all four ceilings attainable (T3), the alternatives fully credited (T2), the slips scored consistently (T4) and both editions equivalent; the earlier ledger errors (entrywise cut credit, 4 for (4,0,12) without sentence, comic as instance, persistent-only zero rule) are corrected here, so no evidence remains open.
objection1 · Correct: the comic's (1,1) are weights on A's columns giving (3,2), not a combination of B's columns, so the blind reader misread it and the path shows one instance only.
objection2 · Partly correct: goal 4 states generally that an identity block changes nothing, but its only worked case is I times a column from the left, so the blind claim was too narrow with no effect on any result.
objection3 · Correct: the first and third columns of A build (4,0,12) component by component, so the claimed need for a solving method was a reader overstatement and not a teaching gap (V2).
objection4 · Correct: (4,0,12) with a numeric sum comparison but no sentence scores 1+1+0.25+0=2.25 (14.25), and 4 requires the sentence that Ab1 and Ab2 sum to Aw, since the weights-add sentence is false for this w (T2).
objection5 · Correct: blocks-cut pays 0.25 for named blocks with entries and 0.25 for the block setup, so entrywise-only work earns 12.0 and 12.5 needs both (T3).
objection6 · Correct: any missing required demonstration triggers the zero rules, as a bare BA result gives 12.5, so persistence is not required (T3, T4).
objection7 · The general identity-block remark in goal 4 exists, but only I·v is worked; QI is covered by goal 1 entries, with no effect on results (see path8).
objection8 · Correct: the entry formula and block formula give the rows of PY directly as swapped rows of Y, so goal 2 is not the sole route (V4).
objection9 · Correct: A(1,1)=(3,2) while the sum of the existing product columns is (12,1) (equivalently A(2,5)), so two different roles of weights are involved.
objection10 · Correct: both rubrics say "at most 0.5" and only when the correct pairing is evident elsewhere, so the earlier comparison summary lost the qualifier while the editions agree.
objection11 · Correct: both editions say an isolated addition slip costs at most 0.5, so the earlier comparison summary overstated it as a fixed amount while the editions agree.

## Divergences

None.
English edition: equivalent

## Findings

- listed (E) · product-entry-backward · The sentence that each original dot product earns 1 point sits in the backward step while the values belong to product-entry-ab and product-entry-ba; totals reconcile (0.5+1+1+1.5=4), so no double count arises.
- listed (E) · product-entry-backward · The accepted 7−(t+2)=0 route shows how t acts without writing the entry as row·column, which the task text asks to show; the rubric accepts it, both original dot products are still required, and at most 1.5 points are involved.
- listed (E) · product-entry-ab and product-entry-ba · The task asks for the row·column dot product while the steps also accept the product-column route; the accepted evidence is the same pairwise products, so no result changes.
- listed (E) · by-columns-reason · The weights-add explanation does not mention the product columns the task names, and for a w that is not b1+b2 a restated verification is accepted; the rubric states both explicitly, so no correct script loses points.
- listed (E) · by-rows-combination · The phrase "ausdrücklich gruppierte Summe" in Part 3 can lift the cap, so a script without a Part 2 row-1 combination scores 15.0, but an explicit row grouping already demonstrates the row view.
- listed (E) · general carry-forward clause · The exception for slips that substantially simplify the work has no stated size, but the step texts carry errors unconditionally, no zero rule fires, and the worst non-zeroing reading (upper left misread as identity) still scores 14.25.
- listed (F) · task item 4 · It does not state that the 0 and I in the second factor are 2×2 blocks and uses the 4×4 identity, but the cut and the 4×4 target fix the sizes and goal 4's identity-block remark plus goal 1 covers QI=Q.
- note · task item 1 and goal 4 · The undefined-product decision and the decision about which cuts match are not tested, since both products in item 1 are defined, shapes accept bare results and item 4's cuts are given as 2+2, so this is a lower demand than goals 1 and 4 although each goal's main performance is tested.
- note · block-product ceiling · The 12.5 ceiling depends on blocks-cut (named blocks plus a block setup) and an entrywise-only script scores 12.0.
- note · by-columns-construction and by-columns-reason · Omitting the linear-combination check costs K and Re together (2.0, total 14.0) and a single sentence is worth 1.75 against 0.25 for the construction, which is a distribution choice with no cap.
- note · outer-terms and outer-sum · Routine summing carries 3.5 points against 0.5 for the pair and the exclusion, but the 0.75 cap protects the concept and omitting only the sum check still passes at 14.25.
- note · goal 2 · Linearity is carried by one worked instance with cryptic "Eingabe/Ausgabe" wording, which is derivable from the column definition and does not block item 2.
- note · goal 4 · The matrix unknown Y with a swap factor goes beyond the worked column example but is reachable by goal 1 entries or goal 2 columns, and the inverse route is not taught.
- note · goal 4 and big question · The block rule is asserted without its reason and is not tested.
- note · cards · The four cards are correct, single-origin and released at steps 12–15, with no card for the backward use or the row view.
- note · German goal 2 comic · Panel 4 uses left/right for the factors while panel 3 uses them for the cards, and the English edition omits it, with the same mathematical claim.
- note · general · Earlier review ledgers contained unsupported scores and misread the comic (see the objection entries); I corrected them here and they do not change the course.

Verdict: confirmed
