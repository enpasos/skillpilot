# Acceptance · Vier Arten, Matrizen zu multiplizieren

| | |
|---|---|
| Block | Vier Arten, Matrizen zu multiplizieren (`d0e61447-a6e7-5baa-b0a4-9265bbaee0e1`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:a8f9093f506141740f0a47f9b1dcc11660989e2573109ff1055951dcbf98c467` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u2-products-path-2026-12-21.md` `sha256:afe5019de8ed624078dc7c08537c164fe701f179ef03090933c866a6edbcb8e4`, `u2-products-level-2026-12-21.md` `sha256:7626a4d9b52036e060393a91de5fc84c022a2690ec3f9087f6c516b69880eeee`, `u2-products-chat-manual.json` `sha256:7bd30e32dad36ebae0457c6ad133154033a2273fbc8240be8acc9e89818d4f37`, `u2-products-chat-autopilot.json` `sha256:9f4a912a99539502a226b185aa9215b19a8db03d125914f2453d70af2e3fcb2e` |

The reader’s answers follow unedited.

## Answer

## 1. One idea

The block teaches one idea: the same product, read four ways. I checked every number in the goal texts, comics, prior-knowledge texts, closing task and model solution. All are correct and agree across goals 1–4:
- AB = [[2,2],[−3,7]]
- (BA)₃₃ = 4
- t = 5
- w = (1,1,5) or (4,0,12)
- PQ = [[0,3],[2,1]]
- M² has upper-right block [[2,4],[2,4]]
- Y = [[0,−3],[−2,−1]]

The order is sound. Goals 2–4 each build on goal 1 only, and no later topic supports an earlier step. The five prior goals secure what the first teaching steps need. Each closing item maps onto one goal's worked pattern, with a modest step beyond it:
- The matrix unknown Y goes beyond goal 4's vector y.
- The row-proportion exclusion is the contrapositive of goal 3's column example.
- The sum column w follows goal 2's b₁−2b₂ example.

The big question is answered only in goal 3's sentence that every way of multiplying adds the same products a_ik·b_kj. The block rule in goal 4 is asserted, not justified. The path can be walked, and the explanation gap is a note.

## 2. Both editions

I compared all texts, formulas, numbers, comics, prior knowledge, task, scoring steps, caps, ceilings and cards. I found no content difference. Call 3 lists no divergences. The wording differences are the German left/right in the goal-2 comic, "Denn" in goal 3, and the phrasing of the goal-2 question. They change no claim, so nothing needs resolving.

## 3. Closing task and the criterion-2 numbers

The step sums are 4, 4, 4 and 4. The ceilings 12.5, 12.25, 12.75 and 12.5 are arithmetically right (16 − steps + partial points) and all fall below 13. I rebuilt them from the actual step language.

**product-entries** (`product-entry-ab`, `product-entry-ba`, `product-entry-backward`)
- *Counterexample:* shapes (0.5) plus bare −3, 4 and t=5, with everything else perfect. The shared zero rule voids all three steps, so the script scores 12.5.
- *Partial omission:* a script that shows two dot products but only a bare 4 for (BA)₃₃ also scores 12.5.
- *Valid alternative:* the column route, the "(0,1) selects 4" argument and 7−(t+2)=0 are credited at 1+1+1.5, so the part scores 4.
- *Small slip:* "0+5=5" costs 0.5 in `product-entry-ba`, giving 15.5. This matches the manual chat.
- *Persistent error:* using column 1 throughout for the t-entry fails condition (3) and scores 12.5.

**columns-and-rows** (`by-columns-combination`, `by-rows-combination`, `by-columns-construction`, `by-columns-reason`)
- *Counterexample:* w=(1,1,5) with a check ending at (4,4), no sum link anywhere, and both combinations right. Gate (3) fails, so the cap holds the part at 0.25 and the total at 12.25.
- *Valid alternative:* w=(4,0,12) with (4,4)=(2,−3)+(2,7) scores 14.25 without the explanatory sentence and 16 with it.
- *Dot-product-only check:* a check of Aw by dot products alone gives 2 of 4, so 14.0.
- *Small slip:* column 2 written as (2,6) costs 0.5 in `by-columns-combination`, and the mismatch is carried correctly: 15.5.
- *Row view elsewhere:* a row-grouped sum in item 3 lifts the cap, so the row view is then shown and the core is not absent.

**outer-products** (`outer-terms`, `outer-sum`, `outer-factor`, `outer-reason`)
- *Counterexample:* decomposition and sum correct, but no exclusion (or no factor pair). The part is capped at 0.75, so the total is 12.75.
- *Valid alternative:* the pair (10,−4) with [1,−½,2], and an exclusion by columns or by 2·4≠1·6, scores 4 for the part.
- *Small slip:* a sign slip in a layer that is noticed in the comparison costs 0.5: 15.5.
- *Slip with forced equality:* a slip whose mismatch is forced into an equality loses a further 0.75: 14.75.

**block-product** (`blocks-square`, `blocks-values`, `blocks-backward`)
- *Counterexample:* named blocks and a block setup only (`blocks-cut` 0.5), with bare M² and Y and an entrywise product. The zero rule voids the rest, so the total is 12.5.
- *Persistent QP+Q:* scores 12.5.
- *Valid alternative:* Y found column by column with a full block check scores full.
- *Small slip:* one wrong PQ entry costs 0.5: 15.5.
- *Misread P:* reading P as the identity is the unquantified "substantially simplifies" case. The step texts give ≥14.25 and no zero rule fires.

Both chat scores reproduce independently. The manual run is 3.5+4+4+4 = 15.5. The AutoPilot run is 16. The alternative column exclusion in the AutoPilot run was credited correctly.

The ceilings hold. The one inconsistency is that item 1 expressly requires the row–column dot product, while the steps also credit routes that never write it. These are the product-column route, "(0,1) selects the entry" and 7−(t+2)=0. This is lenient toward the learner and still requires the pairwise products. It is not a false ceiling. It is a task/rubric mismatch that should be aligned.

## 4. Level

I could not verify the MIT items cited by the level reader, and I make no claim about them. The block links only the first instruction of Final exam Problem 3(a), which covers only part of the column view. The "comparable" verdict therefore rests on inference from step-level comparators, as the reader states. About 31–48 minutes of work, with numeric items and a reverse question in each part, is plausible for one block. The closing task states what must be shown, which is more guided than the exams. No skill is clearly below exam level, and I accept "comparable".

## 5. Chat path

**Manual run**
- *Entry:* the coach opens goal 1 with no early verdict.
- *Instruction:* a verdict plus a missing-part task comes before each mastery. All worked numbers I rechecked are correct (the t=−2 task, the unknown-A task, the M²=[[1,0,3],[0,1,6],[0,0,4]] task, y=(−5,2)).
- *Pause:* the pause comes after two goals.
- *Resumption:* a new session resumes with the card due and the right goal. State is preserved: goals 1–2 true, the closing task not yet.
- *Assessment:* the task is presented with no hints and no score before hand-in. The score is 15.5, correct.
- *Feedback and next step:* the planned slip "0+5" is handled as −0.5 and nothing follows from it. The null-space explanation is correct (n=(−3,1,−7)). The learner chooses the next goal in chat.

**AutoPilot run**
- *Backend choice:* the backend picks the goals in order.
- *Pause and resumption:* the pause falls on goal 3 and the state is preserved.
- *Assessment:* the coach grades 16/16, correctly, including the alternative exclusion by columns.
- *Next step:* the area is chosen by the learner and the goal by the backend.

There are no recorded findings or failures. Caveats:
- The card practice was rated "known" by the test program, not by the learner.
- The two runs used different backend commits and course hashes. Both are bound to the current block content hash and fingerprints.
- No follow-on-error case was exercised in either chat. The rubric analysis covers it.
- In the AutoPilot run, teaching of the next goal was not shown.

These are notes, not failures.

## 6. Items of the readings

The follow-up decision declines nothing with a reason. It leaves all items unchanged and gives no judgement of its own. I therefore judged each on its merits. No finding carries the label blocking or fix.

| Item | Resolved by current content? | Declined with a reason I accept? | Verdict |
|---|---|---|---|
| listed (E) · `product-entry-backward`: the "1 point per dot product" sentence sits in the wrong step | No | Yes: totals reconcile (0.5+1+1+1.5) and graders scored correctly | Not blocking |
| listed (E) · `product-entry-backward`: the accepted 7−(t+2)=0 route does not show row·column although the task demands it | No | Yes, partly: leniency harms no learner, and the route still needs the −1 weight | Not blocking; kept as a note to align |
| listed (E) · `product-entry-ab` / `product-entry-ba`: the product-column route is credited although the task demands the dot product | No | Yes: the pairwise products are identical | Not blocking; kept as a note to align |
| listed (E) · `by-columns-reason`: the weights-add sentence omits the product columns the task names | No | Yes: the rubric states both accepted explanations | Not blocking |
| listed (E) · `by-rows-combination`: a row-grouped sum in item 3 lifts the cap | No | Yes: it shows the row view | Not blocking |
| listed (E) · carry-forward clause: "substantially simplifies" has no stated size | No | Yes: the worst non-zeroing reading scores 14.25 | Not blocking |
| listed (F) · task item 4: block sizes of 0 and I not stated | Largely: "four 2×2 blocks" and the 4×4 target fix them | n/a | Not blocking |

All other items in the readings and the English comparison are notes, and the English comparison lists no divergences.

## Remarks

- **note** · `product-entry-backward` · The sentence "each original dot product earns 1 point" sits in the backward step while those points belong to `product-entry-ab` and `product-entry-ba`. The totals reconcile, but the placement invites a misreading.
- **note** · `product-entry-backward` · The accepted 7−(t+2)=0 route does not show how the entry arises from row and column. The task text demands exactly that. The task text and the rubric should be aligned.
- **note** · `product-entry-ab` and `product-entry-ba` · The task requires the row–column dot product explicitly, yet the steps credit the product-column route and the "(0,1) selects" argument. The mathematical content is the same, so no ceiling is false, but the contracts differ.
- **note** · `by-columns-reason` · The weights-add explanation does not mention the product columns the task names. The rubric accepts both explanations, so no correct script loses points.
- **note** · `by-rows-combination` · A script without the Part 2 row-1 combination but with an explicitly row-grouped sum in item 3 scores 15.0. The row view is shown there, so the core is not absent.
- **note** · general · The carry-forward exception "substantially simplifies" has no stated size. The step texts keep it above the pass mark (14.25 for a misread P), but a grader must interpret it.
- **note** · task item 4 · The sizes of the 0 and I blocks in the second factor are not stated. The "four 2×2 blocks" cut and the 4×4 target fix them.
- **note** · `by-columns-construction` and `by-columns-reason` · The weights are lopsided (0.25 for the construction, 1.75 for one sentence). A missing linear-combination check also voids the explanation credit, so a dot-product-only check scores 14.0. The explanation is separately scored by design.
- **note** · `outer-terms` and `outer-sum` · Routine summing carries 3.5 points against 0.5 for the pair and the exclusion. The 0.75 cap protects the concept.
- **note** · `blocks-cut` · The 12.5 ceiling of the block performance depends on the 0.5 for naming and setup. An entrywise-only Part 4 scores 12.0.
- **note** · task items 1 and 4 · The undefined-product decision and the choice of matching cuts are never tested, because both products in item 1 are defined and item 4's cut is given.
- **note** · goal "Ein Produkt spaltenweise und zeilenweise aufbauen" · Linearity rests on one worked instance, and the wording "Eingabe/Ausgabe" is cryptic. It is derivable from the column definition and does not block item 2.
- **note** · goal "Matrizen blockweise multiplizieren" · The block rule is asserted without a reason, and the matrix unknown Y goes beyond the vector example. The big question is thus only partly answered for the block view.
- **note** · cards · The four cards are correct and single-origin. None covers the backward use or the row view.
- **note** · goal "Ein Produkt spaltenweise und zeilenweise aufbauen" (German comic) · Panel 4 uses left/right for the factors while panel 3 uses them for the cards. The English edition omits the phrasing and the claim is the same.
- **note** · general (level) · Only the first instruction of Final exam Problem 3(a) is linked. The comparison for the other goals is inferred, and the closing task states what must be shown. I accept "comparable".
- **note** · chat phases · Card practice was rated "known" by the test program, not by the learner.
- **note** · chat phases · The manual and AutoPilot runs used different backend commits and course hashes, although both are bound to the current block content.
- **note** · chat phases · No follow-on-error case was exercised in either chat, and the AutoPilot run ends before the next goal is taught. The rubric analysis covers these cases.
- **note** · manual chat, goal "Ein Produkt spaltenweise und zeilenweise aufbauen" · The coach's praise mentions a "good basis" and later "Inverse/Basiswechsel", terms not yet taught. This is a harmless forward reference.

Verdict: approved

