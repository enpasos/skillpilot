# Acceptance · Einsteins Weg zum selben Gesetz

| | |
|---|---|
| Block | Einsteins Weg zum selben Gesetz (`a2600f1b-3e19-5d71-9b68-2b54c901574c`) |
| Criterion | M9 criterion 5 · independently reviewed |
| contentSha256 | `sha256:fbb48a42cfdcd249cb92c141c6c3e1f853a418b4f0979ed40dd0f1ee50f5cd18` |
| Reader | Claude Sonnet 5.6 (claude-sonnet-5-6); took no part in building the course |
| Date | 2026-12-31 |
| Verdict | approved |
| Method | Claude Code 2.1.358, effort high, no tools. Two fresh calls. Call 1 was the approval: it assessed the German and English packets, the full prior knowledge in both languages, the computed ceilings, both readings, both chat runs with every visible learner and coach turn, tool order, phases and findings, and the decisions on the remarks. After that, passages in earlier blocks changed, which are prior knowledge here. The block, the reading of its level and both conversations stayed exactly as they were. Call 2 got the approval, the changed passages in both languages, the answer of the path reader about them and the block, and gave the verdict again. |
| Inputs of call 1 | `einstein-path.md` `sha256:fe82efd59ab53c59e334c76afc73e74ab81d5d1f41aef1b17141df6c66d950c4`, `einstein-level.md` `sha256:3ff17fc10b5cac0c64e55fe063c58ab866ba36acd08dd5072f0a56018a4e5847`, `einstein-chat-manual.json` `sha256:b0b7b04555205d64a0911837e4014c9b0fb18779ccc67080ac8e8e0535ee6b99`, `einstein-chat-autopilot.json` `sha256:9a056362f529b13f56ffde352cd08d75097727e9e0cfa976582b5f0011955883` |
| Inputs of call 2 | `einstein-path.md` `sha256:078de005bd5a1af56ab507aa7b554cd7c231d46574dc4546b0094b19099146e7`, `einstein-level.md` `sha256:3ff17fc10b5cac0c64e55fe063c58ab866ba36acd08dd5072f0a56018a4e5847`, `einstein-chat-manual.json` `sha256:b0b7b04555205d64a0911837e4014c9b0fb18779ccc67080ac8e8e0535ee6b99`, `einstein-chat-autopilot.json` `sha256:9a056362f529b13f56ffde352cd08d75097727e9e0cfa976582b5f0011955883` |

The answers follow unedited.

## Call 1 · the approval

# Final reading of block 12, "Einsteins Weg zum selben Gesetz"

## 1. One idea

The block teaches one idea: equilibrium between atoms and light is a balance of three processes. Goal 1 shows that a third process is needed, goal 2 obtains the law from it, and goal 3 applies the same coefficients to a beam. The prior knowledge is enough to walk the path.

Recomputed:
- **Goal 1:** 9000 − 4000 = 5000. This is consistent with n̄ = 1.25 and N₂/N₁ = 5/9.
- **Goal 2:** u_f = A/(B₁₂eˣ − B₂₁) and A/B = 8πhf³/c³. At n̄ = 2, three lower and two upper atoms give 6 transitions each way. For red light at 3000 K, n̄ ≈ 0.001 (at 430 THz).
- **Goal 3:** e⁻² = 0.135 and e⁻⁰·¹ = 0.905. At n̄ = 10 there are 11 emissions and 11 absorptions per spontaneous emission.

## 2. Both editions

I found no physics error in either edition's lessons, task, solution or cards, and no difference in meaning. I compared the conditions (one state per energy, the brightness condition on amplification), the follow-on rules and every exclusion in the scoring.

## 3. Closing task

The official results are correct:
- u_f = √(A/C)·e⁻ˣ
- n̄ = 1/(eˣ − 1)
- 4500 transitions down and 4500 up; N₂/N₁ = 1/9, so one tenth of the atoms are in the upper state
- A/C = (8πhf³/c³)²
- loss 0.632/1.368 = 0.462 %
- threshold above 80 %

The (1+n̄)² and n̄² model is sound. Even for two photons from one thermal mode, the averaged rates have the same ratio.

The points are 2.25 + 2.25 + 0.5 + 0.5 + 0.5 + 2.25 + 0.25 + 0.75 + 2.25 + 0.5 = 12.

