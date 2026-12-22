# Acceptance · Die allgemeine Lösung und der Rang

| | |
|---|---|
| Block | Die allgemeine Lösung und der Rang (`b79acd45-f20f-5935-a312-8f10a2113a02`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:98e42e227eba7aa554cd87d1fa3aa23ad11ad145652905d482ce50f0e9c2cd9f` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u5-complete-solution-path-2026-12-21.md` `sha256:76b4ec1182272329bc751ec5cb0d84aabbfdead2a1cf2b4dcfe13fffab9adb2d`, `u5-complete-solution-level-2026-12-21.md` `sha256:52fb47cc464fe6568c8a1d5cbc5cda88a5217f408007b854f726a12e9dcf63b9`, `u5-complete-solution-chat-manual.json` `sha256:f6066990cb7eafdfff658877dc9ec9285692754612e6c87f1fa70befe06de3f2`, `u5-complete-solution-chat-autopilot.json` `sha256:5457e2fdc40e7740fdea1a64b533ea96c8181252a06a35bd02a0f5fee47804c9` |

The reader’s answers follow unedited.

## Answer

## 1. One idea

Yes. The block teaches one idea: x = x_p + x_n, and the rank decides how many solutions there are. Goal 1 gives the solvability condition, the particular solution and the shifted nullspace. Goal 2 gives existence from m−r and uniqueness from n−r. Goal 2 depends on goal 1, and nothing in goal 1 depends on goal 2.

I recomputed the numbers in both goal texts, the comics, the prior goals the block uses and the model solution, and they hold. Row 3 of the closing matrix is 2·row 1 − 3·row 2. The condition is 2b₁−3b₂−b₃=0. Then x_p=(1,−1,0), s=(−3,−1,1), and the solution with first component 0 is (0,−4/3,1/3). In 3(e), t=4, h=(6,−12,3), [R d]=[1 −1 3; 0 0 0; 0 0 0], and for t≠4 the only solution is (3,0).

No teaching step uses a topic reserved for a later goal. No "additional prior knowledge for the closing task only" section exists. Two thin spots remain:
- Sufficiency of the condition is taught only through the x_p construction.
- The "extra row" transfer in 3(a) is not worked.

Both are bridgeable from the goal texts.

## 2. Both editions

Call 3 lists no divergence. I spot-checked the goals, comics, closing task, scoring text, cards and prior goals in both languages. The numbers, conditions, caps and step values agree, and the sums (3.75 + 3.25 + 6 = 13) agree. The only asymmetry is the goal-image description for goal 1. The German text gives b=(1,2) and "gestrichelt" (dashed). The English text omits both and adds the point (−1,2). Nothing mathematical follows from this, so I record it as a note, not as a divergence.

## 3. Closing task

I recomputed all four ceilings. All are below 11, and the central report agrees.

**`solvability-and-family` (ceiling 10.75).**
- **Omission script.** It gives the bare condition, the probe (4,1,5), x_p verified, a bare family, the shape sentence, c=1/3, and everything else perfect.
- **Score.** The shared cap gives `complete-condition` + `complete-family` = 0.25 + 0.25 + 0.25. Then `complete-particular` 0.25, `complete-shape` 0.25 and `complete-backward` 0.25. That is 1.5 + 3.25 + 6.0 = 10.75.
- **Transfer.** Stating the row relation in 3(d) would credit derivation and necessity. Without sufficiency the cap still holds, so the total stays at 10.75.
- **Different valid method.** The column route c₃=3c₁+c₂ gives x₂=b₂−b₁/2, and the third row requires 2b₁−3b₂=b₃. The nullspace vector with r=2 and n−r=1 gives the family. This scores 13.
- **Slip.** A sign slip s=(−3,1,1) carried forward costs 0.5 in `complete-family`, giving 12.5. The cap is not triggered.

**`solution-structure` (ceiling 10.5).**
- **Omission script.** It gives the bare family, "v−u=2z", and "w−u=(2,−1,0) is not a multiple of z", with no general argument.
- **Score.** The family counts 0.25 once, and the two decisions count 0.25 each, so 0.75. The total is 3.75 + 0.75 + 6.0 = 10.5.
- **Bypass.** Elimination or a chosen matrix scores 0 by the explicit rule.
- **Different valid method.** The base point v with w−v=(−2,1,−2) scores 13.
- **Slip.** w−u=(2,−1,1) concluding that w is a solution costs 0.5 in `structure-nonmember`, giving 12.5.

**`full-column-rank` (`rank-column`, ceiling 10.75).**
- **Omission script.** It states N(M)=Z and R=[I₃;0] with no rank reasoning for reachability and uniqueness. The whole step scores 0, so 13−2.25 = 10.75.
- **Transfer.** The derivation for B in (e) is explicitly excluded.
- **Different valid method.** Two zero rows give two conditions on b, and r=n gives uniqueness. This scores 2.25.
- **Slip.** Writing three zero rows loses the 0.5 for R, giving 12.5.

**`full-row-rank` (`rank-row`, ceiling 10.75).**
- **Omission script.** It states r=2, n−r=2 and "infinitely many" with no justified conclusion. The step scores 0, giving 10.75.
- **Different valid method.** C(K)=R² plus a nontrivial N(K) scores 2.25.
- **Slip.** n−r=3 loses 0.5, giving 12.5.

Slips cost ≤0.5, and follow-through is stated. Other correct methods are credited. Task 2 and 3(b)/(c) name their required methods explicitly.

## 4. Level

I agree with "above". The condition is symbolic, both directions need justification, task 2 works with an abstract G, and 3(b)/(c) require rank-based reasoning. The reader's estimate of 44–73 minutes against a proportional benchmark of about 32 minutes is heavy but defensible, since the task has no time limit and spans two goals. No MIT exam problem asks for the task 2 proof or the full-column-rank case, so those parts are judged by inference. The comparison relies on Exam 1 Problems 1 and 3 for the linked parts and on other exam problems, named by exam and number only, for the rest.

## 5. Chat path

Both walkthroughs run through entry, instruction, pause, resumption, assessment, feedback and next step, with no recorded findings and all checks passed.

**Manual mode.**
- The task was shown verbatim with no verdict before hand-in.
- I recomputed the score and get 12.75. The planned slip (x₂=−2/3 instead of −4/3) correctly costs the 0.25 of `complete-backward`.
- The backend receipt and the fingerprints match the block.
- Next-step selection by the learner worked.
- The sub-scores in the feedback are wrong. The coach reports "3,75/4" and "5,75/5,75", but the rubric gives 3.5/3.75 and 6/6. The total is right only because the two errors offset.

**AutoPilot mode.**
- The backend chose the goals, and the pause and resumption landed on the same goal.
- I recomputed 13/13. The y^T A=0 necessity argument is accepted by the rubric as a row relation.
- The follow-up question about y^T A=0 was answered correctly.

**Caveats.**
- The manual coach marked goal 1 mastered after one single-zero-row exercise. Multiple zero rows, an alternative base point and the "component = value" restriction were not practised, although "first component 0" is in the closing task.
- The manual coach marked goal 2 mastered after C (the worked example verbatim in the goal text), A and A′.
- The parameter-dependent rank, the r=m=n case and the r≤m,n argument were not practised before the closing task.
- AutoPilot covered these. The learner passed both runs.

These are flaws of coach thoroughness, not of the block content, and none is a failed phase.

## 6. Fix items

No finding carries the label blocking or fix. I take each listed finding on its merits.

| Item | Source | Disposition |
|---|---|---|
| `complete-family`: how much support N(A)=span(s) needs | path, level | Neither resolved nor declined with a reason. I accept it as non-blocking. The step text names the taught routes (pivot variables via the free variable, or one solution plus the nullspace). Both chats graded the taught route as full credit. |
| `structure-solves` / `structure-all`: does a general lemma written for A count for G | path | Neither resolved nor declined. I accept it as non-blocking. The independent argument must come from G's given facts, and a lemma about A does not supply it. |
| Task text "Gib jede Begründung in einem Satz an" | level | Neither resolved nor declined. Accepted, because the rubric says it costs no points. |
| Notes: cap cliff; 3(b)/(c) wording; weights; 3(a); reversibility; cards; link selection | path, level | Not resolved. None causes a wrong grade or a failed walk. |
| Call 3 divergences | path | None listed. The one asymmetry I found is recorded as a note. |

## Remarks

- **note** · chat phase feedback (manual) · The coach reports per-part scores "3,75/4" and "5,75/5,75", but the rubric gives 3.5/3.75 and 6/6. The total of 12.75 and the 0.25 deduction are right, but the breakdown is misreported and the errors offset.
- **note** · chat phase entry (AutoPilot) · The first message says "Wir machen bei diesem Ziel weiter" and asks whether the learner has already solved something, although this is the true start. It gives a task but no teaching step, and relies on the goal card.
- **note** · chat phase instruction (manual) · Goal 1 was mastered after one single-zero-row task. Multiple zero rows, the alternative base point and the "component = value" restriction were not practised, though the last appears in task 1.
- **note** · chat phase instruction (manual) · Goal 2's first practice item is the matrix C verbatim from the goal text, so it tests recall, not transfer. Mastery was declared without the parameter-dependent rank, the r=m=n case or the r≤m,n argument.
- **note** · chat phase feedback · Only a terminal slip was tested (manual), and AutoPilot ran no planned slip. Follow-through on consequential errors was not exercised in chat, only on paper by the reader.
- **note** · general · The two walkthroughs ran on different course hashes, backend builds and harness scripts. Both are bound to the same block content, but cross-mode routing is not strictly comparable. The cards were rated "known" by the test program, so the card flow was not exercised by a learner.
- **note** · `complete-family` · The support needed for N(A)=span(s) is unspecified, and a strict grader could trigger the 0.75 cap and a fail. I accept it because the taught route is named and was credited in both chats.
- **note** · `structure-all` · "Ein allgemeiner Nachweis zählt überall" does not state whether a lemma written for A counts for G. Lenient and strict readings could yield 13 or 10.5, but the rule that evidence must come from G's given facts points to the strict reading.
- **note** · `complete-condition` · Missing only sufficiency caps the total at 10.75. The cliff is announced by "Zum Bestehen…", but the cap itself is not, and 3(b)/(c) do not announce that a missing justification means failing.
- **note** · `rank-column` · The line between a bare statement and a rank-based justification is thin, and the whole 2.25-point step turns on it. `rank-row` has the same cliff.
- **note** · general · The four indispensable performances guard the central skills. Items 3(a), (d), (e) and (f) total 1.5 points, so a script that skips all of them still reaches 11.5 and passes. This includes the parameter-dependent rank and the reverse reconstruction of R, d.
- **note** · goal image "Die Lösungen als verschobener Nullraum" (English) · The image description omits b=(1,2) and "dashed", and adds the point (−1,2). It is consistent with the German text, so I count it as a wording difference.
- **note** · level (general) · The estimated workload and the 11/13 pass mark make the task heavy. Task 2, 3(a) and 3(b) have no direct MIT comparator, and the closer comparators are not among the linked exam problems.
- **note** · `rank-case` / `rank-backward` / `structure-nonmember` · The weights are uneven. For example, `rank-case` bundles about five requested results into 0.25.
- **note** · Cards · Three correct cards. None covers the solvability condition or the "0 or ∞" case.
- **note** · task text · "Gib jede Begründung in einem Satz an" sits uneasily with proofs, but the rubric states that the form aid costs no points.
- **note** · Task 3(a) / model solution 3(b) · Stacking x₆=2 as an extra row is not worked in the path. The model solution's concrete unreachable b uses reversibility of row operations, which is only implicit, though the rubric does not require it.

Verdict: approved

