# Acceptance · Pivots, Basislösungen und $R$

| | |
|---|---|
| Block | Pivots, Basislösungen und $R$ (`c4de9da1-bca0-535c-b913-8aa95bbe4f3c`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:b79a6cabc37a7eaeb6f855cb00a7c1abd14f2ae3d05cd838661533e45aac8e45` |
| Reader | Claude Sonnet 5.5 (claude-sonnet-5-5); took no part in building the course |
| Date | 2026-12-21 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases, checks and findings, and the assessment of those findings. |
| Inputs | `u5-special-solutions-path-2026-12-21.md` `sha256:e3a59de7ec58cfd45f59633f6660de94c693f7dfeefc5272c50c6739029062db`, `u5-special-solutions-level-2026-12-21.md` `sha256:5719c749912cf859fd1e193b9f38d771ea201951e44acd2536f2a1c3c89d3715`, `u5-special-solutions-chat-manual.json` `sha256:73c11a78dadb91fcb282e4c18136c58bb41c05b7850177c60820aea15f4ce4f2`, `u5-special-solutions-chat-autopilot.json` `sha256:52be296956404911f4b81210138c03e5852eaddfb1617426fc66d0f05b4639bd` |

The reader’s answers follow unedited.

## Answer

# Review of block u5-special-solutions ("Pivots, Basislösungen und $R$")

I judge the block as it stands. Every digest agrees on `contentSha256` b79a6cab… and on the prior-knowledge digest, so the path, level and both chat records were made on the current content. The material fingerprint and the rubric and task revisions in both chat receipts also match the block. The two chat runs used different backend commits, course digests and walkthrough-script digests (see the evidence-provenance remark).

## 1. One idea

Yes. The big question is how a few vectors describe all of $N(A)$. The path runs from rank and pivots, to special solutions with the completeness argument, to $R$ and $N=[-F;I]$ including pivots not in front. I recomputed every example in the goals, comics and the closing task. All are correct.

- Goal 1 uses the three-by-four example, the $h$ example (rank 2 for every $h$, rank 1 only in the stated variant), and both comics.
- Goal 2 uses $s_1,s_2$, $s_1+s_2$, the comic $2s_1+s_2=(0,3,2,1)$ and the check $U(0,3,2,1)=0$.
- Goal 3 uses $R$, $F$, $N$, the rows $(2,4,6,2)$ and $(0,0,-3,6)$, and the comic $R_2$ giving $(-4,1,0)$.

Nothing in a teaching step depends on a later topic. The free column between pivots (needed for "other $q$") appears only in goal 3, but it is available by closing-task time.

## 2. Both editions

I compared the German and English part A, part B, prior knowledge and cards, and call 3 lists no divergence. Math, numbers, point values, caps, slip rules and ceilings are identical.

One textual difference remains. The English comic core idea for goal 1 says "just as in the comic 'Elimination'", while the German says only "wie gewohnt". It changes nothing mathematical or procedural. I cannot verify from the packet that the referenced comic exists in the English edition, so I record it as a note rather than a divergence of substance.

## 3. Closing task

I recomputed the model solution. The multipliers are −2, 1, 1, and the last row is $(0,0,0,q+4)$. Rank 2 holds exactly for $q=-4$, and $r_3=3r_1+r_2$. The special solutions are $(5,-1,1,0)$ and $(-6,2,0,1)$, with $(5,-1,1,0)$ the only one for other $q$. $R$, $F$, $N$ and $\widetilde R=\begin{bmatrix}1&-3&0&4\\0&0&1&-5\end{bmatrix}$ are all correct. The step weights sum to 5+5+5=15.

**Criterion-2 numbers.** All three ceilings of 11.75 are correct under the declared caps. I confirmed each by constructing a script.

### `echelon-form` (step `echelon-staircase`, 3.25)

- **Counterexample.** Bare $U$, no row work and no skip reason, with every other result correct.
  - `echelon-staircase` 0.
  - `echelon-backward` 0.5, `echelon-rank` 0.25, `echelon-columns` 0.5, `echelon-rows` 0.5 (relation checked on the original rows, plus a reason for $N(U)=N(A)$). That is 1.75.
  - Items 2 and 3 give 5+5.
  - Total 11.75.
- **A script with rows and multipliers but no stated reason.**
  - Under the written zero rule ("ohne stichhaltigen Grund … 0") it also gets 11.75.
  - If a displayed row counted as the reason, it would get 15 (see remark 1).
- **Valid different route.** Gauss–Jordan straight to $R$, or a documented swap or scaling, earns the same points.
- **Slip.** Writing row 2 as $(0,2,2,-2)$ costs 0.5 in `echelon-staircase`. The follow-on steps are credited for $q=-2$ and a different $s_2$, giving 14.5.

### `special-solutions` (steps `special-first`, `special-second`, `special-nullspace`)

- **Counterexample.** Both derivations with free values (1,0) and (0,1), bare completeness claim.
  - The shared cap gives 0.5+0.5+0.25=1.25.
  - Add item 1 (5.0), `special-count` and `special-other` (0.5) and item 3 (5.0).
  - Total 11.75.
- **Transfer.** Reading both columns of $N$ is explicitly "no completeness", so nothing leaks from item 3. A concrete $(x_1,x_2)=-F(x_3,x_4)$ for arbitrary free values is a genuine proof, not a bypass.
- **Valid different route.** Both the difference argument and the $(5u-6v,-u+2v)$ parametrisation earn full points.
- **Slip.** $x_1=4$ instead of 5 costs 0.5 on the vector. The later matching of $N$ by free entries is not penalised twice, giving 14.5.

### `reduced-form` (steps `reduced-divide`, `reduced-r`, `reduced-nullspace`, `reduced-pivots`, `reduced-backward`)

- **Counterexamples.** I tried four variants. In each, the learner omits one sub-performance and gives everything else correctly.

| Omitted | Points inside the cap | Total |
|---|---|---|
| Reduction ($R$ bare) | 0.75+0.5+0.25+0.25 | 11.75 |
| Reading $N$ | 0.5+0.75+0.25+0.25 | 11.75 |
| $\widetilde R$ reconstruction | 0.5+0.75+0.5 | 11.75 |
| Pivot choice | the same cap applies | 11.75 |

- **Valid different route.** $\widetilde R$ solved from unknown entries via $\widetilde R s=0$ with a justified pivot choice earns full points.
- **Slip.** A single wrong sign among otherwise negated entries costs at most 0.5 with no cap. Both walkthroughs confirm this: 14.5 in manual mode.

My checks also covered overlapping steps. `reduced-divide` can be earned from the item-2 substitution (explicitly allowed), so a script that never writes a U→R row operation but has that substitution can reach 15. This is a legitimate equivalent derivation, not a bypass (see remark 5).

## 4. Level

I accept the level reading's "comparable". The task is routine in computation. It is above the exams in justification: a parameter rank case split, a completeness proof and reconstruction with reasons. The workload is at the upper end of the comparable range. I did not consult the exams myself. The course links only Exam 1, Problem 2. The best comparator for the reconstruction part is a different problem that is not linked.

## 5. Chat path

Both conversation checks passed. There are no recorded findings and no backend log errors. The learner model did not see solutions or notes.

### Manual mode

- **Entry.** Goal 1 starts on a plain request, with a task about a skipped column.
- **Instruction.**
  - Goal 1 was verified correct. Mastery was saved after that one task.
  - Goal 2: the learner asked whether coefficients can always be read off, and the coach then gave the completeness argument. Mastery was saved in the same turn.
  - Goal 3: a first task with pivots scattered. The coach noticed the "clear above" step had not been exercised and set a second task. Mastery was saved afterwards.
- **Pause and resumption.** The pause kept state (2 goals mastered). The new session resumed at goal 3. The coach offered the 2 due cards or the goal, and the learner chose the cards first.
- **Assessment.** The task was presented without hints, handed in once, and no verdict was given beforehand.
- **Feedback.**
  - I scored it independently as 14.5. The planned slip was a single sign in $\widetilde R$ (entry −5 written as 5), while the negation of $x_1$ was shown. That is the "single wrong sign" case: 0.5 off `reduced-backward`, no cap.
  - The completeness argument by formulas was credited. The learner's follow-up question was answered correctly.
- **Next step.** The coach recommended a next area and the learner accepted.

### AutoPilot mode

- **Entry and instruction.**
  - The backend chose goal 1. The coach gave a second task with a row swap and a column-space question.
  - Goal 2 task: three free variables and a no-free-variable case.
  - Goal 3: two tasks, one with scattered pivots and one with a zero row.
- **Pause and resumption.** State was kept, with goal 3 still active. The due card was handled first on resumption.
- **Assessment.** No hints were given before hand-in.
- **Feedback.** I scored it independently as 14.75. The submitted $R$ had no zero row. The 0.25 deduction on `reduced-r` is a reasonable reading of "Nullzeile unten" and stays inside the slip rule. I agree with it.
- **Next step.** The learner chose the area and the backend chose the goal.

Both runs included the learner's own question and an alternative completeness method, and both were graded correctly. The coach statements I checked were mathematically correct. I find no failing phase. The limitations are in the remarks below.

## 6. Fix items

The readings carry no blocking or fix label, and the follow-up decisions leave every listed item unchanged without a reason. I therefore decided each one myself.

- **Listed: `echelon-staircase` reason ambiguity** (path call 2, level reading). Neither resolved nor declined with a reason. I accept the strict reading as written (the zero rule, the task text "Gib jede Begründung in einem Satz", and the 0.75 reason content), so the ceiling holds. It does not block, but wording should be tightened (remark 1).
- **Listed: slip-versus-cap hinge for $N$ and $\widetilde R$ signs** (path call 2). Neither resolved nor declined with a reason. The text resolves it, but the outcome can swing 14.5 against 11.75 (remark 2). It does not block.
- **Listed: "any other sound proof" in `special-nullspace`** (path call 2). Neither resolved nor declined with a reason. A bare dimension-count claim is neither sound nor secured at this point (the dimension goals come later), so as written it earns nothing. It does not block, but the rubric should say so (remark 3).
- **English comparison.** Call 3 lists no divergence, so nothing is open there. My additional cross-reference observation is in remark 13.
- **Readings' notes.** These are the unlabelled paragraph, the point distribution on a sign slip, the near-free $N(U)=N(A)$ point, the follow-on of a slip, "deiner Stufenform", the cards and the gap list. None keeps the block from M9. I carry the substantive ones in the remarks below.

## Remarks

- **note** · `echelon-staircase` · The zero rule ("ohne stichhaltigen Grund … 0") is strict, but `echelon-columns` accepts "die gezeigte letzte Zeile" as justification. A script with correct rows and multipliers but no sentence is 11.75 under the strict reading and 15 under a lenient one. The listed finding stays unresolved, so the rubric should state that a displayed row alone is not the reason.
- **note** · `reduced-nullspace` / `reduced-backward` · Whether a stated general formula $N=[-F;I]$ that is then mis-evaluated counts as a slip (14.5) or as an unapplied formula (11.75) depends on the hinge "für beide konkreten Spalten nachgewiesen". One sign omission can therefore swing the result between pass and fail. The rubric should name this case.
- **note** · `special-nullspace` · "Jeder andere schlüssige Beweis" does not exclude a bare dimension claim $\dim N(A)=n-r$. That relies on a later goal and is essentially the claim being proved. As written it does not count, but the rubric should say so.
- **note** · `special-nullspace` · The completeness paragraph (0.25 + 0.5) carries no step id, yet `special-first` and `special-second` refer to it as "Schritt zum ganzen Nullraum". This is layout only and has no effect on points.
- **note** · `reduced-divide` · Reduction evidence from the item-2 substitution is explicitly accepted. A script with no U→R row operations but with that substitution can score up to 15. This is a legitimate equivalent derivation, but it is shared with the special-solution steps and so is double-counted. The 11.75 ceiling holds only when the reduction work is absent everywhere.
- **note** · `echelon-rows` / chat manual goal 1 · The 0.25 for $N(U)=N(A)$ can be earned by quoting the path sentence. In the manual run the coach never raised $N(U)=N(A)$ or the row swap, and mastery was saved after one task. The learner supplied reversibility from prior knowledge.
- **note** · chat instruction, goal 3 (both modes) · The reconstruction of $\widetilde R$ from given special solutions is indispensable for passing. The goal's "can" statement does not mention it, only a worked paragraph in the goal text does. Neither coach presented or practised it, and the learner model solved it cold.
- **note** · chat instruction, goal 2 (both modes) · Mastery was saved without the learner producing the completeness argument. In manual mode the coach supplied the argument and saved mastery in the same turn. In AutoPilot it was not elicited. The indispensable proof was first produced in the closing task.
- **note** · chat instruction (AutoPilot, goal 1 and goal 2 replies) · The coach answered learner questions with later-goal vocabulary: a basis of the row space, linear independence, and orthogonality as a forward reference. No required step depended on it.
- **note** · chat transitions (manual) · A card was due when goal 2 and the closing task were offered (`cardsDueAtOffer` 1). The coach did not mention it at those two turns, while AutoPilot did. Cards were rated "known" by the test program, so the card interaction itself is not tested.
- **note** · chat evidence · Slips were exercised only in the manual run, and only in the final step with no follow-on. AutoPilot had none planned. Follow-on handling is verified only by my rubric analysis.
- **note** · general (evidence provenance) · The two walkthroughs ran on different backend commits, course digests and walkthrough-script digests, although the block's content hash is the same. The claude.ai host was not tested. The learner is an LLM that may know the topic.
- **note** · English edition goal 1 · The English comic core idea refers to "the comic 'Elimination'", while the German says "wie gewohnt". I could not verify that the comic exists, and this has no mathematical effect.
- **note** · cards · The three cards are correct but none covers the skip-column rule or reconstructing $\widetilde R$ from special solutions.
- **note** · level · The linked exam covers only part of the task, and the best comparator for the reconstruction part is not linked. The task is above the exams in justification demands, and its workload is at the upper end of the comparable range.

Verdict: approved