| Performance | Best script lacking the core | Another valid method | Small slip, later work correct |
|---|---|---|---|
| balance | No comparison with Planck in task 1: **9.75** | Shows that the ratio to Planck's law changes with T: **12** | hf for 2hf, leading to 4πhf³/c³: **11.5** |
| coefficients | Inserts the known n̄ into the balance: **9.75** | Solves n̄ = 1/(√(D/A)eˣ − 1), then fixes D: **12** | Gives 1/9 as the upper share: **11.75** |
| prefactor | Reads the prefactor off Planck's law: **9.75** | Squares the classical law and puts it into C·u² = A·n̄²: **12** | Gives only √(A/C): **11.75** |
| amplification | Demands only N₂ > N₁: **9.75** | Gain 1.0 %·p against loss 1.0 %·(1−p) + 0.60 %: **12** | Rearranging slip in 4b: **11.5** |

All four ceilings match the declared 9.75 and lie below the pass mark of 10.

## 4. Level

The comparison supports "comparable", but not more than that. The skills with a real exam counterpart are matched by type of demand and number of steps. Some have no counterpart or only one in form (the source of the −1, the material independence, the saturating beam), and these carry only 1.25 points. The reading itself places tasks 1, 2a and 3a near the worked examples, and the prefactor skill "at the lower end". Its time and step counts are estimates. I cannot check what it says about the exams.

## 5. Chat path

| Phase | Without AutoPilot | With AutoPilot |
|---|---|---|
| Entry | Starts at goal 1 after a plain request | Same, goal chosen by the backend |
| Instruction | Three goals, each saved after the learner's own work | Same |
| Pause | After goal 2, progress confirmed | Same |
| Resumption | Resumes at goal 3; one wrong remark (turn 8) | Resumes at goal 3, card first |
| Closing task | Shown in full, one hand-in | Same |
| Feedback | 11.75 | 12 |
| Next step | Learner chooses area and goal | Backend goal; coach does not name it |

- **Saved goals:** none was saved without the ability being shown. The learner did each derivation and each justification.
- **Help before hand-in:** none.
- **Scores:** both are right. The 0.43 % slip is deducted with 0.25, which is within "at most 0.5". The AutoPilot submission shows no slip, so partial deduction was tried only once.
- **Wrong statements by the coach:** two that matter slightly (turns 1 and 8 without AutoPilot), see Remarks.
- **Practice against the task:**
  - *Task 1:* the one-photon version was worked through. The core step also needs the squared rate and the doubled gap.
  - *Task 2a:* B₁₂ = B₂₁ from the hot limit was practised. The squared balance, the square root and D against A were not.
  - *Task 3a:* the comparison with the classical law was practised with A/B. The core step also needs u_f from the quadratic relation and the square in A/C, and without the square it earns nothing. The margin is thin, but this derivation is the learning goal itself.
  - *Task 4b:* no numerical threshold with a mirror loss was practised. The "more than half" for a three-level laser (AutoPilot turn 13) leaves out the loss.

## 6. Items of the readings

| Item | Settled or left | My judgement |
|---|---|---|
| Path, blocking: coefficient derivation could be skipped | Settled: performance now means deriving n̄ | Agreed |
| Path, blocking: known n̄ inserted | Settled: explicitly no points | Agreed |
| Path, blocking: hf slip cost 0.75 | Settled: nothing further in `full-law` | Agreed |
| Path, listed (twice): growing beam uses up the inversion, not said | Left | Accept. It follows from B·u_f·(N₂−N₁) and is worth 0.5. |
| Path, listed (twice): weak-beam claim without reason | Left | Accept. It is correct and no task item depends on it. |
| Level, blocking: citing material independence | Settled: "may be taken as known" | Agreed |
| Level, listed: "stärker werden" ambiguous | Settled: now "Photonen gewinnen … im Gas" | Agreed |
| Level, listed: gas's own glow in 4a | Left | Accept. The task says to leave out spontaneous emission. |
| Level, listed (twice): retained misconception against hf deductions | Left | Accept. The step criteria name the exact cost, and `full-law` confirms it. |

## Remarks

