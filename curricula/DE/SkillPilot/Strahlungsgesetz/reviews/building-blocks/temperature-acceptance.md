# Acceptance · Woher die Temperatur kommt

| | |
|---|---|
| Block | Woher die Temperatur kommt (`003f6cbe-afb2-55b6-ad8e-1446ebaa7f72`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:181a18b04307d2750bafb97a17d97fd4eb246d9d0726ccea87a70dcb191454ea` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-28 |
| Verdict | approved |
| Method | Claude Code 2.1.332, effort high, no tools. One fresh call assessed the current German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. |
| Inputs | `temperature-path.md` `sha256:564d2fbdeec38a88a4e7b3e101b8d8f930aa719fe8981a44d1bea411cfa59694`, `temperature-level.md` `sha256:42941e7591ec6751dc1a644cfc21d1454120158adb38c8bab22c2a48238fb27b`, `temperature-chat-manual.json` `sha256:656b03e909acf42c70c9d0a4d8ff74cd48551fddf9fa387b5696ce850bd5a5f5`, `temperature-chat-autopilot.json` `sha256:d9f0f03bf246ee3525422e589db6cd57e11f9e4fe56ebbc6a9fd659f72f59442` |

The reader’s answer follows unedited.

# Review: "Where temperature comes from"

## 1. One idea

Yes. The single idea is why the exponent contains k_BT.

- **Goal 1** turns the unknown β into something measurable in a gas column.
- **Goal 2** fixes β = 1/(k_BT) by mechanics.
- **Goal 3** reaches the same factor from the entropy of the reservoir.
- **Closing task:** it asks for all three in new settings (beads, a harmonic trap, reservoirs with new data).

Each teaching step uses only what is available at that point: the secured goals, the earlier goals of the block, school mathematics and mechanics, and relations the goal itself introduces. No later goal supports an earlier step. There is no additional prior knowledge for the closing task.

The physics and arithmetic of the goal texts, examples, cards and model solution check out.

## 2. Both editions

I accept call 3: it lists no divergence, and my spot checks of the goal texts, closing task, step conditions and cards found none. Both editions are correct and equivalent.

## 3. Closing task

The step points sum to 12. Each performance's steps sum to 4.0, and at most 1.75 of that survives without the core. All three declared ceilings of 9.75 are below the pass mark of 10.

### `density-with-height`

| Script | Result | Points |
|---|---|---|
| **Core omitted.** 1a states N(z) = N(0)e^(−βFz) as the known height law and compares the three ratios. 1c argues only from equal temperature. Everything else is correct, including the bare trap density and its derivative. | `paired-states` 0 | **9.75** |
| Same script, but 1c says the factor is the same for every velocity | 0 on the step wording; 11.0 only if a grader reads that claim as pairing states | 9.75 |
| **Alternative:** weight e^(−β(mv²/2 + Fz)), compared at fixed v and summed; β from a fit | none lost | 12 |
| **Slip:** 30 µm converted wrongly by a factor of ten | `measured-beta` −0.5; `boltzmann-constant` follows | 11.5 |

The ceiling holds. The step requires states set against states and has a zero rule, so a bare claim of velocity independence does not meet it.

### `two-slopes`

| Script | Result | Points |
|---|---|---|
| **Core omitted:** both slopes derived, never set equal; β = 1/(k_BT) asserted and used in 1b | `trap-comparison` 0 | **9.75** |
| Force derivation replaced by analogy with the gas column | `trap-balance` and `trap-comparison` 0 | 8.75 |
| Density-side slope omitted | `trap-pressure` and `trap-comparison` 0 | 9.5 |
| **Alternative:** compare k_BT·n′ = −Dx·n with n′ = −βDx·n | none lost | 12 |
| Balance solved for n(x), then exponents compared | `trap-density` −0.25, `trap-pressure` −0.25, `trap-comparison` −2.25 | 9.25 |
| **Slip:** n′ = −β(D/2)x·n, leading to β = 2/(k_BT) | `trap-density` −0.25; the rest follows | 11.75 |

The integration route is correct physics and fails. The task expressly asks for two derivations of p′(x), so this is a required method, not just the model solution's preference.

### `entropy-and-options`

| Script | Result | Points |
|---|---|---|
| **Core omitted:** 3a quotes P₂/P₁ = Ω₂/Ω₁ and then the Boltzmann factor; 3b and 3c correct | `factor-from-entropy` 0 | **9.75** |
| **Alternative:** 3a through 1/T = dS/dE; in 3b, T first and then e^(−ΔE/(k_BT)) | none lost | 12 (11.5 on a literal reading of `remaining-options`) |
| **Slip:** fraction in 3b evaluated as 0.25, then 0.50 in 3c | `remaining-options` −0.5; `hotter-reservoir` follows | 11.5 |

The criterion-2 numbers hold. Small slips cost little, and other correct methods receive full credit wherever the task does not prescribe the method.

Two parts of the goals are not forced by a pass:
- β from the measurement can be left out (11.25).
- A full-mark answer to 3c need not explain why the colder reservoir loses more.

Neither is part of a named core.

## 4. Level

The level is comparable to the MIT 8.044 exams or above, and I accept the level reading on this. I did not see the exams myself.

- **Above the exams:** testing the law on counted data with inference of constants, and the two-route derivation in a trap.
- **Comparable:** the other skills.
- **Demands:** the task asks for more justification and less mathematical technique than the nearest problems, such as 2003 Exam 3, Problem 1.
- **Near reproduction:** 1a (argument), 1c and 3a stay close to the goal texts.

## 5. Chat path

Both runs show entry, instruction, pause, resumption, assessment, feedback and next step. I found no phase failure.

**AutoPilot off**
- **Entry:** the coach opened the prepared start goal.
- **Instruction:** mastery was saved after the learner's own work each time. In goal 1 the coach supplied the link from probabilities to mean numbers itself.
- **Pause and resumption:** state was kept, and the card and next goal were offered correctly.
- **Assessment:** the task was presented completely, with no help or verdict before hand-in.
- **Grading:** my own score is 11.5. The only error is the planned one in the 3c fraction (−0.5), and the refutation stays valid. The coach's correction and square-root check are right.
- **Next step:** the area was chosen in chat, and the next goal was opened and presented.

**AutoPilot on**
- **Entry and instruction:** the backend chose the goals. The coach's follow-up on a cold and a hot reservoir checked goal 3's "why" properly.
- **Pause and resumption:** the run resumed at the same goal after the due card.
- **Grading:** my own score is 12. The factorisation argument in 1c is a valid alternative and was credited.
- **Next step:** the area was set, the backend activated a goal and the coach started the due cards. The goal itself is never opened in the transcript.

**Recorded finding:** Unicode subscripts in one manual-run turn. They are readable and lose no meaning, so I accept this as a note. The AutoPilot run records no findings.

Neither run contains a wrong instructional answer or an error that later steps build on.

## 6. Fix items

No reading contains a blocking or fix item, the English comparison lists no divergence, and the chats record no failure. There are three listed items.

| Item | Status |
|---|---|
| Path, `paired-states`: the 1c sentence might count as pairing | Not changed, declined. I accept declining it because the step's own wording and zero rule, plus the rule against results without work, decide it. The author's cited principles on alternatives and slips do not by themselves. |
| Path, `remaining-options`: finding T first | Not changed, declined. I accept this: ΔE/T is the entropy loss, so the equivalence clause covers it. |
| Level, `paired-states`: "same factor" need not be named as exponential | Not changed, declined. The general grading principle does not address it. I accept declining it on another ground: the exponential form is secured prior knowledge and is needed again in 1b and item 2. The leniency cannot lift a script without the pairing to a pass. |

## Remarks
- **note** · paired-states · A script with no pairing in 1a that only claims in 1c that the factor is the same for every velocity would reach 11.0 if a grader wrongly read this as pairing states; on the step wording it earns nothing and stays at 9.75.
- **note** · paired-states · Full points are possible without naming the common factor as the Boltzmann factor or saying why equal height steps make the law exponential, although 1a asks why the law is exponential.
- **note** · remaining-options · The wording "from k_B and the loss of entropy" could be read to exclude finding T first; the equivalence clause covers that route, and even a literal reading leaves 11.5.
- **note** · trap-comparison · A correct proof that solves the force balance for n(x) and compares exponents scores 9.25 and fails; this is acceptable only because item 2 expressly demands two expressions for p′(x).
- **note** · measured-beta · A script can pass (11.25) without determining β from the measurement at all, which is the second part of the first goal.
- **note** · hotter-reservoir · Comparing the two computed fractions earns full credit, so the third goal's "explain why" is not required by the closing task.
- **note** · task item 1a, 1c and 3a · These stay close to the goal texts, so the real transfer rests mainly on item 2 and the data evaluation in 1b; the level is still comparable to the exams.
- **note** · task item 2 · The path never shows the density or the layer balance for a position-dependent potential; a learner can bridge this with w(E), the chain rule and thin layers.
- **note** · task item 1b · The closing instructions offer the value of k_B "where needed" while 1b forbids it; the specific prohibition is clear enough.
- **note** · Derive the Boltzmann factor from the entropy of the reservoir · S = k_B ln Ω and ΔS = Q/T are stated without justification, so this route explains the temperature only as far as the learner accepts them.
- **note** · Derive the Boltzmann factor from the entropy of the reservoir · The closing sentence about another route through a gas column reads as if the learner had not just taken it in the preceding goal.
- **note** · chat entry · With AutoPilot off, the coach opened the prepared start goal although two goals were offered, without mentioning the other.
- **note** · chat instruction · With AutoPilot off, the coach itself supplied the step from probabilities to mean numbers in the first goal and saved mastery after a calculation of β, without asking the learner to state that step.
- **note** · chat instruction · The goal texts and images, shown when a goal is opened, already contain the central results, so mastery of the two derivations in chat is largely reproduction and the transfer is tested only in the closing task.
- **note** · chat instruction · With AutoPilot on, the coach repeatedly asked whether it was all right to go on instead of simply continuing.
- **note** · chat next step · With AutoPilot on, the next goal was activated and due cards were started, but the transcript ends before the coach opens that goal.
- **note** · chat instruction · The manual run's turn 8 writes subscripts in Unicode instead of TeX; the meaning is intact and I accept the recorded finding.
- **note** · general · Neither run contains a wrong answer during instruction or a closing-task error with dependent later steps, so remediation and follow-through credit are not shown in chat.

Verdict: approved