- **listed** · Coach, without AutoPilot, turn 1 · "Die spontane Emission wird dabei aber nicht häufiger." This is wrong as said: A·N₂ rises with temperature, although it stays bounded. · Reason for the label: the lesson states the bound correctly ("höchstens $A\,N$-mal"), and the learner's later argument and the closing task are unaffected.
- **listed** · Coach, without AutoPilot, turn 8 · "Mit diesem Ziel schließt du die aktuelle Einheit ab." The closing task still follows. · Reason for the label: the coach announced the closing task in turn 12, and the learner did it.
- **listed** · Both conversations, practice before task 3a · "Bestimme den Vorfaktor \(A/B\) für kleines \(x\) durch Vergleich mit Rayleigh-Jeans" rehearses most of the `full-law` step. · Reason for the label: the step still needs the unpractised square and square root, and the comparison belongs to goal 2's own derivation.
- **listed** · AutoPilot, turn 9 (and without AutoPilot, turn 11) · "Jemand heizt das Gas stark auf, bis hf = 0,1 k_BT gilt." The coach thereby works through the second question of 4a. · Reason for the label: it is a 0.25 step that the lesson text already states, not a core step.
- **note** · AutoPilot, turn 15 · "An genau dieser Stelle gehen sonst die meisten Punkte verloren." Nothing supports this, and the scoring takes only 0.5 for that slip. · Reason for the label: it was said after scoring and teaches no wrong physics.
- **note** · AutoPilot, turns 9–12 and 15 · Mathematics written in Unicode outside TeX, for example "N₂/N₁ ≈ 0,90". · Reason for the label: a matter of display, still readable.
- **note** · AutoPilot, turn 16 · "Das Lernziel, mit dem es dort losgeht, ist schon ausgewählt." The goal is not named. · Reason for the label: it lies outside this block.

Verdict: approved

## Call 2 · one question on the changed prior knowledge

**No, the approval does not have to change.**

## 1. The changed passages

**Photon probabilities (the goal now also asks why each further photon brings the same factor).** This matters here because goal 2 links Einstein's balance to $\bar n=q(1+\bar n)$.

- Each further photon adds $hf$, so with $q=e^{-hf/(k_BT)}$ we get $P(n)=(1-q)q^n$, $P(\ge n)=q^n$, $P(\le n)=1-q^{n+1}$ and $\bar n=q/(1-q)$.
- This agrees with goal 2's example ($q=\tfrac12$, $\bar n=1$) and task 2c ($\bar n=0.5$, $q=\tfrac13$, $N_2/N_1=q^2=\tfrac19$).
- The added "why" gives no balance of rates, no squared rate and no threshold. Task 1 needs $e^{-2hf/(k_BT)}$, which already follows from the Boltzmann factor for a gap of $2hf$. No core step is worked through.

**Zero half-wave numbers.** This matters only through $g(f)=8\pi f^2/c^3$, used in goal 2 and task 3a.

- One zero leaves one polarization and two zeros leave none, which is correct.
- The points concerned grow like $r\,\Delta r$, against $r^2\,\Delta r$ for the shell. So $\pi r^2\,\Delta r$ and $g(f)$ stand.

Neither passage contradicts this block. German and English have the same meaning in both.

## 2. The answer about the path

It raises nothing against the approval. Its findings match what the approval already records.

- **Scores.** I get the same totals: 11.5 for the unjustified $D=A$, 9.75 for the inserted $\bar n$, and 11.5 for the carried-through $hf$ slip, with $\bar n=1/(e^{x/2}-1)$ and $\sqrt{A/C}=4\pi hf^3/c^3$.
- **Using the known $\bar n$ only to get $D=A$.** The words "statt aus ihr hergeleitet zu sein" let a script that still solves the balance keep 1.75.
- **Extra help for 4c.** Goal 3's passage on bright light touches only `steady-beam` (0.5), not the core step `net-count`. It is listed below.
- **Passing with exactly 10.** This is correct arithmetic, but all four core steps are still required.

## 3. The rest of the approval

I see no reason to doubt it on the texts I have.

- The results check out: $4500$ transitions each way, one tenth in the upper state, a loss of $0.462\,\%$ and a threshold above $80\,\%$.
- All four ceilings are $12-2.25=9.75$.
- Each core step needs something the lessons do not practise: the square and doubled gap (task 1), the squared balance and root (2a), the square in $A/C$ (3a), and the mirror-loss threshold (4b). The margin for 1 and 3a is modest, as the approval says for 3a.

I did not receive the conversations or the level reading. I therefore have not checked the approval's statements about them; you report them unchanged.

## Remarks

- **listed** · Goal 3, "Auch dauerndes helles Licht genügt nicht", and task 4c · "Helleres Licht bringt den Wert näher an $1$ und nie darüber." prepares much of the idea that a bright beam uses up the upper state's surplus. · Reason for the label: it touches a 0.5 step, and the learner must still combine it with the fixed pumping rate and the mirror loss.
- **note** · Indispensable performances, `balance` · "steps `without-stimulation`, `transitions-count`": the second step counts with $(1+\bar n)^2$, so it includes stimulated emission and does not belong to a balance of "Absorption und spontaner Emission allein". · Reason for the label: the ceiling of 9.75 rests on `without-stimulation`, and no score changes.

Verdict: approved
